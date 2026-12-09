# STDO 3.3.0-rc.30: the private cut

Ticket T-009 cut 3.3.0-rc.30 privately, once, on 10 December 2026
(03:05 to 04:05 AEDT), from the freeze
`3e80f5d6871e982128dce7be21b6da6d311f6280` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.30/` (`D`).
It follows rc.29's procedure. The step scripts are in `D/scripts/`, moved
one candidate on by `move_scripts.py` (`rc.30-work/port.sh`) and corrected
by named replacement before the run (`rc.30-work/fix_ports.py`). The
drivers are in `rc.30-work/cut/`. Each step's log is in
`rc.30-work/logs/cut/`. No rehearsal cut was made. Under T-009 row 12q, the
group command records are kept outside the repository in
`rc.30-work/records/`.

An independent review of rc.29 found two defects, repaired before this cut.
A1: a Product on 3.1.0, moved by the printed steps in the fresh store New
Project's launcher fixes, met "STDO release is not installed: v3.1.0-rc.3"
at the adoption dry run. The release note's Moving an existing Product and
the migration page now run `stdo sync --definition <definition>` first,
give the adoption with `--accept-plan-sha256 <digest>`, name a 3.1.0
definition's entry point by its uri and give the `adopted` value
(`7b171e7a5`); the Size table is recounted. A2: statements that a text is
kept byte for byte were false; the derivation now tests each such statement
against the two trees, or declares it with its reason, and refuses when one
fails (`step7b/byte_claims.py`, `935e537d0`). The manager is rc.29's with
only its version moved. `git diff 30435b966 3e80f5d68` over `v2` and
`v3/build_tenants` holds the five version lines and the release note's
repair, 5 files.

Procedure differences from rc.29:

- A new step, `s8h-moved-across-lines`, written by the rc.30 repair in
  rc.29's form and moved on with the others, runs after `s8g`. It moves a
  3.1.0 Product to this cut from another version line by the printed steps,
  in a store that holds this cut alone. Its group is `moved-lines`.
- `s10` adds `derive-refuses-rc29-judgments`: the derivation refuses
  rc.29's own judgments, exit 2, "refused: 40 byte claims fail (byte_claims.py)", and writes nothing. The brief
  expected 38: on this tree the two plugin manifests' claims, which name
  3.3.0-rc.29, fail as well.
- `write_qualification.py` adds the group `moved-lines`, its one intended
  refusal, the negative derivation row, and the moved Product among those
  not qualified.
- `READ_AT.json` holds rc.29's 73 readings and adds the 39 claims rc.30
  restates that they did not hold, 112 in all. Of the 73, 11 moved their
  fingerprints: 10 by the version alone, and the release note's Corrected
  method by the repaired Moving an existing Product and the Size table.
  Each was read again against its record fields
  (`rc.30-work/claim_fields_diff.py`, `logs/claim-fields-diff.log`) and the
  successor text; every statement holds.
- `rekey_proposals.py` carries the rc.30 blocks (`RC30`, `RC30_FRAMES`) and
  ADDED's corrected claim, written by `rc.30-work/make_rc30_block.py`, each
  statement whole: the repair's 36 corrections
  (`rc.30-repair-work/a2/corrections/BYTE_CLAIM_CORRECTIONS.json`), the
  manager for its version and then its constraints sentence, the 25 claims
  whose cited-element sentence the Executive restated on 10 December, and
  the Corrected method's reason. 18 claims with a cited-element sentence
  keep theirs (`rc.30-work/rc30_cited_elements.txt`).
- `rc.30-work/compare_dispositions.py` allows no changed disposition and no
  changed authority, and a statement beyond the version only where it
  equals the one `make_rc30_block.py` wrote. The derivation ran dry on the
  head before the freeze with the same counts, statements and authorities;
  its conserved-by-rule records differed from rc.29's only in naming the
  dry run's proof record (`logs/compare-dispositions-dry.log`).
- `records-commit.sh` reads commit B from `vars.sh`.

## Commits on `release-prep/stdo-3.3`, from `935e537d0`

- `a25e14164`: the version 3.3.0-rc.30, in the same five places as rc.29.
- `165eef1ed`: `releases/3.3.0-rc.30/`, rc.29's tools with the version set.
  Its `RELEASE.md` summary states that the manager moves only its version,
  that the release note's Moving an existing Product and the migration page
  are repaired, and that each statement that a text is kept byte for byte is
  tested or declared. `MIGRATION.md` is rc.29's, as `7b171e7a5` repaired it,
  with the version moved, so it differs from rc.29's beyond the version. The
  46 tool tests pass.
- `3e80f5d6871e982128dce7be21b6da6d311f6280`, the freeze: this
  directory's three work tools, `READ_AT.json`, `rekey_proposals.py` and
  `write_qualification.py`. Its source equals `165eef1ed`'s.
- `37a6ffca7b9ac1c2c942b6c062b35fedc9dd17d9`, commit B: 18 paths, the
  two companions' version lines and Purpose Context's rebuilt indexes, as
  at rc.29. The same development build of each index on exports of rc.29's
  freeze and of `935e537d0` gives each `SOURCE-DELTA.json` equal to the
  other and to the worktree's (`rc.30-work/logs/source-delta-measure.log`).
- The records commit: this README, `OPEN_FOR_OWNER.md` and the machine
  records listed below.

## What exists

- Native commit `a6a37eddaacb5baef2b4e00ebf4b0047ded9dd01`, tree
  `61ecf2dbf133ac61ffaad607c6a846409007e91a`, parent `b2e21ad0a`, as at
  rc.29.
- Annotated tag `specification_methodology/v3.3.0-rc.30`, object
  `c8e2b70d31db3d552c524c4da37939f5d2c6b062`. It exists only in this cut's
  private repositories under `D`.
- Manifest SHA-256
  `8c0bcb30d3061fff8e0921bc723b7fbec317189f3e0a4ca109165813f791149c`,
  16,072 bytes. `D/store1` and `D/store2` install and verify it.
- `D/assets/`:
  - wheel `bb9d1afe…7a46c`, 194,747 bytes
  - runtime `7b0101cb…5e470`, 3,234,861 bytes
  - constraints `8c2b01c2…5127f`, 389 bytes, byte-equal to rc.29's
  - Purpose Context archive `9cc2b6fa…bd870`, 361,376 bytes
  - STDO Skills archive `ba0bb496…50013`, 55,942 bytes

  Each companion archive was built twice, and the two builds are
  byte-equal. Compared member by member with rc.29's
  (`rc.30-work/compare_assets.py`), the wheel, the runtime, the Purpose
  Context archive and the Skills archive differ by the version alone. The
  manifest's entries differ in the release's identities and three members:
  the two plugin manifests and the release note.

## Checks, beside rc.29's

| Check | rc.30 | rc.29 |
|---|---|---|
| Whole manager suite | 598 pass | 598 |
| Frame tests | 137 pass | 137 |
| Release tool tests | 46 pass | 46 |
| Payload reference check | 0 breaches, 0 notes (79 files) | 0, 0 |
| Whole v3 Product, installed manager on `D/store304` | 0 breaches, 8 notes | 0, 8 |
| Manifest members against the predecessor's | 95 equal, 3 differ | 92, 6 |
| Moved across version lines (`moved-lines`, new) | 43 commands; the predicate 0 breaches | none |
| Byte claims: tested and holding, declared, failing | 57, 45, 0 | not tested |
| ticket-build adopt-alone, of 44,000 bytes | 43,996 (4 to spare) | 43,996 |
| ticket-build read-first, of 20,000 bytes | 19,844 (156 to spare) | 19,844 |

- The outputs of the whole v3 Product's check, the common design folder's
  and pages' checks and the names record equal rc.29's
  (`rc.30-work/logs/cut-v3-*-304.txt`).
- Each group's command names and exits equal rc.29's
  (`rc.30-work/compare_groups.py`), but for the new group `moved-lines` and
  the new row `dispositions/derive-refuses-rc29-judgments`. Outputs differ
  in:
  - version labels;
  - the wheel's and runtime's bytes;
  - file times in bootstrap listings;
  - a scratch folder's random name in one tool test's refusal;
  - the records directory's date (`2026-12-10` against `2026-12-09`) in
    the freeze, cohort draft, expected-asset draft and qualification record
    outputs;
  - and, from the repair: the payload's words (325,917 against 325,830),
    the manifest and export members compared with the predecessor's, the
    rekey's counts (read again 115 and restated 89, against 77 and 38) and
    the derivation's byte-claim figures.

  The standards' and frames' words, the frame sizes, the dispositions'
  counts, the link checks', `proof.py`'s and the package check's counts
  equal rc.29's.
- `moved-lines`: a Product governed on 3.1.0 moves to this cut by the
  printed steps in a fresh store that holds this cut alone. The adoption
  dry run before step 1's sync is refused, exit 2, "STDO release is not
  installed: v3.1.0-rc.3", as intended; each command form is found in the
  migration page and the installed release note before it runs; step 2
  reports the entry point's `ordinal` breach; after step 5 the check is a
  predicate with 0 breaches, and bootstrap and `status --verify` pass.
- The manager source record (`dispositions/MANAGER_SOURCE.json`) equals
  rc.29's once the version, identities and records directory are written
  alike, but for its standing, which names rc.29's manager, where rc.29's
  named rc.28's, as the one whose version alone moved.
- `PREPUBLICATION_QUALIFICATION.json`: 339 rows in 19 groups, 320 of them
  commands (297 passed, 17 refused as intended, 4 known differences, 2
  listings). Each row of rc.29's has its equal here; the rows only here are
  the 43 of `moved-lines`, its group row and
  `derive-refuses-rc29-judgments` (`rc.30-work/compare_qualification.py`).
  It names each output by its path in this directory at the cut. That
  output now sits at the same relative path under `rc.30-work/records/`,
  with the same digest.
- The probe outputs equal rc.29's recorded ones (`rc.30-work/dirs.sh`):
  install check 5 (26 files), the reproductions (4), the scope probes (27),
  the increment probes (1,305 of 1,306 files; the one is in one fixture
  repository's `.git` folder) and the old-shape record (15). That `.git`
  folder, `reviewer-cases/w-record-cut-by-hand`, differs as at rc.29. The
  final checks find no `comments/codex` path and no cut tag in the work
  repository, and they find nothing changed in the earlier candidate
  folders this cut reads or in the rc.30 repair's `migrate_edits.py`.
- Dispositions: 365 claims (249 conserved, 100 superseded, 16
  intentionally removed) and 382 conserved by rule, equal to rc.29's once
  the version and identities are written alike. Authorities: 284 rule, 75
  owner decision, 6 mechanical, none for the owner, as at rc.29; no
  authority differs. No disposition differs from rc.29's. 70 statements
  differ: 9 by the version alone and 61 beyond it, each equal to the
  statement `make_rc30_block.py` wrote: the repair's 36 corrections, the
  manager among them, and the 25 cited-element restatements. The release
  note's Corrected method was read again and holds.
  `rc.30-work/compare_dispositions.py` finds no failure.
  `claim_authority.py` checks its citations against the main checkout's
  tickets with 0 failures (`rc.30-work/logs/authority-check.log`). [The
  open list](OPEN_FOR_OWNER.md) holds no disposition and names what remains
  the owner's.

## Records committed here

The work tools of the freeze, and the records a later step or procedure
reads:

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`.
- `PREDECESSOR_DISPOSITIONS.json` and `OPEN_FOR_OWNER.md`.
- `INSTALLS.json` and `REF_PLAN.json`.
- `native/NATIVE.json`, `dispositions/MANAGER_SOURCE.json` and
  `probes/PROBE_SOURCE.json`, which the next cut's scripts read.

Left out, as at rc.29: `QUALIFICATION_RECORD.json` (status
`identity-and-operation-checks-passed-not-qualified`, carrier commit B),
`COHORT_DRAFT.json` and `EXPECTED_ASSETS.json`. They are in
`rc.30-work/records/` with the group records. No step script, driver,
release tool of `releases/3.3.0-rc.30/` or work tool of this directory
reads them from a committed records directory. Within this cut, the
qualification step read `COHORT_DRAFT.json` from this directory before the
records commit.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified.
