# STDO 3.3.0-rc.17: the private cut

Ticket T-009 cut 3.3.0-rc.17 privately, once, from the freeze
`595deb640549ee587b24a11abccf442404a53da3` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.17/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.16's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.17-work/cut/`
and `rc.17-work/logs/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide, the
pending requirement edit first. `PREPUBLICATION.md` states the scope of the
check record.

The designs are
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md)
and three pages new on this increment:
[the basis reader](../../../build_tenants/common-design/basis-reader.md),
[definition adoption](../../../build_tenants/common-design/definition-adoption.md)
and [the source-line seam](../../../build_tenants/common-design/source-line-seam.md),
each routed from the common design README. The manager's test
`tests/test_reference_scope.py` reads its outcome table from the reference
tooling page.

This cut is the third small increment on the reference tooling, to finish
designs left incomplete. rc.16's code is kept. The design text came first,
in its own commits, then tests that fail on `3896f91b1` for the stated
reason, then the code. The rulings are the Executive's
(`OPEN_FOR_OWNER.md`).

- **Part A, a withdrawn id is never declared again.** The names record
  keeps each id that leaves its ids, by `--drop` or because no page whose
  names it keeps declares it now, in a set `withdrawn`, written after
  `definition` and before `pages`, and only when it holds an id. A
  declaration of a withdrawn id on a page of the Product is a
  `double-declaration` whose remedy is a new id; `record-names` keeps it
  withdrawn, lists where it is declared again and exits 1. A citation of a
  withdrawn id is a dead citation whose message says it was withdrawn and
  names no command. Its form stays known. `record-names --restore <id>`
  takes an id back and is refused for an id the set does not hold. A record
  without the set reads as an empty set; a merged record keeps every id
  either side withdrew, and an id both sets list is withdrawn. The restore
  can give the id to another element; only the command's line and the
  record's diff show it. Before a drop, an id given to another element
  passes unreported. The design page's section Withdrawn ids states both
  limits, and outcome rows 37, 38 and 39 are run by `ScopeTable`.
- **Part B, three corrections to the reference tooling page.** The
  named-command law is stated against the state before the move, as the
  names record witnesses it, with no exception clause, and its property test
  measures before each move and holds both a link live before the move and
  one dead before it. The move-item row and the retarget totality cell say
  what the code does: a target gone from the old place that resolves from
  the new is kept as written, look-alikes included, and listed with its old
  place. "Writes stay inside their codomain" says "a record place". The
  `Implements:` line and the traceability cells marked "none" are unchanged.
- **Part C, three neighbouring designs** in the reference tooling page's
  form, each with its differences classed A (the code conforms), B (small,
  built where a few lines with a test) or C (larger, or the owner's):
  - the plugin's basis reader, `read_basis.py`: a total function over line
    kinds and the guard test over every shipped page. A 3, B 1, C 2. Built:
    D3, the reader's anchor of heading words now equals the check's for
    words holding an inline link, an image, an autolink or an entity, or
    letters not composed (no shipped heading was affected), with a test and
    the anchors compared in the shipped-page guard;
  - what `stdo adopt` writes into a Product Definition: the fields, their
    sources, and the law that adopt never writes a value its own check
    reports, which does not hold for the locator fallback (D1). A 3, C 1;
  - the seam between the two source lines: the facts, what each definition
    declares, what crosses. B 1, C 3. Built: D1, a test that every code unit
    a design page names exists. The settlement is proposed in
    `OPEN_FOR_OWNER.md`; no definition changed.

Commits on `release-prep/stdo-3.3`, from `3896f91b1`:

- `32db67823`, `d4d9ba202`, `488a13868`: the design text, one commit per
  part: the reference tooling page's withdrawn ids (Part A) and its three
  corrections (Part B); the three new pages and their routes in the common
  design README (Part C).
- `369f461a1`: the design checks settled before the tests (wording on the
  adoption, reference tooling and seam pages), and the v3 names record
  written for the new design headings by `stdo record-names --write` from
  the source manager.
- `2504bf330`: the tests, written first, and one clause of the named-command
  law ("on the Product's pages"; a page moved by hand is reported at the
  names record) that came with the property test's exclusion of the names
  record's own reports. The committed tests fail on `3896f91b1`'s code for
  the stated reasons, rerun on a `git archive` of `2504bf330`:
  - Part A (`tests/part-a-tests-on-3896f91b1-tests-2504bf330.log`): 16
    tests, 9 failures and 1 error: the 7 `WithdrawnIds` tests (no withdrawn
    set, no `restore`, the message lacks "was withdrawn"), outcome row 37's
    `check-references` and `record-names` cells, and row 38's `restore`
    keyword refused (`TypeError`). Part B's property test passes on the old
    code, as it should: Part B corrects the design to what the code does.
  - Part C (`tests/part-c-tests-on-3896f91b1-tests-2504bf330.log`): 22
    tests, the 5 anchor subtests of D3 fail; `DesignCodeUnits` passes, a
    guard of names that exist.
  - `tests/part-a-tests-on-3896f91b1.log` (11 tests, 10 failures, 1 error)
    was taken on the working tree at 07:30, before the commit at 07:32,
    with a property test that still counted the names record's own reports;
    it is kept as that run.
- `afafa4947`: the code (`reference_binding.py`, `cli.py`, `read_basis.py`),
  PRODUCT_DEFINITION, Reference check and the release note's Changes to the
  manager; with it the basis reader page's D3 row restated as built and one
  `WithdrawnIds` assertion narrowed to the id under test.
- `c26b40746`: the version 3.3.0-rc.17 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `1265a9359`: `releases/3.3.0-rc.17/`, rc.16's tools with the version set;
  the 46 tool tests pass.
- `f8b3bf976`: the release note's Size table recounted. The whole suite
  passes on this commit: 551 tests (`tests/suite-on-f8b3bf976.log`).
- `83aba0105`: the basis reader page's difference rows in id order, a
  design commit after the code that changes row order only.
- `595deb640`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `6600c6283`: commit B.

PRODUCT_DEFINITION, Reference check grows by 441 bytes, to 31,639 by
`STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` (31,198 at rc.16's
freeze). SPEC_METHOD is unchanged, so every frame keeps its size: the
ticket-build adopt-alone set stays 43,918 bytes, 82 under its limit, and the
largest read-first set 19,766, 234 under.

## What exists

- native commit `f19cbe3b78c8704f2c713c22ff66e404dc833c13`, tree
  `6edb991d6175f25f038d1ca1a16aa19b5dc4298f`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.17`, object
  `289d0eeb99bebd1eea34c18d67fec5ed4ab0c847`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `a776d9acbb45f1438a4fbe67a609bb7d7b8c081c1c2b2d1d5397d7ad8e7e2a58`;
  `D/store1` and `D/store2` verify valid against it
- manager `stdo 3.3.0rc17`: wheel
  `a4ec61f2245eb2f19a41bac036ca88ad607506bbcbe35c4a759194be791e8f41`
  (175,371 bytes, its package files equal to the source), runtime
  `c25b741909ed8f70754d3cc3226b3993576f65ba8fc7be66cb9975c8c70f56b1`
  (3,215,464 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `6600c628310d368e9bbef77e1540ca24612931b3`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest. Archives: `stdo-purpose-context-v3.3.0-rc.17.zip`
  `db9a130b…06ed` (361,323 bytes) and `stdo-skills-v3.3.0-rc.17.zip`
  `319130eb…dcdf` (55,817 bytes), each built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `8ea887c4…d0c6`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `51ab66c3…9706`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.16's
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `d86577f2…9d66`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `2744ce54…740e`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `5628e712…0b0d`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in `D/rc7-cut-only.git` and `D/r10-repo.git`
  only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.16's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times and
scratch paths are written alike.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918.
  A fresh Product's check is a predicate with 0 breaches. The manager tests
  pass (48, 7 and 8), and so does the whole suite on the freeze (551
  tests). `D/scripts/s3-suite.sh` exits 1 because its last `grep` finds no
  failure line; the suite itself exits 0.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.16, and every output equals rc.16's but the bytes and
  digests of the five changed members, the wheel and the runtime, and the
  word counts. Sizes: the whole payload is 323,669 words in 80 files, the
  standards 291,763 words in 67 files, the frames 8,903 words in 15 files,
  as the release note's Size table states. The bootstrap fixture's adopted
  Product is judged with 27 breaches and 12 notes, the same lines by path,
  line and kind as rc.16. The tools' tests: 46 pass.
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.16's but the two heading lists of `PRODUCT_DEFINITION.md`, in which 18
  of 30 headings open 5 lines later, after the Reference check's added text.
- `dispositions`: derived with nothing accepted. `rekey_proposals.py` read
  again the 12 claims whose fingerprint differs from rc.16's freeze and the
  manager. 11 judgments differ from rc.16's, in statements and loci only:
  the two plugin manifests, the release note's title, the seven
  predecessor-cohort claims and the manager, whose statement gains a
  sentence on withdrawn ids. No disposition differs from rc.16's.
  `D/scripts/s10a-manager-source.py` ran before
  `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Against rc.16's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B. `pc-commit-b` first ran without the
  installed cut's root, so it holds `build-indexes-check-development`, and
  then the check against the installed cut, `build-indexes-check`, by one
  recorded command; both exit 0. On rc.16's commit B and on this one, the
  catalog answers with exit 0 and 70,071 bytes, both without a budget and
  at the stated 131,072 bytes.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.16's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.16's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 26 breaches and 12 notes; after the 28
  recorded hand edits, the adoption record and `record-names`, it is a
  predicate with 0 breaches and 0 notes. Every output equals rc.16's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.16's.
- `probes` (install check 5, the defects reviewed on rc.11): 25 of the 26
  outputs of `named-rc17/` equal rc.16's `named-rc16/`. `r6.txt` differs by
  Part A: when the ADR becomes superseded, ADR-001 and DEC-001 are dropped
  as at rc.16 and also listed "withdraw, never declared again".
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of the Product the agent route left
  (`D/home/r1/product`): `base`, `d1`, `d2` and `d1-cited-fragment` equal
  rc.16's. `d1`: exits 0 1 0 0 0. `d1-cited-fragment`, run by hand in `d1`'s
  copy: `--cited` refuses a fragment after `notes.txt` (exit 2). `d2`:
  exits 0 0 1 0 0.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.17-work/scope/probes.sh` through the installed manager and store 1, on
  copies of `D/home/r1/product`: all 27 outputs equal rc.16's cut. F1
  (`p03`), F2 (`p05`), F3 (`p18`) and F4 (`p02`, `p21`, `p21b`) are reported
  or repaired as at rc.16.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`; each output equals
  the rehearsal's:
  - `ids`, `declared-never`, `declared-recorded`, `own-links`, `co-move`,
    `generated-region-markers`, `gone-file-cited`: equal rc.16's.
  - `withdrawn-reuse`: exits 0 0 0 1 0 0 1 1 0. Before the drop, REQ-LOAN-002
    declared at another heading reads as its element restored; only the old
    heading's anchor is reported at the names record (exit 1). After the
    drop of the id and its headings the record lists `withdrawn
    ['REQ-LOAN-002']`, keys in the order kind, generated, definition,
    withdrawn, pages, ids, basis, and the check passes. Declared again at
    `loans.md:7` and cited at `cite.md:3`: `record-names --write` prints
    "declared again though withdrawn: REQ-LOAN-002 at
    specification/requirements/loans.md:7; give each such element a new id"
    and exits 1, the id still withdrawn; the check reports the
    `double-declaration` at line 7 ("give this element a new id … was
    withdrawn") and the dead citation at `cite.md:3` ("REQ-LOAN-002 was
    withdrawn, as the names record lists, and an id once withdrawn is never
    declared again"), neither naming a command (exit 1); `--cited
    REQ-LOAN-002` lists `cite.md:3` and not the declaration (exit 0).
  - `withdrawn-last-of-form`: exits 0 0 0 1. OPS-001, the only id of its
    form, dropped with its heading; on `cite.md:3` OPS-001 is reported as
    withdrawn and OPS-007 as an id no page declares, so the form stays
    known.
  - `withdrawn-restore`: exits 0 0 0 1 0 1 0 0. `--restore REQ-LOAN-001`, a
    held id, is refused ("the names record lists no withdrawn id of that
    name", exit 1) and the record is byte-unchanged; `--restore
    REQ-LOAN-002` prints "restore: REQ-LOAN-002" (exit 0) and the record
    holds it in `ids` with no `withdrawn` key; the check reports it at the
    names record while no page declares it (exit 1); declared at another
    heading and recorded, the check passes: nothing tells the restored
    element from another.
  - `withdrawn-old-shape`: exits 0 0 0 0 0 0. A record without the set is
    current and the check passes; the first id to leave rewrites it with
    `withdrawn` before `pages`.
  - `withdrawn-merged`: exits 0 0 0 0 2 0 1 0 0. Two sides from one base,
    one dropping REQ-LOAN-002 and the other OPS-001; the record in conflict
    is written by the probe as a merge leaves it, conflict markers around
    both sides' whole records: the check stops (exit 2) and names `record-names`,
    whose repair writes `withdrawn ['OPS-001', 'REQ-LOAN-002']`; the two
    headings each side dropped are reported at the names record (exit 1),
    since the repair keeps every name either side kept, and after they are
    dropped again the check passes.
  - `withdrawn-old-manager-record.txt`, run by hand by
    `rc.17-work/cut/old-shape.sh`: a names record written by the manager
    source of `2504bf330` (`3896f91b1`'s code, `stdo 3.3.0rc16`), from the
    export in `rc.17-work/recheck-b` in a replaced environment, read only
    against store 1, is read by `D/bin/stdo-private` as current, and the
    check passes; a drop by this cut rewrites it with `withdrawn` before
    `pages`, keeping every other key and value but the dropped id. Exits
    all 0.
- `compare`: against rc.16, 93 members are equal and 5 differ: both plugin
  manifests, `read_basis.py`, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the qualification record,
  after `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`. Both
  first ran too early, before those records existed, and their tools
  refused, exit 2, as they are written to; those runs are kept as
  `cohort-attempt-1/` and `qualification-attempt-1/`. The expected-assets
  draft of the first run passed and is kept in `tools/`; the cohort draft
  then ran alone by `D/scripts/s13b2-cohort-draft.sh`.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.17-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository. `earlier-candidates-unchanged` counts 0: nothing under
  `rc.7`, `rc.10` to `rc.16`, the stopped rc.11, `rc.13-work` to
  `rc.16-work` changed since this work's first file.
- `closing`: the closing read's two probes (below).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: Part A's reproductions (reuse before and after a drop, the last id
of a form dropped, restore, a record without the set read and rewritten, a
record an earlier manager wrote, a merged record) and rc.16's increment
probes (`increment-probes/`); F1 to F4 and the other 23 scope probes
(`scope-probes/`); the reviewer's reproductions of rc.12
(`reproductions/`); install checks 1 to 5; every check rc.16 ran, with
equal results except the differences named above.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`): the four design pages of this increment and the common
design README are 0 breaches and 0 notes in 5 files, exit 0, and `stdo
record-names --definition stdo_3.json` says the record is current, exit 0
(`rc.17-work/logs/cut-v3-design-pages-304.txt`,
`cut-v3-names-304.txt`). The common design folder as a whole holds the 3
dead links of `installed-tooling.md` carried from rc.15.

Shown only by the manager's tests on the source (`test_reference_binding`,
`WithdrawnIds`, `PluginReader`, `DesignCodeUnits`; `test_reference_scope`,
`ScopeTable`, `ScopeProperties`): the outcome table's rows 37 to 39 on real
fixture files, read from the design page; the named-command property
measured before each move; the reader's anchor of the forms D3 names; that
every code unit a design page names exists. The adoption page's laws are
held by the manager's existing tests. On the installed cut `stdo adopt` ran
only as rc.16's checks run it, step 1 of the moved rc.7 and rc.10 Products
(dry run, then the accepted plan): the rc.7 Product's release locator
`$schema` is replaced by the cut's `urn:stdo:schema:product-definition:3`,
the adoption page's D3. The locator fallback of D1 did not run on the cut.

## Rehearsal before this cut

`reh1`, from `f8b3bf976`, labelled rc.17, built the source head into
`rc.17-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and this increment's
probes as the cut's scripts do (logs in `rehearsals/`). Every result equals
the cut's once paths and identities are written alike. It found no defect
of the product. The withdrawn-id probes' own expectations were corrected
after the first run (`reh1-increment.log`, then `reh1-increment-2.log`).
The freeze differs from `f8b3bf976` in `83aba0105` (row order on the basis
reader page) and this directory's five work tools.

## What Part A found

In the method's pages, no reused id the check can see: the v3 names record
lists nothing withdrawn and no page declares an id twice. The check sees
only ids withdrawn from rc.17 on; ids an earlier manager dropped were
forgotten. The whole v3 Product's measure
against its basis store is 9 breaches and 8 notes, the same lines as rc.16
by the installed manager (`rc.17-work/logs/cut-v3-whole-304.txt`). Nothing
was renumbered.

## The closing read

Each design page was read once against its code. Three laws are not held,
none repaired, each listed in `OPEN_FOR_OWNER.md`:

- definition adoption, "Adopt never writes a value its own check reports",
  for the locator fallback (the page's D1);
- basis reader, "One anchor for heading words", for a code span that holds
  a tag (`closing/reader-anchor.txt`; the page's D6 names the case, the law
  does not except it);
- reference tooling, the names-record and codomain laws: `retarget --write`
  writes the names record whole, recording names unrelated to the move
  (`closing/retarget-record.txt`, by `closing/retarget-record.sh`).
