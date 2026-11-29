#!/usr/bin/env python3
"""Derive the successor claim list of 3.3.0-rc.5 against the immutable cut 3.1.0-rc.3, mechanically,
and write PREDECESSOR_DISPOSITIONS.json with the build's proposed disposition of each claim.

usage: derive_dispositions.py --predecessor DIR --successor DIR --predecessor-cohort FILE
                              --predecessor-assets DIR --selection FILE --native FILE --manager FILE
                              --judgments FILE --out FILE [--list]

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
   predecessor sentence as its qualification_task. These claims come last so that the ids of the
   claims above do not change.

--list prints the derived claims without judgments. Otherwise every derived claim needs a judgment
in --judgments, keyed by claim id, and every judgment a derived claim: a missing or extra judgment
refuses. A judgment is a proposal of the build; no Product-owner acceptance is recorded.
"""
import argparse
import difflib
import hashlib
import json
from pathlib import Path
import re
import sys

AUTHORITY = 'proposed by the build; awaiting Product-owner acceptance'
HEADING = re.compile(rb'^(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$')
FENCE = re.compile(rb'^[ ]{0,3}(`{3,}|~{3,})')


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
        claims.append({'title': f'{rel}: {title}', 'kind': 'changed section',
                       'predecessor_sources': [source(rel, a, before, start, end)],
                       'successor_sources': [source(rel, b, after, s, e) for s, e, _ in sorted(g['succ'])],
                       'hunks': g['hunks'], 'only_headings_inserted': headings_only})
    return claims


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for name in ['predecessor', 'successor', 'predecessor-cohort', 'predecessor-assets', 'selection', 'native',
                 'manager', 'out']:
        p.add_argument('--' + name, type=Path, required=True)
    p.add_argument('--judgments', type=Path)
    p.add_argument('--list', action='store_true')
    args = p.parse_args()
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
            claims.append({'title': f'{rel}', 'kind': 'changed member',
                           'predecessor_sources': [{'path': rel, 'sha256': sha(before), 'bytes': len(before)}],
                           'successor_sources': [{'path': rel, 'sha256': sha(after), 'bytes': len(after)}]})
    for rel in sorted(pa - sa):
        data = (pred / rel).read_bytes()
        claims.append({'title': f'{rel}', 'kind': 'removed member',
                       'predecessor_sources': [{'path': rel, 'sha256': sha(data), 'bytes': len(data)}]})
    frames = sorted(r for r in pa if r.startswith('standards/frames/') and r.endswith('.md'))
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
        carried = {(Path(x['owner']).name, x['anchor']) for x in entry['routes'] + (entry.get('binds') or []) + common
                   if x.get('owner')}
        missing = sorted({(Path(m).name, a) for m, a in excerpts} - carried)
        ev = {'path': rel, 'sha256': sha(data), 'bytes': len(data), 'source_excerpts': copied}
        claims.append({'title': f'{rel}: copied section text', 'kind': 'frame excerpt',
                       'predecessor_sources': [ev],
                       'successor_sources': [{'path': rel, 'sha256': sha(after), 'bytes': len(after)},
                                             {'path': 'standards/frames/FRAME_INPUTS.json',
                                              'sha256': sha((succ / 'standards/frames/FRAME_INPUTS.json').read_bytes()),
                                              'excerpt_sections_carried': f'{copied - len(missing)}/{copied}',
                                              'not_carried': [f'{m}#{a}' for m, a in missing]}]})
        qual = [i for i, line in enumerate(text.splitlines()) if line.startswith('## Qualification')]
        claims.append({'title': f'{rel}: prior qualification', 'kind': 'frame qualification',
                       'predecessor_sources': [{**ev, 'qualification_heading_line': qual[0] + 1 if qual else None}],
                       'successor_sources': [{'path': 'standards/README.md', 'locus': 'Frame index',
                                              'sha256': sha((succ / 'standards/README.md').read_bytes())}]})
    cohort_raw = args.predecessor_cohort.read_bytes()
    cohort = json.loads(cohort_raw)
    cohort_ev = {'path': str(args.predecessor_cohort), 'sha256': sha(cohort_raw)}
    selection_raw = args.selection.read_bytes()
    selection_ev = {'path': str(args.selection), 'sha256': sha(selection_raw)}
    archive = next(a for a in cohort['assets'] if a['name'].startswith('stdo-products-'))
    archive_path = args.predecessor_assets / archive['name']
    assert sha(archive_path.read_bytes()) == archive['sha256']
    claims.append({'title': f'cohort 3.1.0-rc.3: Product archive {archive["name"]}', 'kind': 'cohort asset',
                   'predecessor_sources': [cohort_ev, {'path': str(archive_path), 'sha256': archive['sha256'],
                                                       'bytes': archive['bytes']}],
                   'successor_sources': [selection_ev]})
    for product in cohort['products']:
        if product['namespace'] == 'specification_methodology':
            continue
        claims.append({'title': f'cohort 3.1.0-rc.3: companion Product {product["namespace"]}', 'kind': 'cohort member',
                       'predecessor_sources': [{**cohort_ev, 'commit': product['commit'],
                                                'subtree_tree': product['subtree_tree']}],
                       'successor_sources': [selection_ev]})
    claims.append({'title': 'cohort 3.1.0-rc.3: dependency edges', 'kind': 'cohort relation',
                   'predecessor_sources': [{**cohort_ev, 'edges': len(cohort['dependency_edges'])}],
                   'successor_sources': [selection_ev]})
    groups = {}
    for row in unchanged:
        top = row['path'].split('/')[0] if '/' in row['path'] else row['path']
        if row['path'].startswith('standards/templates/'):
            top = 'standards/templates'
        groups.setdefault(top, []).append(row)
    for top, rows in sorted(groups.items()):
        claims.append({'title': f'byte-equal members under {top}', 'kind': 'byte-equal members',
                       'predecessor_sources': [{'path': r['path'], 'sha256': r['before_sha256']} for r in rows],
                       'successor_sources': [{'path': r['path'], 'sha256': r['after_sha256']} for r in rows]})
    native = json.loads(args.native.read_text())
    manager = json.loads(args.manager.read_text())
    claims.append({'title': 'manager stdo_toolchain', 'kind': 'manager',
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
        claims.append({'title': f'{rel}: task', 'kind': 'frame task',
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
    for n, c in enumerate(claims, 1):
        c['claim'] = f'D{n:02d}'
    if args.list:
        for c in claims:
            extra = ' headings-only' if c.get('only_headings_inserted') else ''
            print(f'{c["claim"]} [{c["kind"]}] {c["title"]}{extra}')
        return 0
    judgments = json.loads(args.judgments.read_text())
    ids = {c['claim'] for c in claims}
    missing, extra = ids - set(judgments), set(judgments) - ids
    if missing or extra:
        print(f'refused: judgments missing for {sorted(missing)}, without a claim for {sorted(extra)}')
        return 2
    out = []
    for c in claims:
        j = judgments[c['claim']]
        if j.get('title') != c['title']:
            print(f'refused: {c["claim"]} judgment is for "{j.get("title")}", the claim is "{c["title"]}"')
            return 2
        if j['disposition'] not in ('conserved', 'superseded', 'intentionally_removed', 'not_applicable'):
            print(f'refused: {c["claim"]} has no lawful disposition')
            return 2
        if c.get('only_headings_inserted') and j['disposition'] != 'conserved':
            print(f'refused: {c["claim"]} only inserts headings; the build proposes conserved for it')
            return 2
        first = c['predecessor_sources'][0]
        out.append({'claim': c['claim'], 'title': c['title'], 'kind': c['kind'], 'disposition': j['disposition'],
                    'semantic_comparison': j['semantic_comparison'], 'successor_locus': j['successor_locus'],
                    'authority': AUTHORITY, 'predecessor_sha256': first.get('sha256'),
                    'predecessor_start_line': first.get('start_line'),
                    **{k: c[k] for k in ('predecessor_sources', 'successor_sources', 'hunks', 'only_headings_inserted',
                                         'source_difference', 'predecessor_task_kept_as_qualification_task')
                       if k in c}})
    value = {'kind': 'stdo.successor-dispositions/1',
             'predecessor': {'cut': 'specification_methodology/v3.1.0-rc.3',
                             'tag_object': '61344ea9035ecdce5dbd544b212eebc487c1edff',
                             'native_commit': native['predecessor'],
                             'version_line_selector': 'specification_methodology/v3.1.0, discovery only'},
             'successor': {'version': native['version'], 'native_commit': native['native_commit'],
                           'tag_object': native['tag_object'], 'source_commit': native['source_commit'],
                           'inventory_sha256': native['inventory_sha256']},
             'source_candidate': native['inventory_sha256'],
             'standing': 'Writer comparison for independent assessment and Product-owner acceptance; '
                         'each disposition is ' + AUTHORITY + '; no acceptance is recorded',
             'derivation': {'tool': 'derive_dispositions.py', 'tool_sha256': sha(Path(__file__).read_bytes()),
                            'judgments': str(args.judgments), 'judgments_sha256': sha(args.judgments.read_bytes()),
                            'rule': __doc__.split('DIR is an exported')[1].strip()},
             'claims': out,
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
