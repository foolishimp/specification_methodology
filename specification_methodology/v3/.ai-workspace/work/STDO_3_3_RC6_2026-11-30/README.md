# STDO 3.3.0-rc.6 private build record

Ticket T-008, package 1O: the rebuild of the candidate after an independent
review of 3.3.0-rc.5 found two bootstrap defects and one records error. A
local candidate, built and installed privately by the procedure of
3.3.0-rc.5 (`../STDO_3_3_RC5_2026-11-30/`). Nothing is pushed, published or
qualified here. Paths below are relative to this directory unless absolute.
The durable outputs are under
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/`
(`D` below).

## Repairs

1. `stdo bootstrap` wrote one fixed block, the 3.3 block, whatever basis a
   Product pins (commit `9978a0a00`). It now takes the block from the
   Product's own verified basis. `install_bootstrap` in
   `v2/src/stdo_toolchain/product_definition.py` calls
   `_basis_bootstrap_section`, which verifies the installed release the
   definition pins against the definition's manifest digest and reads the
   marked block of its setup templates `templates/AGENTS_TEMPLATE.md` and
   `templates/CLAUDE_TEMPLATE.md` (`BOOTSTRAP_TEMPLATES` in `constants.py`),
   each checked against its manifest digest. Cases, as its docstring states:
   both templates carry the same block, which is written; no member carries
   a marker, and `FALLBACK_BOOTSTRAP_TEXT`, the 3.1.0-rc.3 block byte for
   byte, is written; anything else, and an absent or unverified basis, is
   refused. Only the text between the markers is replaced, as before, and
   the result names the block's source, basis and digest. What each release
   carries, read from every release tag of the repository:

   | Releases | Setup templates | Block written |
   |---|---|---|
   | v1.0.0 | none | fallback, the 3.1.0 block |
   | v1.0.1 to v2.4.3-rc.1 | workspace templates without markers | fallback, the 3.1.0 block |
   | v2.4.3-rc.2 to v2.5.0 (root tags) | marked block `86b0122f…` | that block |
   | specification_methodology/v2.5.0-rc.2 to rc.4 | marked block `eabff226…` (an earlier item 6) | that block |
   | specification_methodology/v2.5.0-rc.5 to v3.1.0, v3.1.0-rc.3 included | marked block `3dfc0dca…` | that block, the 3.1.0 block |
   | v3.3.0-rc.6 | marked block `3b2dc64c…`, with the qualified item 4 | that block |

   In every release that carries the block, the two templates are
   byte-equal and hold the block and a newline.
2. Item 4 of the setup templates, the README common parts, the skills
   `stdo-work` and `stdo-help` and Getting Started let an actor whose packet
   names its frame skip the declared entrypoint even where SPEC_METHOD §4
   Procedures requires it. Each now keeps the shortcut and adds the
   exception (commits `2f25ea8bb`, frames regenerated, and `69341346b`). No
   sentence of SPEC_METHOD or of another owning standard changed. The only
   owning sentence that requires the entrypoint is SPEC_METHOD §4
   Procedures, "When bootstrapping a project or repricing a requirement
   surface: ... load its declared bootstrap entrypoint (PRODUCT_DEFINITION
   §12)". PRODUCT_DEFINITION §2 row 10 restates it as a consumer row for
   bootstrapping a project, and §12 step 6 binds the agent bootstrap
   entrypoint and targets during project bootstrap and loads nothing. The
   README clause adds 132 bytes to the common parts (15,221 to 15,353);
   ticket-build now adopts alone in 42,976 of its 43,000 bytes.
3. The final mode of the cohort tool checked only that a ref object is 40
   characters long, where the rc.5 `OPEN_FOR_OWNER.md` said 40 hexadecimal
   characters. `releases/3.3.0-rc.6/tools/cohort_record.py` requires 40
   lowercase hexadecimal characters (`is_object_name`), and
   `test_plan_objects_must_be_40_lowercase_hexadecimal_characters` refuses
   40 "g", 40 "C", 39 and 41 characters. `PROVENANCE.json` records both
   files as changed beyond the version.

The release note (commits `f5c206ae3` and `99a0f1812`) says in "Changes to
the manager" what `stdo bootstrap` writes and for which Products: a Product
on this cut receives this cut's block; a Product on an earlier basis receives
that release's block, so a Product on 3.1.0 whose files hold the 3.1.0 block
is unchanged, and a Product on a 2.4 or 2.5 release whose templates carry an
earlier block, such as v2.5.0-rc.4, is updated to that block where its files
hold the 3.1.0 manager's block; a basis before 2.4.3-rc.2 receives the 3.1.0
block; an absent or unverified basis is refused. The note states the
exception in Distribution, quotes the qualified item 4, and has "Since
3.3.0-rc.5". `releases/3.3.0-rc.6/MIGRATION.md` says the same for existing
Products.

## First build superseded

A first rc.6 build (records at `6df3ba631`, native commit `a3c793f3d`, tag
object `2ff24a475`, manifest `309fd57c…a7831d`) was superseded before
handback. Its "Changes to the manager" said that a Product on an earlier basis
keeps that release's block, which does not hold for the 2.4 and 2.5 bases
above; `99a0f1812` corrects the note and `MIGRATION.md`. Its records are
replaced in this directory, and its private outputs are set aside, unchanged,
under `first-build/` in the scratch directory named below. The rebuild reran
every recorded command from the re-freeze; only `release/release-note.md`
differs among the 97 members.

## Cut

- source commit `063736e3e00d52e46b9f0a236ea2aa41f38845ee` on
  `release-prep/stdo-3.3`, frozen from
  `specification_methodology/v3/build_tenants/common`, tree
  `e864889cf71f12eb4f6a2e91c1ef0aa91c36deae`, 97 members; 27 of them
  changed since the rc.5 freeze, the same 27 that changed since rc.4
- native commit `0b36fb65dc130ef511e0af1905031992a244b13e`, tree
  `43b8dcdd5c71cb35368f18f11d64b60f8434fcb2`, parent
  `b2e21ad0a2bab04e59afd5246b990da992417047` (native 3.1.0-rc.3)
- annotated tag `specification_methodology/v3.3.0-rc.6`, object
  `0329e28d2c4c4cc59833d489cf505a9cfdcbdfc6`, only in `D/repo.git` and
  `D/cut-only.git`; `git tag -l '*3.3*'` in the worktree is empty
- freeze inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `91e1694ad328d5f14ec96205694921a9321923e6ce384e513cac40aad994ab32`
- source record `native/SOURCE.json`, SHA-256
  `2976997345b45ab5fc69e0be2e809c5f27a22858533784ef8fbbfaed84ceeecf`;
  cut record `native/NATIVE.json`, SHA-256
  `3c2ab2afb4720cdabfe3d2ef4f00c0b417cbd738c5dae37708c4529d58351b69`
- installed native manifest SHA-256
  `2d6c9aa040b6f18d6467dd71f700d50f7d56d049cf57e42442da9a2a5b4cf756`

## Assets

In `D/assets/`, each copied there by a recorded command in `manager/`;
`ASSETS.json` (SHA-256
`8c8193a8ceb3b4099fbee32c2290c8f0bf6949e907faa50aa37a2c221472238b`) lists
them with path, size and digest.

| Asset | Bytes | SHA-256 |
|---|---|---|
| `stdo-v3.3.0-rc.6-manifest.json` | 15,915 | `2d6c9aa040b6f18d6467dd71f700d50f7d56d049cf57e42442da9a2a5b4cf756` |
| `stdo_toolchain-3.3.0rc6-py3-none-any.whl` | 63,016 | `876014a8289bd55ac86d9c119e68d1d7e7909db900ad28c1cd7ce27a4278b084` |
| `stdo-manager-constraints-v3.3.0-rc.6-python313.txt` | 354 | `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255` |
| `stdo-manager-runtime-v3.3.0-rc.6-macos-arm64-cp313.zip` | 3,001,718 | `5543e321cef3dc940a3389992268d00915d540877090e826de20d6c9dddd0014` |

The constraints are byte-equal to rc.5's and 3.1.0's. The fifth asset,
`cohort-release-v3.3.0-rc.6.json`, is written only by the final mode of
`releases/3.3.0-rc.6/tools/cohort_record.py`, which needs the Product
owner's publication decision; it does not exist. `COHORT_DRAFT.json`
(SHA-256 `3ee534c03eceff54a2869823399168e142a67e68e61eaccd5b7d15740891a144`)
is the draft; `EXPECTED_ASSETS.json` (SHA-256
`6c54fa1882f4ca4f106041b9e35a28b0b1fc15932f0818ce9deb06418f22fb43`) lists
the four assets and names the fifth. `COMPANIONS.json` (SHA-256
`bb8812682ac382120c2a081d788c5d524604df0fc6aa5aac94b459e71fbfabad`) carries
the 3.3.0-rc.2 packaging refusals of Purpose Context and STDO Skills by path
and digest, via the rc.5 record, without rerunning them; both sources are
unchanged since the rc.4 freeze.

## Release records

- `PREDECESSOR_DISPOSITIONS.json` (SHA-256
  `679b04a9abb165d522e128321a0b5a51a1986701c2a82e4334fea684ef0577e3`): 88
  claims against `b2e21ad0a`, derived by `derive_dispositions.py` (rc.5's,
  with its first docstring line naming rc.6) with the build's judgments in
  `dispositions/JUDGMENTS.json`: 60 superseded, 8 conserved, 20
  intentionally removed, each "proposed by the build; awaiting
  Product-owner acceptance". The claim list equals rc.5's in ids and titles.
  No disposition changes kind. Nine judgments are rewritten: D75, the
  manager, states the basis-dependent block, the fallback, the refusals and
  the three bootstrap demonstrations; D36 and D37, the templates, quote the
  qualified item 4 and say which Products receive it; D05, D13 and D15,
  Getting Started and the two skills, and D26, the README Documents, add
  the exception; D08 and D18 say the manager writes the block of the basis
  the Product pins. Thirteen others move only the successor version from
  rc.5 to rc.6. `dispositions/MANAGER_SOURCE.json` gives the source
  difference against the 3.1.0-rc.3 carrier `be3d42211` from `git diff`:
  six files, the two version lines, `constants.py`, `product_definition.py`
  and the two test files.
- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`, written by
  `write_qualification.py`: status
  `identity-and-operation-checks-passed-not-qualified`, the disposition
  record by path and digest in `dispositions_record`, an empty
  `qualified_files` list, the 106 commands of ten groups by reference (102
  passed, 3 refused as intended, and one earlier attempt with its rerun), and the list of what is not qualified.
  The writer admits the reverse control against the rc.5 manager as an
  intended refusal in place of rc.5's reverse control against the rc.4
  constant, and the failed first template copy of `cases/` as an earlier
  attempt, as rc.4's writer did.
- `REF_PLAN.json` (SHA-256
  `79fe4082547bffb475d6e4e1cd06c470012bc0a3cf8d471cb3de042edc545a4b`):
  rc.5's draft with the rc.6 identities. The carrier figures are counted at
  the freeze against the last fetched `origin/main`, with no fetch: shared
  base `225284646`, 81 commits on the branch that main lacks, 8 on main
  that the branch lacks.
- `final-mode/`: the final mode refusing the real records, and a scratch
  dry run with dummy inputs: the eleven runs of rc.5 and a twelfth,
  `refuse-plan-non-hex-object`, a plan whose selector object is 40 "g"
  characters. `final-mode/DRY_RUN.json` (SHA-256
  `b2f14ea24aa0495668b99222f6f8831bc51f790603c4ccfdffd6b0c22769b094`) names
  each dummy input by digest. The other disposition record that one refusal
  names is the rc.5 record. `refuse-real-plan` now gives the reason with
  the new check's wording.
- `OPEN_FOR_OWNER.md`: what a cut still needs, carried from rc.5 with the
  open acceptance items added.

## Commands and outputs

Each directory has `COMMANDS.json` (argv, working directory, exit status,
environment keys) and one `.stdout` and `.stderr` per command name. `run.py`
is rc.5's, byte for byte; it exits 0 whatever the command returns, so read
each `exit`.

- `method/`: freeze, package check (valid, the 7 advisory signals of rc.5,
  one three lines lower in Getting Started), 127 frame tests, frame check,
  link check, 19 cohort-tool tests
- `manager-tests/`: the test environment from the predecessor runtime's
  third-party wheels (`D/manager-tests/venv`, `D/env/tests.json`);
  `test_toolchain` (46 tests), `test_repository_dogfood` (7) and
  `test_v3_package` (8) on the frozen manager source, all passing; and
  `older-pin-test-against-rc5-manager`, the older-pin test (a) run against
  the rc.5 manager source exported from `d98a29c22`, failing as intended
  with `['updated', 'updated']` for `['unchanged', 'unchanged']`. The
  older-pin tests in `test_repository_dogfood` install the real
  v3.1.0-rc.3 cut from this repository's tag into a temporary store, and
  the six block tests of `test_toolchain` cover a new Product's bytes, a
  basis without marked templates, and the refusals.
- `manager-suite/`: the whole manager suite, kept out of the qualification
  record: 220 tests, the 2 failures of rc.5,
  `test_axiomatic_calculus` `test_calculus_basis_is_exact_jcs_acyclic_and_cross_carrier`
  and `test_traversal_occurrence_profile`
  `test_basis_requires_exact_jcs_uris_digests_and_manifest_membership`.
  Both need release v2.4.3-rc.3 in the default store under the replaced
  `HOME`, which this build does not install; `two-failures-at-rc5-head`
  shows both fail the same way on the v2 tree of `d98a29c22`.
- `native-commands/`: isolated clone, cut, cut-only repository, frame and
  link checks on the exported cut, copy of the cut records into `native/`.
  The clone takes `--no-hardlinks`, which rc.5's did not, so `D/repo.git`
  shares no file with the worktree's object store or with earlier builds.
- `manager/`: offline build of the manager wheel, the runtime bundle (21
  wheels, the 20 third-party wheels of 3.1.0), a comparison of the wheel's
  13 package files with the committed source, and the copies of the four
  assets
- `install-1/`, `install-2/`: offline manager install from the runtime
  asset, then `manifest`, `install` and `verify` against `D/cut-only.git`
  into `D/store1` and `D/store2`, each in a replaced environment; store 2
  pins the manifest from the manifest asset; `install-1/` adds the link
  check, frame check and 127 frame tests on the installed tree.
  `INSTALLS.json` (SHA-256
  `571d7c60f6aff19da0b360d417dcf9c7017e99224600dff3c39a9d713e6ba998`)
  summarises both and names the wrapper `D/bin/stdo-private`.
- `cases/`: the New Project template copy and the compact basis check with
  the installed manager, the commands of rc.5. The first template copy failed
  because the rebuild had not recreated its target directory
  `D/cases/new-project`, and `run.py` could not start `copied-modes` and
  `copied-bytes` in it, so they left no row; the failed row stays recorded,
  and the copy and the two checks then ran and passed after the three basis
  checks.
- `bootstrap/`, all with the installed rc.6 manager:
  - `new-*`: a new project in `D/cases/bootstrap-new`, set up as Getting
    Started, New Project, says, through `D/bin/stdo-private`; the dry run
    and `bootstrap` report `created` for both files with block source
    `basis-templates`, basis `stdo://releases/v3.3.0-rc.6/` and digest
    `3b2dc64c…`, and `D/cases/compare_bootstrap.py` finds each written file
    equal to the installed template byte for byte, with the qualified
    item 4.
  - `older-*`: a third store `D/store-older`, through `D/bin/stdo-older`
    (`D/env/store-older.json`), with v3.1.0-rc.3 installed from
    `D/repo.git`, which holds that tag, and verified against
    `2b3a7391…6c7a9a`. The same fixture Product in
    `D/cases/bootstrap-older`, pinned to v3.1.0-rc.3
    (`D/cases/bootstrap-fill-older/`), set up from that release's
    templates, its two files written by `D/cases/write_basis_block.py` as an
    owner paragraph and the installed 3.1.0-rc.3 template bytes (block
    `3dfc0dca…`). The dry run and `bootstrap` report `unchanged` for both,
    with block basis `stdo://releases/v3.1.0-rc.3/`; `D/cases/files_state.py`
    shows the same digests and modification times before, after the dry
    run and after the run.
  - `adopt-*`: the same Product re-pinned to v3.3.0-rc.6 by
    `D/cases/repin.py`, then `sync`, which installs the cut into the third
    store, and `status --verify`; the dry run reports `updated` for both and
    leaves their bytes and times; `bootstrap` reports `updated`, and the
    files equal the owner paragraph followed by the rc.6 template, with the
    qualified item 4.
- `dispositions/`: derivation of the disposition record and one refusal
- `cohort/`: the draft cohort record
- `measures/`: word counts, and words and bytes per frame

The records `ASSETS.json`, `EXPECTED_ASSETS.json`, `INSTALLS.json`,
`COMPANIONS.json`, `REF_PLAN.json` and `dispositions/MANAGER_SOURCE.json`
were written by `write_records.py`, the judgments by `make_judgments.py`,
the rc.6 tool provenance by `write_provenance.py`, and the dry run by
`dry_run.py`, `make_dummies.py` and `write_dry_run.py`, all in
`/private/tmp/claude-501/-Users-jim-src-apps-specification-methodology/55bdcb69-3033-47d7-9a40-e660286de0f4/scratchpad/1o/`,
as rc.5's helpers lay in its scratch. The step scripts `s1-method.sh` to
`s10-dispositions.sh` there issued the recorded commands.

## Words

Markdown words, `find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`,
on the exported native trees:

| Tree | 3.1.0-rc.3, `b2e21ad0a` | 3.3.0-rc.6, `0b36fb65d` |
|---|---|---|
| whole payload | 456,324 words, 77 files | 297,837 words, 79 files |
| `standards/` | 438,528 words, 65 files | 277,711 words, 67 files |
| `standards/frames/` | 173,168 words, 13 files | 8,995 words, 15 files |

The words and bytes per frame equal rc.5's output byte for byte: each page
changed only in the common-parts figure, 15221 to 15353.

## Cold cases

None was run on rc.6. Case W4 ran on rc.4 (`../STDO_3_3_RC4_2026-11-29/cases-1n/`,
README SHA-256
`5e86d39d7d0da28c5fd113c850fab12f8074ab4a86987c468bdd2c4907a9d01f`, packet
SHA-256 `3377597a1619e7eb57164df7e21764e5823cd76cf416fc8e09bf8a0d0d0d2dfa`)
and is carried by reference only. Of the 97 members, 70 are byte-equal
between rc.4 and rc.6, among them every owning standard that the
`ticket-build` frame routes to except the README: ACTIVATION, EVALUATION,
EXECUTIVE_BASELINE, FOUNDATIONS, REFERENCE_FRAME, SDLC_DEFAULTS and TICKETS.
The 27 that changed are the README (the common-parts clause, the frame
index figures and the adopt-alone sentence), the 15 frame pages and
`FRAME_INPUTS.json` (the common-parts figure), the two setup templates
(item 4), the skills `stdo-help` and `stdo-work`, Getting Started, the
release note, the documentation page and its README, and the two plugin
manifests. A W4 Worker on rc.6 would read item 4 with the exception in its
`AGENTS.md`, the one new README clause, and the new figures in its frame
page; the rest of its reads are W4's bytes. W4's fixture copied the rc.4
template bytes over the rc.4 manager's output; on rc.6 the manager writes
the template's block itself.

## Seen and left

- `v2/AGENTS.md` and `v2/CLAUDE.md` carry the 3.1.0 block while
  `v2/stdo_default.json` pins v2.5.0-rc.4, whose block differs in item 6; a
  `stdo bootstrap` over the manager source project would now write the
  v2.5.0-rc.4 block there. `v3/AGENTS.md`, `v3/CLAUDE.md`, the `claude`
  and `codex` tenant templates and the 2.x templates under
  `v2/specification/standards/templates/` keep the earlier item 4. None is
  edited here.
- A Product on a basis whose templates carry an earlier block, the root
  tags v2.4.3-rc.2 to v2.5.0 (`86b0122f…`) or specification_methodology
  v2.5.0-rc.2 to rc.4 (`eabff226…`), now receives that block where the 3.1.0
  manager wrote the 3.1.0 block; the release note states the class. A Product
  on a basis before 2.4.3-rc.2 receives the 3.1.0 block, as from the 3.1.0
  manager.
- `ticket-build` adopts alone in 42,976 bytes against the limit of 43,000:
  24 bytes remain for any further text in the common parts.
- The whole manager suite has the two environment-dependent failures named
  above, at this head and at `d98a29c22`.
- The worktree's commits freshen the modification time of object files in
  its object store that the clones of rc.2 to rc.5 share by hard link from
  their builds: pack files and some loose objects. Measured after the
  records commit `961d9af4d`, 40 files of rc.2 to rc.5 changed status since
  02:25, when this package began (3 in rc.2, 6 in rc.3, 13 in rc.4, 18 in
  rc.5), all under `repo.git/objects/`, and each is intact: every pack's
  trailing SHA-1 matches and every loose object hashes to its name
  (`check_untouched.py` in the scratch directory above, read-only). No
  content changed. This build's own clone takes `--no-hardlinks` and adds
  no shared file.

## Standing

These records are identity and operation evidence. They are not a
qualification, an acceptance or a release decision.
