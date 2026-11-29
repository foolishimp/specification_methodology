# STDO 3.3.0-rc.4 private build record

Ticket T-008, package 1N-c: the rebuild of the candidate after packages 1N-b
and 1N-c changed the frame declarations, the README common parts, the setup
templates, the skills, Getting Started and the release note. A local
candidate, built and installed privately by the procedure of 3.3.0-rc.3
(`../STDO_3_3_RC3_2026-11-29/`). Nothing is pushed, published or qualified
here. Paths below are relative to this directory unless absolute. The durable
outputs are under
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.4/` (`D`
below).

## Cut

- source commit `64e40fa1c4ac46c5b9a7af3abef3a5512ecf7cf3` on
  `release-prep/stdo-3.3`, frozen from
  `specification_methodology/v3/build_tenants/common`, tree
  `5beccce01ef549733530519e741b103dc6742117`, 97 members
- native commit `5adaa0747df227a523388a5010fb299529c8ceea`, tree
  `83eea68753c2b75fe3189ca52933e788b01dbcdc`, parent
  `b2e21ad0a2bab04e59afd5246b990da992417047` (native 3.1.0-rc.3)
- annotated tag `specification_methodology/v3.3.0-rc.4`, object
  `c666b03d731ff9a332399835c4f08e2bd2de511d`, only in `D/repo.git` and
  `D/cut-only.git`
- freeze inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `bac054659445001705efb414717ce93cfe887a2c5bd87d3a04c903d1dc5546bf`
- source record `native/SOURCE.json`, SHA-256
  `287625f2ff2945d1b0cbcad437ee4e0eac13321b4fd0250150bd8354d3034a44`;
  cut record `native/NATIVE.json`, SHA-256
  `1f21737f928999b22a369bf24b1f093942f4f935350d8c6dffaf51c9a72adad8`
- installed native manifest SHA-256
  `0820a2c17015620367faa8d78d3c28e1c6f71cdc71f0fc1c8f8ae07b5d7ca794`

## Assets

In `D/assets/`, each copied there by a recorded command in `manager/`;
`ASSETS.json` (SHA-256
`09e32c026f53a02623cd657ea576fd44afe7e07e393a949aa5d15b4e2ad8eecf`) lists
them with path, size and digest.

| Asset | Bytes | SHA-256 |
|---|---|---|
| `stdo-v3.3.0-rc.4-manifest.json` | 15,915 | `0820a2c17015620367faa8d78d3c28e1c6f71cdc71f0fc1c8f8ae07b5d7ca794` |
| `stdo_toolchain-3.3.0rc4-py3-none-any.whl` | 61,556 | `154d4da4729d3217f25d9e7e8e1ff6ac012efe7fe573d105096ee04d655551c4` |
| `stdo-manager-constraints-v3.3.0-rc.4-python313.txt` | 354 | `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255` |
| `stdo-manager-runtime-v3.3.0-rc.4-macos-arm64-cp313.zip` | 3,000,258 | `1762d8f0c8435c6c013e35fc2be929af468629dc2a895f831fe02354a6541df7` |

The fifth asset of the profile, `cohort-release-v3.3.0-rc.4.json`, is written
only by the final mode of `releases/3.3.0-rc.4/tools/cohort_record.py`, which
needs the Product owner's publication decision. It does not exist.
`COHORT_DRAFT.json` (SHA-256
`f53923da69033b16c9c23740790ef8ee51759f8de8ee7171efdfeced9ecedfc3`) is the
draft. `EXPECTED_ASSETS.json` (SHA-256
`441d0b98a800470a66cc9a468ee80c12fd21b15a8754e1c58b514d8a32c82588`) lists
the four assets and names the fifth.

No Product archive was built. `COMPANIONS.json` (SHA-256
`7118f934d5cfc5e17cb3e320a782d1fd7158a38751ea14eee1b77253c7d31c83`) carries
the 3.3.0-rc.2 packaging refusals of Purpose Context and STDO Skills by path
and digest, as rc.3 carried them, without rerunning them. The STDO Skills
source is unchanged since those records. The Purpose Context source changed
after the rc.3 freeze (commit `42c0cdd9a`): it holds a release target and two
indexes bound to the 3.3.0-rc.3 native cut and none for this cut; its record
says so under `validity`.

## Release records

- `PREDECESSOR_DISPOSITIONS.json` (SHA-256
  `efed329a58ee56f8cc407903a69e5a0ff3a3ee495020feb75af76cd2e3d59747`): 88
  claims against `b2e21ad0a`, derived by `derive_dispositions.py` from the two
  exported native trees, the 3.1.0-rc.3 cohort and its assets, with the
  build's judgments in `dispositions/JUDGMENTS.json`: 59 superseded, 9
  conserved, 20 intentionally removed. The rc.3 record had 85; the three new
  claims are D29 (SDLC_DEFAULTS, Work reference, context and continuation:
  headings only, conserved) and D36 and D37 (item 4 of the two setup
  templates, superseded), so the ids of rc.3's D29 and later move by one or
  three. The judgments were re-keyed by title: 34 rc.3 judgments are
  re-worded with their sources, 3 are new, and no rc.3 disposition changed
  its kind. `derive_dispositions.py` differs from rc.3's in one rule: a
  predecessor frame's copied section counts as carried when the frame's page
  routes or binds it or when one of the manifest's 14 `common_routes` does,
  since those are routes of every frame. Without that rule five frames
  (bootstrap, configuration, rf-task-a, rf-task-b, stale-summary) would
  show 15 sections as not carried; with it no section of the 13 predecessor
  frames is uncarried. Each disposition is proposed by the build and awaits
  Product-owner acceptance.
- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json` (SHA-256
  `513bc1ec2808fdb0362409b3d3b1ca1ef99c7ef081273133cf42ae87c9486446`),
  written by `write_qualification.py`: status
  `identity-and-operation-checks-passed-not-qualified`, the disposition
  record by path and digest in `dispositions_record`, an empty
  `qualified_files` list, every recorded command by reference, and the list
  of what is not qualified. The writer admits one failed command, the first
  template copy in `cases/`, as an earlier attempt, and the two intended
  refusals; it drops rc.3's admissions, which named failures rc.4 did not
  have.
- `REF_PLAN.json` (SHA-256
  `9d0905061ff2a6c8a22c901917a2cb009670f170a372cd1de63105432acb7748`): draft,
  with the version-line selector marked as required by RELEASE §3 and three
  open questions for the release owner: the carrier, the two-commit
  construction and the optional release branch. The carrier figures are
  counted at the freeze against the last fetched `origin/main`, with no
  fetch.
- `final-mode/`: the final mode refusing the real records, and a scratch dry
  run with dummy inputs, the eleven runs of the 1K dry run of rc.3;
  `final-mode/DRY_RUN.json` names each dummy input by digest. The other
  disposition record that one refusal names is the rc.3 record.
- `OPEN_FOR_OWNER.md`: what a cut still needs that is not a defect of the
  candidate, carried from rc.3.
- `cases-1n/`: the cold-Worker case W4, prepared on this candidate and not
  run.

## Commands and outputs

Each directory has `COMMANDS.json` (argv, working directory, exit status,
environment keys) and one `.stdout` and `.stderr` per command name. `run.py`
exits 0 whatever the command returns; read each `exit`. A rerun under the
same name replaces the earlier output files and adds a second row.

- `method/`: freeze, package check, frame tests, frame check, link check,
  cohort-tool tests
- `native-commands/`: isolated clone, cut, cut-only repository, frame and link
  checks on the exported cut
- `manager/`: offline build of the manager wheel, the runtime bundle, a
  comparison of the wheel's package files with the committed source, and the
  copies of the four assets into `D/assets/`
- `install-1/`, `install-2/`: offline manager install from the runtime asset,
  then `manifest`, `install` and `verify` against `D/cut-only.git` into
  `D/store1` and `D/store2`, each in a replaced environment (`env -i`);
  store 2 pins the manifest from the manifest asset; `install-1/` adds the
  link check, frame check and frame tests on the installed tree.
  `INSTALLS.json` (SHA-256
  `536af10b66cc5ca7897223abb6a7542e24e48c1b69034786f82eafd83dc4166a`)
  summarises both and names the wrapper `D/bin/stdo-private`.
- `cases/`: the New Project template copy and the compact basis check with
  the installed manager. The first template copy failed because the build
  had not created `D/cases/new-project`; its row stays in `COMMANDS.json`
  and the rerun's output replaced its files.
- `dispositions/`: derivation of the disposition record and one refusal
- `cohort/`: the draft cohort record
- `measures/`: word counts, and words and bytes per frame

## Words

Markdown words, `find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`,
on the exported native trees:

| Tree | 3.1.0-rc.3, `b2e21ad0a` | 3.3.0-rc.4, `5adaa0747` |
|---|---|---|
| whole payload | 456,324 words, 77 files | 297,522 words, 79 files |
| `standards/` | 438,528 words, 65 files | 277,650 words, 67 files |
| `standards/frames/` | 173,168 words, 13 files | 8,995 words, 15 files |

## Seen and left

- `stdo bootstrap` writes the bootstrap block of `AGENTS.md` and `CLAUDE.md`
  from the manager, `specification_methodology/v2/src/stdo_toolchain/constants.py`,
  `BOOTSTRAP_TEXT`, whose item 4 is still that of 3.1.0. The cut's
  `standards/templates/AGENTS_TEMPLATE.md` and `CLAUDE_TEMPLATE.md` carry the
  new item 4. A Product set up by Getting Started, New Project, on this
  candidate therefore gets the old item 4, and the release note's sentence
  that the templates' item 4 is what "a Product's `AGENTS.md` and `CLAUDE.md`
  carry" does not hold on that route. The release note is on package 1N-c's
  list of changes, and that sentence is its own; the manager source is not on
  the list. A repair needs both changes and a new cut; the caller decides.
  The fixture of `cases-1n/` copies the template bytes over the manager's
  output.
- A search for the old item 4 sentence also matched files under
  `specification_methodology/v2/.ai-workspace/comments/codex/`; nothing from
  them was used.

## Standing

These records are identity and operation evidence. They are not a
qualification, an acceptance or a release decision.
