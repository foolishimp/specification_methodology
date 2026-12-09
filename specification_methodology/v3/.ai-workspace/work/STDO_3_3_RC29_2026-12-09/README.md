# STDO 3.3.0-rc.29: the private cut

Ticket T-009 cut 3.3.0-rc.29 privately, once, on 9 and 10 December 2026
(23:45 to 00:30 AEDT), from the freeze
`30435b966b9b4ce322d14cbde9de1017e8aec446` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.29/` (`D`).
It follows rc.28's procedure. The step scripts are in `D/scripts/`, moved
one candidate on by `move_scripts.py` (`rc.29-work/port.sh`) and corrected
by named replacement before the run (`rc.29-work/fix_ports.py`). The
drivers are in `rc.29-work/cut/`. Each step's log is in
`rc.29-work/logs/cut/`. No rehearsal cut was made. Under T-009 row 12q, the
group command records are kept outside the repository in
`rc.29-work/records/`.

The owner settled rc.28's thirteen open dispositions on 9 December (T-009,
row 12y): twelve accepted, and frame `member-build-assess`'s task
re-entered. The manager is rc.28's with only its version moved. The
payload is rc.28's with the version moved and that task repaired
(`bf21b9af7`): it again ends "without self-review standing in for
independent review", as its predecessor did; its row in the frame table of
`standards/README.md` and `standards/frames/FRAME_INPUTS.json` are
regenerated, and the release note's Size table is recounted.
`git diff 66f69ec16 30435b966` over `v2` and `v3/build_tenants` holds the
five version lines and these, 8 files. `claim_authority.py` carries the
owner's word (`20426c254`): the twelve accepted dispositions cite row 12y,
and `member-build-assess`'s task stands where the frame tasks that change
mood alone stand.

Procedure differences from rc.28:

- Every step ran once and exited as rc.28's did. The one refusal before
  the cut was `rc.29-work/source_delta_measure.sh`, moved from rc.28's,
  which refused because rc.28's scratch folder existed and wrote nothing
  (`logs/source-delta-measure.attempt1-refused.log`); rewritten to make its
  scratch with `mktemp` under `rc.29-work/sd`, it ran once.
- Commit B holds 18 paths, rc.28's 20 less the two indexes'
  `SOURCE-DELTA.json`: the same development build on exports of rc.28's
  freeze and of `20426c254` gives each index the same delta, equal to the
  `SOURCE-DELTA.json` rc.28's commit B committed
  (`rc.29-work/logs/source-delta-measure.log`).
- The freeze holds this directory's three work tools and no change to
  `claim_authority.py`, which `20426c254` carries.
- `READ_AT.json` adds no claim. Of rc.28's 73 readings, 52 moved their
  fingerprints: 10 by the version alone and 42 by the repair (the 39 frame
  claims, the release note's Corrected method, `standards/README.md`,
  Documents, and `FRAME_INPUTS.json`). Each of the 42 was read again
  against its record fields (`rc.29-work/claim_fields_diff.py`,
  `logs/claim-fields-diff.log`); 41 hold their statement, and
  `member-build-assess`'s task is restated.
- `rekey_proposals.py` carries the rc.29 blocks (`RC29`, `RC29_FRAMES`);
  in them an entry without a new statement keeps the claim's earlier
  restatement.
- `rc.29-work/compare_dispositions.py` allows no changed disposition, only
  `member-build-assess`'s task's statement beyond the version, and only two
  authority forms: row 12y's accepted form over rc.28's part and rest, byte
  for byte, and `member-build-assess`'s task taking the authority of the
  five frame tasks that change mood alone. The derivation ran dry on the
  head before the freeze with the same counts, statements and authorities;
  its conserved-by-rule records differed from rc.28's only in naming the
  dry run's export and proof record (`logs/compare-dispositions-dry.log`).
- `write_qualification.py` ran once, after this README's companion
  `PREPUBLICATION.md` was written.

## Commits on `release-prep/stdo-3.3`, from `20426c254`

- `9e4f9cdeb`: the version 3.3.0-rc.29, in the same five places as rc.28.
- `d8804d425`: `releases/3.3.0-rc.29/`, rc.28's tools with the version set.
  Its `RELEASE.md` summary states that the manager moves only its version,
  the pages carry `member-build-assess`'s restored clause, and no
  disposition is named for the owner. The 46 tool tests pass.
- `30435b966b9b4ce322d14cbde9de1017e8aec446`, the freeze: this
  directory's three work tools, `READ_AT.json`, `rekey_proposals.py` and
  `write_qualification.py`. Its source equals `d8804d425`'s.
- `e0f8c12223909448d1afb8a30a648931b3c45eaf`, commit B: 18 paths, the
  two companions' version lines and Purpose Context's rebuilt indexes, as
  at rc.27.
- The records commit: this README, `OPEN_FOR_OWNER.md` and the machine
  records listed below.

## What exists

- Native commit `deb75b38e7465f19c5a8ed6c878e94c95dc17ce6`, tree
  `fb47ceba5b7640c7c078078f6153cf4b5a22e242`, parent `b2e21ad0a`, as at
  rc.28.
- Annotated tag `specification_methodology/v3.3.0-rc.29`, object
  `7a0a2249628679116a66c4ec9ee518887bbb374d`. It exists only in
  `D/repo.git`, `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`.
- Manifest SHA-256
  `df8322254d7f9e925c6368eaf0551aebed1cbf6f7f88cd03e2348e161d4cb566`,
  16,072 bytes. `D/store1` and `D/store2` install and verify it.
- `D/assets/`:
  - wheel `3be7e3b6…5269f`, 194,750 bytes
  - runtime `1fd3c589…1cc74`, 3,234,862 bytes
  - constraints `8c2b01c2…5127f`, 389 bytes, byte-equal to rc.28's
  - Purpose Context archive `147f8e03…42701`, 361,371 bytes
  - STDO Skills archive `107368ee…acd69`, 55,940 bytes

  Each companion archive was built twice, and the two builds are
  byte-equal. Compared member by member with rc.28's
  (`rc.29-work/compare_assets.py`), the wheel, the runtime, the Purpose
  Context archive and the Skills archive differ by the version alone. The
  manifest's entries differ in the release's identities and six members:
  the two plugin manifests, the release note, `standards/README.md`,
  `standards/frames/FRAME_INPUTS.json` and
  `standards/frames/member-build-assess.md`.

## Checks, beside rc.28's

| Check | rc.29 | rc.28 |
|---|---|---|
| Whole manager suite | 598 pass | 598 |
| Frame tests | 137 pass | 137 |
| Release tool tests | 46 pass | 46 |
| Payload reference check | 0 breaches, 0 notes (79 files) | 0, 0 |
| Whole v3 Product, installed manager on `D/store304` | 0 breaches, 8 notes | 0, 8 |
| Manifest members against the predecessor's | 92 equal, 6 differ | 84, 14 |
| ticket-build adopt-alone, of 44,000 bytes | 43,996 (4 to spare) | 43,996 |
| ticket-build read-first, of 20,000 bytes | 19,844 (156 to spare) | 19,844 |

- The outputs of the whole v3 Product's check, the common design folder's
  and pages' checks and the names record equal rc.28's
  (`rc.29-work/logs/cut-v3-*-304.txt`).
- Each group's command names and exits equal rc.28's
  (`rc.29-work/compare_groups.py`). Outputs differ in:
  - version labels;
  - the wheel's and runtime's bytes;
  - file times in bootstrap listings;
  - a scratch folder's random name in one tool test's refusal;
  - and, from the repair: the payload's words (325,830 against 325,816),
    the standards' (292,148 against 292,134) and the frames' (8,910 against
    8,903), `member-build-assess.md`'s words and bytes (473 and 5,143
    against 466 and 5,087), and the manifest and export members compared
    with the predecessor's.

  Where rc.28's outputs differed from rc.27's in the frame sizes and the
  rekey's and derivation's counts, rc.29's equal rc.28's. The link checks',
  `proof.py`'s and the package check's counts equal rc.28's.
- The manager source record (`dispositions/MANAGER_SOURCE.json`) equals
  rc.28's once the version and identities are written alike, but for its
  standing, which now says the manager is rc.28's with only its version
  moved.
- `PREPUBLICATION_QUALIFICATION.json`: 294 rows in 18 groups, 276 of them
  commands (255 passed, 15 refused as intended, 4 known differences, 2
  listings). Each row's group, name, exit and outcome equal rc.28's
  (`rc.29-work/compare_qualification.py`). It names each output by its
  path in this directory at the cut. That output now sits at the same
  relative path under `rc.29-work/records/`, with the same digest.
- The probe outputs equal rc.28's recorded ones (`rc.29-work/dirs.sh`):
  install check 5 (26 files), the reproductions (4), the scope probes (27),
  the increment probes (1,305 of 1,306 files; the one is in one fixture
  repository's `.git` folder) and the old-shape record (15). That `.git`
  folder, `reviewer-cases/w-record-cut-by-hand`, differs as at rc.28, in
  its index, its objects, its commit's time and its committed
  `stdo_default.json`. The final checks find no `comments/codex` path and
  no cut tag in the work repository, and they find nothing changed in the
  earlier candidate folders this cut reads.
- Dispositions: 365 claims (249 conserved, 100 superseded, 16
  intentionally removed) and 382 conserved by rule, equal to rc.28's once
  the version and identities are written alike. Authorities: 284 rule, 75
  owner decision, 6 mechanical, none for the owner (rc.28: 284, 62, 6,
  13). No disposition differs from rc.28's. 11 statements differ: 10 by the
  version alone and one beyond it, `member-build-assess`'s task. 13
  authorities differ:
  - the three Getting Started install sections, the release note's
    Corrected method, COORDINATED_HANDOFF's Review Flow From The Selected
    Basis and the tasks of the frames `ac-task-a`, `binding`, `bootstrap`,
    `configuration`, `dm-task-d`, `eb-task-d` and `stale-summary` open with
    the owner's decision of row 12y, name after "accepted" the part rc.28
    named not covered, and after "the rest stands on:" repeat their rc.28
    authority byte for byte;
  - the task of `member-build-assess`, whose successor now asks the
    predecessor's items as questions with its independence clause in the
    predecessor's words, stands on P1-a with REFERENCE_FRAME, Minimal frame
    declaration, byte for byte the authority of `acceptance-release`,
    `product-composition`, `rf-task-a`, `rf-task-b` and `traversal-task-f`.

  `rc.29-work/compare_dispositions.py` checks each against its allowed form
  and finds no failure. `claim_authority.py` checks its citations against
  the main checkout's tickets with 0 failures
  (`rc.29-work/logs/authority-check.log`). [The open
  list](OPEN_FOR_OWNER.md) holds no disposition and names what remains the
  owner's.

## Records committed here

The work tools of the freeze, and the records a later step or procedure
reads:

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`.
- `PREDECESSOR_DISPOSITIONS.json` and `OPEN_FOR_OWNER.md`.
- `INSTALLS.json` and `REF_PLAN.json`.
- `native/NATIVE.json`, `dispositions/MANAGER_SOURCE.json` and
  `probes/PROBE_SOURCE.json`, which the next cut's scripts read.

Left out, as at rc.28: `QUALIFICATION_RECORD.json` (status
`identity-and-operation-checks-passed-not-qualified`, carrier commit B),
`COHORT_DRAFT.json` and `EXPECTED_ASSETS.json`. They are in
`rc.29-work/records/` with the group records. No step script, driver,
release tool of `releases/3.3.0-rc.29/` or work tool of this directory
reads them from a committed records directory. Within this cut, the
qualification step read `COHORT_DRAFT.json` from this directory before the
records commit.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified.
