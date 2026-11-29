#!/usr/bin/env python3
"""Check the reference-frame declarations against their owners; writes nothing.

Reads standards/frames/FRAME_INPUTS.json and the pages under standards/frames/
and reports every failure as `fail: <where>: <reason>`. It fails when:

- a route, common route, bind, result link, orientation link, part link or
  common-part link does not resolve to an existing member under standards/
  and one heading anchor in it (a bind's `span_until` included);
- a recorded member digest, section digest, section size, named family-table
  rows or frame size total differs from what the owner gives now; a frame's
  totals and named rows are taken over its route set, its own routes and the
  common routes, and count each line once, so a route nested in another
  route counts once;
- an own route repeats a common route;
- a frame's recorded bytes to adopt alone differ from the common parts, its
  page and its read-first lines, or an adoption pair's recorded bytes
  differ from its two pages and their read-first lines, each line once;
- a page lacks any of the twelve parts of REFERENCE_FRAME §13, Minimal frame
  declaration, as `##` headings in that order, or one of the parts
  Authorities, Evidence, Capability Envelope, Boundary And Exclusions and
  Invalidation And Recharting, which carry the authority, evidence and stop
  conditions, has no link to an owning section;
- an orientation link or a part link to a member other than the README, or
  a link of a common line that applies to the frame, names a section that
  no route or bind of the frame carries;
- a frame's read-first set exceeds the read-first limit that the manifest's
  limits record, or a page has more words than the word limit they record
  (the larger limit for a page with an orientation);
- a page's bytes or digest differ from the manifest, a page is missing, or a
  page under frames/ has no manifest entry;
- a relative link in a page does not resolve to a file, or its fragment names
  no heading of that file;
- standards/README.md lacks the frame index markers, or the index between
  them differs from the rows the manifest gives (a frame, its task, its
  sizes or its qualification standing) and its adoption-pair sentences;
- standards/README.md lacks the common-part markers, the common parts
  between them differ from the manifest's `common` block and common routes,
  or the recorded size of the common parts differs from the README;
- a bind binds the section that a common Invariants line names first (its
  owner and anchor) without naming that line in `common`, or names a line
  whose first section it does not bind: an Invariants line applies to a
  frame by the sections its binds name, and the tag must agree;
- a page repeats a common line instead of pointing to it, lacks the pointer
  of a part whose common lines apply to it, points where none apply, or
  says "adopting Product";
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
PRODUCT_ADOPTION = 'adopting Product'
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


def part_bodies(data: bytes):
    """{part heading: [body lines]} of one page."""
    bodies, current = {}, None
    for raw in data.decode('utf-8').splitlines():
        if raw.startswith('## '):
            current = raw[3:].strip()
            bodies[current] = []
        elif current is not None:
            bodies[current].append(raw)
    return bodies


def bound_invariants(entry: dict, common: dict, inputs_path: Path) -> set:
    """The keys of the common Invariants lines that apply to a frame by its binds: a line applies
    where a bind names, by owner and anchor, the first member section the line links. The bind's
    `common` tag is not consulted."""
    binds = {(b.get('owner'), b.get('anchor')) for b in entry.get('binds') or [] if b.get('owner')}
    out = set()
    for item in common.get('invariants') or []:
        try:
            pairs = gf.readme_targets(inputs_path, item['text'])
        except gf.Refusal:
            continue
        if pairs and pairs[0] in binds:
            out.add(item['key'])
    return out


def common_page_failures(entry: dict, data: bytes, common: dict, bound=None):
    """Failures for a page that repeats a common line, lacks a pointer where common lines apply,
    points where none apply, or uses the Product-adoption sense of "adopt". `bound` is the set of
    common Invariants lines that apply by the frame's binds; without it the binds' tags decide."""
    name = entry.get('path', '?')
    out = []
    text = data.decode('utf-8')
    lines = [gf.plain(raw) for raw in text.splitlines()]
    for part, items in common.items():
        for item in items:
            plain = gf.plain(item['text'])
            for n, line in enumerate(lines, 1):
                if plain in line:
                    out.append(f'{name}:{n}: repeats the common {part} line "{item["key"]}" instead of pointing to it')
    bodies = part_bodies(data)
    for key, heading in gf.PARTS:
        has = gf.pointer(key) in bodies.get(heading, [])
        applies = gf.common_applies(entry, common, key)
        if key == 'invariants' and bound is not None:
            applies = applies or bool(bound)
        if applies and not has:
            out.append(f'{name}: the part "{heading}" lacks its pointer to the common lines')
        if has and not applies:
            out.append(f'{name}: the part "{heading}" points to common lines that do not apply to it')
    for n, raw in enumerate(text.splitlines(), 1):
        if PRODUCT_ADOPTION in raw:
            out.append(f'{name}:{n}: "{PRODUCT_ADOPTION}" uses the Product-adoption sense of PRODUCT_DEFINITION §7')
    return out


def common_failures(root: Path, inputs_path: Path, manifest: dict, checker):
    """Failures of the README common parts against the manifest, and {(part, key): [(owner, anchor,
    lines)]}, the member sections each common line links."""
    common = manifest.get('common') or {}
    out, targets = [], {}
    try:
        gf.check_common(inputs_path, common)
    except gf.Refusal as refusal:
        return [f'fail: common: {refusal.reason}'], targets
    readme = root / gf.README_RELATIVE
    where = gf.README_RELATIVE.as_posix()
    for x in manifest.get('preamble_links') or []:
        got = checker.section('preamble link', x.get('owner', ''), x.get('anchor', ''))
        if got is not None:
            fields = dict(got[1])
            del fields['bytes']
            checker.compare(f'preamble link {x["owner"]}#{x["anchor"]}', x, fields)
    try:
        records, route_lines = gf.common_routes_view(root, inputs_path, manifest)
    except gf.Refusal as refusal:
        return out + [f'fail: common routes: {refusal}'], targets
    recorded_routes = manifest.get('common_routes') or []
    if len(recorded_routes) != len(records):
        out.append(f'fail: common routes: {len(recorded_routes)} recorded, {len(records)} resolved')
    for k, (x, fields) in enumerate(zip(recorded_routes, records), 1):
        checker.compare(f'common route {k}', x, {key: fields[key] for key in ('owner_sha256', 'section_sha256', 'bytes')})
    if not common:
        if records:
            out.append('fail: common routes: they need the common parts')
        return out, targets
    if not readme.is_file():
        return [f'fail: {where}: the common parts need the README'], targets
    data = readme.read_bytes()
    try:
        expected = gf.with_common(data, common, route_lines)
    except gf.Refusal as refusal:
        return [f'fail: {where}: {refusal.reason}'], targets
    if expected is None:
        out.append(f'fail: {where}: the common-part markers are missing')
    elif expected != data:
        out.append(f'fail: {where}: the common parts differ from the manifest')
    got = checker.section('common parts', where, gf.COMMON_ANCHOR)
    if got is not None and manifest.get('common_bytes') != got[1]['bytes']:
        out.append(f'fail: common parts: recorded common_bytes {manifest.get("common_bytes")!r} '
                   f'differs from the README: {got[1]["bytes"]!r}')
    recorded = {(x.get('owner'), x.get('anchor')): x for x in manifest.get('common_links') or []}
    linked = []
    for part, items in common.items():
        for item in items:
            try:
                pairs = gf.readme_targets(inputs_path, item['text'])
            except gf.Refusal as refusal:
                out.append(f'fail: common {part} "{item["key"]}": {refusal.reason}')
                continue
            targets[(part, item['key'])] = []
            for owner, anchor in pairs:
                got = checker.section(f'common {part} "{item["key"]}"', owner, anchor)
                if got is None:
                    continue
                targets[(part, item['key'])].append((owner, anchor, got[0]))
                if (owner, anchor) not in linked:
                    linked.append((owner, anchor))
                if (owner, anchor) not in recorded:
                    out.append(f'fail: common {part} "{item["key"]}": link {owner}#{anchor} is not recorded '
                               'under common_links')
                    continue
                fields = dict(got[1])
                del fields['bytes']
                checker.compare(f'common link {owner}#{anchor}', recorded[(owner, anchor)], fields)
    for key in recorded:
        if key not in linked:
            out.append(f'fail: common_links: {key[0]}#{key[1]} is linked by no common line')
    return out, targets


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

    def frame(self, entry: dict, common=None, targets=None, bound=None, common_routes=()):
        """Check one manifest frame over its route set: its own routes and the common routes."""
        fid = entry.get('id', '?')
        common, targets = common or {}, targets or {}
        route_lines, first_lines, bind_lines = {}, {}, {}
        anchors_by_owner = {}
        for r in gf.resolved_routes(entry, common_routes):
            if 'rows' not in r:
                anchors_by_owner.setdefault(Path(r['owner']).name, set()).add(r['anchor'])
        own = {(r.get('owner'), r.get('anchor')) for r in entry.get('routes', [])}
        for k, r in enumerate(common_routes, 1):
            if (r.get('owner'), r.get('anchor')) in own:
                self.fail(f'{fid} routes', f'an own route repeats common route {k}')
            got = self.section(f'{fid} common route {k}', r.get('owner', ''), r.get('anchor', ''))
            if got is not None:
                route_lines.setdefault(r['owner'], set()).update(got[0])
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
        carried_lines = {}
        for owner, lines in list(route_lines.items()) + list(bind_lines.items()):
            carried_lines.setdefault(owner, set()).update(lines)

        def carried(owner, lines):
            return owner == gf.README_RELATIVE.as_posix() or set(lines) <= carried_lines.get(owner, set())

        for kind, links in (('orientation', entry.get('orientation_links') or []),
                            ('part', entry.get('part_links') or [])):
            for x in links:
                got = self.section(f'{fid} {kind} link', x.get('owner', ''), x.get('anchor', ''))
                if got is not None and not carried(x['owner'], got[0]):
                    self.fail(f'{fid} {kind} link', f'{x["owner"]}#{x["anchor"]} names a section no route or '
                                                    'bind of this frame carries')
        named = {b.get('common') for b in entry.get('binds') or [] if b.get('common')}
        invariant_keys = {i['key'] for i in common.get('invariants') or []}
        for key in named - invariant_keys:
            self.fail(f'{fid} bind', f'names no common Invariants item "{key}"')
        bound = set(named) if bound is None else bound
        for key in sorted(bound - named):
            self.fail(f'{fid} bind', f'binds the section the common Invariants line "{key}" names first '
                                     'but does not name that line')
        for key in sorted((named & invariant_keys) - bound):
            self.fail(f'{fid} bind', f'names the common Invariants line "{key}" but binds no section at '
                                     'the anchor that line names first')
        applying = named | bound
        for part, items in common.items():
            if not (gf.common_applies(entry, common, part) or (part == 'invariants' and applying)):
                continue
            for item in items:
                if part == 'invariants' and item['key'] not in applying:
                    continue
                for owner, anchor, lines in targets.get((part, item['key']), []):
                    if not carried(owner, lines):
                        self.fail(f'{fid} common {part} "{item["key"]}"',
                                  f'{owner}#{anchor} names a section no route or bind of this frame carries')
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
        return first_lines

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


def index_failures(root: Path, frames, pairs=()):
    """Failures of the frame index in standards/README.md against the manifest's frames and adoption pairs."""
    readme = root / gf.README_RELATIVE
    if not readme.is_file():
        return []
    data = readme.read_bytes()
    try:
        expected = gf.with_index(data, frames, pairs)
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
    try:
        word_limit = gf.word_limit(manifest.get('limits', []))
    except gf.Refusal as refusal:
        checker.fail('limits', str(refusal))
        word_limit = None
    common = manifest.get('common') or {}
    failures, targets = common_failures(root, inputs_path, manifest, checker)
    checker.failures += failures
    common_routes = manifest.get('common_routes') or []
    common_bytes = manifest.get('common_bytes') if common else 0
    first_by_frame, page_bytes = {}, {}
    for entry in entries:
        bound = bound_invariants(entry, common, inputs_path)
        first_lines = checker.frame(entry, common, targets, bound, common_routes)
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
        first_by_frame[entry.get('id')], page_bytes[entry.get('id')] = first_lines, len(data)
        alone = (common_bytes or 0) + len(data) + gf.line_bytes(checker.members, first_lines)
        checker.compare(f'{entry.get("id")} size', entry.get('size') or {}, {'adopt_alone_bytes': alone},
                        'the common parts, the page and its read-first lines')
        checker.failures += [f'fail: {x}' for x in copied(entry['path'], data, lines, headings)]
        checker.failures += [f'fail: {x}' for x in part_failures(entry['path'], data)]
        checker.failures += [f'fail: {x}' for x in common_page_failures(entry, data, common, bound)]
        if word_limit is not None:
            most = word_limit[1] if entry.get('orientation') else word_limit[0]
            if gf.words(data) > most:
                checker.fail(entry.get('id', '?'), f'page of {gf.words(data)} words exceeds the limit of {most}')
        links += checker.page_links(page, data)
    for page in sorted((root / gf.FRAMES_RELATIVE).glob('*.md')):
        if page.resolve() not in declared:
            checker.fail(page.relative_to(root).as_posix(), 'page has no manifest entry')
    pairs = manifest.get('adoption_pairs') or []
    alone = {e.get('id'): (e.get('size') or {}).get('adopt_alone_bytes') for e in entries}
    for n, pair in enumerate(pairs, 1):
        a, b = pair.get('first'), pair.get('second')
        if a not in first_by_frame or b not in first_by_frame:
            checker.fail(f'adoption pair {n}', f'names a frame without a checked page: {a}, {b}')
            continue
        checker.compare(f'adoption pair {n}', pair, {
            'first_alone': alone[a], 'second_alone': alone[b],
            'second_after_first': gf.added_bytes(b, a, first_by_frame, page_bytes, checker.members),
            'first_after_second': gf.added_bytes(a, b, first_by_frame, page_bytes, checker.members)},
            'the pages and their read-first lines')
    checker.failures += index_failures(root, entries, pairs)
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
    print(f'ok: {frames} declarations; every route, bind, result, orientation, part and common link resolves '
          f'and matches its owner, and every linked section is carried by a route or bind of its frame; every '
          f'declaration has the twelve parts in order, with owner links where required and a pointer wherever '
          f'common lines apply, an Invariants line applying where a bind names its first section, and '
          f'repeats no common line; every read-first set and page is within its '
          f'limit; {links} page links resolve; no copied section; the common parts and the frame index '
          f'match the manifest; regeneration is byte-identical')
    return 0


if __name__ == '__main__':
    sys.exit(main())
