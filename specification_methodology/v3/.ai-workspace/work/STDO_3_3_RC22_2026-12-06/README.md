# STDO 3.3.0-rc.22: the private cut

Ticket T-009 cut 3.3.0-rc.22 privately, once, from the freeze
`1ba846068db6fc5ed47b1f5b453a17c5631a97b8` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.22/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.21's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.22-work/cut/`
and `rc.22-work/logs/`; each step's command line and output is in
`rc.22-work/logs/cut/<step>.log`, written by `rc.22-work/cut/step.sh`, and
`rc.22-work/cut/phase.sh` ran the steps in rc.21's order.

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

This cut is the eighth small increment on the reference tooling. It holds,
for the first time in a cut, the owner's decision of 6 December that
removing a declaration withdraws the id in one step (`619908b36`, built
after rc.21 was cut), verified here and not rebuilt, and the Executive's
ruling for this increment extending it to every name the names record
keeps (item 1), with the not-current reason giving both ways in one
sentence (item 2). The design text came first, in its own commit, then tests
that fail on the earlier code for the stated reason, then the code; one
repair followed rehearsal 1 in the same order. The rulings are the
Executive's and the owner's (`OPEN_FOR_OWNER.md`).

- **Item 1, a name the pages no longer hold leaves in one step**
  (design_reframe of the names record's rule for names). A heading's anchor,
  an alias or another `id` or `name` attribute that a read page no longer
  holds, or a name of a standard of the basis the basis no longer holds,
  and that nothing outside a record cites, leaves the record at the next
  `record-names --write`, listed as "drop, no longer kept: <name>: its page
  no longer holds it, and nothing outside a record cites it", with no
  `--drop`. Without `--write` the same drops are listed. One still cited
  stays, and its citation is the dead citation the check reports. A mention
  keeps no name. A page no declared surface reads keeps its entry until
  `stdo retarget` moves it or `--drop <page>` drops it. One predicate,
  `reference_binding._droppable`, decides for the command and for the
  check, as `_withdrawable` does for an id.
- **Item 2, both ways in the not-current reason** (realization of the
  message). Before the write, the check reads the record as not current,
  invalid, exit 2, and its reason names the ids and names that would leave,
  the first five and how many more, and gives both ways in one sentence:
  "`stdo record-names --definition <definition> --write` withdraws it|drops
  it|records the names, withdraws the id and drops the name …, or, where it
  was removed by mistake, writing its line back as the page's history holds
  it keeps it". `RemedyLaw` applies both ways, each on its own copy, at
  every outcome row whose record is not current for an id to withdraw or a
  name to drop.
- **The repair after rehearsal 1.** With another page holding an anchor
  line out of its heading's place, the check kept uncited gone names and
  ids at the record's line, naming `--drop`, while the plain write took
  them out: the check gave the predicate the pages with its own later
  findings added. It now gives the pages as read (outcome row 72).
- PRODUCT_DEFINITION, Reference check, and the release note say so: the
  release note's withdrawn-id bullet is now one bullet for ids and names.
  The Reference check section is 33,594 bytes by rc.13's `section_bytes.py`
  measure, after the drop sentence's repeated condition and repeated `--drop
  <page>` were cut: 18 fewer than the 33,612 of `e8cdba5c4`, rc.21's
  records after its cut with the owner's change, and 168 more than rc.21's
  33,426.

Commits on `release-prep/stdo-3.3`, from `e8cdba5c4` (rc.21's records,
after the owner's `619908b36`):

- `e88e31aa2`: the design text of item 1 and item 2, the reference tooling
  page: the section Names a page no longer holds and its table, the
  `record-names` and check rows, the law on the names record, the
  Names-record states table's last column, the message row's clause on both
  ways, outcome rows 56 and 63 rewritten and 65 to 71 added.
- `a297ffc49`: the tests, written first. Run from a `git archive` of this
  commit, whose source equals `e8cdba5c4`'s, by `tests/run-from-archive.sh`
  (`tests/tests-first-archive-a297ffc49-*.log`):
  `NamesAPageNoLongerHolds` 8 failures and 1 error in 11 tests;
  `WithdrawnIds` 7 failures in 11; `BasisNamesAcrossAMove` 1 in 5;
  `DesignCodeUnits` 3; the outcome table 10 failing cells; `RemedyLaw` 1;
  `RecordStates` 2. Each fails for the stated reason: the earlier code keeps
  the gone anchor, reports it at the record's line, and gives no
  written-back way.
- `152e8b777`: the code, `reference_binding._droppable`, its use in
  `record_names` and `check_references`, and `_not_current`; six earlier
  tests that asserted rc.21's rule for a name brought to this one.
- `2418d1567`: PRODUCT_DEFINITION's Reference check and the release note's
  one-step bullet; the Size table recounted.
- `14a724585`: the v3 names record made current.
- `cdd1de4f0`: one docstring.
- `1385becc8`: the version 3.3.0-rc.22 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `0f950c562`: `releases/3.3.0-rc.22/`, rc.21's tools with the version set;
  the 46 tool tests pass. The first rehearsal ran on this commit.
- `6acafd5a5`: design text after the first rehearsal: the check and
  `record-names` read the pages alike for the one predicate; outcome row 72.
- `ac57f2563`: the test, written first. Run from a `git archive` of this
  commit, whose source equals `0f950c562`'s
  (`tests/tests-first-archive-ac57f2563-*.log`): the outcome table fails at
  row 72's check cell, and `RemedyLaw` fails with row 72 missing from the
  rows it applies.
- `aa7f44edd`: the code: `check_references` keeps its own `invalid` map.
- `2e746439c`: the Reference check's drop sentence cut; the Size table
  recounted. The third rehearsal ran on this commit.
- `a9e550a82`: the drop sentence keeps its three forms, which
  `BasisNamesAcrossAMove.test_the_rule_is_stated` reads; the Size table
  recounted.
- `1075f03b4`: design wording, outcome row 72 stating its case in full.
- `1ba846068`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `92dc6424f`: commit B.

SPEC_METHOD is unchanged, so every frame keeps its size: the ticket-build
adopt-alone set stays 43,918 bytes, 82 under its limit of 44,000, and the
largest read-first set 19,766, 234 under its limit of 20,000
(`close/frame-sizes.stdout`).

## What exists

- native commit `215e1a2060a292a82f53f8c99e6b688eda99d730`, tree
  `0064c4c2289e085e96c708a603445223425a0092`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.22`, object
  `2f60b45e8d1f03966ccda6125f0d30ddeafbf217`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `84091e547c63ad881f9e42a79d666bbe5e12ca84164e2cd643e2ecec7c11509f`
  (`D/assets/stdo-v3.3.0-rc.22-manifest.json`, and the store's
  `releases/v3.3.0-rc.22/manifest.json`); `D/store1` and `D/store2` verify
  valid against it
- manager `stdo 3.3.0rc22`: wheel
  `a0bf5a028871f92392d53252ef90cab3b48ddd8d011120fc1530020e04961248`
  (192,189 bytes, its package files equal to the source), runtime
  `59bc9e9858daae8c00b1af42005070edf8d5262997dfb35ce76a4d767b7badee`
  (3,232,304 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `92dc6424f713c507fd0501d9dad62c157cd1f89d`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest (the same 20 paths as rc.21's commit B,
  `rc.22-work/commit-b-files.txt`). Archives:
  `stdo-purpose-context-v3.3.0-rc.22.zip` `0d831af3…03bf` (361,349 bytes)
  and `stdo-skills-v3.3.0-rc.22.zip` `8466d8ac…38ba` (55,822 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `88ada9fe…f322`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `637a7d50…0a6f`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.21's (`rc.22-work/compare_qualification.py`)
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `3f4e74ae…b43a`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `61e5f96e…7a7d`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `0cfa0004…6899`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in the clones `D/rc7-cut-only.git` and
  `D/r10-repo.git` only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.21's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times,
scratch paths and this directory's date are written alike. Each group's
command names and exits were compared with rc.21's by
`rc.22-work/compare_groups.py`, the names written alike; the probe folders
file by file by `rc.22-work/compare_dirs.py`. Where a command's name holds
the predecessor's label (rc.21's `export-rc20`, rc.22's `export-rc21`, in
`catalog` and `index`), the names differ by that label only.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918;
  no frame is over a limit. A fresh Product's check is a predicate with 0
  breaches. The manager tests pass (48, 7 and 8), and so does the whole suite
  on the freeze (595 tests: rc.21's 581, less `WithdrawnIds.test_an_id_whose_declaration_or_page_is_removed_stays_held`, plus fifteen: `NamesAPageNoLongerHolds`' eleven and the owner's four of `WithdrawnIds`, `closing/test_ids.txt`). Every output equals rc.21's but the whole
  suite's listing.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.21, and every output equals rc.21's but the bytes and
  digests of the four changed members, the wheel and the runtime, the word
  counts, two file times in each of four of the bootstrap fixture's state
  listings and a scratch folder's random name in `test_companion_archive`'s
  stderr. Sizes: the whole payload is 324,938 words in 80 files, the
  standards 292,119 words in 67 files, the frames 8,903 words in 15 files,
  as the release note's Size table states. The bootstrap fixture's adopted
  Product is judged with 27 breaches and 12 notes, the same lines as rc.21.
  The tools' tests: 46 pass. The inventory of 98 members differs from
  rc.21's only in the digests of the two plugin manifests (the version) and
  the bytes and digests of `PRODUCT_DEFINITION.md` (126,117 bytes, 168 more)
  and `release-note.md` (47,142 bytes, 782 more).
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.21's but the two heading lists of `PRODUCT_DEFINITION.md`, in which 18
  of the 30 headings, those after the Reference check's changed text, open
  at other lines.
- `dispositions`: derived with nothing accepted. Against rc.21's freeze, 12
  claims' fingerprints differ, the same 12 as at rc.21 against rc.20's.
  `rekey_proposals.py` read them again with the manager. 10 judgments differ
  from rc.21's in their statements: the two plugin manifests, the release
  note's title claim, the six predecessor-cohort claims on the Product
  archive and the companions, and the manager, whose statement names this
  increment's one-step removal of names and the check's input to the one
  predicate; 26 more differ only in their sources, loci or hunks. No
  disposition differs from rc.21's. `D/scripts/s10a-manager-source.py` ran
  before `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Purpose Context's tests pass on the freeze and
  on commit B; `pc-commit-b` ran once, with the installed cut's root and
  manifest. The page edits ran through `run.py` (`index/12b-pages-check` and
  `index/12c-pages`, by `rc.22-work/cut/p5-run.sh`); they list the same
  replacements as rc.21's once the labels are written alike, and the edits
  are those commit B holds. `pc-freeze`'s catalog lists the indexes the
  freeze holds, rc.21's build, so its digests differ from rc.21's record,
  which listed rc.20's. The companion archives are 7 and 2 bytes longer
  than rc.21's, each built twice and byte-equal. Every other output equals
  rc.21's.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.21's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.21's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone; 26 breaches and 12 notes measured, then a predicate with
  0 breaches and 0 notes. Every output equals rc.21's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.21's.
- `probes` (install check 5, the defects reviewed on rc.11): 14 of the 26
  outputs of `named-rc22/` equal rc.21's `named-rc21/`. The other 12 differ
  by item 1: the two numbered anchors `A09-numbered-heading.md#scope` and
  `#out-of-scope`, which the probe page no longer holds and nothing outside
  a record cites, leave the record at the first `record-names --write`, so
  `A09-numbered-heading`, `a1`, `a2`, `c05`, `field`, `j1`, `j3`, `m1`,
  `r6`, `u1` and `whole-product` show two fewer kept names or dead
  citations at the record (`whole-product`: 87 breaches, 2 fewer); `r6` also
  shows the owner's reason for an id leaving, "…, and nothing outside a
  record cites it"; and `a09`, which runs the `--drop` a breach at the
  record names, finds none and runs the write the not-current reason names
  (`OPEN_FOR_OWNER.md`, choice 11). The probe source is rc.21's with
  `3.3.0-rc.21` written `3.3.0-rc.22` (`probes/PROBE_SOURCE.json`).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of `D/home/r1/product`: `base`,
  `d1`, `d2` and `d1-cited-fragment` equal rc.21's; `d1-cited-fragment` ran
  by hand in `d1`'s copy.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.22-work/scope/probes.sh` through the installed manager and store 1:
  all 27 outputs equal rc.21's cut. The Product copy each probe starts from
  was made before the step, so it ran once.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`:
  - `heading-id-cases/` (item 1 and item 2), eight cases, each also run on
    installed rc.21 (`heading-id-cases/before-rc21/`);
    `OPEN_FOR_OWNER.md` gives each before and after.
  - `withdraw-one-step/` (the owner's decision), against rc.21's source run
    of `619908b36`: four equal, the others differing only where item 1 or
    item 2 reaches them (`OPEN_FOR_OWNER.md`, The owner's decision,
    verified).
  - `moved-together/` and `section-moved/`, each also run on installed
    rc.21 (`before-rc21/`): two pages moved together by hand, the second's
    entry dropped or kept before `retarget` (choice 2); and the section
    moved by hand that nothing cites, whose own link `retarget` leaves dead
    on rc.21 and rc.22 alike (Found during this increment).
  - rc.21's earlier probes: `co-move`, `declared-never`,
    `declared-recorded`, `generated-region-markers`, `gone-file-cited`,
    `ids`, `own-links`, `withdrawn-last-of-form`, `withdrawn-old-shape`,
    `withdrawn-old-manager-record` (by `rc.22-work/cut/old-shape.sh`,
    `closing/old-shape.sh`), `remedy-cases/`, `heading-link/`,
    `heading-neighbours/` and `retarget-record/no-record`,
    `declared-again` and `unrelated` equal rc.21's.
  - `withdrawn-merged`, `withdrawn-restore`: the check before the write
    reads the record as not current, exit 2, naming the gone names or the
    id and the write, where rc.21 reported them at the record's line, exit
    1 (the owner's decision and item 1). `withdrawn-reuse`: its explicit
    `--drop` list names an anchor the first write already dropped, so it is
    refused whole, exit 1; the probe then runs the write the not-current
    reason names, which withdraws `REQ-LOAN-002`, and its later
    redeclaration is a `double-declaration`, as at rc.21 (choices 6 and 11).
  - `retarget-record/declaration-gone` and `unasked-withdraw`: the gone
    heading's anchor and the id leave at the write, and the check before it
    reads the record as not current, exit 2, where rc.21 reported them at
    the record or read it current; the id's reason adds "and nothing outside
    a record cites it" (the owner's decision and item 1).
  - `reviewer-cases/`, the reviewer's findings on rc.20 and rulings A to C:
    `label-taken`, `label-collision`, `heading-collision`, `anchor-taken`,
    `words-taken-later`, `words-taken-earlier`, `retarget-fault`,
    `record-cut`, `record-cut-1024`, `record-shape` and
    `record-cut-by-hand` equal rc.21's, so rulings A to C hold on rc.22 as
    on rc.21. `numbered-taken`: the gone numbered anchor `2-approval` is no
    breach at the record but a name the not-current reason names, so the
    case runs that write where it ran the `--drop`, and ends at 0 breaches
    as at rc.21 (choice 11). `withdrawal-declaration-removed` and
    `withdrawal-page-removed`: the ids, and in the first the removed
    heading's anchor, leave at the first write, where rc.21 kept them; the
    first case's check then passes (exit 0 where rc.21 exited 1), and the
    second's later explicit `--drop REQ-LOAN-002` is refused, exit 1, where
    rc.21's withdrew it, the id being withdrawn already (choice 6). `withdrawal-superseded`: the id's reason only.
  - Each output equals the third rehearsal's once scratch paths are written
    alike.
- `compare`: against rc.21, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the expected-assets draft by `D/scripts/s13b-cohort-standin.sh`, once, after `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json` existed; then the qualification record by `s13c-qualification-record.sh`, which binds `PREPUBLICATION.md` as its scope record. Its first run (`rc.22-work/logs/cut/s13c.log`) was refused, "carrier '92dc6424f' is not a full object name": the cut's `vars.sh` held the freeze and commit B as short names, where rc.21's held full ones, and `carrier-is-commit-b` compared the full name with the short one (exit 1). That group was moved to `rc.22-work/qualification-first-run/`, both names were written in full, and the step ran again as `s13c-2`. `ASSETS.json` and `REF_PLAN.json`, written by `s14` before the names were full, held commit B's short name, so `s14`, `write_qualification.py`, `s13b` and `s13c` ran again in that order (`s14-2`, `write-qualification-2`, `s13b-2`, `s13c-3`), the first outputs moved to `rc.22-work/records-first-run/` and the one entry `s13b` had appended to `tools/COMMANDS.json` taken out before its rerun. Each record written again equals its first once commit B's full name and the digests that chain from `ASSETS.json` are written alike. All exit 0; names, exits and outputs equal rc.21's. `PREPUBLICATION.md` was written once, before the first `write_qualification.py`, and both qualification records bind its digest `bc0c1669…532c`.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in the cut's scratch `rc.22-work/cut/` or in the cut's tag tree; one in `rc.22-work/`: `rc.22-work/tf/ac57f2563/specification_methodology/v2/.ai-workspace/comments/codex`, copied by a `git archive` of `ac57f2563`'s `specification_methodology/v2` made without the exclusion, for the tests-first run (`OPEN_FOR_OWNER.md`, Found during this increment); it is left as it is, unread. The stand-in selector only in `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the work repository. `earlier-candidates-unchanged` counts 0: nothing under `rc.7`, `rc.10` to `rc.21`, the stopped rc.11, `rc.13-work` to `rc.20-work` changed since 05:10 on 6 December, the folders named `*-independent-review-*` and every `comments/codex` path pruned before the sweep; `rc.21-work/` is not swept, as the brief asks. The runs for `increment-probes/heading-id-cases/before-rc21/`, `moved-together/before-rc21/` and `section-moved/before-rc21/` went through installed rc.21's wrapper, `rc.21/bin/stdo-private` (its installed manager and store 1, `HOME` `rc.21/home/1`, `TMPDIR` `rc.21-work/cut/t/1/`); read by exact path after the cut, both folders are empty, `rc.21/home/1` last changed at 03:31:52 and `rc.21-work/cut/t/1` and `rc.21/store1` at 03:34:00 on 6 December, so those runs wrote nothing there.
- `closing`: the closing read's evidence (below).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: the item-1 cases, each also on installed rc.21
(`increment-probes/heading-id-cases/`); the owner's withdrawal cases
(`withdraw-one-step/`); the two hazards, each also on installed rc.21
(`moved-together/`, `section-moved/`); the reviewer's findings on rc.20 and
rulings A to C (`reviewer-cases/`); rc.21's remedy cases; rc.18's
reviewer's reproductions and the five neighbouring cases; rc.21's earlier
increment probes; F1 to F4 and the other 23 scope probes; the reviewer's
reproductions of rc.12; install checks 1 to 5; every check rc.21 ran, with
equal results except the differences named above.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`, by `rc.22-work/cut/v3check.sh`, rc.21's moved one candidate
on): the four design pages and the common design README are 0 breaches and
0 notes in 5 files, exit 0; the common design folder as a whole is 0
breaches in 10 files; `stdo record-names --definition stdo_3.json` says the
record is current, exit 0 (`rc.22-work/logs/cut-v3-design-pages-304.txt`,
`cut-v3-design-folder-304.txt`, `cut-v3-names-304.txt`). The whole v3
Product measures 5 breaches and 8 notes
(`rc.22-work/logs/cut-v3-whole-304.txt`), equal to rc.21's line for line.
They are the owner's (`OPEN_FOR_OWNER.md`, Dead citations on the Product
page).

Shown only by the manager's tests on the source (`test_reference_scope`:
`ScopeTable`, `RemedyLaw`, `RecordStates`, `WriteFaults`, `RetargetLaws`,
`ScopeProperties`; `test_reference_binding`: `NamesAPageNoLongerHolds`,
`WithdrawnIds`, `BasisNamesAcrossAMove`, `DesignCodeUnits`): the one-step
removal over all 72 rows of the outcome table, both ways of the
not-current reason applied as written at each row whose record is not
current for an id or a name, the merged record, a basis name, the five
names and how many more; every write of each command refused in turn, each
command on each names-record state and a record cut at every byte.

## Rehearsals before this cut

`reh1`, from `0f950c562`, labelled rc.22, built the source head into
`rc.22-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and the increment
probes as the cut's scripts do; every step exited 0. Its probe `a09` showed
the check and `record-names` disagreeing beside a page the check reads and
then reports (`OPEN_FOR_OWNER.md`, What was built), built as `6acafd5a5` to
`aa7f44edd`; the Reference check's drop sentence was cut at `2e746439c`.
`reh2` refused to build, the worktree not clean while this directory was
untracked, as at rc.21; the steps after it ran with no build and failed for
want of the manager, and it holds no rc.22 build. This directory was then
held in `rc.22-work/records-hold/` until the freeze. `reh3`, from
`2e746439c`, ran every step with exit 0 (`rc.22-work/logs/reh3*.log`). Two
commits followed it, neither in code: `a9e550a82` kept the drop sentence's
three forms, which `BasisNamesAcrossAMove.test_the_rule_is_stated` reads and
the cut of `2e746439c` had removed (found by the whole suite), and
`1075f03b4` wrote outcome row 72's case in full, where "Row 65's" was an
ordinal note on the design page. No rehearsal ran on `1075f03b4`. The
freeze differs from `1075f03b4` only in this directory's five work tools,
and from `2e746439c` in those, one sentence of PRODUCT_DEFINITION and the
release note's Size table, and one row of the design page. The cut's
probes, reproductions, scope probes and increment probes equal `reh3`'s
once scratch paths are written alike.

## The closing read

`OPEN_FOR_OWNER.md`, "The closing read", gives it in full. The reference
tooling page was read law by law against its code at the freeze, and every
code unit and test the four design pages name was checked to exist
(`closing/names_exist.txt`: 147, 26, 16 and 2 names; the only misses are
two file names and the basis reader page's naming convention, as at rc.21).
The code units changed since rc.21's freeze are listed by
`closing/changed_units.py` (`closing/changed_units.txt`). The read found
one statement of the page the code does not hold, outside its Laws list
and so on rc.21 too: `retarget` of a section moved by hand that nothing
cites re-bases none of the section's own links, though the `retarget` row
says it does. It is listed, not started (`OPEN_FOR_OWNER.md`, Found during
this increment). The read found no law of the Laws list that the code does
not hold. The basis reader, definition adoption and source-line seam pages
and their code did not change since rc.21's closing read; this read checked
again only that every unit they name exists.
