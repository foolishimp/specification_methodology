#!/usr/bin/env python3
"""Write PREPUBLICATION_QUALIFICATION.json for 3.3.0-rc.9 from the command records in this directory.

usage: write_qualification.py

Every command recorded under the listed groups appears by name, exit code and the digest of its
output. A failed command is admitted only as a named earlier attempt with its rerun, as an
intended refusal, or as a named known difference with the passing command that establishes it; any
other failure stops the writer. rc.8 (from rc.7's writer): the groups `close` and `recipe` are added,
and KNOWN lists the two failures that are not refusals of the subject. rc.9 (from rc.8's writer): the group
`recipe-python` is added; KNOWN drops frame-tests-installed, which passes on the read-only install since the frame
tests copy a read-only tree writable (861d7a316), and adds the recipe home whose PATH holds only the system's tools,
where the recipe stops at its first python3.13. The status is the one the evidence supports:
identity and operation checks passed, nothing qualified. dispositions_record names the disposition
record by path and digest; the final mode of the cohort tool refuses unless that digest is the one of
the disposition record the publication decision accepts.
"""
import hashlib
import json
from pathlib import Path
import sys

W = Path(__file__).resolve().parent
GROUPS = ['method', 'close', 'manager-tests', 'native-commands', 'manager', 'install-1', 'install-2', 'cases',
          'recipe', 'recipe-python', 'bootstrap', 'dispositions', 'measures']
INTENDED_REFUSALS = {('cases', 'basis-check-wrong-digest'): 1, ('dispositions', 'derive-refuses-missing-judgment'): 2,
                     ('bootstrap', 'adopt-check-references-judged'): 1,
                     ('bootstrap', 'adopt-check-references-judged-text'): 1}
KNOWN = {
    ('recipe', '22-recipe-home-2'): (127, '23-recipe-home-3',
        'a finding, not a pass: with PATH=/usr/bin:/bin, the tools of a stock Mac, the recipe stops at its first '
        'python3.13 (command not found, exit 127; 12-interpreters-home-2), and the pages give no step that provides '
        'CPython 3.13; the same recipe completes when only python3.13 is added to PATH (23-recipe-home-3)'),
    ('recipe-python', 'system-python3-zip-strict'): (1, 'copy-and-basis-blocks-system-python',
        'the system Python 3.9.6 lacks zip(..., strict=True), as at rc.8; this cut\'s template-copy block no longer '
        'uses it, and the template-copy and basis blocks run under /usr/bin/python3'),
    ('dispositions', 'conserved-equal-freeze'): (1, 'conserved-equal-but-proof-record',
        'the two conserved-by-rule records differ only where each names the proof record of its own tree, whose '
        'contents differ only in their root path (proof-records-equal-but-root)')}
EARLIER_ATTEMPTS = {}
NOT_QUALIFIED = [
    'Frame qualification under EVALUATION, Frame qualification: every declaration stands "not qualified in this '
    'form" in the frame index.',
    'Any context index: the Purpose Context indexes of this cut are built on the installed cut and frozen in '
    'commit B, unassessed; this record does not check them.',
    'Any platform other than macOS arm64 with CPython 3.13.',
    'Network publication, the atomic ref transaction and public readback: none ran.',
    'The successor dispositions: each is proposed by the build; no Product-owner acceptance is recorded.',
    'Independent review of this exact cut.',
    'The companion archives of Purpose Context and STDO Skills: packaged from commit B; this record does not check '
    'them, and the final mode of the cohort tool binds them by digest.',
    'Whole-method qualification, human exact-cut acceptance and consumer adoption.']


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def outcome(group, row, occurrence, last):
    key, code = (group, row['name']), row['exit']
    if key in INTENDED_REFUSALS:
        return 'refused as intended' if code == INTENDED_REFUSALS[key] else None
    if key in KNOWN:
        return f'known difference, established by {KNOWN[key][1]}: {KNOWN[key][2]}' if code == KNOWN[key][0] else None
    if (group, row['name'], occurrence) in EARLIER_ATTEMPTS:
        return EARLIER_ATTEMPTS[(group, row['name'], occurrence)] if code != 0 and not last else None
    return 'passed' if code == 0 and last else None


def main():
    checks = []
    for group in GROUPS:
        commands = W / group / 'COMMANDS.json'
        rows = json.loads(commands.read_text())
        seen = {}
        for i, row in enumerate(rows):
            occurrence = seen.get(row['name'], 0)
            seen[row['name']] = occurrence + 1
            last = all(r['name'] != row['name'] for r in rows[i + 1:])
            got = outcome(group, row, occurrence, last)
            if got is None:
                print(f'refused: {group}/{row["name"]} exited {row["exit"]} without a recorded reason')
                return 2
            out = W / group / f'{row["name"]}.stdout'
            stdout = {'path': str(out), 'sha256': sha(out)}
            if not last:
                stdout['standing'] = 'the output of the later row of the same name, which replaced this one\'s'
            checks.append({'group': group, 'name': row['name'], 'exit': row['exit'], 'outcome': got,
                           'stdout': stdout})
        checks.append({'group': group, 'commands': {'path': str(commands), 'sha256': sha(commands)}})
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
                   'it leases is read immediately before prepare (releases/3.3.0-rc.9/tools/ref_transaction.py).']}
    out = W / 'PREPUBLICATION_QUALIFICATION.json'
    out.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps({'out': str(out), 'sha256': sha(out), 'status': value['status'],
                      'commands': sum(1 for c in checks if 'name' in c)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
