"""The authority each judged disposition of STDO 3.3.1-rc.1 stands on, against its exact predecessor, the published cut
3.3.0-rc.31.

The same four kinds as T-009's table (step7b/claim_authority.py), written as the opening words of a claim's
`authority`: "rule of the method: MEMBER, Heading"; "owner decision: TICKET, row"; "mechanical fact: ..."; and
"no rule or recorded decision found: for the owner; not covered: ...". No claim of this cut stands on the fourth.

The predecessor and the successor hold the same standards and frames byte for byte. The claims are the members the
cut changes (the two plugin manifests, three sections of Getting Started and three of the release note), the
predecessor cohort's two companions and its edges, the byte-equal member groups and the manager. Each change traces
to ticket T-012, which the owner admitted on 13 Dec 2026 ("i approve them", row 1), whose row 3 holds its scope to the
P1 and P2 failures of 3.3.0 and names each repair, whose row 4 records packages A to D built, and whose row 5 records
package E and opens the repair round of the closing review. ROUNDS names each later row that records a repair the
range carries; the cut's Worker adds the row the repair round closes with before the freeze, and covered() refuses a
commit of the range that no row names. The version 3.3.1 is the ticket's own (its title and row 1); its first cut is
rc.1 by RELEASE, Naming.

The table is read in order: PATTERNS over the claim's kind and disposition, then KEYS by claim key. A claim neither
reaches has no authority, and derive_dispositions.py refuses it. RULES lists every rule a kind 1 authority cites and
PLACES the words that locate each owner decision in its ticket; check() verifies both and returns the failures."""
import re
from pathlib import Path

RULE, DECISION, FACT = 'rule of the method: ', 'owner decision: ', 'mechanical fact: '
OWNER = 'no rule or recorded decision found: for the owner'

T012_1 = DECISION + 'T-012, row 1 (13 Dec, the owner admitted STDO 3.3.1: "i approve them")'
T012_3 = DECISION + ('T-012, row 3 (13 Dec, the owner held 3.3.1 to the P1 and P2 failures and inconsistencies of '
                     '3.3.0 and named each repair)')
T012_4 = DECISION + 'T-012, row 4 (packages A to D built on the owner\'s approval of row 1)'
T012_5 = DECISION + 'T-012, row 5 (package E built; the repair round of the closing review opened for A1 to A3)'
# each later row of T-012 that records a repair the range carries, as (authority text, words that locate it: the row's
# opening, `| <n>. <its title>`); the cut's Worker adds the row the repair round closes with, for example
# ('T-012, row 6 (the repair round of A1 to A3 built)', '| 6. <the row title as the ticket writes it>'); covered()
# refuses a row after row 5 that names a repair commit of the range and that ROUNDS does not name
ROUNDS = [('T-012, row 6 (two repair rounds after the closing review)', '| 6. Two repair rounds after the closing review |'),
          ('T-012, row 7 (third repair round, on the owner\'s word)', '| 7. Third repair round, on the owner\'s word |'),
          ('T-012, row 8 (the last check and one corrected sentence)', '| 8. The last check and one sentence |')]
REPAIRS = '; '.join([T012_3.removeprefix(DECISION), T012_4.removeprefix(DECISION), T012_5.removeprefix(DECISION)]
                    + [text for text, _ in ROUNDS])
P4 = (DECISION + "T-008, decision P4 (Skills and Purpose Context released with the constitution, each separately "
      "packaged)")
CONS = RULE + 'RELEASE, Successor baseline conservation'
NAMING = RULE + 'RELEASE, Naming'
BYTES = FACT + 'each member is byte-identical (equal SHA-256 on both sides)'
VERSION = (FACT + 'only the version string differs, to the version T-012 sets (row 1, STDO 3.3.1; its first cut, '
           'rc.1, by RELEASE, Naming); every other byte is equal')
LINE = (FACT + "only the selector's version line differs, to the line T-012 sets (row 1, STDO 3.3.1); the step "
        'names the selector of the line the Product moves to, as before')
SIZE = FACT + 'each count is the section\'s own command run on the tree it describes'

PATTERNS = [  # (kind of claim or None, disposition or None, authority)
    ('byte-equal members', 'conserved', BYTES),
    ('cohort member', 'conserved', P4),
    ('cohort relation', 'conserved', P4),
]
G, N = 'plugins/spec/references/GETTING_STARTED.md, ', 'release/release-note.md, '
KEYS = {
    'plugins/spec/.claude-plugin/plugin.json': VERSION,
    'plugins/spec/.codex-plugin/plugin.json': VERSION,
    G + 'Prerequisites': T012_3 + '; ' + T012_4.removeprefix(DECISION),
    G + 'New Project': T012_3 + '; ' + T012_4.removeprefix(DECISION),
    G + 'Monitor And Help Triage': T012_3 + '; ' + T012_4.removeprefix(DECISION),
    N + 'STDO 3.3.0-rc.31': (CONS + '; ' + NAMING.removeprefix(RULE) + '; ' + T012_1 + '; ' + REPAIRS),
    N + 'Moving an existing Product': LINE,
    N + 'Size': SIZE,
    'manager stdo_toolchain': DECISION + REPAIRS + '; ' + T012_1.removeprefix(DECISION),
}

RULES = {('RELEASE', 'Successor baseline conservation (STDO-UP-015)'), ('RELEASE', 'Naming')}
PLACES = {  # ticket -> words that locate each cited owner decision in it
    'T-008': ['| P4 |'],
    'T-012': ['| 1. Admitted |', 'i approve them', '| 3. Scope held to P1 and P2 |',
              'i want to fix the primary failures and inconsistencies of 3.3.0', '| 4. Packages A to D built |',
              '| 5. Package E; the closing review does not hold; the one repair round opened |']
              + [words for _, words in ROUNDS],
}
# the paths whose commits carry the repairs the claims stand on: the manager but its two version lines, Purpose
# Context, and Getting Started
REPAIR_PATHS = ['specification_methodology/v2', 'purpose_context',
                'specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md',
                ':(exclude)specification_methodology/v2/pyproject.toml',
                ':(exclude)specification_methodology/v2/src/stdo_toolchain/__init__.py']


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
    """Failures: a commit of base..head (merges aside) that changes a repair path and that no row of the ticket T-012
    names, by its id or inside a range `a` to `b`; and a row after row 5 that names such a commit and that ROUNDS does
    not list, since the authorities cite a later row only through ROUNDS. A later row that names no such commit (a
    record of the cut or of a decision) needs no ROUNDS line."""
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

    text = ''.join(p.read_text() for p in Path(tickets).glob('T-012-*.md'))
    rows = {int(m[1]): m[0] for m in re.finditer(r'^\| (\d+)\. .*$', text, re.M)}
    commits = set(git('rev-list', '--no-merges', f'{base}..{head}', '--', *REPAIR_PATHS))
    named = set().union(*[names(row) for row in rows.values()]) if rows else set()
    failures = [f'commit {c[:9]} changes a repair path and T-012 names it in no row' for c in sorted(commits - named)]
    for number, row in sorted(rows.items()):
        if number > 5 and names(row) & commits and not any(words.startswith(f'| {number}. ') for _, words in ROUNDS):
            failures.append(f'T-012 row {number} names a repair commit of the range and is not in ROUNDS, so no '
                            'authority cites it')
    return failures


if __name__ == '__main__':
    import sys
    found = check(sys.argv[1], sys.argv[2])
    if len(sys.argv) > 5:
        found += covered(sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[2])
    print('\n'.join(found) or 'every cited rule and decision found')
    sys.exit(1 if found else 0)
