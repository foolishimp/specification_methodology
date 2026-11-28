#!/usr/bin/env python3
"""Generate reference-frame declarations from FRAME_INPUTS.json; confers no acceptance.

Reads the frame declarations in standards/frames/FRAME_INPUTS.json and writes
standards/frames/<id>.md for each. A declaration page has the title
`# Frame: <id>`, the manifest's preamble, for a frame that carries one its
hand-written orientation, and then the twelve parts of REFERENCE_FRAME
§13, Minimal frame declaration, as `##` headings in its order (PARTS
below). Every route, bind, result and part link names an owning section of
a member under standards/. No section is copied into a page, and no digest
appears in a page's prose: digests and sizes live in the manifest. The
generator records, back into FRAME_INPUTS.json, for each route, bind,
result link, orientation link and part link the SHA-256 of the whole
owning member and of the owning section, the section's size, and, for the
frame, the page's bytes and SHA-256 and the size totals. Regeneration from
the same inputs is byte-identical; a changed member changes the recorded
digests and sizes.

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
the task makes it material). A route may name a subsection of another
route's section; the page then says which route it lies within. Two routes
to the same section are refused. A route may carry
`"rows": {"mode": "frame-anchors"}`: its section holds one family table
(a table whose header has a `Consequence` column), and the declaration
names, by the owner's own row numbering (the `Row N` of its consumers
list), the rows whose link destinations (`#anchor` or `MEMBER.md#anchor`)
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

Parts. The manifest's `"common"` holds, for the preamble and for each part,
an ordered list of items `{"key", "text"}`; a frame's `"parts"` maps a part
to `{key: text}`, which replaces the common item of that key (`null` drops
it) or, for a new key, follows the common items. A frame's `"inputs"` are
its Subject And Basis items. Every relative link in a part names a member
under standards/ and an anchor, or a page under frames/ of a declared
frame, or the standards README; each member link is recorded under
`part_links` with its digests. A part link to a member other than the
README must name a section that lies inside a route or a bind of the same
frame, so every section a declaration cites is part of its manifold and
its sizes. The preamble's links, which name the form, are recorded the same
way and need not be carried. A part with no item reads `None declared.`.

Labels. A route or bind link is labelled with its member and heading. A
numbered heading whose enclosing heading is numbered too, such as a step
of a section, is labelled with the enclosing number and the step's title:
`EXECUTIVE_BASELINE §12, Executive activates Worker`.

Orientation. A frame may carry `"orientation"`: a list of hand-written
Markdown paragraphs placed above the parts. Every relative link in it must
name a member under standards/ and an anchor; each is recorded under
`orientation_links` with its digests, so a changed owner is detected like
any other.

Routes with rows. A rows route whose family table has no row that cites a
section of the frame renders as a plain route to its section; the manifest
still records its `rows` (an empty list) and the table's row total.

Frame index. Each frame may carry `"qualification"`, its qualification
standing as a short text, and `"qualification_task"`, the task text a
qualification case presents, which the page does not print. When
standards/README.md holds the two marker lines INDEX_START and INDEX_END,
the generator writes between them the frame index: one row per frame in
manifest order, with the frame's link, its task, its read-first bytes, its
total bytes (the routes and the bound sections that no route carries) and
its qualification standing. Every frame then needs a qualification. The
rewritten README is the member that orientation and part links to it are
recorded against, so regeneration stays byte-identical; README is then one
of the generated files.

Read-first limit. A manifest limit of the form READ_FIRST_LIMIT records the
largest read-first set in bytes; `read_first_limit` reads it and
check_frames.py fails a declaration above it.

`--check` reports, for each frame that would change, whether a section it
links changed (`section-drift`) or only a member's digest changed while
every linked section is byte-identical (`owner-drift-only`); the exit
status is 1 in both cases.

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
FRAMES_RELATIVE = Path('standards') / 'frames'
README_RELATIVE = Path('standards') / 'README.md'
INDEX_START = b'<!-- frame-index:start -->'
INDEX_END = b'<!-- frame-index:end -->'
FRAME_ID = re.compile(r'^[a-z0-9][a-z0-9-]*$')
ACQUIRE = ('read_first', 'when_material')
# The twelve parts of REFERENCE_FRAME §13, Minimal frame declaration, in its order: (key, heading).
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
TEXT_PARTS = ('preamble',) + tuple(k for k, _ in PARTS if k != 'qualification')
BULLET_PARTS = ('authorities', 'evidence')
NONE_DECLARED = 'None declared.'
READ_FIRST_LIMIT = re.compile(r'^A read-first set holds at most (\d+) bytes\.')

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

    def section(self, anchor: str):
        """Return (start index, end index, extent bytes) for the one heading with `anchor`."""
        matches = [h for h in self.headings if h[3] == anchor]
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
        return next(h[2] for h in self.headings if h[3] == anchor)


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
    this frame carries: (row numbers, family rows total).

    A family table is a table whose header has a `Consequence` column; its rows are
    numbered from 1 in order, as the owner's consumers list numbers them (`Row N`). A row
    is named when one of its link destinations, outside inline code, is `#anchor` (this
    member) or `MEMBER.md#anchor` and that anchor is a route of this frame in that member.
    An extent with no family table or with several is refused."""
    tables, rows, total, row_number = 0, [], 0, 0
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
            continue
        if state[0] == 'header':
            state = ('rows', state[1])
            continue
        if not state[1]:
            continue
        total += 1
        row_number += 1
        for destination in LINK_DESTINATION.findall(re.sub(r'`[^`]*`', '', text)):
            path, _, anchor = destination.partition('#')
            if not anchor or path.startswith(('http', 'stdo:', '/', 'mailto:')):
                continue
            target = Path(owner).name if path == '' else Path(path).name
            if anchor in anchors_by_owner.get(target, set()):
                rows.append(row_number)
                break
    if tables != 1:
        raise Refusal(owner, start + 1, f'a rows route needs exactly one family table in its section; found {tables}')
    return rows, total


def link_path(owner: str) -> str:
    """The destination of `owner` from the frames directory."""
    return posixpath.relpath(posixpath.normpath(owner), FRAMES_RELATIVE.as_posix())


NUMBERED = re.compile(r'^(\d+[A-Z]?)\. (.+)$')


def link_text(member: Member, anchor: str) -> str:
    """`NAME §N Title` for a numbered section, `NAME §N, Title` for a numbered step of a
    numbered section, and `NAME, Title` otherwise."""
    index, level, title, _ = next(h for h in member.headings if h[3] == anchor)
    numbered = NUMBERED.match(title)
    name = Path(member.name).stem
    if numbered:
        enclosing = [h for h in member.headings if h[0] < index and h[1] < level]
        parent = NUMBERED.match(enclosing[-1][2]) if enclosing else None
        if parent:
            return f'{name} §{parent[1]}, {numbered[2]}'
        return f'{name} §{numbered[1]} {numbered[2]}'
    return f'{name}, {title}'


def link(member: Member, anchor: str) -> str:
    return f'[{link_text(member, anchor)}]({link_path(member.name)}#{anchor})'


def name_rows(rows, total) -> str:
    if not rows:
        return f'no family-table row of {total}'
    names = [str(r) for r in rows]
    if len(names) == 1:
        return f'family-table row {names[0]} of {total}'
    return f'family-table rows {", ".join(names[:-1])} and {names[-1]} of {total}'


def name_routes(numbers) -> str:
    names = [str(n) for n in numbers]
    if len(names) == 1:
        return f'route {names[0]}'
    return f'routes {", ".join(names[:-1])} and {names[-1]}'


def sentence(text: str, parenthetical: str) -> str:
    """`text` followed by its parenthetical link, ending in one full stop."""
    text = text.rstrip()
    if text.endswith('.'):
        text = text[:-1]
    return f'{text} ({parenthetical}).'


def merged(common: dict, parts: dict, part: str):
    """The texts of one part: the common items in order, each replaced or dropped by the
    frame's item of the same key, then the frame's items with new keys, in its order."""
    own = parts.get(part) or {}
    keys = []
    out = []
    for item in common.get(part) or []:
        keys.append(item['key'])
        text = own[item['key']] if item['key'] in own else item['text']
        if text:
            out.append(text)
    out += [text for key, text in own.items() if key not in keys and text]
    return out


def body(texts, bullets=False):
    """The lines of one part body, or `None declared.` when it has no item."""
    if not texts:
        return [NONE_DECLARED, '']
    if bullets:
        return [f'- {t}' for t in texts] + ['']
    lines = []
    for t in texts:
        lines += [t, '']
    return lines


def route_lines(routes, members, within) -> list:
    lines = ['Routes, in order, with sizes in bytes; each links its owning section, which decides:', '']
    for n, r in enumerate(routes, 1):
        line = f'{n}. {link(members[r["owner"]], r["anchor"])}: {r["bytes"]}'
        if within.get(n):
            line += f', within route {within[n]}'
        if r.get('rows', {}).get('rows'):
            line += f'; {name_rows(r["rows"]["rows"], r["rows"]["total"])}'
        lines.append(line + '.')
    return lines + ['']


def read_first_line(first, count, orientation=False) -> str:
    above = 'the orientation above and ' if orientation else ''
    if len(first) == count:
        return f'Read first, on adopting this frame: {above}every route.'
    if first:
        return (f'Read first, on adopting this frame: {above}{name_routes(first)}. '
                'Acquire every other route when the task makes it material.')
    if orientation:
        return ('Read first, on adopting this frame: the orientation above, and no route. '
                'Acquire each route when the task makes it material.')
    return 'Read first, on adopting this frame: no route. Acquire each route when the task makes it material.'


def render(record: dict, members: dict, common: dict, within: dict) -> bytes:
    """The declaration page: title, preamble, orientation, then the twelve parts in order."""
    parts = record.get('parts') or {}
    routes = record['routes']
    lines = [f'# Frame: {record["id"]}', '']
    for text in merged(common, parts, 'preamble'):
        lines += [text, '']
    if record.get('orientation'):
        lines += ['Orientation:', '']
        for paragraph in record['orientation']:
            lines += [paragraph, '']
    result = record['result']
    targets = '; '.join(link(members[x['owner']], x['anchor']) for x in result['links'])
    for key, heading in PARTS:
        lines += [f'## {heading}', '']
        texts = merged(common, parts, key) if key in TEXT_PARTS else []
        if key == 'evaluation_family':
            lines += [record['task'], '', sentence(f'Result: {result["text"]}', targets), '']
            lines += body(texts) if texts else []
        elif key == 'subject_and_basis':
            inputs = record.get('inputs') or []
            if not inputs and not texts:
                lines += body([])
            else:
                lines += (body(inputs, bullets=True) if inputs else []) + (body(texts) if texts else [])
        elif key == 'material_manifold':
            lines += [record['scope'], '']
            lines += body(texts) if texts else []
            lines += route_lines(routes, members, within)
            first = [n for n, r in enumerate(routes, 1) if r['acquire'] == 'read_first']
            lines += [read_first_line(first, len(routes), orientation=bool(record.get('orientation'))), '']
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
            if bind_lines:
                lines += body(bind_lines, bullets=True) + (body(texts) if texts else [])
            else:
                lines += body(texts)
        elif key == 'envelope':
            size = record['size']
            lines += [f'Size in UTF-8 bytes, each line counted once: {size["routes_bytes"]} for the routes, '
                      f'{size["read_first_bytes"]} for the read-first routes, and '
                      f'{size["binds_outside_routes_bytes"]} for the bound sections that no route carries.', '']
            lines += body(texts) if texts else []
        elif key == 'qualification':
            lines += body([record['qualification']] if record.get('qualification') else [])
        else:
            lines += body(texts, bullets=key in BULLET_PARTS)
    while lines and lines[-1] == '':
        lines.pop()
    return ('\n'.join(lines) + '\n').encode('utf-8')


def line_bytes(members: dict, lines_by_owner: dict) -> int:
    """The bytes of a set of lines per owner, each line counted once."""
    return sum(len(members[owner].lines[i]) for owner, lines in lines_by_owner.items() for i in lines)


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
    return range(start, end), {'owner_sha256': member.sha256, 'section_sha256': digest(extent),
                               'bytes': len(extent)}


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


def check_common(inputs_path, common):
    """Refuse a malformed `common`: known parts, each a list of {key, text} with distinct keys."""
    if not isinstance(common, dict):
        raise Refusal(str(inputs_path), None, 'common must be an object of parts')
    for part, items in common.items():
        if part not in TEXT_PARTS:
            raise Refusal(str(inputs_path), None, f'common names an unknown part "{part}"')
        if (not isinstance(items, list)
                or not all(isinstance(i, dict) and isinstance(i.get('key'), str) and set(i) == {'key', 'text'}
                           and (i['text'] is None or isinstance(i['text'], str) and i['text'].strip())
                           for i in items)
                or len({i['key'] for i in items}) != len(items)):
            raise Refusal(str(inputs_path), None, f'common part "{part}" must list items with distinct keys and text')


def index_table(frames) -> bytes:
    """The frame index rows, in manifest order, from manifest frame entries."""
    lines = ['| Frame | Task | Read first (bytes) | Total (bytes) | Qualification |',
             '|---|---|---|---|---|']
    for f in frames:
        if not isinstance(f.get('qualification'), str) or not f['qualification'].strip():
            raise Refusal(README_RELATIVE.as_posix(), None,
                          f'frame "{f.get("id")}" has no qualification standing for the frame index')
        size = f['size']
        total = size['routes_bytes'] + size['binds_outside_routes_bytes']
        target = posixpath.relpath(f['path'], README_RELATIVE.parent.as_posix())
        cells = [f'[{f["id"]}]({target})', f['task'], str(size['read_first_bytes']), str(total),
                 f['qualification']]
        lines.append('| ' + ' | '.join(c.replace('|', '\\|') for c in cells) + ' |')
    return ('\n'.join(lines) + '\n').encode('utf-8')


def with_index(data: bytes, frames):
    """README bytes with the frame index written between its markers; None when it has neither marker."""
    lines = split_lines(data)
    starts = [i for i, line in enumerate(lines) if line.rstrip(b'\r\n') == INDEX_START]
    ends = [i for i, line in enumerate(lines) if line.rstrip(b'\r\n') == INDEX_END]
    if not starts and not ends:
        return None
    if len(starts) != 1 or len(ends) != 1 or ends[0] < starts[0]:
        raise Refusal(README_RELATIVE.as_posix(), (starts or ends)[0] + 1,
                      'the frame index needs one start marker line followed by one end marker line')
    return b''.join(lines[:starts[0] + 1]) + index_table(frames) + b''.join(lines[ends[0]:])


def build(root: Path, inputs_path: Path):
    """Return {path: bytes} for every declaration, the manifest and, when it carries the
    index markers, standards/README.md; or raise Refusal."""
    outputs = build_frames(root, inputs_path, {})
    readme = root / README_RELATIVE
    if not readme.is_file():
        return outputs
    current = readme.read_bytes()
    written = with_index(current, json.loads(outputs[inputs_path])['frames'])
    if written is None:
        return outputs
    if written != current:
        outputs = build_frames(root, inputs_path, {README_RELATIVE.as_posix(): written})
        if with_index(written, json.loads(outputs[inputs_path])['frames']) != written:
            raise Refusal(README_RELATIVE.as_posix(), None,
                          'the frame index changes the sizes it reports; a route or bind into it is refused')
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
    frame_ids = {f.get('id') for f in index.get('frames', [])}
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
        anchors_by_owner = {}
        for route in frame['routes']:
            if not (route.get('rows') or {}).get('mode'):
                anchors_by_owner.setdefault(Path(route['owner']).name, set()).add(route['anchor'])
        routes_out, spans, within = [], {}, {}
        route_lines, first_lines = {}, {}
        for n, route in enumerate(frame['routes'], 1):
            owner, anchor = route.get('owner'), route.get('anchor')
            if not owner or not anchor:
                raise malformed(inputs_path, fid, 'a route names an owner and an anchor')
            if route.get('acquire') not in ACQUIRE:
                raise malformed(inputs_path, fid, f'route "{anchor}" needs "acquire": one of {", ".join(ACQUIRE)}')
            m = member(owner)
            lines, fields = section_record(m, anchor)
            for _, other, other_anchor in spans.get(owner, []):
                if other_anchor == anchor:
                    raise Refusal(owner, lines.start + 1, f'frame "{fid}": route "{anchor}" is repeated')
                nested = (other.start <= lines.start and lines.stop <= other.stop
                          or lines.start <= other.start and other.stop <= lines.stop)
                if lines.start < other.stop and other.start < lines.stop and not nested:
                    raise Refusal(owner, lines.start + 1,
                                  f'frame "{fid}": route "{anchor}" overlaps route "{other_anchor}"')
            spans.setdefault(owner, []).append((n, lines, anchor))
            route_lines.setdefault(owner, set()).update(lines)
            if route['acquire'] == 'read_first':
                first_lines.setdefault(owner, set()).update(lines)
            entry = {'owner': owner, 'anchor': anchor, 'acquire': route['acquire']}
            mode = (route.get('rows') or {}).get('mode')
            if mode == 'frame-anchors':
                rows, total = select_rows(m, lines.start, lines.stop, owner, anchors_by_owner)
                entry['rows'] = {'mode': mode, 'rows': rows, 'total': total}
            elif mode:
                raise malformed(inputs_path, fid, f'unknown rows mode "{mode}"')
            entry.update(fields)
            routes_out.append(entry)
        for owner_spans in spans.values():
            for n, lines, _ in owner_spans:
                enclosing = [(o.stop - o.start, other_n) for other_n, o, _ in owner_spans
                             if other_n != n and o.start <= lines.start and lines.stop <= o.stop]
                if enclosing:
                    within[n] = min(enclosing)[1]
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
        carried = {(r['owner'], r['anchor']) for r in routes_out}
        carried |= {(b['owner'], b['anchor']) for b in binds_out or [] if b.get('owner')}
        result_links = []
        for x in result['links']:
            if not isinstance(x, dict) or (x.get('owner'), x.get('anchor')) not in carried:
                raise malformed(inputs_path, fid, f'result link {x!r} is not a route or bind of this frame')
            _, fields = section_record(member(x['owner']), x['anchor'])
            del fields['bytes']
            result_links.append({'owner': x['owner'], 'anchor': x['anchor'], **fields})
        orientation, orientation_links = frame.get('orientation'), None
        if orientation is not None:
            if (not isinstance(orientation, list) or not orientation
                    or not all(isinstance(p, str) and p.strip() and '\n\n' not in p for p in orientation)):
                raise malformed(inputs_path, fid, 'orientation must be a non-empty list of paragraphs')
            orientation_links = []
            for owner, anchor in orientation_targets(inputs_path, fid, orientation):
                try:
                    _, fields = section_record(member(owner), anchor)
                except Refusal as refusal:
                    raise Refusal(refusal.member, refusal.line, f'frame "{fid}": orientation: {refusal.reason}')
                del fields['bytes']
                orientation_links.append({'owner': owner, 'anchor': anchor, **fields})
        inputs, parts = frame.get('inputs'), frame.get('parts')
        if inputs is not None and (not isinstance(inputs, list) or not inputs
                                   or not all(isinstance(x, str) and x.strip() for x in inputs)):
            raise malformed(inputs_path, fid, 'inputs must be a non-empty list of texts')
        if parts is not None and (
                not isinstance(parts, dict) or not all(
                    k in TEXT_PARTS and isinstance(v, dict) and v and all(
                        isinstance(t, str) and t.strip() or t is None for t in v.values())
                    for k, v in parts.items())):
            raise malformed(inputs_path, fid, 'parts must map known parts to items of text or null')
        texts = list(inputs or [])
        for part in TEXT_PARTS[1:]:
            texts += merged(common, parts or {}, part)
        targets, _ = link_targets(inputs_path, fid, texts, 'part', frame_ids)
        preamble, _ = link_targets(inputs_path, fid, merged(common, parts or {}, 'preamble'), 'preamble')
        carried_lines = {}
        for owner, lines in list(route_lines.items()) + list(bind_lines.items()):
            carried_lines.setdefault(owner, set()).update(lines)
        part_links = []
        for owner, anchor in targets:
            try:
                lines, fields = section_record(member(owner), anchor)
            except Refusal as refusal:
                raise Refusal(refusal.member, refusal.line, f'frame "{fid}": part: {refusal.reason}')
            if owner != README_RELATIVE.as_posix() and not set(lines) <= carried_lines.get(owner, set()):
                raise malformed(inputs_path, fid,
                                f'part link {owner}#{anchor} names a section no route or bind of this frame carries')
            del fields['bytes']
            part_links.append({'owner': owner, 'anchor': anchor, **fields})
        for owner, anchor in preamble:
            if (owner, anchor) in targets:
                continue
            try:
                _, fields = section_record(member(owner), anchor)
            except Refusal as refusal:
                raise Refusal(refusal.member, refusal.line, f'frame "{fid}": preamble: {refusal.reason}')
            del fields['bytes']
            part_links.append({'owner': owner, 'anchor': anchor, **fields})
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
        data = render(record, members, common, within)
        outputs[root / record['path']] = data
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
        entry['size'] = record['size']
        entry['result'] = record['result']
        if binds_out is not None:
            entry['binds'] = binds_out
        entry['routes'] = routes_out
        frames_out.append(entry)
    manifest = {
        'kind': index.get('kind'),
        'limits': index.get('limits', []),
    }
    if 'common' in index:
        manifest['common'] = common
    manifest['frames'] = frames_out
    outputs[inputs_path] = (json.dumps(manifest, indent=2, ensure_ascii=False) + '\n').encode('utf-8')
    return outputs


def linked_sections(frame: dict):
    """{label: section_sha256} for every section a manifest frame links."""
    out = {}
    for r in frame.get('routes', []):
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
    """For each frame that would change, say whether a linked section changed or only a member digest."""
    try:
        before = json.loads(inputs_path.read_bytes().decode('utf-8'))
        after = json.loads(outputs[inputs_path].decode('utf-8'))
    except (OSError, ValueError, KeyError):
        return
    old = {f.get('id'): f for f in before.get('frames', [])}
    for frame in after.get('frames', []):
        prior = old.get(frame['id'])
        if not prior or frame.get('sha256') == prior.get('sha256') and frame == prior:
            continue
        old_sections = linked_sections(prior)
        changed = [label for label, value in linked_sections(frame).items() if old_sections.get(label) != value]
        if changed:
            for c in changed:
                print(f'section-drift: {frame["id"]} {c}')
        else:
            print(f'owner-drift-only: {frame["id"]}')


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
