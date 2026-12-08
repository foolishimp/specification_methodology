# STDO 3.3.0-rc.26: the private cut

Ticket T-009 cut 3.3.0-rc.26 privately, once, on 9 December 2026
(01:24 to 01:51 AEDT), from the freeze
`325548eecc3817af253ee407340605ac16e4be21` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.26/` (`D`).
It follows rc.25's procedure. The step scripts are in `D/scripts/`, moved
one candidate on by `move_scripts.py` (`rc.26-work/port.sh`) and corrected
by named replacement before the run (`rc.26-work/fix_ports.py`, each the
analogue of a correction rc.25 made). The drivers are in `rc.26-work/cut/`.
Each step's log is in `rc.26-work/logs/cut/`. Every step exited 0 on its
first run, and no step was run again. No rehearsal cut was made. Under
T-009 row 12q, the group command records are kept outside the repository
in `rc.26-work/records/`.

The payload and the manager are rc.25's with only the version moved.
`git diff a09a68ce8 325548eec` over `v2` and `v3/build_tenants` holds the
five version lines and one sentence of `v2/specification/PRODUCT.md`, the
manager's exclusion as the owner restated it (T-009, row 12v); neither the
wheel nor the payload holds that file. The method content since rc.25 is
`0be431948`: that sentence, `v3/specification/PRODUCT.md` line 304's dead
citation dropped, and the 13 claims rc.25 left for the owner citing row 12v
in `claim_authority.py`.

## Commits on `release-prep/stdo-3.3`, from `0be431948`

- `4a4c234fc`: the version 3.3.0-rc.26, in the same five places as rc.25.
- `0ad96c351`: `releases/3.3.0-rc.26/`, rc.25's tools with the version set.
  The 46 tool tests pass.
- `325548eec`, the freeze: this directory's three work tools,
  `READ_AT.json`, `rekey_proposals.py` and `write_qualification.py`. Its
  source equals `0ad96c351`'s.
- `ec23760601f57198c79497433a65dfef28797927`, commit B: 18 paths, the same
  paths as rc.25's commit B.
- The records commit: this README and the machine records listed below.

## What exists

- Native commit `dc5f2e47ee37d83b08b969193f27876ae9443893`, tree
  `b2c850d8360afd8d90359e3b5fd4d92962a2850b`, parent `b2e21ad0a`, as at
  rc.25.
- Annotated tag `specification_methodology/v3.3.0-rc.26`, object
  `5a0235a26b498be7fe52c44366c9780858e9c810`. It exists only in
  `D/repo.git`, `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`.
- Manifest SHA-256
  `f73c9ede18eac3985c8687355d0cceb309b822f79c92b79cb1352fbcbba556ca`.
  `D/store1` and `D/store2` install and verify it.
- `D/assets/`:
  - wheel `e1887825…5ee96`, 194,712 bytes
  - runtime `0f4c2273…d09489`, 3,234,836 bytes
  - constraints `8c2b01c2…5127f`, byte-equal to rc.25's
  - Purpose Context archive `c9ff50d7…348462`, 361,336 bytes
  - STDO Skills archive `4353afbc…caac9`, 55,819 bytes

  Each companion archive was built twice, and the two builds are byte-equal.
  The wheel's members equal rc.25's but for the version in `__init__.py`,
  `METADATA` and their two `RECORD` lines.

## Checks, beside rc.25's

| Check | rc.26 | rc.25 |
|---|---|---|
| Whole manager suite | 598 pass | 598 |
| Frame tests | 137 pass | 137 |
| Release tool tests | 46 pass | 46 |
| Payload reference check | 0 breaches, 0 notes (79 files) | 0, 0 |
| Whole v3 Product, installed manager on `D/store304` | 0 breaches, 8 notes | 1, 8 |

- The breach rc.25 left, `specification/PRODUCT.md:304`, is gone; the rest
  of the output equals rc.25's (`rc.26-work/logs/cut-v3-whole-304.txt`).
- The four common design pages and the README have 0 breaches. The v3 names
  record is current. Both outputs equal rc.25's.
- Each group's command names and exits equal rc.25's
  (`rc.26-work/compare_groups.py`). Outputs differ only in:
  - version labels;
  - the wheel's and runtime's bytes;
  - file times in bootstrap listings;
  - this directory's date;
  - a scratch folder's random name in one tool test's refusal;
  - the freeze catalog's method address, which names rc.25's build.
- The manager source record (`dispositions/MANAGER_SOURCE.json`): 24
  files and 23,669 changed lines, against rc.25's 23 and 23,665. The added
  file is `v2/specification/PRODUCT.md`, the exclusion sentence.
- `PREPUBLICATION_QUALIFICATION.json`: 276 commands in 18 groups (255
  passed, 15 refused as intended, 4 known differences, 2 listings). Each
  command's group, name, exit and outcome equal rc.25's. It names each
  output by its path in this directory at the cut. That output now sits at
  the same relative path under `rc.26-work/records/`, with the same digest.
- The probe outputs equal rc.25's recorded ones: install check 5, the
  reproductions, the scope probes, the increment probes (all 1,269 files,
  82 of them text outputs) and the old-shape record. The final checks find
  no `comments/codex` path and no cut tag in the work repository, and they
  find nothing changed in the earlier candidate folders this cut reads.
- Dispositions: 365 claims (251 conserved, 98 superseded, 16 intentionally
  removed) and 382 conserved by rule. Authorities: 285 rule, 74 owner
  decision, 6 mechanical, 0 for the owner. No disposition differs from
  rc.25's. 10 statements differ, by the version alone. The 13 claims rc.25
  left for the owner name the owner's decision (T-009, row 12v); the
  authority of `frames/FRAME_INPUTS.json` adds "as provisional". The
  manager claim's source difference adds the `PRODUCT.md` lines.
  `claim_authority.py` checks its citations against the main checkout's
  tickets with 0 failures (`rc.26-work/logs/authority-check.log`). Nothing
  is accepted.

## Records committed here

The work tools of the freeze, and the records a later step or procedure
reads:

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`.
- `PREDECESSOR_DISPOSITIONS.json`.
- `INSTALLS.json` and `REF_PLAN.json`.
- `native/NATIVE.json`, `dispositions/MANAGER_SOURCE.json` and
  `probes/PROBE_SOURCE.json`, which the next cut's scripts read.

Left out, unlike rc.25: `QUALIFICATION_RECORD.json` (status
`identity-and-operation-checks-passed-not-qualified`, carrier commit B),
`COHORT_DRAFT.json` and `EXPECTED_ASSETS.json`. They are in
`rc.26-work/records/` with the group records. No step script, driver,
release tool of `releases/3.3.0-rc.26/` or work tool of this directory
reads them from a committed records directory. Within this cut, the
qualification step read `COHORT_DRAFT.json` from this directory before the
records commit. From rc.25's directory, rc.26's step scripts read only
`native/NATIVE.json`, `REF_PLAN.json`, `dispositions/MANAGER_SOURCE.json`
and `probes/PROBE_SOURCE.json`, and its compare tools read
`PREPUBLICATION_QUALIFICATION.json` and `PREDECESSOR_DISPOSITIONS.json`;
all six are committed here. The release tools take each record's path as
an argument. rc.25's copies stay where they are.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified. [rc.25's open list](../STDO_3_3_RC25_2026-12-06/OPEN_FOR_OWNER.md)
holds no open item.
