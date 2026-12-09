# STDO 3.3.0-rc.28: the private cut

Ticket T-009 cut 3.3.0-rc.28 privately, once, on 9 December 2026
(19:34 to 20:28 AEDT), from the freeze
`66f69ec16f52f5e66b43e2c36177c309ac32b72c` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.28/` (`D`).
It follows rc.27's procedure. The step scripts are in `D/scripts/`, moved
one candidate on by `move_scripts.py` (`rc.28-work/port.sh`) and corrected
by named replacement before the run (`rc.28-work/fix_ports.py`). The
drivers are in `rc.28-work/cut/`. Each step's log is in
`rc.28-work/logs/cut/`. No rehearsal cut was made. Under T-009 row 12q, the
group command records are kept outside the repository in
`rc.28-work/records/`.

The manager is rc.27's with its version moved and two printed forms
repaired: its `--help` epilog says that SPEC_METHOD, Citing and checking
states how a Product's pages cite places and what to run, and gives
`stdo check-references --definition <definition> --cited <target>`, then
`stdo record-names --definition <definition> --write` and
`stdo check-references --definition <definition>`; its bootstrap refusal
says to run `stdo sync --definition <definition>` first. `cli.py`,
`product_definition.py` and the refusal `test_toolchain.py` expects change,
and nothing else beyond the version. The payload is rc.27's with the
version moved and the repairs made after an independent review of rc.27
(`2883e2927`, `96c7f292c`, `16565bcef`): every printed form of a command
that takes a Product Definition carries `--definition` in SPEC_METHOD,
Citing and checking, SDLC_DEFAULTS, Verification and stopping, and the
stdo-review, stdo-ticket and stdo-work skills; the release note states the
bootstrap block's new item and New Project's stop and version, and its
Size table is recounted; the frame pages, `FRAME_INPUTS.json` and the frame
index are regenerated on the two standards. `git diff 49439ac73 66f69ec16`
over `v2` and `v3/build_tenants` holds the five version lines and these
repairs, 19 files. The same commits repair
`releases/3.3.0-rc.27/MIGRATION.md` and re-enter Purpose Context's rules
W14, W33 and W41 (`GROUNDS.lock.json`'s section digests of the two
standards, and W41's quotes and text in `RULES.json`), its public manifest
`47af34e5…2627f` at `16565bcef`.

Procedure differences from rc.27:

- Phase a stopped at `s10a` on its first run. `fix_ports.py` wrote the
  manager source record's new standing with an unescaped apostrophe
  (`test_toolchain.py's`) inside a single-quoted Python string, and
  `s10a-manager-source.py` failed to parse before it wrote anything
  (`logs/cut/s10a.attempt1-syntax-error.log`). The apostrophe was escaped,
  that log and `logs/phase-a.attempt1.log` were set aside, and phase a
  resumed from `s10a` (`cut/phase.sh a-rest`, `logs/phase-a-rest.log`).
  Every ported script was then parsed; all pass
  (`logs/s10a-port-error.txt`). Every other step exited as at rc.27 on its
  first run.
- `s0-setup.sh` copies rc.27's harness readers of New Project, which
  already read its six blocks, and so no longer adapts them; rc.27's
  adapted rc.26's (3 and 5 replacements). The cases' and recipes' outputs
  equal rc.27's.
- `p3`'s step `05b` moves rc.27's two index builds into
  `rc.28-work/cut/pad/rc27-index-builds/` where rc.27's removed them with
  `/bin/rm -rf`; its name and exit fold equal to rc.27's.
- Commit B holds 20 paths, rc.27's 18 and the two indexes'
  `SOURCE-DELTA.json` (below).
- `claim_authority.py` gives each of the 13 frame tasks its own authority
  where one pattern gave all of them P1-a, and its corrections follow an
  independent review of rc.27 (Successor dispositions, below).
  `rekey_proposals.py` carries the restated statements (`RC28`,
  `RC28_FRAMES`). `rc.28-work/compare_dispositions.py` checks every changed
  disposition, authority and statement against an explicit list.
  `claims_by_version.py` sets apart the claims that differ in digests and
  sizes alone.
- `write_qualification.py` ran once, after this README's companion
  `PREPUBLICATION.md` was written.

## Commits on `release-prep/stdo-3.3`, from `16565bcef`

- `5a60b0051`: the version 3.3.0-rc.28, in the same five places as rc.27.
- `c60cdfed4`: `releases/3.3.0-rc.28/`, rc.27's tools with the version set.
  Its `RELEASE.md` summary states the manager's and the pages' repairs
  since rc.27, where rc.27's said the manager moved only its version. The
  46 tool tests pass.
- `66f69ec16`, the freeze: this directory's three work tools,
  `READ_AT.json`, `rekey_proposals.py` and `write_qualification.py`, and
  `claim_authority.py`'s corrected authorities. Its source equals
  `c60cdfed4`'s.
- `4b6b5ecc79cb5fd6182c499cbd751ec1d1fa99fc`, commit B: 20 paths, rc.27's
  18 and the two indexes' `SOURCE-DELTA.json`, as at rc.12 to rc.22.
  The two standards' repairs move the source references of five rules of
  the SDLC index (W09, W11, W14, W33, W41) and eleven of the Python index;
  the same development build on exports of rc.27's freeze and of
  `16565bcef` shows it (`rc.28-work/logs/source-delta-measure.log`).
- The records commit: this README, `OPEN_FOR_OWNER.md` and the machine
  records listed below.

## What exists

- Native commit `e4b8e06d4eac328e5fbba4c7970e1b04a7206bfc`, tree
  `4e23524f489d0ba0f2816b9fbbe948d59a2bab38`, parent `b2e21ad0a`, as at
  rc.27.
- Annotated tag `specification_methodology/v3.3.0-rc.28`, object
  `8ffe9b3cb5991d8e2dab462a9afb0accc42c8a84`. It exists only in
  `D/repo.git`, `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`.
- Manifest SHA-256
  `a63699cb0df06e45c102d9f6a15435304875664dcf0bf8bfad4372382c1f9b07`,
  16,072 bytes. `D/store1` and `D/store2` install and verify it.
- `D/assets/`:
  - wheel `e961f7f3…2064f`, 194,748 bytes
  - runtime `1bfe829a…11967`, 3,234,865 bytes
  - constraints `8c2b01c2…5127f`, byte-equal to rc.27's
  - Purpose Context archive `43a2f4b6…cab39`, 361,371 bytes
  - STDO Skills archive `1bd459f3…b0026`, 55,954 bytes

  Each companion archive was built twice, and the two builds are byte-equal.
  Compared member by member with rc.27's (`rc.28-work/compare_assets.py`):
  the wheel differs by the version and in `cli.py` and
  `product_definition.py`; the runtime by the version and its inner wheel;
  the Purpose Context archive by the version and the rebuilt indexes
  (`RULES.json`'s W41, both indexes' `GROUNDS.json` and `INDEX.json`); the
  Skills archive by the version alone. The manifest's entries differ in the
  release's identities and the members the repairs change.

## Checks, beside rc.27's

| Check | rc.28 | rc.27 |
|---|---|---|
| Whole manager suite | 598 pass | 598 |
| Frame tests | 137 pass | 137 |
| Release tool tests | 46 pass | 46 |
| Payload reference check | 0 breaches, 0 notes (79 files) | 0, 0 |
| Whole v3 Product, installed manager on `D/store304` | 0 breaches, 8 notes | 0, 8 |
| Manifest members against the predecessor's | 84 equal, 14 differ | 93, 5 |
| ticket-build adopt-alone, of 44,000 bytes | 43,996 (4 to spare) | 43,918 (82) |
| ticket-build read-first, of 20,000 bytes | 19,844 (156 to spare) | 19,766 (234) |

- The outputs of the whole v3 Product's check, the common design folder's
  and pages' checks and the names record equal rc.27's
  (`rc.28-work/logs/cut-v3-*-304.txt`).
- Each group's command names and exits equal rc.27's
  (`rc.28-work/compare_groups.py`). Outputs differ in:
  - version labels;
  - the wheel's and runtime's bytes;
  - file times in bootstrap listings;
  - a scratch folder's random name in one tool test's refusal;
  - and, from the repairs: the frame sizes (ticket-build adopt-alone
    43,996 and read-first 19,844, against 43,918 and 19,766); the payload's
    words (325,816 against 325,680) and the standards' (292,134 against
    292,122); the manifest and export members compared with the
    predecessor's; the rekey's and derivation's counts (249 conserved and
    100 superseded against 251 and 98; fingerprint changed, read again and
    restated 73, 77 and 38 against 71, 74 and 31). The link checks',
    `proof.py`'s and the package check's counts equal rc.27's.
- The manager source record (`dispositions/MANAGER_SOURCE.json`) lists the
  same 24 files as rc.27's. Its changed lines differ from rc.27's, the
  version and this directory's name apart, in the epilog's four lines
  (six now), the refusal's line and the test's expected refusal. Its
  standing names the two printed forms and the three files.
- `PREPUBLICATION_QUALIFICATION.json`: 294 rows in 18 groups, 276 of them
  commands (255 passed, 15 refused as intended, 4 known differences, 2
  listings). Each command's group, name, exit and outcome equal rc.27's. It
  names each output by its path in this directory at the cut. That output
  now sits at the same relative path under `rc.28-work/records/`, with the
  same digest.
- The probe outputs equal rc.27's recorded ones (`rc.28-work/dirs.sh`):
  install check 5 (26 files), the reproductions (4), the scope probes (27),
  the increment probes (1,269 files outside one fixture repository's `.git`
  folder) and the old-shape record (15). That `.git` folder,
  `reviewer-cases/w-record-cut-by-hand`, differs as at rc.27, in its index,
  its commit's time and its committed `stdo_default.json`. The final
  checks find no `comments/codex` path and no cut tag in the work
  repository, and they find nothing changed in the earlier candidate
  folders this cut reads.
- Dispositions: 365 claims (249 conserved, 100 superseded, 16
  intentionally removed) and 382 conserved by rule, 6 of them at new line
  positions only. Authorities: 284 rule, 62 owner decision, 6 mechanical,
  13 for the owner (rc.27: 285, 70, 6, 4). Two dispositions differ from
  rc.27's: stdo-review's Evaluate and stdo-ticket's Procedure, conserved at
  rc.27, are superseded; each gained the obligation to run the reference
  check, and each now stands on SPEC_METHOD, Citing and checking, where it
  stood on SPEC_METHOD, Reference binding. 20 statements differ: 9 by the
  version alone and 11 beyond it, each restated whole. 17 authorities
  differ:
  - the release note's Corrected method names, in its part not covered,
    the sentence the note gained on New Project's stop and version;
  - COORDINATED_HANDOFF's Review Flow From The Selected Basis and the
    tasks of the frames `ac-task-a`, `binding`, `bootstrap`,
    `configuration`, `dm-task-d`, `eb-task-d`, `member-build-assess` and
    `stale-summary` open with "no rule or recorded decision found: for the
    owner; not covered:", name the new part, and after "the rest stands
    on:" repeat their rc.27 authority byte for byte;
  - the tasks of `acceptance-release`, `product-composition`, `rf-task-a`,
    `rf-task-b` and `traversal-task-f`, which change mood alone, add
    REFERENCE_FRAME, Minimal frame declaration to their P1-a authority;
  - the two skill sections above.

  `rc.28-work/compare_dispositions.py` checks each against its allowed form
  and finds no failure. `claim_authority.py` checks its citations against
  the main checkout's tickets with 0 failures
  (`rc.28-work/logs/authority-check.log`). Nothing is accepted. [The open
  list](OPEN_FOR_OWNER.md) holds the 13.

## Findings beside the version and the repairs

- rc.27's statement for COORDINATED_HANDOFF's Review Flow From The
  Selected Basis quoted the prohibition's "review cadence or optional
  priority policy" as "cadence or policy". The page says "review cadence or
  optional priority policy" at both cuts; what widened is "a 3.0.4 skill"
  to any loaded skill, "an older Product-selected method" to the method the
  Product selects, and "the candidate's" to "a candidate method's".
  rc.28's statement and authority state that.
- Of the 13 frame tasks, 8 change more than mood: the three the
  independent review named (`bootstrap`, `member-build-assess`,
  `stale-summary`) and five more (`ac-task-a`, `binding`, `configuration`,
  `dm-task-d`, `eb-task-d`), each read against REFERENCE_FRAME, Minimal
  frame declaration (`rc.28-work/frame-task-reading.txt`).
- GETTING_STARTED's Use The Selected Native Skills and Read The Installed
  Documentation rest on the block New Project gained and keep their
  earlier authority, as at rc.27; the open list says so.

## Records committed here

The work tools of the freeze, and the records a later step or procedure
reads:

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`.
- `PREDECESSOR_DISPOSITIONS.json` and `OPEN_FOR_OWNER.md`.
- `INSTALLS.json` and `REF_PLAN.json`.
- `native/NATIVE.json`, `dispositions/MANAGER_SOURCE.json` and
  `probes/PROBE_SOURCE.json`, which the next cut's scripts read.

Left out, as at rc.27: `QUALIFICATION_RECORD.json` (status
`identity-and-operation-checks-passed-not-qualified`, carrier commit B),
`COHORT_DRAFT.json` and `EXPECTED_ASSETS.json`. They are in
`rc.28-work/records/` with the group records. No step script, driver,
release tool of `releases/3.3.0-rc.28/` or work tool of this directory
reads them from a committed records directory. Within this cut, the
qualification step read `COHORT_DRAFT.json` from this directory before the
records commit.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified.
