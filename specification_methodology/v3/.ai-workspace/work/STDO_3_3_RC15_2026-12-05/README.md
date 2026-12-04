# STDO 3.3.0-rc.15: the private cut

Ticket T-009 cut 3.3.0-rc.15 privately, once, from the freeze
`6645ab7459c1dcce67fc7941bd59bc8d3efd3e7d` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.15/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.14's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.15-work/cut/`
and `rc.15-work/logs/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record.

The reference tooling's design is
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md):
its carrier sets, operations, laws, outcome table and traceability. The
manager's test `tests/test_reference_scope.py` reads its outcome table from
that page; this cut writes no scope record of its own.

This cut is an increment. The owner asked for "an incremental fix - to
address the incomplete designs". rc.14's code is kept, and its code, tests
and rule text are brought into conformance with the design page, by the
difference list
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.15-work/design/DIFFERENCES.md`:
items B1 and B3 to B12, and C1 by the Executive's amended ruling 5. B2, C2
and C3 are not built.

- **B1.** `--cited <id>` lists an id only where the check reads it as one:
  the prose of a Markdown page, outside code spans, code blocks, HTML
  comments and generated regions, the declaring lines aside
  (`reference_binding._id_token`, `_id_lines`, `cited_by`). A bare id held
  only where the check reads none is refused (exit 2).
- **B3.** PRODUCT_DEFINITION, Citers, names record and moves: `--cited <id>`
  lists each line of prose that holds the id, outside code, comments and
  generated regions.
- **B4.** `_Moved.left_as_written` decides a page the definition declares by
  the names record: a fragment that no page holds and the record does not
  list under the page is left as written, and the message names no command.
- **B5.** `stdo retarget` builds one `_Moved` from the names record and the
  declared pages and asks the same predicate. For a declared page whose new
  page lacks a recorded fragment, it rewrites the citation's path alone and
  lists the fragment beside the change; the exit is unchanged.
- **B6.** Two tests: a declared page moved by hand, with a fragment it never
  held, and with a fragment the record lists.
- **B7.** PRODUCT_DEFINITION, How a citation resolves and Citers, names
  record and moves: the declared-page condition and the path-alone rewrite.
- **B8.** `test_reference_scope` reads its rows from the design page's
  outcome table (`design_rows`); the test bound to rc.14's `SCOPE.md` is
  replaced by `ScopeTable.test_the_design_page_is_the_tables_one_source`.
- **B9.** `ScopeProperties.test_a_every_line_has_one_outcome_across_all_readers`:
  one page with each form in each region, 26 lines, each line one outcome
  across the link, bare-path, plain-form, id and label readers.
- **B10.** `v2/design/TOOLCHAIN_MANAGER.md` routes the reference tooling to
  the design page in one line; its three operation bullets and its
  `reference_binding.py` component text are removed.
- **B11.** `v3/stdo_3.names.json` lists the design page's names (10
  entries), written by `stdo record-names --write` through the private
  wrapper.
- **B12.** An error inside `check-references` (its `--cited` included),
  `record-names` or `retarget` that is not the manager's own is reported as
  a defect of the manager and exits 2 (`cli.REFERENCE_COMMANDS`).
- **C1.** `stdo retarget` re-bases a moved text's own relative links, a link
  dead before the move included: each names from the new place what it named
  from the old, so a dead link keeps naming the same missing target and
  stays reported (`retarget._own_links`). It never rewrites a link in text
  that did not move, other than a citation of the moved place.
  `ScopeFindings.test_f3_a_moved_pages_dead_link_stays_dead_and_reported` is
  rewritten for it. PRODUCT_DEFINITION and the release note say so.

Two additions to the design page, asked for with the increment:

- **The breach-or-note condition per kind** (the breach-kind table). Writing
  it found that the rule's line-range cell said less than the code reads; the
  cell now says "a page's path with a line, or a line anchor, in a link or
  not".
- **The generated-region marker contract** (section "Generated regions").
  Writing it found that the check reads the frame markers on every page, and
  a marker line with spaces around it, while the frame generator writes them
  only in the standards' README and requires the exact line; a dead link
  between copied markers on any page passes (`aside/generated-region-markers.txt`).
  Not changed: `OPEN_FOR_OWNER.md`.

Commits on `release-prep/stdo-3.3`, from `ac16dbaf1`:

- `f48c27ffd`: the tests, written first. On `ac16dbaf1` 8 fail and 4 error
  for their items' reasons (`tests/scope-on-ac16dbaf1.log`): B1, B6 (two),
  C1, B9's four id lines and B12's four commands. B8's one-source test and
  B9's other 22 lines pass there by design: they hold behaviour rc.14
  already had. `tests/suite-on-ac16dbaf1.log` is the whole suite on
  `ac16dbaf1` before these tests: 532 pass.
- `969f8a047`: the code (`reference_binding.py`, `retarget.py`, `cli.py`),
  the design page (the two additions, a test name for every law and a code
  unit for every row), PRODUCT_DEFINITION, Reference check (the B3, B7 and
  C1 sentences and the line-range cell), TOOLCHAIN_MANAGER (B10) and the
  release note's Changes to the manager.
- `d239fe12a`: the version 3.3.0-rc.15 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `2f0df9736`: `releases/3.3.0-rc.15/`, rc.14's tools with the version set;
  the 46 tool tests pass.
- `7eec587e7`: the release note's Size table recounted.
- `cd44f0bea`: the v3 names record (B11).
- `278e48c38`: a probe found that a file moved by hand with its page is
  re-based to the old place by C1; the release note says so, and its Size
  table is recounted. The whole suite passes on this commit: 537 tests
  (`tests/suite-on-278e48c38.log`).
- `6645ab745`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `585052d80`: commit B.

PRODUCT_DEFINITION, Reference check grows by 557 bytes, to 30,361 by
`STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` (29,804 at rc.14's
freeze). SPEC_METHOD is unchanged, so every frame keeps its size: the
ticket-build adopt-alone set stays 43,918 bytes, 82 under its limit, and the
largest read-first set 19,766, 234 under.

## What exists

- native commit `391301a50b1fd979589a15a501ee6fe7ae9145db`, tree
  `c8719f5676fa9a46f4c370e398f21ccec37e869a`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.15`, object
  `73fef951ad2f7851cc63b9eab9177b60344f594c`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `f66f0f3db28382cb18f45211464aac04d3f0db2253c7a4da94238ef525472c37`;
  `D/store1` and `D/store2` verify valid against it
- manager `stdo 3.3.0rc15`: wheel
  `14326db0e36e64f2a0f155f53ac0a0b9b7701e1f999f4c360580c69f53f48d79`
  (172,839 bytes, its package files equal to the source), runtime
  `4cd2d3fa99a369c69be01ba0591f868da5f879883ca337ffaf94dd8ce8bf445d`
  (3,212,922 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `585052d80642ebb7696e108233b1c7ff032730df`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest. Archives: `stdo-purpose-context-v3.3.0-rc.15.zip`
  `28509d4e…8120` (361,319 bytes) and `stdo-skills-v3.3.0-rc.15.zip`
  `0ffc5b3e…1a66` (55,825 bytes), each built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `7220a9b9…7718`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `3f5fb66b…6722`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `3f957859…70f9`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `1eaf8e8f…2586`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `93c77519…6bde1`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in `D/rc7-cut-only.git` and `D/r10-repo.git`
  only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.14's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times and
scratch paths are written alike.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918.
  A fresh Product's check is a predicate with 0 breaches. The manager tests
  pass (48, 7 and 8), and so does the whole suite on the freeze (537
  tests). `D/scripts/s3-suite.sh` exits 1 because its last `grep` finds no
  failure line; the suite itself exits 0.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.14, and every output equals rc.14's but the sizes of the two
  changed members, the wheel and the runtime, and the word counts. Sizes:
  the whole payload is 323,104 words in 80 files, the standards 291,519
  words in 67 files, the frames 8,903 words in 15 files, as the release
  note's Size table states. The bootstrap fixture's adopted Product is judged
  with 27 breaches and 12 notes, the same lines by path, line and kind as
  rc.14. The tools' tests: 46 pass.
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.14's.
- `dispositions`: derived with nothing accepted. `rekey_proposals.py` read
  again the 12 claims whose fingerprint differs from rc.14's freeze and the
  manager. 11 judgments differ from rc.14's, in statements and loci only:
  the two plugin manifests, the release note's title, the seven
  predecessor-cohort claims and the manager. No disposition differs from
  rc.14's. `D/scripts/s10a-manager-source.py` ran before
  `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Against rc.14's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B. On rc.14's commit B and on this one, the
  catalog answers with exit 0 and 70,071 bytes, both without a budget and
  at the stated 131,072 bytes.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.14's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.14's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 26 breaches and 12 notes; after the 28
  recorded hand edits, the adoption record and `record-names`, it is a
  predicate with 0 breaches and 0 notes. Every output equals rc.14's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.14's.
- `probes` (install check 5, the defects reviewed on rc.11): 71 commands.
  25 of the 26 outputs of `named-rc15/` equal rc.14's `named-rc14/`.
  `field.txt` differs where a citation of the moved `PRODUCT.md`, a page the
  definition declares, names an anchor no page holds and the names record
  does not list: the message now says to correct it by hand and names no
  `stdo retarget` (B4).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of the Product the agent route left
  (`D/home/r1/product`): `base`, `d1`, `d2` and `d1-cited-fragment` equal
  rc.14's. `d1`: exits 0 1 0 0 0; the dead links to
  `delivery-instructions.json` and `notes.txt` are reported, and after the
  files are created `--cited` lists one link to each. `d1-cited-fragment`,
  run by hand in `d1`'s copy: `--cited` refuses a fragment after
  `notes.txt` (exit 2). `d2`: exits 0 0 1 0 0; the command the message names
  writes `reports/report.html?team=sales#summary` and the check passes.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.15-work/scope/probes.sh` through the installed manager and store 1, on
  copies of `D/home/r1/product`: 27 probes. F1 (`p03`), F2 (`p05`), F3
  (`p18`) and F4 (`p02`, `p21`, `p21b`) are reported or repaired as at
  rc.14. 26 outputs equal rc.14's cut. `p14.txt` differs in one command: with
  `ROADMAP` removed, `--cited ROADMAP` exits 2, where rc.14 listed the link
  `../../ROADMAP` under the form `id`; the check does not read that token as
  an id (B1). Each output equals the rehearsal's once paths are written
  alike.
- `increment-probes` (this increment's behaviours), by
  `D/scripts/increment_probes.sh` through `D/bin/stdo-private` on copies of
  `D/home/r1/product`; each output equals the rehearsal's:
  - `ids` (B1): exits 0 0 0 0 0 0 2. `--cited REQ-001`, its heading and its
    page each list `citer.md` line 3 alone; the code span, comment,
    generated region, code block and `tool.py` that also hold it are not
    listed. `--cited REQ-777`, held only in a code span, exits 2.
  - `declared-never` (B4): exits 0 0 1 1 1. After `PRODUCT.md` moves by
    hand, `../PRODUCT.md#nope` is told to be corrected by hand and no
    command is named; `stdo retarget` rewrites the definition's two fields,
    lists the citation as not changed and exits 1.
  - `declared-recorded` (B5): exits 0 0 0 1 0 1. With the heading Product
    Terms renamed in the moved page, the message for
    `../PRODUCT.md#product-terms` names `stdo retarget`; that command, read
    from the message, writes `../PRODUCT-moved.md#product-terms`, lists the
    fragment beside the change and exits 0; the check then names the alias
    to write.
  - `own-links` (C1): exits 0 0 1 0 0 1. After `a/x.md` moves to `b/x.md`,
    its links are written `../a/notes.txt`, `../a/lost.md` and
    `../a/terms.md`; `../a/lost.md` is still reported, though `b/lost.md`
    exists, and `../a/terms.md` still names the file it named, though
    `b/terms.md` exists.
  - `co-move` (C1's consequence): exits 0 0 0 0 0 1 0 0. `x.md` and
    `notes.txt` moved together by hand; `stdo retarget` of the page writes
    `../a/notes.txt`; the check reports it and names `stdo retarget` of the
    file; that command, read from the message, writes `notes.txt` and the
    check passes.
- `compare`: against rc.14, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the qualification record,
  written after `PREPUBLICATION.md`, each once.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.15-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository; nothing under `rc.7`, `rc.10`, `rc.11`, `rc.12`, `rc.13`,
  `rc.13-work`, `rc.14` or `rc.14-work` changed since this work began, by
  inode change time (`earlier-candidates-unchanged`, 0).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: this increment's five probes (`increment-probes/`), the two
declared-page cases and the `--cited` id probe among them; the own-links
probe; F1 to F4 and the other 23 scope probes (`scope-probes/`); the
reviewer's reproductions of rc.12 (`reproductions/`); install checks 1 to 5;
every check rc.14 ran, with equal results except the differences named
above. Two more probes ran on the installed cut, in scratch copies, their
outputs in `aside/`:

- `gone-file-cited.txt`, after the scope probes: with `notes.txt` removed,
  the check reports the dead link and names `stdo retarget` for the file,
  and `--cited` of the file by either path exits 2 ("names no page"), as at
  rc.14.
- `generated-region-markers.txt`, after the records were first committed:
  on a requirements page, dead links between exact `frame-index` markers
  and between markers indented by three spaces are not reported; a dead
  link after a start marker with no end marker is reported (exit 1).

The design page and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`): the design page is 0 breaches and 0 notes, exit 0, and
`stdo record-names --definition stdo_3.json` says the record is current,
exit 0.

Shown only by the manager's tests on the source (`test_reference_scope`,
classes `ScopeTable`, `ScopeProperties`, `ScopeFindings`): the outcome
table's rows on real fixture files, read from the design page; the property
that each of 26 lines has one outcome across every reader; that an error
inside a reference command exits 2 (B12, by a patched function; no
installed-cut run can raise one); and rc.14's read-back, plain-form and
stale-record cases.

## Rehearsal before this cut

`reh1`, from `278e48c38`, labelled rc.15, built the source head into
`rc.15-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and this increment's
probes as the cut's scripts do (logs in `rehearsals/`). Every result equals
the cut's once paths and identities are written alike. It found nothing to
repair. The freeze differs from `278e48c38` only in this directory's five
work tools.

## What the stricter check found

In the payload, nothing: it checks at 0 breaches and 0 notes, and lists 3
external URLs as not checked. Outside the payload, the whole v3 Product's
measure against its basis store is 9 breaches and 8 notes, the same lines as
at rc.14: rc.13's four links into the untracked
`.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/` among
them, left for the owner (`OPEN_FOR_OWNER.md`).
