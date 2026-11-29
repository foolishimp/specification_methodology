#!/usr/bin/env python3
"""Write PREPUBLICATION_QUALIFICATION.json for 3.3.0-rc.3 from the command records in this directory.

usage: write_qualification.py

Every command recorded under the listed groups appears by name, exit code and the digest of its
output. A failed command is admitted only as a named earlier attempt with its rerun, or as an
intended refusal; any other failure stops the writer. The status is the one the evidence supports:
identity and operation checks passed, nothing qualified. dispositions_record names the disposition
record by path and digest; the final mode of the cohort tool refuses unless that digest is the one of
the disposition record the publication decision accepts.
"""
import hashlib
import json
from pathlib import Path
import sys

W = Path(__file__).resolve().parent
GROUPS = ['method', 'native-commands', 'manager', 'install-1', 'install-2', 'cases', 'dispositions', 'measures']
INTENDED_REFUSALS = {('cases', 'basis-check-wrong-digest'): 1, ('dispositions', 'derive-refuses-missing-judgment'): 2}
FETCH_DEPENDENTS = ['cut-repo-refs', 'cut-repo-commits', 'cut-repo-tip', 'cut-repo-tag', 'export-cut', 'check-frames',
                    'check-links']
NOT_QUALIFIED = [
    'Frame qualification under EVALUATION section 7: every declaration stands "not qualified in this form" in the '
    'frame index.',
    'Any context index: none binds the native source of this cut.',
    'Any platform other than macOS arm64 with CPython 3.13.',
    'Network publication, the atomic ref transaction and public readback: none ran.',
    'The successor dispositions: each is proposed by the build; no Product-owner acceptance is recorded.',
    'Independent review of this exact cut.',
    'The companions Purpose Context and STDO Skills: not packaged.',
    'Whole-method qualification, human exact-cut acceptance and consumer adoption.']


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def outcome(group, row):
    key, name, code = (group, row['name']), row['name'], row['exit']
    if key in INTENDED_REFUSALS:
        return 'refused as intended' if code == INTENDED_REFUSALS[key] else None
    if group == 'native-commands' and name == 'cut-repo-fetch':
        return 'failed: the tag name lost its separator to a shell modifier; superseded by its rerun cut-repo-fetch-2'
    if group == 'native-commands' and name in FETCH_DEPENDENTS:
        return f'ran on the absent result of the failed fetch (exit {code}); superseded by its rerun {name}-2'
    if group == 'cases' and name in ('basis-check', 'status-verify-for-size'):
        return f'failed: the fixture named the rc.2 schema; superseded by its rerun {name}-2'
    if group == 'dispositions' and name in ('derive', 'derive-2', 'derive-3'):
        return f'passed; its output was replaced by derive-4 (exit {code})' if code == 0 else None
    if group == 'method' and name == 'cohort-tool-tests':
        return (f'passed on the cohort tool before package 1J; superseded by cohort-tool-tests-2 (exit {code})'
                if code == 0 else None)
    if group == 'method' and name == 'cohort-tool-tests-2':
        return (f'passed on the cohort tool of package 1J; superseded by cohort-tool-tests-3 (exit {code})'
                if code == 0 else None)
    return 'passed' if code == 0 else None


def main():
    checks = []
    for group in GROUPS:
        commands = W / group / 'COMMANDS.json'
        for row in json.loads(commands.read_text()):
            got = outcome(group, row)
            if got is None:
                print(f'refused: {group}/{row["name"]} exited {row["exit"]} without a recorded reason')
                return 2
            out = W / group / f'{row["name"]}.stdout'
            checks.append({'group': group, 'name': row['name'], 'exit': row['exit'], 'outcome': got,
                           'stdout': {'path': str(out), 'sha256': sha(out)}})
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
                            ['PREDECESSOR_DISPOSITIONS.json', 'COMPANIONS.json', 'INSTALLS.json', 'ASSETS.json',
                             'native/NATIVE.json', 'method/NATIVE_READY_INVENTORY.json', 'method/PACKAGE_CHECK.json']],
        'checks': checks,
        'not_qualified': NOT_QUALIFIED,
        'limits': ['The status supports only that the listed checks ran with the listed outcomes; it is not '
                   'qualified-for-declared-prepublication-claims.',
                   'expected_remote_main is null: whether the transaction carries main is an open question of the '
                   'ref plan.']}
    out = W / 'PREPUBLICATION_QUALIFICATION.json'
    out.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps({'out': str(out), 'sha256': sha(out), 'status': value['status'],
                      'commands': sum(1 for c in checks if 'name' in c)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
