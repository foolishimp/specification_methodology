#!/usr/bin/env python3
"""Generate reference-frame declarations from FRAME_INPUTS.json; confers no acceptance.

Reads the frame declarations in standards/frames/FRAME_INPUTS.json and writes
standards/frames/<id>.md for each. A declaration page has the title
`# Frame: <id>`, the manifest's preamble, for a frame that carries one its
hand-written orientation, and then the twelve parts of REFERENCE_FRAME,
Minimal frame declaration, as `##` headings in its order (PARTS
below). The lines common to every declaration are written once, into
standards/README.md, and each part points there (Common parts below).
Every route, bind, result and part link names an owning section of a
member under standards/. No section is copied into a page, and no digest
appears in a page's prose: digests and sizes live in the manifest. The
generator records, back into FRAME_INPUTS.json, for each route, bind,
result link, orientation link, part link, preamble link and common link the
SHA-256 of the owning section it names by heading and the section's size,
and, for the frame, the page's bytes and SHA-256 and the size totals. No
digest of a whole member is recorded: a frame pins only the sections it
routes to, binds or links. Regeneration from the same inputs is
byte-identical; an edit inside a section changes the recorded digest and
size of that section only, and an edit outside every named section changes
no record.

Section rule (design/CROSS_SYNTHESIS.md, part 5, requirements 1 to 4):
- one heading-slug rule, `slug` below, copied from the Codex generator;
- a fenced code block opens at a line of three or more backticks or tildes
  indented by at most three spaces and closes only at a line of the same
  character at least as long; no line inside it is a heading;
- a heading is `#` to `######` and a space, at column 0, outside fenced
  blocks; a section ends at the next heading of equal or higher level, or
  at the end of the member;
- the section digest and the section size are over the exact bytes of that
  extent in the owning member.

Sizes. ACTIVATION §2 step 3 measures a context in the unit its capacity is
declared in, bytes or tokens. Only bytes are a deterministic function of the
owners, so every size here is the UTF-8 byte length of owning-section
extents, each line counted once. A frame records three totals:
`routes_bytes`, the bytes of the lines that some route covers;
`read_first_bytes`, the bytes of the lines that some route marked
`read_first` covers; and `binds_outside_routes_bytes`, the bytes of the
lines that some bind's extent covers and no route's extent covers. A route
nested inside another route of the same frame is therefore counted once. A
route or bind is acquired whole by following its link, so a route that
names family-table rows counts its whole section.

Routes. Each route names `owner`, `anchor` and `acquire`, which is
`read_first` (read on adopting the frame) or `when_material` (acquired once
the task makes it material). A page lists the read-first routes, then those
acquired when material, each as a list item, in the manifest's order within
each list; a route is named by its link, never by its place in a list. A
route may name a subsection of another route's section in the same member;
the page then says, by that route's heading, which route it lies within.
Two routes to the same section are refused. A route may carry
`"rows": {"mode": "frame-anchors"}`: its section holds one family table
(a table whose header has a `Consequence` column), and the declaration
names, by the ids of the table's `Id` column (FOUNDATIONS, Foundation to
law), the rows whose link destinations (`#anchor` or `MEMBER.md#anchor`)
name an anchor that another route of the same frame carries in that member.
`select_rows` below is the one implementation and has a test.

Bindings (I5, E2E-01). A frame may carry `"binds"`: a list of items, each
with `text` and optionally an `owner` and `anchor`. A bind with `span_until`
names a family of sibling sections; its extent runs from its anchor through
the end of `span_until`, and its digest and size are over that span. A bind
names an obligation the activation of the frame binds (the construction
relation of ACTIVATION §1; the assurance relations of FOUNDATIONS §4) and
owns no determination. The binds are the frame's Invariants.

Result. Each frame carries `"result"`: `text` and `links`, each link an
`owner` and `anchor` that is a route or a bind of the same frame, so the
result adds no target the frame does not already carry.

Preamble. The manifest's `"preamble"` is one line placed under the title of
every page. Its links name the form; they are recorded once, under the
manifest's `preamble_links`, and need not be carried.

Common parts. The manifest's `"common"` holds, for each part that has them,
an ordered list of items `{"key", "text"}`: the lines common to every
shipped declaration. They are written once, into standards/README.md
between the marker lines COMMON_START and COMMON_END, as one `####`
heading per part (the part's name) with its items as a list; their links
are relative to the README. A page holds no common line: each part with
common items ends with one pointer line, POINTER, to that heading. The
Invariants items apply only to a frame whose binds name them: a bind with
`"common": KEY` names the Invariants item of that key, and the Invariants
pointer appears only where some bind names one. Every link of a common
item names a member under standards/ and an anchor, or a heading of the
README (`#anchor`); each is recorded under the manifest's `common_links`
with its section digest. A member section a common item links must lie inside a
route or a bind of every frame the item applies to, so the common lines
are part of each declaration's manifold and sizes. The README section
COMMON_ANCHOR is the common parts; its size in bytes is recorded as
`common_bytes` and printed in every read-first line. A frame item whose
text, links aside, equals a common item's is refused: it repeats a common
line instead of pointing to it.

Parts. A frame's `"parts"` maps a part to `{key: text}`: the lines specific
to the frame, placed before the part's pointer. A frame's `"inputs"` are
its Subject And Basis items. Every relative link in a part names a member
under standards/ and an anchor, or a page under frames/ of a declared
frame, or the standards README; each member link is recorded under
`part_links` with its section digest, and so is each README heading that a
pointer or a read-first line links. A part link to a member other than the
README must name a section that lies inside a route or a bind of the same
frame, so every section a declaration cites is part of its manifold and
its sizes. A part with no item and no pointer reads `None declared.`.

Orientation. A frame may carry `"orientation"`: a list of hand-written
Markdown paragraphs placed above the parts. Every relative link in it must
name a member under standards/ and an anchor; each is recorded under
`orientation_links` with its section digest, so a changed section is detected like
any other. Like a part link, an orientation link to a member other than the
README must name a section that lies inside a route or a bind of the frame.

Labels. A route or bind link is labelled with its member and heading, as
SPEC_METHOD, Reference binding cites a section:
`EXECUTIVE_BASELINE, Executive activates Worker`.

Routes with rows. A rows route whose family table has no row that cites a
section of the frame renders as a plain route to its section; the manifest
still records its `rows` (an empty list) and the table's row total.

Common routes. The manifest's `"common_routes"` lists the routes every
declaration carries: each names `owner`, `anchor` and `variable`, and each
is acquired when material. They are written once, into the README common
parts under the Material Manifold heading, as list items, with their sizes
and variables, and recorded once under the manifest's `common_routes` with
their digests and sizes. A frame's route set is its own routes, in page
order, followed by every common route (`resolved_routes`): its sizes, its
named rows, its nesting, the sections its links may name and its result
links are all taken over that set. A page lists its own routes only. An own
route to a common route's section is refused: the page would repeat a
common route instead of pointing to it. An own route nested in a common
route says `within` and that common route's heading. A common route may not
name the README.

Variables. A route may carry `"variable"`: one line naming the decision the
route's owning section supplies, printed after its size. Within one frame
either every own route carries one or none does; every common route carries
one. The first list's head says what each line shows: `Read first, in
bytes:` or, where the routes carry variables, `Read first, in bytes, each
with what it decides:`, and likewise `Acquire when material` where no route
is read first.

Adoption. Each frame's `size` records `adopt_alone_bytes`: the bytes of the
common parts, of the page and of the lines its read-first routes cover, each
line once. The manifest's `"adoption_pairs"` lists pairs `{first, second}`;
for each, the generator records each frame's bytes alone and the bytes that
adopting one adds while the other is held: its page and those of its
read-first lines the held frame did not already cover. The frame index
prints each frame's bytes alone and one sentence per pair.

Frame index. Each frame may carry `"qualification"`, its qualification
standing as a short text, and `"qualification_task"`, the task text a
qualification case presents, which the page does not print. When
standards/README.md holds the two marker lines INDEX_START and INDEX_END,
the generator writes between them the frame index: one row per frame in
manifest order, with the frame's link, its task, its read-first bytes, its
total bytes (the routes and the bound sections that no route carries), its
bytes to adopt alone and its qualification standing, then the sentence of
each adoption pair. Every frame then needs a qualification. The
rewritten README is the member that orientation and part links to it are
recorded against, so regeneration stays byte-identical; README is then one
of the generated files.

Read-first limit. A manifest limit of the form READ_FIRST_LIMIT records the
largest read-first set in bytes; `read_first_limit` reads it and
check_frames.py fails a declaration above it.

Adoption limit. A manifest limit of the form ADOPT_LIMIT records the most
bytes that adopting one declaration alone reads, its `adopt_alone_bytes`;
`adopt_limit` reads it and check_frames.py fails a declaration above it.

`--check` reports, for each frame that would change, each section it links
whose digest changed (`section-drift`), or, where every linked section is
byte-identical, that only the frame's own record or page changed
(`frame-drift`); the exit status is 1 in both cases.

Refusal, never truncation: on any refusal no file is written, the refusal is
printed as `refusal: <member>:<line>: <reason>` and the exit status is 2.

Usage:
  generate_frames.py [--root DIR] [--inputs PATH]      write declarations, manifest and frame index
  generate_frames.py --check [--root DIR] [--inputs PATH]
                                                       exit 1 if any file would change
  generate_frames.py --list MEMBER [--root DIR]        print anchors, lines, bytes
"""
import argparse
import hashlib
import json
from pathlib import Path
import posixpath
import re
import sys
import unicodedata

TENANT_ROOT = Path(__file__).resolve().parents[3] / 'build_tenants' / 'common'
INPUTS_RELATIVE = Path('standards') / 'frames' / 'FRAME_INPUTS.json'
# The manifest's own mark, which ships with it: the reference check reads a JSON record that
# names the tool that writes it as a generated record.
GENERATED_MARK = ('generated by generate_frames.py, which records each section digest and size; '
                  'edit the declarations, then run it again')
FRAMES_RELATIVE = Path('standards') / 'frames'
README_RELATIVE = Path('standards') / 'README.md'
INDEX_START = b'<!-- frame-index:start -->'
INDEX_END = b'<!-- frame-index:end -->'
COMMON_START = b'<!-- frame-common:start -->'
COMMON_END = b'<!-- frame-common:end -->'
COMMON_ANCHOR = 'common-parts-of-every-shipped-declaration'
FRAME_ID = re.compile(r'^[a-z0-9][a-z0-9-]*$')
ACQUIRE = ('read_first', 'when_material')
# The twelve parts of REFERENCE_FRAME, Minimal frame declaration, in its order: (key, heading).
PARTS = (
    ('evaluation_family', 'Evaluation Family'),
    ('subject_and_basis', 'Subject And Basis'),
    ('material_manifold', 'Material Manifold'),
    ('coordinates', 'Coordinates And Equality'),
    ('invariants', 'Invariants'),
    ('authorities', 'Authorities'),
    ('evidence', 'Evidence'),
    ('envelope', 'Capability Envelope'),
    ('boundary', 'Boundary And Exclusions'),
    ('relations', 'Optional Frame Relations'),
    ('invalidation', 'Invalidation And Recharting'),
    ('qualification', 'Qualification'),
)
PART_KEYS = tuple(k for k, _ in PARTS)
HEADINGS = dict(PARTS)
BULLET_PARTS = ('authorities', 'evidence')
NONE_DECLARED = 'None declared.'
READ_FIRST_LIMIT = re.compile(r'^A read-first set holds at most (\d+) bytes\.')
ADOPT_LIMIT = re.compile(r'^Adopting a declaration alone reads at most (\d+) bytes: the common parts, its page '
                         r'and its read-first set\.')
POINTER = '[Common lines](../README.md#{anchor}).'

# Ported verbatim from Codex qualification/C3/refresh_views.py:12-18 at 31f28f9.
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def slug(v):
    v = re.sub(r'<[^>]*>', '', v).replace('`', '').lower()
    v = unicodedata.normalize('NFC', v)
    return re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', v))
# End of the verbatim port.


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


HEADING = re.compile(r'^(#{1,6}) (.+)$')
ALIAS_ELEMENT = re.compile(r'''<a\s+(?:id|name)\s*=\s*["']([^"']+)["']\s*>\s*</a>''', re.I)
ALIAS_LINE = re.compile(r'''^[ ]{0,3}(?:<a\s+(?:id|name)\s*=\s*["'][^"']+["']\s*>\s*</a>[ \t]*)+$''', re.I)
FENCE_OPEN = re.compile(r'^( {0,3})(`{3,}|~{3,})')
FENCE_LIKE = re.compile(r'^([ \t]*)(`{3,}|~{3,})')
SETEXT_UNDERLINE = re.compile(r'^ {0,3}(=+|-+)[ \t]*$')


class Refusal(Exception):
    """A refusal names the member and, where one exists, the line."""

    def __init__(self, member, line, reason):
        super().__init__(member, line, reason)
        self.member = member
        self.line = line
        self.reason = reason

    def __str__(self):
        where = f'{self.member}:{self.line}' if self.line else f'{self.member}'
        return f'refusal: {where}: {self.reason}'


def split_lines(data: bytes):
    """Lines with their terminators kept; joining them gives `data` back."""
    parts = data.split(b'\n')
    lines = [p + b'\n' for p in parts[:-1]]
    if parts[-1]:
        lines.append(parts[-1])
    return lines


def bare(line: bytes) -> str:
    text = line.decode('utf-8')
    if text.endswith('\n'):
        text = text[:-1]
    if text.endswith('\r'):
        text = text[:-1]
    return text


class Member:
    """One member read once as bytes, with its structure under the section rule."""

    def __init__(self, name: str, data: bytes):
        self.name = name
        self.data = data
        self.sha256 = digest(data)
        try:
            data.decode('utf-8')
        except UnicodeDecodeError as exc:
            line = data[:exc.start].count(b'\n') + 1
            raise Refusal(name, line, 'not valid UTF-8')
        self.lines = split_lines(data)
        # fenced[i] is True when line i is a fence delimiter or inside a fenced block.
        self.fenced = [False] * len(self.lines)
        # open_after[i] is the fence (char, length, opening line) still open after line i.
        self.open_after = [None] * len(self.lines)
        self.headings = []   # (index, level, title, anchor) outside fenced blocks
        self.fenced_headings = []   # (index, level, title, anchor) inside fenced blocks
        self.open_at_end = None
        self._scan()

    def _scan(self):
        fence = None
        previous_is_text = False
        for i, raw in enumerate(self.lines):
            line = bare(raw)
            like = FENCE_LIKE.match(line)
            if like and ('\t' in like[1] or len(like[1]) >= 4):
                raise Refusal(self.name, i + 1,
                              'fence-like line indented by four or more spaces '
                              '(or by a tab); its reading depends on context the rule does not decide')
            if fence is not None:
                self.fenced[i] = True
                char, length, _ = fence
                close = re.match(r'^ {0,3}(' + re.escape(char) + r'{' + str(length) + r',})[ \t]*$', line)
                heading = HEADING.match(line)
                if heading:
                    self.fenced_headings.append((i, len(heading[1]), heading[2], slug(heading[2])))
                if close:
                    fence = None
                self.open_after[i] = fence
                previous_is_text = False
                continue
            opened = FENCE_OPEN.match(line)
            if opened:
                fence = (opened[2][0], len(opened[2]), i + 1)
                self.fenced[i] = True
                self.open_after[i] = fence
                previous_is_text = False
                continue
            if previous_is_text and SETEXT_UNDERLINE.match(line):
                raise Refusal(self.name, i + 1,
                              'a line of only "=" or "-" stands directly under a text line '
                              'outside a fenced block; it may be a setext heading underline')
            heading = HEADING.match(line)
            if heading:
                self.headings.append((i, len(heading[1]), heading[2], slug(heading[2])))
                previous_is_text = False
                continue
            previous_is_text = line.strip() != ''
        self.open_at_end = fence
        # A heading's aliases: the anchor elements on the line directly after it, each the
        # anchor of a name the heading had (SPEC_METHOD, Reference binding).
        self.aliases = {}
        for index, _, _, _ in self.headings:
            following = bare(self.lines[index + 1]) if index + 1 < len(self.lines) else ''
            if ALIAS_LINE.match(following):
                self.aliases[index] = ALIAS_ELEMENT.findall(following)

    def named(self, anchor: str):
        """The headings outside fenced blocks that `anchor` names: by their anchor, or else by an alias."""
        matches = [h for h in self.headings if h[3] == anchor]
        return matches or [h for h in self.headings if anchor in self.aliases.get(h[0], ())]

    def section(self, anchor: str):
        """Return (start index, end index, extent bytes) for the one heading with `anchor`."""
        matches = self.named(anchor)
        if not matches:
            inside = [h for h in self.fenced_headings if h[3] == anchor]
            if inside:
                raise Refusal(self.name, inside[0][0] + 1,
                              f'anchor "{anchor}" matches only a heading inside a fenced block')
            raise Refusal(self.name, None, f'anchor "{anchor}" matches no heading outside fenced blocks')
        if len(matches) > 1:
            lines = ', '.join(str(h[0] + 1) for h in matches)
            raise Refusal(self.name, matches[0][0] + 1,
                          f'anchor "{anchor}" matches {len(matches)} headings outside fenced blocks (lines {lines})')
        start, level, _, _ = matches[0]
        end = len(self.lines)
        for index, other_level, _, _ in self.headings:
            if index > start and other_level <= level:
                end = index
                break
        return self.extent(start, end)

    def extent(self, start: int, end: int):
        """Bound check of one extent: it must not end inside an open fenced block."""
        if end > start and self.open_after[end - 1] is not None:
            opened_at = self.open_after[end - 1][2]
            raise Refusal(self.name, end,
                          f'section starting at line {start + 1} would end inside the fenced block '
                          f'opened at line {opened_at}')
        if self.open_at_end is not None:
            raise Refusal(self.name, self.open_at_end[2],
                          'fenced block opened here is still open at the end of the member')
        return start, end, b''.join(self.lines[start:end])

    def title(self, anchor: str) -> str:
        return self.named(anchor)[0][2]


def load_member(root: Path, owner: str) -> Member:
    path = (root / owner)
    standards = (root / 'standards').resolve()
    resolved = path.resolve()
    if standards not in resolved.parents:
        raise Refusal(owner, None, 'owner is not a member under standards/')
    if not path.is_file():
        raise Refusal(owner, None, 'owner member does not exist')
    return Member(owner, path.read_bytes())


SCHEME = re.compile(r'^[A-Za-z][A-Za-z0-9+.-]*:')
LINK_DESTINATION = re.compile(r'\]\(([^)\s]+)\)')


def select_rows(member: Member, start: int, end: int, owner: str, anchors_by_owner: dict):
    """The rows of the one family table in the extent [start, end) that cite a section
    this frame carries: (row ids, family rows total).

    A family table is a table whose header has a `Consequence` column; its first column
    is `Id`, and a row is named by its id there, as the owner's consumers list cites it. A
    row is named when one of its link destinations, outside inline code, is `#anchor` (this
    member) or `MEMBER.md#anchor` and that anchor is a route of this frame in that member.
    An extent with no family table or with several, and a family table without its `Id`
    column, are refused."""
    tables, rows, total = 0, [], 0
    state = None  # None outside a table; then 'header', then ('rows', is_family)
    for i in range(start, end):
        raw = bare(member.lines[i]).lstrip(' ')
        if member.fenced[i] or not raw.startswith('|'):
            state = None
            continue
        text = member.lines[i].decode('utf-8')
        if state is None:
            state = ('header', 'Consequence' in text)
            if state[1]:
                tables += 1
                if cells(text)[0] != 'Id':
                    raise Refusal(owner, i + 1, 'a family table needs its Id column first')
            continue
        if state[0] == 'header':
            state = ('rows', state[1])
            continue
        if not state[1]:
            continue
        total += 1
        row_id = cells(text)[0]
        for destination in LINK_DESTINATION.findall(re.sub(r'`[^`]*`', '', text)):
            path, _, anchor = destination.partition('#')
            if not anchor or path.startswith(('http', 'stdo:', '/', 'mailto:')):
                continue
            target = Path(owner).name if path == '' else Path(path).name
            if anchor in anchors_by_owner.get(target, set()):
                rows.append(row_id)
                break
    if tables != 1:
        raise Refusal(owner, start + 1, f'a rows route needs exactly one family table in its section; found {tables}')
    return rows, total


def cells(row: str) -> list:
    """A table row's cells, stripped."""
    return [c.strip() for c in row.strip().strip('|').split('|')]


def link_path(owner: str) -> str:
    """The destination of `owner` from the frames directory."""
    return posixpath.relpath(posixpath.normpath(owner), FRAMES_RELATIVE.as_posix())


def link_text(member: Member, anchor: str) -> str:
    """`NAME, Title`: the member and the heading, as Reference binding cites a section."""
    return f'{Path(member.name).stem}, {member.title(anchor)}'


def link(member: Member, anchor: str) -> str:
    return f'[{link_text(member, anchor)}]({link_path(member.name)}#{anchor})'


def name_rows(rows, total) -> str:
    if not rows:
        return f'no family-table row of {total}'
    names = [str(r) for r in rows]
    if len(names) == 1:
        return f'family-table row {names[0]} of {total}'
    return f'family-table rows {", ".join(names[:-1])} and {names[-1]} of {total}'


def within_name(member: Member, anchor: str) -> str:
    """The heading that names the route a nested route lies within. Nesting is by lines of one
    member, and a route's heading is the one heading of its member with its anchor (`section`
    refuses any other), so the heading alone names it."""
    return member.title(anchor)


def sentence(text: str, parenthetical: str) -> str:
    """`text` followed by its parenthetical link, ending in one full stop."""
    text = text.rstrip()
    if text.endswith('.'):
        text = text[:-1]
    return f'{text} ({parenthetical}).'


def body(texts, bullets=False):
    """The lines of one part body; no line when it has no item."""
    if bullets:
        return [f'- {t}' for t in texts] + [''] if texts else []
    lines = []
    for t in texts:
        lines += [t, '']
    return lines


def pointer(part: str) -> str:
    """The one line by which a part points to its common lines in the README."""
    heading = HEADINGS[part]
    return POINTER.format(heading=heading, anchor=slug(heading))


def common_applies(record: dict, common: dict, part: str) -> bool:
    """Whether the frame's part points to the common lines of that part."""
    if not common.get(part):
        return False
    if part == 'invariants':
        return any(b.get('common') for b in record.get('binds') or [])
    return True


# The route lists: the read-first routes, then those acquired when material. The first list's
# head says what each line shows; the second's says it too where it stands alone.
IN_BYTES = ', in bytes'
DECIDES = ', each with what it decides'
READ_FIRST_HEAD = 'Read first'
MATERIAL_HEAD = 'Acquire when material'
COMMON_ROUTES_HEAD = ('Common routes of every declaration, in bytes, each acquired when material and shown with '
                      'what it decides:')


def variable_text(text) -> bool:
    return isinstance(text, str) and bool(text.strip()) and '\n' not in text


def route_line(target: str, r: dict, within=None) -> str:
    """One route: its link, size, the heading of the route it lies within, named rows and variable."""
    line = f'- {target}: {r["bytes"]}'
    if within:
        line += f', within {within}'
    if r.get('rows', {}).get('rows'):
        line += f'; {name_rows(r["rows"]["rows"], r["rows"]["total"])}'
    if r.get('variable'):
        line += f'; {r["variable"].rstrip().rstrip(".")}'
    return line + '.'


def route_lines(routes, members, within) -> list:
    """The read-first list, then the list acquired when material; `within` maps a route's
    place in `routes` to the heading of the route it lies within."""
    shows = IN_BYTES + (DECIDES if routes and all(r.get('variable') for r in routes) else '')
    lines = []
    for head, acquire in ((READ_FIRST_HEAD, 'read_first'), (MATERIAL_HEAD, 'when_material')):
        group = [(n, r) for n, r in enumerate(routes, 1) if r['acquire'] == acquire]
        if not group:
            continue
        lines += [f'{head}{"" if lines else shows}:', '']
        lines += [route_line(link(members[r['owner']], r['anchor']), r, within.get(n)) for n, r in group]
        lines += ['']
    return lines


def resolved_routes(frame: dict, common_routes) -> list:
    """A frame's route set: its own routes, in page order, then every common route."""
    return list(frame.get('routes') or []) + list(common_routes or [])


def overlap_refusal(owner, lines, anchor, others, what):
    """Refuse a route that repeats, or overlaps without nesting, one of `others` [(key, lines, anchor)]."""
    for key, other, other_anchor in others:
        if other_anchor == anchor:
            raise Refusal(owner, lines.start + 1, f'{what} "{anchor}" repeats {key}')
        nested = (other.start <= lines.start and lines.stop <= other.stop
                  or lines.start <= other.start and other.stop <= lines.stop)
        if lines.start < other.stop and other.start < lines.stop and not nested:
            raise Refusal(owner, lines.start + 1, f'{what} "{anchor}" overlaps {key} "{other_anchor}"')


def enclosing(lines, candidates):
    """The label of the smallest candidate (order, label, lines) other than `lines` itself that encloses it,
    or None; of two of one size the lower order wins."""
    found = [(c.stop - c.start, order, label) for order, label, c in candidates
             if c is not lines and c.start <= lines.start and lines.stop <= c.stop]
    return min(found)[2] if found else None


def common_route_records(inputs_path, items, member):
    """(records, spans): the common routes with their digests and sizes, and {owner: [(label, lines, anchor)]}."""
    if items is None:
        return [], {}
    if not isinstance(items, list) or not all(isinstance(i, dict) for i in items):
        raise Refusal(str(inputs_path), None, 'common_routes must be a list of routes')
    records, spans = [], {}
    for k, item in enumerate(items, 1):
        owner, anchor = item.get('owner'), item.get('anchor')
        if not owner or not anchor:
            raise Refusal(str(inputs_path), None, f'common route {k} names an owner and an anchor')
        if owner == README_RELATIVE.as_posix():
            raise Refusal(str(inputs_path), None, f'common route {k} names the README')
        if not variable_text(item.get('variable')):
            raise Refusal(str(inputs_path), None, f'common route "{anchor}" needs a variable of one line')
        if item.get('acquire', 'when_material') != 'when_material' or item.get('rows'):
            raise Refusal(str(inputs_path), None, f'common route "{anchor}" is acquired when material and names no rows')
        try:
            lines, fields = section_record(member(owner), anchor)
        except Refusal as refusal:
            raise Refusal(refusal.member, refusal.line, f'common route: {refusal.reason}')
        overlap_refusal(owner, lines, anchor, spans.get(owner, []), 'common route')
        spans.setdefault(owner, []).append((f'common route {k}', lines, anchor))
        records.append({'owner': owner, 'anchor': anchor, 'acquire': 'when_material',
                        'variable': item['variable'], **fields})
    return records, spans


def common_route_markdown(records, spans, members) -> list:
    """The README lines of the common routes, each with the heading of the smallest common route
    enclosing it."""
    if not records:
        return []
    lines = [COMMON_ROUTES_HEAD, '']
    for k, r in enumerate(records, 1):
        m = members[r['owner']]
        candidates = [(int(label.rsplit(' ', 1)[1]), anchor, other) for label, other, anchor in spans[r['owner']]]
        own = next(other for order, _, other in candidates if order == k)
        within = enclosing(own, candidates)
        target = f'[{link_text(m, r["anchor"])}]({readme_path(r["owner"])}#{r["anchor"]})'
        lines.append(route_line(target, r, within and within_name(m, within)))
    return lines


def readme_path(owner: str) -> str:
    """The destination of `owner` from the README."""
    return posixpath.relpath(posixpath.normpath(owner), README_RELATIVE.parent.as_posix())


def common_routes_view(root: Path, inputs_path: Path, index: dict):
    """(records, README lines) of the manifest's common routes, read from the owners under `root`."""
    members = {}

    def member(owner):
        if owner not in members:
            members[owner] = load_member(root, owner)
        return members[owner]

    records, spans = common_route_records(inputs_path, index.get('common_routes'), member)
    return records, common_route_markdown(records, spans, members)


def common_clause(common_bytes) -> str:
    return f'the [common parts](../README.md#{COMMON_ANCHOR}) ({common_bytes} bytes)'


def read_first_line(first, orientation=False, common_bytes=None):
    """What is read first beside the read-first routes, or None. With common parts, the entry
    frame reads them with its orientation; any other frame reads them once, on first adopting
    any shipped frame. `first` is whether some route is read first."""
    routes = ', and the routes read first' if first else ''
    if orientation:
        common = f' and {common_clause(common_bytes)}' if common_bytes is not None else ''
        return f'Read first: the Orientation{common}{routes}.'
    if common_bytes is None:
        return None
    return f'Read first also, once, on first adopting any shipped frame: {common_clause(common_bytes)}.'


def render(record: dict, members: dict, common: dict, within: dict, preamble=None, common_bytes=None) -> bytes:
    """The declaration page: title, preamble, orientation, then the twelve parts in order. Each part
    holds the frame's own lines and, where common lines apply, ends with its pointer."""
    parts = record.get('parts') or {}
    routes = record['routes']
    lines = [f'# Frame: {record["id"]}', '']
    if preamble:
        lines += [preamble, '']
    if record.get('orientation'):
        lines += ['Orientation:', '']
        for paragraph in record['orientation']:
            lines += [paragraph, '']
    result = record['result']
    targets = '; '.join(link(members[x['owner']], x['anchor']) for x in result['links'])
    for key, heading in PARTS:
        lines += [f'## {heading}', '']
        own = list((parts.get(key) or {}).values())
        ptr = [pointer(key)] if common_applies(record, common, key) else []
        start = len(lines)
        if key == 'evaluation_family':
            lines += [record['task'], '', sentence(f'Result: {result["text"]}', targets), '']
            lines += body(own)
        elif key == 'subject_and_basis':
            lines += body(record.get('inputs') or [], bullets=True) + body(own)
        elif key == 'material_manifold':
            lines += [record['scope'], '']
            lines += body(own)
            lines += route_lines(routes, members, within)
            line = read_first_line(any(r['acquire'] == 'read_first' for r in routes),
                                   orientation=bool(record.get('orientation')),
                                   common_bytes=common_bytes if common else None)
            lines += [line, ''] if line else []
        elif key == 'invariants':
            bind_lines = []
            for b in record.get('binds') or []:
                if not b.get('owner'):
                    bind_lines.append(b['text'])
                    continue
                m = members[b['owner']]
                target = link(m, b['anchor'])
                if b.get('span_until'):
                    target += f' through {link(m, b["span_until"])}'
                bind_lines.append(sentence(b['text'], f'{target}; {b["bytes"]} bytes'))
            lines += body(bind_lines, bullets=True) + body(own)
        elif key == 'envelope':
            size = record['size']
            lines += [f'Bytes: routes {size["routes_bytes"]}; read first {size["read_first_bytes"]}; '
                      f'bound outside the routes {size["binds_outside_routes_bytes"]}.', '']
            lines += body(own)
        elif key == 'qualification':
            lines += body(([record['qualification']] if record.get('qualification') else []) + own)
        else:
            lines += body(own, bullets=key in BULLET_PARTS)
        lines += body(ptr)
        if len(lines) == start:
            lines += [NONE_DECLARED, '']
    while lines and lines[-1] == '':
        lines.pop()
    return ('\n'.join(lines) + '\n').encode('utf-8')


def line_bytes(members: dict, lines_by_owner: dict) -> int:
    """The bytes of a set of lines per owner, each line counted once."""
    return sum(len(members[owner].lines[i]) for owner, lines in lines_by_owner.items() for i in lines)


def added_bytes(fid, held, first_by_frame, page_bytes, members) -> int:
    """The bytes adopting `fid` adds while `held` is adopted: its page and its read-first lines `held`
    did not already cover; the common parts are already held."""
    extra = {owner: set(lines) - first_by_frame[held].get(owner, set())
             for owner, lines in first_by_frame[fid].items()}
    return page_bytes[fid] + line_bytes(members, extra)


def adoption_pair(a, b, first_by_frame, page_bytes, adopt_bytes, members, inputs_path) -> dict:
    """The recorded costs of one adoption pair: each frame alone, and each added to the other."""
    for fid in (a, b):
        if fid not in first_by_frame:
            raise Refusal(str(inputs_path), None, f'adoption pair names no declared frame "{fid}"')
    return {'first': a, 'second': b, 'first_alone': adopt_bytes[a], 'second_alone': adopt_bytes[b],
            'second_after_first': added_bytes(b, a, first_by_frame, page_bytes, members),
            'first_after_second': added_bytes(a, b, first_by_frame, page_bytes, members)}


def malformed(inputs_path, fid, what):
    return Refusal(str(inputs_path), None, f'frame "{fid}": {what}')


def section_record(member: Member, anchor: str, span_until=None):
    """(line indices, record fields) of one section, or of a span of sibling sections."""
    start, end, extent = member.section(anchor)
    if span_until:
        span_start, span_end, _ = member.section(span_until)
        if span_start < start:
            raise Refusal(member.name, span_start + 1, f'span_until "{span_until}" precedes "{anchor}"')
        start, end, extent = member.extent(start, span_end)
    return range(start, end), {'section_sha256': digest(extent), 'bytes': len(extent)}


def link_targets(inputs_path, fid, paragraphs, what='orientation', frame_ids=None):
    """(member targets, frame pages): the (owner, anchor) of each relative link in the
    paragraphs, in order, without repeats, and the declared frame pages they link. A frame
    page link is allowed only where `frame_ids` is given and names one of them."""
    targets, pages = [], []
    for paragraph in paragraphs:
        for destination in LINK_DESTINATION.findall(paragraph):
            if SCHEME.match(destination) or destination.startswith('/'):
                raise malformed(inputs_path, fid, f'{what} link "{destination}" is not relative')
            path, _, anchor = destination.partition('#')
            owner = posixpath.normpath(posixpath.join(FRAMES_RELATIVE.as_posix(), path)) if path else ''
            if frame_ids is not None and posixpath.dirname(owner) == FRAMES_RELATIVE.as_posix() \
                    and not anchor and owner.endswith('.md'):
                if posixpath.basename(owner)[:-3] not in frame_ids:
                    raise malformed(inputs_path, fid, f'{what} link "{destination}" names no declared frame')
                if owner not in pages:
                    pages.append(owner)
                continue
            if not path or not anchor:
                raise malformed(inputs_path, fid, f'{what} link "{destination}" needs a member and an anchor')
            if (owner, anchor) not in targets:
                targets.append((owner, anchor))
    return targets, pages


def orientation_targets(inputs_path, fid, paragraphs):
    """The (owner, anchor) of each relative link in the orientation, in order, without repeats."""
    return link_targets(inputs_path, fid, paragraphs)[0]


def read_first_limit(limits):
    """The read-first limit in bytes that the manifest's limits record, or None."""
    found = [int(m[1]) for m in (READ_FIRST_LIMIT.match(x) for x in limits if isinstance(x, str)) if m]
    if len(found) > 1:
        raise Refusal(INPUTS_RELATIVE.as_posix(), None, 'the limits record more than one read-first limit')
    return found[0] if found else None


def adopt_limit(limits):
    """The most bytes that adopting one declaration alone may read, as the manifest's limits record, or None."""
    found = [int(m[1]) for m in (ADOPT_LIMIT.match(x) for x in limits if isinstance(x, str)) if m]
    if len(found) > 1:
        raise Refusal(INPUTS_RELATIVE.as_posix(), None, 'the limits record more than one adoption limit')
    return found[0] if found else None


def plain(text: str) -> str:
    """A line's text with link destinations removed and whitespace collapsed, so a common line
    and a copy of it compare equal whatever their links are relative to."""
    return ' '.join(re.sub(r'\]\([^)\s]*\)', ']', text).split())


def check_common(inputs_path, common):
    """Refuse a malformed `common`: known parts, each a non-empty list of {key, text} with distinct
    keys and non-empty text."""
    if not isinstance(common, dict):
        raise Refusal(str(inputs_path), None, 'common must be an object of parts')
    for part, items in common.items():
        if part not in PART_KEYS:
            raise Refusal(str(inputs_path), None, f'common names an unknown part "{part}"')
        if (not isinstance(items, list) or not items
                or not all(isinstance(i, dict) and isinstance(i.get('key'), str) and set(i) == {'key', 'text'}
                           and isinstance(i['text'], str) and i['text'].strip() and '\n' not in i['text']
                           for i in items)
                or len({i['key'] for i in items}) != len(items)):
            raise Refusal(str(inputs_path), None, f'common part "{part}" must list items with distinct keys and text')


def common_block(common, routes=()) -> bytes:
    """The common parts as written between the README's common markers: one `####` heading per part
    that has items, in the order of the twelve parts, with the items as a list; the Material Manifold
    part ends with `routes`, the lines of the common routes."""
    lines = []
    for key, heading in PARTS:
        items = common.get(key) or []
        extra = list(routes) if key == 'material_manifold' else []
        if items or extra:
            lines += [f'#### {heading}', ''] + [f'- {i["text"]}' for i in items] + ([''] if items else [])
            lines += extra + ([''] if extra else [])
    return '\n'.join(lines[:-1]).encode('utf-8') + b'\n' if lines else b''


def between_markers(data: bytes, start: bytes, end: bytes, content, what: str):
    """`data` with `content()` written between its one start and one end marker line; None when it has neither."""
    lines = split_lines(data)
    starts = [i for i, line in enumerate(lines) if line.rstrip(b'\r\n') == start]
    ends = [i for i, line in enumerate(lines) if line.rstrip(b'\r\n') == end]
    if not starts and not ends:
        return None
    if len(starts) != 1 or len(ends) != 1 or ends[0] < starts[0]:
        raise Refusal(README_RELATIVE.as_posix(), (starts or ends)[0] + 1,
                      f'{what} needs one start marker line followed by one end marker line')
    return b''.join(lines[:starts[0] + 1]) + content() + b''.join(lines[ends[0]:])


def with_common(data: bytes, common, routes=()):
    """README bytes with the common parts, and the lines `routes` of the common routes, written between
    their markers; None when it has neither marker."""
    return between_markers(data, COMMON_START, COMMON_END, lambda: common_block(common, routes), 'the common parts')


def readme_targets(inputs_path, text, what='common'):
    """The (owner, anchor) of each relative link in a text written in the README, in order."""
    targets = []
    for destination in LINK_DESTINATION.findall(text):
        if SCHEME.match(destination) or destination.startswith('/'):
            raise Refusal(str(inputs_path), None, f'{what} link "{destination}" is not relative')
        path, _, anchor = destination.partition('#')
        if not anchor:
            raise Refusal(str(inputs_path), None, f'{what} link "{destination}" needs an anchor')
        owner = posixpath.normpath(posixpath.join(README_RELATIVE.parent.as_posix(), path)) if path \
            else README_RELATIVE.as_posix()
        if (owner, anchor) not in targets:
            targets.append((owner, anchor))
    return targets


def pair_sentence(pair: dict, paths: dict) -> str:
    """The frame-index sentence of one adoption pair."""
    a, b = pair['first'], pair['second']
    return (f'Adopting [{a}]({paths[a]}) alone reads {pair["first_alone"]} bytes and [{b}]({paths[b]}) alone '
            f'{pair["second_alone"]}; holding {a}, adopting {b} adds {pair["second_after_first"]} bytes, and '
            f'holding {b}, adopting {a} adds {pair["first_after_second"]}.')


def index_table(frames, pairs=()) -> bytes:
    """The frame index rows, in manifest order, from manifest frame entries, then one sentence per adoption pair."""
    lines = ['| Frame | Task | Read first (bytes) | Total (bytes) | Adopt alone (bytes) | Qualification |',
             '|---|---|---|---|---|---|']
    paths = {}
    for f in frames:
        if not isinstance(f.get('qualification'), str) or not f['qualification'].strip():
            raise Refusal(README_RELATIVE.as_posix(), None,
                          f'frame "{f.get("id")}" has no qualification standing for the frame index')
        size = f['size']
        total = size['routes_bytes'] + size['binds_outside_routes_bytes']
        target = posixpath.relpath(f['path'], README_RELATIVE.parent.as_posix())
        paths[f['id']] = target
        cells = [f'[{f["id"]}]({target})', f['task'], str(size['read_first_bytes']), str(total),
                 str(size['adopt_alone_bytes']), f['qualification']]
        lines.append('| ' + ' | '.join(c.replace('|', '\\|') for c in cells) + ' |')
    for pair in pairs or []:
        lines += ['', pair_sentence(pair, paths)]
    return ('\n'.join(lines) + '\n').encode('utf-8')


def with_index(data: bytes, frames, pairs=()):
    """README bytes with the frame index written between its markers; None when it has neither marker."""
    return between_markers(data, INDEX_START, INDEX_END, lambda: index_table(frames, pairs), 'the frame index')


def manifest_common(inputs_path: Path):
    """(common, index): the manifest's checked common parts and the whole manifest."""
    try:
        index = json.loads(inputs_path.read_bytes().decode('utf-8'))
    except (OSError, ValueError) as exc:
        raise Refusal(str(inputs_path), None, f'frame inputs unreadable: {exc}')
    common = index.get('common', {})
    check_common(inputs_path, common)
    return common, index


def build(root: Path, inputs_path: Path):
    """Return {path: bytes} for every declaration, the manifest and, when it carries the
    common or index markers, standards/README.md; or raise Refusal."""
    readme = root / README_RELATIVE
    common, index = manifest_common(inputs_path)
    routes = common_routes_view(root, inputs_path, index)[1]
    if routes and not common:
        raise Refusal(str(inputs_path), None, 'the common routes need the common parts')
    if not readme.is_file():
        if common:
            raise Refusal(README_RELATIVE.as_posix(), None, 'the common parts need standards/README.md')
        return build_frames(root, inputs_path, {})
    written = with_common(readme.read_bytes(), common, routes)
    if written is None and common:
        raise Refusal(README_RELATIVE.as_posix(), None, 'the common parts need the common marker lines')
    generated = written is not None
    written = written if generated else readme.read_bytes()

    def indexed_by(outputs):
        manifest = json.loads(outputs[inputs_path])
        return with_index(written, manifest['frames'], manifest.get('adoption_pairs'))

    outputs = build_frames(root, inputs_path, {README_RELATIVE.as_posix(): written})
    indexed = indexed_by(outputs)
    if indexed is not None:
        generated = True
        if indexed != written:
            written = indexed
            outputs = build_frames(root, inputs_path, {README_RELATIVE.as_posix(): written})
            if indexed_by(outputs) != written:
                raise Refusal(README_RELATIVE.as_posix(), None,
                              'the frame index changes the sizes it reports; a route or bind into it is refused')
    if generated:
        outputs[readme] = written
    return outputs


def build_frames(root: Path, inputs_path: Path, overrides: dict):
    """{path: bytes} for every declaration and the manifest; `overrides` maps a member
    to the bytes read in place of the file."""
    try:
        index = json.loads(inputs_path.read_bytes().decode('utf-8'))
    except (OSError, ValueError) as exc:
        raise Refusal(str(inputs_path), None, f'frame inputs unreadable: {exc}')
    members = {}

    def member(owner):
        if owner not in members:
            members[owner] = Member(owner, overrides[owner]) if owner in overrides else load_member(root, owner)
        return members[owner]

    common = index.get('common', {})
    check_common(inputs_path, common)
    read_first_limit(index.get('limits', []))
    adopt_limit(index.get('limits', []))
    preamble = index.get('preamble')
    if preamble is not None and (not isinstance(preamble, str) or not preamble.strip() or '\n' in preamble):
        raise Refusal(str(inputs_path), None, 'preamble must be one line of text')
    frame_ids = {f.get('id') for f in index.get('frames', [])}
    # The common parts: each item's member targets, their records, and the README size of the parts.
    item_targets, common_links, common_bytes = {}, [], None
    common_texts = [plain(i['text']) for items in common.values() for i in items]
    if common:
        readme = member(README_RELATIVE.as_posix())
        try:
            common_bytes = len(readme.section(COMMON_ANCHOR)[2])
        except Refusal as refusal:
            raise Refusal(refusal.member, refusal.line, f'common parts: {refusal.reason}')
        for part, items in common.items():
            for item in items:
                targets = readme_targets(inputs_path, item['text'])
                item_targets[(part, item['key'])] = []
                for owner, anchor in targets:
                    try:
                        lines, fields = section_record(member(owner), anchor)
                    except Refusal as refusal:
                        raise Refusal(refusal.member, refusal.line, f'common {part} "{item["key"]}": {refusal.reason}')
                    item_targets[(part, item['key'])].append((owner, anchor, lines))
                    if not any(x['owner'] == owner and x['anchor'] == anchor for x in common_links):
                        del fields['bytes']
                        common_links.append({'owner': owner, 'anchor': anchor, **fields})
    invariant_keys = {i['key'] for i in common.get('invariants') or []}
    common_records, common_spans = common_route_records(inputs_path, index.get('common_routes'), member)
    if common_records and not common:
        raise Refusal(str(inputs_path), None, 'the common routes need the common parts')
    common_keys = {(r['owner'], r['anchor']): f'common route {k}' for k, r in enumerate(common_records, 1)}
    pairs_in = index.get('adoption_pairs')
    if pairs_in is not None and (not isinstance(pairs_in, list) or not all(
            isinstance(p, dict) and isinstance(p.get('first'), str) and isinstance(p.get('second'), str)
            and p['first'] != p['second'] for p in pairs_in)):
        raise Refusal(str(inputs_path), None, 'adoption_pairs must list pairs of two distinct frames')
    first_by_frame, page_bytes, adopt_bytes = {}, {}, {}
    preamble_links = []
    for owner, anchor in link_targets(inputs_path, 'preamble', [preamble], 'preamble')[0] if preamble else []:
        try:
            _, fields = section_record(member(owner), anchor)
        except Refusal as refusal:
            raise Refusal(refusal.member, refusal.line, f'preamble: {refusal.reason}')
        del fields['bytes']
        preamble_links.append({'owner': owner, 'anchor': anchor, **fields})
    outputs = {}
    seen_ids = set()
    frames_out = []
    for frame in index.get('frames', []):
        fid = frame.get('id', '')
        if not FRAME_ID.match(fid) or fid in seen_ids:
            raise Refusal(str(inputs_path), None, f'frame id "{fid}" is malformed or repeated')
        seen_ids.add(fid)
        if not frame.get('routes'):
            raise Refusal(str(inputs_path), None, f'frame "{fid}" has no routes')
        # The frame's route set is its own routes and every common route (resolved_routes).
        anchors_by_owner = {}
        for route in resolved_routes(frame, common_records):
            if not (route.get('rows') or {}).get('mode'):
                anchors_by_owner.setdefault(Path(route['owner']).name, set()).add(route['anchor'])
        if (any('variable' in r for r in frame['routes'])
                and not all(variable_text(r.get('variable')) for r in frame['routes'])):
            raise malformed(inputs_path, fid, 'either every route carries a variable of one line or none does')
        routes_out, spans, within = [], {}, {}
        route_lines, first_lines = {}, {}
        for owner, owner_spans in common_spans.items():
            route_lines.setdefault(owner, set()).update(*(lines for _, lines, _ in owner_spans))
        for n, route in enumerate(frame['routes'], 1):
            owner, anchor = route.get('owner'), route.get('anchor')
            if not owner or not anchor:
                raise malformed(inputs_path, fid, 'a route names an owner and an anchor')
            if route.get('acquire') not in ACQUIRE:
                raise malformed(inputs_path, fid, f'route "{anchor}" needs "acquire": one of {", ".join(ACQUIRE)}')
            m = member(owner)
            lines, fields = section_record(m, anchor)
            if (owner, anchor) in common_keys:
                raise Refusal(owner, lines.start + 1, f'frame "{fid}": route "{anchor}" repeats '
                                                      f'{common_keys[(owner, anchor)]}; a page lists only its own routes')
            try:
                overlap_refusal(owner, lines, anchor, spans.get(owner, []) + common_spans.get(owner, []), 'route')
            except Refusal as refusal:
                raise Refusal(refusal.member, refusal.line, f'frame "{fid}": {refusal.reason}')
            spans.setdefault(owner, []).append((f'route {n}', lines, anchor))
            route_lines.setdefault(owner, set()).update(lines)
            if route['acquire'] == 'read_first':
                first_lines.setdefault(owner, set()).update(lines)
            entry = {'owner': owner, 'anchor': anchor, 'acquire': route['acquire']}
            if 'variable' in route:
                entry['variable'] = route['variable']
            mode = (route.get('rows') or {}).get('mode')
            if mode == 'frame-anchors':
                rows, total = select_rows(m, lines.start, lines.stop, owner, anchors_by_owner)
                entry['rows'] = {'mode': mode, 'rows': rows, 'total': total}
            elif mode:
                raise malformed(inputs_path, fid, f'unknown rows mode "{mode}"')
            entry.update(fields)
            routes_out.append(entry)
        for owner, owner_spans in spans.items():
            candidates = [(int(label.rsplit(' ', 1)[1]), anchor, other) for label, other, anchor in owner_spans]
            candidates += [(len(frame['routes']) + int(label.rsplit(' ', 1)[1]), anchor, other)
                           for label, other, anchor in common_spans.get(owner, [])]
            for label, lines, _ in owner_spans:
                found = enclosing(lines, candidates)
                if found:
                    within[int(label.rsplit(' ', 1)[1])] = within_name(member(owner), found)
        routes_bytes = line_bytes(members, route_lines)
        read_first_bytes = line_bytes(members, first_lines)
        binds_out, bind_lines = None, {}
        if 'binds' in frame:
            binds_in = frame['binds']
            if (not isinstance(binds_in, list) or not binds_in
                    or not all(isinstance(b, dict) and isinstance(b.get('text'), str) and b['text'].strip()
                               for b in binds_in)):
                raise malformed(inputs_path, fid, 'binds must be a non-empty list of items with text')
            binds_out = []
            for b in binds_in:
                item = {'text': b['text']}
                if b.get('common') is not None:
                    if b['common'] not in invariant_keys:
                        raise malformed(inputs_path, fid, f'bind names no common Invariants item "{b["common"]}"')
                    item['common'] = b['common']
                if b.get('owner') or b.get('anchor'):
                    owner, anchor = b.get('owner'), b.get('anchor')
                    if not owner or not anchor:
                        raise malformed(inputs_path, fid, 'a bind names both owner and anchor or neither')
                    try:
                        lines, fields = section_record(member(owner), anchor, b.get('span_until'))
                    except Refusal as refusal:
                        raise Refusal(refusal.member, refusal.line, f'frame "{fid}": bind: {refusal.reason}')
                    bind_lines.setdefault(owner, set()).update(lines)
                    item.update({'owner': owner, 'anchor': anchor})
                    if b.get('span_until'):
                        item['span_until'] = b['span_until']
                    item.update(fields)
                binds_out.append(item)
        outside = 0
        for owner, lines in bind_lines.items():
            m = members[owner]
            outside += sum(len(m.lines[i]) for i in lines - route_lines.get(owner, set()))
        result = frame.get('result')
        if (not isinstance(result, dict) or not isinstance(result.get('text'), str) or not result['text'].strip()
                or not isinstance(result.get('links'), list) or not result['links']):
            raise malformed(inputs_path, fid, 'result needs text and a non-empty list of links')
        carried = {(r['owner'], r['anchor']) for r in resolved_routes({'routes': routes_out}, common_records)}
        carried |= {(b['owner'], b['anchor']) for b in binds_out or [] if b.get('owner')}
        result_links = []
        for x in result['links']:
            if not isinstance(x, dict) or (x.get('owner'), x.get('anchor')) not in carried:
                raise malformed(inputs_path, fid, f'result link {x!r} is not a route or bind of this frame')
            _, fields = section_record(member(x['owner']), x['anchor'])
            del fields['bytes']
            result_links.append({'owner': x['owner'], 'anchor': x['anchor'], **fields})
        carried_lines = {}
        for owner, lines in list(route_lines.items()) + list(bind_lines.items()):
            carried_lines.setdefault(owner, set()).update(lines)

        def carried(owner, lines):
            return owner == README_RELATIVE.as_posix() or set(lines) <= carried_lines.get(owner, set())

        orientation, orientation_links = frame.get('orientation'), None
        if orientation is not None:
            if (not isinstance(orientation, list) or not orientation
                    or not all(isinstance(p, str) and p.strip() and '\n\n' not in p for p in orientation)):
                raise malformed(inputs_path, fid, 'orientation must be a non-empty list of paragraphs')
            orientation_links = []
            for owner, anchor in orientation_targets(inputs_path, fid, orientation):
                try:
                    lines, fields = section_record(member(owner), anchor)
                except Refusal as refusal:
                    raise Refusal(refusal.member, refusal.line, f'frame "{fid}": orientation: {refusal.reason}')
                if not carried(owner, lines):
                    raise malformed(inputs_path, fid, f'orientation link {owner}#{anchor} names a section '
                                                      'no route or bind of this frame carries')
                del fields['bytes']
                orientation_links.append({'owner': owner, 'anchor': anchor, **fields})
        inputs, parts = frame.get('inputs'), frame.get('parts')
        if inputs is not None and (not isinstance(inputs, list) or not inputs
                                   or not all(isinstance(x, str) and x.strip() for x in inputs)):
            raise malformed(inputs_path, fid, 'inputs must be a non-empty list of texts')
        if parts is not None and (
                not isinstance(parts, dict) or not all(
                    k in PART_KEYS and isinstance(v, dict) and v and all(
                        isinstance(t, str) and t.strip() for t in v.values())
                    for k, v in parts.items())):
            raise malformed(inputs_path, fid, 'parts must map known parts to items of text')
        own_texts = list(inputs or []) + [t for v in (parts or {}).values() for t in v.values()]
        own_texts += list(orientation or []) + [b['text'] for b in binds_out or []]
        for text in own_texts:
            for line in common_texts:
                if line in plain(text):
                    raise malformed(inputs_path, fid, f'it repeats a common line instead of pointing to it: '
                                                      f'{line[:60]}')
        applying = [k for k in PART_KEYS if common_applies({'binds': binds_out}, common, k)]
        texts = list(inputs or []) + [t for v in (parts or {}).values() for t in v.values()]
        texts += [pointer(k) for k in applying]
        if common:
            texts.append(common_clause(common_bytes))
        targets, _ = link_targets(inputs_path, fid, texts, 'part', frame_ids)
        part_links = []
        for owner, anchor in targets:
            try:
                lines, fields = section_record(member(owner), anchor)
            except Refusal as refusal:
                raise Refusal(refusal.member, refusal.line, f'frame "{fid}": part: {refusal.reason}')
            if not carried(owner, lines):
                raise malformed(inputs_path, fid,
                                f'part link {owner}#{anchor} names a section no route or bind of this frame carries')
            del fields['bytes']
            part_links.append({'owner': owner, 'anchor': anchor, **fields})
        named = {b['common'] for b in binds_out or [] if b.get('common')}
        for part in applying:
            for item in common[part]:
                if part == 'invariants' and item['key'] not in named:
                    continue
                for owner, anchor, lines in item_targets[(part, item['key'])]:
                    if not carried(owner, lines):
                        raise malformed(inputs_path, fid, f'common {part} "{item["key"]}" links {owner}#{anchor}, '
                                                          'a section no route or bind of this frame carries')
        record = {
            'id': fid,
            'path': (FRAMES_RELATIVE / f'{fid}.md').as_posix(),
            'task': frame.get('task', ''),
            'scope': frame.get('scope', ''),
            'size': {'routes_bytes': routes_bytes, 'read_first_bytes': read_first_bytes,
                     'binds_outside_routes_bytes': outside},
            'routes': routes_out,
            'result': {'text': result['text'], 'links': result_links},
        }
        if not record['task'].strip() or not record['scope'].strip():
            raise malformed(inputs_path, fid, 'task and scope are required')
        qualification = frame.get('qualification')
        if qualification is not None and (not isinstance(qualification, str) or not qualification.strip()):
            raise malformed(inputs_path, fid, 'qualification must be a non-empty text')
        qualification_task = frame.get('qualification_task')
        if qualification_task is not None and (not isinstance(qualification_task, str)
                                               or not qualification_task.strip()):
            raise malformed(inputs_path, fid, 'qualification_task must be a non-empty text')
        if qualification is not None:
            record['qualification'] = qualification
        if binds_out is not None:
            record['binds'] = binds_out
        if orientation is not None:
            record['orientation'] = orientation
        if inputs is not None:
            record['inputs'] = inputs
        if parts is not None:
            record['parts'] = parts
        data = render(record, members, common, within, preamble, common_bytes)
        outputs[root / record['path']] = data
        first_by_frame[fid], page_bytes[fid] = first_lines, len(data)
        adopt_bytes[fid] = (common_bytes or 0) + len(data) + read_first_bytes
        entry = {'id': fid, 'path': record['path'], 'bytes': len(data), 'sha256': digest(data),
                 'task': record['task']}
        if qualification_task is not None:
            entry['qualification_task'] = qualification_task
        entry['scope'] = record['scope']
        if qualification is not None:
            entry['qualification'] = qualification
        if orientation is not None:
            entry['orientation'] = orientation
            entry['orientation_links'] = orientation_links
        if inputs is not None:
            entry['inputs'] = inputs
        if parts is not None:
            entry['parts'] = parts
        if part_links:
            entry['part_links'] = part_links
        entry['size'] = {**record['size'], 'adopt_alone_bytes': adopt_bytes[fid]}
        entry['result'] = record['result']
        if binds_out is not None:
            entry['binds'] = binds_out
        entry['routes'] = routes_out
        frames_out.append(entry)
    manifest = {
        'kind': index.get('kind'),
        'generated': GENERATED_MARK,
        'limits': index.get('limits', []),
    }
    if preamble is not None:
        manifest['preamble'] = preamble
        manifest['preamble_links'] = preamble_links
    if 'common' in index:
        manifest['common'] = common
    if common:
        manifest['common_bytes'] = common_bytes
        manifest['common_links'] = common_links
    if 'common_routes' in index:
        manifest['common_routes'] = common_records
    if pairs_in is not None:
        manifest['adoption_pairs'] = [adoption_pair(p['first'], p['second'], first_by_frame, page_bytes,
                                                    adopt_bytes, members, inputs_path) for p in pairs_in]
    manifest['frames'] = frames_out
    outputs[inputs_path] = (json.dumps(manifest, indent=2, ensure_ascii=False) + '\n').encode('utf-8')
    return outputs


def linked_sections(frame: dict, common_routes=()):
    """{label: section_sha256} for every section a manifest frame links, its common routes included."""
    out = {}
    for r in resolved_routes(frame, common_routes):
        out[f'{Path(r["owner"]).name}#{r["anchor"]}'] = r.get('section_sha256')
    for b in frame.get('binds') or []:
        if b.get('owner'):
            out[f'bind {Path(b["owner"]).name}#{b["anchor"]}'] = b.get('section_sha256')
    for x in (frame.get('result') or {}).get('links', []):
        out[f'result {Path(x["owner"]).name}#{x["anchor"]}'] = x.get('section_sha256')
    for x in frame.get('orientation_links') or []:
        out[f'orientation {Path(x["owner"]).name}#{x["anchor"]}'] = x.get('section_sha256')
    for x in frame.get('part_links') or []:
        out[f'part {Path(x["owner"]).name}#{x["anchor"]}'] = x.get('section_sha256')
    return out


def report_section_drift(root: Path, inputs_path: Path, outputs: dict):
    """For each frame that would change, name each linked section that changed, or say that none did."""
    try:
        before = json.loads(inputs_path.read_bytes().decode('utf-8'))
        after = json.loads(outputs[inputs_path].decode('utf-8'))
    except (OSError, ValueError, KeyError):
        return
    for kind, key in (('preamble', 'preamble_links'), ('common', 'common_links'), ('common route', 'common_routes')):
        old = {(x.get('owner'), x.get('anchor')): x.get('section_sha256') for x in before.get(key) or []}
        for x in after.get(key) or []:
            if old.get((x['owner'], x['anchor'])) != x['section_sha256']:
                print(f'section-drift: {kind} {Path(x["owner"]).name}#{x["anchor"]}')
    old = {f.get('id'): f for f in before.get('frames', [])}
    for frame in after.get('frames', []):
        prior = old.get(frame['id'])
        if not prior or frame.get('sha256') == prior.get('sha256') and frame == prior:
            continue
        old_sections = linked_sections(prior, before.get('common_routes'))
        changed = [label for label, value in linked_sections(frame, after.get('common_routes')).items()
                   if old_sections.get(label) != value]
        if changed:
            for c in changed:
                print(f'section-drift: {frame["id"]} {c}')
        else:
            print(f'frame-drift: {frame["id"]}')


def list_member(root: Path, owner: str):
    member = load_member(root, owner)
    print(f'{owner} sha256={member.sha256} bytes={len(member.data)}')
    for index, level, _, anchor in member.headings:
        try:
            size = str(len(member.section(anchor)[2]))
        except Refusal as refusal:
            size = f'refused: {refusal.reason}'
        print(f'{index + 1:>6} {"#" * level:<6} {size:>7}  {anchor}')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--root', type=Path, default=TENANT_ROOT)
    ap.add_argument('--inputs', type=Path)
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--list', metavar='MEMBER')
    args = ap.parse_args(argv)
    root = args.root.resolve()
    inputs_path = (args.inputs or root / INPUTS_RELATIVE).resolve()
    try:
        if args.list:
            list_member(root, args.list)
            return 0
        outputs = build(root, inputs_path)
    except Refusal as refusal:
        print(str(refusal), file=sys.stderr)
        return 2
    if args.check:
        drift = [p for p, data in outputs.items()
                 if not p.is_file() or sha(p) != digest(data)]
        for p in drift:
            print(f'drift: {p.relative_to(root)}')
        if drift:
            report_section_drift(root, inputs_path, outputs)
        return 1 if drift else 0
    for path, data in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    for path, data in outputs.items():
        print(f'{path.relative_to(root)} {len(data)} bytes sha256={digest(data)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
