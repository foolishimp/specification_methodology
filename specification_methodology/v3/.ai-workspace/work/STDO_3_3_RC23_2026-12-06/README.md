# STDO 3.3.0-rc.23: the private cut

Ticket T-009 cut 3.3.0-rc.23 privately, once, from the freeze
`058caa64560747879504dcd697c017b1fca52814` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.23/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.22's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.23-work/cut/`
and `rc.23-work/logs/`; each step's command line and output is in
`rc.23-work/logs/cut/<step>.log`, written by `rc.23-work/cut/step.sh`, and
`rc.23-work/cut/phase.sh` ran the steps in rc.20's and rc.22's order, phase
a from the freeze to the pin and phase b from Purpose Context's checks on
commit B to the whole suite.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record.

The designs are
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md),
[the basis reader](../../../build_tenants/common-design/basis-reader.md),
[definition adoption](../../../build_tenants/common-design/definition-adoption.md)
and [the source-line seam](../../../build_tenants/common-design/source-line-seam.md).
This increment changes the first only. The manager's test
`tests/test_reference_scope.py` reads its outcome table and its move rules
from the reference tooling page.

This cut is the ninth small increment on the reference tooling. It holds
the Executive's two items for it:

- **Item 1, `retarget` of an uncited moved text** (design_reframe of how
  `retarget` finds the moved text). `stdo retarget` re-bases the own
  relative links of a moved page or section whether or not anything cites
  it, finding the text by the move: the new place where one is named; where
  none is named, the one other page that holds the moved anchor now; for a
  page split by hand, each section the names record lists under the old
  page at the one other page that holds its anchor now
  (`retarget._own_links`). rc.22 re-based only the own links of a text that
  a citation of the old place led to, so a section moved by hand to
  another folder that nothing cites kept its own links dead. Outcome rows
  73 to 78; the law that `retarget` rewrites enough covers the own links of
  the moved text, found from the move's arguments and the pages, over every
  move.
- **Item 2, the statement read.** Every statement of the reference tooling
  page and every sentence of PRODUCT_DEFINITION's Reference check was read
  against the code and held by a test or a probe
  (`closing/statement-read.md`: 1,230 statements; 962 held by a test, 101
  by a probe, 139 stating no behaviour of the code, 28 not held). The read
  found two failures it repaired in this increment, each design first,
  then a failing test, then code: a moved section's own link to its old
  page names the old page, save one to the moved heading or to a name the
  section carried, which names the page the section went to (outcome row
  79), and the same within the section's own folder (outcome row 80). The
  28 statements not held are listed with their sizes in `OPEN_FOR_OWNER.md`
  (U1, U2, U4); none was small and free of a ruling.
- The release note gains one bullet for both; its Size table is recounted.
  PRODUCT_DEFINITION's Reference check is unchanged, 33,594 bytes.

Commits on `release-prep/stdo-3.3`, from `12683249e` (rc.22's records):

- `68d28c439`: the design text of item 1, the reference tooling page: the
  `retarget` row and Pages and files moved together, the law that
  `retarget` rewrites enough, outcome rows 73 to 78.
- `93072ce8c`: the tests, written first. Run from a `git archive` of this
  commit, whose source equals `12683249e`'s, by `tests/run-from-archive.sh`
  (`tests/tests-first-archive-93072ce8c-*.log`): the outcome table fails at
  the `retarget` cells of rows 73, 74 and 78, and the law that `retarget`
  rewrites enough at rows 73, 74 and 78 and at its reached set; `RemedyLaw`
  passes. The earlier code leaves the section's own link as written, dead
  from the new place, since no citation leads `retarget` to it.
- `93219a4f7`: the code, `retarget._own_links`.
- `3b57baa16`: design, a moved section's own link to its old page; outcome
  row 79.
- `b0c8af8f4`: the tests, written first, run from this commit's archive,
  whose source equals `93219a4f7`'s
  (`tests/tests-first-archive-b0c8af8f4-*.log`): the outcome table fails at
  row 79's `retarget` cell and the law at row 79 and its reached set.
- `9e66fb739`: the code.
- `ffa305e60`: design wording, "outcome row 79" written in full.
- `2f009ddd8`: the release note's bullet; the Size table recounted.
- `716f748a9`: the version 3.3.0-rc.23 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `d542cd17b`: `releases/3.3.0-rc.23/`, rc.22's tools with the version set;
  the 46 tool tests pass. Rehearsal 1 ran on this commit.
- `990864717`: design, outcome row 80, the same rule within the section's
  own folder; the Tests sentence and the traceability Test cell.
- `c3a554eae`: the test, written first, run from this commit's archive,
  whose source equals `d542cd17b`'s
  (`tests/tests-first-archive-c3a554eae-*.log`): the outcome table fails at
  row 80's `retarget` cell and the law at row 80 and its reached set.
- `fd8485084`: the code. Whole suite 595 tests, OK. Rehearsal 2 ran on
  this commit.
- `058caa645`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `8bd11cfde`: commit B.

Each tests-first archive was made by `git archive <commit> --
specification_methodology/v2/src specification_methodology/v2/tests
specification_methodology/v3/build_tenants/common/standards
specification_methodology/v3/build_tenants/common-design/reference-tooling.md
specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md`
into `rc.23-work/tf/<commit>/`, and checked before the run to hold no
`comments` folder.

SPEC_METHOD is unchanged, so every frame keeps its size: the ticket-build
adopt-alone set stays 43,918 bytes, 82 under its limit of 44,000, and the
largest read-first set 19,766, 234 under its limit of 20,000
(`close/frame-sizes.stdout`).

## What exists

- native commit `82009b2a975779cbb060e7f4cad588644176f85b`, tree
  `ab293ff909534c83bfbce83c6d946bf64dce2324`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.23`, object
  `a78578d5d86b35efaea25b33b9708daeac88109b`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `355aa39e7bcc5c678d0c67b7934fe5fd1e566947200d4170ded56e394f7e4adf`
  (`D/assets/stdo-v3.3.0-rc.23-manifest.json`, and the store's
  `releases/v3.3.0-rc.23/manifest.json`); `D/store1` and `D/store2` verify
  valid against it
- manager `stdo 3.3.0rc23`: wheel
  `22d84ef120d685d84c85b3d2dcfddaecc7c5a74696adcaec368b651b7b4c359e`
  (192,574 bytes, its package files equal to the source), runtime
  `5b419c67efafa646eda75e2ae7fb71a2ff8914c86389755910022660f93a6d30`
  (3,232,676 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `8bd11cfde0fb50c1bec10b51f75172bd035f66c3`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest: 18 paths, rc.22's commit B's 20 less the two indexes'
  `SOURCE-DELTA.json`, deltas against rc.7's indexes whose rule digests
  follow the standards' lines; the standards are byte-equal at rc.22's
  freeze and this one, so the rebuilt deltas are unchanged
  (`rc.23-work/cut/commit-b.sh` checks both). Archives:
  `stdo-purpose-context-v3.3.0-rc.23.zip` `3f3e8600…6b8b` (361,328 bytes)
  and `stdo-skills-v3.3.0-rc.23.zip` `a4ce9ba1…efa8` (55,822 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `93fab6f8…7b3d`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `b9509f23…7f5b`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.22's (`rc.23-work/compare_qualification.py`). It
  binds `PREPUBLICATION.md`, `dc5ed96e…7f45`, written once before it.
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `46392f87…c3e0`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `fc3056a2…70c2`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `a04903c3…e3e5`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in the clones `D/rc7-cut-only.git` and
  `D/r10-repo.git` only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.22's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times,
scratch paths and this directory's date are written alike. Each group's
command names and exits were compared with rc.22's by
`rc.23-work/compare_groups.py`, the names written alike; the probe folders
file by file by `rc.23-work/compare_dirs.py`. Where a command's name holds
the predecessor's label (rc.22's `export-rc21`, rc.23's `export-rc22`, in
`catalog`, `index` and `compare`), the names differ by that label only.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918;
  no frame is over a limit. A fresh Product's check is a predicate with 0
  breaches. The manager tests pass (48, 7 and 8), and so does the whole suite
  on the freeze (595 tests, rc.22's 595, none added or removed,
  `closing/test_ids.txt`). Every output equals rc.22's, the whole suite's
  listing too.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.22, and every output equals rc.22's but the bytes and
  digests of the three changed members, the wheel and the runtime, the
  whole payload's word count, two file times in each of four of the
  bootstrap fixture's state listings and a scratch folder's random name and
  the release label in `test_companion_archive`'s stderr. Sizes: the whole
  payload is 325,010 words in 80 files, the standards 292,119 words in 67
  files, the frames 8,903 words in 15 files, as the release note's Size
  table states. The bootstrap fixture's adopted Product is judged with 27
  breaches and 12 notes, the same lines as rc.22. The tools' tests: 46 pass;
  `tools/` gains the expected-assets draft's entry when `s13b` runs, as at
  rc.22. The inventory of 98 members differs from rc.22's only in the
  digests of the two plugin manifests (the version) and the bytes and digest
  of `release-note.md` (47,515 bytes, 373 more).
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.22's.
- `dispositions`: derived with nothing accepted. Against rc.22's freeze the
  derived keys are equal (`keys-equal-freeze`), and the claims conserved by
  rule equal the freeze's but for the proof record's path and digest, as at
  rc.22 (`conserved-equal-freeze` exits 1 and `conserved-equal-but-proof-record`
  0). Against rc.22's record 14 claims' successor sources differ: the two
  plugin manifests, four sections of the release note, the seven
  predecessor-cohort claims and the manager. 11 judgments differ from rc.22's: 10 in
  their statements (the two plugin manifests, the release note's title
  claim, the six predecessor-cohort claims on the Product archive and the
  companions, and the manager, whose statement names this increment's
  `retarget` change) and the dependency edges in their locus alone. No
  disposition differs from rc.22's. `D/scripts/s10a-manager-source.py` ran
  before `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Purpose Context's tests pass on the freeze and
  on commit B; `pc-commit-b` ran once, with the installed cut's root and
  manifest. The page edits ran through `run.py` (`index/12b-pages-check` and
  `index/12c-pages`, by `rc.23-work/cut/p5-run.sh`); they list the same
  replacements as rc.22's once the labels are written alike, the
  predecessor's version and manifest digest being rc.22's where rc.22's
  were rc.21's, and the edits are those commit B holds. `pc-freeze`'s
  catalog lists the indexes the freeze holds, rc.22's build, so its digests
  differ from rc.22's record, which listed rc.21's. The two indexes'
  `SOURCE-DELTA.json` were rebuilt equal to rc.22's, so commit B holds 18
  paths (What exists). The Purpose Context archive is 21 bytes shorter than
  rc.22's and the STDO Skills archive the same length, each built twice and
  byte-equal. Every other output equals rc.22's.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.22's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.22's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone; 26 breaches and 12 notes measured, then a predicate with
  0 breaches and 0 notes. Every output equals rc.22's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.22's.
- `probes` (install check 5, the defects reviewed on rc.11): all 26
  outputs of `named-rc23/` equal rc.22's `named-rc22/`. The probe source is
  rc.20's with `3.3.0-rc.20` written `3.3.0-rc.23`, checked equal file by
  file to rc.22's with its version written anew
  (`probes/PROBE_SOURCE.json`).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of `D/home/r1/product`: `base`,
  `d1`, `d2` and `d1-cited-fragment` equal rc.22's; `d1-cited-fragment` ran
  as a recorded step in `d1`'s copy.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.23-work/scope/probes.sh` through the installed manager and store 1:
  all 27 outputs equal rc.22's cut. The Product copy each probe starts from
  was made before the step, so it ran once.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`:
  - `uncited-moves/` (item 1), nine cases, each also run on installed rc.22
    (`uncited-moves/before-rc22/`); `OPEN_FOR_OWNER.md`, Item 1, before and
    after, gives each step's exit.
  - `section-moved/`: the section moved by hand that nothing cites; its own
    link is re-based by `retarget` and the check ends at 0 breaches, where
    rc.22's left the link dead (`dropped.txt` and `kept.txt` differ from
    rc.22's by that alone).
  - Every other output equals rc.22's: `heading-id-cases/`,
    `withdraw-one-step/`, `moved-together/`, `remedy-cases/`,
    `heading-link/`, `heading-neighbours/`, `retarget-record/`,
    `reviewer-cases/`, rc.22's earlier probes and
    `withdrawn-old-manager-record.txt` (by `rc.23-work/cut/old-shape.sh`,
    `closing/old-shape.sh`). rc.22's `before-rc21/` runs were not run again.
  - Each output equals rehearsal 2's once scratch paths are written alike.
- `compare`: against rc.22, 95 members are equal and 3 differ: both plugin
  manifests and the release note.
- `cohort`, `qualification`: the cohort draft and the expected-assets
  draft by `D/scripts/s13b-cohort-standin.sh`, once, after
  `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json` existed; it
  appends the expected-assets draft's entry to `tools/COMMANDS.json`, as at
  rc.22. Then the qualification record by `s13c-qualification-record.sh`,
  once, which binds `PREPUBLICATION.md` as its scope record; its carrier is
  commit B's full name, which `vars.sh` held before the step
  (`need_full`). Each of `write_qualification.py`, `s13b` and `s13c` ran
  once (`rc.23-work/logs/cut/write-qualification.log`, `s13b-cohort-standin.log`,
  `s13c-qualification-record.log`). All exit 0; names, exits and outputs
  equal rc.22's.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`,
  in the cut's scratch `rc.23-work/cut/`, in `rc.23-work/` or in the cut's
  tag tree. The stand-in selector only in `D/rc7-cut-only.git` and
  `D/r10-repo.git`; no cut or selector tag in the work repository.
  `earlier-candidates-unchanged` counts 0: nothing under `rc.7`, `rc.10` to
  `rc.22`, the stopped rc.11, `rc.13-work` to `rc.20-work` changed since
  07:15 on 6 December, the folders named `*-independent-review-*` and every
  `comments/codex` path pruned before the sweep; `rc.21-work/` and
  `rc.22-work/` are not swept, as the brief asks. The runs on installed
  rc.22 for item 1's before results went through
  `rc.23-work/before/stdo-rc22`, rc.22's installed manager and store 1 with
  `HOME` and `TMPDIR` in `rc.23-work/before/`.
- `closing`: the statement read's evidence (below), the tests-first logs
  are in `tests/`.

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: item 1's nine cases, each also on installed rc.22
(`increment-probes/uncited-moves/`); rc.22's hazard of the section moved
by hand (`section-moved/`); every increment probe rc.22 ran; F1 to F4 and
the other 23 scope probes; the reviewer's reproductions of rc.12; install
checks 1 to 5; every check rc.22 ran, with equal results except the
differences named above.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`, by `rc.23-work/cut/v3check.sh`): the four design pages and
the common design README are 0 breaches and 0 notes in 5 files, exit 0;
the common design folder as a whole is 0 breaches in 10 files; `stdo
record-names --definition stdo_3.json` says the record is current, exit 0
(`rc.23-work/logs/cut-v3-design-pages-304.txt`,
`cut-v3-design-folder-304.txt`, `cut-v3-names-304.txt`). The whole v3
Product measures 5 breaches and 8 notes
(`rc.23-work/logs/cut-v3-whole-304.txt`), equal line for line to the same
check run with installed rc.22's manager before the freeze. They are the
owner's (`OPEN_FOR_OWNER.md`, Dead citations on the Product page).

Shown only by the manager's tests on the source (`test_reference_scope`:
`ScopeTable`, `RemedyLaw`, `RecordStates`, `WriteFaults`, `RetargetLaws`,
`ScopeProperties`; `test_reference_binding`: `NamesAPageNoLongerHolds`,
`WithdrawnIds`, `BasisNamesAcrossAMove`, `DesignCodeUnits`): the outcome
table's 80 rows, each cell; the law that `retarget` rewrites enough over
every move, the own links of the moved text found from the move's
arguments and the pages; the one-step removal over every row; every write
of each command refused in turn, each command on each names-record state
and a record cut at every byte.

## Rehearsals before this cut

`reh1`, from `d542cd17b`, labelled rc.23, built the source head into
`rc.23-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and the increment
probes as the cut's scripts do; every step exited 0
(`rehearsals/reh1*.log`). The statement read's second repair, outcome row
80, came after it (`990864717` to `fd8485084`). `reh2`, from `fd8485084`,
ran the same steps, every one exit 0 (`rehearsals/reh2*.log`): install
check 5's 26 outputs, the 3 reproductions run there and the 27 scope
probes equal rc.22's, and 70 of the 72 increment outputs common to both
equal rc.22's, the two of `section-moved/` differing by item 1. The freeze
differs from `fd8485084` only in this directory's five work tools. The
cut's probes, reproductions, scope probes and increment probes equal
`reh2`'s once scratch paths are written alike.

## The statement read

`closing/statement-read.md` holds it; `OPEN_FOR_OWNER.md`, The statement
read, gives the counts and the 28 statements not held. Its tools and
probes are in `closing/read/`: `statements.py` splits the page and the
Reference check into statements, `table.py` writes the table, and
`closing/read/probes/` holds the probes and every run. Every code unit and
test the four design pages name was checked to exist
(`closing/names_exist.txt`: 147, 26, 16 and 2 names; the only misses are
two file names and the basis reader page's naming convention, `read_basis.function`, as at
rc.22). The code units changed since
rc.22's freeze are `__init__.__version__` and `retarget._own_links`
(`closing/changed_units.txt`, by `closing/changed_units.py`). The test
names on rc.22's freeze and this one are listed by `closing/test_ids.py`
(`closing/test_ids.txt`: 595 on each).
