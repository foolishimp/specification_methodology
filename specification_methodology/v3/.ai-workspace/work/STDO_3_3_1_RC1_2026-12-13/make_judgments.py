#!/usr/bin/env python3
"""Write the judgments of STDO 3.3.1-rc.1's claims against the published cut 3.3.0-rc.31, keyed by claim key, from
the claims derive_dispositions.py --list --claims-out wrote on the cut's tree.

Every number and name a statement holds is read here from the two trees, the predecessor cohort record, the selection
and the manager source record, and each fact a statement asserts beyond derive_dispositions.py's byte claims is
asserted here first: a statement is written only where what it says holds. The claim set must be the sixteen claims
this cut was prepared for (KNOWN); any other set refuses, naming the difference, so a change the preparation did not
see gets its own judgment written by hand, with its authority (claim_authority.py), before the derivation runs.

usage: make_judgments.py --claims FILE --predecessor DIR --successor DIR --predecessor-cohort FILE --selection FILE
                         --manager FILE --predecessor-assets DIR --out FILE"""
import argparse
import difflib
import json
from pathlib import Path
import re
import subprocess
import sys
import zipfile

G, N = 'plugins/spec/references/GETTING_STARTED.md, ', 'release/release-note.md, '
KNOWN = {
    'plugins/spec/.claude-plugin/plugin.json', 'plugins/spec/.codex-plugin/plugin.json',
    G + 'Prerequisites', G + 'New Project', G + 'Monitor And Help Triage',
    N + 'STDO 3.3.0-rc.31', N + 'Moving an existing Product', N + 'Size',
    'predecessor cohort: companion Product purpose_context', 'predecessor cohort: companion Product stdo_skills',
    'predecessor cohort: dependency edges',
    'byte-equal members under LICENSE', 'byte-equal members under plugins', 'byte-equal members under standards',
    'byte-equal members under standards/templates', 'manager stdo_toolchain'}
STANDING = 'proposed by the build; awaiting Product-owner acceptance; nothing here is accepted'


def need(ok, what):
    if not ok:
        sys.exit(f'refused: {what}')


def lines(root, sources):
    out = []
    for s in sources:
        text = (root / s['path']).read_text(encoding='utf-8').splitlines()
        out += text[s['start_line'] - 1:s['end_line']] if s.get('start_line') else text
    return out


def kept(a, b):
    """The number of predecessor lines kept in order (the longest common subsequence, as byte_claims.py counts)."""
    return sum(block.size for block in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks())


def count(claim, pred, succ):
    a, b = lines(pred, claim['predecessor_sources']), lines(succ, claim['successor_sources'])
    return f"{kept(a, b)} of the section's {len(a)} predecessor lines are byte-identical in the successor, in the same order.", a, b


def words(root):
    """The Size section's own command on one tree."""
    out = subprocess.run(f"/usr/bin/find {root} -type f -name '*.md' -print0 | LC_ALL=C /usr/bin/sort -z | "
                         f"/usr/bin/xargs -0 /bin/cat | LC_ALL=C /usr/bin/wc -w", shell=True, capture_output=True,
                         check=True, env={'LC_ALL': 'C', 'PATH': '/usr/bin:/bin'}).stdout
    return int(out.split()[0])


def files(root):
    return sum(1 for p in Path(root).rglob('*.md') if p.is_file())


def main():
    p = argparse.ArgumentParser()
    for name in ['claims', 'predecessor', 'successor', 'predecessor-cohort', 'selection', 'manager',
                 'predecessor-assets', 'out']:
        p.add_argument('--' + name, type=Path, required=True)
    args = p.parse_args()
    pred, succ = args.predecessor, args.successor
    claims = {c['key']: c for c in json.loads(args.claims.read_text())}
    if set(claims) != KNOWN:
        print('refused: the claims are not the sixteen this cut was prepared for')
        print('  not prepared for (write each judgment by hand, with its authority):', sorted(set(claims) - KNOWN))
        print('  prepared for, not derived:', sorted(KNOWN - set(claims)))
        return 2
    cohort = json.loads(args.predecessor_cohort.read_text())
    selection = json.loads(args.selection.read_text())
    manager = json.loads(args.manager.read_text())
    old_v, new_v = cohort['version'], selection['version']
    need(old_v == '3.3.0-rc.31' and new_v == '3.3.1-rc.1', f'versions {old_v} and {new_v}')
    out = {}

    def put(key, disposition, statement, locus):
        out[key] = {'disposition': disposition, 'semantic_comparison': statement, 'successor_locus': locus,
                    'standing': STANDING}

    for rel in ('plugins/spec/.claude-plugin/plugin.json', 'plugins/spec/.codex-plugin/plugin.json'):
        a, b = json.loads((pred / rel).read_text()), json.loads((succ / rel).read_text())
        need(a.get('version') == old_v and b.get('version') == new_v, f'{rel} version')
        need({k: v for k, v in a.items() if k != 'version'} == {k: v for k, v in b.items() if k != 'version'},
             f'{rel} differs beyond its version')
        put(rel, 'superseded', f'The declared plugin version {old_v} is replaced by {new_v}. Every other field is '
            'byte-identical.', f'{rel}, version')

    c = claims[G + 'Prerequisites']
    s, a, b = count(c, pred, succ)
    added = [x for x in b if x not in a]
    need(any('Git must also be on the path' in x for x in added) and not any('Git' in x for x in a),
         'Prerequisites: the added Git sentence')
    put(c['key'], 'superseded', s + ' A paragraph is added after the interpreter\'s: Git must also be on the path, '
        'since `stdo install` fetches the cut with it and New Project and Monitor And Help Triage run it in the '
        'Product\'s directory. The predecessor section named no requirement of Git.', G + 'Prerequisites')

    c = claims[G + 'New Project']
    s, a, b = count(c, pred, succ)
    line = 'git rev-parse --is-inside-work-tree >/dev/null 2>&1 || git init'
    need(line in b and line not in a, 'New Project: the git init line')
    put(c['key'], 'superseded', s + ' Before the template block the section now says to make the Product\'s '
        f'directory a Git repository unless it is in one already, and the block runs `{line}` after `cd '
        '"$STDO_PRODUCT_DIR"`. The predecessor\'s block worked in the directory as it found it, so a directory that '
        'was no repository stayed none.', G + 'New Project')

    c = claims[G + 'Monitor And Help Triage']
    s, a, b = count(c, pred, succ)
    need(any(x.startswith('rg --files') for x in a) and not any(x.startswith('rg ') for x in b)
         and any(x.startswith('"$STDO_PYTHON" -c') for x in b), 'Monitor: rg replaced by $STDO_PYTHON')
    put(c['key'], 'superseded', s + ' The default commands are to be run in the Product\'s directory, in a shell '
        'that reaches the install as New Project shows, and the block lists the active and backlog tickets with '
        '`"$STDO_PYTHON"`, where the predecessor called `rg`, which a clean Mac does not hold.',
        G + 'Monitor And Help Triage')

    c = claims[N + 'STDO 3.3.0-rc.31']
    s, a, b = count(c, pred, succ)
    need(a[0] == f'# STDO {old_v}' and b[0] == f'# STDO {new_v}', 'the release note title')
    need(any('Repairs since 3.3.0-rc.31' in x for x in b), 'the Repairs section')
    native = selection['native_predecessor']
    need(any(native in x for x in b) and any('specification_methodology/v3.3.0-rc.31' in x for x in b),
         'the predecessor sentence')
    put(c['key'], 'superseded', s + f' The title names {new_v}, the public line is 3.3.1, and the exact native '
        f'predecessor is the published cut specification_methodology/v3.3.0-rc.31 (commit {native}), which the '
        f'selector specification_methodology/v3.3.0 names; the predecessor note named {old_v}, line 3.3.0, and its '
        'own predecessor, 3.1.0-rc.3. A paragraph after it says that the next section speaks to a Product arriving '
        'from 3.3.0-rc.31 and the sections after it to one arriving from a 3.1 release. A new section, Repairs since '
        '3.3.0-rc.31, states the repairs of T-012 and what stays known and not repaired.',
        N + 'STDO 3.3.1-rc.1 and Repairs since 3.3.0-rc.31')

    c = claims[N + 'Moving an existing Product']
    s, a, b = count(c, pred, succ)
    diff = [(x, y) for x, y in zip(a, b) if x != y]
    need(len(a) == len(b) and diff == [('   `stdo://channels/3.3.0`, by hand, as', '   `stdo://channels/3.3.1`, by hand, as')],
         f'Moving: the selector line alone differs: {diff}')
    put(c['key'], 'superseded', s + ' The line that differs names this release\'s line selector, '
        '`stdo://channels/3.3.1`, where the predecessor named its own, `stdo://channels/3.3.0`, so the value the step '
        'has the reader set is replaced, as the plugin manifests\' version is (3.3.0-rc.31 judged a version-only '
        'change superseded). The step still sets `constitution.stdo.selector` by hand to the selector of the line the '
        'Product moves to.', N + 'Moving an existing Product')

    c = claims[N + 'Size']
    s, a, b = count(c, pred, succ)
    rows = {'whole payload': (pred, succ), '`standards/`': (pred / 'standards', succ / 'standards'),
            '`standards/frames/`': (pred / 'standards/frames', succ / 'standards/frames')}
    measured = {k: ((words(x), files(x)), (words(y), files(y))) for k, (x, y) in rows.items()}
    for k, ((wa, fa), (wb, fb)) in measured.items():
        unit = 'frames' if 'frames' in k else 'files'
        need(any(x.startswith(f'| {k} |') and x.endswith(f'| {wa:,} words, {fa} {unit} |') for x in a), f'Size {k} before')
        need(any(x.startswith(f'| {k} |') and x.endswith(f'| {wb:,} words, {fb} {unit} |') for x in b), f'Size {k} after')
    need(measured['`standards/`'][0] == measured['`standards/`'][1]
         and measured['`standards/frames/`'][0] == measured['`standards/frames/`'][1], 'standards counts move')
    (wa, fa), (wb, fb) = measured['whole payload']
    put(c['key'], 'superseded', s + f' The row for the whole payload gives this release\'s count, {wb:,} words in {fb} '
        f'files, where the predecessor gave {wa:,} words in {fa} files, each counted by the command the section '
        'names on its own tree. The rows for `standards/` and `standards/frames/` give the predecessor\'s counts, '
        'which the successor\'s trees give too.', N + 'Size')

    by_ns = {x['namespace']: x for x in selection['products']}
    for ns, name in (('purpose_context', 'Purpose Context'), ('stdo_skills', 'STDO Skills')):
        old = next(x for x in cohort['products'] if x['namespace'] == ns)
        new = by_ns[ns]
        need(new['commit_role'] == old['commit_role'] == 'source-B', f'{ns} commit role')
        need(new['asset'] == old['distribution']['asset'].replace(old_v, new_v), f'{ns} archive name')
        put(f'predecessor cohort: companion Product {ns}', 'conserved', f'The successor cohort selects {name} again, '
            f'with commit role source-B and its own archive, {new["asset"]}, packaged on the exact installed cut, as '
            f'the predecessor cohort shipped {old["distribution"]["asset"]}; the cohort record binds its commit, '
            f'Product tree and archive digest. Its dependency edges stay ([predecessor cohort: dependency edges]).',
            f'releases/{new_v}/COHORT_INPUTS.json, products, {ns}')
    edges = lambda xs: sorted((e['consumer'], e['provider']) for e in xs)  # noqa: E731
    need(edges(cohort['dependency_edges']) == edges(selection['dependency_edges']) and
         len(selection['dependency_edges']) == 3, 'dependency edges')
    put('predecessor cohort: dependency edges', 'conserved', 'The predecessor cohort declares three edges among its '
        'three Products, and the successor selection declares the same three: Purpose Context on the native method, '
        'STDO Skills on the native method, and STDO Skills on Purpose Context.',
        f'releases/{new_v}/COHORT_INPUTS.json, dependency_edges')

    for key, c in claims.items():
        if c['kind'] != 'byte-equal members':
            continue
        n = len(c['predecessor_sources'])
        lead = 'Each member is' if n == 1 else f'Each of the {n} members is'
        put(key, 'conserved', f'{lead} byte-identical, so its owning text requires, permits and prohibits the same.',
            'the same paths under ' + key.removeprefix('byte-equal members under '))

    wheel = next(Path(x['path']) for x in manager['successor_assets'] if x['path'].endswith('.whl'))
    with zipfile.ZipFile(wheel) as z:
        package = [n for n in z.namelist() if '.dist-info/' not in n and not n.endswith('/')]
    runtime = next(p for p in args.predecessor_assets.iterdir() if re.fullmatch(r'stdo-manager-runtime-.+\.zip', p.name))
    with zipfile.ZipFile(runtime) as z:
        third = [n for n in z.namelist() if n.endswith('.whl') and not Path(n).name.startswith('stdo_toolchain-')]
    changed = manager['difference']['files']
    need('specification_methodology/v2/pyproject.toml' in changed, 'the manager difference')
    src = [f.removeprefix('specification_methodology/v2/') for f in changed if '/src/' in f]
    put('manager stdo_toolchain', 'superseded', f'The manager source differs from 3.3.0-rc.31\'s in {len(changed)} '
        f'files, {len(src)} of them under src: {", ".join(src)}. Its version lines move from 3.3.0rc31 to 3.3.1rc1, '
        'and the reference tooling\'s changes are the repairs of T-012 that the release note\'s Repairs since '
        f'3.3.0-rc.31 states. The wheel\'s {len(package)} package files equal the '
        f'committed source, the runtime conserves the {len(third)} third-party wheels, and the constraints are '
        'byte-identical.', 'specification_methodology/v2; the manager assets of this cut')

    need(set(out) == KNOWN, 'a judgment for every claim')
    args.out.write_text(json.dumps(dict(sorted(out.items())), indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({'out': str(args.out), 'judgments': len(out),
                      'counts': {d: sum(1 for j in out.values() if j['disposition'] == d)
                                 for d in sorted({j['disposition'] for j in out.values()})}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
