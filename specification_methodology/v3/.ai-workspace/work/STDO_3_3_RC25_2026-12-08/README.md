# STDO 3.3.0-rc.25: the private cut

Ticket T-009 cut 3.3.0-rc.25 privately, once, on 8 December 2026 (03:13 to
03:40 AEDT), from the freeze `a09a68ce86d21c3ad370299d5dca4e83f496e121` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.25/` (`D`).
It follows rc.24's procedure. The step scripts are in `D/scripts/`, moved
one candidate on by `move_scripts.py` and corrected by hand before the run.
The drivers (`phase.sh`, `step.sh`, `freeze.sh`, `commit-b.sh`) are in
`rc.25-work/cut/`. Each step's log is in `rc.25-work/logs/cut/`. Every
step exited 0 on its first run, and no step was run again. No rehearsal
cut was made. Under T-009 row 12q, the group command records are kept
outside the repository in `rc.25-work/records/`.

The payload and the manager are rc.24's with only the version moved:
`git diff 8f10cec43 a09a68ce8` over `v2` and `v3/build_tenants` holds the
five version lines alone. The method content since rc.24 is the head
`d547fb8c2`: four requirement items, four breach repairs, and dispositions
classified by authority.

## Commits on `release-prep/stdo-3.3`, from `d547fb8c2`

- `03ea55ae4`: the version 3.3.0-rc.25, in the same five places as rc.24.
- `8bbd1f375`: `releases/3.3.0-rc.25/`, rc.24's tools with the version set.
  The 46 tool tests pass.
- `a09a68ce8`, the freeze: this directory's three work tools,
  `READ_AT.json`, `rekey_proposals.py` and `write_qualification.py`. Its
  source equals `8bbd1f375`'s.
- `0c6e22f1c057cc5b4c447ac276fcd2e25d25791c`, commit B: 18 paths, the same
  paths as rc.24's commit B.
- The records commit: this README and the machine records listed below.

## What exists

- Native commit `d3f192b9027c915490059a3902a10dd80b195a32`, tree
  `c588468455bc223a4e8b1d1407dce79e613cebfe`, parent `b2e21ad0a`.
- Annotated tag `specification_methodology/v3.3.0-rc.25`, object
  `6066e45ed63b76aaea69d00709a77a70a13cf211`. It exists only in
  `D/repo.git`, `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`.
- Manifest SHA-256
  `3cf55e364125ad3d2e923a840efdb93a73143bfb4b7992fd90b7b5bee88b1fe3`.
  `D/store1` and `D/store2` install and verify it.
- `D/assets/`:
  - wheel `bf522ef5…b0c1fc`, 194,709 bytes
  - runtime `f045ba73…07d58d7b9`, 3,234,819 bytes
  - constraints `8c2b01c2…5127f`, byte-equal to rc.24's
  - Purpose Context archive `044e7979…f6430`, 361,327 bytes
  - STDO Skills archive `3bbafa2b…eab61`, 55,822 bytes

  Each companion archive was built twice, and the two builds are byte-equal.

## Checks, beside rc.24's

| Check | rc.25 | rc.24 |
|---|---|---|
| Whole manager suite | 598 pass | 598 |
| Frame tests | 137 pass | 137 |
| Release tool tests | 46 pass | 46 |
| Payload reference check | 0 breaches, 0 notes (79 files) | 0, 0 |
| Whole v3 Product, installed manager on `D/store304` | 1 breach, 8 notes | 5, 8 |

- The breach left is `specification/PRODUCT.md:304`, the dead citation of
  REFERENCE_FRAME_METHOD (`rc.25-work/logs/cut-v3-whole-304.txt`).
- The four common design pages and the README have 0 breaches. The v3 names
  record is current.
- Each group's command names and exits equal rc.24's
  (`rc.25-work/compare_groups.py`). Outputs differ only in:
  - version labels;
  - the wheel's and runtime's bytes;
  - file times in bootstrap listings;
  - this directory's date;
  - the cohort draft's copy of the new disposition standing.
- `PREPUBLICATION_QUALIFICATION.json`: 276 commands in 18 groups (255
  passed, 15 refused as intended, 4 known differences, 2 listings). Each
  command's group, name, exit and outcome equal rc.24's. It names each
  output by its path in this directory at the cut. That output now sits at
  the same relative path under `rc.25-work/records/`, with the same digest.
- The probe outputs equal rc.24's recorded ones: install check 5, the
  reproductions, the scope probes, the increment probes and the old-shape
  record. The final checks find no `comments/codex` path and no cut tag in
  the work repository, and they find nothing changed in the earlier
  candidate folders this cut reads.
- Dispositions: 365 claims (251 conserved, 98 superseded, 16 intentionally
  removed) and 382 conserved by rule. Authorities: 285 rule, 61 owner
  decision, 6 mechanical, 13 for the owner. No disposition differs from
  rc.24's. 10 statements differ, by the version alone. Nothing is accepted.

## Records committed here

The work tools of the freeze, and the records a later step or procedure
reads:

- `PREPUBLICATION.md`, `PREPUBLICATION_QUALIFICATION.json` and
  `QUALIFICATION_RECORD.json`: status
  `identity-and-operation-checks-passed-not-qualified`, carrier commit B.
- `PREDECESSOR_DISPOSITIONS.json`.
- `COHORT_DRAFT.json` and `EXPECTED_ASSETS.json`, the drafts.
- `INSTALLS.json` and `REF_PLAN.json`.
- `native/NATIVE.json`, `dispositions/MANAGER_SOURCE.json` and
  `probes/PROBE_SOURCE.json`, which the next cut's scripts read.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified. The owner's open items stand in
[rc.25's open list](../STDO_3_3_RC25_2026-12-06/OPEN_FOR_OWNER.md):
13 dispositions, the exclusion wording, and `PRODUCT.md` line 304.
