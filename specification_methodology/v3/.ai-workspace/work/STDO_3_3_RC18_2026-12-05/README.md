# STDO 3.3.0-rc.18: the private cut

Ticket T-009 cut 3.3.0-rc.18 privately, once, from the freeze
`aa1786312219f87314cc5a137886712862c4f840` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.18/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.17's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.18-work/cut/`
and `rc.18-work/logs/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide, the
pending requirement edit first. `PREPUBLICATION.md` states the scope of the
check record.

The designs are
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md),
[the basis reader](../../../build_tenants/common-design/basis-reader.md),
[definition adoption](../../../build_tenants/common-design/definition-adoption.md)
and [the source-line seam](../../../build_tenants/common-design/source-line-seam.md).
This increment changes the first two. The manager's test
`tests/test_reference_scope.py` reads its outcome table from the reference
tooling page.

This cut is the fourth small increment on the reference tooling: one narrow
fix to the code and one restated law. The design text came first, in its own
commits, then tests that fail on rc.17's code for the stated reason, then the
code. The rulings are the Executive's (`OPEN_FOR_OWNER.md`).

- **Item 1, `retarget --write` changes in the names record only what the
  move names** (realization_refactor). Until rc.17, `retarget --write` wrote
  the names record through `record_names(write=True, drop=...)`, which
  writes the record whole: besides the moved names it recorded every name
  the read pages held, an unrelated page's included, and withdrew an id that
  had left the kept pages, while its output listed only the drop. Now
  `retarget._record_changes` changes only the entries of the pages the move
  names. Each name the move carried leaves the old page's entry, or the
  entry leaves whole where the old page is gone, unless a mention still
  names it. A name went to the new place, unless no new place is named or,
  for a gone page's name, the new place does not hold it; then it went to
  the one other page that holds it now. Each page a name went to then lists
  every name it holds now. Every other page's entry, `ids`, `withdrawn` and
  `basis` stay byte-equal: `retarget` withdraws and restores no id and
  repairs no other page's non-currency. Where a drop is refused, or the
  record is not as `record-names` writes it, nothing in the record changes
  and the command exits 1; where there is no names record, none is written.
  The output lists each change ("names record: dropped …", "names record:
  recorded …"), and a dry run lists the same changes ("would drop", "would
  record") and writes nothing; for that, `reference_binding._drop_refusal`
  takes the citations the plan would rewrite and does not count them. The
  design page's law on the names record, the codomain law, the move-item
  row, the retarget totality cell, the outcome rows for the names record,
  the permitted transformations and a traceability row are corrected;
  PRODUCT_DEFINITION, Reference check gains one sentence and the release
  note one bullet under the changes an adopter can meet.
- **Item 2, the basis reader's law "One anchor for heading words"**
  (design_reframe) is restated over its real domain: the reader reads only
  the headings of the pages the payload ships, and for every such heading
  its anchor equals the check's; the shipped-page guard compares the two for
  every heading of every such page. For the words D6 lists, which no shipped
  heading holds, the law states the result. A one-off run of the guard's
  comparison over the payload's 67 standards pages and 1,075 headings found
  0 differences (`tests/guard_oneoff.txt`), so no code changed.

Commits on `release-prep/stdo-3.3`, from `5984f47b2`:

- `9f77cc441`: the design text of item 1, the reference tooling page.
- `014963838`: the design text of item 2, the basis reader page.
- `e8021e34c`: item 1's law, where a name the move carried went. It came
  before the tests, after a prototype of the code failed
  `RepairsTheMessagesName.test_a_page_split_among_pages_by_the_messages_in_turn`:
  a page split among pages records each carried name at the one other page
  that holds it now.
- `d4119371f`: the tests, written first: the class `RetargetNamesRecord` in
  `test_reference_scope.py`, 9 tests, one a property over the 31 moves of
  the outcome table, and `Retarget.test_a_renamed_page_costs_one_command`,
  whose expected names-record dicts gain `would_record` and `recorded`. The
  committed tests fail on rc.17's code for the stated reasons, run on a `git
  archive` of `d4119371f`, whose `v2/src` is rc.17's freeze's
  (`tests/item1-tests-on-rc17-code-d4119371f.log`): 15 tests, 34 failures.
  Seven `RetargetNamesRecord` tests fail: ADR-077 and DEC-077 withdrawn
  unasked, the unrelated page recorded, the record rewritten, the dry run's
  dict without `would_record`, `names_record` empty. The property test fails
  in 22 of its rows and in its count (10 rows watched). The renamed-page
  test fails on the dicts. Five `DesignCodeUnits` subtests fail, for
  `_record_changes` and `_drop_refusal`, which the design names and rc.17's
  code lacks. Two new tests pass on rc.17's code, as they should: where there
  is no record none is written, and the named-command currency.
- `14d11be0d`: the code (`retarget.py`, `reference_binding.py`),
  PRODUCT_DEFINITION, Reference check and the release note's bullet.
- `661a2316f`: the version 3.3.0-rc.18 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `db44651d6`: `releases/3.3.0-rc.18/`, rc.17's tools with the version set;
  the 46 tool tests pass.
- `71eac9c24`: the release note's Size table recounted. The whole suite
  passes on this commit: 560 tests (`tests/suite-on-71eac9c24.log`).
- `aa1786312`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `1808cf230`: commit B.

PRODUCT_DEFINITION, Reference check grows by 133 bytes, to 31,772 by
`STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` (31,639 at rc.17's
freeze). SPEC_METHOD is unchanged, so every frame keeps its size: the
ticket-build adopt-alone set stays 43,918 bytes, 82 under its limit, and the
largest read-first set 19,766, 234 under.

## What exists

- native commit `c7d2d7ff94ee73024bc5fd1c60725ca9278d7828`, tree
  `5a92b9c74ce8b096e5280bb8210de473855ab668`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.18`, object
  `ac27888ebc63614a12cefd83da4906ade27e7447`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `9007a888f6b2ef13c332d66d8f4553a1f1de5e42bd9e7a73306f4727ea0c1bca`
  (`D/assets/stdo-v3.3.0-rc.18-manifest.json`, and the store's
  `releases/v3.3.0-rc.18/manifest.json`); `D/store1` and `D/store2` verify
  valid against it
- manager `stdo 3.3.0rc18`: wheel
  `86de87deea6353f0592256b24dd65b0c3eb165fc0428940e5a61948e3e2291fe`
  (176,590 bytes, its package files equal to the source), runtime
  `3b6409639833bad0dbdf8a77208ccc0cc3fa1ade0dd2866d999cb523be3bd12c`
  (3,216,698 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `1808cf2306e9dbf218c90bf2aef352de0f6b0260`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest. Archives: `stdo-purpose-context-v3.3.0-rc.18.zip`
  `21715745…92b9` (361,325 bytes) and `stdo-skills-v3.3.0-rc.18.zip`
  `42f19277…a2ed` (55,829 bytes), each built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `bea7902a…5e9f`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `36eb2858…cdf1`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.17's
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `b8404e24…d463`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `fec16537…ecb8`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `0d662dc8…70d7`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in `D/rc7-cut-only.git` and `D/r10-repo.git`
  only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.17's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times and
scratch paths are written alike. Each group's command names and exits were
compared with rc.17's by `rc.18-work/compare_groups.py`.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918.
  A fresh Product's check is a predicate with 0 breaches. The manager tests
  pass (48, 7 and 8), and so does the whole suite on the freeze (560
  tests). `D/scripts/s3-suite.sh` now exits 0: its last `grep` for failure
  lines no longer decides the exit, and the group ends on the suite's `OK`.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.17, and every output equals rc.17's but the bytes and
  digests of the four changed members, the wheel and the runtime, and the
  word counts. Sizes: the whole payload is 323,771 words in 80 files, the
  standards 291,789 words in 67 files, the frames 8,903 words in 15 files,
  as the release note's Size table states. The bootstrap fixture's adopted
  Product is judged with 27 breaches and 12 notes, the same lines as rc.17.
  The tools' tests: 46 pass.
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.17's but the two heading lists of `PRODUCT_DEFINITION.md`, in which 18
  of 30 headings open 2 lines later, after the Reference check's added
  sentence.
- `dispositions`: derived with nothing accepted. `rekey_proposals.py` read
  again the 12 claims whose fingerprint differs from rc.17's freeze and the
  manager. 11 judgments differ from rc.17's, in statements and loci only:
  the two plugin manifests, the release note's title, the seven
  predecessor-cohort claims and the manager, whose statement names this
  increment's change to `retarget`. No disposition differs from rc.17's.
  `D/scripts/s10a-manager-source.py` ran before
  `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Against rc.17's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B. `pc-commit-b` ran once, with the installed
  cut's root and manifest, and holds `build-indexes-check` against the
  installed cut; it has one command fewer than rc.17's group, which also
  held the development check of rc.17's first run. The `index` group does
  not record the page edits as rc.17's did (`12b-pages-check`, `12c-pages`
  through `run.py`): this cut ran `D/scripts/p5-pages.py` by hand, without
  `run.py`, first with `--check`, and kept its outputs in the group as
  `index/p5-pages-check.by-hand.log` and `index/p5-pages.by-hand.log`; they
  equal rc.17's once the labels are written alike, and the edits are those
  commit B holds. On rc.17's commit B
  and on this one, the catalog answers with exit 0 and 70,071 bytes, both
  without a budget and at the stated 131,072 bytes.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.17's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.17's but the four `retarget` outputs
  `24`, `25`, `37` and `38`, each of which gains the one line that lists the
  moved page's names `retarget` records, "would record" in the dry runs and
  "recorded" in the writes.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 26 breaches and 12 notes; after the 28
  recorded hand edits, the adoption record and `record-names`, it is a
  predicate with 0 breaches and 0 notes. Every output equals rc.17's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.17's.
- `probes` (install check 5, the defects reviewed on rc.11): 24 of the 26
  outputs of `named-rc18/` equal rc.17's `named-rc17/`. `j1.txt` gains the
  line that lists the moved page's names `retarget` records. In `a2.txt` the
  first `retarget`, of `specification/PRODUCT.md`, is refused its drop
  because two probe pages still cite the old page, so nothing in the record
  changes, as at rc.17; the second, of `fee rules.md`, records only the page
  it moved, where rc.17's whole-record write also recorded the first move's
  new page; the later `record-names --write` therefore adds that page's 5
  names, where rc.17 found the record current. Both differences are item 1.
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of the Product the agent route left
  (`D/home/r1/product`): `base`, `d1`, `d2` and `d1-cited-fragment` equal
  rc.17's. `d1-cited-fragment`, run by hand in `d1`'s copy: `--cited`
  refuses a fragment after `notes.txt` (exit 2).
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.18-work/scope/probes.sh` through the installed manager and store 1, on
  copies of `D/home/r1/product`: 22 of the 27 outputs equal rc.17's cut; F1
  (`p03`), F2 (`p05`), F3 (`p18`) and F4 (`p02`, `p21`, `p21b`) are reported
  or repaired as at rc.17. `p12`, `p16b`, `p21`, `p21b` and `p23b` each gain
  the one line that lists what `retarget` records.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`:
  - rc.17's twelve scripted probes equal rc.17's, but `co-move`,
    `declared-recorded` and `own-links`, which each gain the line that lists
    what `retarget` records. `withdrawn-old-manager-record.txt`, run by hand
    by `rc.18-work/cut/old-shape.sh` (`closing/old-shape.sh`, rc.17's script
    with the cut moved), equals rc.17's.
  - Five new probes of item 1, in `retarget-record/`, each also run on
    installed rc.17 before the fix (`retarget-record/before-rc17/`):
    - `unrelated`, exits 0 0 0 0 0 2: a page moved with `retarget --write`
      while an unrelated page holds two names the record lacks. rc.17
      recorded the unrelated page's names, listed only the drop, and the
      last check passed. rc.18 lists and records only `moved/fees2.md`;
      `record-names` then lists the unrelated page's two names as to add,
      and the last check exits 2, the record not current.
    - `unasked-withdraw`, exits 0 0 0 0 0: a move while ADR-001 and
      DEC-001 have left the kept pages. rc.17's `retarget --write` moved
      both into `withdrawn` and emptied `ids`; rc.18 changes only the moved
      page's entry, and the ids stay.
    - `declared-again`, exits 0 0 0 0 1 2: a move while a withdrawn id's
      heading stands unrecorded. rc.17's `retarget --write` recorded
      `req-loan-002-penalties`; rc.18 does not, `record-names` exits 1 for
      the id declared again, and the check exits 2, the record not current,
      where rc.17's exited 1.
    - `declaration-gone`, exits 0 0 0 0 1, and `no-record`, exits 0 0 0:
      exits as at rc.17; with no names record, `retarget --write` writes
      none.
  - Each output equals the rehearsal's, but `withdrawn-old-shape`'s note
    line, which the rehearsal's ported script had changed and the cut's
    script restores to rc.17's.
- `compare`: against rc.17, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the expected-assets draft
  by `D/scripts/s13b-cohort-standin.sh`, once, after `PREPUBLICATION.md` and
  `PREPUBLICATION_QUALIFICATION.json` existed; then the qualification record
  by `s13c-qualification-record.sh`. All exit 0; names and exits equal
  rc.17's second runs.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.18-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository. `earlier-candidates-unchanged` counts 0: nothing under
  `rc.7`, `rc.10` to `rc.17`, the stopped rc.11, `rc.13-work` to
  `rc.17-work` changed since this work's first file.
- `closing`: the closing read's evidence (below).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: item 1's five probes and rc.17's thirteen increment probes
(`increment-probes/`); F1 to F4 and the other 23 scope probes
(`scope-probes/`); the reviewer's reproductions of rc.12
(`reproductions/`); install checks 1 to 5; every check rc.17 ran, with equal
results except the differences named above, each one line of item 1's
listing or `a2.txt`'s record that item 1 explains.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`rc.18-work/store304`): the four design pages and the common design README
are 0 breaches and 0 notes in 5 files, exit 0, and `stdo record-names
--definition stdo_3.json` says the record is current, exit 0
(`rc.18-work/logs/cut-v3-design-pages-304.txt`, `cut-v3-names-304.txt`).
The common design folder as a whole holds the 3 dead links of
`installed-tooling.md` carried from rc.15. The whole v3 Product measures 9
breaches and 8 notes, the same lines as rc.17's
(`rc.18-work/logs/cut-v3-whole-304.txt`).

Shown only by the manager's tests on the source (`test_reference_scope`,
`RetargetNamesRecord`, `ScopeTable`, `ScopeProperties`;
`test_reference_binding`, `PluginReader`, `DesignCodeUnits`): the names
record law over every move the outcome table runs (31 rows); a record not
as `record-names` writes it (indented otherwise) left unchanged by
`retarget --write`, which lists the refusal and exits 1; and the
shipped-page guard comparing the reader's anchor with the check's for every
shipped heading. The dry run's listing equal to the write's is shown on the
installed cut too: the agent route's steps `37` and `38` list the same
names, "would record" and "recorded".

## Rehearsal before this cut

`reh1`, from `71eac9c24`, labelled rc.18, built the source head into
`rc.18-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and the increment
probes as the cut's scripts do (logs in `rehearsals/`). Every result equals
the cut's once paths and identities are written alike, but the one note
line named above. It found no defect of the product. The freeze differs from
`71eac9c24` only in this directory's five work tools.

## The closing read

Each design page was read once against its code, and every code unit and
test a page names was checked to exist (`closing/names_exist.py`,
`closing/names_exist.txt`: 111, 16, 2 and 26 names checked; the only
misses are two file names and the basis reader page's naming convention
`read_basis.function`).

- Reference tooling: the law on the names record and the codomain law now
  hold for `retarget` (item 1; `RetargetNamesRecord` and the five probes).
  One sentence of the names-record law is not held: it says `record-names
  --write` "refuses a drop while a citation or mention names the name". The
  code refuses a drop only while a citation outside a record names it
  (`reference_binding._drop_refusal`, as the record-names operation row
  says, "while anything cites the name"). `closing/mention-drop.txt`:
  with `gone.md` deleted and named only in a code span, `record-names --write
  --drop specification/requirements/gone.md` drops it, exit 0, and the
  check passes. The clause stood at rc.17 (from `1c85ba6f1`) as a sentence
  on writing the record in general; item 1's restatement (`9f77cc441`)
  attributes it to `record-names`, so the law and the record-names
  operation row on the same page now disagree. Removing "or mention" from
  that sentence is one clause of design text, outside the payload, and
  needs no recut. Not repaired; listed in `OPEN_FOR_OWNER.md`.
- Basis reader: "One anchor for heading words", restated by item 2, holds:
  the guard compares the anchor of every shipped heading, and the law
  states the result for D6's forms. The other laws hold as at rc.17;
  "refusal over a guess" is held case by case (D5).
- Definition adoption: unchanged. "Adopt never writes a value its own check
  reports" does not hold for the locator fallback, as the page's D1 states.
- Source-line seam: both laws hold; `DesignCodeUnits` passes on the freeze
  and every code unit the pages name exists.
