# STDO 3.3.0-rc.5 private build record

Ticket T-008, package 1N-e: the rebuild of the candidate after one repair.
In 3.3.0-rc.4, `stdo bootstrap` wrote item 4 of 3.1.0 into a Product's
`AGENTS.md` and `CLAUDE.md`, while the cut's setup templates carried the new
item 4. The manager's `BOOTSTRAP_TEXT` now ends item 4 as the templates do,
and the release note says what `stdo bootstrap` writes. A local candidate,
built and installed privately by the procedure of 3.3.0-rc.4
(`../STDO_3_3_RC4_2026-11-29/`), with the manager tests and the bootstrap
demonstration added. Nothing is pushed, published or qualified here. Paths
below are relative to this directory unless absolute. The durable outputs
are under `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.5/`
(`D` below).

## Repair

- `specification_methodology/v2/src/stdo_toolchain/constants.py`: item 4 of
  `BOOTSTRAP_TEXT` ends "; when your packet names the frame to adopt on an
  exact basis its assigning authority verified, adopt that frame instead of
  the entrypoint." (commit `6d71b5147`).
- The manager has no path that reads a template from an installed release;
  `install_bootstrap` writes the constant. The constant and the templates
  stay two copies, and `test_agent_templates_match_the_manager_bootstrap_exactly`
  in `v2/tests/test_toolchain.py` now requires the marked block to equal each
  of `v3/build_tenants/common/standards/templates/AGENTS_TEMPLATE.md` and
  `CLAUDE_TEMPLATE.md` byte for byte. It read the 2.x templates under
  `v2/specification/standards/templates/` before. Run against the rc.4
  constant, it fails (`manager-tests/template-test-against-rc4-constant`).
- The 2.x templates under `v2/specification/standards/templates/` are left
  with the earlier item 4. The cut does not ship them: the freeze inventory
  holds only `v3/build_tenants/common` members, and the wheel holds only the
  `stdo_toolchain` package and its dist-info (`manager/wheel-content-check`).
  `stdo bootstrap` does not read them. They belong to the 2.x line, whose
  other templates already differ from the common ones; no test binds them
  now.
- `v2/tests/test_repository_dogfood.py` now expects `bootstrap --dry-run` on
  the manager source project to report `updated` for `v2/AGENTS.md` and
  `v2/CLAUDE.md`, which carry the earlier block and are not edited here.
- Release note: the item 4 bullet says that `stdo bootstrap` writes the
  templates' block into a Product's `AGENTS.md` and `CLAUDE.md`; a section
  "Changes to the manager" says that in a Product whose two files carry the
  block of 3.1.0, `stdo bootstrap --dry-run` now reports that it would update
  both files, and that `stdo bootstrap` replaces only the text between the
  markers; Distribution names that one exception to "the manager behaves as
  in 3.1.0"; "Since 3.3.0-rc.4" replaces "Since 3.3.0-rc.3"
  (commit `bd40c1c10`). `releases/3.3.0-rc.5/MIGRATION.md` says the same for
  existing Products.

## Cut

- source commit `bb49960bfd66bd46a27012e12cd1ba826af8c1a6` on
  `release-prep/stdo-3.3`, frozen from
  `specification_methodology/v3/build_tenants/common`, tree
  `69d7e80366dd70dbec4513d40d208984a401c257`, 97 members
- native commit `5700064b02299e323649c66f4787ca1d4e705024`, tree
  `53dce33a00122251e8eafcebaa9f280c67158119`, parent
  `b2e21ad0a2bab04e59afd5246b990da992417047` (native 3.1.0-rc.3)
- annotated tag `specification_methodology/v3.3.0-rc.5`, object
  `3357e0f20d675f37336ec8e7273204ce86bbf564`, only in `D/repo.git` and
  `D/cut-only.git`
- freeze inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `d85b3dca84c833403a8eab56509fa9bacd9111957bd45409f0fa1651bea53acb`
- source record `native/SOURCE.json`, SHA-256
  `75b7380b6be14ecbab60b416dd5472c338457ff4931188180a9ee26c028c5247`;
  cut record `native/NATIVE.json`, SHA-256
  `83c15bb419e13d02dfc3eab2c09d6695be8624a15137bbc727d5ab1bed202c81`
- installed native manifest SHA-256
  `1b58251d2fee8e23de2472b4778d0716d2f238d4768e1ddc38c7582458b8e0d5`

## Assets

In `D/assets/`, each copied there by a recorded command in `manager/`;
`ASSETS.json` (SHA-256
`f614ff602e51c7598a503209438e6d43a28b06f766bf33530c9cbd93e20e331d`) lists
them with path, size and digest.

| Asset | Bytes | SHA-256 |
|---|---|---|
| `stdo-v3.3.0-rc.5-manifest.json` | 15,915 | `1b58251d2fee8e23de2472b4778d0716d2f238d4768e1ddc38c7582458b8e0d5` |
| `stdo_toolchain-3.3.0rc5-py3-none-any.whl` | 61,616 | `07ea41fe8037cfac1a7be7afc24cc44064213a1d1b54c2fd1f69461768292c6d` |
| `stdo-manager-constraints-v3.3.0-rc.5-python313.txt` | 354 | `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255` |
| `stdo-manager-runtime-v3.3.0-rc.5-macos-arm64-cp313.zip` | 3,000,326 | `6bbcac0c646e25d7be30acbec5a7fc75875b588743874f3cd1e8e5ac3ce6fa62` |

The fifth asset of the profile, `cohort-release-v3.3.0-rc.5.json`, is written
only by the final mode of `releases/3.3.0-rc.5/tools/cohort_record.py`, which
needs the Product owner's publication decision. It does not exist.
`COHORT_DRAFT.json` (SHA-256
`44b8f8f64f3c187773ad893e8787717453a4ce59f158277a0e56125a089e69cb`) is the
draft. `EXPECTED_ASSETS.json` (SHA-256
`6ae3ba612d008cc4842f1ecaf3a4f9e569b3c14a926b0520bd14ec4b35b92630`) lists
the four assets and names the fifth.

No Product archive was built. `COMPANIONS.json` (SHA-256
`a436f6fd00a090ba1c8da5a4ba36d823f6f820679c6666ceb7b398dd3c570bb9`) carries
the 3.3.0-rc.2 packaging refusals of Purpose Context and STDO Skills by path
and digest, via the rc.4 record, without rerunning them. Both sources are
unchanged since the rc.4 freeze; the Purpose Context source holds release
targets up to 3.3.0-rc.3 and none for this cut.

## Release records

- `PREDECESSOR_DISPOSITIONS.json` (SHA-256
  `44505a4f4bc3b2a6fef60cb41ba95a683cf0a8a0ba5a9d3fb5371d532a7e1f68`): 88
  claims against `b2e21ad0a`, derived by `derive_dispositions.py` (rc.4's,
  with its first docstring line naming rc.5) with the build's judgments in
  `dispositions/JUDGMENTS.json`: 60 superseded, 8 conserved, 20
  intentionally removed. The derived claim list is identical to rc.4's in
  ids and titles. One disposition changes kind: D75, the manager, is
  superseded where rc.4 proposed conserved, because item 4 of the block
  `stdo bootstrap` writes changed; its comparison states the change, the
  tests and the `updated` dry run in an existing Product.
  `dispositions/MANAGER_SOURCE.json` gives the source difference against the
  3.1.0-rc.3 carrier `be3d42211` mechanically from `git diff`: five files,
  the two version lines, item 4 and the two test changes. Beside D75, the
  judgments of D08 (Getting Started, New Project), D36 and D37 (the two
  templates) name the manager's block, D17 adds the manager to the note's
  changes, D18 states the manager exception in Distribution, and 13 others
  move the successor version from rc.4 to rc.5. Each disposition is proposed
  by the build and awaits Product-owner acceptance.
- `PREPUBLICATION.md` (SHA-256
  `cfb914abe5a73037abeb3b46b0e2ec489325f864ecf93535a4cdfb7df0dedd73`) and
  `PREPUBLICATION_QUALIFICATION.json` (SHA-256
  `a294cb6061f9c07eb40ce9276c2d3f023924d8a086e613c59ce3be1840e0a8b4`),
  written by `write_qualification.py`: status
  `identity-and-operation-checks-passed-not-qualified`, the disposition
  record by path and digest in `dispositions_record`, an empty
  `qualified_files` list, the 93 commands of ten groups by reference (90
  passed, 3 refused as intended), and the list of what is not qualified.
  The writer adds the groups `manager-tests` and `bootstrap`, admits the
  reverse control against the rc.4 constant as an intended refusal, and
  drops rc.4's earlier-attempt admission: no command failed unintentionally
  here.
- `REF_PLAN.json` (SHA-256
  `4fb0f991ebcfd887af050ed84c0f5fbb7c4a875574604987ea4f7328f6866b39`):
  rc.4's draft with the rc.5 identities. The carrier figures are counted at
  the freeze against the last fetched `origin/main` (`42ccfa230`, fetch of
  28 November), with no fetch: shared base `225284646`, 70 commits on the
  branch that main lacks, 8 on main that the branch lacks.
- `final-mode/`: the final mode refusing the real records, and a scratch dry
  run with dummy inputs, the eleven runs of rc.4; `final-mode/DRY_RUN.json`
  (SHA-256
  `3965502357ab29ee16bd0b5792e6ddfb924a9cf101ec1f494751bc02e3713349`) names
  each dummy input by digest. The other disposition record that one refusal
  names is the rc.4 record.
- `OPEN_FOR_OWNER.md`: what a cut still needs that is not a defect of the
  candidate, carried from rc.4.
- Cold cases: none was run on rc.5. The rc.4 record
  `../STDO_3_3_RC4_2026-11-29/cases-1n/` (README SHA-256
  `5e86d39d7d0da28c5fd113c850fab12f8074ab4a86987c468bdd2c4907a9d01f`, W4
  packet SHA-256
  `3377597a1619e7eb57164df7e21764e5823cd76cf416fc8e09bf8a0d0d0d2dfa`) is
  carried by reference only. Its fixture copied the template bytes over the
  rc.4 manager's output; on rc.5 the manager writes those bytes itself.

## Commands and outputs

Each directory has `COMMANDS.json` (argv, working directory, exit status,
environment keys) and one `.stdout` and `.stderr` per command name. `run.py`
is rc.4's, byte for byte; it exits 0 whatever the command returns, so read
each `exit`.

- `method/`: freeze, package check, frame tests, frame check, link check,
  cohort-tool tests
- `manager-tests/`: a test environment from the predecessor runtime's
  third-party wheels (`D/manager-tests/venv`, `D/env/tests.json`); then
  `test_toolchain` (41 tests), `test_repository_dogfood` (4) and
  `test_v3_package` (8) on the frozen manager source, all passing; and the
  template test against the rc.4 manager source exported from `3a5244092`,
  failing as intended on item 4
- `manager-suite/`: the whole manager suite, kept out of the qualification
  record: 212 tests, 2 failures,
  `test_axiomatic_calculus` `test_calculus_basis_is_exact_jcs_acyclic_and_cross_carrier`
  and `test_traversal_occurrence_profile`
  `test_basis_requires_exact_jcs_uris_digests_and_manifest_membership`. Both
  need release v2.4.3-rc.3 installed in the default store under `HOME`
  (`~/Library/Application Support/STDO`), which the replaced environment
  does not have and this build may not write; `two-failures-at-rc4-head`
  shows both fail the same way on the v2 tree of `3a5244092`.
- `native-commands/`: isolated clone, cut, cut-only repository, frame and
  link checks on the exported cut, copy of the cut records into `native/`
- `manager/`: offline build of the manager wheel, the runtime bundle, a
  comparison of the wheel's package files with the committed source, and the
  copies of the four assets into `D/assets/`
- `install-1/`, `install-2/`: offline manager install from the runtime asset,
  then `manifest`, `install` and `verify` against `D/cut-only.git` into
  `D/store1` and `D/store2`, each in a replaced environment (`env -i`);
  store 2 pins the manifest from the manifest asset; `install-1/` adds the
  link check, frame check and frame tests on the installed tree.
  `INSTALLS.json` (SHA-256
  `f19f69b324b41672fdd01c784c558a8cee9cf89ba3bcea345f8e372a4572543a`)
  summarises both and names the wrapper `D/bin/stdo-private`.
- `cases/`: the New Project template copy and the compact basis check with
  the installed manager
- `bootstrap/`: the defect check on the installed candidate, through
  `D/bin/stdo-private`. `new-*`: a new project in `D/cases/bootstrap-new`,
  set up as Getting Started, New Project, says: the template copy, the
  definition filled from `D/cases/bootstrap-fill/`, no `AGENTS.md` or
  `CLAUDE.md`, then `sync`, `status --verify`, `bootstrap --dry-run` and
  `bootstrap`; both report `created` for the two files, and
  `D/cases/compare_bootstrap.py` finds each written file equal to the
  installed template byte for byte, item 4 included. `existing-*`: the same
  project in `D/cases/bootstrap-existing`, whose two files hold an owner
  paragraph and the block read from the 3.1.0-rc.3 manager wheel by
  `D/cases/write_old_block.py`; the dry run reports `updated` for both and
  leaves their digests unchanged, and `bootstrap` leaves the owner paragraph
  and makes the block equal the template's.
- `dispositions/`: derivation of the disposition record and one refusal
- `cohort/`: the draft cohort record
- `measures/`: word counts, and words and bytes per frame

The records `ASSETS.json`, `EXPECTED_ASSETS.json`, `INSTALLS.json`,
`COMPANIONS.json`, `REF_PLAN.json` and `dispositions/MANAGER_SOURCE.json`
were written by `write_records.py`, the judgments by `make_judgments.py`,
and the dry run by `dry_run.py`, `make_dummies.py` and `write_dry_run.py`,
all in
`/private/tmp/claude-501/-Users-jim-src-apps-specification-methodology/55bdcb69-3033-47d7-9a40-e660286de0f4/scratchpad/1n-e/`,
as rc.4's helpers lay in its scratch.

## Words

Markdown words, `find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`,
on the exported native trees:

| Tree | 3.1.0-rc.3, `b2e21ad0a` | 3.3.0-rc.5, `5700064b0` |
|---|---|---|
| whole payload | 456,324 words, 77 files | 297,373 words, 79 files |
| `standards/` | 438,528 words, 65 files | 277,650 words, 67 files |
| `standards/frames/` | 173,168 words, 13 files | 8,995 words, 15 files |

Since rc.4 only the whole-payload count changed, by the release note's new
text; the standards and frame counts and the words and bytes per frame equal
rc.4's output byte for byte.

## Seen and left

- The manager writes one fixed block whatever the Product's basis. A Product
  on a 2.x or 3.1.0 basis that runs this manager's `stdo bootstrap` receives
  the 3.3 item 4. Reading the block from the basis's installed templates
  would remove the second copy, but output would then depend on the basis,
  it would fail on a basis without templates, and it is a change of manager
  behaviour; it is an owner option, not made here.
- `v2/AGENTS.md`, `v2/CLAUDE.md`, `v3/AGENTS.md`, `v3/CLAUDE.md`, the
  `claude` and `codex/successor` tenant templates and the 2.x templates
  carry the earlier item 4. A `stdo bootstrap` run over the manager source
  project would rewrite `v2/AGENTS.md` and `v2/CLAUDE.md`.
- The whole manager suite has the two environment-dependent failures named
  above, at this head and at `3a5244092`.
- The `repo.git` clones of rc.2, rc.3 and rc.4, like `D/repo.git`, share
  git object files with the worktree's object store by hard link. This
  build's git commands therefore changed the status time of 5,575 shared
  object files under `rc.2/`, `rc.3/` and `rc.4/repo.git/objects/`, and git
  refreshed the modification time of 35 of them. No file outside
  `repo.git/objects/` changed, and no content changed: every file of `rc.2/`
  and `rc.3/` equals the rc.4 build's snapshot of 30 November 00:23, and
  each touched file of rc.4 verifies against its object name, its SHA-1
  trailer or, for `objects/info/packs`, the packs present
  (`check_untouched.py` in the scratch directory above).

## Standing

These records are identity and operation evidence. They are not a
qualification, an acceptance or a release decision.
