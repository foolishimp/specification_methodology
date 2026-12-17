"""The authority each judged disposition of STDO 3.3.2 stands on, against its exact predecessor, the published cut
3.3.1-rc.1 (T-013 Grant B; port of 3.3.1-rc.1's claim_authority.py).

The four kinds of T-009's table, written as the opening words of a claim's `authority`: "rule of the method: MEMBER,
Heading"; "owner decision: TICKET, row"; "mechanical fact: ..."; and "no rule or recorded decision found: for the
owner; ...". This cut adds a fifth, "owner delegation, not acceptance: ...": the owner's direction of 17 Dec 2026, as
the Executive relays it in T-013's grants, which gives the Worker the fixes and the release and which no row of T-013
records yet. A claim that stands on it is realised under that delegation and awaits the owner's acceptance; the
record pages say so, and OPEN_FOR_OWNER lists each such claim. Nothing here is the owner's acceptance.

The claims are the members the cut changes (the two plugin manifests, the leaf sections of PRODUCT_DEFINITION's
Reference check that the requirement changes touch, and the sections of the release note), the predecessor cohort's
two companions and its edges, the byte-equal member groups and the manager. Each change traces to ticket T-013,
which the owner admitted on 14 Dec 2026 ("go", row 1); rows 2 to 7 record the repairs, and the delegation covers the
closing repairs after row 7 (Grant A, `759010b43` to `0ef3deafb`). The version 3.3.2 is the ticket's own (its title).

The table is read in order: PATTERNS over the claim's kind and disposition, then KEYS by claim key. A claim neither
reaches has no authority, and derive_dispositions.py refuses it. RULES lists every rule a kind 1 authority cites and
PLACES the words that locate each owner decision in its ticket; check() verifies both and returns the failures."""
import re
from pathlib import Path

RULE, DECISION, FACT = 'rule of the method: ', 'owner decision: ', 'mechanical fact: '
OWNER = 'no rule or recorded decision found: for the owner'
DELEGATED = 'owner delegation, not acceptance: '

T013_1 = DECISION + 'T-013, row 1 (14 Dec, the owner admitted STDO 3.3.2: "go")'
T013_REPAIRS = ('T-013, rows 2 to 5 (items 1, 2, 4 and 5 built; item 5 on the owner\'s ruling of 13 Dec, "notes", '
                'T-012 row 2); row 6 (the owner\'s "go" of 15 Dec and "continue iterating towards completion": items '
                '6 to 8); row 7 (the owner\'s "use our own STDO triage methodology to root cause and reenter bugs at '
                'the appropriate ranking": the move basis and item 3 re-entered as requirement_reprice, item 9 as '
                'design_reframe; the wording proposed, unaccepted)')
DELEGATION = ('the owner, 17 Dec 2026, as the Executive relays it in T-013 Grants A and B: "i\'m giving you authority '
              'to fix the current known issues and anything short of a p1 or p2 to fix those and then build a release, '
              'test deplay a release, push a release"; realised as delegated technical choices; no row of T-013 records '
              'it, and the owner has not accepted the requirement wording')
# each T-013 row's commits, as the row's own words give them: an id it names, or the range its words describe (row 6:
# the demonstration build at 5863c14d1 and "17 local commits end at 1846c7d2f" after 1beed1f0b; row 7: the three fixes
# it names and the two design commits between them, 1846c7d2f to 759010b43). DELEGATED_RANGE is the closing repairs of
# Grant A, after row 7.
ROW_RANGES = {6: [('1c2204d26', '5863c14d1'), ('5863c14d1', '1beed1f0b'), ('1beed1f0b', '1846c7d2f')],
              7: [('1846c7d2f', '759010b43')]}
DELEGATED_RANGE = ('759010b43', '0ef3deafb')
P4 = (DECISION + "T-008, decision P4 (Skills and Purpose Context released with the constitution, each separately "
      "packaged)")
CONS = RULE + 'RELEASE, Successor baseline conservation'
NAMING = RULE + 'RELEASE, Naming'
STABLE = RULE + 'RELEASE, Immutable stable publication'
BYTES = FACT + 'each member is byte-identical (equal SHA-256 on both sides)'
VERSION = (FACT + 'only the version string differs, to the version T-013 sets (its title, STDO 3.3.2, a stable cut by '
           'RELEASE, Immutable stable publication); every other byte is equal')
SIZE = FACT + 'each count is the section\'s own command run on the tree it describes'
REQUIREMENT = (DELEGATED + DELEGATION + '; the change: ' + T013_REPAIRS + '; and Grant A\'s closing repairs CR-1 to CR-5 '
               'and DECISIONS 4-K, 6-a and 7')
NOTE = (DELEGATED + DELEGATION + '; the note states this cut and its changes against 3.3.1-rc.1, as ' +
        CONS.removeprefix(RULE) + ' and ' + STABLE.removeprefix(RULE) + ' ask; ' + T013_1.removeprefix(DECISION))

PATTERNS = [  # (kind of claim or None, disposition or None, authority)
    ('byte-equal members', 'conserved', BYTES),
    ('cohort member', 'conserved', P4),
    ('cohort relation', 'conserved', P4),
]
PD, N = 'standards/PRODUCT_DEFINITION.md, ', 'release/release-note.md, '
KEYS = {
    'plugins/spec/.claude-plugin/plugin.json': VERSION,
    'plugins/spec/.codex-plugin/plugin.json': VERSION,
    'manager stdo_toolchain': DELEGATED + DELEGATION + '; the repairs: ' + T013_REPAIRS + '; ' + T013_1.removeprefix(DECISION),
    N + 'Size': SIZE,
}
# each changed leaf section of PRODUCT_DEFINITION's Reference check
for section in ('Reference check', 'What the check reads', 'Exact values in pages', 'Citers, names record and moves',
                'Forms the check reports'):
    KEYS[PD + section] = REQUIREMENT
# each changed section of the release note but Size, keyed by its predecessor heading: the title section (which now
# holds the new section, Changes since 3.3.1-rc.1), Repairs since 3.3.0-rc.31, and the sections whose sentences this
# cut makes false
for section in ('STDO 3.3.1-rc.1', 'Repairs since 3.3.0-rc.31', 'Pages bind by name', 'Moving an existing Product',
                'Changes to the manager'):
    KEYS[N + section] = NOTE

RULES = {('RELEASE', 'Successor baseline conservation (STDO-UP-015)'), ('RELEASE', 'Naming'),
         ('RELEASE', 'Immutable stable publication')}
PLACES = {  # ticket -> words that locate each cited owner decision in it
    'T-008': ['| P4 |'],
    'T-013': ['| 1. Admitted |', '14 Dec 2026. Owner: "go".', '| 2. Item 1 built |', '| 3. Item 2 built |',
              '| 4. Item 4 built |', '| 5. Item 5 committed; work suspended |', '(T-012 row 2)',
              '| 6. Local preparation closed |', '17 local commits end at `1846c7d2f`',
              'continue iterating towards completion', '| 7. Triage and re-entry |',
              'use our own STDO triage methodology to root cause and reenter bugs at the appropriate ranking'],
}
# the paths whose commits carry the repairs the claims stand on: the manager but its two version lines, Purpose
# Context, and the method's payload
REPAIR_PATHS = ['specification_methodology/v2', 'purpose_context', 'specification_methodology/v3/build_tenants/common',
                ':(exclude)specification_methodology/v2/pyproject.toml',
                ':(exclude)specification_methodology/v2/src/stdo_toolchain/__init__.py',
                ':(exclude)specification_methodology/v3/build_tenants/common/plugins/spec/.claude-plugin/plugin.json',
                ':(exclude)specification_methodology/v3/build_tenants/common/plugins/spec/.codex-plugin/plugin.json',
                ':(exclude)specification_methodology/v3/build_tenants/common/release/release-note.md']


def authority(claim, judgment):
    """The authority of one claim, or None where the table gives none."""
    for kind, disposition, value in PATTERNS:
        if (kind is None or claim['kind'] == kind) and (disposition is None or judgment['disposition'] == disposition):
            before, after = claim.get('predecessor_sources', []), claim.get('successor_sources', [])
            if value is BYTES and (not before or len(before) != len(after)
                                   or any(a['sha256'] != b['sha256'] for a, b in zip(before, after))):
                return None
            return value
    return KEYS.get(claim['claim'])


def check(standards, tickets):
    """Failures: a cited rule with no such heading in the standards, or a decision's words not in its ticket."""
    failures = []
    for member, heading in sorted(RULES):
        titles = [m.group(1).strip().lower() for m in
                  re.finditer(r'^#{1,6}\s+(.+?)\s*$', (Path(standards) / f'{member}.md').read_text(), re.M)]
        if heading.lower() not in titles:
            failures.append(f'no heading {member}, {heading}')
    for ticket, words in PLACES.items():
        text = ''.join(p.read_text() for p in Path(tickets).glob(f'{ticket}-*.md'))
        failures += [f'{ticket} does not hold {w!r}' for w in words if w not in text]
    return failures


def covered(repository, base, head, tickets):
    """Failures: a commit of base..head (merges aside) that changes a repair path and that no row of T-013 names, by
    its id, by a range `a` to `b` in its words, or by ROW_RANGES, and that DELEGATED_RANGE does not hold; and a range
    end of ROW_RANGES or DELEGATED_RANGE that is not an ancestor of head. A commit after DELEGATED_RANGE's end (the
    cut's own commits aside, which change only the excluded version lines) fails."""
    import subprocess

    def git(*a):
        run = subprocess.run(['git', '-C', str(repository), *a], capture_output=True, text=True)
        return run.stdout.split() if run.returncode == 0 else []

    def names(row):
        found = set()
        for a, b in re.findall(r'`([0-9a-f]{9,40})` to `([0-9a-f]{9,40})`', row):
            found |= set(git('rev-list', '--no-merges', f'{a}^..{b}'))
        for short in re.findall(r'`([0-9a-f]{9,40})`', row):
            found |= set(git('rev-parse', '--verify', '--quiet', short + '^{commit}'))
        return found

    text = ''.join(p.read_text() for p in Path(tickets).glob('T-013-*.md'))
    rows = {int(m[1]): m[0] for m in re.finditer(r'^\| (\d+)\. .*$', text, re.M)}
    failures = []
    for number, ranges in ROW_RANGES.items():
        if number not in rows:
            failures.append(f'T-013 has no row {number}')
    for a, b in [r for ranges in ROW_RANGES.values() for r in ranges] + [DELEGATED_RANGE]:
        if subprocess.run(['git', '-C', str(repository), 'merge-base', '--is-ancestor', b, head]).returncode != 0:
            failures.append(f'{b} is not an ancestor of {head}')
    commits = set(git('rev-list', '--no-merges', f'{base}..{head}', '--', *REPAIR_PATHS))
    named = set().union(*[names(row) for row in rows.values()]) if rows else set()
    for ranges in ROW_RANGES.values():
        for a, b in ranges:
            named |= set(git('rev-list', '--no-merges', f'{a}..{b}'))
    delegated = set(git('rev-list', '--no-merges', f'{DELEGATED_RANGE[0]}..{DELEGATED_RANGE[1]}'))
    failures += [f'commit {c[:9]} changes a repair path and T-013 names it in no row and the delegation does not hold it'
                 for c in sorted(commits - named - delegated)]
    return failures


if __name__ == '__main__':
    import sys
    found = check(sys.argv[1], sys.argv[2])
    if len(sys.argv) > 5:
        found += covered(sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[2])
    print('\n'.join(found) or 'every cited rule and decision found')
    sys.exit(1 if found else 0)
