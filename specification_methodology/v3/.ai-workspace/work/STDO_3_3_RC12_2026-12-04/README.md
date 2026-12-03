# STDO 3.3.0-rc.12: the private cut

Ticket T-009 cut 3.3.0-rc.12 privately, once, from the freeze
`39ed26c40a615d443f1d45f28d0fc918892fbb18` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.12/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.11's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.12-work/cut/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record. `JOB1.md` records
the three rulings built before this cut, and `PARSER.md` the CommonMark
parser, the three reviewed defects and rehearsal 1.

The version moved to 3.3.0-rc.12 at `5b5f3825d` (the manager's
`pyproject.toml` and `__init__.py`, both plugin manifests, the release note's
title), the release tools at `fdf8632ba` (`releases/3.3.0-rc.12/`), and the
work tools at the freeze (`READ_AT.json`, `rekey_proposals.py`,
`install_catalog_entries.py`, `run.py`).

## What exists

- native commit `2a766bac7a6997d79757a4fbb2e969db30651b8f`, tree
  `43b7530dab884d8c3737282fc5a9c678f8a9b65b`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.12`, object
  `5d3cbcbfbffea0de0f66f8b7c8f6986ea259d0dc`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `4a0a8459d89088d8b30560c8ebab672765afe9075e8e1b70a7e68b5a14458d52`;
  `D/store1` and `D/store2` verify valid against it
- manager `stdo 3.3.0rc12`: wheel
  `e8926eb9ff35b03e188ec213ec3f1858020673535cc15708594b44a04c2836cf`
  (162,892 bytes, 16 package files equal to the source), runtime
  `71857895cab4cce120343b6776463684fe4b8d970529d9c62980eeff8ff623af`
  (3,202,963 bytes, 23 wheels: rc.11's 20 third-party wheels byte-equal,
  the two of `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `0c03b6714a6a0c764fbc6564055932bfd0fdda46`. It holds both indexes
  rebuilt on this cut, the companions' pages on its version and manifest,
  and STDO Skills' README counting the 41 rules its release-target index
  holds (it said 40). STDO Skills' pin of the public manifest moves from
  `b16d63f6…9ac4` to `e11631e0…03aa`. Archives:
  `stdo-purpose-context-v3.3.0-rc.12.zip` `2ec1d116…19cd` (361,315 bytes)
  and `stdo-skills-v3.3.0-rc.12.zip` `09fa88c3…19ca` (55,822 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `782d68e9…374a`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `67f09d52…763e`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `f5c36fb9…64c8`: `identity-and-operation-checks-passed-not-qualified`, carrier commit B
- `COHORT_DRAFT.json` `626ee18a…47dc`: 3 Products, 0 companions pending, 6
  assets bound, 365 dispositions, on the native-only stand-in plan;
  `EXPECTED_ASSETS.json` `ebbaf71f…32b6`: 7 assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in `D/rc7-cut-only.git` and `D/r10-repo.git`
  only: the line's selector `specification_methodology/v3.3.0`

## Groups

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes, and `proof.py`
  resolves 6,724 references with 0 unresolved. The largest read-first frame
  is 19,766 bytes and the largest adopt-alone frame 43,918 (82 bytes under
  its limit). A fresh Product's check is a predicate with 0 breaches. The
  manager tests pass (48, 7 and 8), and so does the whole suite on the
  freeze (492 tests).
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.11. Sizes: the whole payload is 321,807 words in 80 files,
  the standards 290,889 words in 67 files, the frames 8,903 words in 15
  files, as the release note's Size table states. The bootstrap fixture's
  adopted Product is judged with 27 breaches and 12 notes: the same 39
  lines, by path, line and kind, that rc.11 counted as 39 breaches.
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals (a wrong digest, a member URI, a basis
  that fails verification). The installed reader reads all 67 standards
  members. Under `/usr/bin/python3` (3.9.6) the reader checks the basis and
  lists the same 30 headings as under CPython 3.13. The installed manager's
  reference check of the payload is 0 breaches and 0 notes. The installed
  release equals the freeze's payload except for the store's
  `manifest.json`.
- `dispositions`: derived with nothing accepted. `rekey_proposals.py`
  refuses unless every claim whose fingerprint differs from T-009's
  proposals was read at the fingerprint `READ_AT.json` holds; 70 were read again and 27 restated, one
  claim (`PRODUCT_BASIS.md`, Read A Member From That Basis) is added, and the
  TRAVERSAL_OCCURRENCE claim on the closed profile's signature clause is
  proposed superseded.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut; against rc.11's build, `stdo-sdlc-workflow` has
  37 rules equal, 3 changed only in their source references and W41 changed
  in text ("repair each breach and read each note once"), and
  `stdo-python-pure-refactor` 111 equal and 2 changed only in their source
  references. Purpose Context's tests pass on the freeze and on commit B.
  The catalog answers within its default budget on rc.11's commit B and on
  this one.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs and stays empty.
- `agent-route` (install check 1, the agent route). Each change ends at a
  predicate with 0 breaches, by the command the check's message names. The
  cited page moves into `specification/requirements/billing/fee rules.md`;
  the message quotes the path, and the command runs as read. Hand edits per
  change: rename 2, move of the located frame basis 1, adding the cited page
  2, moving it 1, the section added with the names record forgotten 1.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 26 breaches and 12 notes, the same
  38 lines rc.11 counted as breaches. Then come
  28 recorded hand edits (12 from a message, 10 from the heading map, 5 from
  the page, 1 by the author's reading; 21 on a breach's line, 7 on a note's)
  and 1 more for the adoption record. After `record-names` the check is a
  predicate with 0 breaches and 0 notes.
- `moved-rc10` (install check 4): a Product adopted on rc.10, moved by the
  same page alone. The check reports 1 breach and 1 note and stops for the
  missing names record. After 2 hand edits (the note's from its message, the
  breach's by the author's reading) and `record-names`, it is a predicate
  with 0 breaches.
- `compare`: against rc.11, 80 members are equal and 18 differ.
- `cohort`, `qualification`: the cohort draft and the qualification record.
  The first `qualification-record` ran before the cohort draft existed and
  was refused, writing nothing ("COHORT_DRAFT.json is not a regular file");
  after `s13b`, the rerun wrote the record. After `PREPUBLICATION.md` was
  corrected (install check 5's evidence moved into `probes/`, two counts
  checked line by line, one phrase dropped from the agent route's row), the
  records bound to it were written again in order: the check record, the
  cohort draft and expected assets, the qualification record. The tools
  refuse to overwrite, so the first three are in
  `aside/records-before-scope-correction/`; the rows that refused for that
  reason stay in `cohort/`, `tools/` and `qualification/`. The work branch
  then held the records commit after commit B, so `s13c` now sets the
  private `repo.git` branch ref to commit B after checking that commit B is
  on the fetched branch.
- `final`: no `comments/codex` path in `D`, in `rc.12-work/` or in the
  cut's tag tree; the stand-in selector only in `D/rc7-cut-only.git` and
  `D/r10-repo.git`; no cut or selector tag in the work repository.
- `aside/records-before-scope-correction/`: the first cohort draft,
  expected assets and qualification record, bound to the scope record
  before its correction.
- `aside/cases-rc11-copy-paths`: the first `cases` run, set aside unchanged.
  `D/cases/make_copy.py` named rc.11's case and wrapper paths, and the
  template setup refused to overwrite rc.11's `stdo_default.json` (exit 1);
  nothing under rc.11 was written. The rerun used the paths moved to rc.12.

## Install check 5: the reviewed defects

`D/scripts/probes.sh` (the rehearsal's `reh-probes.sh`, with the probe
source as a parameter) ran every probe in a fresh copy of the probe Product
through `D/bin/stdo-private`: 71 commands. The outputs are in `probes/`:
`named-rc12/`, the run whose probe pages name the release under test (the
rehearsal's source with `3.3.0-rc.11` written `3.3.0-rc.12` in 12 files,
`PROBE_SOURCE.json`); `as-rehearsed/`, the run on the rehearsal's source;
and `reh2/`, rehearsal 2's outputs, copied from `rc.12-work/reh2/probes/`.
Each of the 26 outputs of `named-rc12/` equals rehearsal 2's line for line
once the manifest digest, the output path and the release label are written
alike. In `as-rehearsed/`, whose pages name 3.3.0-rc.11, now not the
method's release, 7 outputs differ, and only in two lines and the counts:
`specification/DEPENDENCIES.md:10` (`bazlib 3.3.0-rc.11`) is no longer a
breach, and the fenced `stdo install v3.3.0-rc.11` is still a breach whose
message reads it as a binding place's value. Notes are equal.

What the probes show, each from its output. The probe Product holds pages
that breach on purpose, so a whole-Product check there fails by design; each
item below is read from the lines of the page it names:

- a link to the first of same-word headings (C05) is a breach whose message
  asks the author to choose the heading meant and recommends none;
  `retarget` of a heading the page still holds proposes no move; after the
  author's alias on each subheading meant (4 hand edits) the page is not
  reported, and after an insert above it is still not reported;
- reference definitions in a blockquote, a list item and after a thematic
  break (J1) are read: 3 dead citations reported, 0 once repaired, `--cited`
  lists each, and `retarget` rewrites them on a move into a path with a
  space;
- escaped HTML, entities, a code span, a fence, `data-id` on a block and
  `data-id` inline declare no anchor (J3): 1 breach each; an `id` on an
  element does: 0;
- numbered headings and their links (A09, A10): after the headings lose
  their numbers (2 hand edits) and the links cite the present anchors (2),
  the names record's two numbered names are reported, each message leads
  with `record-names --drop`, and after those two commands neither page is
  reported;
- the template's definition field (field): the moved Product page is
  reported at the field, `retarget` rewrites the three fields and keeps the
  old page in the names record while two probe pages still cite it, saying
  so; the field put back by hand is reported at its line;
- `retarget` without a new place (A21, G1) proposes no move for a page the
  names record never listed and says so (exit 1).

## Repairs before this cut

Rehearsal 1 found four defects on its install, fixed test first in
`0822b6465` (see `PARSER.md`). Rehearsal 2 (`rc.12-work/reh2/`, built from
`1394ccb32` with the label rc.11) found none: all five install checks
passed. The freeze differs from `1394ccb32` only in the version's five
files, the release tools and this directory.
