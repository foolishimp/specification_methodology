#!/usr/bin/env python3
"""Derive the successor claim list of a cut against its immutable predecessor, mechanically, each
claim keyed by a stable name, and write the predecessor dispositions with the build's proposed
disposition of each claim.

STDO 3.3.1-rc.1: T-009's step7b/derive_dispositions.py (sha256 778e7113...23856, read by 3.3.0-rc.31's cut),
ported to a predecessor of either shape. Against 3.1.0-rc.3 it derives the claims it derived before, byte for
byte. Against 3.3.0-rc.31, whose frames are already declarations and whose cohort ships each companion in its own
archive: claims 4 and 8 (a frame's copied section text, its prior qualification and its task, each a claim of the
transition from copied frames to declarations) are not derived, since a predecessor frame that copies no section
makes none of them, and a byte-equal frame and frame manifest stand in the byte-equal claims; claim 5 is one claim
per companion Product with the archive the predecessor cohort shipped for it, and the dependency edges. The
predecessor's identity in the record is read from the selection (native_predecessor_cut,
native_predecessor_tag_object, native_predecessor_selector), no longer written in. claim_authority.py is the
table beside this file; proof.py and byte_claims.py are T-009's, read from --t9. --repository names the repository
whose commit the manager claim's wheel test reads (byte_claims.py's own checkout when not given).

usage: derive_dispositions.py --predecessor DIR --successor DIR --predecessor-cohort FILE
                              --predecessor-assets DIR --selection FILE [--retitles FILE]
                              [--proof-before FILE --proof-after FILE [--list-ids FILE ...]
                               [--conserved-out FILE]] [--t9 DIR] [--repository DIR]
                              (--list [--keys-out FILE] |
                               --native FILE --manager FILE --judgments FILE --out FILE)

A claim's key names what it is about, never where it stands: a changed section by its member and
its predecessor heading without a number (a heading RETITLES lists takes its new words; where two
headings of a member share a title, the key adds the enclosing headings, joined by " > "), a
changed or removed member by its path, a frame by its id, the predecessor cohort's parts by their
role and namespace, byte-equal members by their group, and the manager by its name. Judgments are
keyed by the same names, so a claim keeps its judgment however the claims above it change.

--manager names a JSON file with the manager source identity on each side ("predecessor",
"successor": commit and tree of specification_methodology/v2), the built "successor_assets" and
the "difference" of the two source trees.

DIR is an exported native subtree (specification_methodology/v3). The claims are, in order:

1. one per leaf section of a changed Markdown member whose lines a difference touches (a line diff
   of the member; a section runs from an ATX heading outside fenced code to the next heading);
2. one per changed non-Markdown member;
3. one per removed member (none is expected);
4. for each of the 13 predecessor frames, its copied section text and its prior qualification;
5. the predecessor cohort's Product archive, each companion Product it shipped, and its
   dependency edges;
6. the byte-equal members, as one conserved claim per top-level group, templates apart;
7. the manager;
8. for each of the 13 predecessor frames, its task in the predecessor frame manifest against the
   task of the same declaration in the successor manifest, with whether the successor keeps the
   predecessor sentence as its qualification_task.

A frame's copied sections count as carried where a route or bind of the successor names the same
section; both sides are compared by heading, without numbers.

Conserved by rule. With --proof-before and --proof-after, the records `proof.py record` writes of
the two trees, a changed section carries no claim where its only differences are of three forms:
a citation whose form changed while it resolves to the same section (proof.py masks each reference
as the member and heading it resolves to; here the heading is named by its title without a number,
so the two trees' heading lists need not pair), a heading that lost its number (or took the new
words RETITLES gives it), and an added id: a family-table row id or Pillar id that rows.py or
pillars.py added (undone on the successor side, as proof.py compare does, a Pillar id wherever it
stands), or a list item's id that lists.py added (each --list-ids FILE is a lists.py spec; on the
successor side `- PREFIX-k: ` reads `k. ` and `k. PREFIX-k: ` reads `k. ` again). The test: the section's masked words in
the predecessor equal the masked words of the successor sections its hunks touch, whitespace and
line breaks aside. An unresolved citation keeps its raw text, so it differs. Such a section is
listed apart, with both records' digests (--conserved-out); it needs no judgment.

--list prints the derived claims without judgments; --keys-out writes them, with each claim's
successor fingerprint (its successor sources without positions), as JSON; --claims-out writes the
claims whole. Otherwise every derived
claim needs a judgment in --judgments, keyed by claim key, and every judgment a derived claim: a
missing or extra judgment refuses. Each claim carries the authority claim_authority.py gives it: a
rule of the method, a recorded owner decision, a mechanical fact, or none found, for the owner; a
claim the table gives none refuses. Before it writes --out, byte_claims.py tests every sentence of the
statements that says bytes, lines, text, fields or files are the same against the two trees and the
manager's assets, and refuses where one fails or names its lines only in prose. No Product-owner
acceptance is recorded.
"""
import argparse
import difflib
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import sys

HEADING = re.compile(rb'^(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$')
FENCE = re.compile(rb'^[ ]{0,3}(`{3,}|~{3,})')
NUMBERED = re.compile(r'^(\d+(?:\.\d+)*[A-Z]?)[.)]?\s+(.*)$')
RETITLES = {}


def plain(rel, title):
    """A heading's title without its number, or the new words RETITLES gives it."""
    if title in RETITLES.get(rel, {}):
        return RETITLES[rel][title]
    m = NUMBERED.match(title)
    return m[2] if m else title


def slug(title):
    base = re.sub(r'[^\w\- ]', '', title.strip().lower()).replace(' ', '-')
    return base


def anchors(rel, data):
    """{anchor: plain heading slug} of one Markdown member, duplicate anchors suffixed as renderers do."""
    out, seen = {}, {}
    for _, _, title in headings(data.splitlines(keepends=True)):
        base = slug(title)
        n = seen.get(base, 0)
        seen[base] = n + 1
        out[base if n == 0 else f'{base}-{n}'] = slug(plain(rel, title))
    return out


def section_key(rel, heads, start, title):
    """The stable key of the leaf section that starts at line `start`."""
    if title == '(member head)':
        return f'{rel}, (member head)'
    name = plain(rel, title)
    if sum(1 for _, _, t in heads if plain(rel, t) == name) == 1:
        return f'{rel}, {name}'
    chain, level = [name], next(lv for i, lv, _ in heads if i == start)
    for i, lv, t in reversed([h for h in heads if h[0] < start]):
        if lv < level:
            chain.insert(0, plain(rel, t))
            level = lv
    return f'{rel}, ' + ' > '.join(chain)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def headings(lines):
    """[(index, level, title)] of ATX headings outside fenced code."""
    out, fence = [], None
    for i, line in enumerate(lines):
        m = FENCE.match(line)
        if m:
            mark = m[1][:1]
            if fence is None:
                fence = mark
            elif fence == mark:
                fence = None
            continue
        if fence is None:
            h = HEADING.match(line.rstrip(b'\n'))
            if h:
                out.append((i, len(h[1]), h[2].decode()))
    return out


def leaf(heads, n, index):
    """(start, end, title) of the leaf section holding line `index` (0-based), end exclusive."""
    start, title = 0, '(member head)'
    for i, _, t in heads:
        if i <= index:
            start, title = i, t
        else:
            break
    later = [i for i, _, _ in heads if i > start]
    return start, (later[0] if later else n), title


def source(rel, lines, whole, start, end):
    return {'path': rel, 'start_line': start + 1, 'end_line': end, 'sha256': sha(b''.join(lines[start:end])),
            'whole_file_sha256': sha(whole)}


def markdown_claims(rel, before, after):
    a, b = before.splitlines(keepends=True), after.splitlines(keepends=True)
    ha, hb = headings(a), headings(b)
    groups = {}
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == 'equal':
            continue
        anchor = i1 if i1 < i2 else max(i1 - 1, 0)
        key = leaf(ha, len(a), anchor)
        g = groups.setdefault(key, {'hunks': [], 'succ': set()})
        g['hunks'].append({'op': tag, 'predecessor_lines': [i1 + 1, i2], 'successor_lines': [j1 + 1, j2]})
        for j in range(j1, max(j2, j1 + 1)):
            if j < len(b):
                g['succ'].add(leaf(hb, len(b), j))
    claims = []
    for (start, end, title), g in sorted(groups.items()):
        inserted = [line for h in g['hunks'] for line in b[h['successor_lines'][0] - 1:h['successor_lines'][1]]]
        deleted = [line for h in g['hunks'] for line in a[h['predecessor_lines'][0] - 1:h['predecessor_lines'][1]]]
        headings_only = not deleted and all(not x.strip() or HEADING.match(x.rstrip(b'\n')) for x in inserted)
        claims.append({'key': section_key(rel, ha, start, title), 'title': f'{rel}: {title}', 'kind': 'changed section',
                       'predecessor_sources': [source(rel, a, before, start, end)],
                       'successor_sources': [source(rel, b, after, s, e) for s, e, _ in sorted(g['succ'])],
                       'hunks': g['hunks'], 'only_headings_inserted': headings_only})
    return claims


TOKEN = re.compile(r'⟦([^#⟧|?]+)#(\d+)\|')


def _authority_module():
    spec = importlib.util.spec_from_file_location('claim_authority', Path(__file__).resolve().parent / 'claim_authority.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


T9 = Path(__file__).resolve().parents[1] / 'T009_REFERENCE_BINDING_2026-12-01'


def _byte_claims_module():
    spec = importlib.util.spec_from_file_location('byte_claims', T9 / 'step7b' / 'byte_claims.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _proof_module():
    spec = importlib.util.spec_from_file_location('proof', T9 / 'proof.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Conservation:
    """The masked words of a section in each tree, its references named by member and heading title."""

    def __init__(self, before, after, list_prefixes=()):
        self.proof = _proof_module()
        alternatives = '|'.join(sorted(map(re.escape, list_prefixes))) or '(?!)'
        self.list_id = re.compile(r'^(\s*)- (?:' + alternatives + r')-(\d+): ')
        self.ordered_id = re.compile(r'^(\s*)(\d+)\. (?:' + alternatives + r')-\2: ')
        self.records = {'before': before, 'after': after}
        self.titles = {
            side: {rel: [RETITLES.get(rel, {}).get(raw, title) if side == 'before' else title
                         for _, raw, title in heads]
                   for rel, heads in record['headings'].items()}
            for side, record in self.records.items()}
        self.files = {}

    def lines(self, side, rel):
        if (side, rel) not in self.files:
            lines = [tuple(x) for x in self.records[side]['files'].get(rel) or []]
            if side == 'after':
                lines = self.proof.undo_pillar_ids(self.proof.undo_row_ids(lines))
                lines = [(n, self.ordered_id.sub(r'\1\2. ', self.list_id.sub(r'\1\2. ', re.sub(
                    r'\bPL-(\d+)', r'\1', re.sub(r'\bPL-(\d+) to PL-(\d+)', r'\1–\2', x))))) for n, x in lines]
            else:
                for raw, title in RETITLES.get(rel, {}).items():
                    pattern = re.compile(r'^(H\d):' + re.escape(self.proof.strip_number(raw)[1]) + '$')
                    lines = [(n, pattern.sub(lambda m: f'{m[1]}:{title}', x)) for n, x in lines]
            titles = self.titles[side]

            def name(m):
                heads = titles.get(m[1])
                k = int(m[2])
                return f'⟦{m[1]}#{heads[k]}|' if heads and k < len(heads) else m[0]
            self.files[(side, rel)] = {n: TOKEN.sub(name, x) for n, x in lines}
        return self.files[(side, rel)]

    def words(self, side, rel, start, end):
        by = self.lines(side, rel)
        return ' '.join(by.get(n, '') for n in range(start, end + 1)).split()

    def conserved(self, claim):
        if claim['kind'] != 'changed section':
            return False
        rel = claim['predecessor_sources'][0]['path']
        if rel not in self.records['before']['files'] or rel not in self.records['after']['files']:
            return False
        a = claim['predecessor_sources'][0]
        before = self.words('before', rel, a['start_line'], a['end_line'])
        after = [w for s in claim['successor_sources'] for w in self.words('after', rel, s['start_line'], s['end_line'])]
        return before == after


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for name in ['predecessor', 'successor', 'predecessor-cohort', 'predecessor-assets', 'selection']:
        p.add_argument('--' + name, type=Path, required=True)
    for name in ['native', 'manager', 'out', 'judgments', 'retitles', 'keys-out', 'proof-before', 'proof-after',
                 'conserved-out', 'claims-out', 't9', 'repository']:
        p.add_argument('--' + name, type=Path)
    p.add_argument('--list-ids', type=Path, action='append', default=[])
    p.add_argument('--list', action='store_true')
    args = p.parse_args()
    global T9
    if args.t9:
        T9 = args.t9.resolve()
    if not args.list and not (args.native and args.manager and args.out and args.judgments):
        p.error('without --list, --native, --manager, --judgments and --out are required')
    if args.retitles:
        RETITLES.update(json.loads(args.retitles.read_text()))
    if bool(args.proof_before) != bool(args.proof_after):
        p.error('--proof-before and --proof-after go together')
    pred, succ = args.predecessor, args.successor
    pa = {x.relative_to(pred).as_posix() for x in pred.rglob('*') if x.is_file()}
    sa = {x.relative_to(succ).as_posix() for x in succ.rglob('*') if x.is_file()}
    claims, unchanged = [], []
    for rel in sorted(pa & sa):
        before, after = (pred / rel).read_bytes(), (succ / rel).read_bytes()
        if before == after:
            unchanged.append({'path': rel, 'before_sha256': sha(before), 'after_sha256': sha(after), 'equal': True})
            continue
        if rel.startswith('standards/frames/') and rel.endswith('.md'):
            continue
        if rel.endswith('.md'):
            claims += markdown_claims(rel, before, after)
        else:
            claims.append({'key': rel, 'title': f'{rel}', 'kind': 'changed member',
                           'predecessor_sources': [{'path': rel, 'sha256': sha(before), 'bytes': len(before)}],
                           'successor_sources': [{'path': rel, 'sha256': sha(after), 'bytes': len(after)}]})
    for rel in sorted(pa - sa):
        data = (pred / rel).read_bytes()
        claims.append({'key': f'removed {rel}', 'title': f'{rel}', 'kind': 'removed member',
                       'predecessor_sources': [{'path': rel, 'sha256': sha(data), 'bytes': len(data)}]})
    frames = sorted(r for r in pa if r.startswith('standards/frames/') and r.endswith('.md'))
    # A predecessor whose frames copy no owning section (3.3.0 on) makes no claim of a frame's copied text, prior
    # qualification or task; its byte-equal frames and frame manifest stand in the byte-equal claims.
    copying = [r for r in frames if re.search(r'^Source: (\S+?)#(\S+) sha256=[0-9a-f]{64}',
                                               (pred / r).read_text(), re.M)]
    if not copying:
        frames = []
    succ_frame_manifest = json.loads((succ / 'standards/frames/FRAME_INPUTS.json').read_text())
    manifest = {f['id']: f for f in succ_frame_manifest['frames']}
    # 3.3.0-rc.4: the routes common to every frame are declared once, in the manifest's common_routes, and
    # are routes of each frame; a section one of them carries counts as carried.
    common = [x for x in succ_frame_manifest.get('common_routes') or [] if x.get('owner')]
    for rel in frames:
        data = (pred / rel).read_bytes()
        text = data.decode()
        excerpts = re.findall(r'^Source: (\S+?)#(\S+) sha256=[0-9a-f]{64}', text, re.M)
        copied = len(excerpts)
        after = (succ / rel).read_bytes()
        entry = manifest[Path(rel).stem]

        def by_heading(tree, member, anchor):
            path = tree / 'standards' / member
            if not path.is_file():
                return anchor
            return anchors(f'standards/{member}', path.read_bytes()).get(anchor, anchor)

        carried = {(Path(x['owner']).name, by_heading(succ, Path(x['owner']).name, x['anchor']))
                   for x in entry['routes'] + (entry.get('binds') or []) + common if x.get('owner')}
        missing = sorted({(Path(m).name, by_heading(pred, Path(m).name, a)) for m, a in excerpts} - carried)
        ev = {'path': rel, 'sha256': sha(data), 'bytes': len(data), 'source_excerpts': copied}
        claims.append({'key': f'frame {Path(rel).stem}: copied section text', 'title': f'{rel}: copied section text',
                       'kind': 'frame excerpt',
                       'predecessor_sources': [ev],
                       'successor_sources': [{'path': rel, 'sha256': sha(after), 'bytes': len(after)},
                                             {'path': 'standards/frames/FRAME_INPUTS.json',
                                              'sha256': sha((succ / 'standards/frames/FRAME_INPUTS.json').read_bytes()),
                                              'excerpt_sections_carried': f'{copied - len(missing)}/{copied}',
                                              'not_carried': [f'{m}#{a}' for m, a in missing]}]})
        qual = [i for i, line in enumerate(text.splitlines()) if line.startswith('## Qualification')]
        claims.append({'key': f'frame {Path(rel).stem}: prior qualification', 'title': f'{rel}: prior qualification',
                       'kind': 'frame qualification',
                       'predecessor_sources': [{**ev, 'qualification_heading_line': qual[0] + 1 if qual else None}],
                       'successor_sources': [{'path': 'standards/README.md', 'locus': 'Frame index',
                                              'sha256': sha((succ / 'standards/README.md').read_bytes())}]})
    cohort_raw = args.predecessor_cohort.read_bytes()
    cohort = json.loads(cohort_raw)
    cohort_ev = {'path': str(args.predecessor_cohort), 'sha256': sha(cohort_raw)}
    selection_raw = args.selection.read_bytes()
    selection_ev = {'path': str(args.selection), 'sha256': sha(selection_raw)}
    selection = json.loads(selection_raw)
    cut_name = cohort['version']
    archive = next((a for a in cohort['assets'] if a['name'].startswith('stdo-products-')), None)
    if archive is not None:  # 3.1.0-rc.3: one archive of the Products
        archive_path = args.predecessor_assets / archive['name']
        assert sha(archive_path.read_bytes()) == archive['sha256']
        claims.append({'key': 'predecessor cohort: Product archive',
                       'title': f'cohort {cut_name}: Product archive {archive["name"]}', 'kind': 'cohort asset',
                       'predecessor_sources': [cohort_ev, {'path': str(archive_path), 'sha256': archive['sha256'],
                                                           'bytes': archive['bytes']}],
                       'successor_sources': [selection_ev]})
    by_name = {a['name']: a for a in cohort['assets']}
    for product in cohort['products']:
        if product['namespace'] == 'specification_methodology':
            continue
        source = {**cohort_ev, 'commit': product['commit']}
        if 'subtree_tree' in product:
            source['subtree_tree'] = product['subtree_tree']
        sources = [source]
        if archive is None:  # 3.3.0 on: each companion in its own archive, named by the cohort's selection
            name = product['distribution']['asset']
            path = args.predecessor_assets / name
            assert sha(path.read_bytes()) == by_name[name]['sha256'] == product['distribution']['sha256'], name
            sources.append({'path': str(path), 'sha256': by_name[name]['sha256'], 'bytes': by_name[name]['bytes']})
        claims.append({'key': f'predecessor cohort: companion Product {product["namespace"]}',
                       'title': f'cohort {cut_name}: companion Product {product["namespace"]}', 'kind': 'cohort member',
                       'predecessor_sources': sources,
                       'successor_sources': [selection_ev]})
    claims.append({'key': 'predecessor cohort: dependency edges',
                   'title': f'cohort {cut_name}: dependency edges', 'kind': 'cohort relation',
                   'predecessor_sources': [{**cohort_ev, 'edges': len(cohort['dependency_edges'])}],
                   'successor_sources': [selection_ev]})
    groups = {}
    for row in unchanged:
        top = row['path'].split('/')[0] if '/' in row['path'] else row['path']
        if row['path'].startswith('standards/templates/'):
            top = 'standards/templates'
        groups.setdefault(top, []).append(row)
    for top, rows in sorted(groups.items()):
        claims.append({'key': f'byte-equal members under {top}', 'title': f'byte-equal members under {top}',
                       'kind': 'byte-equal members',
                       'predecessor_sources': [{'path': r['path'], 'sha256': r['before_sha256']} for r in rows],
                       'successor_sources': [{'path': r['path'], 'sha256': r['after_sha256']} for r in rows]})
    native = json.loads(args.native.read_text()) if args.native else None
    manager = json.loads(args.manager.read_text()) if args.manager else {
        'predecessor': {}, 'successor': {}, 'successor_assets': [], 'difference': None}
    claims.append({'key': 'manager stdo_toolchain', 'title': 'manager stdo_toolchain', 'kind': 'manager',
                   'predecessor_sources': [{'path': 'specification_methodology/v2', **manager['predecessor']}] +
                                          [{'path': str(args.predecessor_assets / a['name']), 'sha256': a['sha256']}
                                           for a in cohort['assets'] if a['name'].startswith('stdo_toolchain-')
                                           or a['name'].startswith('stdo-manager-')],
                   'successor_sources': [{'path': 'specification_methodology/v2', **manager['successor']}] +
                                        manager['successor_assets'],
                   'source_difference': manager['difference']})
    frame_manifest = 'standards/frames/FRAME_INPUTS.json'
    pred_manifest_raw, succ_manifest_raw = (pred / frame_manifest).read_bytes(), (succ / frame_manifest).read_bytes()
    pred_manifest = {f['id']: f for f in json.loads(pred_manifest_raw)['frames']}
    for rel in frames:
        frame = Path(rel).stem
        old, new = pred_manifest[frame]['task'], manifest[frame]['task']
        kept = manifest[frame].get('qualification_task') == old
        claims.append({'key': f'frame {frame}: task', 'title': f'{rel}: task', 'kind': 'frame task',
                       'predecessor_sources': [{'path': frame_manifest, 'sha256': sha(pred_manifest_raw),
                                                'frame': frame, 'field': 'task', 'text': old,
                                                'text_sha256': sha(old.encode())}],
                       'successor_sources': [{'path': frame_manifest, 'sha256': sha(succ_manifest_raw),
                                              'frame': frame, 'field': 'task', 'text': new,
                                              'text_sha256': sha(new.encode())},
                                             {'path': frame_manifest, 'sha256': sha(succ_manifest_raw),
                                              'frame': frame, 'field': 'qualification_task',
                                              'equals_predecessor_task': kept}],
                       'predecessor_task_kept_as_qualification_task': kept})
    keys = [c['key'] for c in claims]
    duplicate = sorted({k for k in keys if keys.count(k) > 1})
    if duplicate:
        print(f'refused: two claims share a key: {duplicate}')
        return 2
    for c in claims:
        c['claim'] = c['key']
    conserved = []
    if args.proof_before:
        prefixes = [e['prefix'] for f in args.list_ids for e in json.loads(f.read_text()) if e.get('prefix')]
        rule = Conservation(json.loads(args.proof_before.read_text()), json.loads(args.proof_after.read_text()),
                            prefixes)
        proof = {'tool': 'proof.py record', 'before': str(args.proof_before),
                 'before_sha256': sha(args.proof_before.read_bytes()), 'after': str(args.proof_after),
                 'after_sha256': sha(args.proof_after.read_bytes()),
                 'list_ids': {str(f): sha(f.read_bytes()) for f in args.list_ids}}
        kept = []
        for c in claims:
            if rule.conserved(c):
                conserved.append({'key': c['key'], 'kind': c['kind'], 'disposition': 'conserved',
                                  'rule': 'conserved by rule: only the citation form, a heading number or an '
                                          'added row, Pillar or list-item id differs; the masked words are equal',
                                  'proof': proof, 'predecessor_sources': c['predecessor_sources'],
                                  'successor_sources': c['successor_sources']})
            else:
                kept.append(c)
        claims = kept
        keys = [c['key'] for c in claims]
        if args.conserved_out:
            args.conserved_out.write_text(json.dumps(conserved, indent=1, ensure_ascii=False) + '\n')
        print(f'conserved by rule: {len(conserved)}; claims: {len(claims)}', file=sys.stderr)
    if args.list:
        for c in claims:
            extra = ' headings-only' if c.get('only_headings_inserted') else ''
            print(f'[{c["kind"]}] {c["key"]}{extra}')
        if args.keys_out:
            drop = {'start_line', 'end_line', 'whole_file_sha256', 'path'}
            rows = [{'key': c['key'], 'kind': c['kind'], 'title': c['title'],
                     'successor_fingerprint': sha(json.dumps(
                         [{k: v for k, v in s.items() if k not in drop} for s in c.get('successor_sources', [])]
                         + [c.get('predecessor_task_kept_as_qualification_task')], sort_keys=True).encode())}
                    for c in claims]
            args.keys_out.write_text(json.dumps(rows, indent=1, ensure_ascii=False) + '\n')
        if args.claims_out:
            args.claims_out.write_text(json.dumps(claims, indent=1, ensure_ascii=False) + '\n')
        return 0
    judgments = json.loads(args.judgments.read_text())
    ids = set(keys)
    missing, extra = ids - set(judgments), set(judgments) - ids
    if missing or extra:
        print(f'refused: judgments missing for {sorted(missing)}, without a claim for {sorted(extra)}')
        return 2
    out = []
    table = _authority_module()
    for c in claims:
        j = judgments[c['claim']]
        authority = table.authority(c, j)
        if authority is None:
            print(f'refused: {c["claim"]} has no authority in claim_authority.py')
            return 2
        if j['disposition'] not in ('conserved', 'superseded', 'intentionally_removed', 'not_applicable'):
            print(f'refused: {c["claim"]} has no lawful disposition')
            return 2
        if c.get('only_headings_inserted') and j['disposition'] != 'conserved':
            print(f'refused: {c["claim"]} only inserts headings; the build proposes conserved for it')
            return 2
        first = c['predecessor_sources'][0]
        out.append({'claim': c['claim'], 'title': c['key'], 'kind': c['kind'], 'disposition': j['disposition'],
                    'semantic_comparison': j['semantic_comparison'], 'successor_locus': j['successor_locus'],
                    'authority': authority, 'predecessor_sha256': first.get('sha256'),
                    'predecessor_start_line': first.get('start_line'),
                    **{k: c[k] for k in ('predecessor_sources', 'successor_sources', 'hunks', 'only_headings_inserted',
                                         'source_difference', 'predecessor_task_kept_as_qualification_task')
                       if k in c}})
    byte_claims = _byte_claims_module()
    checked = byte_claims.check(out, pred, succ, manager, args.predecessor_assets, conserved,
                                **({'repo': args.repository} if args.repository else {}))
    if checked['failures']:
        print(byte_claims.report(checked))
        print(f'refused: {len(checked["failures"])} byte claims fail (byte_claims.py)')
        return 2
    value = {'kind': 'stdo.successor-dispositions/2',
             'predecessor': {'cut': selection['native_predecessor_cut'],
                             'tag_object': selection['native_predecessor_tag_object'],
                             'native_commit': native['predecessor'],
                             'version_line_selector': selection['native_predecessor_selector'] + ', discovery only'},
             'successor': {'version': native['version'], 'native_commit': native['native_commit'],
                           'tag_object': native['tag_object'], 'source_commit': native['source_commit'],
                           'inventory_sha256': native['inventory_sha256']},
             'source_candidate': native['inventory_sha256'],
             'standing': 'Writer comparison for independent assessment; each claim stands on the authority it '
                         'names: a rule of the method, a recorded owner decision or a mechanical fact; only a '
                         'claim whose authority opens "' + table.OWNER + '" awaits the owner; '
                         'no acceptance is recorded',
             'derivation': {'tool': 'derive_dispositions.py', 'tool_sha256': sha(Path(__file__).read_bytes()),
                            'authority_table_sha256': sha((Path(__file__).resolve().parent / 'claim_authority.py').read_bytes()),
                            'byte_claims_sha256': sha((T9 / 'step7b' / 'byte_claims.py').read_bytes()),
                            'byte_claims': {'candidates': len(checked['rows']),
                                            'tested': sum(1 for r in checked['rows'] if r['result'] == 'holds'),
                                            'declared': sum(1 for r in checked['rows'] if r['result'] == 'declared'),
                                            'failing': 0},
                            'judgments': str(args.judgments), 'judgments_sha256': sha(args.judgments.read_bytes()),
                            'rule': __doc__.split('DIR is an exported')[1].strip()},
             'claims': out,
             'conserved_by_rule': conserved,
             'byte_unchanged_members': unchanged,
             'byte_unchanged_standing': 'Identity evidence only. No package-wide semantic conservation claim '
                                        'beyond the claims above.'}
    args.out.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')
    counts = {}
    for c in out:
        counts[c['disposition']] = counts.get(c['disposition'], 0) + 1
    print(json.dumps({'out': str(args.out), 'sha256': sha(args.out.read_bytes()), 'claims': len(out),
                      'counts': counts, 'byte_unchanged_members': len(unchanged)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
