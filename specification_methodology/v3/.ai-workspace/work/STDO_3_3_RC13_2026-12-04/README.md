# STDO 3.3.0-rc.13: the private cut

Ticket T-009 cut 3.3.0-rc.13 privately, once, from the freeze
`031056a4fa4caa51d58ff4f791eed0765f67877c` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.13/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.12's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.13-work/cut/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record.

This cut repairs the two defects the review of rc.12 reproduced:

- **An explicit dead link passed.** The check read a link as a citation only
  when it named a Markdown page. Every explicit local link or image
  destination now must exist, whatever it names: a page, a file of any other
  kind, a folder, a name without a suffix. The forms are an inline link or
  image, a reference definition, an HTML element's `href` and an HTML
  image's `src`. The fragment of a file that is no Markdown or HTML page is
  not checked; the query names no part of the path, so
  `report.html?team=sales#summary` resolves to `report.html`. `--cited`
  lists the citers of such a file or folder and refuses a fragment after one
  (exit 2). `stdo retarget` moves such links. External URLs and `mailto:`
  stay out of scope.
- **`retarget` dropped `?team=sales`.** A rewrite now changes only the path,
  and the fragment only where it names the heading being moved. A query, a
  title, angle brackets, escapes and percent-encoding stay as written, in
  inline links, reference definitions and the definition's locating fields.
  Before writing, `retarget` reads each rewritten destination back and
  refuses, writing nothing, if anything but the path (and that fragment)
  changed.

Commits on `release-prep/stdo-3.3`:

- `a3a51bd3e`: the tests, written first. On `dd58476ef` the 10 new tests
  fail for the reasons the defects give (`tests/new-tests-on-dd58476ef.log`,
  12 failures, the reviewer's two reproductions among them).
- `0534423c2`: the repair. `src/stdo_toolchain/reference_binding.py`
  (which targets are whole files, existence, `--cited`, the query),
  `retarget.py` (path-only rewrite, its read-back check, files and folders),
  `commonmark.py` (`decoded`, which reads a destination's escapes and
  entities as CommonMark does, for the read-back); the rule
  text in PRODUCT_DEFINITION, Reference check (How a citation resolves,
  `--cited`, `retarget`) and the release note's Changes to the manager. The
  DeclaredIds test fixture now writes the `RECORD.json` its design page
  links. The new tests pass (`tests/new-tests-on-0534423c2.log`).
- `c14ba14b0`: an HTML image's `src` joins the class. Two new form rows
  failed on `0534423c2` (`tests/img-tests-on-0534423c2.log`) and pass here
  (`tests/new-tests-on-c14ba14b0.log`). The whole suite passes on this
  commit: 502 tests (`tests/suite-on-c14ba14b0.log`).
- `ba473b8f4`: the version 3.3.0-rc.13 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `e98e79b5b`: `releases/3.3.0-rc.13/`, rc.12's tools with the version set;
  the 46 tool tests pass.
- `031056a4f`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`).
- `fc44c2cf7`: commit B.

PRODUCT_DEFINITION, Reference check grows by 636 bytes, to 27,563 by
`measure/section_bytes.py` (26,927 by the same count at rc.12's freeze, which
rc.12's record states as 26,926). SPEC_METHOD is unchanged, so every frame
keeps its size: the ticket-build adopt-alone set stays 43,918 bytes, 82 under
its limit.

## What exists

- native commit `4edbf6194f99ce343f304f92d9be5ec62ef4dc94`, tree
  `7498c9b38247a2dc454b88c8dafe4bd89940c9ce`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.13`, object
  `46b643364319b4c46d12878ef5b7fb8c5f8911a4`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `7c6bb3b769f4ef593f3c2d180189bd603eead5f1c1a83dc8c24297cafbe981ac`;
  `D/store1` and `D/store2` verify valid against it
- manager `stdo 3.3.0rc13`: wheel
  `3750d5d9de8c883abc56e23edce3f7cff63b663506143557bf2481c40c18d998`
  (165,198 bytes, 16 package files equal to the source), runtime
  `139e543837400d50472a96d90f0f534d673fac2f48c35e2b307f1411facbd4ac`
  (3,205,266 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`
- commit B `fc44c2cf7cb16b981dde254121fe6117bea980d1`. It holds both indexes
  rebuilt on this cut and the companions' pages on its version and manifest.
  STDO Skills' pin of the public manifest moves from `e11631e0…03aa` to
  `9829f7cb…6cb8`. Archives: `stdo-purpose-context-v3.3.0-rc.13.zip`
  `90167fa1…739a` (361,332 bytes) and `stdo-skills-v3.3.0-rc.13.zip`
  `568b3434…66ac` (55,820 bytes), each built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `1c6870ca…bfdc`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `045e2334…9a06`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `e66eb51e…5a26`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `9c12fa87…5266`: 3 Products, 0 companions pending, 6
  assets bound, 365 dispositions, on the native-only stand-in plan;
  `EXPECTED_ASSETS.json` `b0f82416…e0cf`: 7 assets, the cohort record pending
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
  freeze (502 tests).
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.12. Sizes: the whole payload is 322,000 words in 80 files,
  the standards 291,014 words in 67 files, the frames 8,903 words in 15
  files, as the release note's Size table states. The bootstrap fixture's
  adopted Product is judged with 27 breaches and 12 notes, the same lines by
  path, line and kind as rc.12.
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals. The installed reader reads all 67
  standards members; under `/usr/bin/python3` it lists the same 30 headings
  as under CPython 3.13. The installed manager's reference check of the
  payload is 0 breaches and 0 notes. The installed release equals the
  freeze's payload except for the store's `manifest.json`.
- `dispositions`: derived with nothing accepted. `rekey_proposals.py` read
  again the 12 claims whose fingerprint differs from rc.12's freeze (the two
  plugin manifests, the release note's title and Corrected method,
  PRODUCT_DEFINITION's Bounded-context semantic resolution, the seven
  predecessor-cohort claims) and the manager. 11 judgments differ from
  rc.12's, in statements and loci only: the version, the selection, the
  archive names, and the manager's sentences on the links the check reads,
  `--cited` and `retarget`. No disposition differs from rc.12's.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut; against rc.12's build, `stdo-sdlc-workflow` has
  38 of 41 rules equal and 3 changed only in their source references (W01,
  W30, W34), and `stdo-python-pure-refactor` 111 of 113 equal and 2 changed
  only in their source references (C11, C19). Purpose Context's tests pass
  on the freeze and on commit B. The catalog answers within its default
  budget on rc.12's commit B and on this one.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.12's once the cut's identities are
  written alike.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 26 breaches and 12 notes, the same
  lines as rc.12; after the 28 recorded hand edits, the adoption record and
  `record-names`, it is a predicate with 0 breaches and 0 notes.
- `moved-rc10` (install check 4): 1 breach and 1 note, the same as rc.12;
  after 2 hand edits and `record-names`, a predicate with 0 breaches.
- `probes` (install check 5, the defects reviewed on rc.11): 71 commands.
  Each of the 26 outputs of `named-rc13/` equals rc.12's `named-rc12/` line
  for line once the manifest digest, the output path and the release label
  are written alike (`PROBE_SOURCE.json`, written by
  `D/scripts/probe_source.py`).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of the Product the agent route left
  (`D/home/r1/product`):
  - `d1`: exits 0 1 0 0 0. The check reports the dead links to
    `delivery-instructions.json` (line 3) and `notes.txt` (line 5) as dead
    citations; after the two files are created it passes, and `--cited`
    lists one link to each.
  - `d2`: exits 0 0 1 0 0. After `report.html` moves, the check reports
    `report.html?team=sales#summary` and names `stdo retarget`; that command,
    read from the message, writes
    `See [the report](reports/report.html?team=sales#summary).` and the
    check passes.
- `compare`: against rc.12, 94 members are equal and 4 differ: both plugin
  manifests, the release note and PRODUCT_DEFINITION.
- `cohort`, `qualification`: the cohort draft and the qualification record,
  written after `PREPUBLICATION.md`, each once.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`, in
  `rc.13-work/` or in the cut's
  tag tree; the stand-in selector only in `D/rc7-cut-only.git` and
  `D/r10-repo.git`; no cut or selector tag in the work repository. Added
  after the records commit: nothing under `rc.7`, `rc.10`, `rc.11`, `rc.12`
  or `rc.12-work` changed since this work began, by inode change time
  (`earlier-candidates-unchanged`, 0).

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private`: dead links to a
`.json` and a `.txt` file reported and then passing, `--cited` of each file,
and `--cited` refusing a fragment after one (`reproductions/d1-*`); a query
and a fragment kept through a page move by the command the message names
(`reproductions/d2.txt`); and every check rc.12 ran, with equal results.

Shown only by the manager's tests on the source (`test_reference_binding`,
classes `DeadLinksToAnyFile`, `RetargetChangesOnlyThePath`,
`RetargetMovesLinksToAnyFile`): each link form to each kind of target (a
folder, a name without a suffix, an HTML image's `src`); a title, angle
brackets, escapes, entities and percent-encoding kept by a rewrite, in
inline links, reference definitions, an `href` and the definition's locating
field; a moved image and folder. No test makes `retarget`'s read-back
refusal fire ("would change more than its path"): every passing rewrite test
shows it lets a correct splice through, and that it stops a wrong one is
reasoned, not tested.
- `aside/cases-rc12-copy-paths`: the first `cases` run, set aside unchanged.
  `D/cases/make_copy.py`, copied from rc.12, named rc.12's case and wrapper
  paths, and the template setup refused to overwrite rc.12's
  `stdo_default.json` (exit 1); nothing under rc.12 was written. The rerun
  used the paths moved to rc.13. rc.12 met the same slip with rc.11's paths.

## Rehearsal before this cut

`rc.13-work/reh1/`, built from `c14ba14b0` with the label rc.12, ran the
install checks as rc.12's records describe (logs in `rehearsal-1/`). It
found nothing to repair. The route and recipe equal rc.12's rehearsal once
labels are written alike; the rc.7 Product measured 26 breaches and 12 notes
and reached 0 after 28 edits; the rc.10 Product 1 and 1, then 0; the 26
probe outputs equal rc.12's `named-rc12/`; and the two reproductions gave
the results above. The freeze differs from `c14ba14b0` only in the
version's five files, the release tools and this directory's work tools.

## What the stricter check found

In the manager's tests, one: the DeclaredIds fixture's design page linked a
`src/indexes/corpus-3.1.0-rc.2-index-v2/RECORD.json` the fixture never
wrote. The fixture now writes it (`0534423c2`).

In the payload, nothing: it checks at 0 breaches and 0 notes. Its 8 links to
files that are no Markdown or HTML page all exist (1 without a suffix, 2
`.json`, 5 `.py`); it holds no image element. Outside the payload, the whole
v3 Product's measure goes from 5 breaches to 9 with the same 8 notes. The 4
new breaches are links into the work directory
`.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/`, which git
does not track: the four files exist untracked in the main checkout, so the
links resolve there and are dead in this worktree and in any clone. They are
`build_tenants/common-design/installed-tooling.md` lines 15, 26 and 30, and
`development/TOOLS.md` line 54, and are left for the owner
(`OPEN_FOR_OWNER.md`).
