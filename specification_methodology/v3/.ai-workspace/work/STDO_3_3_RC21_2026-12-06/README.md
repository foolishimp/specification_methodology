# STDO 3.3.0-rc.21: the private cut

Ticket T-009 cut 3.3.0-rc.21 privately, once, from the freeze
`480ef08e936a3fba0c72bf848b5848a0ea6e2834` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.21/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.20's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.21-work/cut/`
and `rc.21-work/logs/`; each step's command line and output is in
`rc.21-work/logs/cut/<step>.log`, written by `rc.21-work/cut/step.sh`, and
`rc.21-work/cut/phase.sh` ran the steps in rc.20's order.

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

This cut is the seventh small increment on the reference tooling. The
owner's reviewer held rc.20 on two findings: a printed repair could redirect
a live link, and a failed write could lose authored work or withdrawal
history. The Executive's brief made them rulings A to D. The design text
came first, in its own commits, then tests that fail on rc.20's code for the
stated reason, then the code; a second round of design, tests and code
followed a probe of the reverse direction after the first rehearsal. The
rulings are the Executive's (`OPEN_FOR_OWNER.md`).

- **Ruling A, the write outcome a declared carrier; every write whole or not
  at all** (design_reframe of the reference commands' writes).
  - **The carrier.** The design page's Writes section enumerates the write
    sites with their code units: `retarget._apply`, which writes the pages
    whose citations alone change, then the pages whose own links it
    re-bases, then the names record; and `reference_binding.record_names`,
    which writes one file. Every site writes through `util.write_whole`.
  - **The laws.** "A write is whole or not at all": a temporary file in the
    file's own folder, flushed and synced, the file's mode kept, one atomic
    rename, the temporary file removed on a failure, and a symbolic link
    never written through or replaced. "A failed command says what it did,
    and its rerun finishes the plan": `retarget` checks each file is no link
    and holds what it read before any write; where a write fails it restores
    each file it replaced that still holds what it wrote, the last first,
    and exits 2 listing each file restored, left rewritten and not written;
    the names record is written after every page; a rerun is a first run.
  - **The test.** `WriteFaults` refuses each write of each command in turn,
    part-way through its bytes, and each atomic rename, over every move of
    the outcome table and over `record-names`, and asserts every file whole
    after each: as it was, or as the plan wrote it. It also holds a restore
    refused too, a file's mode, a symbolic link and the command line's exit
    and lists.
  - The manager's other writers are listed in `OPEN_FOR_OWNER.md` as a class
    C item, not changed.
- **Ruling B, an unreadable names record a declared state** (design_reframe).
  The design page's Names-record states table gives, for each state
  (absent, readable, another shape, cut short or not parseable, merge
  marks), what the check, `record-names`, `record-names --write`,
  `--rebuild-without-withdrawn` and `retarget` do. `record-names` refuses an
  unreadable record, with or without `--write`, exit 2, naming its restore:
  from the Product's root, `git log -- <record>` lists its committed
  versions and `git restore --source=<commit> -- <record>` restores one.
  The check is invalid with the same message. Only `record-names --write
  --rebuild-without-withdrawn` writes over it, saying that every id it
  withdrew is forgotten and naming the ids its text still shows. No other
  message names a command that writes over it. A record a merge left with
  its marks is still repaired, each side read only where it is whole; an
  absent record is a first creation. `RecordStates` runs each command on
  each state, cuts a record at every byte and checks none is read as merged,
  and runs the printed restore in a repository.
- **Ruling C, a proposed address checked before the remedy is printed**
  (design_reframe of the remedies).
  - **The carrier.** The design page's Proposed addresses section: each
    remedy that writes an alias or changes a heading's words goes through
    `reference_binding._address_change`, which compares each page's
    addresses before and after the edit. The states are free, held by
    another element and held by the same element; an edit that makes two
    elements answer to one address, moves an address to another element, or
    makes an address name the first of two headings of the same words is a
    collision. The reverse direction, `x-1` becoming `x` when an earlier
    heading of the same words is renamed, is the same comparison.
  - **The remedies it guards.** The check's heading remedy
    (`_heading_remedy`), the names record's gone-page message
    (`_gone_advice`), `retarget`'s reason for a kept label or a citation not
    changed in a heading's words (`retarget._in_heading`), which now writes
    the heading's new line so that it can be checked, and the numbered
    heading's advice (`_numbered_heading_advice`). Where a correction leaves
    the heading's words to the author, the words it may write are checked
    too (`_written_collisions`, `_of_form`). On a collision the message
    gives the correction by hand and names it, or `retarget` keeps a label
    with no rename. A repeated heading's numbered anchor is not given as an
    alias where the page holds its words (`_renumbered`).
  - **The test.** `RemedyLaw` now compares, before and after each remedy it
    applies, the element each live citation resolves to and each page's
    addresses, and holds that no live citation comes to cite the anchor of
    one of two headings of the same words. Outcome rows 52 to 61 are added
    for the collision shapes; `RemedyLaw.NOT_MECHANICAL` lists 14 shapes
    over 87 (row, shape) pairs (rc.20: 12 over 76).
- **Ruling D, the withdrawal sentence** (design text, PRODUCT_DEFINITION and
  the release note): an id leaves the record's ids only by a drop naming it,
  or where every page declaring it is one whose names the record does not
  keep; an id whose declaration is removed from a page the record keeps, or
  whose page is removed, stays held. The code already did this;
  `WithdrawnIds` names both cases.
- PRODUCT_DEFINITION, Reference check, and the release note say so. The
  Reference check section grows by 803 bytes, to 33,426 by
  `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` (32,623 at rc.20). The
  release note gains three bullets under the changes an adopter can meet,
  for rulings A, B and C, and ruling D rewrites the withdrawn-id bullet: one
  bullet per ruling.

Commits on `release-prep/stdo-3.3`, from `f5d15b657` (rc.20's records):

- `287a99089`: the design text of rulings A to D, the reference tooling page:
  the Writes section and its two laws, the Names-record states table, the
  Proposed addresses section and its law, the withdrawal sentence, and
  outcome rows 52 to 58.
- `feed45619`: the tests, written first: `WriteFaults`, `RecordStates`,
  `RemedyLaw`'s collision and resolved-element comparison, the outcome rows,
  `RemedyInAHeading`, `DesignCodeUnits` and `WithdrawnIds`. Run on rc.20's
  code: the working tree before the code commit
  (`tests/tests-first-feed45619-on-rc20-*.log`), and again from a `git
  archive` of `feed45619`, whose source equals rc.20's freeze, with the same
  counts (`tests/tests-first-archive-feed45619-*.log`, by
  `tests/run-from-archive.sh`): `WriteFaults` 61 failures in 5 tests, each
  a file part-written, such as "stdo_default.names.json: 0 bytes before, 434
  after"; `RecordStates` 8; `RemedyLaw` 5; the outcome table 9;
  `RemedyInAHeading` 1; `DesignCodeUnits` 15, the code units the design
  names and rc.20's code lacks. `RetargetLaws` and `WithdrawnIds` passed on
  rc.20's code: their new assertions hold there.
- `7726f1550`: the code (`util.py`, `reference_binding.py`, `retarget.py`,
  `cli.py`), and three test assertions brought to the code's messages in the
  same commit: `RepairsTheMessagesName`'s unreadable case, an earlier test
  that runs the command the message names, now also asserts the restore and
  that the one `stdo` command named is the rebuild; `RemedyInAHeading`'s
  reason, now the heading's new line; and one word of `RecordStates`, "not
  yet committed". A run of `test_reference_binding` on the working tree
  before that commit failed in a merged record's test and in that
  unreadable case (`rc.21-work/logs/dev/reference-binding.log`, 02:30).
- `80375af5c`: design text: a merged record is read only where each side is
  whole, and the unreadable record's message as the code prints it.
- `f9e94a6a1`: PRODUCT_DEFINITION, Reference check, and the release note's
  bullets.
- `018a833fb`: the version 3.3.0-rc.21 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `0d2f70dc4`: `releases/3.3.0-rc.21/`, rc.20's tools with the version set;
  the 46 tool tests pass.
- `eda51f64d`: the v3 names record made current (`#names-record-states`,
  `#proposed-addresses`, `#writes`). The first rehearsal ran on this commit.
- `c197c49c9`: design text and tests first after the reverse-direction
  probe: the words a correction may write are checked, and a heading given
  an earlier heading's words is a taken address; outcome rows 59 to 61. Run
  on the source of `eda51f64d`, which `c197c49c9` holds unchanged
  (`tests/tests-first-c197c49c9-on-eda51f64d-*.log`, and from a `git
  archive` of `c197c49c9`, `tests/tests-first-archive-c197c49c9-*.log`):
  the outcome table 4 failures, `RemedyLaw` 4; `RetargetLaws` passed.
- `46cdd9ca1`: the code (`reference_binding.py`, `retarget.py`).
- `a2bfc79d1`: PRODUCT_DEFINITION and the release note's bullet for it, and
  the Size table recounted. The third rehearsal ran on this commit.
- `480ef08e9`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `6d532fe47`: commit B.

SPEC_METHOD is unchanged, so every frame keeps its size: the ticket-build
adopt-alone set stays 43,918 bytes, 82 under its limit of 44,000, and the
largest read-first set 19,766, 234 under its limit of 20,000
(`close/frame-sizes.stdout`).

## After the cut: the one-step withdrawal, not in rc.21

The Executive's addition to ruling D, the owner's decision of 6 December
that removing a declaration withdraws the id in one step, arrived after
this cut was tagged, installed and recorded. rc.21 was not cut again, and
holds rc.21's rule: an id whose declaration or page is removed stays held
until a drop names it. The change is built on `release-prep/stdo-3.3`
after the records, uncut:

- `d8d232298`: the design (`reference-tooling.md`: the law on withdrawn
  ids, the `record-names` and check rows, the Withdrawn ids table and
  paragraphs, a paragraph under Names-record states, outcome rows 62 to
  64).
- `68cf37a8b`: the tests, written first; run from a `git archive` of this
  commit, whose source equals the cut's
  (`tests/tests-first-archive-68cf37a8b-*.log`, by
  `tests/run-from-archive.sh`): `WithdrawnIds` 4 failures, the outcome
  table 5, `DesignCodeUnits` 2, `RemedyLaw` 1; `RecordStates` passed.
- `619908b36`: the code, `reference_binding._withdrawable` and its two
  callers, with the restore test's assertion and a new test's fixture.
- `5a8c8c37b`: `PRODUCT_DEFINITION`'s Reference check and the release
  note's ruling D bullet; the Size table recounted.
- `9335a0c0c`: three earlier tests that asserted rc.21's rule, brought to
  the owner's; `99f07a8b9`: one phrase of the design page the check read as
  an ordinal.
- `6cbae38e0`, `40adcd5bd`, `5f6ca9bfa`, `eb61b3472`: ruling B's
  Names-record states table gains a column for an id to withdraw, its
  merged cell corrected to the code (the repair keeps the id; the next
  write withdraws it), and `RecordStates` deriving it; no code changed.

The probes are in `increment-probes/withdraw-one-step/`: `before-rc20/` and
`before-rc21/` through the installed wrappers, `after-source-619908b36/`
through the source manager of `619908b36` from a `git archive`, a source
run. The checks after the change, by the source manager, are in
`after-cut/`: the manager suite, 584 tests, OK on `5a8c8c37b` and again on
`eb61b3472`; the frame tests, checks and sizes; the 46 tool tests; the
payload check and proof record; the v3 design pages, names record and whole
Product.
`OPEN_FOR_OWNER.md` opens with the change, its cost, the checks run after
it and what is left.

## What exists

- native commit `e29994055ca40a6023b47a57f30e6377482095e8`, tree
  `7ebba7d948b7aeeb8ca727e898018bb022a958dc`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.21`, object
  `934d894c5e7af07390c789c71e29f66e57d38f89`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `de1d91e47c29f96868171ea68fc3762e7ce92a1d7d4dbe5e78b93a7f89ece9d2`
  (`D/assets/stdo-v3.3.0-rc.21-manifest.json`, and the store's
  `releases/v3.3.0-rc.21/manifest.json`); `D/store1` and `D/store2` verify
  valid against it
- manager `stdo 3.3.0rc21`: wheel
  `7a6433904de4c56bf56807694177c3a23d4c9e0d9f5647600b248104bcf8a8d9`
  (190,137 bytes, its package files equal to the source), runtime
  `9a4359b9497d3c380e057d29da9e82ece601e7db902da46f146f14c94588a45d`
  (3,230,253 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `6d532fe47cf4f297503739ccb62e1e8d3b77e869`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest (the same 20 paths as rc.20's commit B,
  `rc.21-work/commit-b-files.txt`). Archives:
  `stdo-purpose-context-v3.3.0-rc.21.zip` `23476a88…7a23` (361,342 bytes)
  and `stdo-skills-v3.3.0-rc.21.zip` `d6c3fbeb…2016` (55,820 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `34afb567…c1f6`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `1f377d45…6a89`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.20's (`rc.21-work/compare_qualification.py`)
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `3d2c6823…6634`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `c540fd91…8e4b`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `8afd9a7d…96e9`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in the clones `D/rc7-cut-only.git` and
  `D/r10-repo.git` only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.20's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times,
scratch paths and this directory's date are written alike. Each group's
command names and exits were compared with rc.20's by
`rc.21-work/compare_groups.py`, the names written alike; the probe folders
file by file by `rc.21-work/compare_dirs.py`. Where a command's name holds
the predecessor's label (rc.20's `export-rc19`, rc.21's `export-rc20`, in
`catalog` and `index`), the names differ by that label only.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918;
  no frame is over a limit. A fresh Product's check is a predicate with 0
  breaches. The manager tests pass (48, 7 and 8), and so does the whole suite
  on the freeze (581 tests: rc.20's 572, less
  `WithdrawnIds.test_an_id_no_kept_page_declares_is_withdrawn_unasked`,
  renamed, plus ten: `WriteFaults`' five, `RecordStates`' three and
  `WithdrawnIds`' two, `closing/test_ids.txt`). Every output equals rc.20's
  but the whole suite's listing.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.20, and every output equals rc.20's but the bytes and
  digests of the four changed members, the wheel and the runtime, the word
  counts, two file times in each of four of the bootstrap fixture's state
  listings and a scratch folder's random name in `test_companion_archive`'s
  stderr. Sizes: the whole payload is 324,771 words in 80 files, the
  standards 292,089 words in 67 files, the frames 8,903 words in 15 files,
  as the release note's Size table states. The bootstrap fixture's adopted
  Product is judged with 27 breaches and 12 notes, the same lines as rc.20.
  The tools' tests: 46 pass. The inventory of 98 members differs from
  rc.20's only in the digests of the two plugin manifests (the version) and
  the bytes and digests of `PRODUCT_DEFINITION.md` (125,949 bytes, 803 more)
  and `release-note.md` (46,360 bytes, 1,820 more).
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes, and lists as not checked 3 external
  URLs in `HOST_BINDING.md`. The installed release equals the freeze's
  payload except for the store's `manifest.json`. Every output equals
  rc.20's but the two heading lists of `PRODUCT_DEFINITION.md`, in which the
  19 headings after the Reference check's changed text open at other lines.
- `dispositions`: derived with nothing accepted. Against rc.20's freeze, 12
  claims' fingerprints differ, the same 12 as at rc.20 against rc.19's: the
  two plugin manifests, the release note's "STDO 3.1.0-rc.3" and
  "Corrected method", PRODUCT_DEFINITION's "Bounded-context semantic
  resolution" and the seven predecessor-cohort claims. `rekey_proposals.py`
  read them again with the manager. 10 judgments differ from rc.20's in
  their statements: the two plugin manifests, the release note's title
  claim, the six predecessor-cohort claims on the Product archive and the
  companions, and the manager, whose statement names this increment's
  writes, unreadable records, proposed addresses and ruling D's withdrawal
  sentence; 16 more differ only in their sources, loci or hunks. No
  disposition differs from rc.20's. `D/scripts/s10a-manager-source.py` ran
  before `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Purpose Context's tests pass on the freeze and
  on commit B; `pc-commit-b` ran once, with the installed cut's root and
  manifest. The page edits ran through `run.py` (`index/12b-pages-check` and
  `index/12c-pages`, by `rc.21-work/cut/p5-run.sh`); they list the same
  replacements as rc.20's once the labels are written alike, and the edits
  are those commit B holds. `pc-freeze`'s catalog lists the indexes the
  freeze holds, rc.20's build, so its digests differ from rc.20's record,
  which listed rc.19's. Every other output equals rc.20's.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.20's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.20's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone; 26 breaches and 12 notes measured, then a predicate with
  0 breaches and 0 notes. Every output equals rc.20's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.20's.
- `probes` (install check 5, the defects reviewed on rc.11): the 26 outputs
  of `named-rc21/` equal rc.20's `named-rc20/`. The probe source is rc.20's
  with `3.3.0-rc.20` written `3.3.0-rc.21` in 12 files
  (`probes/PROBE_SOURCE.json`).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of `D/home/r1/product`: `base`,
  `d1`, `d2` and `d1-cited-fragment` equal rc.20's; `d1-cited-fragment` ran
  by hand in `d1`'s copy.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.21-work/scope/probes.sh` through the installed manager and store 1:
  all 27 outputs equal rc.20's cut. The step first stopped with exit 9
  before any probe, since the Product copy each probe starts from had not
  been made (`rc.21-work/logs/cut/scope.log`); the copy was made from
  `D/home/r1/product`, as the rehearsal makes it, and the step ran as
  `scope-2`.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`:
  - rc.20's thirteen earlier probes, `retarget-record/` among them,
    `remedy-cases/` and `withdrawn-old-manager-record.txt` (run by
    `rc.21-work/cut/old-shape.sh`, `closing/old-shape.sh`) equal rc.20's.
  - `heading-link/` and `heading-neighbours/`: exits as at rc.20. `control`
    equals rc.20's. In `moved-page`, `other-page`, `folder`, `angle`,
    `bare-path`, `own-link` and `rename`, `retarget`'s reason for a label it
    keeps or a citation it does not change in a heading's words now writes
    the heading's new line, "rewrite the heading's line to read ## Notes on
    governance.md, whose anchor is then notes-on-governancemd, and write the
    earlier anchor as an alias", where rc.20 said "edit the heading by hand"
    or "rewrite it by hand in the heading" (ruling C: the line is written so
    that its address can be checked). No other line differs.
  - `reviewer-cases/`, the reviewer's findings on rc.20 and the rulings'
    cases (`D/scripts/reviewer_cases.py`), built from the findings' words,
    not the reviewer's own files (on rc.20 the fault case leaves its
    handbook at 1024 of 1201 bytes, the reviewer's run 48 of 176; on rc.21
    the handbook stays whole), each printed instruction
    applied exactly as written, then the check; each also run on installed rc.20
    (`reviewer-cases/before-rc20/`). `OPEN_FOR_OWNER.md` gives each case
    before and after. Exits on rc.21: `label-taken` 0 0 0 0 0 2 0 (the last
    2 and 0 are rc.20's forced rename and its control); `label-collision` 0
    0 0 2 0 0 2 0; `heading-collision` 0 0 0 2 1 2 1 0 0; `anchor-taken` 0 0
    1; `numbered-taken` 0 0 1 2 0 0 2; `words-taken-later` and
    `words-taken-earlier` 0 0 0 2 1 0 0; `retarget-fault` 0 0 0 2 2 0 0 2 2;
    `record-cut` and `record-cut-1024` 0 0 0 0 0 2 2 0 1 1; `record-shape` 0
    0 0 0 0 2 2 2 2 2; `record-cut-by-hand` 0 0 0 0 0 0 0 0 2 2 0 0 0 1 1 2 0
    0 0 0; the three `withdrawal-*` cases equal on rc.20 and rc.21.
  - Each output equals the third rehearsal's once scratch paths are written
    alike.
- `compare`: against rc.20, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the expected-assets draft
  by `D/scripts/s13b-cohort-standin.sh`, once, after `PREPUBLICATION.md` and
  `PREPUBLICATION_QUALIFICATION.json` existed; then the qualification record
  by `s13c-qualification-record.sh`, which binds `PREPUBLICATION.md` as its
  scope record. All exit 0; names, exits and outputs equal rc.20's.
  `write_qualification.py` ran once, after the page was written.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.21-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository. `earlier-candidates-unchanged` counts 0: nothing under
  `rc.7`, `rc.10` to `rc.20`, the stopped rc.11, `rc.13-work` to
  `rc.20-work` changed since 01:26 on 6 December, after `rc.20-work`'s last
  change (21:32:11 on 5 December) and before `rc.21-work`'s first file
  (01:26:56), the folders named `*-independent-review-*` and every
  `comments/codex` path pruned before the sweep. The runs for
  `reviewer-cases/before-rc20/` went through installed rc.20's wrapper,
  `rc.20/bin/stdo-private` (its installed manager and store 1, `HOME`
  `rc.20/home/1`, `TMPDIR` `rc.20-work/cut/t/1/`), within that window; both
  folders are empty and unchanged since 5 December, so those runs wrote
  nothing under `rc.20/` or `rc.20-work/`.
- `closing`: the closing read's evidence (below).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: the reviewer's two findings on rc.20 and the rulings' cases, each
also on installed rc.20 (`increment-probes/reviewer-cases/`); rc.20's
remedy cases; rc.18's reviewer's reproductions and the five neighbouring
cases; rc.20's thirteen earlier increment probes; F1 to F4 and the other 23
scope probes; the reviewer's reproductions of rc.12; install checks 1 to 5;
every check rc.20 ran, with equal results except the differences named
above.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`, by `rc.21-work/cut/v3check.sh`, rc.20's moved one candidate
on): the four design pages and the common design README are 0 breaches and
0 notes in 5 files, exit 0; the common design folder as a whole is 0
breaches in 10 files; `stdo record-names --definition stdo_3.json` says the
record is current, exit 0 (`rc.21-work/logs/cut-v3-design-pages-304.txt`,
`cut-v3-design-folder-304.txt`, `cut-v3-names-304.txt`). The whole v3
Product measures 5 breaches and 8 notes
(`rc.21-work/logs/cut-v3-whole-304.txt`), equal to rc.20's line for line.
They are the owner's (`OPEN_FOR_OWNER.md`, Dead citations on the Product
page).

Shown only by the manager's tests on the source (`test_reference_scope`:
`WriteFaults`, `RecordStates`, `RemedyLaw`, `RetargetLaws`,
`RemedyInAHeading`, `ScopeTable`, `ScopeProperties`;
`test_reference_binding`: `WithdrawnIds`, `DesignCodeUnits`): every write of
each command refused in turn over every move of the outcome table, a
restore refused too, a file's mode and a symbolic link; each command on each
names-record state and a record cut at every byte; the printed-remedy law
with the address and resolved-element comparison over every row of the
outcome table.

## Rehearsals before this cut

`reh1`, from `eda51f64d`, labelled rc.21, built the source head into
`rc.21-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and the increment
probes as the cut's scripts do; every step exited 0. After it, a probe of
the reverse direction on the source manager found that a correction left
to the author could give a heading another heading's words
(`OPEN_FOR_OWNER.md`, Found during this increment), built as `c197c49c9`
to `a2bfc79d1`. `reh2` refused to build, the worktree not clean while
this directory was untracked. The rehearsal script does not stop at a
failed step, so the steps after it ran with no build, their commands
failing for want of the manager, and left two clones for the moved
Products (300 MB in all); it holds no rc.21 build. `reh3`, from
`a2bfc79d1`, ran every step with exit 0 (`rc.21-work/logs/reh3*.log`); its
probes, reproductions and scope probes equal `reh1`'s once scratch paths
are written alike, and its increment probes equal the cut's. The freeze
differs from `a2bfc79d1` only in this directory's five work tools.

## The closing read

`OPEN_FOR_OWNER.md`, "The closing read", gives it in full. The reference
tooling page was read law by law against its code at the freeze, and every
code unit and test the four design pages name was checked to exist
(`closing/names_exist.txt`: 141, 26, 16 and 2 names; the only misses are
two file names and the basis reader page's naming convention, as at rc.20).
The code units changed since rc.20's freeze are listed by
`closing/changed_units.py` (`closing/changed_units.txt`). The read found no
law of the reference tooling page that the code does not hold. The basis
reader, definition adoption and source-line seam pages and their code did
not change since rc.20's closing read; this read checked again only that
every unit they name exists.
