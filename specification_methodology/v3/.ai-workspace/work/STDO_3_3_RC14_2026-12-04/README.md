# STDO 3.3.0-rc.14: the private cut

Ticket T-009 cut 3.3.0-rc.14 privately, once, from the freeze
`7964879c36d8c2fd506c23cea7dd07bb3cd25b72` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.14/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.13's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.14-work/cut/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record. `SCOPE.md` states
what the reference tooling does with each form of destination, and the
manager's test `tests/test_reference_scope.py` holds its table.

This cut repairs the thirteen findings of rc.13's scope record
(`STDO_3_3_RC13_2026-12-04/SCOPE.md`, F1 to F13), by the Executive's eight
rulings. Two families had recurred over four review rounds: a dead explicit
reference that passed, and a named repair that made things worse. Each is
now closed by one mechanism:

- **Every destination is classified once.** One function, `_classify` in
  `reference_binding.py`, takes every destination of every link form and of
  the definition's fields. It returns a citation, an item listed as not
  resolved, or an item listed as not checked, and it raises where it cannot
  read the destination. A destination listed as not checked prints after
  the summary and is in the JSON as `destinations_not_checked`. A path from
  `/` is a dead citation; a placeholder is only a whole path or a whole
  fragment; a page's fragment is checked whatever it opens with; suffixes
  are compared in any letter case, and a name must match the file system's
  letter case below the root.
- **A rewrite changes only what it is asked to.** `stdo retarget` rewrites
  only the moved text's own links that resolved before the move. It reads
  every rewrite back, the plain form's member-name edit included, and
  keeps a page in the names record while a mention still names it,
  exiting 1. Every command and link a message names runs or resolves as
  written; where no command repairs a citation, the message names none.

Commits on `release-prep/stdo-3.3`:

- `3a41f6017`: the tests, written first (`tests/test_reference_scope.py`,
  25 tests, and the scope table). On `f320c9d83` 21 fail or error for their
  findings' reasons (`tests/scope-on-f320c9d83.log`); 4 pass there and on
  rc.14 and guard behaviour that held.
- `b669ce315`: the repair. `reference_binding.py` (`_classify`, existence,
  placeholders, messages), `retarget.py` (`_own_links`, `_verify_plain`, the
  names record), `commonmark.py` (the HTML forms and `.htm`); both test
  files; PRODUCT_DEFINITION, Reference check; the release note's Changes to
  the manager; `SCOPE.md`. Two tests added with it fail on `f320c9d83`
  (`tests/added-on-f320c9d83.log`).
- `7e447601a`: rehearsal 1 found that a dead link from `/` was given the
  same dead link written from the page. Its test fails on `b669ce315`
  (`tests/rooted-dead-on-b669ce315.log`).
- `c2bf3779c`: the version 3.3.0-rc.14 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `44effe700`: `releases/3.3.0-rc.14/`, rc.13's tools with the version
  set; the 46 tool tests pass.
- `98d40710c`: the release note's Size table recounted.
- `5528ec9ba`: rehearsal 1 found that a citation of a gone page whose
  fragment no page holds was told to run `stdo retarget`, which leaves it.
  Its test fails on `98d40710c` (`tests/dead-fragment-on-98d40710c.log`).
- `144197ec4`: the message and `retarget` decide by the same pages
  (`_Moved.left_as_written`). Its test fails on `5528ec9ba`
  (`tests/same-pages-on-5528ec9ba.log`). The rule sentence and the release
  note say so; the Size table is recounted. The whole suite passes on this
  commit: 532 tests.
- `7964879c3`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `b51c185fb`: commit B.

PRODUCT_DEFINITION, Reference check grows by 2,241 bytes, to 29,804 by
`STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` (27,563 at rc.13's
freeze). SPEC_METHOD is unchanged, so every frame keeps its size: the
ticket-build adopt-alone set stays 43,918 bytes, 82 under its limit.

## What exists

- native commit `e6e09ba708a7d44e66df3559a3e6fc958e897023`, tree
  `3e40aff7272a912d6fa452dbcff78758512be9b0`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.14`, object
  `ad2a9f284b2eb5bf175fdb3cc03081a69a406c09`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `2ae8acaf75193279baa9a0600afc69493f6c3e1f85431d74c6f2413c84c14d25`;
  `D/store1` and `D/store2` verify valid against it
- manager `stdo 3.3.0rc14`: wheel
  `4e02c11aa2212602ce7c80b93cd179d340b643e420ee17e439de87c55c11a649`
  (171,756 bytes, 16 package files equal to the source), runtime
  `bacd38d6ec27245bca6cf2027bd29945a9c02eb442c754ad9d2a32396e92028a`
  (3,211,834 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `b51c185fb399fc94cef3be52a6a880d112a22e12`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest. Archives: `stdo-purpose-context-v3.3.0-rc.14.zip`
  `048bd77d…d5c8` (361,325 bytes) and `stdo-skills-v3.3.0-rc.14.zip`
  `991c7939…8dc1` (55,823 bytes), each built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `4a0e3ccb…e6be`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `ed8e0f27…67ad`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `3c53754e…d815`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `84b788c0…f79a`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `524c83e5…f806`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in `D/rc7-cut-only.git` and `D/r10-repo.git`
  only: the line's selector `specification_methodology/v3.3.0`

## Groups

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,724 references with 0 unresolved. The largest
  read-first frame is 19,766 bytes and the largest adopt-alone frame 43,918
  (82 bytes under its limit). A fresh Product's check is a predicate with 0
  breaches. The manager tests pass (48, 7 and 8), and so does the whole
  suite on the freeze (532 tests). `D/scripts/s3-suite.sh` exits 1 because
  its last `grep` finds no failure line; the suite itself exits 0.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.13. Sizes: the whole payload is 322,757 words in 80 files,
  the standards 291,418 words in 67 files, the frames 8,903 words in 15
  files, as the release note's Size table states. The bootstrap fixture's
  adopted Product is judged with 27 breaches and 12 notes, the same lines by
  path, line and kind as rc.13. The tools' tests: 46 pass (27, 4, 5, 3, 3,
  4).
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13, at line numbers moved by the grown Reference check.
  The installed manager's reference check of the payload is 0 breaches and
  0 notes, and lists as not checked 3 external URLs in `HOST_BINDING.md`.
  The installed release equals the freeze's payload except for the store's
  `manifest.json`.
- `dispositions`: derived with nothing accepted. `rekey_proposals.py` read
  again the 12 claims whose fingerprint differs from rc.13's freeze and the
  manager. 11 judgments differ from rc.13's, in statements and loci only:
  the two plugin manifests, the release note's title, the seven
  predecessor-cohort claims and the manager. No disposition differs from
  rc.13's. The group's first run is set aside in
  `aside/dispositions-before-manager-source/` (`OPEN_FOR_OWNER.md`, Found).
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Against rc.13's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B. On rc.13's commit B and on this one, the
  catalog answers with exit 0 and 70,071 bytes, both without a budget and
  at the stated 131,072 bytes, as at rc.13.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.13's once the cut's identities are
  written alike.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 26 breaches and 12 notes, the same
  lines as rc.13; after the 28 recorded hand edits, the adoption record and
  `record-names`, it is a predicate with 0 breaches and 0 notes.
- `moved-rc10` (install check 4): 1 breach and 1 note, the same as rc.13;
  after 2 hand edits and `record-names`, a predicate with 0 breaches.
- `probes` (install check 5, the defects reviewed on rc.11): 71 commands.
  24 of the 26 outputs of `named-rc14/` equal rc.13's `named-rc13/` line for
  line once the manifest digest, the output path and the release label are
  written alike. `a2.txt` and `field.txt` differ where a citation of a moved
  `PRODUCT.md` names an anchor no page holds: the message now says to
  correct it by hand and names no `stdo retarget`. `field.txt` also writes
  its definition-field remedy as a JSON string (F8).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of the Product the agent route left
  (`D/home/r1/product`):
  - `d1`: exits 0 1 0 0 0. The check reports the dead links to
    `delivery-instructions.json` (line 3) and `notes.txt` (line 5) as dead
    citations, each message saying "where the file moved"; after the two
    files are created it passes, and `--cited` lists one link to each.
    `d1-cited-fragment.txt`: `--cited` refuses a fragment after `notes.txt`
    (exit 2).
  - `d2`: exits 0 0 1 0 0. After `report.html` moves, the check reports
    `report.html?team=sales#summary` and names `stdo retarget`; that
    command, read from the message, writes
    `See [the report](reports/report.html?team=sales#summary).` and the
    check passes.
  - `d2`, `base` and `d1-cited-fragment` equal rc.13's; `d1` differs only in
    the word "file" where rc.13 said "page".
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.14-work/scope/probes.sh` through the installed manager and store 1,
  on copies of `D/home/r1/product`: 27 probes. F1 to F4 are reported or
  repaired as `SCOPE.md`, section 5 states. Each output equals the
  rehearsal of `144197ec4` once paths are written alike.
- `compare`: against rc.13, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the qualification record,
  written after `PREPUBLICATION.md`, each once.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.14-work/` or in the cut's tag tree; the stand-in selector only in
  `D/rc7-cut-only.git` and `D/r10-repo.git`; no cut or selector tag in the
  work repository; nothing under `rc.7`, `rc.10`, `rc.11`, `rc.12`, `rc.13`
  or `rc.13-work` changed since this work began, by inode change time
  (`earlier-candidates-unchanged`, 0).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: the four blocking findings F1 to F4 and the other 23 scope probes
(`scope-probes/`); the reviewer's reproductions of rc.12 (`reproductions/`);
install checks 1 to 5; every check rc.13 ran, with equal results except
the differences named above; and, after the records were first committed,
one probe of a page the definition declares moved by hand
(`aside/declared-page-by-hand/`, `OPEN_FOR_OWNER.md`).

Shown only by the manager's tests on the source (`test_reference_scope`,
classes `ScopeTable`, `ScopeProperties`, `ScopeFindings`): the 123 asserted
cells of the scope table on real fixture files; invariant (a) over 20
forms, and that a destination no reading classifies is an error; the
read-back refusal firing on a rewrite that changes more than its path; the
plain form's member-name read-back; and the case where a stale names record
and two pages holding an anchor would have split the message from
`retarget` (`test_f3_the_message_and_retarget_decide_by_the_same_pages`).

## Rehearsals before this cut

Each built the source head into `rc.14-work/reh<N>/` and ran the install
checks as the cut's scripts do (logs in `rehearsals/`).

- `reh1`, from `b669ce315`, labelled rc.13: the route, the moved rc.7 and
  rc.10 Products, install check 5, the reproductions and the scope probes.
  The scope probes found the two messages repaired in `7e447601a` and
  `5528ec9ba`. The rc.7 Product measured 26 breaches and 12 notes and
  reached 0 after 28 edits; the rc.10 Product 1 and 1, then 0.
- `reh2`, from `7e447601a`, labelled rc.13: the route and the scope probes.
- `reh3`, from `5528ec9ba`: built nothing; its scripts named the rc.13
  wheel against a head versioned 3.3.0-rc.14.
- `reh4`, from `5528ec9ba`, labelled rc.14 with rc.13's companion archives
  under rc.14's names: the route, the scope probes and the reproductions.
- `reh5`, from `144197ec4`, labelled rc.14: every install check, the
  reproductions and the scope probes. The route, the moved Products and the
  reproductions equal rehearsal 1's. Install check 5 differs from it only in
  the by-hand messages of `144197ec4` (`a2.txt`, `field.txt`), and the scope
  probes in those (`p03`, `p09`, `p19`) and in the messages from `/` that
  `7e447601a` repaired (`p02`, `p21b`).

The freeze differs from `144197ec4` only in this directory's five work
tools.

## What the stricter check found

In the payload, nothing: it checks at 0 breaches and 0 notes, and lists 3
external URLs as not checked. Outside the payload, the whole v3 Product's
measure is 9 breaches and 8 notes, the same lines and messages as before
this pass: rc.13's four links into the untracked
`.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/` among
them, left for the owner (`OPEN_FOR_OWNER.md`).
