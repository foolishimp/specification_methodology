# STDO 3.3.0-rc.19: the private cut

Ticket T-009 cut 3.3.0-rc.19 privately, once, from the freeze
`76d722f73a022f08ba687f5e908f319a95e98af0` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.19/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.18's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.19-work/cut/`
and `rc.19-work/logs/`; each step's command line and output is in
`rc.19-work/logs/cut/<step>.log`, written by `rc.19-work/cut/step.sh`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record.

The designs are
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md),
[the basis reader](../../../build_tenants/common-design/basis-reader.md),
[definition adoption](../../../build_tenants/common-design/definition-adoption.md)
and [the source-line seam](../../../build_tenants/common-design/source-line-seam.md).
This increment changes the first and the third. The manager's test
`tests/test_reference_scope.py` reads its outcome table from the reference
tooling page.

This cut is the fifth small increment on the reference tooling, after the
owner's reviewer held rc.18 on one release-blocking defect (T-009 row 12f):
a heading whose words are a link to a page, cited by another page, lost its
anchor when `retarget` rewrote the link's label after the page moved, so the
citation went dead; with the heading on the moved page itself, the dry run
listed one anchor and the write produced another. The design text came
first, in its own commits, then tests that fail on rc.18's code for the
stated reason, then the code. The rulings are the Executive's
(`OPEN_FOR_OWNER.md`).

- **Item 1, `retarget` changes no anchor, and its dry run predicts its
  write** (realization_refactor under two new design laws). The reference
  tooling page gains two laws, each with a property test over every move of
  the outcome table:
  - **`retarget` changes no anchor.** For every page, the anchors the check
    reads it to hold are the same after `retarget` as before. The carrier
    element of every rewrite is declared: outside every anchor-bearing
    element; inside one, in text no anchor is made from (a link's or image's
    destination, an HTML tag); inside one, in text an anchor is made from (a
    heading's words, a link's or image's label among them, and a bare path,
    a path in angle brackets, text written as a link or a plain form written
    there). The predicate is one answer for every span: an anchor is made
    from a span where the page's anchors change when a letter is written at
    its end (`reference_binding._anchor_reads`); for a span in angle
    brackets the letter is written before the closing `>`. In a heading's
    words a link's label is kept as written and listed as kept, the exit
    unchanged, and its destination is still rewritten; a bare path, a path
    in angle brackets, text written as a link and a plain form there are
    listed as not changed, exit 1, each with the alias, or the heading's own
    move, that keeps the heading's citers once the words are edited by hand.
    The plan is read back: where a page as the plan leaves it holds other
    anchors than as read, the command stops and writes nothing
    (`retarget._verify_anchors`).
  - **The dry run predicts the write.** One plan, its names-record changes
    included, is computed from the pages as its rewrites leave them before
    anything is written (`retarget._planned`, `_record_changes`), and both
    modes read it; a page changed between the read and the write stops the
    write (`retarget._apply`).
  - The check's message at a citation in a heading's words names no command,
    and decides by the same predicate as `retarget`; at a bare path or a
    path in angle brackets there it gives the alias that keeps the heading's
    anchor. A link's label in a heading's words is no longer read as a
    mention of the page.
  - PRODUCT_DEFINITION, Reference check is corrected and grows by 746 bytes,
    to 32,518 by `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py`
    (31,772 at rc.18). The release note gains one bullet under the changes
    an adopter can meet.
- **Item 2, adoption's law over cuts whose schema has a `urn:` identity**
  (design_reframe, no code). The definition adoption page states "adopt
  never writes a value its own check reports" over cuts whose definition
  schema has a `urn:` identity; the locator fallback for the rest is a
  documented compatibility limit with its stated result, written in the
  design page's D1 row, which no longer leaves it to the owner, in the
  traceability row and in one release-note line in the `$schema` paragraph.
- **Item 3, four dead links in the method's own unshipped pages.**
  `build_tenants/common-design/installed-tooling.md` lines 15, 26 and 30 and
  `development/TOOLS.md` line 54 linked into
  `.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/`, which
  git does not track. Each is now the archived file's name in a code span,
  no link. The whole v3 Product measure goes from 9 breaches and 8 notes to
  5 breaches and 8 notes (below).

Commits on `release-prep/stdo-3.3`, from `fcf43e1ff`:

- `dd86dda78`: item 1's design text, the reference tooling page: the two
  laws, the carrier element declared for every rewrite kind, the section
  "Rewrites inside an anchor-bearing element" with the neighbouring cases.
- `5b3e6e328`: item 2's design text, the definition adoption page.
- `bce31a4af`: the tests, written first: the class `RetargetLaws` in
  `test_reference_scope.py`, the property tests over every move row, the
  reviewer's two reproductions as instance tests, outcome rows 40 to 45 and
  the named-command property extended with headings whose words hold a link
  to the moved page. On rc.18's code, run on a `git archive` of
  `bce31a4af` whose `v2/src` is rc.18's freeze's
  (`tests/tests-first-bce31a4af.log`): 16 tests, 38 failures, each for the
  stated reason: the anchor law over every move (7), the dry run over every
  move (3), the reviewer's two reproductions (1 each), a citation an anchor
  is made from naming no command (3), a label opening with the page's name
  read as a mention (1), the named-command property (2), the outcome rows
  (7) and `DesignCodeUnits` for the code units the design names and rc.18's
  code lacks (13).
- `7045af342`: a test amended (`LinkFormsByPlace`): in a heading's words a
  path in angle brackets is now not changed and reported dead with the
  heading-words remedy, and the names record keeps the page, where the test
  had asserted the defect's rewrite. It fails on rc.18's code
  (`tests/tests-first-7045af342.log`).
- `a8a297c6b`: the code (`reference_binding.py`, `retarget.py`),
  PRODUCT_DEFINITION, Reference check and the release note's bullet.
- `2b452f337`: the definition adoption page's D1 and traceability rows, and
  the v3 names record made current.
- `df0e98257`: item 3.
- `9ae6c1d01`: the class `RemedyInAHeading`, 3 tests that follow the
  heading remedies literally (the check's alias, the heading's own move, a
  kept label's alias). Written after the code; they passed on their first
  run.
- `336e4c905`: the reference tooling page's "Tests:" line names the two
  test classes.
- `bd5c2a3cf`: the version 3.3.0-rc.19 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `74c22c43a`: `releases/3.3.0-rc.19/`, rc.18's tools with the version set;
  the 46 tool tests pass.
- `a6e861215`: the release note's Size table recounted.
- `87a2f2793`: three sentences corrected, in PRODUCT_DEFINITION, the release
  note and the design page, that claimed the check's message gives the alias
  at every form in a heading's words; it gives it at a bare path and a path
  in angle brackets.
- `8d6fc4589`: the Size table recounted again. The rehearsal ran on this
  commit.
- `76d722f73`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `5e229c231`: commit B.

SPEC_METHOD is unchanged, so every frame keeps its size: the ticket-build
adopt-alone set stays 43,918 bytes, 82 under its limit of 44,000, and the
largest read-first set 19,766, 234 under its limit of 20,000.

## What exists

- native commit `401b6f66c6d38b52b5bf6b96ea30c19d06532390`, tree
  `b489d356ae8399b2b7b2e51919d8df0a81bdbc1f`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.19`, object
  `47388b1d9b2779123b8741c6f1ef43ab6d57c313`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `9895cfdfa8140b7a34b2aab4ce6f1c72657853a98a4fb1fe9ba0e3dedd8a8918`
  (`D/assets/stdo-v3.3.0-rc.19-manifest.json`, and the store's
  `releases/v3.3.0-rc.19/manifest.json`); `D/store1` and `D/store2` verify
  valid against it
- manager `stdo 3.3.0rc19`: wheel
  `9cc96919a0a24bda6d399a0acbf70d184e45848819bdbcaad57f200249669746`
  (179,376 bytes, its package files equal to the source), runtime
  `658c14824ddc4c4e6fac9c6428aefeaf0c2f6c5e8dd08ecaaf1c3f2f8ebb067c`
  (3,219,500 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `5e229c23162bc01a07a03a7a5be06787538d6ce3`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest (the same 20 paths as rc.18's commit B). Archives:
  `stdo-purpose-context-v3.3.0-rc.19.zip` `c82cee6d…5a93` (361,324 bytes)
  and `stdo-skills-v3.3.0-rc.19.zip` `aebd58eb…b571` (55,814 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `062db9b2…394c`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `4213783c…df89`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.18's (`rc.19-work/compare_qualification.py`)
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `641a710c…7c44`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `049a1355…9708`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `ade50f94…6d4b`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in the clones `D/rc7-cut-only.git` and
  `D/r10-repo.git` only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.18's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times and
scratch paths are written alike. Each group's command names and exits were
compared with rc.18's by `rc.19-work/compare_groups.py`; the probe folders
file by file by `rc.19-work/compare_dirs.py`.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918;
  no frame is over a limit. A fresh Product's check is a predicate with 0
  breaches. The manager tests pass (48, 7 and 8), and so does the whole suite
  on the freeze (569 tests: rc.18's 560, the 6 that `bce31a4af` adds
  and the 3 of `RemedyInAHeading`). Every output equals rc.18's.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.18, and every output equals rc.18's but the bytes and
  digests of the four changed members, the wheel and the runtime, the word
  counts, two file times in the bootstrap fixture's state listings and a
  scratch folder's random name in `test_companion_archive`'s stderr. Sizes:
  the whole payload is 324,140 words in 80 files, the standards 291,929
  words in 67 files, the frames 8,903 words in 15 files, as the release
  note's Size table states. The bootstrap fixture's adopted Product is
  judged with 27 breaches and 12 notes, the same lines as rc.18. The tools'
  tests: 46 pass. The inventory of 98 members differs from rc.18's only in
  the digests of the two plugin manifests (the version) and the bytes and
  digests of `PRODUCT_DEFINITION.md` (125,041 bytes, 746 more) and
  `release-note.md` (43,636 bytes, 1,323 more).
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.18's but the two heading lists of `PRODUCT_DEFINITION.md`, in which
  the headings after the Reference check's changed text open at other
  lines.
- `dispositions`: derived with nothing accepted. Against rc.18's freeze, 12
  claims' fingerprints differ: the two plugin manifests, the release note's
  "STDO 3.1.0-rc.3" and "Corrected method", PRODUCT_DEFINITION's
  "Bounded-context semantic resolution" and the seven predecessor-cohort
  claims. `rekey_proposals.py` read them again with the manager. 11
  judgments differ from rc.18's, in statements and loci only: the two
  plugin manifests, the release note's title claim, the seven
  predecessor-cohort claims and the manager, whose statement names this
  increment's change to `retarget`. No disposition differs from rc.18's.
  `D/scripts/s10a-manager-source.py` ran before
  `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Against rc.18's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B; `pc-commit-b` ran once, with the installed
  cut's root and manifest. The page edits ran through `run.py`, as rc.17
  recorded them and rc.18 did not: `index/12b-pages-check` and
  `index/12c-pages` (by `rc.19-work/cut/p5-run.sh`); they list the same
  replacements as rc.18's by-hand runs once the labels are written alike,
  and the edits are those commit B holds. On rc.18's commit B and on this
  one, the catalog answers with exit 0 and 70,071 bytes, both without a
  budget and at the stated 131,072 bytes. `pc-freeze`'s catalog lists the
  indexes the freeze holds, rc.18's build, so its digests differ from
  rc.18's record, which listed rc.17's.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.18's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.18's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone; 26 breaches and 12 notes measured, then a predicate with
  0 breaches and 0 notes. Every output equals rc.18's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.18's.
- `probes` (install check 5, the defects reviewed on rc.11): all 26 outputs
  of `named-rc19/` equal rc.18's `named-rc18/`. The probe source is rc.18's
  with `3.3.0-rc.18` written `3.3.0-rc.19` in 12 files
  (`probes/PROBE_SOURCE.json`).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of `D/home/r1/product`: `base`,
  `d1`, `d2` and `d1-cited-fragment` equal rc.18's; `d1-cited-fragment` ran
  by hand in `d1`'s copy.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.19-work/scope/probes.sh` through the installed manager and store 1:
  all 27 outputs equal rc.18's cut.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`:
  - rc.18's thirteen probes, `retarget-record/` among them, and
    `withdrawn-old-manager-record.txt` (run by `rc.19-work/cut/old-shape.sh`,
    `closing/old-shape.sh`) equal rc.18's, `withdrawn-old-shape`'s note line
    included.
  - The reviewer's reproductions, in `heading-link/`, each also run on
    installed rc.18 before the fix (`heading-link/before-rc18/`):
    - `other-page`, exits 0 0 0 2 0 0 0 0 0: a heading `## [policy.md](policy.md)`
      on another page, cited by its anchor. After `policy.md` is renamed by
      hand, the command the check's message names rewrites the link's
      destination, keeps its label and lists it as kept, exit 0; the last
      check has 0 breaches. rc.18 rewrote the label, the anchor `policymd`
      went and the citation stayed dead after `record-names` (exit 1).
    - `moved-page`, the same exits: the linked heading on the moved page
      itself. The dry run and the write list the same changes and record the
      same names (`governance.md#policymd`), and the last check has 0
      breaches. rc.18's dry run listed `#policymd`, its write recorded
      `#governancemd`, and one citation stayed dead.
    - `control`, a heading with no link and the link in body text: exits as
      at rc.18; the one difference is the names record's message after the
      hand rename, which no longer lists the link's label as a mention.
  - The neighbouring cases, in `heading-neighbours/`, each also run on
    installed rc.18 (`heading-neighbours/before-rc18/`):
    - `bare-path`, `angle` and `own-link`, exits 0 0 0 2 1 1 2 0 1 (`own-link`
      ends 1 0 1): a bare path, a path in angle brackets and a moved page's
      own link in a heading's words are listed as not changed, exit 1, with
      the alias that keeps the heading's anchor; the heading's citers stay
      live, and the path stays dead until the listed hand edit. rc.18
      rewrote the words, exit 0, and the heading's citer went dead.
    - `folder`, exits 0 0 0 1 0 0 0 0 0: a folder's link label in a
      heading's words is kept and listed; the last check has 0 breaches,
      where rc.18 ended with 2.
    - `rename`, exits 0 0 0 2 1 1 2 0 1: a heading renamed by hand, then
      `retarget page#earlier page#new`, while another heading's words cite
      the earlier anchor: that citation is listed as not changed, and the
      run ends with 2 breaches the listed hand edit clears; rc.18 rewrote
      it, renamed the citing heading's anchor and ended with 1.
  - Each output equals the rehearsal's once scratch paths are written alike.
- `compare`: against rc.18, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the expected-assets draft
  by `D/scripts/s13b-cohort-standin.sh`, once, after `PREPUBLICATION.md` and
  `PREPUBLICATION_QUALIFICATION.json` existed; then the qualification record
  by `s13c-qualification-record.sh`, which binds `PREPUBLICATION.md` as its
  scope record. All exit 0; names, exits and outputs equal rc.18's.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.19-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository. `earlier-candidates-unchanged` counts 0: nothing under
  `rc.7`, `rc.10` to `rc.18`, the stopped rc.11, `rc.13-work` to
  `rc.18-work` changed since 16:55 on 5 December, before this work's first
  file (16:58:17), the folders named `*-independent-review-*` and every
  `comments/codex` path pruned before the sweep.
- `closing`: the closing read's evidence (below).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: the reviewer's reproductions of rc.18 and five neighbouring cases,
each also on installed rc.18 (`increment-probes/heading-link/`,
`heading-neighbours/`); rc.18's thirteen increment probes; F1 to F4 and the
other 23 scope probes; the reviewer's reproductions of rc.12; install checks
1 to 5; every check rc.18 ran, with equal results except the differences
named above.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`, by `rc.19-work/cut/v3check.sh`): the four design pages and
the common design README are 0 breaches and 0 notes in 5 files, exit 0; the
common design folder as a whole is 0 breaches in 10 files, where rc.18's
held the 3 dead links of `installed-tooling.md`; `stdo record-names
--definition stdo_3.json` says the record is current, exit 0
(`rc.19-work/logs/cut-v3-design-pages-304.txt`, `cut-v3-design-folder-304.txt`,
`cut-v3-names-304.txt`). The whole v3 Product measures 5 breaches and 8
notes (`rc.19-work/logs/cut-v3-whole-304.txt`), against rc.18's 9 and 8:
the four lines item 3 corrected are gone, and the other 5 breaches and the 8
notes are rc.18's lines unchanged:

| Line | Kind | rc.18 | rc.19 |
|---|---|---|---|
| `build_tenants/common-design/installed-tooling.md:15` | dead-citation | breach | gone (item 3) |
| `build_tenants/common-design/installed-tooling.md:26` | dead-citation | breach | gone (item 3) |
| `build_tenants/common-design/installed-tooling.md:30` | dead-citation | breach | gone (item 3) |
| `development/TOOLS.md:54` | dead-citation | breach | gone (item 3) |
| `specification/PRODUCT.md:97` | dead-citation | breach | breach, the owner's |
| `specification/PRODUCT.md:293` | dead-citation | breach | breach, the owner's |
| `specification/PRODUCT.md:304` | dead-citation | breach | breach, the owner's |
| `specification/PRODUCT.md:306` | dead-citation | breach | breach, the owner's |
| `specification/requirements/A_C_DEPENDENCY.md:39` | version-in-name | breach | breach, the owner's |
| `specification/PRODUCT.md:9`, `:63` | release-version | 2 notes | the same |
| `specification/PRODUCT.md:9`, `:283`, `:289`, `:302`, `:493`, `:515` | ordinal | 6 notes | the same |

Shown only by the manager's tests on the source (`test_reference_scope`,
`RetargetLaws`, `RemedyInAHeading`, `ScopeTable`, `ScopeProperties`;
`test_reference_binding`, `LinkFormsByPlace`, `DesignCodeUnits`): the two
new laws over every move the outcome table runs; the remedies in a heading's
words followed literally; the plan's read-back stopping a write that would
change an anchor (`_verify_anchors`) and a page changed between the read and
the write (`_apply`). That every destination is still rewritten, the
converse of the anchor law, is held by named cases (`LinkFormsByPlace`'s
heading cells, outcome rows 40 to 45 and the reviewer's two reproductions),
not by a property over every move.

## Rehearsal before this cut

`reh1`, from `8d6fc4589`, labelled rc.19, built the source head into
`rc.19-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and the increment
probes as the cut's scripts do (logs in `rehearsals/`); every step exited 0.
Its probes, reproductions, scope probes and rc.18's increment probes equal
rc.18's cut once paths and identities are written alike, and its heading
probes equal this cut's but for scratch paths. It found no defect of the
product. The freeze differs from `8d6fc4589` only in this directory's five
work tools. The route and moved Products' outputs of the rehearsal were not
compared line by line with the cut's; the cut's equal rc.18's.

## The closing read

`OPEN_FOR_OWNER.md`, "The closing read", gives it in full. Two clauses of
the reference tooling page's named-command law, and requirement item 4, are
not held at two forms of citation in a heading's words, by the check's
message there (`closing/plain_advice.txt`, `closing/textlink_advice.txt`,
and the same messages on rc.18's source, `*.rc18.txt`):

- at a plain form whose standard moved, the message names an alias to write
  in the gone standard's page, where the law says to correct the citation
  by hand;
- at text written as a link whose page moved, the message names the link
  `[p](<my pond.md>)` to the gone page, which does not resolve; followed, it
  renames the heading's anchor from `see-pmy-pondmd` to `see-p`, and every
  citation of the heading goes dead, the mechanism of rc.18's blocker
  reached by a hand edit instead of `retarget`.

The names-record law's sentence on `record-names` is worded wider than the
code: a citation kept in a record does not refuse a drop. Every other law of
the four pages holds on the code at the freeze. None of the three was
repaired, as the brief asks; each is listed for the Executive.
