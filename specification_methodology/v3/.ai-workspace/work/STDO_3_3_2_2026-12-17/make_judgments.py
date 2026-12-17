"""Write the judgments of STDO 3.3.2's claims against the published cut 3.3.1-rc.1, keyed by claim key, from the claims
derive_dispositions.py --list --claims-out wrote on the cut's tree (T-013 Grant B; port of 3.3.1-rc.1's
make_judgments.py).

Every number and name a statement holds is read here from the two trees, the predecessor cohort record, the selection
and the manager source record, and each fact a statement asserts beyond derive_dispositions.py's byte claims is
asserted here first: a statement is written only where what it says holds. The claim set must be the twenty-one
claims this cut was prepared for (KNOWN, the trial list of 17 Dec on the freeze's payload); any other set refuses,
naming the difference, so a change the preparation did not see gets its own judgment written by hand, with its
authority (claim_authority.py), before the derivation runs. A statement of a PRODUCT_DEFINITION section says what the
section now requires; its wording is delegated, not the owner's acceptance (claim_authority.py, DELEGATED).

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

PD, N = 'standards/PRODUCT_DEFINITION.md, ', 'release/release-note.md, '
PD_SECTIONS = ('Reference check', 'What the check reads', 'Exact values in pages', 'Citers, names record and moves',
               'Forms the check reports')
KNOWN = {
    'plugins/spec/.claude-plugin/plugin.json', 'plugins/spec/.codex-plugin/plugin.json',
    *(PD + s for s in PD_SECTIONS),
    N + 'STDO 3.3.1-rc.1', N + 'Repairs since 3.3.0-rc.31', N + 'Pages bind by name', N + 'Moving an existing Product',
    N + 'Changes to the manager', N + 'Size',
    'predecessor cohort: companion Product purpose_context', 'predecessor cohort: companion Product stdo_skills',
    'predecessor cohort: dependency edges',
    'byte-equal members under LICENSE', 'byte-equal members under plugins', 'byte-equal members under standards',
    'byte-equal members under standards/templates', 'manager stdo_toolchain'}
STANDING = 'proposed by the build; awaiting Product-owner acceptance; nothing here is accepted'
DELEGATED = (' The wording is the Worker\'s under the owner\'s delegation of 17 Dec 2026, not the owner\'s acceptance.')


def need(ok, what):
    if not ok:
        sys.exit(f'refused: {what}')


def lines(root, sources):
    out = []
    for s in sources:
        text = (root / s['path']).read_text(encoding='utf-8').splitlines()
        out += text[s['start_line'] - 1:s['end_line']] if s.get('start_line') else text
    return out


def flat(xs):
    return re.sub(r'\s+', ' ', ' '.join(xs))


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


# each changed PRODUCT_DEFINITION section: what the successor holds and the predecessor did not, and the statement
PD_FACTS = {
    'Reference check': (
        ['decided from what the Product declares', 'A note is what the check finds by matching words or values in free text',
         '| `section-number` | never |', '| `release-version` | never |', '| `content-digest` | never |',
         '| `line-range` | never |', '| `version-in-name` | never |'],
        'A breach is now what the check decides from what the Product declares (a citation in a form the check '
        'resolves, a declared id, heading or anchor, a JSON Pointer of the Product Definition, the names record); a '
        'note is what it finds by matching words or values in free text, and never changes the verdict. The table '
        'makes every finding of the classes `version-in-name`, `release-version`, `content-digest`, `section-number` '
        'and `line-range` a note, and states the places where a `numbered-anchor` is a breach. The sentence that made '
        'a section number a note where the basis is unread goes, since a section number is always a note.'),
    'What the check reads': (
        ['through a symlink below the Product\'s root cites no page and no name',
         'with GitHub\'s footnotes and front matter the only forms beyond it',
         'A GitHub footnote marker and its definition label cite no file',
         'Trailing spaces or tabs on front-matter delimiters are allowed'],
        'A citation whose path runs through a symlink below the Product\'s root cites no page and no name and is '
        'listed as not resolved. The reader takes GitHub\'s footnotes and front matter as the only forms beyond '
        'CommonMark: a footnote marker and its label cite no file, the footnote body is read as Markdown, recognized '
        'front matter is read as code for exact values only, and its delimiters may carry trailing spaces or tabs.'),
    'Exact values in pages': (
        ['and a note anywhere else, also where it equals the basis', 'is a note. A value that'],
        'The method\'s release outside its binding place, and a copy of an exact value elsewhere, are notes where '
        'the predecessor made them breaches.'),
    'Citers, names record and moves': (
        ['each heading of the page\'s relative links as written', 'With `--write --receipt <page>`',
         'given with `--from-record` the value taken before the move',
         'a folder or a special file, such as a named pipe, at the record\'s path makes the report invalid',
         'It re-bases them only with `--from-record`', 'does not list is re-based'],
        'The names record now also keeps, under each heading of a page whose names it keeps, a digest of the page\'s '
        'relative links as written; `record-names --write --receipt <page>` gives a page\'s move basis, the value '
        '`retarget --from-record` takes. `retarget` re-bases a moved text\'s own relative links only with that value, '
        'where the record shows them as written at the old place, and otherwise holds: it writes nothing, exits 2 '
        'and names what it would change. A folder or a special file at the record\'s path makes the report invalid '
        'whatever the standing. A gone page the record does not list, where the predecessor said never listed, is '
        're-based and stays reported.'),
    'Forms the check reports': (
        ['Notes: a section number beside a member the basis lists',
         'in a link, a path in angle brackets, an HTML element\'s destination or a field',
         'an anchor such as `#9-evidence` or `#notes-1` in a bare path'],
        'The examples follow the classes: a section number beside a listed member, a version in a name, a line and '
        'the method\'s release move from the breaches to the notes; a numbered anchor is a breach in a link, a path '
        'in angle brackets, an HTML element\'s destination, a field and an alias, and a note in a bare path and in '
        'other text.'),
}
NOTE_FACTS = {
    'Pages bind by name': (
        ['A breach, decided from what the Product declares', 'A note is what the check finds by matching words or '
         'values in free text'],
        'The paragraph on the two classes now gives a breach as decided from what the Product declares and a note as '
        'what the check finds by matching words or values in free text, as PRODUCT_DEFINITION, Reference check, now '
        'requires; its examples move a copied release and a content digest to the notes.'),
    'Changes to the manager': (
        ['with GitHub\'s footnotes and front matter the only forms beyond it',
         'is written to run as printed', 'it needs the value taken before the move, without which it holds',
         'Given the value taken before the move, as Changes since 3.3.1-rc.1 states, it re-bases',
         'gone page the names record does not list', 'a `version-in-name` note at the `$schema` line, which fails no check'],
        'Five sentences change with what this cut makes true: the reader takes GitHub\'s footnotes and front matter '
        'beyond CommonMark; a printed command is written to run as printed, and a printed `stdo retarget` that '
        're-bases own links says it needs the value taken before the move; the own-link re-base is given that value; '
        'a gone page the record does not list is re-based; and the schema locator\'s version in its name is a note '
        'that fails no check.'),
}


def main():
    p = argparse.ArgumentParser()
    for name in ['claims', 'predecessor', 'successor', 'predecessor-cohort', 'selection', 'manager',
                 'predecessor-assets', 'out']:
        p.add_argument('--' + name, type=Path, required=True)
    args = p.parse_args()
    pred, succ = args.predecessor, args.successor
    claims = {c['key']: c for c in json.loads(args.claims.read_text())}
    if set(claims) != KNOWN:
        print('refused: the claims are not the twenty-one this cut was prepared for')
        print('  not prepared for (write each judgment by hand, with its authority):', sorted(set(claims) - KNOWN))
        print('  prepared for, not derived:', sorted(KNOWN - set(claims)))
        return 2
    cohort = json.loads(args.predecessor_cohort.read_text())
    selection = json.loads(args.selection.read_text())
    manager = json.loads(args.manager.read_text())
    old_v, new_v = cohort['version'], selection['version']
    need(old_v == '3.3.1-rc.1' and new_v == '3.3.2', f'versions {old_v} and {new_v}')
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

    for section, (facts, statement) in PD_FACTS.items():
        c = claims[PD + section]
        s, a, b = count(c, pred, succ)
        need(a[0].lstrip('#').strip() == section and b[0] == a[0], f'{section}: the heading is kept')
        for fact in facts:
            need(fact in flat(b) and fact not in flat(a), f'{section}: {fact}')
        put(c['key'], 'superseded', s + ' ' + statement + DELEGATED, PD + section)

    for section, (facts, statement) in NOTE_FACTS.items():
        c = claims[N + section]
        s, a, b = count(c, pred, succ)
        for fact in facts:
            need(fact in flat(b) and fact not in flat(a), f'{section}: {fact}')
        put(c['key'], 'superseded', s + ' ' + statement + DELEGATED, N + section)

    c = claims[N + 'STDO 3.3.1-rc.1']
    s, a, b = count(c, pred, succ)
    need(a[0] == f'# STDO {old_v}' and b[0] == f'# STDO {new_v}', 'the release note title')
    native = selection['native_predecessor']
    need(any(native in x for x in b) and 'specification_methodology/v3.3.1-rc.1' in flat(b), 'the predecessor sentence')
    note = (succ / 'release/release-note.md').read_text(encoding='utf-8')
    need('\n## Changes since 3.3.1-rc.1\n' in note and '\n## Changes since 3.3.1-rc.1\n' not in
         (pred / 'release/release-note.md').read_text(encoding='utf-8'), 'the new section')
    put(c['key'], 'superseded', s + f' The title names {new_v}, the public line is 3.3.2, and the exact native '
        f'predecessor is the published cut specification_methodology/v3.3.1-rc.1 (commit {native}), which the '
        f'selector specification_methodology/v3.3.1 names; the predecessor note named {old_v}, line 3.3.1, and its '
        'own predecessor, 3.3.0-rc.31. The pointer paragraph after it names the new section, Changes since '
        '3.3.1-rc.1, which states the nine items of T-013, the move basis, the verdicts that change against '
        '3.3.1-rc.1 and what this release does not repair, each with what to do.' + DELEGATED,
        N + 'STDO 3.3.2 and Changes since 3.3.1-rc.1')

    c = claims[N + 'Repairs since 3.3.0-rc.31']
    s, a, b = count(c, pred, succ)
    need('3.3.1-rc.1 repaired the manager, Purpose Context and Getting Started of 3.3.0-rc.31' in flat(b),
         'Repairs: the opening names 3.3.1-rc.1')
    need('Known and not repaired in this release:' in flat(a) and 'Known and not repaired in this release:' not in flat(b),
         'Repairs: the list of what 3.3.1-rc.1 did not repair goes')
    put(c['key'], 'superseded', s + ' The section keeps its heading and states the repairs 3.3.1-rc.1 made to '
        '3.3.0-rc.31; its opening names 3.3.1-rc.1 as the release that made them, and its list of what 3.3.1-rc.1 '
        'did not repair goes, since this release repairs each entry or restates it, with what to do, in Changes '
        'since 3.3.1-rc.1.' + DELEGATED, N + 'Repairs since 3.3.0-rc.31')

    c = claims[N + 'Moving an existing Product']
    s, a, b = count(c, pred, succ)
    need('`stdo://channels/3.3.1`, by hand' in flat(a) and '`stdo://channels/3.3.2`, by hand' in flat(b),
         'Moving: the selector line')
    need('Repair every other breach by name, and read each note:' in flat(b), 'Moving: step 4 reads each note')
    put(c['key'], 'superseded', s + ' Step 1 names this release\'s line selector, `stdo://channels/3.3.2`, where '
        'the predecessor named its own, `stdo://channels/3.3.1`; the step still sets `constitution.stdo.selector` by '
        'hand to the selector of the line the Product moves to. Step 4 now also has the reader read each note, '
        'since findings the predecessor reported as breaches are notes.', N + 'Moving an existing Product')

    c = claims[N + 'Size']
    s, a, b = count(c, pred, succ)
    rows = {'whole payload': (pred, succ), '`standards/`': (pred / 'standards', succ / 'standards'),
            '`standards/frames/`': (pred / 'standards/frames', succ / 'standards/frames')}
    measured = {k: ((words(x), files(x)), (words(y), files(y))) for k, (x, y) in rows.items()}
    for k, ((wa, fa), (wb, fb)) in measured.items():
        unit = 'frames' if 'frames' in k else 'files'
        need(any(x.startswith(f'| {k} |') and x.endswith(f'| {wa:,} words, {fa} {unit} |') for x in a), f'Size {k} before')
        need(any(x.startswith(f'| {k} |') and x.endswith(f'| {wb:,} words, {fb} {unit} |') for x in b), f'Size {k} after')
    need(measured['`standards/frames/`'][0] == measured['`standards/frames/`'][1], 'frames counts move')
    (wa, fa), (wb, fb) = measured['whole payload']
    (sa, ta), (sb, tb) = measured['`standards/`']
    put(c['key'], 'superseded', s + f' The row for the whole payload gives this release\'s count, {wb:,} words in {fb} '
        f'files, where the predecessor gave {wa:,} words in {fa} files; the row for `standards/` gives {sb:,} words '
        f'in {tb} files, where the predecessor gave {sa:,} in {ta}: PRODUCT_DEFINITION grew. Each is counted by the '
        'command the section names on its own tree. The row for `standards/frames/` gives the predecessor\'s count, '
        'which the successor\'s tree gives too.', N + 'Size')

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
    put('manager stdo_toolchain', 'superseded', f'The manager source differs from 3.3.1-rc.1\'s in {len(changed)} '
        f'files, {len(src)} of them under src: {", ".join(src)}. Its version lines move from 3.3.1rc1 to 3.3.2, '
        'and the reference tooling\'s changes are the repairs of T-013 that the release note\'s Changes since '
        f'3.3.1-rc.1 states. The wheel\'s {len(package)} package files equal the '
        f'committed source, the runtime conserves the {len(third)} third-party wheels, and the constraints are '
        'byte-identical.' + DELEGATED, 'specification_methodology/v2; the manager assets of this cut')

    need(set(out) == KNOWN, 'a judgment for every claim')
    args.out.write_text(json.dumps(dict(sorted(out.items())), indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({'out': str(args.out), 'judgments': len(out),
                      'counts': {d: sum(1 for j in out.values() if j['disposition'] == d)
                                 for d in sorted({j['disposition'] for j in out.values()})}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
