"""The one reader of Markdown structure that the reference check, `--cited`, `stdo retarget` and
`stdo record-names` use: markdown-it-py's CommonMark preset, with the two host forms beyond
CommonMark that the reference check reads and no other: a GitHub footnote definition, read as
GitHub's parser reads it (`_footnote`), and front matter (`front_matter`).

Each text is read once, and every reader of the check takes from that reading what is code (a
fenced or indented code block, a code span), what is HTML (an HTML block, inline HTML, an HTML
comment), each heading with its words as rendered, each link and image with its destination,
each link reference definition wherever CommonMark allows one (in a block quote, a list item,
after a thematic break), each autolink, each anchor an HTML element declares by its `id`, or an
`a` element by its `name`, and each `href` an HTML element writes. Escaped text, an entity
reference and HTML shown inside code are text: they declare and cite nothing.

A destination is kept as written, its backslash escapes and entity references decoded, and no
destination is refused by its scheme: the parser's link normalizer and validator, which serve a
renderer, are replaced by the identity. A label matches a definition by the parser's own rule.

The parser gives each block its lines, not the place of an inline piece within a line. The places
are recorded as the parser reads: each inline rule that makes a code span, inline HTML, an
autolink, a link or an image records where it starts and ends in the block's inline text, and a
link's label and destination are recorded by the parser's own helpers as its link rule calls them,
so the destination's place is the one the parser read it from. A block's inline text is its lines
with container markers and indentation removed: each of its lines is the tail of a page's line,
so each recorded place maps to an offset of the page. Where a mapped place does not hold what the
parser read there, the reading stops with an error; no link is passed over in silence.

Offsets and lines name the text as given. A line ends where CommonMark and the parser end one, at
LF, CR LF or a CR alone (`LINE_END`, the parser's own rule): the parser reads the CR of a CR LF as a
space and a CR alone as LF, so each offset and each line it gives is the page's (`page.line_at`).
"""

from __future__ import annotations

import bisect
import functools
import html
import re
import unicodedata
from dataclasses import dataclass
from html.parser import HTMLParser
from types import SimpleNamespace
from typing import Any

from markdown_it import MarkdownIt
from markdown_it import helpers as _helpers
from markdown_it.common.utils import MD_TRIM_CHARS, unescapeAll
from markdown_it.rules_block import reference as _reference_rule
from markdown_it.rules_core.normalize import NEWLINES_RE
from markdown_it.rules_inline import autolink as _autolink_rule
from markdown_it.rules_inline import backtick as _backtick_rule
from markdown_it.rules_inline import html_inline as _html_inline_rule
from markdown_it.rules_inline import image as _image_rule
from markdown_it.rules_inline import link as _link_rule

from .errors import StdoError


# A line end, as CommonMark and the parser's normalizer read one: LF, CR LF, or a CR alone. No
# other character ends a line.
LINE_END = NEWLINES_RE


def source(text: str) -> str:
    """The text as the parser reads it, every offset kept: the CR of each CR LF a space, each CR
    alone a LF. Every pattern a reader matches across a line end reads this text; a text with no
    CR is returned as it is."""
    return text.replace("\r\n", " \n").replace("\r", "\n") if "\r" in text else text


@dataclass(frozen=True)
class Link:
    """One link as written: its form (`inline`, `reference` or `definition`), whether it is an
    image, its whole span, the span of its text (a definition's label), the destination as
    CommonMark reads it (escapes and entities decoded), and where the destination is written, its
    angle brackets included; a reference link's destination is written at its definition, so its
    own `span` is None. `label` is the label a reference link or a definition names, as the parser
    matches it."""

    form: str
    image: bool
    start: int
    end: int
    text: tuple[int, int]
    destination: str
    span: tuple[int, int] | None
    bracketed: bool = False
    title: str | None = None
    label: str = ""


@dataclass(frozen=True)
class Heading:
    """A heading: its 1-based line (a setext heading's first line), its level, its words as
    written, its words as rendered, which its anchor is made from, and its last line (a setext
    heading's underline)."""

    line: int
    level: int
    title: str
    words: str
    last: int


@dataclass(frozen=True)
class Anchor:
    """A place an HTML element outside code declares: an `id` attribute of any element, or the
    `name` attribute of an `a` element, with its 1-based line."""

    name: str
    line: int


@dataclass(frozen=True)
class Href:
    """A destination an HTML element writes outside code: an `href` or a `src` of any element,
    each URL of a `srcset`, an `object` element's `data` or a `video` element's `poster`; or a
    CommonMark autolink's destination. Its value as HTML decodes it, where the value is written,
    quotes excluded, its 1-based line, and the attribute that writes it (`autolink` for an
    autolink)."""

    value: str
    span: tuple[int, int]
    line: int
    attribute: str = "href"


@dataclass(frozen=True)
class Block:
    """A paragraph's or heading's inline text: its first line, where its text opens and ends in the
    page, and whether a list item opens with it."""

    line: int
    start: int
    end: int
    heading: bool
    item: bool


@dataclass(frozen=True)
class Page:
    """One text's Markdown structure."""

    # the lines a fenced or indented code block holds, fences included; the lines of fenced
    # blocks alone; the lines an HTML block holds
    code_lines: frozenset[int]
    fence_lines: frozenset[int]
    html_lines: frozenset[int]
    # offsets of each code span, each piece of inline HTML and each autolink
    code_spans: tuple[tuple[int, int], ...]
    html_spans: tuple[tuple[int, int], ...]
    autolinks: tuple[tuple[int, int], ...]
    headings: tuple[Heading, ...]
    links: tuple[Link, ...]
    anchors: tuple[Anchor, ...]
    hrefs: tuple[Href, ...]
    blocks: tuple[Block, ...]


# A GitHub footnote definition's opening, as GitHub's parser opens one (cmark-gfm's
# `footnote_definition`): `[^`, a label of one or more characters none of which is `]`, a space, a
# tab, a line end or NUL, then `]:`. A label with a space or a tab, or none, opens no footnote, and
# CommonMark reads the line as it would without footnotes.
_FOOTNOTE = re.compile(r"\[\^[^\] \t\r\n\x00]+\]:")


def _footnote(state: Any, start_line: int, end_line: int, silent: bool) -> bool:
    """A GitHub footnote definition, read as GitHub reads one: at most three spaces in, its opening
    (`_FOOTNOTE`), then its body, which is Markdown: the rest of that line, white space after `:`
    skipped, and each line after it four columns in, or continuing its paragraph, or blank. The
    body's blocks are read as the parser reads any block, links, code and HTML in them included;
    the opening's label and each marker `[^label]` that names it are text and no link."""
    if state.is_code_block(start_line):
        return False
    start = state.bMarks[start_line] + state.tShift[start_line]
    found = _FOOTNOTE.match(state.src, start, state.eMarks[start_line])
    if not found:
        return False
    if silent:
        return True
    after = found.end()
    content = after
    while content < state.eMarks[start_line] and state.src[content] in " \t":
        content += 1
    opener = state.push("footnote_open", "", 1)
    opener.meta = {"label": state.src[start + 2 : after - 2]}
    saved = (state.bMarks[start_line], state.tShift[start_line], state.sCount[start_line], state.parentType)
    # the body opens where its first line's text does, and its later lines four columns in
    state.blkIndent += 4
    state.bMarks[start_line] = after
    state.tShift[start_line] = content - after
    state.sCount[start_line] = state.blkIndent
    state.parentType = "footnote"
    try:
        state.md.block.tokenize(state, start_line, end_line)
    finally:
        state.blkIndent -= 4
        state.bMarks[start_line], state.tShift[start_line], state.sCount[start_line], state.parentType = saved
    opener.map = [start_line, state.line]
    state.push("footnote_close", "", -1)
    return True


class _Reader:
    """markdown-it-py's CommonMark preset, with the places of what it reads recorded, and GitHub's
    footnote definition (`_footnote`)."""

    def __init__(self) -> None:
        md = MarkdownIt("commonmark", {"inline_definitions": True, "store_labels": True})
        md.validateLink = lambda url: True  # type: ignore[method-assign]
        md.normalizeLink = lambda url: url  # type: ignore[method-assign]
        md.normalizeLinkText = lambda text: text  # type: ignore[method-assign]
        self.calls: list[tuple[Any, ...]] = []
        md.helpers = SimpleNamespace(  # type: ignore[assignment]
            parseLinkLabel=self._label,
            parseLinkDestination=self._destination,
            parseLinkTitle=_helpers.parseLinkTitle,
        )
        for name, rule in (("backticks", _backtick_rule), ("html_inline", _html_inline_rule),
                           ("autolink", _autolink_rule)):
            self._replace(md.inline.ruler, name, self._atom(rule))
        self._replace(md.inline.ruler, "link", self._link(_link_rule, image=False))
        self._replace(md.inline.ruler, "image", self._link(_image_rule, image=True))
        self._replace(md.block.ruler, "reference", self._reference(_reference_rule))
        # a footnote definition is tried where a link reference definition would be, and ends a
        # paragraph or a definition as GitHub's parser lets it
        md.block.ruler.before("reference", "footnote", _footnote, {"alt": ["paragraph", "reference"]})
        self.md = md

    @staticmethod
    def _replace(ruler: Any, name: str, fn: Any) -> None:
        index = ruler.__find__(name)
        ruler.at(name, fn, {"alt": list(ruler.__rules__[index].alt)})

    def _label(self, state: Any, start: int, disable_nested: bool = False) -> int:
        end = _helpers.parseLinkLabel(state, start, disable_nested)
        self.calls.append(("label", state.src, start, end))
        return end

    def _destination(self, string: str, pos: int, maximum: int) -> Any:
        result = _helpers.parseLinkDestination(string, pos, maximum)
        self.calls.append(("destination", string, pos, result.ok, result.pos, result.str))
        return result

    @staticmethod
    def _atom(rule: Any) -> Any:
        def recorded(state: Any, silent: bool) -> bool:
            start, count = state.pos, len(state.tokens)
            if not rule(state, silent):
                return False
            if not silent:
                for token in state.tokens[count:]:
                    if token.type in {"code_inline", "html_inline"} or (
                        token.type == "link_open" and token.markup == "autolink"
                    ):
                        token.meta["span"] = (start, state.pos)
            return True

        return recorded

    def _link(self, rule: Any, image: bool) -> Any:
        def recorded(state: Any, silent: bool) -> bool:
            start, count, mark = state.pos, len(state.tokens), len(self.calls)
            if not rule(state, silent):
                return False
            if silent:
                return True
            end, src = state.pos, state.src
            opener = start + 1 if image else start
            labels = [call for call in self.calls[mark:] if call[0] == "label" and call[1] is src and call[2] == opener]
            if not labels or labels[0][3] < 0:
                raise StdoError(f"markdown: the label of the link at {start} of a block could not be placed")
            label_end = labels[0][3]
            destination: tuple[int, int] | None = None
            if src[end - 1] == ")":
                own = [call for call in self.calls[mark:]
                       if call[0] == "destination" and call[1] is src and label_end < call[2] < end]
                if len(own) != 1:
                    raise StdoError(f"markdown: the destination of the link at {start} of a block could not be placed")
                _, _, begin, ok, finish, _ = own[0]
                destination = (begin, finish) if ok else (begin, begin)
            kind = "image" if image else "link_open"
            token = next(token for token in state.tokens[count:] if token.type == kind)
            token.meta.update(span=(start, end), text=(opener + 1, label_end), destination=destination)
            if image:
                # the image's text is read as its own inline text: its places name that text
                _shift(token.children or [], opener + 1)
            return True

        return recorded

    def _reference(self, rule: Any) -> Any:
        def recorded(state: Any, start_line: int, end_line: int, silent: bool) -> bool:
            mark = len(self.calls)
            if not rule(state, start_line, end_line, silent):
                return False
            if silent:
                return True
            token = state.tokens[-1]
            own = [call for call in self.calls[mark:] if call[0] == "destination"]
            if token.type != "definition" or len(own) != 1:
                raise StdoError(f"markdown: the definition at line {start_line + 1} could not be placed")
            _, string, begin, ok, finish, _ = own[0]
            # the rule's text is its first line from where its content opens, then each line it
            # joined from where that line's content opens: a place in it is a place in the page
            pieces: list[tuple[int, int, int]] = []  # (offset in the text, offset in the page, length)
            at, line = 0, start_line
            while at < len(string):
                piece_start = state.bMarks[line] + state.tShift[line]
                piece = state.src[piece_start : state.eMarks[line] + 1]
                if not piece or not string.startswith(piece, at):
                    raise StdoError(f"markdown: the definition at line {start_line + 1} could not be placed")
                pieces.append((at, piece_start, len(piece)))
                at += len(piece)
                line += 1

            def place(offset: int) -> int:
                # each piece holds its line's end, so an offset where one ends opens the next
                for number, (begin_at, page_at, length) in enumerate(pieces):
                    if begin_at <= offset < begin_at + length or (
                            number == len(pieces) - 1 and offset == begin_at + length):
                        return page_at + offset - begin_at
                raise StdoError(f"markdown: the definition at line {start_line + 1} could not be placed")

            label = token.meta["label"]
            token.meta["places"] = {
                "start": place(0),
                "text": (place(1), place(1 + len(label))),
                "destination": (place(begin), place(finish)) if ok else (place(begin), place(begin)),
                "written": string[begin:finish] if ok else "",
            }
            return True

        return recorded

    def read(self, text: str) -> list[Any]:
        self.calls = []
        try:
            return self.md.parse(text)
        finally:
            self.calls = []


def _shift(tokens: list[Any], by: int) -> None:
    for token in tokens:
        for key in ("span", "text", "destination"):
            value = token.meta.get(key) if token.meta else None
            if value is not None:
                token.meta[key] = (value[0] + by, value[1] + by)
        _shift(token.children or [], by)


_READER: _Reader | None = None


def _reader() -> _Reader:
    global _READER
    if _READER is None:
        _READER = _Reader()
    return _READER


class _Placer:
    """Maps an offset of a block's inline text, or an HTML block's text, to the page: each of its
    lines is the tail of a page's line, but for spaces a tab became, and its last line may have
    lost white space at its end (`trimmed`)."""

    def __init__(self, text: str, lines: list[str], starts: list[int], first: int, trimmed: bool,
                 heading: bool = False) -> None:
        self.pieces: list[tuple[int, int, int]] = []  # (offset in the text, offset in the page, length)
        at = 0
        parts = text.split("\n")
        for index, part in enumerate(parts):
            number = first + index
            if number >= len(lines):
                raise StdoError(f"markdown: a block at line {first + 1} runs past the page")
            line = lines[number]
            last = index == len(parts) - 1
            column = self._column(line, part, last and trimmed, heading)
            if column is None:
                raise StdoError(f"markdown: the text of the block at line {first + 1} could not be placed at line "
                                f"{number + 1}")
            self.pieces.append((at, starts[number] + column, len(part)))
            at += len(part) + 1
        self.starts = [piece[0] for piece in self.pieces]

    @staticmethod
    def _column(line: str, part: str, trimmed: bool, heading: bool) -> int | None:
        if heading:
            # an ATX heading's words, between its opening and any closing sequence
            found = line.find(part, line.find("#") + 1) if part else line.find("#") + 1
            return found if found >= 0 else None
        end = len(line.rstrip(MD_TRIM_CHARS)) if trimmed else len(line)
        # spaces a tab became stand before the part's own characters
        for pad in range(len(part) - len(part.lstrip(" ")) + 1):
            tail = part[pad:]
            if line[: end].endswith(tail):
                return end - len(tail) - pad
        return None

    def __call__(self, offset: int) -> int:
        # the pieces stand in order and apart, each a line of the block: the one that can hold the
        # offset is the last that opens at or before it
        index = bisect.bisect_right(self.starts, offset) - 1
        if index >= 0:
            at, page, length = self.pieces[index]
            if at <= offset <= at + length:
                return page + max(0, offset - at)
        raise StdoError("markdown: an offset of a block could not be placed")


class _Html(HTMLParser):
    """The start tags of an HTML text, with where each opens."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.tags: list[tuple[str, list[tuple[str, str | None]], tuple[int, int], str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.tags.append((tag, attrs, self.getpos(), self.get_starttag_text() or ""))


# The attributes that write a destination, with the elements that read it so (None: any element).
_URL_ATTRIBUTES: dict[str, frozenset[str] | None] = {
    "href": None, "src": None, "srcset": None, "data": frozenset({"object"}), "poster": frozenset({"video"}),
}
# A destination as an element writes it, its value quoted or bare.
_DESTINATION_ATTRIBUTES = {
    name: re.compile(r"(?<![^\s<])" + name + r"""\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))""", re.I)
    for name in _URL_ATTRIBUTES
}


def _srcset(written: str) -> list[tuple[int, int]]:
    """Where each URL of a `srcset` value stands in its text as written: candidates parted by
    commas, each a URL, a run of characters that are no white space, then its descriptors; a URL's
    trailing commas part it from the next."""
    places: list[tuple[int, int]] = []
    at = 0
    while at < len(written):
        while at < len(written) and (written[at].isspace() or written[at] == ","):
            at += 1
        if at >= len(written):
            break
        start = at
        while at < len(written) and not written[at].isspace():
            at += 1
        end = at
        if written[start:end].endswith(","):
            while end > start and written[end - 1] == ",":
                end -= 1
            places.append((start, end))
            continue
        places.append((start, end))
        depth = 0
        while at < len(written) and (depth or written[at] != ","):
            depth += {"(": 1, ")": -1}.get(written[at], 0)
            at += 1
    return places


def _html_places(content: str, at: Any, line_of: Any) -> tuple[list[Anchor], list[Href]]:
    """The anchors and destinations of an HTML text, `at` mapping its offsets to the page."""
    parser = _Html()
    parser.feed(content)
    parser.close()
    line_starts = [0]
    for index, character in enumerate(content):
        if character == "\n":
            line_starts.append(index + 1)
    anchors: list[Anchor] = []
    hrefs: list[Href] = []
    for tag, attributes, (row, column), written in parser.tags:
        opens = line_starts[row - 1] + column
        line = line_of(at(opens))
        for name, value in attributes:
            if value is None:
                continue
            if name == "id" or (name == "name" and tag == "a"):
                anchors.append(Anchor(value, line))
            readers = _URL_ATTRIBUTES.get(name, frozenset())
            if readers is not None and tag not in readers:
                continue
            found = [match for match in _DESTINATION_ATTRIBUTES[name].finditer(written)]
            match = found[0] if len(found) == 1 else None
            group = next((index for index in (1, 2, 3) if match is not None and match.group(index) is not None), 0)
            if match is None or html.unescape(match.group(group)) != value:
                raise StdoError(f"markdown: the {name} at line {line} could not be placed")
            raw = match.group(group)
            places = _srcset(raw) if name == "srcset" else [(0, len(raw))]
            for begin, end in places:
                start = at(opens + match.start(group) + begin)
                hrefs.append(Href(html.unescape(raw[begin:end]), (start, start + end - begin), line, name))
    return anchors, hrefs


# each HTML page's text is parsed once per process, one command: the cache keeps every text it parsed
@functools.lru_cache(maxsize=None)
def html_page(text: str) -> tuple[tuple[Anchor, ...], tuple[Href, ...]]:
    """The anchors and hrefs of an HTML page, which is HTML throughout: a comment declares
    nothing."""

    as_read = source(text)

    def line_of(offset: int) -> int:
        return as_read.count("\n", 0, offset) + 1

    anchors, hrefs = _html_places(as_read, lambda offset: offset, line_of)
    return tuple(anchors), tuple(hrefs)


def _words(tokens: list[Any]) -> str:
    """Inline tokens' text as rendered: text, code and an image's text; tags and marks are not."""
    out: list[str] = []
    for token in tokens:
        if token.type in {"text", "code_inline", "text_special"}:
            out.append(token.content)
        elif token.type in {"softbreak", "hardbreak"}:
            out.append(" ")
        elif token.type == "image":
            out.append(_words(token.children or []))
    return "".join(out)


@functools.lru_cache(maxsize=65536)
def plain(text: str) -> str:
    """Inline Markdown's text as rendered: each link and image read as its text, code as its
    content, entities and escapes decoded, HTML tags and emphasis marks dropped."""
    if not re.search(r"[\[\]<>&`*_\\!]", text):
        return text
    reader = _reader()
    reader.calls = []
    try:
        tokens = reader.md.parseInline(text.replace("\r", " "))
    finally:
        reader.calls = []
    return _words(tokens[0].children or []) if tokens else ""


def decoded(written: str) -> str:
    """A link destination's text, written without its angle brackets, as CommonMark reads it: its
    backslash escapes and entity references decoded."""
    return unescapeAll(written)


def slug(words: str) -> str:
    """A heading's anchor from its words as rendered, by the frame generator's rule, which
    GitHub also uses: small letters, marks dropped, each space a hyphen."""
    value = unicodedata.normalize("NFC", words.lower())
    return re.sub(r"\s", "-", re.sub(r"[^\w\-\s]", "", value))


# Each line front matter holds between its first line `---` and its closing line, each with any
# spaces or tabs after it (`_delimiter`), as the toolchain
# manager design's Page model declares it: a mapping entry, whose value is quoted whole or holds no
# `: `; a line indented under an entry; an item; a comment; a blank line.
_FRONT_LINE = re.compile(
    r"[A-Za-z0-9_-]+:(?:[ \t]*|[ \t]+(?:\"(?:[^\"\\]|\\.)*\"|'(?:[^']|'')*')[ \t]*|[ \t]+(?:(?!: ).)*)"
    r"|[ \t]+\S.*|- .*|#.*|[ \t]*"
)


def _delimiter(line: str, marks: tuple[str, ...]) -> bool:
    """Whether a line is a front-matter delimiter of `marks`: the mark at the line's start, then
    nothing but spaces or tabs, as the host's rule (Jekyll's `---\\s*`) reads one."""
    return line.rstrip(" \t") in marks


def front_opening(text: str) -> bool:
    """Whether a page's first line is a front-matter opening, `---` with any spaces or tabs after
    it, whether or not front matter follows it (`front_matter`)."""
    return _delimiter(LINE_END.split(text, 1)[0], ("---",))


def front_matter(text: str) -> int:
    """The number of lines a page's front matter holds, its first and closing lines included; 0
    where the page opens with none, and its first `---` is a thematic break. Each delimiter may
    carry spaces or tabs after it (`_delimiter`)."""
    lines = LINE_END.split(text)
    if not _delimiter(lines[0], ("---",)):
        return 0
    entry = False
    for number, line in enumerate(lines[1:], 2):
        if _delimiter(line, ("---", "...")):
            return number
        if not _FRONT_LINE.fullmatch(line) or (line[:1] in " \t" and line.strip() and not entry):
            return 0
        entry = entry or bool(line.strip()) and line[0] not in " \t#"
    return 0


# each text is parsed once per process, one command: the cache keeps every text it parsed, so a run over more
# pages than any bound would hold parses none of them again; its memory grows with the texts the command reads
@functools.lru_cache(maxsize=None)
def parse(text: str) -> Page:
    """The Markdown structure of one text. Front matter (`front_matter`) is read as a code block
    is read: blank lines to the parser, code lines to the check."""
    as_read = source(text)
    lines = as_read.split("\n")
    starts = [0]
    for line in lines[:-1]:
        starts.append(starts[-1] + len(line) + 1)
    front = front_matter(text)
    if front:
        end = starts[front] if front < len(starts) else len(as_read)
        as_read = re.sub(r"[^\n]", " ", as_read[:end]) + as_read[end:]

    def line_of(offset: int) -> int:
        return as_read.count("\n", 0, offset) + 1

    code: set[int] = set()
    fences: set[int] = set()
    html_lines: set[int] = set()
    code_spans: list[tuple[int, int]] = []
    html_spans: list[tuple[int, int]] = []
    autolinks: list[tuple[int, int]] = []
    headings: list[Heading] = []
    links: list[Link] = []
    anchors: list[Anchor] = []
    hrefs: list[Href] = []
    blocks: list[Block] = []
    code.update(range(1, front + 1))
    tokens = _reader().read(as_read)
    for index, token in enumerate(tokens):
        if token.type in {"fence", "code_block"} and token.map:
            held = range(token.map[0] + 1, token.map[1] + 1)
            code.update(held)
            if token.type == "fence":
                fences.update(held)
        elif token.type == "html_block" and token.map:
            html_lines.update(range(token.map[0] + 1, token.map[1] + 1))
            placer = _Placer(token.content, lines, starts, token.map[0], trimmed=False)
            found, written = _html_places(token.content, placer, line_of)
            anchors += found
            hrefs += written
        elif token.type == "definition" and token.meta and "places" in token.meta:
            places = token.meta["places"]
            written = places["written"]
            span = places["destination"]
            if as_read[span[0] : span[1]] != written:
                raise StdoError(f"markdown: the definition at line {token.map[0] + 1} could not be placed")
            bracketed = written.startswith("<")
            title = token.meta.get("title") or None
            links.append(Link("definition", False, places["start"], span[1], places["text"], token.meta["url"],
                              span, bracketed, title, token.meta["id"]))
        elif token.type == "inline" and token.map:
            opener = tokens[index - 1] if index else None
            heading = opener is not None and opener.type == "heading_open"
            atx = heading and opener.markup.startswith("#")
            placer = _Placer(token.content, lines, starts, token.map[0], trimmed=True, heading=atx)
            item = index >= 2 and tokens[index - 2].type == "list_item_open" and tokens[index - 2].map is not None \
                and tokens[index - 2].map[0] == token.map[0]
            blocks.append(Block(token.map[0] + 1, placer(0), placer(len(token.content)), heading, item))
            if heading:
                headings.append(Heading(token.map[0] + 1, int(opener.tag[1]), token.content,
                                        _words(token.children or []), opener.map[1]))
            _inline(token.children or [], token.content, placer, as_read, line_of, code_spans, html_spans,
                    autolinks, links, anchors, hrefs)
    links.sort(key=lambda link: (link.start, link.end))
    return Page(frozenset(code), frozenset(fences), frozenset(html_lines), tuple(code_spans), tuple(html_spans),
                tuple(autolinks), tuple(headings), tuple(links), tuple(anchors), tuple(hrefs), tuple(blocks))


def _inline(children: list[Any], content: str, at: _Placer, source: str, line_of: Any,
            code_spans: list, html_spans: list, autolinks: list, links: list, anchors: list, hrefs: list) -> None:
    for token in children:
        meta = token.meta or {}
        if token.type == "code_inline" and "span" in meta:
            code_spans.append((at(meta["span"][0]), at(meta["span"][1])))
        elif token.type == "html_inline" and "span" in meta:
            begin = meta["span"][0]
            html_spans.append((at(begin), at(meta["span"][1])))
            found, written = _html_places(token.content, lambda offset: at(begin + offset), line_of)
            anchors += found
            hrefs += written
        elif token.type == "link_open" and token.markup == "autolink" and "span" in meta:
            autolinks.append((at(meta["span"][0]), at(meta["span"][1])))
            # its destination, between its angle brackets: an email address's reads with `mailto:`
            inner = (at(meta["span"][0] + 1), at(meta["span"][1] - 1))
            hrefs.append(Href(str(token.attrGet("href") or ""), inner, line_of(inner[0]), "autolink"))
        elif token.type in {"link_open", "image"} and "span" in meta:
            image = token.type == "image"
            start, end = at(meta["span"][0]), at(meta["span"][1])
            text = (at(meta["text"][0]), at(meta["text"][1]))
            destination = token.attrGet("src" if image else "href")
            destination = "" if destination is None else str(destination)
            title = token.attrGet("title")
            label = str(meta.get("label") or "")
            if meta.get("destination") is not None:
                begin, finish = meta["destination"]
                written = content[begin:finish]
                span = (at(begin), at(finish))
                bracketed = written.startswith("<")
                read = unescapeAll(written[1:-1] if bracketed else written)
                if read != destination or source[span[0] : span[1]] != written:
                    raise StdoError(f"markdown: the link at line {line_of(start)} could not be placed")
                links.append(Link("inline", image, start, end, text, destination, span, bracketed,
                                  None if title is None else str(title)))
            else:
                links.append(Link("reference", image, start, end, text, destination, None, False,
                                  None if title is None else str(title), label))
        if token.children:
            # an image's text is read as the parser reads it, a link written in it included
            _inline(token.children, content, at, source, line_of, code_spans, html_spans, autolinks, links,
                    anchors, hrefs)


def blanked(text: str, ranges: list[tuple[int, int]] | tuple[tuple[int, int], ...], mark: str = " ") -> str:
    """The text with each range's characters replaced by `mark`, line ends kept, every offset kept."""
    parts: list[str] = []
    at = 0
    for start, end in sorted(ranges):
        if start < at:
            start = at
        if end <= start:
            continue
        parts.append(text[at:start])
        parts.append(re.sub(r"[^\r\n]", mark, text[start:end]))
        at = end
    parts.append(text[at:])
    return "".join(parts)
