"""The one reader of Markdown links that the reference check, `--cited`, `stdo retarget` and
`stdo record-names` use, by CommonMark's rules for links.

It reads inline links, `[text](destination "title")`, with a destination in angle brackets,
which may hold spaces, or bare, with balanced parentheses and no space; full, collapsed and
shortcut reference links, `[text][label]`, `[label][]` and `[label]`, each only where a link
reference definition, `[label]: destination "title"`, defines its label, matched by Unicode
case fold with white space collapsed; and images, `![text](destination)`. A label may hold
brackets that are balanced or escaped, and holds no link: a link inside the label of another
makes the outer one plain text. Code spans, autolinks and raw HTML tags bind more tightly than
a link's brackets. A link reference definition opens a block and does not interrupt a
paragraph. A blank line or a heading ends a paragraph, so no link reads across one.

The caller passes text whose code blocks, code spans and HTML comments are blanked with their
offsets kept, as the check reads every page. What the reader returns names offsets in that
text, so a rewrite of a span edits the page as written. Text written as an inline link whose
destination fails CommonMark's rules, such as `[x](my page.md)`, renders as plain text: it is
returned apart, so the check can report it rather than pass it as a link.
"""

from __future__ import annotations

import html
import re
from dataclasses import dataclass

_PUNCTUATION = frozenset("!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~")
# An autolink, `<scheme:...>` or `<address@host>`, and a raw HTML tag: each binds more tightly
# than a link's brackets.
_AUTOLINK = re.compile(r"<[A-Za-z][A-Za-z0-9+.-]{1,31}:[^\s<>]*>|<[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+>")
_ATTRIBUTE = r"""(?:\s+[A-Za-z_:][\w.:-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)"""
_HTML_TAG = re.compile(r"<[A-Za-z][A-Za-z0-9-]*" + _ATTRIBUTE + r"*\s*/?>|</[A-Za-z][A-Za-z0-9-]*\s*>")
_HEADING_LINE = re.compile(r"^ {0,3}#{1,6}(?:[ \t]|$)")
_DEFINITION_OPEN = re.compile(r"^ {0,3}\[")


@dataclass(frozen=True)
class Link:
    """One link as written: its form (`inline`, `reference` or `definition`), whether it is an
    image, its whole span, the span of its text (a definition's label), the destination as
    CommonMark reads it (escapes and entities decoded), and where the destination is written,
    its angle brackets included; a reference link's destination is written at its definition,
    so its own `span` is None. `label` is the normalized label a reference link or a definition
    names."""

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
class Broken:
    """Text written as an inline link that CommonMark reads as plain text: its whole span, the
    span of its text and what stands between its parentheses, as written."""

    start: int
    end: int
    text: tuple[int, int]
    written: str
    span: tuple[int, int]


def normalize_label(label: str) -> str:
    """A link label as CommonMark matches it: white space collapsed, Unicode case fold."""
    return " ".join(label.split()).casefold()


def decode(value: str) -> str:
    """A destination or title as CommonMark reads it: backslash escapes of ASCII punctuation
    and entity references decoded."""
    out: list[str] = []
    index = 0
    while index < len(value):
        character = value[index]
        if character == "\\" and index + 1 < len(value) and value[index + 1] in _PUNCTUATION:
            out.append(value[index + 1])
            index += 2
            continue
        out.append(character)
        index += 1
    return html.unescape("".join(out))


def _skip_space(text: str, index: int, newline: bool = True) -> int:
    """The offset after spaces and tabs, and at most one line ending where `newline`."""
    seen = False
    while index < len(text):
        character = text[index]
        if character in " \t":
            index += 1
        elif character == "\n" and newline and not seen:
            seen = True
            index += 1
        else:
            break
    return index


def _destination(text: str, index: int) -> tuple[str, int, int, bool] | None:
    """A link destination at `index`: (as written, its start, its end, in angle brackets), or None."""
    if index < len(text) and text[index] == "<":
        at = index + 1
        while at < len(text):
            character = text[at]
            if character == "\\" and at + 1 < len(text) and text[at + 1] in _PUNCTUATION:
                at += 2
                continue
            if character in "\n<":
                return None
            if character == ">":
                return text[index + 1 : at], index, at + 1, True
            at += 1
        return None
    at = index
    depth = 0
    while at < len(text):
        character = text[at]
        if character == "\\" and at + 1 < len(text) and text[at + 1] in _PUNCTUATION:
            at += 2
            continue
        if character == "(":
            depth += 1
            if depth > 32:
                return None
        elif character == ")":
            if depth == 0:
                break
            depth -= 1
        elif character.isspace() or ord(character) < 0x20 or ord(character) == 0x7F:
            break
        at += 1
    if at == index or depth:
        return None
    return text[index:at], index, at, False


def _title(text: str, index: int) -> tuple[str, int] | None:
    """A link title at `index`, in double quotes, single quotes or parentheses: (as written,
    its end), or None. A title holds no blank line."""
    if index >= len(text) or text[index] not in "\"'(":
        return None
    closing = ")" if text[index] == "(" else text[index]
    at = index + 1
    while at < len(text):
        character = text[at]
        if character == "\\" and at + 1 < len(text) and text[at + 1] in _PUNCTUATION:
            at += 2
            continue
        if character == closing:
            return text[index + 1 : at], at + 1
        if closing == ")" and character == "(":
            return None
        if character == "\n" and re.match(r"[ \t]*\n", text[at + 1 :]):
            return None
        at += 1
    return None


def _inline(text: str, index: int) -> tuple[int, str, tuple[int, int] | None, bool, str | None] | None:
    """An inline link's parenthesised part at `index`, the `(` after its text: (its end, the
    destination as written, where it is written, in angle brackets, the title), or None."""
    if index >= len(text) or text[index] != "(":
        return None
    at = _skip_space(text, index + 1)
    written, span, bracketed, title = "", None, False, None
    if at < len(text) and text[at] != ")":
        found = _destination(text, at)
        if found is None:
            return None
        written, start, end, bracketed = found
        span = (start, end)
        at = end
        after = _skip_space(text, at)
        if after < len(text) and after > at and text[after] in "\"'(":
            titled = _title(text, after)
            if titled is None:
                return None
            title, at = titled
            at = _skip_space(text, at)
        else:
            at = after
    if at >= len(text) or text[at] != ")":
        return None
    return at + 1, written, span, bracketed, title


def _label_at(text: str, index: int) -> tuple[str, int] | None:
    """A link label at `index`, the `[` that opens it: (its text, its end), or None. A label
    holds no unescaped bracket, at most 999 characters and one that is not white space."""
    if index >= len(text) or text[index] != "[":
        return None
    at = index + 1
    while at < len(text) and at - index <= 1000:
        character = text[at]
        if character == "\\" and at + 1 < len(text) and text[at + 1] in _PUNCTUATION:
            at += 2
            continue
        if character == "[":
            return None
        if character == "]":
            inner = text[index + 1 : at]
            return (inner, at + 1) if inner.strip() and len(inner) <= 999 else None
        if character == "\n" and re.match(r"[ \t]*\n", text[at + 1 :]):
            return None
        at += 1
    return None


def _definitions(text: str) -> tuple[list[Link], list[tuple[int, int]]]:
    """Each link reference definition, and the spans of the lines they hold. A definition opens
    a block: at the page's start, after a blank line, a heading or another definition."""
    found: list[Link] = []
    spans: list[tuple[int, int]] = []
    starts = [0] + [match.end() for match in re.finditer(r"\n", text)]
    lines = text.split("\n")
    open_block = True  # whether a paragraph is open before this line
    number = 0
    while number < len(lines):
        line = lines[number]
        start = starts[number]
        if not line.strip():
            open_block = True
            number += 1
            continue
        if open_block and _DEFINITION_OPEN.match(line):
            definition = _definition(text, start + line.index("["))
            if definition is not None:
                link, end = definition
                found.append(link)
                spans.append((start, end))
                number = len(lines) if end >= len(text) else text.count("\n", 0, end)
                open_block = True
                continue
        open_block = bool(_HEADING_LINE.match(line))
        number += 1
    return found, spans


def _definition(text: str, index: int) -> tuple[Link, int] | None:
    """A link reference definition whose label opens at `index`: (the link, the end of its
    last line), or None."""
    label = _label_at(text, index)
    if label is None:
        return None
    inner, at = label
    if at >= len(text) or text[at] != ":":
        return None
    at = _skip_space(text, at + 1)
    found = _destination(text, at)
    if found is None:
        return None
    written, start, end, bracketed = found
    if not bracketed and not written:
        return None
    line_end = text.find("\n", end)
    line_end = len(text) if line_end < 0 else line_end
    title = None
    after = _skip_space(text, end)
    titled = _title(text, after) if after > end else None
    if titled is not None:
        close = titled[1]
        rest_end = text.find("\n", close)
        rest_end = len(text) if rest_end < 0 else rest_end
        if not text[close:rest_end].strip():
            title, line_end = titled[0], rest_end
        elif text[end:line_end].strip():
            return None  # a title with text after it, on the destination's line
    elif text[end:line_end].strip():
        return None
    link = Link(
        "definition", False, index, end, (index + 1, index + 1 + len(inner)), decode(written), (start, end),
        bracketed, None if title is None else decode(title), normalize_label(inner),
    )
    return link, min(len(text), line_end + 1)


def read(text: str) -> tuple[list[Link], list[Broken]]:
    """Every link in `text`, in the order of their starts, and every text written as an inline
    link that is none."""
    definitions, defined_spans = _definitions(text)
    labels = {}
    for definition in definitions:
        labels.setdefault(definition.label, definition)
    links: list[Link] = list(definitions)
    broken: list[Broken] = []
    # (offset of `[`, image, active)
    openers: list[list] = []
    index = 0
    skip = sorted(defined_spans)
    while index < len(text):
        if skip and index >= skip[0][0]:
            index = skip.pop(0)[1]
            openers.clear()
            continue
        character = text[index]
        if character == "\\" and index + 1 < len(text) and text[index + 1] in _PUNCTUATION:
            index += 2
            continue
        if character == "\n":
            following = text[index + 1 : text.find("\n", index + 1) if "\n" in text[index + 1 :] else len(text)]
            if not following.strip() or _HEADING_LINE.match(following):
                openers.clear()
            elif index > 0 and _HEADING_LINE.match(text[text.rfind("\n", 0, index) + 1 : index]):
                openers.clear()
            index += 1
            continue
        if character == "<":
            atom = _AUTOLINK.match(text, index) or _HTML_TAG.match(text, index)
            if atom:
                index = atom.end()
                continue
        if character == "!" and text[index + 1 : index + 2] == "[":
            openers.append([index, True, True])
            index += 2
            continue
        if character == "[":
            openers.append([index, False, True])
            index += 1
            continue
        if character != "]" or not openers:
            index += 1
            continue
        opener = openers.pop()
        start, image, active = opener
        if not active:
            index += 1
            continue
        open_at = start + (2 if image else 1)
        content = (open_at, index)
        inline = _inline(text, index + 1)
        link: Link | None = None
        end = index + 1
        if inline is not None:
            end, written, span, bracketed, title = inline
            link = Link("inline", image, start, end, content, decode(written), span, bracketed,
                        None if title is None else decode(title))
        else:
            if text[index + 1 : index + 2] == "(":
                close = text.find(")", index + 2)
                line_end = text.find("\n", index + 2)
                stop = close if close >= 0 and (line_end < 0 or close < line_end) else (
                    line_end if line_end >= 0 else len(text))
                written = text[index + 2 : stop]
                if written.strip():
                    broken.append(Broken(start, stop + (1 if stop == close else 0), content, written,
                                         (index + 2, stop)))
            following = _label_at(text, index + 1)
            if following is not None:
                defined = labels.get(normalize_label(following[0]))
                if defined is not None:
                    end = following[1]
            elif text[index + 1 : index + 3] == "[]":
                defined = labels.get(normalize_label(text[open_at:index]))
                if defined is not None:
                    end = index + 3
            else:
                defined = labels.get(normalize_label(text[open_at:index])) if text[open_at:index].strip() else None
            if defined is not None:
                link = Link("reference", image, start, end, content, defined.destination, None,
                            defined.bracketed, defined.title, defined.label)
        if link is None:
            index += 1
            continue
        links.append(link)
        if not image:
            # a link holds no link: every earlier `[` opens none now
            for earlier in openers:
                if not earlier[1]:
                    earlier[2] = False
        index = end
    # a link inside the text of an image stands; one around a link does not, which the
    # deactivated openers ensured; an image whose text holds a link keeps both
    links.sort(key=lambda link: (link.start, link.end))
    return links, broken


def plain_text(text: str) -> str:
    """The text with each link and image read as its text, as a heading's words are."""
    links, _ = read(text)
    out: list[str] = []
    at = 0
    for link in links:
        if link.form == "definition" or link.start < at:
            continue
        out.append(text[at : link.start])
        out.append(plain_text(text[link.text[0] : link.text[1]]))
        at = link.end
    out.append(text[at:])
    return "".join(out)
