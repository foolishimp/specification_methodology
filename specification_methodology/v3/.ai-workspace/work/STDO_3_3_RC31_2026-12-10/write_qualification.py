#!/usr/bin/env python3
"""Write PREPUBLICATION_QUALIFICATION.json for 3.3.0-rc.31 from the command records in this directory.

usage: write_qualification.py

Every command recorded under the listed groups appears by name, exit code and the digest of its
output. A failed command is admitted only as an intended refusal, as a listing whose exit names that
it listed something, or as a named known difference with the passing command that establishes it; any
other failure stops the writer. rc.31: rc.30's writer with the version moved and the derivation's refusal of
rc.30's own judgments in place of rc.29's (s10 moved one candidate on); every other group, intended refusal,
listing and known difference is rc.30's. rc.30: rc.29's writer with the version moved, the group `moved-lines` added (a
Product governed on 3.1.0 moved to this cut from another version line in a store that lacks its current basis)
with its one intended refusal, the adoption dry run before step 1's sync, and the derivation's refusal of rc.29's
own judgments added as an intended refusal; every other group, intended refusal, listing and known difference is
rc.29's. rc.29: rc.28's writer with the version moved; every group, intended refusal,
listing and known difference is rc.28's. rc.28: rc.27's writer with the version moved; every group, intended refusal,
listing and known difference is rc.27's. rc.27: rc.26's writer with the version moved; every group, intended refusal,
listing and known difference is rc.26's. rc.26: rc.25's writer with the version moved; every group, intended refusal,
listing and known difference is rc.25's. rc.25: rc.24's writer with the version moved; every group, intended refusal,
listing and known difference is rc.24's. rc.24: rc.23's writer with the version moved; every group, intended refusal,
listing and known difference is rc.23's. rc.23: rc.22's writer with the version moved; every group, intended refusal,
listing and known difference is rc.22's. rc.22: rc.21's writer with the version moved; every group, intended refusal,
listing and known difference is rc.21's. rc.21: rc.20's writer with the version moved; every group, intended refusal,
listing and known difference is rc.20's. rc.20: rc.19's writer with the version moved; every group, intended refusal,
listing and known difference is rc.19's. rc.19: rc.18's writer with the version moved; every group, intended refusal,
listing and known difference is rc.18's. rc.18: rc.17's writer with the version moved; every group, intended refusal,
listing and known difference is rc.17's. rc.17: rc.16's writer with the version moved; every group, intended refusal,
listing and known difference is rc.16's. rc.16: rc.15's writer with the version moved; every group, intended refusal,
listing and known difference is rc.15's. rc.15: rc.14's writer with the version moved; every group, intended refusal,
listing and known difference is rc.14's. rc.14: rc.13's writer with the version moved; every group, intended refusal,
listing and known difference is rc.13's. rc.13: rc.12's writer with the version moved; every group, intended refusal,
listing and known difference is rc.12's. rc.12: rc.11's writer with the version moved; every group, intended refusal,
listing and known difference is rc.11's, and the rc.12 records exit as rc.11's did. rc.11 (from rc.10's writer, the second recut on the freeze d35284567):
the groups `moved-rc10` (install check 4, a Product adopted on rc.10), `agent-route` (install check 1's
agent route) and `repairs` (the checks after the cut from the installed store) are added; the bootstrap,
moved and agent-route stops that name `stdo record-names` where a predicate has no names record, the
moved-rc10 checks before its names record is written, and the repairs group's three refusals are
intended refusals; the two `changed-files` listings are listings; the system-tools home of the recipe
is clean (s0 gives the system-Python diagnostic its own home), so rc.10's home 2b and its two entries
are gone, and its stop is now the first line of Prerequisites, which names the interpreter and where to
get it; the moved group's earlier attempt of rc.10 is gone. The status is the one the evidence
supports: identity and operation checks passed, nothing qualified. dispositions_record names the
disposition record by path and digest; the final mode of the cohort tool refuses unless that digest is
the one of the disposition record the publication decision accepts.
"""
import hashlib
import json
from pathlib import Path
import sys

W = Path(__file__).resolve().parent
GROUPS = ['method', 'close', 'manager-tests', 'native-commands', 'manager', 'install-1', 'install-2', 'cases',
          'recipe', 'recipe-python', 'recipe-python-manager', 'bootstrap', 'moved', 'moved-rc10', 'moved-lines',
          'agent-route',
          'repairs', 'dispositions', 'measures']
NAMES_RECORD = 'a predicate with no names record stops (exit 2) and names `stdo record-names ... --write`, as ' \
               'PRODUCT_DEFINITION, Reference check says'
INTENDED_REFUSALS = {
    ('cases', 'basis-check-wrong-digest'): (1, 'a wrong manifest digest is refused'),
    ('dispositions', 'derive-refuses-missing-judgment'): (2, 'a derivation with one judgment missing is refused and '
                                                              'writes nothing'),
    ('dispositions', 'derive-refuses-rc30-judgments'): (2, 'a derivation with rc.30\'s own judgments is refused by '
                                                            'step7b/byte_claims.py and writes nothing: on this tree '
                                                            '76 byte claims fail, the 74 sentences that state the '
                                                            'text of a cited element or part (A3 of the review of '
                                                            'rc.30) and the two plugin manifests\' claims, which '
                                                            'name 3.3.0-rc.30'),
    ('bootstrap', 'adopt-check-references-before-names-record'): (2, NAMES_RECORD),
    ('bootstrap', 'adopt-check-references-judged'): (1, 'the predicate refuses the fixture\'s unrepaired pages'),
    ('bootstrap', 'adopt-check-references-judged-text'): (1, 'the predicate refuses the fixture\'s unrepaired pages'),
    ('moved', 'step5-check-references-before-names-record'): (2, NAMES_RECORD),
    ('moved-rc10', 'step2-check-references-measured'): (2, NAMES_RECORD + '; the Product records adoption already'),
    ('moved-rc10', 'step2-check-references-measured-text'): (2, NAMES_RECORD + '; the Product records adoption '
                                                                 'already'),
    ('moved-rc10', 'steps3-4-check-references-after-edits'): (2, NAMES_RECORD + '; the Product records adoption '
                                                                  'already'),
    ('moved-lines', 'negative-adopt-before-sync'): (2, 'the adoption dry run before step 1\'s sync is refused in a '
                                                       'store that lacks the Product\'s current basis, naming it: '
                                                       '"STDO release is not installed: v3.1.0-rc.3"'),
    ('agent-route', '22-move-located-check'): (1, 'the predicate reports the moved page\'s citers, the definition\'s '
                                                  'fields among them, and names `stdo retarget`'),
    ('agent-route', '35-move-cited-check'): (2, 'the predicate reports the moved page\'s citers and names '
                                                '`stdo retarget`; the report is invalid because the names record '
                                                'does not yet hold the moved page\'s names, and it names '
                                                '`stdo record-names ... --write`'),
    ('agent-route', '51-add-check-names-record-forgotten'): (2, NAMES_RECORD),
    ('repairs', 'verify-uri-wrong-digest'): (1, 'a wrong manifest digest is refused'),
    ('repairs', 'verify-uri-member-refused'): (2, 'a basis URI that names a member, not a release root, is refused'),
    ('repairs', 'acquisition-call-failed-basis'): (1, 'the reader refuses a basis that fails verification and '
                                                      'returns no section'),
}
LISTINGS = {
    ('moved', 'changed-files'): (1, 'diff -rq exits 1 when it lists differences: the files the move changed'),
    ('moved-rc10', 'changed-files'): (1, 'diff -rq exits 1 when it lists differences: the files the move changed'),
}
KNOWN = {
    ('recipe', '22-recipe-home-2'): (1, '23-recipe-home-3',
        'a finding of where the recipe stops, not a pass: with PATH=/usr/bin:/bin, the tools of a stock Mac, on a '
        'home checked empty (12-home-empty), the first line Prerequisites runs stops the recipe because no '
        'python3.13 is on PATH, with a message that names CPython 3.13 and where to get it (the python.org '
        'installer, Homebrew, uv or pyenv), before any download or install; the same recipe completes when only '
        'python3.13 is added to PATH (23-recipe-home-3)'),
    ('recipe-python-manager', 'offline-install'): (1, 'venv-python-version',
        'under the system Python 3.9.6 the manager runtime\'s offline install by hash refuses, "No matching '
        'distribution found for rpds-py==2026.9.1": the environment is the system Python\'s (venv-python-version) and the '
        'runtime holds CPython 3.13 wheels, as Prerequisites says; '
        'only the template-copy and basis blocks run under the system Python (recipe-python)'),
    ('recipe-python', 'system-python3-zip-strict'): (1, 'copy-and-basis-blocks-system-python',
        'the system Python 3.9.6 lacks zip(..., strict=True), as at rc.8; this cut\'s template-copy block does not '
        'use it, and the template-copy and basis blocks run under /usr/bin/python3'),
    ('dispositions', 'conserved-equal-freeze'): (1, 'conserved-equal-but-proof-record',
        'the two conserved-by-rule records differ only where each names the proof record of its own tree, whose '
        'contents differ only in their root path (proof-records-equal-but-root)')}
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
    'The Products moved from rc.7 and rc.10 and from 3.1.0 across version lines, and the Product the agent route '
    'changed: copies in this cut\'s '
    'directory, moved by the recorded hand edits and commands; no other Product is moved.',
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
                   'it leases is read immediately before prepare (releases/3.3.0-rc.31/tools/ref_transaction.py).']}
    out = W / 'PREPUBLICATION_QUALIFICATION.json'
    out.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps({'out': str(out), 'sha256': sha(out), 'status': value['status'],
                      'commands': sum(1 for c in checks if 'name' in c)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
