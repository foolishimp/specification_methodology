# STDO 3.3.0-rc.27: the private cut

Ticket T-009 cut 3.3.0-rc.27 privately, once, on 9 December 2026
(04:28 to 05:19 AEDT), from the freeze
`49439ac73544102ab4d1de4194a2fd1008629953` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.27/` (`D`).
It follows rc.26's procedure. The step scripts are in `D/scripts/`, moved
one candidate on by `move_scripts.py` (`rc.27-work/port.sh`) and corrected
by named replacement before the run (`rc.27-work/fix_ports.py`, each the
analogue of a correction rc.26 made, and the two below). The drivers are in
`rc.27-work/cut/`. Each step's log is in `rc.27-work/logs/cut/`. No
rehearsal cut was made. Under T-009 row 12q, the group command records are
kept outside the repository in `rc.27-work/records/`.

The manager is rc.26's with only the version moved. The payload is rc.26's
with the version moved and three pages repaired: `git diff 325548eec
49439ac73` over `v2` and `v3/build_tenants` holds the five version lines
and the repairs of `references/GETTING_STARTED.md`,
`skills/stdo-work/SKILL.md` and `release/release-note.md`. The repairs are
`c26289570`, `425b08ca2`, `dc12a1692` and `5d0854f5a`; they also repair
STDO Skills' `GETTING_STARTED.md` and `scripts/INSTALLATION.md`.

Procedure differences from rc.26:

- `s0-setup.sh` adapts its copies of the two harness readers of New
  Project (`make_copy.py`, 3 replacements; `make_recipe.py`, 5) to the
  page's six blocks, each replacement applying exactly once, after rc.11's
  precedent.
- `compare_groups.py` folds each side's own, predecessor and successor
  labels apart. rc.26's normaliser folded a predecessor's label on one side
  only and so compared some outputs with the wrong command.
  `claims_by_version.py` compares section text. rc.26's masked digests and
  could not see a change of text.
- `write_qualification.py` ran twice. The first run, at 05:14:37, came
  before this README's companion `PREPUBLICATION.md` was written and
  stopped reading it, writing nothing
  (`logs/cut/write-qualification.attempt1-no-prepublication.log`). rc.26
  wrote that page at 01:51:10 and ran the writer at 01:51:17. Every other
  step exited 0 on its first run.

## Commits on `release-prep/stdo-3.3`, from `5d0854f5a`

- `7ade4518d`: the version 3.3.0-rc.27, in the same five places as rc.26.
- `685362147`: `releases/3.3.0-rc.27/`, rc.26's tools with the version set.
  The 46 tool tests pass.
- `49439ac73`, the freeze: this directory's three work tools,
  `READ_AT.json`, `rekey_proposals.py` and `write_qualification.py`, and
  `claim_authority.py`'s authorities for the repaired pages' sections. Its
  source equals `685362147`'s.
- `70b4df73880fd9f207b284cfe5b5e12154d3e05f`, commit B: 18 paths, the same
  paths as rc.26's commit B.
- The records commit: this README, `OPEN_FOR_OWNER.md` and the machine
  records listed below.

## What exists

- Native commit `97350ec2757630f930a9242088bee1994e5c74be`, tree
  `5a96a5212b2b8d1ca6326f70f801ca96e1758728`, parent `b2e21ad0a`, as at
  rc.26.
- Annotated tag `specification_methodology/v3.3.0-rc.27`, object
  `b973012f46568be0dce2fbd07278eac290fb3659`. It exists only in
  `D/repo.git`, `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`.
- Manifest SHA-256
  `c56a04174acf9d52d6fe94bae412618283a3f23d35f7ee2172fce355376c46ab`,
  16,072 bytes. `D/store1` and `D/store2` install and verify it.
- `D/assets/`:
  - wheel `e7aa9d3e…99b8b`, 194,710 bytes
  - runtime `0835f883…27645`, 3,234,830 bytes
  - constraints `8c2b01c2…5127f`, byte-equal to rc.26's
  - Purpose Context archive `a8bc4d40…a4d45`, 361,345 bytes
  - STDO Skills archive `cf709ebb…6117b`, 55,947 bytes

  Each companion archive was built twice, and the two builds are byte-equal.
  Compared member by member with rc.26's (`rc.27-work/compare_assets.py`):
  the wheel, the runtime (its inner wheel and `WHEELS.json` among them) and
  the Purpose Context archive differ by the version alone; the Skills
  archive differs by the version and the two repaired pages. The wheel and
  the runtime hold no payload page.

## Checks, beside rc.26's

| Check | rc.27 | rc.26 |
|---|---|---|
| Whole manager suite | 598 pass | 598 |
| Frame tests | 137 pass | 137 |
| Release tool tests | 46 pass | 46 |
| Payload reference check | 0 breaches, 0 notes (79 files) | 0, 0 |
| Whole v3 Product, installed manager on `D/store304` | 0 breaches, 8 notes | 0, 8 |
| Manifest members against the predecessor's | 93 equal, 5 differ | 95, 3 |

- The outputs of the whole v3 Product's check, the common design folder's
  and pages' checks and the names record equal rc.26's
  (`rc.27-work/logs/cut-v3-*-304.txt`).
- Each group's command names and exits equal rc.26's
  (`rc.27-work/compare_groups.py`). Outputs differ in:
  - version labels;
  - the wheel's and runtime's bytes;
  - file times in bootstrap listings;
  - a scratch folder's random name in one tool test's refusal;
  - and, from the repaired pages: the link checks' counts (6,686 relative
    links, 6,396 with a fragment, against 6,682 and 6,392); `proof.py`'s
    references (6,729 against 6,725); the package check's inventory digest,
    its checked local references (7,519 against 7,515) and one advisory
    signal's line (1,031 against 980); the payload's words (325,680 against
    325,197); the manifest and export members compared with the
    predecessor's; the rekey's counts of claims whose fingerprint changed,
    read again and restated (71, 74 and 31 against 67, 70 and 27).
- The manager source record (`dispositions/MANAGER_SOURCE.json`) lists the
  same files and difference as rc.26's, the version and this directory's
  name apart.
- `PREPUBLICATION_QUALIFICATION.json`: 294 rows in 18 groups, 276 of them
  commands (255 passed, 15 refused as intended, 4 known differences, 2
  listings). Each command's group, name, exit and outcome equal rc.26's. It
  names each output by its path in this directory at the cut. That output
  now sits at the same relative path under `rc.27-work/records/`, with the
  same digest.
- The probe outputs equal rc.26's recorded ones (`rc.27-work/dirs.sh`):
  install check 5 (26 files), the reproductions (4), the scope probes (27),
  the increment probes (1,269 files outside one fixture repository's `.git`
  folder) and the old-shape record (15). That `.git` folder,
  `reviewer-cases/w-record-cut-by-hand`, differs in its index, its commit's
  time and its committed `stdo_default.json`, which names the cut's
  version, repository and manifest digest. The final checks find no
  `comments/codex` path and no cut tag in the work repository, and they
  find nothing changed in the earlier candidate folders this cut reads.
- Dispositions: 365 claims (251 conserved, 98 superseded, 16 intentionally
  removed) and 382 conserved by rule, 3 of them at new line positions only.
  Authorities: 285 rule, 70 owner decision, 6 mechanical, 4 for the owner.
  No disposition differs from rc.26's. 18 statements differ: 10 by the
  version alone, and the 8 sections of the repaired pages beyond it. Of the
  8, four keep their authority (Using STDO, Use The Selected Native Skills,
  Read The Installed Documentation, Construct And Prove). Four now open
  with "no rule or recorded decision found: for the owner; not covered:",
  name the new part, and after "the rest stands on:" repeat their rc.26
  authority byte for byte (New Project, Existing STDO-Governed Project,
  Install Current Host Bindings, the release note's Corrected method).
  `rc.27-work/compare_dispositions.py` checks that form and finds no
  failure. `claim_authority.py` checks its citations against the main
  checkout's tickets with 0 failures (`rc.27-work/logs/authority-check.log`).
  Nothing is accepted. [The open list](OPEN_FOR_OWNER.md) holds the four.

## Findings beside the version and the repairs

- `SPEC_METHOD.md` (lines 688 to 689), `SDLC_DEFAULTS.md` (168 to 169) and
  `releases/3.3.0-rc.27/MIGRATION.md` (38 and 49) print `stdo record-names
  --write` and `stdo check-references` without `--definition`, which the
  repaired pages and the release note now print. None was edited: the
  standards are outside this cut's edits, and the release tools' port moves
  only the version.
- rc.26's statements of six of the eight sections left out differences
  rc.26 already held. rc.27's statements state them.
- The release note's New Project item names the subshell and the launcher.
  It does not name the stop before a second download or the version taken
  from the title, which `GETTING_STARTED.md` states.

## Records committed here

The work tools of the freeze, and the records a later step or procedure
reads:

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`.
- `PREDECESSOR_DISPOSITIONS.json` and `OPEN_FOR_OWNER.md`.
- `INSTALLS.json` and `REF_PLAN.json`.
- `native/NATIVE.json`, `dispositions/MANAGER_SOURCE.json` and
  `probes/PROBE_SOURCE.json`, which the next cut's scripts read.

Left out, as at rc.26: `QUALIFICATION_RECORD.json` (status
`identity-and-operation-checks-passed-not-qualified`, carrier commit B),
`COHORT_DRAFT.json` and `EXPECTED_ASSETS.json`. They are in
`rc.27-work/records/` with the group records. No step script, driver,
release tool of `releases/3.3.0-rc.27/` or work tool of this directory
reads them from a committed records directory. Within this cut, the
qualification step read `COHORT_DRAFT.json` from this directory before the
records commit.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified.
