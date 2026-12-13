#!/usr/bin/env python3
"""Write PREPUBLICATION_QUALIFICATION.json for 3.3.1-rc.1 from the command records in this directory.

usage: write_qualification.py

Every command recorded under the listed groups appears by name, exit code and the digest of its output. A failed
command is admitted only as an intended refusal or as a named known difference with the passing command that
establishes it; any other failure stops the writer. 3.3.1-rc.1: the writer of 3.3.0-rc.31 (records commit
c9b3a7729) with the version moved and the groups this cut runs (scripts/cut/phase.sh of the cut's preparation): the
construction groups (method, manager-tests, close, native-commands, manager, install-1, install-2, installed-check,
dispositions), Purpose Context's (index, pc-commit-b, companions/runs; none at the freeze, where its public manifest
is stale until the index step regenerates it), New Project's recipe on two clean
homes with the Monitor block (recipe), rc.31's agent route on the Product the recipe left (agent-route; its three
intended refusals are rc.31's), the two moves of MIGRATION.md (moved-from-rc31, a Product on the published
3.3.0-rc.31; moved-lines, a Product on 3.1.0, whose adoption before sync is refused as at rc.31), the comparison with
the predecessor (compare), the final checks (final), MIGRATION.md's reason for writing the names record first
(names-record), the verdict a package manifest with a byte order mark changes (licence-bom) and the whole manager
suite (manager-suite). rc.31's groups for
the Products moved from rc.7 and rc.10, the recipe home without python3.13, bootstrap, the repairs and the probes are
not run by this cut (CUT_PLAN.md, Decisions), so their refusals, listings and known differences are gone. The
derivation's refusal of a missing judgment stays; the public manifest's two stale checks, after the indexes are rebuilt
and after the companions' pages, are known differences established by the check after each regeneration.
"""
import hashlib
import json
from pathlib import Path
import sys

W = Path(__file__).resolve().parent
GROUPS = ['method', 'manager-tests', 'close', 'native-commands', 'manager', 'install-1', 'install-2',
          'installed-check', 'dispositions', 'index', 'pc-commit-b', 'companions/runs', 'recipe',
          'agent-route', 'moved-from-rc31', 'names-record', 'licence-bom', 'moved-lines', 'compare', 'final',
          'manager-suite']
NAMES_RECORD = 'a predicate with no names record stops (exit 2) and names `stdo record-names ... --write`, as ' \
               'PRODUCT_DEFINITION, Reference check says'
INTENDED_REFUSALS = {
    ('agent-route', '22-move-located-check'): (1, 'the predicate reports the moved page\'s citers, the definition\'s '
                                                  'fields among them, and names `stdo retarget`'),
    ('agent-route', '35-move-cited-check'): (2, 'the predicate reports the moved page\'s citers and names '
                                                '`stdo retarget`; the report is invalid because the names record '
                                                'does not yet hold the moved page\'s names, and it names '
                                                '`stdo record-names ... --write`'),
    ('agent-route', '51-add-check-names-record-forgotten'): (2, NAMES_RECORD),
    ('dispositions', 'derive-refuses-missing-judgment'): (2, 'a derivation with one judgment missing is refused and '
                                                              'writes nothing'),
    ('names-record', 'cut-check-not-current'): (2, 'a names record 3.3.0-rc.31\'s manager wrote is not current to this '
                                                   'manager, which names `stdo record-names ... --write`'),
    ('licence-bom', 'rc31-check-checks-the-licence'): (1, '3.3.0-rc.31\'s manager cannot parse a package manifest '
                                                         'that opens with a byte order mark, so it checks the licence '
                                                         'beside it as the Product\'s own page and reports its breach'),
    ('moved-lines', 'negative-adopt-before-sync'): (2, 'the adoption dry run before step 1\'s sync names the basis '
                                                       'the selected store lacks, v3.1.0-rc.3'),
}
LISTINGS = {}
KNOWN = {
    ('index', '09-public-manifest-check-before'): (1, '11-public-manifest-check-after',
        'the two release indexes are rebuilt on this cut (p3), so the public manifest is stale until it is '
        'regenerated (10-public-manifest-regenerate); the check after it passes'),
    ('index', '13-public-manifest-check-after-pages'): (1, '15-public-manifest-check-final',
        "the companions' pages name this cut after p5-pages.py, so the public manifest is stale until it is "
        'regenerated (14-public-manifest-regenerate-after-pages); the final check passes'),
}
NOT_QUALIFIED = [
    'Frame qualification under EVALUATION, Frame qualification: every declaration stands "not qualified in this '
    'form" in the frame index.',
    'Any context index: the Purpose Context indexes of this cut are built on the installed cut and frozen in '
    'commit B, unassessed; this record does not check them.',
    'Any platform other than macOS arm64 with CPython 3.13, and the manager on any other interpreter.',
    'Network publication, the atomic ref transaction and public readback: none ran.',
    'The successor dispositions: each is proposed by the build; no Product-owner acceptance is recorded.',
    'Independent review of this exact cut.',
    'The companion archives of Purpose Context and STDO Skills: packaged from commit B; this record does not check '
    'them, and the final mode of the cohort tool binds them by digest.',
    'The moved Products: a copy of the Product 3.3.0-rc.31 moved there from 3.1.0, moved by MIGRATION.md, From '
    '3.3.0-rc.31 (moved-from-rc31), and a Product made from the 3.1.0-rc.3 templates, moved by From a 3.1 release '
    '(moved-lines); no other Product is moved.',
    'Whole-method qualification, human exact-cut acceptance and consumer adoption.']


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def outcome(group, row, last):
    key, code = (group, row['name']), row['exit']
    if not last:
        return None
    if key in INTENDED_REFUSALS:
        want, why = INTENDED_REFUSALS[key]
        return f'refused as intended: {why}' if code == want else None
    if key in LISTINGS:
        want, why = LISTINGS[key]
        return f'listed: {why}' if code == want else None
    if key in KNOWN:
        return f'known difference, established by {KNOWN[key][1]}: {KNOWN[key][2]}' if code == KNOWN[key][0] else None
    return 'passed' if code == 0 else None


def main():
    checks = []
    for group in GROUPS:
        commands = W / group / 'COMMANDS.json'
        rows = json.loads(commands.read_text())
        for i, row in enumerate(rows):
            last = all(r['name'] != row['name'] for r in rows[i + 1:])
            got = outcome(group, row, last)
            if got is None:
                print(f'refused: {group}/{row["name"]} exited {row["exit"]} without a recorded reason')
                return 2
            out = W / group / f'{row["name"]}.stdout'
            checks.append({'group': group, 'name': row['name'], 'exit': row['exit'], 'outcome': got,
                           'stdout': {'path': str(out), 'sha256': sha(out)}})
        checks.append({'group': group, 'commands': {'path': str(commands), 'sha256': sha(commands)}})
    for (group, name) in [*INTENDED_REFUSALS, *LISTINGS, *KNOWN]:
        if not any(c.get('group') == group and c.get('name') == name for c in checks):
            print(f'refused: {group}/{name} is named here and was not run')
            return 2
    for (group, name), (_, established_by, _) in KNOWN.items():
        if not any(c.get('group') == group and c.get('name') == established_by and c['outcome'] == 'passed'
                   for c in checks):
            print(f'refused: {group}/{name} is established by {established_by}, which did not pass')
            return 2
    native = json.loads((W / 'native/NATIVE.json').read_text())
    value = {
        'kind': 'stdo.prepublication-qualified-subjects/1',
        'status': 'identity-and-operation-checks-passed-not-qualified',
        'native': native['native_commit'], 'tag_object': native['tag_object'], 'source': native['source_commit'],
        'expected_remote_main': None,
        'scope_record': {'path': str(W / 'PREPUBLICATION.md'), 'sha256': sha(W / 'PREPUBLICATION.md')},
        'dispositions_record': {'path': str(W / 'PREDECESSOR_DISPOSITIONS.json'),
                                'sha256': sha(W / 'PREDECESSOR_DISPOSITIONS.json')},
        'qualified_files': [],
        'records_checked': [{'path': str(W / f), 'sha256': sha(W / f)} for f in
                            ['PREDECESSOR_DISPOSITIONS.json', 'INSTALLS.json', 'ASSETS.json',
                             'native/NATIVE.json', 'method/NATIVE_READY_INVENTORY.json', 'method/PACKAGE_CHECK.json']],
        'checks': checks,
        'not_qualified': NOT_QUALIFIED,
        'limits': ['The status supports only that the listed checks ran with the listed outcomes; it is not '
                   'qualified-for-declared-prepublication-claims.',
                   'expected_remote_main is null: the ref transaction carries main to commit B, and the remote main '
                   'it leases is read immediately before prepare (releases/3.3.1-rc.1/tools/ref_transaction.py).']}
    out = W / 'PREPUBLICATION_QUALIFICATION.json'
    out.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps({'out': str(out), 'sha256': sha(out), 'status': value['status'],
                      'commands': sum(1 for c in checks if 'name' in c)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
