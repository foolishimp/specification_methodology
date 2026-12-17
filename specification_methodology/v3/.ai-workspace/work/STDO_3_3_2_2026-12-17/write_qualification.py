#!/usr/bin/env python3
"""Write PREPUBLICATION_QUALIFICATION.json for 3.3.2 from the command records in this directory (T-013 Grant B; port
of 3.3.1-rc.1's write_qualification.py).

usage: write_qualification.py

Every command recorded under the listed groups appears by name, exit code and the digest of its output. A failed
command is admitted only as an intended refusal or as a named known difference with the passing command that
establishes it; any other failure stops the writer. Every path the record names is relative to this directory, the
cut's records folder: the command records themselves are moved out of the repository before the carrier commit, and
the record names no path of the building machine. The groups are those this cut runs (scripts/cut/phase.sh of the
cut's preparation): the construction groups (method, manager-tests, close, native-commands, manager, install-1,
install-2, installed-check, dispositions), Purpose Context's (index, pc-commit-b, companions/runs), New Project's
recipe on two clean homes with the Monitor block (recipe), the agent route on the Product the recipe left, each move
with the value taken before it (agent-route), the moves of MIGRATION.md (moved-from-331: a Product on 3.3.1-rc.1 and
one on 3.3.0-rc.31; moved-lines: a Product on 3.1.0), MIGRATION.md's reason for writing the names record first
(names-record), the verdicts that change against 3.3.1-rc.1 (verdicts), the move basis and the installed flow
(move-basis), the comparison with the predecessor (compare), the final checks (final) and the whole manager suite
(manager-suite). 3.3.1-rc.1's licence-bom group is not run: its verdict is 3.3.1-rc.1's own repair.
"""
import hashlib
import json
from pathlib import Path
import sys

W = Path(__file__).resolve().parent
GROUPS = ['method', 'manager-tests', 'close', 'native-commands', 'manager', 'install-1', 'install-2',
          'installed-check', 'dispositions', 'index', 'pc-commit-b', 'companions/runs', 'recipe',
          'agent-route', 'moved-from-331', 'names-record', 'verdicts', 'move-basis', 'moved-lines', 'compare',
          'final', 'manager-suite']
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
    ('names-record', 'cut-check-not-current'): (2, 'a names record 3.3.1-rc.1\'s manager wrote, on a page whose front '
                                                   'matter delimiters carry trailing spaces, is not current to this '
                                                   'manager, which names `stdo record-names ... --write`'),
    ('verdicts', 'scan-pred-check'): (1, '3.3.1-rc.1\'s manager reports a section number in prose as a breach, '
                                         'which this manager reports as a note'),
    ('verdicts', 'footnote-pred-check'): (1, '3.3.1-rc.1\'s manager reports a GitHub footnote as a dead citation of '
                                             'the file `Ibid.`'),
    ('verdicts', 'field-anchor-cut-check'): (1, 'the anchor of a heading whose words another heading of its page '
                                                'holds, in a Product Definition field, is a `numbered-anchor` breach, '
                                                'where 3.3.1-rc.1 reported none'),
    ('verdicts', 'record-folder-cut-check'): (2, 'a folder at the names record\'s path makes the report invalid on a '
                                                 'Product that has not recorded adoption, naming what stands there'),
    ('verdicts', 'own-links-cut-retarget'): (2, 'a move that re-bases the moved page\'s own links, given no value, '
                                                'holds `no-value` and writes nothing, where 3.3.1-rc.1 wrote it'),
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
    'The moved Products: a copy of the Product 3.3.1-rc.1\'s cut moved to 3.3.1-rc.1, moved by MIGRATION.md, From '
    '3.3.1-rc.1, a copy of a Product on 3.3.0-rc.31, moved by From 3.3.0-rc.31 (moved-from-331), and a Product made '
    'from the 3.1.0-rc.3 templates, moved by From a 3.1 release (moved-lines); no other Product is moved.',
    'The large Product: the check on a disposable copy of stdo_representation is evidence of this cut\'s preparation, '
    'outside this record.',
    'Whole-method qualification, human exact-cut acceptance and consumer adoption.']


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def rel(path):
    return Path(path).relative_to(W).as_posix()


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
                           'stdout': {'path': rel(out), 'sha256': sha(out)}})
        checks.append({'group': group, 'commands': {'path': rel(commands), 'sha256': sha(commands)}})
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
        'scope_record': {'path': 'PREPUBLICATION.md', 'sha256': sha(W / 'PREPUBLICATION.md')},
        'dispositions_record': {'path': 'PREDECESSOR_DISPOSITIONS.json',
                                'sha256': sha(W / 'PREDECESSOR_DISPOSITIONS.json')},
        'qualified_files': [],
        'records_checked': [{'path': f, 'sha256': sha(W / f)} for f in
                            ['PREDECESSOR_DISPOSITIONS.json', 'INSTALLS.json', 'ASSETS.json',
                             'native/NATIVE.json', 'method/NATIVE_READY_INVENTORY.json', 'method/PACKAGE_CHECK.json']],
        'checks': checks,
        'not_qualified': NOT_QUALIFIED,
        'limits': ['The status supports only that the listed checks ran with the listed outcomes; it is not '
                   'qualified-for-declared-prepublication-claims.',
                   'expected_remote_main is null: the ref transaction carries main to commit B, and the remote main '
                   'it leases is read immediately before prepare (releases/3.3.2/tools/ref_transaction.py).',
                   'Every path is relative to the records folder that holds this record.']}
    out = W / 'PREPUBLICATION_QUALIFICATION.json'
    out.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps({'out': rel(out), 'sha256': sha(out), 'status': value['status'],
                      'commands': sum(1 for c in checks if 'name' in c)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
