# STDO 3.3.0-rc.20: the private cut

Ticket T-009 cut 3.3.0-rc.20 privately, once, from the freeze
`c7ac153a7e5d3c81dcf618ce7a117dd6f81ce26c` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.20/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.19's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.20-work/cut/`
and `rc.20-work/logs/`; each step's command line and output is in
`rc.20-work/logs/cut/<step>.log`, written by `rc.20-work/cut/step.sh`.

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

This cut is the sixth small increment on the reference tooling, after
rc.19's closing read found three laws of the reference tooling page that its
code did not hold. The Executive's brief made them its three items. The
design text came first, in its own commits, then tests that fail on rc.19's
code for the stated reason, then the code; a second round of tests and code
followed the advisor's review of the first. The rulings are the Executive's
(`OPEN_FOR_OWNER.md`).

- **Item 1, the check's printed remedies true as written at every citation
  form in a heading's words** (realization_refactor under a widened design
  law; blocking).
  - **The law.** "Named command" becomes "Printed remedy": a remedy the
    check prints at a dead citation, applied as written, turns no live
    citation dead and leaves the citation it stands at live, or says in
    words that it cannot. Each link, alias target and command argument it
    prints names a page, file or standard that is there once the remedy is
    applied, or the remedy says in words that it is gone; where the right
    destination cannot be known, it says to correct the citation by hand and
    names none. rc.19's exception clause is restated as the anchor law
    taking precedence: a moved text's own link written in text an anchor is
    made from is kept as written, listed as not changed under the rule
    `anchor-text`, and left out of the count of dead citations after the
    command.
  - **The carrier.** The design page enumerates the anchor-bearing elements
    (a heading, a link's or image's label in its words among them; a
    lettered label of a section; an HTML element's `id` and an `a`
    element's `name`, an alias among them) and the place of a citation's
    text (outside every anchor-bearing element; inside one, in text no
    anchor is made from; inside one, in text an anchor is made from). No
    citation stands in an `id` or `name` value, since the check blanks those
    values; a path written there is a mention. The message operation is
    total over citation form and place.
  - **The heading's remedy.** At every citation written as text in a
    heading's words (a bare path, a path in angle brackets, text written as
    a link, a plain form, an id, a lettered label and a mention) the message
    reads "first keep the heading's anchor: write `<a id="X"></a>` on the
    line directly after the heading, beside any alias already there, since
    the citation stands in its words and no command rewrites it; then"
    the correction by hand (`reference_binding._heading_remedy`,
    `_citation_remedy`). X is the heading's anchor as it stands. The
    correction names no command. A link a message writes keeps, as written,
    a label the heading's anchor is made from. A Markdown link's destination
    in a heading is not text an anchor is made from: there the message gives
    the link's remedy and `retarget`.
  - **rc.19's two cases, and a third.** At `## Under GLOSSARY, Defined
    terms` after `GLOSSARY.md` moved, rc.19's message asked for an alias in
    the gone `GLOSSARY.md`; rc.20's keeps the heading's anchor and then says
    to correct the member's name to the standard that holds the heading now,
    naming the gone standard by its path. At `## See [p](my pond.md)` after
    `my pond.md` moved, rc.19's message printed the link `[p](<my pond.md>)`
    to the gone page, which, applied, renamed the heading's anchor and
    turned its citer dead; rc.20's keeps the anchor and then says to correct
    the path to where the page is now. The same heading while `my pond.md`
    is still there, where the text is already a dead citation since its
    destination holds a space outside angle brackets, met the same defect on
    rc.19 with no move at all; rc.20 gives the alias first there too.
  - **Outside a heading's words**, text written as a link to a page not
    there is given the gone page's remedy, `retarget` where it moved, and the
    note that as written it is no link; a gone standard of the method's own
    tree is given `retarget` where it was renamed in its folder, and the
    correction by hand otherwise.
  - **The test.** `RemedyLaw.test_each_printed_remedy_applied_as_written_over_every_row`
    applies, on its own copy of the Product, each remedy the check prints at
    each line every outcome row checks and at the names record, and asserts
    the report valid, no live citation turned dead and the citation itself
    live after, or that the remedy says it cannot. A correction by hand that
    the row's move makes knowable ("correct the path to where the page is
    now", "correct the member's name to the standard that holds the heading
    now") is applied with the place the row moved the target to. The
    remedies it cannot apply as written are listed by row and shape with a
    reason (`RemedyLaw.NOT_MECHANICAL`), and the list is asserted exactly.
    Outcome rows 41 and 42 are amended and rows 46 to 51 added.
  - PRODUCT_DEFINITION, Reference check, and the release note say so. The
    Reference check section grows by 105 bytes, to 32,623 by
    `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` (32,518 at rc.19).
    The release note gains one bullet under the changes an adopter can meet,
    and the `stdo retarget` bullet's last clause now says the message gives
    the heading's alias first.
- **Item 2, the names-record sentence** (design text, no code). The law now
  says `record-names --write` refuses a drop unless the record lists the
  name, the pages no longer hold it and nothing outside a record cites it,
  as `reference_binding._drop_refusal` decides.
- **Item 3, `retarget` rewrites enough** (a new law with a property test).
  For every move, each citation of the old place that the check reads before
  the command names the new place after `retarget --write`, or the place
  that holds its anchor now, unless `retarget` lists it as kept or not
  changed under a rule of the design page's Move items table.
  `RetargetLaws.test_retarget_rewrites_enough_over_every_move` reads the
  rules from that table; `retarget` now gives every kept and not-changed
  item its `rule` (`retarget._form_rule`, `_WITHHELD`).

Commits on `release-prep/stdo-3.3`, from `d400447e3` (rc.19's records):

- `1da497ded`: the design text of the three items, the reference tooling
  page: the printed-remedy law, the carrier rows for the anchor-bearing
  element, the place of a citation's text and the remedy, the Move items
  table with its rules, the law "`retarget` rewrites enough", the heading's
  remedy text and its table of corrections, the names-record sentence, and
  outcome rows 46 to 51.
- `a6788db01`: outcome cells in the words the test bench gives, and the code
  units the page names.
- `259939aeb`: the tests, written first: `RemedyLaw`, the property over
  every move for "`retarget` rewrites enough", the heading's remedy at every
  form (`RemedyInAHeading`, `RetargetLaws`), the outcome rows and
  `LinkFormsByPlace`'s heading cell. Run on rc.19's code
  (`tests/tests-first-259939aeb-on-rc19.log`): 61 tests, 57 failures, each
  for a stated reason: the rule field missing from every kept and
  not-changed item (17, the new law), the code units the design names and
  rc.19's code lacks (13), the outcome rows 41, 42 and 46 to 49 and row 50,
  whose observation stopped the test before row 51 was reached (7), the
  printed remedies applied as written (6), the earlier laws over every move
  at row 50, whose gone standard's link rc.19's message gives no command
  for (8), the heading's remedy text at a bare path, a path in angle
  brackets and text written as a link (3), `LinkFormsByPlace`'s heading
  cell (1), and `RemedyInAHeading`'s alias and the heading's own move (2).
- `40e729bca`: the code (`reference_binding.py`, `retarget.py`).
- `6035f9e67`: design text after the advisor's review: no citation stands
  in an `id` or `name` value; a path there is a mention.
- `99ea1338a`: tests after the advisor's review: the corrections by hand
  filled from the row's move, and a path in an `id` value read as a
  mention. Run first on `40e729bca` (`tests/tests-first-99ea1338a-on-40e729bca.log`:
  5 tests, 2 failures) and on rc.19's code
  (`tests/tests-first-99ea1338a-on-rc19.log`: 8 failures, 1 error).
- `ba9b2844c`: the code: the heading's remedy only where a heading's words
  hold the citation's text; the gone standard named by its path; a mention
  in an `id` value is no heading's.
- `9d2292e17`: PRODUCT_DEFINITION, Reference check, and the release note's
  bullet.
- `82fd9b7fe`: the version 3.3.0-rc.20 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `5a3e1e3b5`: `releases/3.3.0-rc.20/`, rc.19's tools with the version set;
  the 46 tool tests pass.
- `63eee754e`: the printed-remedy law names the count it leaves out, and the
  v3 names record made current (`#move-items`). The rehearsal ran on this
  commit.
- `c7ac153a7`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `2e76d9902`: commit B.

SPEC_METHOD is unchanged, so every frame keeps its size: the ticket-build
adopt-alone set stays 43,918 bytes, 82 under its limit of 44,000, and the
largest read-first set 19,766, 234 under its limit of 20,000
(`close/frame-sizes.stdout`).

## What exists

- native commit `1465ba6cb3e2d8b3711a621f9037006066a59862`, tree
  `7fdeb4b0f0d69edc793de9ddc5dba84e79c7c6a7`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.20`, object
  `637c985ce31d9f2811a9d67f227bc19e9695d8df`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `e02ca9b0693cb1d3fc77f6b177873eb6a2eaf1152a0458b37d1e7c21b6c99a93`
  (`D/assets/stdo-v3.3.0-rc.20-manifest.json`, and the store's
  `releases/v3.3.0-rc.20/manifest.json`); `D/store1` and `D/store2` verify
  valid against it
- manager `stdo 3.3.0rc20`: wheel
  `0a12ff93f4455bfde4ab35514f207b658bb8862248e3576a3dfc396d04b976e4`
  (180,992 bytes, its package files equal to the source), runtime
  `2bd507aac88d9f503cfd393da857764fe32c5a0f8c646bff5fcb242d8db181bb`
  (3,221,109 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `2e76d9902a5da38e4f55f1fe684d719d93901cf3`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest (the same 20 paths as rc.19's commit B, `rc.20-work/commit-b-files.txt`).
  Archives: `stdo-purpose-context-v3.3.0-rc.20.zip` `9a8426c7…adaa`
  (361,329 bytes) and `stdo-skills-v3.3.0-rc.20.zip` `f792d143…f602`
  (55,823 bytes), each built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `217b16ad…ccc9`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `6b9377f4…26fa`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.19's (`rc.20-work/compare_qualification.py`)
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `72e87b47…945d`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `8a0c6d8e…02fd`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `b206879d…f340`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in the clones `D/rc7-cut-only.git` and
  `D/r10-repo.git` only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.19's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times and
scratch paths are written alike. Each group's command names and exits were
compared with rc.19's by `rc.20-work/compare_groups.py`, the names written
alike; the probe folders file by file by `rc.20-work/compare_dirs.py`. Its
option `--alias` also writes alike the clause ", beside any alias already
there" that rc.20 adds to every alias remedy, the check's and the names
record's; where a comparison below needed it, it says so.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918;
  no frame is over a limit. A fresh Product's check is a predicate with 0
  breaches. The manager tests pass (48, 7 and 8), and so does the whole suite
  on the freeze (572 tests: rc.19's 569, `RemedyLaw`'s test over every
  outcome row, `RetargetLaws`' test that `retarget` rewrites enough, and
  `RemedyInAHeading`'s test of a path in an `id` value). Every output equals
  rc.19's but the whole suite's listing, which holds those three tests.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.19, and every output equals rc.19's but the bytes and
  digests of the four changed members, the wheel and the runtime, the word
  counts, two file times in the bootstrap fixture's state listings and a
  scratch folder's random name in `test_companion_archive`'s stderr. Sizes:
  the whole payload is 324,327 words in 80 files, the standards 291,951
  words in 67 files, the frames 8,903 words in 15 files, as the release
  note's Size table states. The bootstrap fixture's adopted Product is
  judged with 27 breaches and 12 notes, the same lines as rc.19. The tools'
  tests: 46 pass. The inventory of 98 members differs from rc.19's only in
  the digests of the two plugin manifests (the version) and the bytes and
  digests of `PRODUCT_DEFINITION.md` (125,146 bytes, 105 more) and
  `release-note.md` (44,540 bytes, 904 more).
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.19's but the two heading lists of `PRODUCT_DEFINITION.md`, in which
  the headings after the Reference check's changed text open at other
  lines.
- `dispositions`: derived with nothing accepted. Against rc.19's freeze, 12
  claims' fingerprints differ, the same 12 as at rc.19 against rc.18's: the
  two plugin manifests, the release note's "STDO 3.1.0-rc.3" and
  "Corrected method", PRODUCT_DEFINITION's "Bounded-context semantic
  resolution" and the seven predecessor-cohort claims. `rekey_proposals.py`
  read them again with the manager. 10 judgments differ from rc.19's in
  their statements: the two plugin manifests, the release note's title
  claim, the six predecessor-cohort claims on the Product archive and the
  companions, and the manager, whose statement names this increment's
  change to the check's message and to `retarget`; 16 more differ only in
  their sources, loci or hunks. No disposition differs from rc.19's.
  `D/scripts/s10a-manager-source.py` ran before
  `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Against rc.19's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B; `pc-commit-b` ran once, with the installed
  cut's root and manifest. The page edits ran through `run.py`
  (`index/12b-pages-check` and `index/12c-pages`, by
  `rc.20-work/cut/p5-run.sh`); they list the same replacements as rc.19's
  once the labels are written alike, and the edits are those commit B
  holds. On rc.19's commit B and on this one, the catalog answers with exit
  0 and 70,071 bytes, both without a budget and at the stated 131,072 bytes.
  `pc-freeze`'s catalog lists the indexes the freeze holds, rc.19's build,
  so its digests differ from rc.19's record, which listed rc.18's.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.19's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.19's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone; 26 breaches and 12 notes measured, then a predicate with
  0 breaches and 0 notes. Every output equals rc.19's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.19's.
- `probes` (install check 5, the defects reviewed on rc.11): the 26 outputs
  of `named-rc20/` equal rc.19's `named-rc19/` with `--alias`; without it
  11 differ, each only by that clause in an alias remedy. The probe source
  is rc.19's with `3.3.0-rc.19` written `3.3.0-rc.20` in 12 files
  (`probes/PROBE_SOURCE.json`).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of `D/home/r1/product`: `base`,
  `d1`, `d2` and `d1-cited-fragment` equal rc.19's; `d1-cited-fragment` ran
  by hand in `d1`'s copy.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.20-work/scope/probes.sh` through the installed manager and store 1:
  26 of 27 outputs equal rc.19's cut with `--alias`. `p07` differs by
  design: text written as a link to a page that is not there,
  `[a](my page.md)` in prose, is given the gone page's remedy and the note
  that as written it is no link, where rc.19 gave `[a](<my page.md>)`, a
  link to the missing page; the exits are rc.19's.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`:
  - rc.19's thirteen earlier probes, `retarget-record/` among them, and
    `withdrawn-old-manager-record.txt` (run by `rc.20-work/cut/old-shape.sh`,
    `closing/old-shape.sh`) equal rc.19's with `--alias`; without it six
    differ, each only by that clause in an alias remedy.
  - `heading-link/`, rc.18's reviewer's reproductions and their control:
    exits as at rc.19, and every output equals rc.19's with `--alias`;
    without it `other-page` and `moved-page` differ only by that clause.
  - `heading-neighbours/`: exits as at rc.19. `folder` equals rc.19's with
    `--alias`. In `bare-path`, `angle`, `own-link` and `rename` the
    check's message at the citation in a heading's words is now the
    heading's remedy ("first keep the heading's anchor: … then …"), where
    rc.19 said to correct it by hand with the alias after; and the gone
    page's message in the names record lists the place "after writing that
    heading's anchor as an alias". In `rename` the message at
    `## On handbook.md#policymd` gives the citing heading's alias, then the
    renamed heading's alias in `handbook.md`, the correction it gives at any
    other place. No other line differs.
  - `remedy-cases/`, item 1's cases (`D/scripts/remedy_cases.py`), each
    remedy the check prints applied exactly as written, then the check, each
    also run on installed rc.19 (`remedy-cases/before-rc19/`):
    - `plain-heading`, exits 0 0 0 2 2 2 0 1 1 1 0 0 0 0: a plain form
      `GLOSSARY, Defined terms` in the words of `## Under GLOSSARY, Defined
      terms`, cited by its anchor from `c.md`; `GLOSSARY.md` renamed by hand
      to `LEXICON.md`. The message keeps the heading's anchor, then says to
      correct the member's name; both applied, the citer resolves, and after
      `record-names` and the `retarget` the names record's message names,
      the last check has 0 breaches. rc.19 asked for the alias in the gone
      `GLOSSARY.md`, which could not be written; it ended with 2 breaches,
      exit 1.
    - `textlink-heading`, the same exits: `## See [p](my pond.md)` after
      `my pond.md` was renamed by hand to `ponds2.md`. The message keeps the
      heading's anchor, then says to correct the path; applied, the citer
      resolves throughout and the last check has 0 breaches. rc.19's printed
      `[p](<my pond.md>)`, applied, turned the citer `c.md:3` dead, and it
      stayed dead to the end (exits ending 0 0 1 1).
    - `textlink-there`, exits 0 0 1 1 2 0 0 0: the same heading while
      `my pond.md` is there. The message keeps the heading's anchor, then
      gives the angle brackets; applied, the citer resolves and the last
      check has 0 breaches. rc.19's angle brackets alone turned the citer
      dead (exits 0 0 1 1 2 0 1 1).
  - Each output equals the rehearsal's once scratch paths are written alike;
    `textlink-there` was added after the rehearsal and ran by hand on the
    rehearsal's install with the same result (`rc.20-work/remedy-cases-reh1b/`).
- `compare`: against rc.19, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the expected-assets draft
  by `D/scripts/s13b-cohort-standin.sh`, once, after `PREPUBLICATION.md` and
  `PREPUBLICATION_QUALIFICATION.json` existed; then the qualification record
  by `s13c-qualification-record.sh`, which binds `PREPUBLICATION.md` as its
  scope record. All exit 0; names, exits and outputs equal rc.19's. The
  first run of `write_qualification.py` stopped with exit 1 before writing
  anything, since `PREPUBLICATION.md` did not exist yet
  (`rc.20-work/logs/cut/write-qualification.log`); it ran again once the page
  was written (`write-qualification-2.log`).
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.20-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository. `earlier-candidates-unchanged` counts 0: nothing under
  `rc.7`, `rc.10` to `rc.19`, the stopped rc.11, `rc.13-work` to
  `rc.19-work` changed since 18:29 on 5 December, after `rc.19-work`'s last
  change (18:27:09) and before `rc.20-work`'s first file (18:38:57), the
  folders named `*-independent-review-*` and every `comments/codex` path
  pruned before the sweep. The runs of installed rc.19's wrapper for
  `remedy-cases/before-rc19/` fall in that window, so they wrote nothing
  under `rc.19/` or `rc.19-work/`.
- `closing`: the closing read's evidence (below).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: item 1's three cases, each also on installed rc.19
(`increment-probes/remedy-cases/`); rc.18's reviewer's reproductions and
the five neighbouring cases; rc.19's thirteen earlier increment probes; F1
to F4 and the other 23 scope probes; the reviewer's reproductions of rc.12;
install checks 1 to 5; every check rc.19 ran, with equal results except the
differences named above.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`, by `rc.20-work/cut/v3check.sh`): the four design pages and
the common design README are 0 breaches and 0 notes in 5 files, exit 0; the
common design folder as a whole is 0 breaches in 10 files; `stdo
record-names --definition stdo_3.json` says the record is current, exit 0
(`rc.20-work/logs/cut-v3-design-pages-304.txt`,
`cut-v3-design-folder-304.txt`, `cut-v3-names-304.txt`). The whole v3
Product measures 5 breaches and 8 notes
(`rc.20-work/logs/cut-v3-whole-304.txt`), the same lines as rc.19's; the
only difference is the clause ", beside any alias already there" in the
message at `specification/PRODUCT.md:293`. They are the owner's
(`OPEN_FOR_OWNER.md`, Dead citations on the Product page).

Shown only by the manager's tests on the source (`test_reference_scope`:
`RemedyLaw`, `RetargetLaws`, `RemedyInAHeading`, `ScopeTable`,
`ScopeProperties`; `test_reference_binding`: `LinkFormsByPlace`,
`DesignCodeUnits`): the printed-remedy law over every row of the outcome
table, each remedy applied as written; "`retarget` rewrites enough" over
every move, its rules read from the design page; the heading's remedy at an
id, a lettered label and a mention in a heading's words, and its correction
at every form; a path in an `id` value read as a mention.

## Rehearsal before this cut

`reh1`, from `63eee754e`, labelled rc.20, built the source head into
`rc.20-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and the increment
probes as the cut's scripts do (logs in `rehearsals/`); every step exited 0.
Its probes, reproductions and scope probes equal rc.19's cut with
`--alias` but for the `p07` difference above and scratch paths, and its
two remedy cases showed each remedy applied and the citer resolving. It
found no defect of the product. After it, `remedy_cases.py` gained the case
`textlink-there`, which ran on the rehearsal's install by hand and on
installed rc.19 (`rc.20-work/remedy-cases-rc19-b/`, recorded as
`remedy-cases/before-rc19/`). The freeze differs from `63eee754e` only in
this directory's five work tools. The route and moved Products' outputs of
the rehearsal were not compared line by line with the cut's; the cut's
equal rc.19's.

## The closing read

`OPEN_FOR_OWNER.md`, "The closing read", gives it in full. The reference
tooling page was read law by law against its code at the freeze, and every
code unit and test the four design pages name was checked to exist
(`closing/names_exist.txt`: 133, 26, 16 and 2 names; the only misses are
two file names and the basis reader page's naming convention, as at rc.19).
The read found no law of the reference tooling page that the code does not
hold. Beside the tests and the installed cases, it ran seven probes on the
freeze's source (`closing/p6.py` to `p12.py`, with their outputs): the
messages outside a heading's words for text written as a link and a plain
form whose standard moved; a link to a gone standard of the method's own
tree, outside and inside a heading's words; text written as a link in a
heading's words while its page is there; the heading's remedy where the
correction keeps the heading's words, which leaves the heading's anchor
both as its own and as the alias, a pair the check accepts; text written as
a link outside a heading's words through the `retarget` its message names;
the `retarget` a never-listed page's message names, run as written; and the
heading's remedy at a setext heading. The basis reader, definition adoption
and source-line seam pages and their code did not change since rc.19's
closing read, which found their laws held; this read checked again only
that every unit they name exists.
