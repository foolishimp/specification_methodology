# STDO 3.3.0-rc.16: the private cut

Ticket T-009 cut 3.3.0-rc.16 privately, once, from the freeze
`62dfc7fb2475b07570c6660a6d1ec5a9e7151e6d` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.16/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.15's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.16-work/cut/`
and `rc.16-work/logs/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record.

The reference tooling's design is
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md).
The manager's test `tests/test_reference_scope.py` reads its outcome table
from that page.

This cut is the second small increment on the reference tooling. rc.15's
code is kept. For each of three items the design text came first, in its own
commit, then tests that fail on `2e0f36a58` for the stated reason, then the
code. The rulings are the Executive's (`OPEN_FOR_OWNER.md`).

- **Item 1, generated-region markers.** A pair of marker lines opens a
  generated region only where its writer places it and as its writer writes
  it, read from each writer's code: the frame generator's `frame-common` and
  `frame-index` pairs in `standards/README.md` beside
  `frames/FRAME_INPUTS.json`, each marker alone on its line, one start line
  and one end line, the start first; the bootstrap block in a declared
  bootstrap target, each marker alone on its line and written once in the
  page's text (`reference_binding._frame_readme`, `_marked_region`,
  `_skip_lines`). Anywhere else, and in any other form, a marker line is an
  HTML comment and the lines after it are read. What a lawful region holds is
  not compared with what its writer would write.
- **Item 2, the citer listing of a gone target.** `--cited` of a target
  that does not exist, a page, file or folder not there, named by its path
  from the root, or a heading, alias or id its page does not hold, lists the
  citations of it that the check reads, each dead, and exits 0; it is an
  error only where no citation the check reads names it
  (`reference_binding._cited_target`, `_cited_page`, `cited_by`).
  PRODUCT_DEFINITION's `--cited` sentences for a heading and a page now list
  an id's lines only where the check reads it, as rc.15's id sentence says.
- **Item 3, pages and files moved together.** `stdo retarget` leaves as
  written, and lists as kept with the old place it named, a moved text's own
  link whose target is gone from the old place and resolves from the new,
  but for a gone Markdown page the names record never listed, which C1 still
  re-bases (`retarget._own_links`, by `_Moved.unknown`, the predicate the
  check's message decides by). The design page states the one exception to
  the named-command law this leaves.
- **Item 4, the release note.** Changes to the manager gains a line for each
  item an adopter can meet and for the refusal of `--cited <id>` for an id
  held only where the check reads none; the `stdo retarget` bullet is
  restated.

Commits on `release-prep/stdo-3.3`, from `2e0f36a58`:

- `946a5d078`, `0acc284cb`, `b05f46c54`: the design page, one commit per
  item: the marker contract read from each writer's code; the citer listing
  of a target that does not exist (the cited operation's totality, the
  citer-listing law and the outcome table's `--cited` cells for a dead
  target); the section "Pages and files moved together", with the law's one
  exception. Each law names its tests.
- `166c29459`: the tests, written first. On `2e0f36a58`'s code 18 subtests
  fail, each for its item's reason (`tests/scope-on-2e0f36a58.log`): the
  marker test, the co-move test and property, the gone-target test (five
  subtests), the id test and the property page's copied-marker line (item 1),
  and the outcome table's `--cited` cells of rows 1, 2, 4 and 5 and the four
  operations of the new row 36.
- `300d47796`: the v3 names record lists the new design heading (1 added),
  written by `stdo record-names --write` from the source manager.
- `5fe5243c8`: the code (`reference_binding.py`, `retarget.py`),
  PRODUCT_DEFINITION, Reference check (the generated-records bullet, the
  `--cited` heading and page sentences, the gone-target sentence, the
  own-links sentence) and the release note's Changes to the manager. Two
  tests of `test_reference_binding.py` that asserted rc.15's refusal of a
  heading a dead citation names now expect its listing; on `2e0f36a58` they
  fail (`tests/binding-amended-on-2e0f36a58.log`, 9 subtests).
- `03558443d`: the design page, PRODUCT_DEFINITION and the release note say
  that a page removed rather than moved, beside a namesake at the new place,
  is kept like one moved with the text; a gone target outside the root that
  a link names is listed, and its test case added.
- `7a57cfaf0`: the version 3.3.0-rc.16 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `23066baac`: `releases/3.3.0-rc.16/`, rc.15's tools with the version set;
  the 46 tool tests pass.
- `1fd50ff22`: the release note's Size table recounted. The whole suite
  passes on this commit: 541 tests (`tests/suite-on-1fd50ff22.log`).
- `62dfc7fb2`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `acf81872b`: commit B.

PRODUCT_DEFINITION, Reference check grows by 837 bytes, to 31,198 by
`STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` (30,361 at rc.15's
freeze). SPEC_METHOD is unchanged, so every frame keeps its size: the
ticket-build adopt-alone set stays 43,918 bytes, 82 under its limit, and the
largest read-first set 19,766, 234 under.

## What exists

- native commit `c1441a41db2f6d4e85621c25227dd557c193fcc1`, tree
  `b4b6bab27da4a54c88bf7339b1a48c711cac5268`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.16`, object
  `7f8fcc02a8c73809ed555026d6bf263edbade210`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `5c4da0cd848d0afb56f5a6235b66960c0345d9f8334b3fd61cf909aa241ec688`;
  `D/store1` and `D/store2` verify valid against it
- manager `stdo 3.3.0rc16`: wheel
  `bfbc89f3d2c8cf66a04eb430e6fc593fc85a5362b9695ee182aea497406258d2`
  (174,036 bytes, its package files equal to the source), runtime
  `ef16590a9c3ef9ea840adc6f0a8b257c9169c8b81ff4ad1445943716b8288352`
  (3,214,126 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `acf81872b94afbb3623c42a1d7a655302f2a98ea`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest. Archives: `stdo-purpose-context-v3.3.0-rc.16.zip`
  `cc8855bc…31fc` (361,337 bytes) and `stdo-skills-v3.3.0-rc.16.zip`
  `5fd447f3…f5af` (55,819 bytes), each built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `a191e791…3e21`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `a458b271…aa36`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `5753dc93…3655`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `1f376a99…6f96`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `4db36e45…4236`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in `D/rc7-cut-only.git` and `D/r10-repo.git`
  only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.15's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times and
scratch paths are written alike.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918.
  A fresh Product's check is a predicate with 0 breaches. The manager tests
  pass (48, 7 and 8), and so does the whole suite on the freeze (541
  tests). `D/scripts/s3-suite.sh` exits 1 because its last `grep` finds no
  failure line; the suite itself exits 0.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.15, and every output equals rc.15's but the bytes and
  digests of the four changed members, the wheel and the runtime, and the
  word counts. Sizes: the whole payload is 323,464 words in 80 files, the
  standards 291,679 words in 67 files, the frames 8,903 words in 15 files,
  as the release note's Size table states. The bootstrap fixture's adopted
  Product is judged with 27 breaches and 12 notes, the same lines by path,
  line and kind as rc.15. The tools' tests: 46 pass.
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.15's but the two heading lists of `PRODUCT_DEFINITION.md`, whose line
  numbers after the Reference check move with this increment's text.
- `dispositions`: derived with nothing accepted. `rekey_proposals.py` read
  again the 12 claims whose fingerprint differs from rc.15's freeze and the
  manager. 11 judgments differ from rc.15's, in statements and loci only:
  the two plugin manifests, the release note's title, the seven
  predecessor-cohort claims and the manager. No disposition differs from
  rc.15's. `D/scripts/s10a-manager-source.py` ran before
  `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Against rc.15's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B. On rc.15's commit B and on this one, the
  catalog answers with exit 0 and 70,071 bytes, both without a budget and
  at the stated 131,072 bytes.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.15's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.15's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 26 breaches and 12 notes; after the 28
  recorded hand edits, the adoption record and `record-names`, it is a
  predicate with 0 breaches and 0 notes. Every output equals rc.15's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.15's.
- `probes` (install check 5, the defects reviewed on rc.11): all 26 outputs
  of `named-rc16/` equal rc.15's `named-rc15/`.
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of the Product the agent route left
  (`D/home/r1/product`): `base`, `d1`, `d2` and `d1-cited-fragment` equal
  rc.15's. `d1`: exits 0 1 0 0 0; the dead links to
  `delivery-instructions.json` and `notes.txt` are reported, and after the
  files are created `--cited` lists one link to each. `d1-cited-fragment`,
  run by hand in `d1`'s copy: `--cited` refuses a fragment after
  `notes.txt` (exit 2). `d2`: exits 0 0 1 0 0; the command the message names
  writes `reports/report.html?team=sales#summary` and the check passes.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.16-work/scope/probes.sh` through the installed manager and store 1, on
  copies of `D/home/r1/product`: 27 probes. F1 (`p03`), F2 (`p05`), F3
  (`p18`) and F4 (`p02`, `p21`, `p21b`) are reported or repaired as at
  rc.15. 23 outputs equal rc.15's cut. Four differ by this increment's
  items:
  - `p12.txt` (item 1): the `frame-common` pair copied onto a requirements
    page opens no region; the dead link `gone-generated.md` between the
    markers is reported (exit 1, where rc.15 passed);
  - `p22.txt` (item 1): the two links between a copied pair are listed by
    `--cited` and rewritten by `stdo retarget` (one citation more in each
    listing and each move);
  - `p14.txt` (item 2): with `ROADMAP` removed, `--cited ROADMAP` and
    `--cited ./ROADMAP` list the dead link `../../ROADMAP` and exit 0, where
    rc.15 refused both; this matches the outcome table's row 5 ("dead:
    listed"). The refusal for `report.html?team=sales` adds that no citation
    the check reads names it;
  - `p23.txt` (item 2): the refusal for `water.md#/nothing` adds the same.

  Each output equals the rehearsal's once paths are written alike.
- `increment-probes` (this increment's behaviours), by
  `D/scripts/increment_probes.sh` through `D/bin/stdo-private` on copies of
  `D/home/r1/product`; each output equals the rehearsal's:
  - `ids` (item 1 on rc.15's B1): exits 0 0 0 0 0 0 2. `--cited REQ-001`,
    its heading and its page each list `citer.md` lines 3 and 10, line 10
    between `frame-index` markers that open no region on a requirements
    page; the code span, comment, code block and `tool.py` that also hold it
    are not listed. `--cited REQ-777`, held only in a code span, exits 2.
  - `declared-never`, `declared-recorded`, `own-links`: equal rc.15's.
  - `co-move` (item 3): exits 0 0 0 0 0 0 0. `x.md` and `notes.txt` moved
    together by hand; `stdo retarget` of the page leaves `notes.txt` as
    written and lists it as kept, naming the old place; the check passes and
    names no command.
  - `generated-region-markers` (item 1): exits 0 0 1 0 1. On a requirements
    page, dead links between exact `frame-index` markers, between markers
    indented by three spaces, and after a start marker with no end are each
    reported (lines 4, 8 and 12). In `build_tenants/default/design/standards/README.md`
    beside `frames/FRAME_INPUTS.json`, the dead link between exact
    `frame-common` markers is not read and the one between indented
    `frame-index` markers is reported (line 8).
  - `gone-file-cited` (item 2): exits 0 0 1 0 0 0 2 2 2. With `notes.txt`,
    `gone.md` and the heading `q.md#gone-heading` missing, the check reports
    3 dead citations; `--cited` of each by its path from the root lists its
    one citation and exits 0; `--cited notes.txt` by its name alone, a page
    nothing cites and a heading nothing cites exit 2.
- `compare`: against rc.15, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the qualification record,
  written after `PREPUBLICATION.md`, each once.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.16-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository. `earlier-candidates-unchanged` counts 3 entries changed
  under the earlier candidates since this work began, by inode change time:
  `rc.15/scripts/__pycache__/move_scripts.cpython-311.pyc`, its folder and
  `rc.15/scripts`. They are this work's: a bytecode cache Python wrote at
  06:11:56 when rc.15's `move_scripts.py` was imported to port the scripts.
  No file of rc.15 changed. The cache and its folder were removed by hand
  after the final group, so `rc.15/scripts` holds the files it held; its
  change time stays later. Nothing under `rc.7`, `rc.10` to `rc.14`,
  `rc.13-work`, `rc.14-work` or `rc.15-work` changed.

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: the three items' reproductions and rc.15's declared-page cases,
`--cited` id probe and own-links probe (`increment-probes/`); F1 to F4 and
the other 23 scope probes (`scope-probes/`); the reviewer's reproductions of
rc.12 (`reproductions/`); install checks 1 to 5; every check rc.15 ran, with
equal results except the differences named above.

The design page and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`): the design page is 0 breaches and 0 notes, exit 0, and
`stdo record-names --definition stdo_3.json` says the record is current,
exit 0.

Shown only by the manager's tests on the source (`test_reference_scope`,
classes `ScopeTable`, `ScopeProperties`, `ScopeFindings`): the outcome
table's rows on real fixture files, read from the design page, row 36 (a
form between marker lines outside their writer's place or form) among them;
the co-move of a page and its file; the property that no command
a message names turns a live citation dead, over the moves of the property
page and a co-move; the bootstrap block's contract (a declared target, one
pair, each marker alone; a pair written twice or in an undeclared page is
read); a gone target outside the root; and rc.15's cases.

## Rehearsal before this cut

`reh1`, from `1fd50ff22`, labelled rc.16, built the source head into
`rc.16-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and this increment's
probes as the cut's scripts do (logs in `rehearsals/`). Every result equals
the cut's once paths and identities are written alike. Against rc.15's
rehearsal, the differences are the items' own (`p12`, `p14`, `p22`, `p23`,
`ids`, `co-move`, and the two new probes). It found nothing to repair. The
keyed derivation on the rehearsal's cut tree lists the same 365 fingerprints
as on `build_tenants/common` at `1fd50ff22`. The freeze differs from
`1fd50ff22` only in this directory's five work tools.

## What item 1 found

In the method's pages, nothing. The payload checks at 0 breaches and 0
notes in 79 files, as at rc.15; its frame README is the one page that holds
the frame generator's markers, in its writer's place and form, and the two
agent templates, which hold the bootstrap block's markers and are no
declared bootstrap target, are now read whole and hold nothing the check
reports. The whole v3
Product's measure against its basis store is 9 breaches and 8 notes, the
same lines as rc.15 by the installed manager (`rc.16-work/logs/cut-v3-whole-304.txt`)
and the same set as `2e0f36a58`'s code gives on the source head. Purpose
Context and STDO Skills hold no marker line. On rc.15's case Products (the
bootstrap fixture's new and adopted Products, the moved rc.7 and rc.10
Products, the Product the agent route left), the source head's check and
`2e0f36a58`'s give the same lines.

Outside the payload, four links into the untracked
`.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/` stay
among the v3 Product's breaches, left for the owner (`OPEN_FOR_OWNER.md`).
