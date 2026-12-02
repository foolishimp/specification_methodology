# STDO 3.3.0-rc.10: the private cut

Ticket T-009 cut candidate 3.3.0-rc.10 privately from the branch
`release-prep/stdo-3.3`, by rc.9's native procedure, into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.10/` (`D`
below). Its tag exists only in `D/repo.git` and `D/cut-only.git`. Nothing
is pushed, tagged in a shared repository, published, assessed or qualified.
The step scripts are `D/scripts/`; each command is recorded here by
`run.py`, one `COMMANDS.json` per group. `OPEN_FOR_OWNER.md` lists what
only the owner decides. Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.10-work/`
(`rc.10-work` below); every environment's `TMPDIR` is under
`rc.10-work/t/`, so `D/t/`, which `D/scripts/s0-setup.sh` makes, stays empty.

## Source

From `7f8189c91`, the T-009 last repair (`64b1947c1..7f8189c91`, 42
commits: the owner's independent review of rc.8 and the cold run on rc.9),
then the index re-entry and the cut:

- `6a6f6f35e`: `stdo-sdlc-workflow` rule W41, grounded at SDLC_DEFAULTS,
  Verification and stopping, and SPEC_METHOD, Citing and checking.
- `9598a2435`: the 15 rules whose grounds the last repair changed, read
  against their present grounds, and W41 accepted in one pass; the lock
  regenerated; `index-reentry/ACCEPTANCE.json` states each rule's reading.
  W14 and W33 are true as stated and are not restated.
- `100bc156d`, `78227f233`, `13b8acd84`: the rule counts (41), the public
  manifest regenerated, STDO Skills' pin moved.
- `91550d4ac`: Getting Started's copy step copies `PRODUCT_TEMPLATE.md` to
  `specification/PRODUCT.md` with the definition and the frame basis, since
  the definition's bounded context cites that page's Product Terms heading;
  a manager test, red before and green after, checks that the guide's copy
  and basis steps alone leave no dead citation.
- `682d476b1`, `92ef69ab3`: T-009's `closeup/PROPOSALS.json` notes for the
  New Project claim and the release note claim, read again; none accepted.
- `0ce47f077`: the release note's plugin bullet and Size table.
- `e2b51597e`: the rc.10 cohort selection; `releases/3.3.0-rc.10/`, rc.9's
  tools with the version set to rc.10.
- `ee645ae6c`, `4fb157967`, `40a57ede5`: manager `3.3.0rc10`, plugin
  `3.3.0-rc.10`, the note titled `# STDO 3.3.0-rc.10`.
- `2aba88c3a`: the freeze (this directory's `run.py`, `rekey_proposals.py`
  and `install_catalog_entries.py`).
- `1e80403d6`: the records of the close, cut, manager, installs, cases,
  bootstrap, system Python, the moved Product, measures, repairs, tools and
  dispositions.
- `5986ca439`: commit B, Purpose Context's indexes and both companions'
  pages on this cut, and STDO Skills' pin of the regenerated public
  manifest. Later commits change nothing under `purpose_context/` or
  `stdo_skills/`.

The freeze descends from the fetched `origin/main` `42ccfa230` (merged at
`1c73cbb60`); local `main` is not merged.

## Identities

- frozen source `2aba88c3abda8b24c7b6db1412e8dbfef2b3216c`; native source
  tree `a5c562811d1287b6770f13e9c70717986841c4ac`, 98 members; freeze
  inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `0b9a83467bc80a8a41a710d1ed1a90de59dbc7585ad44d8aff1309c24e46700d`
- native commit `0c8a976f0d2eb42900314e29e6450b43bcc7b56e`, tree
  `0c2cd66845f8405c356d954fae30253ccbfd31fd`, parent `b2e21ad0a` (native
  3.1.0-rc.3); annotated tag `specification_methodology/v3.3.0-rc.10`,
  object `c8cd1c13b702f6802d701709d671f119763d1469`
- installed manifest SHA-256
  `67b8c4f9e26bb38bc7362409d8a2ec03a0a1127cf16cd18dff8dab99bbb69d3e`;
  `D/store1`, `D/store2` and the recipe homes 1 and 3 verify valid against
  it
- manager `stdo 3.3.0rc10`: wheel
  `032f69d37dd773bebbc601e683410491ff34c74f4830224dad2e6939c468f616`
  (106,801 bytes), runtime
  `40da4bc63635f6f660640ecae52ffa78fb1fd25d75116abafdcf43f4bcf7ea78`
  (3,045,568 bytes), constraints
  `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255`,
  byte-equal to 3.1.0's and rc.9's
- commit B `5986ca439c538ea997efb70206869b6e4a73e969`; archives
  `stdo-purpose-context-v3.3.0-rc.10.zip`
  `bf2cbafa39c00163f03f7d90d3b7cb6ebaf47295e3a9aead68c86ec487548d6b`
  (354,835 bytes) and `stdo-skills-v3.3.0-rc.10.zip`
  `99f08e9d6ee4f263e91db2989f70327a187efe4c5960f1af14fdaa8b9685a263`
  (55,820 bytes); Purpose Context source public manifest `8b98ba8f…be5e`,
  distribution manifest `cad6b4e4…291f`
- indexes, unassessed, `covered: false`: `stdo-sdlc-workflow` (41 rules,
  76 grounds, index
  `ed53e905a56fcf8552bfe29e76e0b1e980e5409b0dc48c5ff265a688a1c7af08`,
  corpus `a1f1e8a68acfff4847dd8285e4e7c7f59f5b4c0d5420f354522aedeafdfa0118`)
  and `stdo-python-pure-refactor` (113 rules, 256 grounds, index
  `ba5a03100d48cc6136337a9e86bac5f108f3f07a74eb35a60f7737f1cc9209e0`,
  corpus `dab6f24f3fc78690bb18ef1642271651b54dbf0ef87c580300ef0327c1141ffd`),
  each bound to `stdo://releases/v3.3.0-rc.10/` and the manifest above
- `PREDECESSOR_DISPOSITIONS.json`, SHA-256
  `8921c60d2894b7e673568a871d5544d61e85650f43e769d00d4fa7ab2bfde36a`, kind
  `stdo.successor-dispositions/2`: 356 claims (96 superseded, 244
  conserved, 16 intentionally removed) and 388 conserved by rule, each
  proposed by the build and awaiting the owner's acceptance
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`), SHA-256
  `c0f844896928b31f65685df26d931bbd09c668b6c41b89228e9e664539f615c7`:
  status `identity-and-operation-checks-passed-not-qualified`, 183 commands
  of 15 groups (170 passed, 6 refused as intended, 6 known differences, 1
  earlier attempt), an empty `qualified_files`; `PREPUBLICATION.md` states
  its scope
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision):
  `identity-and-operation-checks-passed-not-qualified`, SHA-256
  `bcc339ed7eb2ce55b3f88619d00073114706e0c795fce436421c1c1c33e13478`; the
  record `prepare` reads, which `prepare` refuses without a decision
- `COHORT_DRAFT.json` (`cohort_record.py draft`), SHA-256
  `2f7f482314985f645cc9fa605fdf43b55ef1b82c80c6d8df055be182f07b25f5`: 3
  Products, 0 companions pending, 6 assets bound, 356 dispositions, on the
  native-only stand-in plan
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`);
  `EXPECTED_ASSETS.json` (`expected_assets.py draft`: 7 assets, the cohort
  record pending)

## Groups

rc.9's groups ran again with its command names, except as stated.

- `method` (6): 134 frame tests; 27 cohort-tool tests; link check over 81
  files and 6,602 relative links (rc.9 80 and 6,558); the package check's 7
  advisory signals, Getting Started's at line 956.
- `close` (5): the source close checks on the freeze; `proof.py` resolves
  6,669 references (rc.9 6,626); largest read-first 19,926 bytes
  (member-build-assess), adopt-alone 43,455 (ticket-build).
- `manager-tests` (7): 47, 7 and 8 tests pass. `manager-suite`, outside the
  qualification record as at rc.9: 330 tests (rc.9 306), the same 2
  failures, which need v2.4.3-rc.3 in the default store.
- `native-commands` (16), `manager` (11), `install-1` (12), `install-2` (9):
  as rc.9; every `comments/codex` count is 0.
- `cases` (7): as rc.9; the copy now writes `specification/PRODUCT.md` from
  `PRODUCT_TEMPLATE.md`, and the mode and byte checks cover it. The basis
  reader answers in 783 bytes, `status --verify` in 1,484.
- `repairs` (15), `tools` (7): as rc.9.
- `bootstrap` (35): as rc.9; the judged adopt check counts 38 (rc.9 36),
  explained in `PREPUBLICATION.md`.
- `moved` (20), new: the Product moved from rc.7 (below).
- `measures` (11): rc.9's 10 and `activation-section-2-diff`, done-when 1.8
  item 2 measured again (36 hunks, +90, −48, as at rc.9).
- `dispositions` (10): rc.9's 9 and `copy-freeze-keys`, which copies the
  freeze's claim keys into the group before `keys-equal-freeze` compares
  them; the keys and conserved-by-rule set on the cut equal the freeze's,
  `conserved-equal-freeze` differing only in the proof record's root path
  as at rc.9.
- `recipe-python` (4) and `recipe-python-manager` (4): both in the check
  record now; the manager's offline install under the system Python
  refuses, as `PREPUBLICATION.md` now states (rc.9's scope record kept a
  stale "not tried" line).
- `read-basis-system-python` (4), outside the check record and run after
  both records bound their inputs: the plugin's `scripts/read_basis.py
  check` under `/usr/bin/python3` (3.9.6), with `HOME` and `TMPDIR` under
  `rc.10-work` (`rc.10-work/env-read-basis-system-python.json`), prints
  the same bytes as under CPython 3.13 (`cases/basis-check`) and refuses
  the wrong digest. The release note also says the reads of the paths
  `stdo resolve` prints run on the system Python; that was not run
  separately.
- `recipe` (26): below.
- `index` (23), `pc-freeze` (9), `pc-commit-b` (9): Purpose Context.
- `companions/runs` (17): the archives, built twice, byte-equal.
- `cohort` (1), `qualification` (4): as rc.9; the carrier fetched is commit
  B; the expected remote main is the last fetched `origin/main`,
  `42ccfa230`, not read fresh.
- `catalog` (6): the catalog at its default budget refuses on rc.9's commit
  B and on this one; at 131,072 bytes both pass, with 70,069- and
  70,071-byte responses.
- `compare` (4): against rc.9. Of the 97 common members 42 are equal and 55
  differ, the same 55 by manifest digest and by bytes of the exported
  trees; `plugins/spec/references/HEADING_MAP.md` is new.
  `manifest_members.py` prints "equal 43" because it counts the new member
  as equal. The group ran twice; the second run repeats the first.
- `final` (1): no `comments/codex` path in `D`.

## Purpose Context

`index/`: `build_indexes.py --check` on the installed cut (both indexes
current, none marked for review), then each index built twice in scratch
and once into the Product with its predecessor index; the builds are
byte-equal. `05a` checks that the purpose-named directories held rc.9's
build, bound to rc.9's cut and unchanged at HEAD; `05b` removes them before
the build. Against rc.9's build, `stdo-sdlc-workflow` adds W41 and no
rule's text changes in either index; 33 of 41 and 89 of 113 rules are
equal in every field, the others differing only in their source
references. `install_catalog_entries.py` merges the two entries into
`CATALOG.json`; the public manifest is regenerated before and after the
page edits (`D/scripts/p5-pages.py`: 3.3.0-rc.9 and its manifest digest
become 3.3.0-rc.10 and this cut's), and STDO Skills' pin moves from
`78528f79…77d2` (Job 1's index re-entry) to `8b98ba8f…be5e`. No assessment
or verdict is written; each page keeps its unassessed and `covered: false`
statements.

`pc-freeze/` on the freeze, `pc-commit-b/` on commit B: 30, 12, 14, 9 and
9 tests pass; `build_indexes.py --check` reports both indexes current, none
marked for review; the catalog passes at `--response-bytes 131072`.
`rc7-check`, rc.7's `rebuild_release_indexes.py --check`, exits 1 with
only `PUBLIC_MANIFEST.json` stale, as at rc.8 and rc.9: it is the gate of
the historical release-named entries and would rewrite only the manifest's
release field, so it is left as is.

## New Project recipe

`D/recipe/make_recipe.py` writes the installed guide's Prerequisites block
and New Project recipe as `D/recipe/r/recipe.sh`, with six named
substitutions (`D/recipe/r/SUBSTITUTIONS.json`): rc.9's five and
Prerequisites' `<version>`, replaced by the CPython the installed note's
Distribution names (3.13). The Prerequisites block runs first, then the
four New Project blocks as written; the harness adds a `check-references`
right after the copy and basis blocks. `D/recipe/fill.py` checks that the
copied `PRODUCT.md` equals the template. Each home runs with `env -i`:

- home 1, `/opt/homebrew/bin` first on `PATH`: passes; the check after the
  copy and basis blocks is a predicate with 0 breaches in 3 files; the last
  `check-references` is a predicate with the adoption recorded, 0 breaches
  in 8 files, exit 0; the agent files equal the templates.
- home 3, the system's tools and only `python3.13`: passes as home 1 does.
- the system-tools home, `PATH=/usr/bin:/bin`: stops at `recipe.sh` line
  14, the manager block's `${STDO_PYTHON:?...}`, exit 1, before any
  download or install; Prerequisites before it found no `python3.13`, left
  `STDO_PYTHON` empty and printed ": command not found" (line 10). Getting
  Started, Prerequisites, says beforehand that the system Python does not
  run the manager and how to get the CPython. This ran on `home/r2b`, made
  for the run and checked empty (`12b-*`, `22b-*`), and first on
  `home/r2`, which was not empty (`12-home-empty` exit 1): it held the
  cache `/usr/bin/python3` wrote when `recipe-python/` ran with that home,
  since `recipe-python/` ran before the recipe here (rc.9 ran it after).
  The stop and stderr are the same on both homes. Removing that cache
  (`12a-clear-home-2`) was refused by the session's permission check and
  did not run; `D/home/r2/Library` remains.

The recipe group first ran before the companion archives existed: its
`00-make-recipe` refused for want of them and every home step exited 127
on the missing `recipe.sh`, with the homes untouched. That group was moved
aside to `rc.10-work/runs/recipe-early-refused/` and the recipe rerun
after packaging.

## The Product moved from rc.7

`D/scripts/s8e-moved-product.sh`: `D/store-moved` first holds only rc.7,
installed by `D/bin/stdo-moved` from `D/rc7-cut-only.git`, a clone of
rc.7's cut-only repository made without hard links and with no remote
(rc.7's directory was only read; its tag tree holds no `comments/codex`
path), and verified against `dd07f9fc…a1d9`. `D/cases/moved-rc7` is a copy
of rc.7's New Project case, pinned to rc.7 (`$schema`
`stdo://releases/v3.3.0-rc.7/…`, adopted null); `status --verify` passes on
rc.7. Re-pinned to this cut with the template's `$schema` and synced, it is
measured (37 breaches, exit 0); after its adoption is recorded the check
refuses with 37 (exit 1), counted by kind and file in `PREPUBLICATION.md`.
`D/cases/heading_map_check.py` reads each section-number and
numbered-anchor breach against the shipped `HEADING_MAP.md` and rc.7's
numbered headings: 22 of 24 are rewritable by the map and 2 name no
member. `heading-map-lines` is the map check; the later rows add whether
the line also names a subsection and whether that subsection is a heading
of this cut. The first such row stopped on an error in the check itself
and was rerun; `heading-map-lines-subsections-exact-first` prefers an
exact heading, which places line 244's "Admission" (the earlier row left it
unplaced because "Admission and activation" also starts with that word).

## Not done

- Mechanical delivery proofs on the new indexes (rc.7's proofs (a) and
  (b)), and `test_successor_boundaries.py` against this cut's entries: its
  cases are tied to release-named targets.
- STDO Skills' host-binding install (`manage_skills`) and the payload
  promises check.
- A machine other than this Mac; a clean home is not a clean machine.
- The removal of `D/home/r2/Library` (refused, above).
- `ref_transaction.py prepare`, which reads `git ls-remote origin`; the
  cohort record's final mode; the assessor handoff, any assessment and any
  network command.

## Steps left to publication

rc.7's `README.md`, Steps left to publication, applies with `T` =
`releases/3.3.0-rc.10/tools`, `M` = `67b8c4f9…3d3e`, `N` = `0c8a976f…b56e`,
the tag object `c8cd1c13…1469`, and commit B `5986ca439` done. Step 2's
`qualification_record.py` ran without a decision (`QUALIFICATION_RECORD.json`);
with the owner's decision and a freshly read remote main it is run again
into a new file.
