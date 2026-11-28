#!/usr/bin/env python3
"""Generate reference-frame declarations from FRAME_INPUTS.json; confers no acceptance.

Reads the frame declarations in standards/frames/FRAME_INPUTS.json and writes
standards/frames/<id>.md for each. A declaration page holds, in order: the
task; the purpose; for a frame that carries one, its hand-written
orientation; the binds; the ordered routes; the read-first routes; the
measured size; the result. Every route, bind and result is a link to an
owning section of a member under standards/. No section is copied into a
page, and no digest appears in a page's prose: digests and sizes live in the
manifest. The generator records, back into FRAME_INPUTS.json, for each
route, bind, result link and orientation link the SHA-256 of the whole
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
extents. A frame records three totals: `routes_bytes`, the sum over its
routes (routes never overlap: an overlap is refused); `read_first_bytes`,
the sum over the routes marked `read_first`; and
`binds_outside_routes_bytes`, the bytes of the lines that some bind's
extent covers and no route's extent covers, each line counted once. A route
or bind is acquired whole by following its link, so a route that names
family-table rows counts its whole section.

Routes. Each route names `owner`, `anchor` and `acquire`, which is
`read_first` (read on adopting the frame) or `when_material` (acquired once
the task makes it material). A route may carry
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
owns no determination.

Result. Each frame carries `"result"`: `text` and `links`, each link an
`owner` and `anchor` that is a route or a bind of the same frame, so the
result adds no target the frame does not already carry.

Orientation. A frame may carry `"orientation"`: a list of hand-written
Markdown paragraphs placed above the binds and routes. Every relative link
in it must name a member under standards/ and an anchor; each is recorded
under `orientation_links` with its digests, so a changed owner is detected
like any other.

Routes with rows. A rows route whose family table has no row that cites a
section of the frame renders as a plain route to its section; the manifest
still records its `rows` (an empty list) and the table's row total.

Frame index. Each frame may carry `"qualification"`, its qualification
standing as a short text. When standards/README.md holds the two marker
lines INDEX_START and INDEX_END, the generator writes between them the
frame index: one row per frame in manifest order, with the frame's link,
its task, its read-first bytes, its total bytes (the routes and the bound
sections that no route carries) and its qualification standing. Every
frame then needs a qualification. The rewritten README is the member that
orientation links to it are recorded against, so regeneration stays
byte-identical; README is then one of the generated files.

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
FIT_OWNER = ('standards/ACTIVATION.md', '2-context-construction-under-an-envelope')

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


def link_text(member: Member, anchor: str) -> str:
    title = member.title(anchor)
    numbered = re.match(r'^(\d+[A-Z]?)\. (.+)$', title)
    name = Path(member.name).stem
    if numbered:
        return f'{name} §{numbered[1]} {numbered[2]}'
    return f'{name}, {title}'


def link(member: Member, anchor: str) -> str:
    return f'[{link_text(member, anchor)}]({link_path(member.name)}#{anchor})'


def name_rows(rows, total) -> str:
    of = f'{total} rows of its family table'
    if not rows:
        return f'none of the {of}'
    names = [str(r) for r in rows]
    if len(names) == 1:
        return f'row {names[0]} of the {of}'
    return f'rows {", ".join(names[:-1])} and {names[-1]} of the {of}'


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


def render(record: dict, members: dict) -> bytes:
    routes = record['routes']
    lines = [f'# Reference frame {record["id"]}', '',
             f'Task: {record["task"]}', '',
             f'Purpose: {record["scope"]}', '']
    if record.get('orientation'):
        lines += ['Orientation:', '']
        for paragraph in record['orientation']:
            lines += [paragraph, '']
    if record.get('binds'):
        lines += ['Binds:', '']
        for b in record['binds']:
            if not b.get('owner'):
                lines.append(f'- {b["text"]}')
                continue
            m = members[b['owner']]
            target = link(m, b['anchor'])
            if b.get('span_until'):
                target += f' through {link(m, b["span_until"])}'
            lines.append('- ' + sentence(b['text'], f'{target}; {b["bytes"]} bytes'))
        lines.append('')
    lines += ['Routes, in order; each route is a link to its owning section, and the owning section decides:', '']
    for n, r in enumerate(routes, 1):
        line = f'{n}. {link(members[r["owner"]], r["anchor"])}: {r["bytes"]} bytes'
        if r.get('rows', {}).get('rows'):
            line += f'; {name_rows(r["rows"]["rows"], r["rows"]["total"])}'
        lines.append(line + '.')
    lines.append('')
    first = [n for n, r in enumerate(routes, 1) if r['acquire'] == 'read_first']
    above = 'the orientation above and ' if record.get('orientation') else ''
    if len(first) == len(routes):
        lines.append(f'Read first, on adopting this frame: {above}every route.')
    elif first:
        lines.append(f'Read first, on adopting this frame: {above}{name_routes(first)}. '
                     'Acquire every other route when the task makes it material.')
    elif above:
        lines.append('Read first, on adopting this frame: the orientation above, and no route. '
                     'Acquire each route when the task makes it material.')
    else:
        lines.append('Read first, on adopting this frame: no route. '
                     'Acquire each route when the task makes it material.')
    size = record['size']
    fit = members[FIT_OWNER[0]]
    lines += ['',
              f'Size, in UTF-8 bytes of the owning sections: {size["routes_bytes"]} for the routes, '
              f'{size["read_first_bytes"]} for the read-first routes, and '
              f'{size["binds_outside_routes_bytes"]} for the bound sections that no route carries. '
              'The stated size is an aid to selecting frames: whether an activation fits its actor is '
              f'decided under {link(fit, FIT_OWNER[1])} on the whole acquired context, which includes '
              'the activation packet, the actual subject, any host-supplied context and the bound '
              'sections outside the routes.',
              '']
    result = record['result']
    targets = '; '.join(link(members[x['owner']], x['anchor']) for x in result['links'])
    lines += [sentence(f'Result: {result["text"]}', targets), '']
    return '\n'.join(lines).encode('utf-8')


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


def orientation_targets(inputs_path, fid, paragraphs):
    """The (owner, anchor) of each relative link in the orientation, in order, without repeats."""
    targets = []
    for paragraph in paragraphs:
        for destination in LINK_DESTINATION.findall(paragraph):
            if SCHEME.match(destination) or destination.startswith('/'):
                raise malformed(inputs_path, fid, f'orientation link "{destination}" is not relative')
            path, _, anchor = destination.partition('#')
            if not path or not anchor:
                raise malformed(inputs_path, fid, f'orientation link "{destination}" needs a member and an anchor')
            owner = posixpath.normpath(posixpath.join(FRAMES_RELATIVE.as_posix(), path))
            if (owner, anchor) not in targets:
                targets.append((owner, anchor))
    return targets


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

    member(FIT_OWNER[0]).section(FIT_OWNER[1])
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
        routes_out, spans = [], {}
        route_lines, read_first_bytes, routes_bytes = {}, 0, 0
        for route in frame['routes']:
            owner, anchor = route.get('owner'), route.get('anchor')
            if not owner or not anchor:
                raise malformed(inputs_path, fid, 'a route names an owner and an anchor')
            if route.get('acquire') not in ACQUIRE:
                raise malformed(inputs_path, fid, f'route "{anchor}" needs "acquire": one of {", ".join(ACQUIRE)}')
            m = member(owner)
            lines, fields = section_record(m, anchor)
            for other, other_anchor in spans.get(owner, []):
                if lines.start < other.stop and other.start < lines.stop:
                    raise Refusal(owner, lines.start + 1,
                                  f'frame "{fid}": route "{anchor}" overlaps route "{other_anchor}"')
            spans.setdefault(owner, []).append((lines, anchor))
            route_lines.setdefault(owner, set()).update(lines)
            entry = {'owner': owner, 'anchor': anchor, 'acquire': route['acquire']}
            mode = (route.get('rows') or {}).get('mode')
            if mode == 'frame-anchors':
                rows, total = select_rows(m, lines.start, lines.stop, owner, anchors_by_owner)
                entry['rows'] = {'mode': mode, 'rows': rows, 'total': total}
            elif mode:
                raise malformed(inputs_path, fid, f'unknown rows mode "{mode}"')
            entry.update(fields)
            routes_out.append(entry)
            routes_bytes += fields['bytes']
            if route['acquire'] == 'read_first':
                read_first_bytes += fields['bytes']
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
        if binds_out is not None:
            record['binds'] = binds_out
        if orientation is not None:
            record['orientation'] = orientation
        data = render(record, members)
        outputs[root / record['path']] = data
        entry = {'id': fid, 'path': record['path'], 'bytes': len(data), 'sha256': digest(data),
                 'task': record['task'], 'scope': record['scope']}
        if qualification is not None:
            entry['qualification'] = qualification
        if orientation is not None:
            entry['orientation'] = orientation
            entry['orientation_links'] = orientation_links
        entry['size'] = record['size']
        entry['result'] = record['result']
        if binds_out is not None:
            entry['binds'] = binds_out
        entry['routes'] = routes_out
        frames_out.append(entry)
    manifest = {
        'kind': index.get('kind'),
        'limits': index.get('limits', []),
        'frames': frames_out,
    }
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
