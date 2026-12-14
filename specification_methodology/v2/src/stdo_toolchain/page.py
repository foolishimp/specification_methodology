"""A page: what the reference tooling knows of one file it reads, made once from the file's bytes.

`check-references`, `--cited`, `record-names` and `stdo retarget` read every file through this
value. It owns the decoded text (a UTF-8 byte order mark removed and recorded), the one line
model, the parse (`commonmark.parse`, which owns front matter), each heading with its anchor and
aliases, the anchors HTML elements declare by line, sections and the lines of a generated region.
A file that is not a readable text page is a `NotAPage` with its reason. No reader splits a page
into lines, counts its line ends, parses it or numbers its headings for itself.

A line ends where CommonMark ends one, at LF, CR LF or a CR alone (`commonmark.LINE_END`, the
parser's own rule); no other character ends a line, and a final line end opens no line.
"""

from __future__ import annotations

import bisect
import contextlib
import contextvars
import functools
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable, Iterable, Iterator, TypeVar

from . import commonmark as _md
from . import util as _util

T = TypeVar("T")

BYTE_ORDER_MARK = "\ufeff"

# Why a file is not a readable text page: a folder, a special file (a named pipe, a socket or a
# device, which is never opened), a file the process cannot read, a file that holds a NUL byte,
# bytes that are not UTF-8, or no file at all.
FOLDER = "folder"
SPECIAL = "special"
INACCESSIBLE = "inaccessible"
NUL = "nul"
NOT_UTF8 = "not-utf-8"
ABSENT = "absent"


@dataclass(frozen=True)
class NotAPage:
    """A file the tooling cannot read as a text page, with why: `FOLDER`, `SPECIAL`, `INACCESSIBLE`,
    `NUL`, `NOT_UTF8` or `ABSENT`; for `INACCESSIBLE`, the error."""

    why: str
    detail: str = ""


def lines(text: str) -> list[str]:
    """A text's lines, each without its line end: a line ends at LF, CR LF or a CR alone, and a
    final line end opens no line."""
    if not text:
        return []
    found = _md.LINE_END.split(text)
    if found[-1] == "":
        found.pop()
    return found


@functools.lru_cache(maxsize=256)
def _starts(text: str) -> tuple[int, ...]:
    return (0, *(match.end() for match in _md.LINE_END.finditer(text)))


def line_at(text: str, offset: int) -> int:
    """The 1-based line of a text that holds `offset`: one more than the line ends before it. A
    text derived from a page with every offset and line end kept, as `commonmark.blanked` keeps
    them, numbers its lines as the page does."""
    return bisect.bisect_right(through(_starts, text), offset)


def numbered(bases: Iterable[str]) -> list[str]:
    """The anchor of each heading of a page, in page order, from the base anchor its words make:
    a count is kept for each base anchor and each anchor a heading takes is held; a heading whose
    base anchor is not held takes it, any other its base anchor, a hyphen and that base anchor's
    count, stepped until the anchor is not held. `Notes`, `Notes`, `Notes 1` hold `notes`,
    `notes-1`, `notes-1-1`."""
    counts: dict[str, int] = {}
    held: set[str] = set()
    anchors: list[str] = []
    for base in bases:
        anchor = base
        while anchor in held:
            counts[base] = counts.get(base, 0) + 1
            anchor = f"{base}-{counts[base]}"
        held.add(anchor)
        anchors.append(anchor)
    return anchors


# A heading's alias line: the one line directly after the heading that holds anchor elements only,
# each keeping the anchor of a name the heading had, such as `<a id="evidence"></a>` after
# `## Evidence of claims`. The pattern states the line's form, which the rule names; the anchors
# are the parser's.
ALIAS_LINE = re.compile(r"""^[ ]{0,3}(?:<a\s+(?:id|name)\s*=\s*["'][^"']+["']\s*>\s*</a>[ \t]*)+$""", re.I)


@dataclass(frozen=True)
class Heading:
    """A heading the parser reads: its first and last line (a setext heading's underline), its
    level, its words as written, the anchor its words make (`base`), its anchor among the page's
    headings and the aliases on its alias line."""

    line: int
    last: int
    level: int
    title: str
    base: str
    anchor: str
    aliases: tuple[str, ...]


def anchor_slug(title: str) -> str:
    """The anchor a heading's words make: its words as the parser renders them (links and images
    as their text, code as its content, entities and escapes decoded, tags and emphasis marks
    dropped), then the frame generator's slug rule."""
    return _md.slug(through(_md.plain, title))


class Page:
    """One text, read as a page. Each fact is computed once, when a reader first asks for it."""

    def __init__(self, text: str, bom: bool = False) -> None:
        self.text = text
        # whether the bytes opened with a byte order mark, which a writer writes back
        self.bom = bom

    @functools.cached_property
    def lines(self) -> tuple[str, ...]:
        return tuple(lines(self.text))

    def line_at(self, offset: int) -> int:
        return line_at(self.text, offset)

    def line(self, number: int) -> str:
        """The text of a 1-based line; "" past the last."""
        return self.lines[number - 1] if 1 <= number <= len(self.lines) else ""

    def starts(self) -> tuple[int, ...]:
        """The offset where each line opens."""
        return through(_starts, self.text)

    @functools.cached_property
    def structure(self) -> _md.Page:
        """The text's Markdown structure, parsed once per text (`commonmark.parse`), a text read
        `apart` once in that reading."""
        return through(_md.parse, self.text)

    @functools.cached_property
    def anchors_by_line(self) -> dict[int, tuple[str, ...]]:
        """The anchors HTML elements outside code declare, by line."""
        found: dict[int, list[str]] = {}
        for anchor in self.structure.anchors:
            found.setdefault(anchor.line, []).append(anchor.name)
        return {line: tuple(names) for line, names in found.items()}

    @functools.cached_property
    def headings(self) -> tuple[Heading, ...]:
        parsed = self.structure.headings
        bases = [anchor_slug(heading.title) for heading in parsed]
        found: list[Heading] = []
        for heading, base, anchor in zip(parsed, bases, numbered(bases)):
            following = self.line(heading.last + 1)
            aliases = self.anchors_by_line.get(heading.last + 1, ()) if ALIAS_LINE.match(following) else ()
            found.append(Heading(heading.line, heading.last, heading.level, heading.title, base, anchor, aliases))
        return tuple(found)

    @functools.cached_property
    def heading_lines(self) -> dict[int, Heading]:
        """Each heading by every line it holds: an ATX heading's one line, a setext heading's
        words and underline."""
        return {number: heading for heading in self.headings for number in range(heading.line, heading.last + 1)}

    @functools.cached_property
    def section_anchors(self) -> tuple[str, ...]:
        """For each line, the anchor of the section that holds it, from its heading to the next
        heading of any level; "" before the first heading."""
        heads = {heading.line: heading.anchor for heading in self.headings}
        current, anchors = "", []
        for number in range(1, len(self.lines) + 1):
            current = heads.get(number, current)
            anchors.append(current)
        return tuple(anchors)

    def sections(self, anchors: Iterable[str]) -> set[int]:
        """The lines of each section whose heading's anchor is one of `anchors`, from its heading
        to the next heading of the same or a higher level."""
        wanted = set(anchors)
        inside: set[int] = set()
        headings = self.headings
        for index, heading in enumerate(headings):
            if heading.anchor not in wanted:
                continue
            end = len(self.lines)
            for later in headings[index + 1:]:
                if later.level <= heading.level:
                    end = later.line - 1
                    break
            inside.update(range(heading.line, end + 1))
        return inside

    def region(self, start: str, end: str, once: bool = False) -> set[int]:
        """The lines of the one region a writer marks, its start line through its end line, where
        the page holds one start line and one end line, the start first, each the marker alone on
        its line as the writer writes it; with `once`, also where the text holds each marker once,
        as `stdo bootstrap` counts them. Otherwise none: a marker line is an HTML comment, and the
        lines after it are read."""
        starts = [number for number, line in enumerate(self.lines, 1) if line == start]
        ends = [number for number, line in enumerate(self.lines, 1) if line == end]
        if len(starts) != 1 or len(ends) != 1 or ends[0] < starts[0]:
            return set()
        if once and (self.text.count(start) != 1 or self.text.count(end) != 1):
            return set()
        return set(range(starts[0], ends[0] + 1))


def of(text: str, bom: bool = False) -> Page:
    """The page a text reads as: one value per text in a command (`reading`); outside one, a new
    value."""
    held = _READ.get()
    if held is None:
        return Page(text, bom)
    page = held.texts.get((text, bom))
    if page is None:
        page = held.texts[(text, bom)] = Page(text, bom)
    return page


def decode(data: bytes) -> Page | NotAPage:
    """A file's bytes as a page: UTF-8 text without a NUL byte, a byte order mark that opens it
    removed and recorded."""
    if b"\x00" in data:
        return NotAPage(NUL)
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        return NotAPage(NOT_UTF8)
    if text.startswith(BYTE_ORDER_MARK):
        return of(text[len(BYTE_ORDER_MARK):], True)
    return of(text)


def encode(page: Page, text: str) -> bytes:
    """A page's new text as the bytes a writer writes: UTF-8, the byte order mark written back
    where the page held one."""
    return ((BYTE_ORDER_MARK if page.bom else "") + text).encode("utf-8")


@dataclass
class _Reading:
    """What one command has read: each file, read once, so every later request for a file in the
    command gets the same value and a page edited while a command runs is read in one version;
    each text's page, made once; and the store's verification of each basis, made once."""

    files: dict[Path, Page | NotAPage] = field(default_factory=dict)
    # the bytes of a file that is no text page, kept from its one read only where the read asked (`read` with
    # `keep`): the names record's, which `record-names` compares its write with
    raw: dict[Path, bytes] = field(default_factory=dict)
    texts: dict[tuple[str, bool], Page] = field(default_factory=dict)
    links: dict[Path, bool] = field(default_factory=dict)
    basis: dict[tuple[Path, Any], Any] = field(default_factory=dict)
    # a reading `apart`: the reading it stands inside, which reads every file, and what `through`
    # computed in it, dropped with it
    outer: "_Reading | None" = None
    apart: bool = False
    computed: dict[tuple[Any, ...], Any] = field(default_factory=dict)


_READ: contextvars.ContextVar[_Reading | None] = contextvars.ContextVar("_READ", default=None)


@contextlib.contextmanager
def reading() -> Iterator[None]:
    """One command's reading: each file it reads is read once. A reading inside another is the
    same reading."""
    token = _READ.set(_Reading()) if _READ.get() is None else None
    try:
        yield
    finally:
        if token is not None:
            _READ.reset(token)


@contextlib.contextmanager
def apart() -> Iterator[None]:
    """A reading of texts no file holds, each asked for once: a page as one rewrite or one remedy
    would leave it, read back to decide or verify it (`reference_binding._anchor_reads`,
    `reference_binding._address_change`, `retarget._verify_plain`). Each page it makes is parsed,
    and what is read of it computed, past the caches that keep a text for the process (`through`),
    and is dropped when it ends; a file read inside it is read by the reading it stands inside, as
    any other request for the file."""
    outer = _READ.get()
    token = _READ.set(_Reading(links=outer.links, basis=outer.basis, outer=outer, apart=True) if outer is not None
                      else _Reading(apart=True))
    try:
        yield
    finally:
        _READ.reset(token)


def kept() -> bool:
    """Whether a text read now may be kept for later requests: not inside `apart`."""
    held = _READ.get()
    return held is None or not held.apart


def through(cache: Callable[..., T], *args: Any) -> T:
    """A cached function of a text, applied to `args`: by its cache, or inside `apart` past it,
    once in the reading apart, which keeps the value until it ends, so the cache keeps nothing
    read apart."""
    if kept():
        return cache(*args)
    computed, key = _READ.get().computed, (cache.__wrapped__, *args)
    if key not in computed:
        computed[key] = cache.__wrapped__(*args)
    return computed[key]


def one_reading(command: Callable[..., T]) -> Callable[..., T]:
    """A command that reads each file once: its body runs inside one `reading`."""

    @functools.wraps(command)
    def read_once(*args: Any, **kwargs: Any) -> T:
        with reading():
            return command(*args, **kwargs)

    return read_once


def linked(path: Path, root: Path) -> bool:
    """Whether a path below `root` is a symlink or lies below one: each path asked once in a command
    (`reading`), so the paths below one folder ask of it once."""
    held = _READ.get()
    memo = held.links if held is not None else {}
    found = memo.get(path)
    if found is None:
        found = path != root and (path.is_symlink() or (path.parent not in (root, path) and linked(path.parent, root)))
        memo[path] = found
    return found


def basis(key: tuple[Path, Any], verify: Callable[[], T]) -> T:
    """The store's verification of a definition's basis, made once in a command (`reading`), so
    the store reads its files once in the command; outside one, made now."""
    held = _READ.get()
    if held is None:
        return verify()
    if key not in held.basis:
        held.basis[key] = verify()
    return held.basis[key]


def read(path: Path, keep: bool = False) -> Page | NotAPage:
    """A file as a page, read once in a command (`reading`); outside one, read now. Inside
    `apart`, read by the reading it stands inside. What the one read found, absence included, is
    the value every later request gets. With `keep`, the bytes of a file that is no text page are
    kept from that same read, for `held`; a file read before without `keep` keeps none."""
    held = _READ.get()
    if held is not None and held.apart:
        token = _READ.set(held.outer)
        try:
            return read(path, keep)
        finally:
            _READ.reset(token)
    if held is not None and path in held.files:
        return held.files[path]
    # the path's kind is taken before it is opened, and only a regular file is opened, waiting on no writer
    # (`util.classified_bytes`), so no special file blocks a command
    data = None
    try:
        kind, data = _util.classified_bytes(path)
    except OSError as error:
        value: Page | NotAPage = NotAPage(INACCESSIBLE, error.strerror or str(error))
    else:
        value = (decode(data) if data is not None else
                 NotAPage({_util.ABSENT_PATH: ABSENT, _util.FOLDER_PATH: FOLDER}.get(kind, SPECIAL)))
    if held is not None:
        held.files[path] = value
        if keep and data is not None and isinstance(value, NotAPage):
            held.raw[path] = data
    return value


def held(path: Path) -> bytes | None:
    """The bytes of a file that is no text page, kept from the command's one read of it (`read` with
    `keep`); None where that read kept none."""
    reading = _READ.get()
    while reading is not None and reading.apart:
        reading = reading.outer
    return reading.raw.get(path) if reading is not None else None
