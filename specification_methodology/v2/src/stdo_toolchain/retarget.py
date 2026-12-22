"""`stdo retarget`: the mechanical repair of a move.

A page renamed, moved or split, a section moved to another page, or the heading an
id opens moved: every citation the reference check itself reads of the old place is
rewritten to the new one, from the spans the check records as it reads them, and
nothing else is. What it cannot rewrite, it lists. It writes only with `write`, and
never into a record, a generated region, another Product's tree or the basis.
"""

from __future__ import annotations

import bisect
import dataclasses
import hashlib
import html
import json
import os
import re
import stat
import subprocess
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from urllib.parse import unquote, urlsplit

from . import commonmark as _md
from . import page as _page_model
from . import reference_binding as rb
from .decisions import first_match, sole
from .errors import StdoError
from .util import FileChanged, Renamed, file_bytes, renamed, write_whole

RETARGET_KIND = "stdo.retarget"

# Why a citation in a form that cannot carry the new path is not rewritten.
_UNWRITABLE = (
    "the new path holds what the form cannot carry as written: a space, a parenthesis, an angle bracket, `%`, "
    "`?` or `#` in a bare path or a path in angle brackets, a parenthesis or an angle bracket in an HTML "
    "element's path, a comma in a srcset; cite the page by a Markdown link, whose destination in angle "
    "brackets holds it"
)

# Why a Markdown link that needs angle brackets for its new path keeps its old form: what
# follows the path holds what a destination in angle brackets cannot carry as written.
_UNBRACKETED = (
    "the new path needs angle brackets, and the link's query or fragment holds an angle bracket or a "
    "line end, which a destination in angle brackets cannot carry as written; rewrite it by hand"
)

# The domain outcomes of `retarget`, each by the name its result or its exit gives it: an item by the list it stands
# in, a mention and a citation through a symlink, which stand among the items not changed, by their rule too, a
# names-record change by its list in `names_record`, and a run by its exit status. The design page maps each to its
# value of FOUNDATIONS, Results once, as a total function a consumer applies; a result states the domain outcome only.
OUTCOMES: tuple[str, ...] = (
    "changes", "kept", "not_changed", "not_changed, mention", "not_changed, symlink",
    "names_record.dropped", "names_record.recorded", "names_record.would_drop", "names_record.would_record",
    "names_record.kept", "names_record.refused",
    "exit 0", "exit 1", "exit 2", "exit 2, hold",
)

# The origin of a moved text's own links, as the names record's own-link witness shows it (`_origin`): `first`,
# the links stand as written at the old place, the one origin under which they are re-based; `completed`, the record
# shows them as they stand at the new place and not at the old; `obsolete`, it shows the old place's links, and
# they differ; `missing`, it shows none of the old place's; `ambiguous`, none of these, or units that disagree.
ORIGINS: tuple[str, ...] = ("first", "completed", "obsolete", "missing", "ambiguous")

# The value given with `--from-record` (`_given`), against the names record the run reads: `absent`, none given;
# `matches`, the record lists the old page and `reference_binding._move_basis` of it and the record's witness of it
# is the value; `other`, any other.
FROM_RECORD: tuple[str, ...] = ("absent", "matches", "other")

# A supplied value is checked even when the move needs no re-base.
HOLDS: tuple[str, ...] = ORIGINS[1:] + ("other-value",)


class _Held(StdoError):
    """No writes. The listing includes the evidence and proposed changes."""

    def __init__(self, message: str, listing: dict[str, Any]) -> None:
        super().__init__(message)
        self.listing = listing


@dataclass
class _Move:
    """What moved: a page (`anchor` None), a heading of a page, or the heading an id opens."""

    kind: str  # "page", "heading" or "id"
    old: Path | None = None
    anchor: str | None = None
    new: Path | None = None
    new_anchor: str | None = None
    ident: str = ""
    # False where the old page is not there and no names record lists it, the record read not
    # listing it or no record being read: nothing says it moved, so no move of it is known and no
    # other page is taken as where it went
    known: bool = True
    # why no move is known where no record is read or the old place is no Markdown page
    unread: str = ""
    # a gone Markdown page the names record read does not list: each citation of it is not changed,
    # its reason the correction by hand (`reference_binding._no_move_known`), naming no command
    unlisted: bool = False

    @property
    def no_move_known(self) -> bool:
        """No new place named, the old page gone and the names record read not listing it: no move of it
        is known. Each citation of it is not changed (`no-move`), and no own link is re-based, since no
        text of it, the page whole or a section another page holds the anchor of, is taken to have moved:
        one decision for the plan's citations and its moved text (`_plan`, `_own_links`)."""
        return self.new is None and self.unlisted


@dataclass
class _Plan:
    edits: dict[Path, list[tuple[int, int, str]]] = field(default_factory=dict)
    changes: list[dict[str, Any]] = field(default_factory=list)
    not_changed: list[dict[str, Any]] = field(default_factory=list)
    kept: list[dict[str, Any]] = field(default_factory=list)
    # the names the names record may drop once nothing cites them
    drops: set[str] = field(default_factory=set)
    # the pages citations or uniquely identified sections were moved to
    receivers: set[Path] = field(default_factory=set)
    # where each page's citations stand, which a mention of the old place is not
    cited: dict[Path, list[tuple[int, int]]] = field(default_factory=dict)
    # citations and uniquely identified sections by receiving page and anchor ("" for the page)
    moved: dict[Path, set[str]] = field(default_factory=dict)
    # each page whose own links the plan re-bases, with each such link's line and its text before
    rebased: dict[Path, list[tuple[int, str]]] = field(default_factory=dict)
    # the items of `changes` that re-base an own link, the others rewriting a citation of the old place
    own: list[dict[str, Any]] = field(default_factory=list)

    # A conflicting destination blocks every edit, including incoming links.
    conflicts: list[dict[str, Any]] = field(default_factory=list)
    history: _History | None = None
    observed: dict[Path, tuple[int, ...] | None] = field(default_factory=dict)
    readers: dict[Path, tuple[int, ...] | None] = field(default_factory=dict)

    def edit(self, path: Path, span: tuple[int, int], value: str) -> None:
        self.edits.setdefault(path, []).append((span[0], span[1], value))


@dataclass
class _Carried:
    """The names a moved section carried, by the declared carrier: the section as it stands at the
    page it went to, read against the names record, which says what the old page held. `held`: each
    name the record lists under the old page, which the old page no longer holds, that an element of
    the section holds there. `lacking`: each such name a heading under the moved heading makes by its
    words, the words' anchor or it with a number after it, while holding another anchor there, with
    that anchor. Nothing for a move of a page or an id, where no record is read, or where the page it
    went to is not one page."""

    page: Path | None = None
    held: frozenset[str] = frozenset()
    lacking: dict[str, str] = field(default_factory=dict)


def _carried(bound: Any, pages: Any, targets: Any, move: _Move, moved: Any, record: Any) -> _Carried:
    """The names a moved section carried (`_Carried`). The page it went to is the new place, or,
    where none is named, the one other page that holds the moved anchor now, as a citation of the
    moved heading is placed; where two other pages hold it, or none, the section carries no name
    but its heading's."""
    if move.kind != "heading" or move.old is None or record is None or record.problem:
        return _Carried()
    if move.new is not None:
        page, at = move.new, move.new_anchor or move.anchor or ""
    else:
        if move.old in pages.texts and move.anchor in (targets.anchors(move.old) or ()):
            return _Carried()  # the old page still holds it: no move is known
        page = sole(moved.elsewhere(move.anchor or "", move.old))
        if page is None:
            return _Carried()
        at = move.anchor or ""
    if page == move.old or page not in pages.texts or not rb._markdown(page) or not at:
        return _Carried()
    # an old page through a symlink is not read: it holds none of the names the record lists
    held = None if rb._through_symlink(move.old, bound.root) else targets.anchors(move.old)
    gone = set(moved.listed.get(rb._shown(move.old, bound.root), ())) - set(held or ())
    read = _page_model.of(pages.texts[page])
    inside = read.sections({targets.names(page, at)[0]})
    if not inside:
        return _Carried()
    headings = [heading for heading in read.headings if heading.line in inside]
    there = {name for heading in headings for name in (heading.anchor, *heading.aliases)}
    there |= {name for line, names in read.anchors_by_line.items() if line in inside for name in names}
    held = (there & gone) - {move.anchor}
    anchors = {heading.line: heading.anchor for heading in headings}
    lacking: dict[str, str] = {}
    for heading in read.headings:
        line = heading.line
        if line not in anchors or line == min(inside):
            continue  # outside the section, or the moved heading, whose citations the move places
        base = heading.base
        for name in sorted(gone - held - there - {move.anchor}):
            if name != anchors[line] and (name == base or re.fullmatch(re.escape(base) + r"-\d+", name)):
                lacking.setdefault(name, anchors[line])
    return _Carried(page, frozenset(held), lacking)


def _lacking(bound: Any, carried: _Carried, name: str, record: bool = False) -> str:
    """Why a name a moved section carried that the page it went to holds under another anchor is
    left: for a citation of it, and for the names record's entry."""
    page, there = rb._shown(carried.page, bound.root), carried.lacking[name]
    if record:
        return (f"the section carried it to {page}, where the heading that made it holds {there}; kept, so the "
                "check reports what still names it")
    return (f"the section carried {name} to {page}, where the heading that made it holds {there}: left as "
            "written, for the check to report; give the heading meant an alias of its own, "
            "<a id=\"<alias>\"></a> on the line directly after it, and link that alias")


def _anchor(fragment: str) -> str:
    return fragment if re.fullmatch(r"[\w-]+", fragment) and fragment == fragment.lower() else rb._anchor_slug(fragment)


def _page(bound: Any, pages: Any, value: str, what: str, exists: bool) -> Path:
    page = Path(os.path.normpath(bound.root / value))
    if not value or not rb._within(page, bound.root):
        raise StdoError(f"retarget: {what} {value!r} is no path from the Product's root")
    if exists and rb._through_symlink(page, bound.root):
        # the check reads nothing through it, so a citation of the new place would resolve to nothing
        raise StdoError(f"retarget: {what} {value}: {rb.SYMLINK_NOT_FOLLOWED}, so the check would not read the "
                        "text there; move the text to a place that runs through no symlink, then retarget its citers")
    named = rb._as_named(page, bound.root)
    if exists and named is not None:
        # a citation written with the name given would name no file on a host that compares case
        raise StdoError(f"retarget: {what} {value} is {rb._shown(named, bound.root)} by its name as the file system "
                        "holds it, letter case included; give that name")
    read = page in pages.texts and pages.place_of[page] not in rb.SKIPPED_PLACES
    if exists and not read and rb._whole(page) and rb._exists(page, bound.root):
        return page  # a file of another kind or a folder is cited whole: it need only exist
    if exists and not read and not page.is_file():
        raise StdoError(f"retarget: {what} {value} does not exist; move the text first, then retarget its citers")
    if exists and not read:
        raise StdoError(
            f"retarget: {what} {value} is no page a declared surface reads, so the check would not read the "
            "text there; move it onto a declared surface, or declare it in the Product Definition, then "
            "retarget its citers"
        )
    return page


def _declared_move(bound: Any, old: str, new: str | None) -> tuple[Path, Path] | None:
    """A page the definition declares, as a surface or a located page, whose text moved to a
    page that exists: the old page and its new place, which the rewritten fields declare. The
    new place is read as the rewritten definition declares it; None for any other move."""
    if new is None or "#" in old or "#" in new or not rb.path_target(old, bound.root):
        return None
    root = bound.root
    old_page = Path(os.path.normpath(root / old.removeprefix("./")))
    new_page = Path(os.path.normpath(root / new.removeprefix("./")))
    # a page the definition declares through a symlink makes the check invalid, whatever the symlink leads to, and
    # a new place through one is no move the definition can declare
    if not rb._within(old_page, root) or not rb._within(new_page, root) or rb._exists(old_page, root) or (
            rb._through_symlink(old_page, root)):
        return None
    if rb._through_symlink(new_page, root) or not new_page.is_file():
        return None
    declared = {path for _, path in bound.surfaces} | {page for page, _ in bound.located}
    return (old_page, new_page) if old_page in declared else None


def _command(bound: Any) -> str:
    """The command as a reason names it: with the definition it requires, each path one word for
    a shell."""
    return f"stdo retarget --definition {rb._word(rb._shown(bound.definition, bound.root))}"


def _move(bound: Any, pages: Any, targets: Any, old: str, new: str | None) -> _Move:
    if "#" not in old and not rb.path_target(old, bound.root):
        # an id: it is never renamed, and resolves wherever it is declared; the links to the
        # heading it opens are what a move leaves behind
        if new is not None:
            raise StdoError(
                f"retarget: an id is never renamed; `{_command(bound)} {rb._word(old)}` rewrites the links to the "
                "heading it opens, wherever that heading is now"
            )
        holder, line = pages.elements.get(old, (None, 0))
        if holder is None or not line:
            raise StdoError(f"retarget: {old} opens no heading of the Product, so no link names it by an anchor")
        anchor = _page_model.of(pages.texts[holder]).section_anchors[line - 1]
        return _Move("id", new=holder, new_anchor=anchor, ident=old)
    path, hashed, fragment = old.partition("#")
    move = _Move("heading" if hashed else "page", old=_page(bound, pages, path.removeprefix("./"), "the old place", False))
    if hashed:
        move.anchor = _anchor(fragment)
    if new is not None:
        new_path, new_hashed, new_fragment = new.partition("#")
        if bool(new_hashed) != bool(hashed):
            raise StdoError("retarget: the old and the new place are both pages or both a page and a heading")
        move.new = _page(bound, pages, new_path.removeprefix("./"), "the new place", True)
        if new_hashed:
            move.new_anchor = _anchor(new_fragment)
            if move.new_anchor not in (targets.anchors(move.new) or ()):
                raise StdoError(f"retarget: {new} names no heading, alias or id of {new_path}")
        if move.new == move.old and move.new_anchor == move.anchor:
            raise StdoError("retarget: the old and the new place are the same")
    return move


def _cited_anchor(citation: Any) -> str | None:
    """The anchor a citation names: a link's or field's fragment, or a plain citation's bound
    name, or the anchor of its words; None for a citation of a page alone."""
    if citation.anchors and citation.anchors[0]:
        return citation.anchors[0]
    if citation.form == "link" and citation.anchors[:1] == ("",) and "#" in citation.text:
        # text written as a link that CommonMark reads as none, which resolves to nothing: its
        # fragment as written
        return unquote(citation.text.partition("#")[2]) or None
    if citation.form == "plain":
        return rb._anchor_slug(citation.text.split(", ", 1)[-1])
    return None


def _decoder(citation: Any) -> Any:
    """How the form a citation is written in reads its text: a Markdown link's destination by
    CommonMark, a field by JSON, an HTML element's `href` and a page's path in angle brackets by
    HTML, and a bare path as written. None for text that does not read whole."""
    if citation.syntax == "markdown":
        return _md.decoded
    if citation.form == "field":
        def field_text(text: str) -> str | None:
            try:
                value = json.loads(f'"{text}"')
            except ValueError:
                return None
            return value if isinstance(value, str) else None
        return field_text
    if citation.form == "path":
        return lambda text: text
    return html.unescape


def _cut(written: str, read: str, decode: Any, at: int) -> int | None:
    """The offset in `written` whose two sides read as `read` up to `at` and from it; None where
    none does, as inside an escape."""
    for offset in range(len(written) + 1):
        if decode(written[:offset]) == read[:at] and decode(written[offset:]) == read[at:]:
            return offset
    return None


def _parts(written: str, decode: Any) -> tuple[str, str, str] | None:
    """A destination as written, without angle brackets, split where a URL reads its parts: its
    path, its query from the `?` and its fragment from the `#`, each as written, escapes and
    entities included. None where it cannot be split so that each part reads as its own."""
    read = decode(written)
    if read is None:
        return None
    hashed = read.find("#")
    fragment = hashed if hashed >= 0 else len(read)
    asked = read.find("?", 0, fragment)
    query = asked if asked >= 0 else fragment
    path_end, fragment_start = _cut(written, read, decode, query), _cut(written, read, decode, fragment)
    if path_end is None or fragment_start is None or path_end > fragment_start:
        return None
    return written[:path_end], written[path_end:fragment_start], written[fragment_start:]


def _destination(
    citation: Any, written: str, page: Path, anchor: str | None, root: Path | None = None
) -> tuple[str | None, str]:
    """The destination a link, field or bare path writes for `page#anchor`: the written text with
    only its path replaced, and its fragment only where it names another anchor now; the query,
    the rest of the fragment, angle brackets, escapes, entities and percent-encoding stay as
    written. The new path is written in the style of the old, as the old path reads, a field's
    escapes decoded: from the Product's root where it
    was written so, `./` kept, `%20` for a space where the path was written so, and a Markdown
    link's destination in angle brackets where the path holds a space or a parenthesis, which
    CommonMark reads as one destination only there. None, with the reason, where the form cannot
    carry the path as written: a bare path in prose or an HTML element's path with a space, which
    would read as two words."""
    bracketed = citation.syntax == "markdown" and written.startswith("<") and written.endswith(">")
    decode = _decoder(citation)
    parts = _parts(written[1:-1] if bracketed else written, decode)
    if parts is None:
        return None, "its text could not be placed"
    raw, query, fragment = parts
    # the style the new path keeps, `./` and a folder's closing slash, read from the old path as it reads: a
    # field's escapes decoded, so `.\/specification\/` keeps `./` as `./specification/` does
    style = (decode(raw) or raw) if citation.form == "field" else raw
    if citation.form == "path" and citation.label == "root" and root is not None:
        relative = rb._shown(page, root)
    elif citation.form == "field" and root is not None:
        # a field of the Product Definition names a page from the Product's root
        relative = rb._shown(page, root)
        relative = "./" + relative if style.startswith("./") else relative
    elif page == citation.page and anchor and citation.form != "path":
        relative = ""
    else:
        relative = os.path.relpath(page, citation.page.parent).replace(os.sep, "/")
        if style.startswith("./") and not relative.startswith("../"):
            relative = "./" + relative
        if citation.form == "field" and not relative.startswith((".", "/")):
            relative = "./" + relative if style.startswith("./") else relative
    if relative and style.endswith("/") and not relative.endswith("/"):
        relative += "/"  # a folder written with its slash keeps it
    if anchor != _cited_anchor(citation):
        fragment = f"#{anchor}" if anchor else ""  # the fragment names the anchor the heading has now
    rest = query + fragment
    if citation.form == "path" or citation.shape == "angle":
        if re.search(r"[%?#]", relative):
            return None, _UNWRITABLE
    else:
        # `%`, `?` and `#` in the path percent-encoded, which the destination reads back as the path
        relative = rb._url_path(relative)
    if citation.shape == "srcset" and "," in relative:
        return None, _UNWRITABLE
    if citation.syntax != "markdown" and citation.form == "link" and citation.shape not in {"angle", "path"}:
        # an HTML element's path: a space percent-encoded, which the attribute reads back as one path
        relative = relative.replace(" ", "%20")
    if citation.syntax == "markdown":
        if "%20" in raw and not re.search(r"[()<>]", relative):
            relative = relative.replace(" ", "%20")
        if not bracketed and not re.search(r"[\s()<>]", relative):
            value = relative + rest
        elif bracketed or not re.search(r"[<>\n]", rest):
            value = "<" + relative.replace("<", "\\<").replace(">", "\\>") + rest + ">"
        else:
            return None, _UNBRACKETED
    elif citation.form == "field" and not re.search(r"[<>\n]", relative):
        value = json.dumps(relative, ensure_ascii=False)[1:-1] + rest  # a JSON string holds any path
    elif re.search(r"[\s()<>]", relative):
        return None, _UNWRITABLE
    else:
        value = relative + rest
    _verify(citation, decode, written, value, page, anchor, root)
    return value, ""


def _verify(citation: Any, decode: Any, written: str, value: str, page: Path, anchor: str | None,
            root: Path | None) -> None:
    """A rewrite reads as the text it replaces but for its path, and its fragment where the anchor
    changed: its query and fragment as the old text reads them, its path naming the new place.
    Where it does not, the command stops before it writes anything."""
    def read(text: str) -> Any:
        angle = citation.syntax == "markdown" and text.startswith("<") and text.endswith(">")
        decoded = decode(text[1:-1] if angle else text)
        return None if decoded is None else urlsplit(decoded)

    old, new = read(written), read(value)
    if old is not None and new is not None:
        path = unquote(new.path)
        from_root = root is not None and (citation.form == "field" or (citation.form == "path" and citation.label == "root"))
        base = root if from_root else citation.page.parent
        lands = (Path(os.path.normpath(base / path)) if path else citation.page) == page
        fragment = (new.fragment == old.fragment if anchor == _cited_anchor(citation)
                    else unquote(new.fragment) == (anchor or ""))
        if new.query == old.query and fragment and lands:
            return
    raise StdoError(
        f"retarget: the rewrite of {citation.text} at {rb._shown(citation.page, root or citation.page.parent)}:"
        f"{citation.line} as {value} would change more than its path; nothing is written"
    )


def _heading_value(citation: Any, written: str, page: Path, anchor: str | None, root: Path | None = None) -> str | None:
    """The text a rewrite would give a citation in a heading's words, which is not made: the words the
    rename `_in_heading` proposes are made from it; None where no rewrite reads back, and any words
    stand for it."""
    if not written:
        return None
    try:
        return _destination(citation, written, page, anchor, root)[0]
    except StdoError:
        return None


def _line_edited(page: Any, line: int, edits: list[tuple[int, int, str]]) -> str:
    """The text of `line` with each edit, by its offsets in the page, that lies inside it applied."""
    start = page.starts()[line - 1] if line <= len(page.lines) else 0
    current = page.line(line)
    for begin, end, value in sorted(edits, reverse=True):
        if start <= begin and end <= start + len(current):
            current = current[: begin - start] + value + current[end - start:]
    return current


def _in_heading(bound: Any, path: Path, anchor: str, label: bool = False, text: str | None = None, line: int = 0,
                edits: list[tuple[int, int, str]] | None = None, cited: str = "") -> str:
    """Why a rewrite in text an anchor of its page is made from is not made, and the remedy: the
    rewrite would rename the heading's anchor and turn each citation of it dead. The rename it
    proposes is checked first, on the page's `text`: the heading's line as `edits`, the move's
    rewrites there, would leave it, or any words where none are known, and the earlier anchor as an
    alias (`rb._address_change`), and where none are known, each text written where `cited` stands that
    makes another element's address (`rb._written_collisions`). Where the rename keeps every address
    and its words are known, it is
    written with its words and their anchor; where it would take or move an address, no rename is
    proposed, a label is kept with its destination naming the new place, and any other is corrected
    by hand, each naming the collision."""
    shown = rb._shown(path, bound.root)
    earlier = anchor or "<earlier anchor>"
    opening = (f"{'the label' if label else 'it'} stands in the words of a heading, whose anchor"
               f"{' ' + anchor if anchor else ''} is made from it, and a rewrite would rename the anchor, so it is "
               f"{'kept as written' if label else 'not changed'}")
    command = (f"or run `{_command(bound)} {rb._word(shown + '#' + earlier)} {rb._word(shown)}#<new anchor> --write`, "
               "which rewrites the heading's citers")
    alias = f"write the earlier anchor as an alias, {rb._alias_line(anchor)}, on the line directly after the heading, " \
            "beside any alias already there"
    read = _page_model.of(text) if text is not None and anchor and line else None
    new_line = _line_edited(read, line, edits) if read is not None and edits else None
    change, renamed = rb._address_change(read, line, new_line, anchor) if read is not None else ("", "")
    written = False
    if read is not None and new_line is None and not change:
        change, written = rb._written_collisions(read, line, cited, anchor), True
    if change and label:
        return (f"{opening}, the destination naming the new place; it is not renamed, since renamed as the move "
                f"would rename it, with the earlier anchor as an alias, {change}")
    if change:
        return (f"{opening}; rewrite it by hand, keeping the words the anchor is made from, as a link whose label is "
                f"those words does, since the heading rewritten "
                f"{'as the move would leave it' if new_line is not None else 'in the words a correction may write' if written else 'in any words'}, with the earlier anchor "
                f"as an alias, {change}")
    if new_line is not None:
        return (f"{opening}; {'to rename it' if label else 'to rewrite it'}, rewrite the heading's line to read "
                f"{new_line.strip()}, whose anchor is then {renamed}, and {alias}, {command}")
    return (f"{opening}; {'to rename it, edit' if label else 'rewrite it by hand in'} the heading"
            f"{' by hand' if label else ''}, then {alias}, {command}")


# The rule of each item kept for its place, as the design page's Move items name it.
_WITHHELD = {"a record keeps the history it cites": "record", "another Product's tree cites for that Product": "other-tree"}


def _form_rule(why: str) -> str:
    """The rule of a citation `_destination` cannot rewrite: its text not placed, or its form."""
    return "unplaced" if why == "its text could not be placed" else "form"


def _citing_pages(bound: Any, pages: Any) -> list[tuple[Path, str]]:
    """Each page the check reads citations in, with why a rewrite there is not made: a record
    keeps the history it cites; another Product's tree is that Product's."""
    trees = rb._Trees(bound.root)
    found = []
    for path in sorted(pages.texts):
        place = pages.place_of[path]
        if place in rb.SKIPPED_PLACES:
            continue
        if "dead-citation" in rb.PLACE_EXEMPTIONS[place]:
            found.append((path, "a record keeps the history it cites"))
        elif trees(path) != trees.root:
            found.append((path, "another Product's tree cites for that Product"))
        else:
            found.append((path, ""))
    return found


def _relative(citation: Any) -> str | None:
    """The path of a moved relative link. An empty path stays with its own page."""
    if citation.form != "link" or citation.rooted or citation.span is None:
        return None
    try:
        path = unquote(urlsplit(citation.text).path)
    except ValueError:
        return None
    return path or None


def _from_old(citation: Any, old: Path) -> Path | None:
    path = _relative(citation)
    return Path(os.path.normpath(old.parent / path)) if path else None


def _split_targets(move: _Move, pages: Any, targets: Any, moved: Any) -> dict[str, Path]:
    """Place each recorded name displaced by a page split only at its sole remaining holder."""
    if move.kind != "page" or move.old is None or move.new is not None or not move.known or not moved.recorded_names:
        return {}
    kept = (targets.anchors(move.old) or ()) if move.old in pages.texts else ()
    names = moved.listed.get(rb._shown(move.old, moved.root), ())
    return {name: holder for name in names if name and name not in kept
            and (holder := sole(moved.elsewhere(name, move.old))) is not None}


def _section_lines(page: Path, text: str, names: set[str], targets: Any) -> set[int]:
    """Use the same alias and heading boundaries for incoming and outgoing spans."""
    if not names:
        return set()
    return _page_model.of(text).sections({targets.names(page, name)[0] for name in names if name})


def _plan(bound: Any, pages: Any, targets: Any, move: _Move, basis_root: Any, member: Any, moved: Any,
          carried: _Carried) -> _Plan:
    """The move's plan. `moved` is the `_Moved` the check's message decides by: the pages that hold
    each anchor, each gone page's names as the names record lists them, and the pages the
    definition declares as written, before the move rewrites its fields. `carried`: the names a
    moved section carried, whose citations go where the section went, or are left where the page
    holds the name under another anchor."""
    plan = _Plan()
    # a file of another kind or a folder is there where it exists, read or not
    root = bound.root
    # an old place through a symlink is not there, as the check reads it (`_Targets.state`)
    old_alive = move.old is not None and (move.old in pages.texts or (
        rb._whole(move.old) and rb._exists(move.old, root) and not rb._through_symlink(move.old, root)))

    def shown(path: Path) -> str:
        return rb._shown(path, root)

    def destination_of(citation: Any, anchor: str | None) -> tuple[Path | None, str | None, str, str]:
        """Where a citation of the old place goes, or why it cannot be said, with the rule it is not
        changed under; with a place, what the change leaves for the check to report."""
        if move.kind == "id":
            return move.new, move.new_anchor, "", ""
        if move.no_move_known:
            # the correction by hand the check gives there: a page another run already moved and a page never
            # there look alike, and a rerun of that move holds on the moved page's own links, re-based already
            return None, None, rb._no_move_known(citation, shown(move.old)), "no-move"
        if move.new is None and not move.known:
            return None, None, (
                f"{move.unread}, so no move of it is known; correct the path, "
                f"or name the page it became: `{_command(bound)} {rb._path_word(shown(move.old))} <new page> --write`"
            ), "no-move"
        if move.kind == "heading":
            if anchor is not None and anchor in carried.held:
                return carried.page, anchor, "", ""  # a name the section carried: its anchor kept
            if anchor is not None and anchor in carried.lacking:
                return None, None, _lacking(bound, carried, anchor), "anchor"
            if move.new is not None:
                return move.new, move.new_anchor, "", ""
            if old_alive and move.anchor in (targets.anchors(move.old) or ()):
                # the old page still holds the anchor, so nothing shows the heading moved: another
                # page's heading with the same words is never taken for it
                return None, None, (
                    f"{shown(move.old)} still holds {move.anchor}, so the citation resolves where it is and no "
                    f"move of it is known; where the heading meant moved, name its new place: `{_command(bound)} "
                    f"{rb._word(shown(move.old) + '#' + (move.anchor or ''))} <new page>#<anchor> --write`"
                ), "no-move"
            holders = moved.elsewhere(move.anchor or "", move.old)
            if (holder := sole(holders)) is not None:
                return holder, move.anchor, "", ""
            return None, None, f"{len(holders)} other pages hold {move.anchor}; name the new place", "anchor"
        # a page: a fragment keeps its anchor
        if old_alive and (anchor is None or anchor in (targets.anchors(move.old) or ())):
            return None, None, "", ""  # it resolves where it is: no move
        if move.new is not None:
            if anchor is not None and anchor not in (targets.anchors(move.new) or ()):
                if old_alive:
                    return None, None, "", ""  # another section's move, not this one
                if move.old in moved.declared and not moved.left_as_written(move.old, anchor):
                    # a page the definition declares, moved by hand: the names record lists the anchor
                    # under it, so the page held it, and the message named this command; the path alone
                    # moves, and the check gives the fragment its own remedy at the new page
                    return move.new, anchor, (
                        f"{shown(move.new)} holds no heading, alias or id {anchor}, which the names record "
                        f"lists under {shown(move.old)}: the path alone is rewritten, and the check gives "
                        "the fragment its remedy"), ""
                return None, None, f"{shown(move.new)} holds no heading, alias or id {anchor}", "anchor"
            return move.new, anchor, "", ""
        if anchor is None:
            return None, None, (
                f"name the page {shown(move.old)} became: `{_command(bound)} {rb._path_word(shown(move.old))} <new page> "
                "--write`"
            ), "no-move"
        holders = moved.elsewhere(anchor, move.old)
        if (holder := sole(holders)) is not None:
            return holder, anchor, "", ""
        return None, None, f"{len(holders)} other pages hold {anchor}; name the new place", "anchor"

    targets_of_names: set[str] = set()
    if move.kind == "heading" and move.old is not None and old_alive:
        targets_of_names = set(targets.names(move.old, move.anchor or "")[1])
    split = _split_targets(move, pages, targets, moved)
    receiving: dict[Path, set[str]] = {}
    for name, holder in split.items():
        receiving.setdefault(holder, set()).add(name)
    for path, withheld in _citing_pages(bound, pages):
        text = pages.texts[path]
        # Decide which lines came from the old page before an apparent incoming link can claim a span.
        names = receiving.get(path, set())
        if move.kind == "heading" and path in (move.new, carried.page):
            names = {move.new_anchor or move.anchor or ""}
        inside = _section_lines(path, text, names, targets)
        whole = move.kind == "page" and path == move.new
        # a citation through a symlink below the root is the check's too, listed as not resolved
        citations, _, linked = rb._citations_through(bound, pages, path, basis_root, member, targets)
        # a label that opens with the old place's name is part of its citation, and no mention of it
        plan.cited[path] = [citation.span for citation in citations if citation.span is not None] + (
            rb._label_spans(citations, move.old, text) if move.old is not None else [])
        for citation in citations:
            if citation.form not in {"link", "field", "plain", "path"}:
                continue
            if not rb._within(citation.target, root):
                continue  # the basis's standards, which the Product does not edit
            anchor = _cited_anchor(citation)
            if move.kind == "id":
                slug = rb._anchor_slug(move.ident)
                if anchor is None or not (anchor == slug or anchor.startswith(slug + "-")):
                    continue
                if targets.bound(citation) is not None:
                    continue  # it resolves: the heading it names is where it says
            elif citation.target != move.old:
                continue
            elif move.kind == "heading" and anchor not in ({move.anchor} | targets_of_names | carried.held
                                                           | set(carried.lacking)):
                continue
            if move.old is not None and path.parent != move.old.parent and (whole or citation.line in inside):
                original = _from_old(citation, move.old)
                if original is not None and original != move.old:
                    continue  # a moved outgoing link, handled by _own_links
            new_page, new_anchor, reason, rule = destination_of(citation, anchor)
            if new_page is None and not reason:
                continue
            item = {"path": shown(path), "line": citation.line, "form": citation.form, "text": citation.text}
            if withheld:
                plan.kept.append({**item, "reason": withheld, "rule": _WITHHELD[withheld]})
                continue
            if citation in linked:
                # no reader follows its path, so nothing says it names the old place it reads as: not changed
                plan.not_changed.append({**item, "reason": rb.SYMLINK_NOT_FOLLOWED, "rule": "symlink"})
                continue
            if new_page is None:
                plan.not_changed.append({**item, "reason": reason, "rule": rule})
                continue
            plan.receivers.add(new_page)
            plan.moved.setdefault(new_page, set()).add(new_anchor or "")
            if citation.form == "plain":
                # the plain form names a standard by its member's name and a heading by its words
                same_tree = new_page.parent == citation.target.parent and new_page.suffix == ".md"
                if not same_tree or not re.fullmatch(r"[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*", new_page.stem):
                    plan.not_changed.append({**item, "reason": (
                        f"{shown(new_page)} is no standard of the method, which the plain form names; "
                        "cite it by a relative link"), "rule": "plain-form"})
                    continue
                if new_anchor != anchor:
                    plan.not_changed.append({**item, "reason": (
                        "the plain form names a heading by its words; write the words of the heading "
                        f"{new_anchor} of {new_page.stem}"), "rule": "plain-form"})
                    continue
                if citation.span is None:
                    plan.not_changed.append({**item, "reason": "its text could not be placed", "rule": "unplaced"})
                    continue
                reading = rb._anchor_reading(path, text, citation.span, citation.line)
                if reading is not None:
                    plan.not_changed.append({**item, "reason": _in_heading(
                        bound, path, reading, text=text, line=citation.line,
                        edits=[(citation.span[0], citation.span[1], new_page.stem)]), "rule": "anchor-text"})
                    continue
                _verify_plain(bound, citation, text, new_page, new_anchor, member, targets)
                plan.edit(path, citation.span, new_page.stem)
                plan.changes.append({**item, "to": f"{new_page.stem}, {citation.text.split(', ', 1)[-1]}",
                                     **({"note": reason} if reason else {})})
            else:
                written = text[citation.span[0] : citation.span[1]] if citation.span else ""
                reading = rb._anchor_reading(path, text, citation.span, citation.line)
                if reading is not None:
                    # a path written as text in a heading's words: its rewrite would rename the anchor
                    value = _heading_value(citation, written, new_page, new_anchor, root)
                    plan.not_changed.append({**item, "reason": _in_heading(
                        bound, path, reading, text=text, line=citation.line,
                        edits=[(citation.span[0], citation.span[1], value)] if value is not None else None,
                        cited=written), "rule": "anchor-text"})
                    continue
                value, why = (_destination(citation, written, new_page, new_anchor, root) if written
                              else (None, "its text could not be placed"))
                if value is None:
                    plan.not_changed.append({**item, "reason": why, "rule": _form_rule(why)})
                    continue
                plan.edit(path, citation.span, value)
                change = {**item, "to": value, **({"note": reason} if reason else {})}
                if citation.label_span is not None and citation.target != new_page:
                    label = text[citation.label_span[0] : citation.label_span[1]]
                    relabelled = rb._relabel(label, citation.target.stem, new_page.stem)
                    reading = rb._anchor_reading(path, text, citation.label_span, citation.line)
                    if relabelled is not None and reading is not None:
                        # the label is in a heading's words: kept, and listed, so the anchor stays
                        plan.kept.append({**item, "form": "label", "text": label,
                                          "reason": _in_heading(bound, path, reading, label=True, text=text,
                                                                line=citation.line, edits=[
                                                                    (citation.span[0], citation.span[1], value),
                                                                    (citation.label_span[0], citation.label_span[1],
                                                                     relabelled)]),
                                          "rule": "anchor-label"})
                    elif relabelled is not None:
                        plan.edit(path, citation.label_span, relabelled)
                        change["label"] = relabelled
                plan.changes.append(change)
            if move.kind == "id":
                plan.drops.add(f"{shown(citation.target)}#{anchor}")
            elif move.old is not None:
                plan.drops.add(f"{shown(move.old)}#{anchor}" if anchor else shown(move.old))
    if move.kind == "page" and move.old is not None and not old_alive:
        plan.drops.add(shown(move.old))
    for holder, names in receiving.items():
        plan.receivers.add(holder)
        plan.moved.setdefault(holder, set()).update(names)
    _own_links(bound, pages, targets, move, plan, basis_root, member, moved, carried, split)
    _mentions(bound, pages, move, plan)
    return plan


def _target_state(path: Path, root: Path) -> tuple[int, ...] | None:
    """Observe a dependency, including absence. Never follow a link below the root."""
    if rb._through_symlink(path, root):
        raise StdoError(f"retarget: {rb._shown(path, root)} is a symlink; nothing is written")
    if not rb._exists(path, root):
        return None
    return _stamp(path, root)


def _stamp(path: Path, root: Path) -> tuple[int, ...]:
    try:
        st = path.lstat()
    except OSError as exc:
        raise StdoError(f"retarget: cannot check {rb._shown(path, root)}: {exc}; nothing is written") from exc
    return st.st_dev, st.st_ino, st.st_mode, st.st_size, st.st_mtime_ns, st.st_ctime_ns


def _read_set(bound: Any) -> dict[Path, tuple[int, ...] | None]:
    """Repeat the reader's inventory, including potential new citers and name holders.

    A fixed list of known paths cannot witness uniqueness. Use the same surface
    traversal, without parsing pages again or following links below the root.
    """
    readers = {path for _, surface in bound.surfaces
               for kind, path, _ in rb._walk(surface, bound.records, bound.root) if kind == "file"}
    states: dict[Path, tuple[int, ...] | None] = {p: _stamp(p, bound.root) for p in readers}
    for path in (bound.definition, rb.names_path(bound.definition), *bound.unwritten,
                 *(p for p, _ in bound.located)):
        if path not in states and not rb._through_symlink(path, bound.root):
            states[path] = _target_state(path, bound.root)
    return states


def _names_follow(moved: rb._Moved, old: Path, here: Path) -> bool:
    """After a record refresh, all the gone page's names must identify this page alone."""
    names = moved.recorded.get(old, ())
    return (bool(names) and names == moved.listed.get(rb._shown(here, moved.root))
            and all(sole(moved.holders(name)) == here for name in names))


def _local_git(root: Path, *args: str, unborn: bool = False) -> bytes:
    """Read this checkout only, without a caller's repository overrides, replacements or network."""
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    env.update(GIT_NO_REPLACE_OBJECTS="1", GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="",
               GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull, GIT_OPTIONAL_LOCKS="0")
    try:
        result = subprocess.run(["git", "--literal-pathspecs", *args], cwd=root, env=env,
                                stdin=subprocess.DEVNULL, capture_output=True, check=False)
    except OSError as exc:
        raise StdoError(f"retarget: cannot check the committed original: {exc}; nothing is written") from exc
    if result.returncode and not (unborn and result.returncode == 1):
        raise StdoError("retarget: cannot read the local Git revision; nothing is written. "
                        "Check the repository or correct the links by hand")
    return result.stdout


def _head(root: Path) -> str | None:
    """None outside Git. An unborn branch can still have staged pages."""
    if not any(os.path.lexists(folder / ".git") for folder in (root, *root.parents)):
        return None
    return _local_git(root, "rev-parse", "--verify", "--quiet", "HEAD^{commit}", unborn=True).strip().decode("ascii")


def _positions(text: str, citations: Any) -> dict[tuple[int, int], tuple[str, int]]:
    """Address relative links in the same order and units as the names record."""
    return {span: (name, index) for name, spans in rb._link_units(text, citations).items()
            for index, span in enumerate(spans)}


def _index_entry(root: Path, path: Path) -> bytes | None:
    """A file's staged object, empty for a tracked folder, None for absence."""
    name = path.relative_to(root).as_posix()
    requested = unicodedata.normalize("NFC", name)
    for row in _local_git(root, "ls-files", "--stage", "-z", "--", name).split(b"\0"):
        info, _, file = row.partition(b"\t")
        # Git may precompose the literal argument before matching. Compare only
        # rows Git actually selected. An exact checkout can track both spellings.
        actual = unicodedata.normalize("NFC", os.fsdecode(file))
        if actual.startswith(requested + "/"):
            return b""
        if actual != requested:
            continue
        mode, obj, stage = info.split()
        if stage != b"0" or mode not in (b"100644", b"100755"):
            raise StdoError(f"retarget: {name} is not a merged regular file in the index; nothing is written")
        return obj
    return None


def _page_blob(path: Path, text: str, algorithm: bytes) -> bytes:
    """Hash the command's one reading. Preserve its BOM, line endings and UTF-8 bytes."""
    current = _page_model.read(path)
    if not isinstance(current, _page_model.Page) or current.text != text:
        raise StdoError("retarget: a page changed during planning; nothing is written")
    data = _page_model.encode(current, text)
    # Git includes the object kind and byte count, even for a working copy.
    content = b"blob " + str(len(data)).encode("ascii") + b"\0" + data
    if algorithm == b"sha1":
        digest = hashlib.sha1(content, usedforsecurity=False)
    elif algorithm == b"sha256":
        digest = hashlib.sha256(content)
    else:
        raise StdoError("retarget: cannot identify the repository's object format; nothing is written")
    return digest.hexdigest().encode("ascii")


@dataclass
class _SourceSearch:
    """Look for an earlier address only in the Product's current Git snapshots."""
    bound: rb.Surfaces
    pages: rb._Pages
    receiving: Path
    algorithm: bytes
    blob: bytes
    recorded: set[str]

    def candidates(self, revision: str | None) -> set[tuple[Path, bytes]]:
        """Keep the exact Git name and object together, including on a folding filesystem."""
        root = self.bound.root
        args = ("ls-tree", "-r", "-z", revision) if revision else ("ls-files", "--stage", "-z")
        found = set()
        for row in _local_git(root, *args, "--", ".").split(b"\0"):
            if not row:
                continue
            info, _, name = row.partition(b"\t")
            mode, second, third = info.split()
            if mode not in (b"100644", b"100755"):
                continue
            obj = third if revision else second
            shown = os.fsdecode(name)
            path = root / shown
            # The earlier source can still be present as a copy. A page that
            # gave up a section can still exist too. Skip unchanged neighbours
            # unless the whole blob or a recorded link unit identifies a copy.
            if obj != self.blob and shown not in self.recorded:
                if (not rb._markdown(path) or not any(path.is_relative_to(p) for _, p in self.bound.surfaces)
                        or any(path.is_relative_to(p) for p in self.bound.records)):
                    continue
                if path in self.pages.texts and _page_blob(path, self.pages.texts[path], self.algorithm) == obj:
                    continue
            if path not in self.pages.texts and not rb._through_symlink(path, root):
                # On a folding filesystem an unrelated page can have another
                # spelling in Git. Keep disappeared paths and the receiver.
                try:
                    if path.exists() and not path.samefile(self.receiving):
                        continue
                except OSError as exc:
                    raise StdoError(f"retarget: cannot compare {shown}; nothing is written") from exc
            if not revision and third != b"0":
                raise StdoError(f"retarget: {shown} is unmerged in the index; nothing is written")
            found.add((path, obj))
        return found


_Slot = tuple[str, int]
_Links = dict[_Slot, Path]
_Route = tuple[str, str]  # heading and relative path, independent of the position under it


@dataclass
class _PastPage:
    targets: _Links = field(default_factory=dict)
    # A staged rename can retain the spelling from the original directory.
    carried: _Links = field(default_factory=dict)
    units: dict[str, str] = field(default_factory=dict)
    unchanged: bool = False
    routes: dict[_Route, Path] = field(default_factory=dict)
    seen: set[tuple[str | None, Path]] = field(default_factory=set)


@dataclass
class _History:
    """A committed or staged relationship can disprove an apparent first move."""
    root: Path
    head: str | None
    old: Path
    entries: dict[Path, bytes | None] = field(default_factory=dict)
    index: dict[Path, bytes | None] = field(default_factory=dict)
    links: dict[tuple[Path, bytes], _PastPage] = field(default_factory=dict)
    records: dict[bytes, dict[str, dict[str, str]]] = field(default_factory=dict)
    searched: list[tuple[_SourceSearch, set[tuple[Path, bytes]]]] = field(default_factory=list)
    transfer_parent: str | None = None
    pairs: dict[tuple[Path, Path], bool] = field(default_factory=dict)

    def entry(self, path: Path) -> bytes | None:
        """Object id for a committed regular file, empty for another kind, None for absence."""
        if not self.head:
            return None
        if path not in self.entries:
            name = path.relative_to(self.root).as_posix()
            row = _local_git(self.root, "ls-tree", "-z", self.head, "--", name)
            oid = None
            if row:
                mode, _, obj = row.partition(b"\t")[0].split()
                oid = obj if mode in (b"100644", b"100755") else b""
            self.entries[path] = oid
        return self.entries[path]

    def staged(self, path: Path) -> bytes | None:
        if self.head is None:
            return None
        if path not in self.index:
            self.index[path] = _index_entry(self.root, path)
        return self.index[path]

    def page(self, bound: Any, pages: Any, path: Path, basis_root: Any, member: Any) -> tuple[_PastPage, _PastPage]:
        """Read HEAD and the index through the same reader, once per path and blob."""
        staged = self.staged(path)

        return (self.version(bound, pages, path, basis_root, member, self.entry(path), staged),
                self.version(bound, pages, path, basis_root, member, staged, staged))

    def version(self, bound: Any, pages: Any, path: Path, basis_root: Any, member: Any,
                obj: bytes | None, staged: bytes | None = None) -> _PastPage:
        if obj is None:
            return _PastPage()
        if not obj:
            raise StdoError("retarget: the committed page is not a regular file; nothing is written")
        if (path, obj) not in self.links:
            page = _page_model.decode(_local_git(self.root, "cat-file", "blob", obj.decode("ascii")))
            if not isinstance(page, _page_model.Page):
                raise StdoError("retarget: cannot read a Git version of the page; nothing is written")
            source = dataclasses.replace(pages, texts={path: page.text},
                                         documents={path: rb._json_document(path, page.text)})
            # A rooted link needs the same Product root as the working reader.
            # It stays out of the relative link evidence.
            citations = rb._citations_through(bound, source, path, basis_root, member, rb._Targets())[0]
            positions = _positions(page.text, citations)

            def readings(location: Path) -> _Links:
                return {positions[c.span]: target for c in citations
                        if (target := _from_old(c, location)) is not None}

            past = _PastPage(readings(path), units=rb._link_witness(page.text, citations),
                             unchanged=pages.texts.get(path) == page.text)
            # An edit can change the ordinal of a surviving link, or put a
            # new heading above it. Only a contradiction can use this wider
            # evidence. Confirming a joint move still needs the exact slot.
            for citation in citations:
                if (relative := _relative(citation)) is not None:
                    slot = positions[citation.span]
                    target = past.targets[slot]
                    past.routes[slot[0], relative] = target
                    past.seen.add((slot[0], target))
                    past.seen.add((None, target))
            if obj == staged and path != self.old:
                past.carried = readings(self.old)
            self.links[path, obj] = past
        return self.links[path, obj]

    def witness(self, obj: bytes | None) -> dict[str, dict[str, str]]:
        if not obj:
            return {}
        if obj not in self.records:
            try:
                data = json.loads(_local_git(self.root, "cat-file", "blob", obj.decode("ascii")))
            except ValueError as exc:
                raise StdoError("retarget: cannot read the Git names record; nothing is written") from exc
            self.records[obj] = (rb._read_witness(data.get("links")) or {}) if isinstance(data, dict) else {}
        return self.records[obj]

    def transported(self, definition: Path, was: str, page: Path, key: str,
                    staged: _PastPage, same_original: bool) -> bool:
        """The staged spelling may be an ordinary transfer. A target can still contradict it."""
        witness = self.witness(self.staged(rb.names_path(definition)))
        unit = witness.get(rb._shown(self.old, self.root), {}).get(was)
        if unit is not None:
            return unit == staged.units.get(key)
        return same_original and key not in witness.get(rb._shown(page, self.root), {})

    def displaced(self, bound: Any, pages: Any, page: Path, units: dict[str, str],
                  basis_root: Any, member: Any) -> dict[_Route, set[Path]]:
        """Either endpoint can contain a stub, a prior version or an unrelated section."""
        if self.head is None:
            return {}
        names = rb.names_path(bound.definition)
        candidates: set[tuple[Path, bytes]] = set()
        algorithm = _local_git(self.root, "rev-parse", "--show-object-format").strip()
        blob = _page_blob(page, pages.texts[page], algorithm)
        for revision, entry in ((self.head, self.entry), (None, self.staged)):
            if revision == "":
                continue
            # An unchanged neighbour can have the same heading and links
            # as the source. A recorded unit is evidence of a possible copy
            # only if that snapshot no longer places it at the source too.
            # Exact copies and pages that changed are checked independently.
            witness = self.witness(entry(names))
            original = witness.get(rb._shown(self.old, self.root), {})
            recorded = {path for path, past in witness.items()
                        if any(units.get(key) == value and original.get(key) != value
                               for key, value in past.items())}
            search = _SourceSearch(bound, pages, page, algorithm, blob, recorded)
            found = search.candidates(revision)
            if revision is None:
                self.searched.append((search, found))
            candidates.update(found)
        readings: dict[_Route, set[Path]] = {}
        for path, obj in sorted(candidates):
            if path in (self.old, page):
                continue
            version = self.version(bound, pages, path, basis_root, member, obj)
            for route, target in version.routes.items():
                if route[0] in units:
                    readings.setdefault(route, set()).add(target)
        return readings

    def parent(self) -> str | None:
        if self.head:
            row = _local_git(self.root, "rev-list", "--parents", "-1", self.head).split()
            if len(row) == 2:
                return row[1].decode("ascii")
        return None

    def plain_transfer(self, definition: Path, page: Path, committed: _PastPage) -> bool:
        """Only an unchanged page moved alone from the recorded source in a single-parent commit."""
        obj = self.entry(page)
        if (not self.head or not obj or not committed.unchanged or self.staged(page) != obj
                or self.entry(self.old) is not None or self.staged(self.old) is not None):
            return False
        names = rb.names_path(definition)
        record = self.entry(names)
        if not record or self.staged(names) != record:
            return False
        witness = self.witness(record)
        if (witness.get(rb._shown(self.old, self.root)) != committed.units
                or rb._shown(page, self.root) in witness):
            return False
        parent = self.parent()
        if not parent:
            return False
        prior = _History(self.root, parent, self.old)
        if prior.entry(self.old) != obj or prior.entry(page) is not None:
            return False
        changed = _local_git(self.root, "diff-tree", "--no-renames", "--name-only", "--no-commit-id",
                             "--relative", "-r", "-z", parent, self.head, "--", ".")
        if changed.count(b"\0") != 2:
            return False
        self.transfer_parent = parent
        return True

    def retained_target(self, page: Path, here: Path) -> bool:
        """Git can retain a separate file or a folder through a tracked descendant."""
        if here in (self.old, page) or not here.is_relative_to(self.root):
            return False
        return self.staged(here) is not None or self.entry(here) is not None

    def recheck(self) -> None:
        if _head(self.root) != self.head or (self.transfer_parent and self.parent() != self.transfer_parent):
            raise StdoError("retarget: the committed revision changed during planning; nothing is written. "
                            "Run the check again")
        if (any(_index_entry(self.root, path) != obj for path, obj in self.index.items())
                or any(search.candidates(None) != found for search, found in self.searched)):
            raise StdoError("retarget: the Git index changed during planning; nothing is written. "
                            "Run the check again")

    def follows(self, old: Path, here: Path) -> bool:
        """A new, regular file with the committed companion's exact bytes."""
        if not self.head or not old.is_relative_to(self.root) or not here.is_relative_to(self.root):
            return False
        pair = old, here
        if pair not in self.pairs:
            obj = self.entry(old)
            self.pairs[pair] = bool(obj and self.entry(here) is None
                                    and stat.S_ISREG(_stamp(here, self.root)[2])
                                    and _local_git(self.root, "hash-object", "--no-filters", "--",
                                                   here.relative_to(self.root).as_posix()).strip() == obj)
        return self.pairs[pair]


def _link_action(*, old_exists: bool, live_here: bool, conflicting_record: bool, replay: bool = False) -> str:
    """A second adjustment of an observed relationship can redirect even a dead link."""
    return first_match(
        (replay, "ask"),
        (not live_here, "rebase"),
        (old_exists or conflicting_record, "ask"),
        otherwise="keep",
    )


def _own_links(bound: Any, pages: Any, targets: Any, move: _Move, plan: _Plan, basis_root: Any, member: Any,
               moved: Any, carried: _Carried, split: dict[str, Path]) -> None:
    """A moved page's or section's own relative links, which named their files from the old
    place, and only those: the moved page whole, or, in a page a section moved to, the moved
    section, from its heading to the next heading of the same or a higher level. A link there that
    still resolves here is never redirected to another file. If the old target
    disappeared, require continuity of the committed link and the companion bytes.
    A listed destination needs the recorded names of both pages to follow them.
    A missing page unknown to the record cannot be assumed to have moved.
    A live namesake holds the whole plan, even with a matching receipt.
    A broken link can be re-based only under the plan's origin check.
    Every other link of a receiving page was there before the
    move, and is not touched. The move finds the moved text, whether or not anything cites it: the
    new place, or, where none is named, the one other page that holds the moved anchor now, each
    section of a split page so; none where no move of the old page is known (`_Move.no_move_known`),
    whose citations the plan lists as not changed; a folder's move moves no page's text of its own. A
    moved section's link to its old page names the old page, save one to the moved heading or to a
    name the section carried and the page it went to holds (`_carried`), which names that page, in the
    old page's folder too; one to a name the section carried that the page holds under another anchor
    is not changed, under the rule `anchor`."""
    if move.old is None or move.no_move_known:
        return
    withheld = dict(_citing_pages(bound, pages))
    receivers = set(plan.receivers)
    if move.new is not None and move.new in pages.texts:
        receivers.add(move.new)
    elif move.new is None and move.kind == "heading" and move.anchor:
        if not (move.old in pages.texts and move.anchor in (targets.anchors(move.old) or ())):
            if (holder := sole(moved.elsewhere(move.anchor, move.old))) is not None:
                receivers.add(holder)
    for page in sorted(receivers):
        # in the old page's folder a link names what it named, save a moved section's link to a name it carried
        if ((page.parent == move.old.parent and move.kind != "heading") or withheld.get(page, "not read")
                or page not in pages.texts):
            continue
        text = pages.texts[page]
        inside: set[int] | None = None  # None: the page moved whole
        if not (move.kind == "page" and page == move.new):
            anchors = set(plan.moved.get(page, set()))
            if move.kind == "heading":
                anchors.add(move.new_anchor or move.anchor or "")
            inside = _section_lines(page, text, anchors, targets)
            if not inside:
                continue
        citations, _, linked = rb._citations_through(bound, pages, page, basis_root, member, targets)
        positions = _positions(text, citations)
        versions = None
        displaced: dict[_Route, set[Path]] = {}
        transfer = False
        for citation in citations:
            if inside is not None and citation.line not in inside:
                continue  # a link of the receiving page, there before the move
            from_old = _from_old(citation, move.old)
            if from_old is None:
                continue
            anchor = _cited_anchor(citation)
            item = {"path": rb._shown(page, bound.root), "line": citation.line, "form": citation.form, "text": citation.text}
            if from_old == move.old and move.kind == "heading":
                # a link to the old page: the moved heading, or a name its section carried and the page it went to
                # holds, is where the section stands now; any other name, or the page whole, the old page's
                if anchor is not None and page == carried.page and anchor in carried.lacking and citation not in linked:
                    plan.not_changed.append({**item, "reason": _lacking(bound, carried, anchor), "rule": "anchor"})
                    continue
                with_it = anchor is not None and (anchor == move.anchor or (page == carried.page and anchor in carried.held))
                target = page if with_it else from_old
                anchor = move.new_anchor or anchor if with_it and anchor == move.anchor else anchor
            elif from_old == move.old and anchor is not None and anchor in split:
                target = split[anchor]  # a link to a name carried by a uniquely placed section
            else:
                target = move.new if from_old == move.old and move.new is not None else from_old
            if target == citation.target:
                continue  # it names from here what it named from the old place
            if any(start <= citation.span[0] < end for start, end, _ in plan.edits.get(page, [])):
                continue
            if citation in linked or rb._through_symlink(target, bound.root):
                # its path runs through a symlink from the new place or from the old, which no reader follows, so
                # nothing says whether it names there what it named from the old: not changed
                plan.not_changed.append({**item, "reason": rb.SYMLINK_NOT_FOLLOWED, "rule": "symlink"})
                continue
            for path in (target, citation.target):
                if path not in plan.observed:
                    plan.observed[path] = _target_state(path, bound.root)
            live = targets.resolves(citation)
            exists = plan.observed[target] is not None
            if plan.history is None:
                plan.history = _History(bound.root, _head(bound.root), move.old)
            if versions is None:
                versions = (plan.history.page(bound, pages, move.old, basis_root, member),
                            plan.history.page(bound, pages, page, basis_root, member))
                displaced = plan.history.displaced(bound, pages, page, rb._link_witness(text, citations),
                                                   basis_root, member)
                if move.kind == "page":
                    transfer = (page == move.new or len(receivers) == 1) and plan.history.plain_transfer(
                        bound.definition, page, versions[1][0])
            originals, (committed_here, staged_here) = versions
            slot = positions[citation.span]
            key, index = slot
            was = (move.anchor or "") if move.kind == "heading" and key == (move.new_anchor or move.anchor) else key
            previous, staged = (version.targets.get((was, index)) for version in originals)
            # A whole page can gain a heading. For a section keep the evidence
            # local to that heading, excluding the receiver's unrelated text.
            source = (was if inside is not None else None, citation.target)
            receiver = (key if inside is not None else None, citation.target)
            prior = displaced.get((key, _relative(citation)), set()) - {target}
            replay = (bool(prior) or any(source in version.seen for version in originals)
                      or staged_here.carried.get(slot) == citation.target)
            if receiver in committed_here.seen:
                # A bare move carries the old spelling. A competing target still vetoes it below.
                if not (transfer and not live and exists and target.is_relative_to(bound.root)
                        and plan.history.entry(target)):
                    replay = True
            if not replay and receiver in staged_here.seen:
                replay = not plan.history.transported(bound.definition, was, page, key, staged_here,
                                                      from_old in (previous, staged))
            if not replay and not live:
                replay = plan.history.retained_target(page, citation.target)
            conflict = False
            if live and not exists and moved.recorded_names:
                conflict = rb._markdown(target) and moved.unknown(target)
                if rb._shown(citation.target, bound.root) in moved.listed:
                    conflict = not (_names_follow(moved, move.old, page)
                                    and _names_follow(moved, target, citation.target))
            if live and not exists and not conflict:
                conflict = previous != target or not plan.history.follows(target, citation.target)
            action = _link_action(old_exists=exists, live_here=live, conflicting_record=conflict,
                                  replay=replay)
            if action == "keep":
                # The committed link and file agree. Re-basing would turn a live link dead.
                plan.kept.append({**item, "reason": (
                    f"{rb._shown(target, bound.root)}, which it named from the old place, is gone, and from the new "
                    f"place it names {rb._shown(citation.target, bound.root)}: left as written, as a target moved "
                    "with the text"), "rule": "moved-with-text"})
                continue
            if action == "ask":
                plan.conflicts.append({**item, "old_target": rb._shown(target, bound.root),
                                       "current_target": rb._shown(citation.target, bound.root)})
                if prior:
                    plan.conflicts[-1]["prior_targets"] = [rb._shown(path, bound.root) for path in sorted(prior)]
            written = text[citation.span[0] : citation.span[1]]
            reading = rb._anchor_reading(page, text, citation.span, citation.line)
            if reading is not None:
                # a path in angle brackets or text written as a link in a heading's words: re-based, it
                # would rename the anchor
                value = _heading_value(citation, written, target, anchor)
                plan.not_changed.append({**item, "reason": _in_heading(
                    bound, page, reading, text=text, line=citation.line,
                    edits=[(citation.span[0], citation.span[1], value)] if value is not None else None,
                    cited=written), "rule": "anchor-text"})
                continue
            value, why = _destination(citation, written, target, anchor)
            if value is None:
                plan.not_changed.append({**item, "reason": why, "rule": _form_rule(why)})
                continue
            plan.edit(page, citation.span, value)
            plan.rebased.setdefault(page, []).append((citation.line, written))
            plan.changes.append({**item, "to": value})
            plan.own.append(plan.changes[-1])


def _mentions(bound: Any, pages: Any, move: _Move, plan: _Plan) -> None:
    """Each place a page names the old place in a form the check does not read, such as a path
    or a link in code: listed, never changed."""
    if move.old is None:
        return
    old_alive = move.old in pages.texts
    found = rb._mention_matches(bound, pages, move.old, lambda page: plan.cited.get(page, []),
                                move.anchor, move.kind == "heading")
    for path, mention, line in found:
        first, last = mention.span
        if any(start <= first < end or first <= start < last for start, end, _ in plan.edits.get(path, [])):
            continue
        if move.kind == "page" and old_alive and (not mention.anchor
                                                   or mention.anchor in (rb._Targets().anchors(move.old) or ())):
            continue  # it names a place the old page still holds
        # a mention in a heading's words: rewritten by hand, after the alias that keeps the heading's anchor; one
        # in an `id` or `name` value, which no heading's words hold, is any other mention
        reading = rb._anchor_reading(path, pages.texts[path], mention.span, line)
        plan.not_changed.append({
            "path": rb._shown(path, bound.root), "line": line, "form": "mention", "text": mention.text,
            "reason": ("a form the check does not read; " + _in_heading(bound, path, reading, text=pages.texts[path],
                                                                        line=line, cited=mention.text) if reading else
                       "a form the check does not read, so not changed; rewrite it by hand where it names the old place"),
            "rule": "mention",
        })


def _verify_plain(bound: Any, citation: Any, text: str, new_page: Path, new_anchor: str | None, member: Any,
                  targets: Any) -> None:
    """The member-name edit read back as the check reads the plain form: the text with the member's
    name replaced holds a plain citation at that place, whose member's name names the new page and
    whose words name the anchor meant there. Where it does not, the command stops before it writes
    anything."""
    start, end = citation.span
    edited = text[:start] + new_page.stem + text[end:]
    with _page_model.apart():
        read, _ = rb._page_citations(edited, citation.page, member, targets=targets)
    bound_to = [other for other in read if other.form == "plain" and other.span is not None
                and other.span[0] == start and other.target == new_page]
    if len(bound_to) != 1 or _cited_anchor(bound_to[0]) != new_anchor:
        raise StdoError(
            f"retarget: the rewrite of {citation.text} at {rb._shown(citation.page, bound.root)}:{citation.line} as "
            f"{new_page.stem}, … would not read back as a plain citation of "
            f"{rb._shown(new_page, bound.root)}#{new_anchor}; nothing is written"
        )


def _planned(plan: _Plan, pages: Any) -> dict[Path, str]:
    """Each page the plan edits, as its edits leave it: the one text the dry run and the write both
    read, for the names record and for the anchors."""
    after: dict[Path, str] = {}
    for path, edits in sorted(plan.edits.items()):
        text = pages.texts[path]
        ordered = sorted(set(edits), reverse=True)
        for (start, end, value), (next_start, _, _) in zip(ordered[1:], ordered):
            if end > next_start:
                raise StdoError(f"retarget: two rewrites overlap in {path}")
        for start, end, value in ordered:
            text = text[:start] + value + text[end:]
        after[path] = text
    return after


def _verify_anchors(bound: Any, pages: Any, after: dict[Path, str]) -> None:
    """The rewrites read back as the check reads anchors: each page they edit holds, as they leave
    it, the anchors it held. Where one does not, the command stops before it writes anything."""
    for path, text in sorted(after.items()):
        before, now = rb._text_anchors(path, pages.texts[path]), rb._text_anchors(path, text)
        if before != now:
            raise StdoError(
                f"retarget: the rewrites of {rb._shown(path, bound.root)} would change its anchors "
                f"({', '.join(sorted(before - now))} to {', '.join(sorted(now - before))}); nothing is written"
            )


def _check_parents(root: Path, paths: set[Path]) -> None:
    """Recheck each parent once. The reader's link cache predates this preflight."""
    checked: set[Path] = set()
    for path in paths:
        if not path.is_relative_to(root):
            continue
        parent = root
        for part in path.relative_to(root).parts[:-1]:
            parent /= part
            if parent in checked:
                continue
            if parent.is_symlink():
                raise StdoError(f"retarget: {rb._shown(parent, root)} is now a symbolic link; nothing is written. "
                                "Run the check again")
            checked.add(parent)


def _apply(bound: Any, after: dict[Path, str], pages: Any, plan: _Plan, record: Any,
           document: str | None) -> list[Path]:
    """Write the plan, each file whole (`util.write_whole`): the pages whose citations alone change,
    then the pages whose own links it re-bases, then the names record, each set by path. Before any
    write, each file must be no symbolic link and hold the bytes the command read, from which the plan
    was computed; otherwise nothing is written. Each write compares the file with those bytes again
    just before its rename, and one that differs is not written. Every exception inside the writes,
    a file another hand changed, a failed write, a refusal, an interrupt or a defect alike, takes the
    one restore (`_restore`): each file this run's own rename replaced, as the writer's temporary
    file shows it (`util.renamed`), an interrupt after the rename among them, is restored, the last
    first, where it holds exactly what this run wrote, so, for one writer, a rerun is a first run; a
    file whose write stopped before its rename is never restored, whatever it holds. `WriteFailure`
    lists the file that stopped the run and why, each file restored, each not written, each another
    hand changed since this run wrote it, and, where a restore fails too, each left as this run wrote
    it with the text of each own link the run re-based there, on which a rerun holds."""
    files = [(path, after[path]) for path in sorted(after) if path not in plan.rebased]
    files += [(path, after[path]) for path in sorted(after) if path in plan.rebased]
    expected = {path: pages.texts[path] for path in after}
    if document is not None:
        files.append((record.path, document))
        expected[record.path] = rb._names_document(rb._shown(bound.definition, bound.root), record.pages, record.ids,
                                                   record.basis, record.withdrawn, record.links)
    shown = {path: rb._shown(path, bound.root) for path, _ in files}
    _check_parents(bound.root, shown.keys() | plan.observed.keys() | plan.readers.keys())
    for path, _ in files:
        if path.is_symlink():
            raise StdoError(f"retarget: {shown[path]} is a symbolic link, which is never written through or "
                            "replaced; nothing is written")
    # the bytes each file held when the command read it, from which the plan was computed: the command's
    # reading of the file (`page.read`), its byte order mark included
    held = {path: _page_model.read(path) for path, _ in files}
    read: dict[Path, bytes] = {}
    for path, _ in files:
        page = held[path]
        if isinstance(page, _page_model.Page) and page.text == expected[path]:
            read[path] = _page_model.encode(page, page.text)
        try:
            now = file_bytes(path) if read.get(path) is not None else None
        except OSError as error:
            # a file the command read and cannot read now, a permission taken or a failing disk: no write is made
            raise StdoError(f"retarget: {shown[path]} cannot be read again: {error.strerror or error}; nothing is "
                            "written; run the command again once it can be read") from error
        if read.get(path) is None or now != read[path]:
            raise StdoError(f"retarget: {shown[path]} changed while it was read; nothing is written; "
                            + _check_first(bound, plan))
    # Recheck the read set as well as the write set. A new namesake can
    # invalidate an otherwise byte-identical plan.
    for path, state in plan.observed.items():
        if _target_state(path, bound.root) != state:
            raise StdoError(f"retarget: target {rb._shown(path, bound.root)} changed during planning; "
                            "nothing is written. Run the check again")
    if plan.history is not None:
        plan.history.recheck()
    if _read_set(bound) != plan.readers:
        raise StdoError("retarget: the set or state of readers or name holders changed during planning; "
                        "nothing is written. Run the check again")
    written: dict[Path, bytes] = {}
    # each rename the writer was about to make, with its temporary file, recorded before the rename
    # (`util.write_whole`): after any exception, each file whose temporary file is gone is one this run's own
    # rename replaced, an interrupt after the rename among them (`util.renamed`); a write stopped before its
    # rename replaced nothing, whatever the file holds, a file another hand changed among them
    renames: list[tuple[Path, Path]] = []
    index = 0
    try:
        for index, (path, text) in enumerate(files):
            # the page's byte order mark, where it held one, is written back
            written[path] = _page_model.encode(held[path], text)
            write_whole(path, written[path], expected=read[path], renames=renames)
    except BaseException as error:
        # each recorded rename observed apart, none raising, so the restore runs and the cause stays this one
        _restore(bound, plan, renamed(renames), written, read, shown, files[index][0], error,
                 [other for other, _ in files[index + 1:]])
    return [path for path, _ in renames if path in after]


def _check_first(bound: Any, plan: _Plan, hand: bool = True) -> str:
    """The advice of a run another hand stopped: the other hand may be another run of this move, whose
    completed move this run's restore can leave half-made, so the check, which shows the Product's state,
    comes before any rerun. Without `hand`, the advice of a run that cannot read a file of its plan again,
    which says nothing of another hand."""
    check = f"`stdo check-references --definition {rb._word(rb._shown(bound.definition, bound.root))}`"
    if not hand:
        return f"run {check} to see the Product's state before any rerun"
    return (f"once the other hand is done, run {check} to see the Product's state before any rerun" + (
        ", since a move another run completed leaves the moved page's own links re-based, on which a rerun holds"
        if plan.rebased else ""))


def _restore(bound: Any, plan: _Plan, observed: list[Renamed], written: dict[Path, bytes], read: dict[Path, bytes],
             shown: dict[Path, str], failed: Path, error: BaseException, not_written: list[Path]) -> None:
    """After any exception inside the writes, given what was observed of each recorded rename (`util.renamed`):
    each file this run's rename replaced restored, the last first, to the bytes the command read, by the same
    writer, where it holds exactly what this run wrote, compared just before the rename; one another hand changed
    since is left as it is, and one whose restore fails for any reason before its rename is left as this run wrote
    it, while one whose restore's rename happened is restored, whatever followed it. A file whose rename, or whose
    restore's rename, could not be observed is undetermined: never taken for one replaced or restored, and not
    restored. Each temporary file left is named, with why. A failure of one restore or observation stops no other
    and replaces no cause: `error` stays the cause. Then `WriteFailure`, listing what was done. What it says of
    each file of the plan it says of the bytes the file holds then, and it names each file once, in the one place
    that says what became of it: the file that stopped the run in the clause of the cause, unless its rename
    happened or cannot be told, when its listing says it; each other in its listing. The file that stopped the run is
    as it was only where it holds the bytes the command read; a file it cannot read again carries that, with why, in
    its one naming, and is no other hand's on that ground; and the Product is as before the command only where every
    file of the plan holds those bytes and no rename is undetermined and no temporary file left. The check comes
    before any rerun wherever another hand acted, a file cannot be read again or a rename is undetermined, a failed
    restore included."""
    restored: list[Path] = []
    left: list[Path] = []
    changed: list[Path] = []
    undetermined: list[Path] = []
    temporary: list[str] = []  # each temporary file left in its folder, with why

    def kept(items: list[Renamed]) -> list[Renamed]:
        temporary.extend(f"{rb._shown(item.temporary, bound.root)} ({item.left})" for item in items if item.left)
        return items

    kept(observed)
    undetermined.extend(item.path for item in observed if item.replaced is None)
    for path in reversed([item.path for item in observed if item.replaced]):
        renames: list[tuple[Path, Path]] = []
        try:
            write_whole(path, read[path], expected=written[path], renames=renames)
            restored.append(path)
        except FileChanged:
            kept(renamed(renames))
            changed.append(path)
        except BaseException:
            outcome = kept(renamed(renames))
            if any(item.replaced for item in outcome):
                restored.append(path)
            elif any(item.replaced is None for item in outcome):
                undetermined.append(path)
            else:
                left.append(path)
    # each file of the plan that holds the bytes the command read, after the restore; one this run cannot read now
    # is not among them, and is named with why, as no other hand's
    as_read: set[Path] = set()
    as_written: set[Path] = set()  # an undetermined file that holds the bytes this run wrote, as its bytes say
    unreadable: dict[Path, str] = {}
    for path in read:
        try:
            held = file_bytes(path)
        except OSError as exc:
            unreadable[path] = exc.strerror or str(exc)
            continue
        if held == read[path]:
            as_read.add(path)
        elif path in undetermined and path in written and held == written[path]:
            as_written.add(path)
    # another hand acted during the run: a file it changed, or a file of the plan that holds other bytes than the
    # command read, but one left as this run wrote it or one whose rename this run cannot tell
    hand = bool(changed or isinstance(error, FileChanged)
                or set(read) - as_read - set(unreadable) - set(left) - set(undetermined))
    if isinstance(error, FileChanged):
        why = "changed since this run read it"
    elif isinstance(error, OSError):
        why = error.strerror or str(error)
    elif isinstance(error, StdoError):
        why = str(error)
    else:
        why = f"{type(error).__name__}: {error}" if str(error) else type(error).__name__
    own_links = [{"at": f"{shown[path]}:{line}", "text": text}
                 for path in sorted(set(left) | as_written) for line, text in plan.rebased.get(path, [])]

    def one(path: Path) -> str:
        """A file of the plan as its one naming gives it: with why it cannot be read again, where it cannot."""
        return shown[path] + (f" (cannot be read again: {unreadable[path]})" if path in unreadable else "")

    # each file of the plan is named once: the listings below name each file this run's rename replaced or cannot
    # tell, and each not written; the clause of the cause says what the file that stopped the run holds only where
    # none of them names it
    listed = set(restored) | set(changed) | set(left) | set(undetermined) | set(not_written)
    if isinstance(error, FileChanged):
        first = (f"retarget: {shown[failed]} changed since this run read it, so it is not written and the run stops; "
                 "it is as the other hand left it"
                 + (f", and it cannot be read again: {unreadable[failed]}" if failed in unreadable else ""))
    elif failed in listed:
        first = f"retarget: the write of {shown[failed]} failed: {why}"  # listed below with what became of it
    elif failed in unreadable:
        first = f"retarget: the write of {shown[failed]} failed: {why}, and it cannot be read again: {unreadable[failed]}"
    elif failed in as_read:
        first = f"retarget: the write of {shown[failed]} failed: {why}; it is as it was"
    else:
        # this run's rename never replaced it, so the bytes it holds are another hand's
        first = (f"retarget: the write of {shown[failed]} failed: {why}, and another hand changed it since this run "
                 "read it; it is as the other hand left it")
    message = [first]
    if restored:
        message.append("restored as read: " + ", ".join(one(path) for path in restored))
    if changed:
        message.append("changed by another hand since this run wrote it, so left as it is: "
                       + ", ".join(one(path) for path in changed))
    if not_written:
        message.append("not written: " + ", ".join(one(path) for path in not_written))
    # a file no listing names and the clause of the cause does not, as where another process recreated a temporary
    # file this run had renamed (one writer at a time excludes it)
    unread = sorted(f"{shown[path]} ({reason})" for path, reason in unreadable.items()
                    if path != failed and path not in listed)
    if unread:
        message.append("cannot be read again, so this run cannot say what each holds: " + ", ".join(unread))
    if left:
        message.append("a restore failed too, so left as this run wrote it, each whole: "
                       + ", ".join(one(path) for path in sorted(left, key=shown.get)))
    if undetermined:
        message.append("this run cannot tell whether its rename replaced each of these, so it does not restore them: "
                       + ", ".join(one(path) for path in sorted(undetermined, key=shown.get)))
    if temporary:
        message.append("temporary files left, to remove by hand: " + ", ".join(temporary))
    if own_links:
        message.append("before a rerun, which holds on them as they stand, write back each own link this run "
                       "re-based as it read: " + ", ".join(f"{item['at']} {item['text']}" for item in own_links))
    if undetermined:
        # a rename this run cannot tell is no ground for either claim: the check shows what the Product holds
        message.append(_check_first(bound, plan, hand))
    elif not left and (hand or unreadable):
        # another hand acted during the run, so a file this run did not write may hold that hand's change, or a file
        # cannot be read: what holds is that no file is left as this run wrote it
        message.append("this run leaves no file as it wrote it; " + _check_first(bound, plan, hand))
    elif not left and temporary:
        message.append("each file of the plan is as before the command; once each temporary file named is removed, "
                       "a rerun is a first run")
    elif not left:
        message.append("the Product is as before the command, and a rerun is a first run")
    elif hand or unreadable:
        # a restore failed too: after the own links to write back, the check comes before any rerun all the same
        message.append(_check_first(bound, plan, hand))
    raise rb.WriteFailure("; ".join(message), {
        "failed": shown[failed], "why": why, "restored": [shown[path] for path in restored],
        "left_rewritten": sorted(shown[path] for path in left), "changed_since": [shown[path] for path in changed],
        "not_written": [shown[path] for path in not_written], "own_links": own_links,
        "undetermined": sorted(shown[path] for path in undetermined), "temporary_left": temporary,
    }) from error


def _unit_origin(*, witnessed: bool, matches_old: bool, listed_old: bool, matches_here: bool) -> str:
    """Classify one heading. Matching the new place alone cannot supersede a listed old place."""
    return first_match(
        (not witnessed, "missing"),
        (matches_old, "first"),
        (not listed_old and matches_here, "completed"),
        otherwise="obsolete",
    )


def _origin(bound: Any, pages: Any, targets: Any, basis_root: Any, member: Any, record: Any, move: _Move,
            plan: _Plan) -> tuple[str, list[dict[str, str]]]:
    """Where the own links the plan re-bases are written from, as the names record's own-link witness shows
    it (`reference_binding._link_witness`): one of `ORIGINS` for the run, and for each unit of a page that
    holds a link the plan re-bases, the page and unit, the unit it stood as at the old place, and its own.
    A record that holds a witness witnesses every page it lists, a page it holds no entry for as holding no
    relative link. A unit's origin: `first` where the record's witness of the old page holds the unit, under the
    moved anchor for the moved heading's unit and its own anchor for any other, or under its heading's words, as a
    heading numbered beside a namesake makes them, equal to the unit now; else `completed` where the record no
    longer lists the moved text at the old place (the page, or the moved anchor under it) and witnesses the unit as
    it stands now at its page; else `obsolete`: the record lists the text at the old place with other links, or
    shows it at neither place, older than the text or its links. With no record read, a record not read whole, or
    one that holds no witness, each unit is `missing`. The run: `first` where every unit is; else the one origin
    every unit has; else `ambiguous`, units that disagree. The moved heading's unit stood under the
    moved anchor; every other unit under its own. Only the plan's re-based links are judged, so a plan that
    re-bases none is `first` with no unit. Nothing here reads whether a link resolves, nor where citers point:
    both are present bytes, which a repeated move and a first one share."""
    readable = record is not None and not record.problem
    witness = record.links if readable else None
    old = rb._shown(move.old, bound.root) if move.old is not None else ""
    listed = readable and old in record.pages and (move.kind != "heading" or move.anchor in record.pages[old])
    held = witness.get(old, {}) if witness is not None else {}
    units: list[dict[str, str]] = []
    for page, rebased in sorted(plan.rebased.items()):
        text = pages.texts[page]
        now = rb._link_witness(text, rb._citations_through(bound, pages, page, basis_root, member, targets)[0])
        headings = _page_model.of(text).headings
        starts = [heading.line for heading in headings]
        moved_heading = (targets.names(page, move.new_anchor or move.anchor or "")[0]
                         if move.kind == "heading" else None)
        here = rb._shown(page, bound.root)
        for at in dict.fromkeys(bisect.bisect_right(starts, line) - 1 for line, _ in rebased):
            key = headings[at].anchor if at >= 0 else ""
            was = (move.anchor or "") if key == moved_heading else key
            # the unit at the old place: under the moved anchor or its own, or, where the page it went to numbers
            # its heading's words, as a namesake there makes it, or the move names an alias, under those words
            olds = dict.fromkeys([was, headings[at].base] if at >= 0 else [was])
            digest = now.get(key)
            origin = _unit_origin(
                witnessed=witness is not None,
                matches_old=digest is not None and any(held.get(name) == digest for name in olds),
                listed_old=listed,
                matches_here=witness is not None and digest is not None and witness.get(here, {}).get(key) == digest,
            )
            units.append({"page": here, "unit": key, "old": f"{old}#{was}" if was else old, "origin": origin})
    found = {unit["origin"] for unit in units}
    return (sole(found) or ("ambiguous" if found else "first")), units


def _given(bound: Any, record: Any, move: _Move, value: str | None) -> str:
    """The value given with `--from-record` against the names record the run reads, one of `FROM_RECORD`:
    `matches` only where the record is read whole, lists the old page, and `reference_binding._move_basis` of the
    definition, the old page and its link witness is the value. This tests consistency only."""
    if value is None:
        return "absent"
    if record is None or record.problem or move.old is None:
        return "other"
    old = rb._shown(move.old, bound.root)
    if old not in record.pages:
        return "other"
    expected = rb._move_basis(rb._shown(bound.definition, bound.root), old, (record.links or {}).get(old, {}))
    return "matches" if value == expected else "other"


# What each origin of a held move says the names record shows, by the old place and the record's path.
_HELD: dict[str, str] = {
    "completed": ("the names record shows the links as they stand now at their page, and not as written at {old}: a "
                  "move that already re-based them, or a record-names run after the move by hand, wrote that"),
    "obsolete": ("the names record lists the moved text at {old} with other links than the links now, or shows it "
                 "neither there nor as it stands now: the record is older than this text, or the links were changed "
                 "after it was written"),
    "missing": "{missing}",
    "ambiguous": ("the names record gives the units of the moved text different origins, each listed under "
                  "`units`: no one origin holds for the run"),
    "other-value": ("the value given with --from-record is not the names record's for {old}: one `{taken}` gave "
                    "before the record was written again, put back from an earlier version or after a move, or "
                    "one of another page"),
}


def _hold_reason(origin: str, given: str, conflict: bool) -> str | None:
    """One decision for the whole plan, shared by the dry run and the write."""
    return first_match(
        (origin != "first", origin),
        (given == "other", "other-value"),
        (conflict, "ambiguous"),
        otherwise=None,
    )


def _hold(bound: Any, move: _Move, plan: _Plan, record: Any, origin: str, units: list[dict[str, str]],
          old_text: str, new_text: str | None, given: str = "absent", write: bool = False) -> _Held:
    """Report the whole proposed edit without applying it or inventing a missing receipt."""
    definition = rb._word(rb._shown(bound.definition, bound.root))
    old = rb._shown(move.old, bound.root) if move.old is not None else old_text
    names = rb._shown(record.path, bound.root) if record is not None else rb._shown(rb.names_path(bound.definition),
                                                                                    bound.root)
    missing = (f"no names record is read at {names}" if record is None else
               f"the names record {names} is not read whole: {record.problem}" if record.problem else
               f"the names record {names} holds no own-link witness: no page held a relative link when it was "
               "written, or an earlier manager wrote it")
    taken = f"record-names --write --receipt {rb._word(old)}"
    shows = _HELD[origin].format(old=old, missing=missing, taken=taken)
    command = f"stdo retarget --definition {definition} {rb._word(old_text)}" + (
        f" {rb._word(new_text)}" if new_text is not None else "") + (" --write" if write else "")
    # the record written once the links stand right; a gone page it still lists leaves by name, which a page no
    # declared surface reads needs (`reference_binding.record_names`)
    listed = (record is not None and not record.problem and move.kind == "page" and move.old is not None
              and old in record.pages and not rb._exists(move.old, bound.root))
    finish = f"stdo record-names --definition {definition} --write" + (f" --drop {rb._path_word(old)}" if listed else "")
    if plan.conflicts:
        shows = ("different targets are possible" if origin == "ambiguous" else shows) + ". " + ". ".join(
            f"{row['path']}:{row['line']}: {row['text']} names {row['old_target']} from the old place "
            f"or {row['current_target']} here"
            + (". At a prior location in Git the link named " + ", ".join(row["prior_targets"])
               if row.get("prior_targets") else "") for row in plan.conflicts)
    if plan.conflicts and move.kind == "page":
        shows += (". If pages cite each other, repairing one can remove the old name needed for the next. "
                  "Where possible, move one page at a time and repair it before moving the next")
    recovery = (". Restore any missing target you still need. Retire only confirmed old paths. "
                "The example drops only the moved page's old entry. "
                "Add `--drop PATH` to the same command once for each other recorded path you confirm is retired"
                if plan.conflicts and listed else "")
    message = (f"retarget: held: {shows}. For `{command}` nothing is written. "
               "Check each destination. An unintended self-link can pass the check. Keep correct links. "
               "Correct the others and any incoming citations by hand before updating the names record"
               f"{recovery}, then run `{finish}` and `stdo check-references --definition {definition}`")
    return _Held(message, {
        "hold": origin,
        "from_record": given,
        "units": units,
        "rebase": [dict(item) for item in plan.own],
        "rewrite": [dict(item) for item in plan.changes if all(item is not own for own in plan.own)],
        "targets": plan.conflicts,
        "evidence": "the recorded links at the old place and their current targets",
        "names_record": names,
    })


def _record_changes(bound: Any, pages: Any, record: Any, drops: list[str], gone_keys: set[str], move: _Move,
                    moved: Any, plan: _Plan, store: Any, write: bool,
                    after: dict[Path, str], section: _Carried, basis_root: Any = None,
                    member: Any = None) -> tuple[dict[str, Any], str | None]:
    """What a move changes in the names record, and nothing else: each name of `drops`, which the move
    carried, leaves the old page's entry, or, for a page, the entry leaves whole; each page those names
    went to then lists every name it holds now. Every other page's entry, the ids, the withdrawn ids
    and the basis's names are written back as read, byte for byte, which the record's rendering keeps
    only for a record as `record-names` writes it: any other is left as it is, and so is the record
    where a drop is refused, as `record-names` refuses one. It reads the pages before anything is
    written, the citations the plan rewrites not counted and the pages it edits as `after` holds
    them, in a dry run and a write alike, so the dry run lists the changes the write makes; with
    `write` it returns the record's new text, which `retarget` writes after the pages.

    Where the record holds an own-link witness (`reference_binding._link_witness`), the witness of each
    page the record keeps that the move names, that names went to, or that the plan edits is taken again
    from the page as the write leaves it, a name the page no longer holds keeping its unit as the record
    held it; every other page's stays as read, and the old page's leaves with its entry. So a repeat of the
    move finds the record showing the moved text's links at the new place, and a later move of a page the
    plan edited finds them as they stand. A record that holds no witness is given none; a move that drops
    no name leaves the record as it is, witnesses with it."""
    root = bound.root
    shown_definition = rb._shown(bound.definition, root)
    done, would = ("dropped", "recorded") if write else ("would_drop", "would_record")
    text = rb._read_text(record.path) or ""
    if rb._names_document(shown_definition, record.pages, record.ids, record.basis, record.withdrawn,
                          record.links) != text:
        return {done: [], would: [], "refused": [
            f"{rb._shown(record.path, root)} is not as stdo record-names writes it, so none of its entries is "
            f"changed; `stdo record-names --definition {rb._word(shown_definition)} --write` writes it again"]}, None
    # a citation the plan rewrites is not counted, save where another the plan does not change reads the
    # same (path, line, form, text), which still cites the name
    rewritten = ({(item["path"], item["line"], item["form"], item["text"]) for item in plan.changes}
                 - {(item["path"], item["line"], item["form"], item["text"]) for item in plan.not_changed})
    refused = [reason for key in drops if (reason := rb._drop_refusal(bound, pages, key, gone_keys, store, rewritten))]
    if refused:
        return {done: [], would: [], "refused": refused}, None
    entries = {page: set(names) for page, names in record.pages.items()}
    receivers: set[str] = set()
    for key in drops:
        page, hashed, name = key.partition("#")
        if hashed:
            entries[page].discard(name)
            carried = [name]
        else:
            carried = sorted(entries.pop(page))
        if hashed and section.page is not None and name in section.held:
            receivers.add(rb._shown(section.page, root))
            continue  # a name a moved section carried: it went where the section went
        if move.new is not None:
            receivers.add(rb._shown(move.new, root))
            if hashed:
                continue  # a moved heading's anchor, or one the new place holds: it went there
        # a name went to the new place where it holds it, and otherwise to the one other page that
        # holds it now, as the plan finds a place for a citation of it where no new place is named
        for each in carried:
            holders = moved.elsewhere(each, Path(os.path.normpath(root / page)))
            holder = sole(holders)
            if holder is not None and holder != move.new:
                receivers.add(rb._shown(holder, root))
    left = dataclasses.replace(pages, texts={**pages.texts, **after})
    held, _ = rb._held_names(bound, left, rb._Targets(texts=after))
    recorded: list[str] = []
    for page in sorted(receivers):
        if page not in held:
            continue  # a page whose names the record does not keep
        listed = entries.get(page)
        if listed is None:
            recorded.append(page)
        recorded.extend(f"{page}#{name}" for name in sorted(held[page] - (listed or set())))
        entries[page] = (listed or set()) | held[page]
    links = None
    if record.links is not None:
        named = {path for path in (move.old, move.new) if path is not None} | set(after)
        retaken = receivers | {rb._shown(path, root) for path in named}
        reader = rb._Targets(texts=after)
        links = {page: dict(units) for page, units in record.links.items() if page in entries and units}
        for page in sorted(retaken & set(entries) & set(held)):
            path = Path(os.path.normpath(root / page))
            units = rb._link_witness(left.texts[path],
                                     rb._citations_through(bound, left, path, basis_root, member, reader)[0])
            units.update({name: digest for name, digest in record.links.get(page, {}).items()
                          if name in entries[page] - held[page]})
            links[page] = units
    document = rb._names_document(shown_definition, entries, record.ids, record.basis, record.withdrawn, links)
    return {done: list(drops), would: recorded, "refused": []}, (document if write and document != text else None)


@_page_model.one_reading
def retarget(
    definition: Path | str, old: str, new: str | None = None, write: bool = False, store: Any = None,
    from_record: str | None = None,
) -> dict[str, Any]:
    """Rewrite every citation the check reads of a moved place: a page (`old` a path from the
    Product's root), a page and heading (`page#anchor or words`) or the heading an id opens
    (`old` the id). With `new`, the citations go there, each fragment kept for a page; without
    it, to the one other page that holds each anchor now. A dry run unless `write`. A plan that
    re-bases an own link needs a matching old link witness and no target conflict.
    A supplied `from_record` also has to match."""
    bound = rb.definition_surfaces(definition)
    # the pages the definition declares as written, which the check's message decides by
    declared = {path for _, path in bound.surfaces} | {page for page, _ in bound.located}
    # a page the definition declares moves with its fields: the new place is read as the
    # rewritten definition will declare it, and the fields are among the citers rewritten
    moved_page = _declared_move(bound, old, new)
    if moved_page is not None:
        # the fields that move with it are those the verified basis's schema types as references
        bound = rb.definition_surfaces(definition, moved=moved_page,
                                       roles=rb._fields.for_basis(rb._basis_root(bound, store)[0]))
    readers = _read_set(bound) if write else {}
    pages = rb._read_pages(bound)
    if pages.invalid:
        raise StdoError(
            "retarget: the check cannot read every page, so not every citer can be found: "
            + "; ".join(f"{rb._shown(path, bound.root)}: {reason}" for path, reason in sorted(pages.invalid.items()))
        )
    basis_root, _ = rb._basis_root(bound, store)
    record = rb._read_names(bound)
    targets = rb._Targets()
    member = rb._members(pages, basis_root, bound.root, bound, targets)
    gone_keys: set[str] = set()
    gone = rb._Gone()
    if record is not None and not record.problem:
        gone = rb._gone_names(bound, pages, targets, record)
        rb._note_gone(targets, bound.root, gone)
        gone_keys = {f"{page}#{name}" for page, name in gone.names} | set(gone.pages)
    move = _move(bound, pages, targets, old, new)
    # the old place is gone where it is not there, or runs through a symlink, which no reader follows
    gone_old = move.old is not None and (
        not rb._exists(move.old, bound.root) or rb._through_symlink(move.old, bound.root))
    if gone_old:
        if record is None or record.problem:
            move.known, move.unread = False, f"no names record is read to list {rb._shown(move.old, bound.root)}"
        elif rb._shown(move.old, bound.root) not in record.pages and not rb._markdown(move.old):
            move.known, move.unread = False, (
                f"{rb._shown(move.old, bound.root)} is no Markdown page, which alone the names record lists")
        elif rb._shown(move.old, bound.root) not in record.pages:
            move.known, move.unlisted = False, True
    if gone_old:
        # the text moved: a field that still names the old page cites it, with or without a record
        targets.missing = targets.missing | {move.old}
    # each gone page's names as the names record lists them, as the check reads them
    recorded = {Path(os.path.normpath(bound.root / page)): record.pages.get(page, ()) for page in gone.pages} if (
        record is not None and not record.problem) else {}
    moved = rb._Moved(pages, targets, bound.root, recorded=recorded,
                      recorded_names=record is not None and not record.problem, declared=declared,
                      listed=record.pages if record is not None and not record.problem else None)
    carried = _carried(bound, pages, targets, move, moved, record)
    plan = _plan(bound, pages, targets, move, basis_root, member, moved, carried)
    plan.readers = readers
    origin, units = _origin(bound, pages, targets, basis_root, member, record, move, plan)
    given = _given(bound, record, move, from_record)
    hold = _hold_reason(origin, given, bool(plan.conflicts))
    if hold is not None:
        raise _hold(bound, move, plan, record, hold, units, old, new, given, write)
    if move.old is not None:
        # a name the old page no longer holds and the new place holds now moved with the text,
        # cited or not: the record drops it, as a removed name it would not
        old_shown = rb._shown(move.old, bound.root)
        for page, name in gone.names:
            if page != old_shown or (move.kind == "heading" and name != move.anchor):
                continue
            holders = [path for path in moved.holders(name if move.kind == "page" else move.new_anchor or name)
                       if path != move.old]
            if (move.new in holders) if move.new is not None else sole(holders) is not None:
                plan.drops.add(f"{page}#{name}")
        # a name a moved section carried and the page it went to holds went there with it, cited or not;
        # one the page holds under another anchor stays, listed as kept
        plan.drops |= {f"{old_shown}#{name}" for name in carried.held}
    written: list[Path] = []
    names: dict[str, Any] = {}
    # A name a moved section carried that the page it went to holds under another anchor stays in the
    # names record, listed as kept. A page a mention still names, in a form the check does not read,
    # stays in the names record until the mention is rewritten by hand: the check keeps reporting it,
    # and the command lists what still names it.
    kept_names: list[dict[str, str]] = [
        {"name": f"{rb._shown(move.old, bound.root)}#{name}", "reason": _lacking(bound, carried, name, record=True)}
        for name in sorted(carried.lacking) if move.old is not None]
    if move.old is not None:
        old_shown = rb._shown(move.old, bound.root)
        naming = [f"{item['path']}:{item['line']}" for item in plan.not_changed if item["form"] == "mention"]
        if naming and old_shown in plan.drops:
            plan.drops.discard(old_shown)
            if old_shown in gone_keys:
                kept_names.append({"name": old_shown, "reason": "still named, in a form the check does not read, at "
                                   + ", ".join(naming)})
    # one plan, read by the dry run and the write alike: the pages as the rewrites leave them, read
    # back for their anchors, and the names record's changes from them, before anything is written
    after = _planned(plan, pages)
    _verify_anchors(bound, pages, after)
    # the names record drops a name the move left behind once nothing cites it, and records the
    # pages it went to as they stand; no other entry changes
    drops = sorted(plan.drops & gone_keys)
    document = None
    if drops and record is not None:
        names, document = _record_changes(bound, pages, record, drops, gone_keys, move, moved, plan, store, write, after,
                                          carried, basis_root, member)
    if write and (after or document is not None):
        written = _apply(bound, after, pages, plan, record, document)
    if kept_names:
        names["kept"] = kept_names
    # Only the moved text's own rebased links carry this limit, in preview and write alike.
    for item in plan.own:
        item["note"] = "Lost uncommitted intent cannot be recovered. Check this target after a partial restore."
    return {
        "kind": RETARGET_KIND,
        "definition": str(bound.definition),
        "old": old,
        "new": new,
        "changes": sorted(plan.changes, key=lambda item: (item["path"], item["line"])),
        "not_changed": sorted(plan.not_changed, key=lambda item: (item["path"], item["line"])),
        "kept": sorted(plan.kept, key=lambda item: (item["path"], item["line"])),
        "files": len(plan.edits),
        "written": [rb._shown(path, bound.root) for path in written],
        "names_record": names,
    }


def exit_status(result: dict[str, Any]) -> int:
    """0 where every citation of the old place was rewritten, or would be, a citation a record
    keeps as history aside; 1 where any is not changed, or the names record keeps or refuses a
    name the move left."""
    names = result["names_record"]
    return 1 if result["not_changed"] or names.get("refused") or names.get("kept") else 0


def render(result: dict[str, Any]) -> str:
    lines = [
        f"change: {item['path']}:{item['line']}: {item['text']} -> {item['to']}"
        + (f" [{item['label']}]" if item.get("label") else "")
        + (f"; {item['note']}" if item.get("note") else "")
        for item in result["changes"]
    ]
    lines += [
        f"not changed: {item['path']}:{item['line']}: {item['text']}: {item['reason']}"
        for item in result["not_changed"]
    ]
    lines += [f"kept: {item['path']}:{item['line']}: {item['text']}: {item['reason']}" for item in result["kept"]]
    names = result["names_record"]
    if names.get("would_drop"):
        lines.append("names record: would drop " + ", ".join(names["would_drop"]))
    if names.get("would_record"):
        lines.append("names record: would record " + ", ".join(names["would_record"]))
    if names.get("dropped"):
        lines.append("names record: dropped " + ", ".join(names["dropped"]))
    if names.get("recorded"):
        lines.append("names record: recorded " + ", ".join(names["recorded"]))
    lines += [f"names record: refused: {item}" for item in names.get("refused", [])]
    lines += [f"names record: kept {item['name']}: {item['reason']}" for item in names.get("kept", [])]
    count = len(result["changes"])
    if result["written"]:
        lines.append(f"{count} citations rewritten in {len(result['written'])} files")
    elif count:
        lines.append(f"dry run: {count} citations in {result['files']} files not rewritten; --write rewrites them")
    else:
        lines.append("nothing to rewrite")
    return "\n".join(lines)
