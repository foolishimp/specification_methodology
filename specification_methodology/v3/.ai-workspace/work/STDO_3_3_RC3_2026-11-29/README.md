# STDO 3.3.0-rc.3 private build record

Ticket T-008, package 1H: the one repair round after the independent review of
3.3.0-rc.2. A local candidate, built and installed privately. Nothing is
pushed, published or qualified here. Paths below are relative to this
directory unless absolute. The durable outputs are under
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/` (`D` below).

Package 1J repaired these records and the cohort tool after the check of the
rc.3 repairs (findings N1 to N4); the candidate, its cut and its manifest are
unchanged. Package 1K repaired the final mode of the cohort tool after an
independent review: it now refuses a qualification record that lists no
qualified files or that does not name by digest the disposition record the
publication decision accepts. The qualification record, the draft cohort
record (`cohort/cohort-draft-4`) and the dry runs were rewritten; the
candidate is unchanged.

## Cut

- source commit `61ed9465dd7ae5658713a50b84593d5c0c5cdc80` on
  `release-prep/stdo-3.3`, frozen from
  `specification_methodology/v3/build_tenants/common`, tree
  `50909afc1e2e337d974c83ae50e8cc1de06b9b80`, 97 members
- native commit `1ebb9d0dc8e64e4aa0eab29d81a1ec64dcc2714d`, tree
  `335e441bce8802bc166cc66a60f6643826be97a9`, parent
  `b2e21ad0a2bab04e59afd5246b990da992417047` (native 3.1.0-rc.3)
- annotated tag `specification_methodology/v3.3.0-rc.3`, object
  `a084cfaa81ac39b5cec98ea3d8416e656b36326b`, only in `D/repo.git` and
  `D/cut-only.git`
- freeze inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `2d0475687b8584d2cbdee7824026926d27aed3b1249f4105064d70e568c3906b`
- source record `native/SOURCE.json`, SHA-256
  `bbecb438e61f32bb03b4bde58ef2920354dc687233d298a2fe703aa8c2d7e0cf`;
  cut record `native/NATIVE.json`, SHA-256
  `a8fe1b6e582d3eee150962c0803b298f6c1e4ccffd6083b2f0d206736bdd72ff`
- installed native manifest SHA-256
  `a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2`

## Assets

In `D/assets/`; `ASSETS.json` (SHA-256
`3beb99f6140fabdb4e6876bc39bd930915b09e7a9819ca5289d7c62c24f6aa5b`) lists
them with path, size and digest.

| Asset | Bytes | SHA-256 |
|---|---|---|
| `stdo-v3.3.0-rc.3-manifest.json` | 15,915 | `a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2` |
| `stdo_toolchain-3.3.0rc3-py3-none-any.whl` | 61,555 | `90c447a4d72666008f619d7c8e732d0f0555ee87f4f6f96680923af4dfe479e0` |
| `stdo-manager-constraints-v3.3.0-rc.3-python313.txt` | 354 | `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255` |
| `stdo-manager-runtime-v3.3.0-rc.3-macos-arm64-cp313.zip` | 3,000,262 | `4a3065f41bba23d8ae1d89d047203dfa87e24af183888edeb03bfe2881ef0db6` |

The fifth asset of the profile, `cohort-release-v3.3.0-rc.3.json`, is written
only by the final mode of `releases/3.3.0-rc.3/tools/cohort_record.py`, which
needs the Product owner's publication decision. It does not exist.
`COHORT_DRAFT.json` (SHA-256
`6f110be005a7405ded9aa4842ecd5c6d036d90bce69d69c5d27275e109054eb7`) is the
draft. `EXPECTED_ASSETS.json` lists the four assets and names the fifth.

No Product archive was built. `COMPANIONS.json` (SHA-256
`d20ea83656bf2b82a8152e3e4bb5b31eccda38e83dc4b8ee716d03b3c0dbc10c`) carries
the 3.3.0-rc.2 packaging refusals of Purpose Context and STDO Skills by path
and digest, without rerunning them, and records that both companion source
trees are unchanged since.

## Release records

- `PREDECESSOR_DISPOSITIONS.json` (SHA-256
  `96dc4938b31369e45c27fd588d23f16ad5c205cccc1952b486aa02063a89f439`): 85
  claims against `b2e21ad0a`, derived by `derive_dispositions.py` from the two
  exported native trees, the 3.1.0-rc.3 cohort and its assets, with the
  build's judgments in `dispositions/JUDGMENTS.json`. D73 to D85 compare the
  task of each of the 13 predecessor frames with its restated task; D01 to
  D72 are unchanged. Each disposition is proposed by the build and awaits
  Product-owner acceptance.
- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json` (SHA-256
  `ebd6d15d0cfb432019ffd4193ed1b215d099261594efd0ffa31ea4a624829300`),
  written by `write_qualification.py`: status
  `identity-and-operation-checks-passed-not-qualified`, the disposition
  record by path and digest in `dispositions_record`, an empty
  `qualified_files` list, every recorded command by reference, and the list
  of what is not qualified.
- `REF_PLAN.json` (SHA-256
  `2422b298e7ed86cece02a7f94636c27d5f28562764333181fe5fcd18d09b7b17`): draft,
  with the version-line selector marked as required by RELEASE §3 and three
  open questions for the release owner: the carrier, the two-commit
  construction and the optional release branch.
- `final-mode/`: the final mode refusing the real records, and scratch dry
  runs with dummy inputs; the runs suffixed `-3`,
  `refuse-plan-without-selector-2`, `refuse-qualification-without-files` and
  `refuse-qualification-other-dispositions` use the cohort tool as repaired
  in package 1K, and `final-mode/DRY_RUN.json` names each of their dummy
  inputs by digest. The runs suffixed `-2` and `refuse-plan-without-selector`
  used the tool of package 1J; the unsuffixed runs, the tool of package 1H.
- `OPEN_FOR_OWNER.md`: what a cut still needs that is not a defect of the
  candidate.

## Commands and outputs

Each directory has `COMMANDS.json` (argv, working directory, exit status,
environment keys) and one `.stdout` and `.stderr` per command. `run.py`
exits 0 whatever the command returns; read each `exit`.

- `method/`: freeze, package check, frame tests, frame check, link check,
  cohort-tool tests
- `native-commands/`: isolated clone, cut, cut-only repository, frame and link
  checks on the exported cut. The first fetch into the cut-only repository
  failed and the commands after it ran on its absent result; the reruns are
  suffixed `-2`.
- `manager/`: offline build of the manager wheel, the runtime bundle, and a
  comparison of the wheel's package files with the committed source
- `install-1/`, `install-2/`: offline manager install from the runtime asset,
  then `manifest`, `install` and `verify` against `D/cut-only.git` into
  `D/store1` and `D/store2`, each in a replaced environment (`env -i`);
  `install-1/` adds the link check, frame check and frame tests on the
  installed tree. `INSTALLS.json` (SHA-256
  `5091a38d21ce0831d34ab5cadd5125298ab062080616f35dd6b848859f9a62b7`)
  summarises both and names the wrapper `D/bin/stdo-private`.
- `cases/`: the New Project template copy and the compact basis check with
  the installed manager
- `dispositions/`: derivation of the disposition record and one refusal
- `cohort/`: the draft cohort record
- `measures/`: word counts

## Words

Markdown words, `find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`,
on the exported native trees:

| Tree | 3.1.0-rc.3, `b2e21ad0a` | 3.3.0-rc.3, `1ebb9d0dc` |
|---|---|---|
| whole payload | 456,324 words, 77 files | 297,574 words, 79 files |
| `standards/` | 438,528 words, 65 files | 278,183 words, 67 files |
| `standards/frames/` | 173,168 words, 13 files | 10,000 words, 15 files |

## Standing

These records are identity and operation evidence. They are not a
qualification, an acceptance or a release decision.
