# STDO 3.3.0-rc.2 private build record

Ticket T-008, package 1E-b. A local candidate, built and installed privately.
Nothing is pushed, published or qualified here. Paths below are relative to this
directory unless absolute. The durable outputs are under
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.2/` (`D` below).

## Cut

- source commit `7586001391769a3b3d54ace3b7d6dac19fa34542` on
  `release-prep/stdo-3.3`, frozen from
  `specification_methodology/v3/build_tenants/common`, tree
  `75d81cde8b38a128368ca5466e5de5160f679408`, 97 members
- native commit `53e2d231b03599c95f66b553a539909af5d6d014`, tree
  `113233808b1bbfc57f4369bf9019af523db88e0d`, parent
  `b2e21ad0a2bab04e59afd5246b990da992417047` (native 3.1.0)
- annotated tag `specification_methodology/v3.3.0-rc.2`, object
  `e9b269c966b0c1834dbf4daa89264c709e5c14b7`, only in `D/repo.git` and
  `D/cut-only.git`
- freeze inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `8303700d488ca279d5c1f123903bf70ff4b34b49218a0ea0b665f584668786df`
- source record `native/SOURCE.json`, SHA-256
  `f614f653a582df9382697be3a88dce56dc964cf0912f2881f30f4ba719c0faa3`;
  cut record `native/NATIVE.json`, SHA-256
  `5b6f92aa63ad8c6ea0cb7fe0284d5e0fccdfddecb23fe6296810f1a0606d7b29`
- installed native manifest SHA-256
  `d6d11ea3667d66f96839f6ae7b866b917a9e1e907989ca392cd63d6c34bd8045`

## Assets

In `D/assets/`; `ASSETS.json` (SHA-256
`6d3319805c596dac5e7a903d3aff8507d22fd9b401d71605b0e63ad51e27f3b5`) lists
them with path, size and digest.

| Asset | Bytes | SHA-256 |
|---|---|---|
| `stdo-v3.3.0-rc.2-manifest.json` | 15,915 | `d6d11ea3667d66f96839f6ae7b866b917a9e1e907989ca392cd63d6c34bd8045` |
| `stdo_toolchain-3.3.0rc2-py3-none-any.whl` | 61,557 | `0d622e61ef6f511abec487825ec4b743def5d6aff7d0d0348b3986f10ff83ec5` |
| `stdo-manager-constraints-v3.3.0-rc.2-python313.txt` | 354 | `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255` |
| `stdo-manager-runtime-v3.3.0-rc.2-macos-arm64-cp313.zip` | 3,000,266 | `85f2da5f674288065906c9898550af1c6e152ef1ae49a4b9f8e2b2184c8e9ea3` |
| `cohort-release-v3.3.0-rc.2.json` | 19,633 | `245d80facd06c4049cb447f63d202b9dde98d3c90d3b02a952c41d15f7897ea5` |

No Product archive was built. Purpose Context and STDO Skills, the companions
of decision P4, are recorded as not shipped: each packaging procedure refused
on this tree. `COMPANIONS.json` (SHA-256
`f5334b0efe2a451198097d18db9aee7498313630d81bd7365231adef6205de4e`) binds
each refusal by path and digest, and the cohort record carries it.

## Commands and outputs

Each directory has `COMMANDS.json` (argv, working directory, exit status,
environment keys) and one `.stdout` and `.stderr` per command.

- `method/`: freeze, package check, frame tests, frame check, link check
- `native-commands/`: isolated clone, cut, cut-only repository, frame and link
  checks on the exported cut
- `manager/`: offline build of the manager wheel with the committed build
  wheels, the runtime bundle, and a comparison of the wheel's package files
  with the committed source
- `install-1/`, `install-2/`: offline manager install from the runtime asset,
  then `manifest`, `install` and `verify` against `D/cut-only.git` into
  `D/store1` and `D/store2`, each in a replaced environment (`env -i`);
  `install-1/` adds the link and frame checks on the installed tree.
  `INSTALLS.json` (SHA-256
  `25c0fb0e3ad93313b64c59aa4ca1806a361510e0245f0208ee6bc47fc7961c32`)
  summarises both.
- `companions/`: the Purpose Context and Skills packaging refusals
- `cohort/`: construction of the cohort record
- `cases/`: the four fixture states under `D/cases/`; `cases/CASES.json` (SHA-256
  `e4b639b3163cf09429586a40582cc6e89c8aded336562700246d61232a4313d4`)
  gives each state's head, history and file digests
- `measures/`: word counts; `measures/WORDS.json` (SHA-256
  `7f2261ae110e85534e04a60fac99639ddb4d4b87348ba730b6069aa7b03f5590`)

## Words

Markdown words, `find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`,
on the exported native trees:

| Tree | 3.1.0, `b2e21ad0a` | 3.3.0-rc.2, `53e2d231b` |
|---|---|---|
| whole payload | 456,324 words, 77 files | 296,803 words, 79 files |
| `standards/` | 438,528 words, 65 files | 278,017 words, 67 files |
| `standards/frames/` | 173,168 words, 13 files | 9,994 words, 15 files |

## Standing

These records are identity and operation evidence. They are not a
qualification, an acceptance or a release decision.
