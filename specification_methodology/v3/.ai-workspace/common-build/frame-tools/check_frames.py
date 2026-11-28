#!/usr/bin/env python3
"""Check the reference-frame declarations against their owners; writes nothing.

Reads standards/frames/FRAME_INPUTS.json and the pages under standards/frames/
and reports every failure as `fail: <where>: <reason>`. It fails when:

- a route, bind, result link, orientation link or part link does not
  resolve to an existing member under standards/ and one heading anchor in
  it (a bind's `span_until` included);
- a recorded member digest, section digest, section size, named family-table
  rows or frame size total differs from what the owner gives now; the totals
  count each line once, so a route nested in another route counts once;
- a page lacks any of the twelve parts of REFERENCE_FRAME §13, Minimal frame
  declaration, as `##` headings in that order, or one of the parts
  Authorities, Evidence, Capability Envelope, Boundary And Exclusions and
  Invalidation And Recharting, which carry the authority, evidence and stop
  conditions, has no link to an owning section;
- a frame's read-first set exceeds the read-first limit that the manifest's
  limits record;
- a page's bytes or digest differ from the manifest, a page is missing, or a
  page under frames/ has no manifest entry;
- a relative link in a page does not resolve to a file, or its fragment names
  no heading of that file;
- standards/README.md lacks the frame index markers, or the index between
  them differs from the rows the manifest gives (a frame, its task, its
  sizes or its qualification standing);
- a page contains a copied section: a heading line of a member, a fenced
  block, a `Source:` excerpt line, or a line of at least COPY_MIN characters
  that equals a line of a member;
- regenerating from the manifest would change any file.

Sections, anchors and digests follow the section rule of generate_frames.py,
which this check imports, so both read one slug rule.

Usage:
  check_frames.py [--root DIR] [--inputs PATH]   exit 0 when every check passes, 1 otherwise
"""
import argparse
import importlib.util
import json
from pathlib import Path
import posixpath
import re
import sys

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('generate_frames', HERE / 'generate_frames.py')
gf = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gf)

COPY_MIN = 50
LINKED_PARTS = ('Authorities', 'Evidence', 'Capability Envelope', 'Boundary And Exclusions',
                'Invalidation And Recharting')
MEMBER_LINK = re.compile(r'\]\((\.\./)?[^)\s#]+\.md#[^)\s]+\)')
PAGE_LINK = re.compile(r'\]\(([^)\s]+)\)')
SOURCE_LINE = re.compile(r'^Source: \S+#\S+ sha256=[0-9a-f]{64}')


def owner_lines(root: Path):
    """{stripped line: 'member:line'} and {heading line} over every Markdown member outside frames/."""
    lines, headings = {}, set()
    standards = root / 'standards'
    frames = (standards / 'frames').resolve()
    for path in sorted(standards.rglob('*.md')):
        if frames in path.resolve().parents:
            continue
        name = path.relative_to(root).as_posix()
        try:
            member = gf.Member(name, path.read_bytes())
        except gf.Refusal:
            continue
        heading_lines = {h[0] for h in member.headings}
        for i, raw in enumerate(member.lines):
            text = gf.bare(raw).strip()
            if i in heading_lines:
                headings.add(text)
            if len(text) >= COPY_MIN:
                lines.setdefault(text, f'{name}:{i + 1}')
    return lines, headings


def part_failures(page_name: str, data: bytes):
    """Failures for a page that lacks a part, holds the parts out of order, or has no owner
    link in a part that carries authority, evidence or stop conditions."""
    want = [heading for _, heading in gf.PARTS]
    found, bodies, current = [], {}, None
    for raw in data.decode('utf-8').splitlines():
        if raw.startswith('## '):
            current = raw[3:].strip()
            found.append(current)
            bodies[current] = []
        elif current is not None:
            bodies[current].append(raw)
    out = [f'{page_name}: the declaration lacks the part "{h}"' for h in want if h not in found]
    present = [h for h in found if h in want]
    if not out and present != want:
        out.append(f'{page_name}: the parts are not in the order of the minimal frame declaration')
    out += [f'{page_name}: the part "{h}" is not a part of the minimal frame declaration'
            for h in found if h not in want]
    for h in LINKED_PARTS:
        if h in bodies and not MEMBER_LINK.search('\n'.join(bodies[h])):
            out.append(f'{page_name}: the part "{h}" has no link to an owning section')
    return out


def copied(page_name: str, data: bytes, lines: dict, headings: set):
    """Failures for every sign of a copied section in one page."""
    out = []
    for n, raw in enumerate(data.decode('utf-8').splitlines(), 1):
        text = raw.strip()
        where = f'{page_name}:{n}'
        if SOURCE_LINE.match(text):
            out.append(f'{where}: an excerpt `Source:` line')
        if re.match(r'^ {0,3}(`{3,}|~{3,})', raw):
            out.append(f'{where}: a fenced block')
        if text in headings and n > 1:
            out.append(f'{where}: a member heading line: {text[:60]}')
        if text in lines:
            out.append(f'{where}: a line copied from {lines[text]}')
    return out


class Checker:
    def __init__(self, root: Path):
        self.root = root
        self.members = {}
        self.failures = []

    def fail(self, where, reason):
        self.failures.append(f'fail: {where}: {reason}')

    def member(self, owner):
        if owner not in self.members:
            self.members[owner] = gf.load_member(self.root, owner)
        return self.members[owner]

    def section(self, where, owner, anchor, span_until=None):
        """(line indices, owner sha256, section sha256, bytes) or None after recording a failure."""
        try:
            m = self.member(owner)
            lines, fields = gf.section_record(m, anchor, span_until)
        except gf.Refusal as refusal:
            self.fail(where, f'{owner}#{anchor} does not resolve: {refusal}')
            return None
        return lines, fields

    def compare(self, where, recorded: dict, fields: dict, source='the owner'):
        for key, value in fields.items():
            if recorded.get(key) != value:
                self.fail(where, f'recorded {key} {recorded.get(key)!r} differs from {source}: {value!r}')

    def frame(self, entry: dict):
        fid = entry.get('id', '?')
        route_lines, first_lines, bind_lines = {}, {}, {}
        anchors_by_owner = {}
        for r in entry.get('routes', []):
            if 'rows' not in r:
                anchors_by_owner.setdefault(Path(r['owner']).name, set()).add(r['anchor'])
        for n, r in enumerate(entry.get('routes', []), 1):
            where = f'{fid} route {n}'
            got = self.section(where, r.get('owner', ''), r.get('anchor', ''))
            if got is None:
                continue
            lines, fields = got
            self.compare(where, r, fields)
            route_lines.setdefault(r['owner'], set()).update(lines)
            if r.get('acquire') == 'read_first':
                first_lines.setdefault(r['owner'], set()).update(lines)
            elif r.get('acquire') != 'when_material':
                self.fail(where, f'acquire {r.get("acquire")!r} is neither read_first nor when_material')
            if 'rows' in r:
                try:
                    rows, total = gf.select_rows(self.members[r['owner']], lines.start, lines.stop,
                                                 r['owner'], anchors_by_owner)
                except gf.Refusal as refusal:
                    self.fail(where, str(refusal))
                    continue
                self.compare(where, r['rows'], {'rows': rows, 'total': total})
        for n, b in enumerate(entry.get('binds') or [], 1):
            if not b.get('owner'):
                continue
            where = f'{fid} bind {n}'
            got = self.section(where, b['owner'], b.get('anchor', ''), b.get('span_until'))
            if got is None:
                continue
            lines, fields = got
            self.compare(where, b, fields)
            bind_lines.setdefault(b['owner'], set()).update(lines)
        outside = 0
        for owner, lines in bind_lines.items():
            m = self.members[owner]
            outside += sum(len(m.lines[i]) for i in lines - route_lines.get(owner, set()))
        totals = {'routes_bytes': gf.line_bytes(self.members, route_lines),
                  'read_first_bytes': gf.line_bytes(self.members, first_lines),
                  'binds_outside_routes_bytes': outside}
        self.compare(f'{fid} size', entry.get('size') or {}, totals)
        for kind, links in (('result', (entry.get('result') or {}).get('links', [])),
                            ('orientation', entry.get('orientation_links') or []),
                            ('part', entry.get('part_links') or [])):
            for n, x in enumerate(links, 1):
                where = f'{fid} {kind} link {n}'
                got = self.section(where, x.get('owner', ''), x.get('anchor', ''))
                if got is not None:
                    fields = dict(got[1])
                    del fields['bytes']
                    self.compare(where, x, fields)

    def page_links(self, page: Path, data: bytes):
        count = 0
        name = page.relative_to(self.root).as_posix()
        for n, raw in enumerate(data.decode('utf-8').splitlines(), 1):
            for destination in PAGE_LINK.findall(re.sub(r'`[^`]*`', '', raw)):
                if gf.SCHEME.match(destination) or destination.startswith('/'):
                    continue
                count += 1
                path, _, fragment = destination.partition('#')
                target = posixpath.normpath(posixpath.join(posixpath.dirname(name), path)) if path else name
                where = f'{name}:{n}'
                if not (self.root / target).is_file():
                    self.fail(where, f'link {destination} names no file')
                    continue
                if fragment and target.endswith('.md'):
                    try:
                        anchors = {h[3] for h in gf.Member(target, (self.root / target).read_bytes()).headings}
                    except gf.Refusal as refusal:
                        self.fail(where, f'link {destination}: {refusal}')
                        continue
                    if fragment not in anchors:
                        self.fail(where, f'link {destination} names no heading of {target}')
        return count


def index_failures(root: Path, frames):
    """Failures of the frame index in standards/README.md against the manifest's frames."""
    readme = root / gf.README_RELATIVE
    if not readme.is_file():
        return []
    data = readme.read_bytes()
    try:
        expected = gf.with_index(data, frames)
    except (gf.Refusal, KeyError, TypeError) as exc:
        return [f'fail: frame index: {exc}']
    if expected is None:
        return [f'fail: {gf.README_RELATIVE.as_posix()}: the frame index markers are missing']
    if expected != data:
        return [f'fail: {gf.README_RELATIVE.as_posix()}: the frame index differs from the manifest']
    return []


def check(root: Path, inputs_path: Path):
    """(failures, declarations checked, page links resolved)."""
    checker = Checker(root)
    try:
        manifest = json.loads(inputs_path.read_bytes().decode('utf-8'))
    except (OSError, ValueError) as exc:
        return [f'fail: {inputs_path}: manifest unreadable: {exc}'], 0, 0
    entries = manifest.get('frames', [])
    declared = set()
    lines, headings = owner_lines(root)
    links = 0
    try:
        limit = gf.read_first_limit(manifest.get('limits', []))
    except gf.Refusal as refusal:
        checker.fail('limits', str(refusal))
        limit = None
    for entry in entries:
        checker.frame(entry)
        read_first = (entry.get('size') or {}).get('read_first_bytes')
        if limit is not None and isinstance(read_first, int) and read_first > limit:
            checker.fail(entry.get('id', '?'), f'read-first set of {read_first} bytes exceeds the limit of {limit}')
        page = root / entry.get('path', '')
        declared.add(page.resolve())
        if not page.is_file():
            checker.fail(entry.get('id', '?'), f'page {entry.get("path")} is missing')
            continue
        data = page.read_bytes()
        checker.compare(f'{entry.get("id")} page', entry, {'bytes': len(data), 'sha256': gf.digest(data)}, 'the page')
        checker.failures += [f'fail: {x}' for x in copied(entry['path'], data, lines, headings)]
        checker.failures += [f'fail: {x}' for x in part_failures(entry['path'], data)]
        links += checker.page_links(page, data)
    for page in sorted((root / gf.FRAMES_RELATIVE).glob('*.md')):
        if page.resolve() not in declared:
            checker.fail(page.relative_to(root).as_posix(), 'page has no manifest entry')
    checker.failures += index_failures(root, entries)
    try:
        outputs = gf.build(root, inputs_path)
    except gf.Refusal as refusal:
        checker.fail('regeneration', str(refusal))
    else:
        for path, data in outputs.items():
            if not path.is_file() or gf.sha(path) != gf.digest(data):
                checker.fail('regeneration', f'{path.relative_to(root)} would change')
    return checker.failures, len(entries), links


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--root', type=Path, default=gf.TENANT_ROOT)
    ap.add_argument('--inputs', type=Path)
    args = ap.parse_args(argv)
    root = args.root.resolve()
    inputs_path = (args.inputs or root / gf.INPUTS_RELATIVE).resolve()
    failures, frames, links = check(root, inputs_path)
    for failure in failures:
        print(failure)
    if failures:
        print(f'{len(failures)} failures over {frames} declarations')
        return 1
    print(f'ok: {frames} declarations; every route, bind, result, orientation and part link resolves and '
          f'matches its owner; every declaration has the twelve parts in order, with owner links where '
          f'required; every read-first set is within the limit; {links} page links resolve; no copied '
          f'section; the frame index matches the manifest; regeneration is byte-identical')
    return 0


if __name__ == '__main__':
    sys.exit(main())
