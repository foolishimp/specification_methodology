# STDO 3.3.0-rc.7 repair source: records before the cut

Ticket T-008, package B6, prepared the repair source for candidate
3.3.0-rc.7 on the branch `release-prep/stdo-3.3` and built it privately in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.7-pre/`.
**Nothing here is the rc.7 cut.** No rc.7 tag exists in a shared
repository, no source is frozen as rc.7 and no final record is written. The
cut re-runs every check into this directory from its own frozen source.

## Repairs

Review B5 (verdict No) found the payload false about the companions and
naming an unpublished candidate. Under decision P4, Purpose Context and
STDO Skills ship on 3.3, each separately packaged, and the payload asserts
nothing about another Product's index.

- Getting Started, the documentation README and page and the release note
  say both companions ship, each in its own archive bound by the cohort
  record. The sentences "no index binds the native source of
  3.3.0-rc.6" and "this candidate ships none" are gone; the kept guide text
  re-enters the deciding source when no index covers a query.
- The release note's section "Since 3.3.0-rc.5" is deleted. No payload
  member names 3.3.0-rc.1 to rc.6.
- Every version string is 3.3.0-rc.7, the manager 3.3.0rc7. The Size table
  is the output of `measures/` (297,656 words in 79 files; `standards/`
  277,677 in 67; frames 8,995 in 15).
- `FRAME_INPUTS.json`, the 15 frame pages, `standards/README.md` and every
  routed standards section are byte-equal to rc.6.
- Release tools: `releases/3.3.0-rc.7/RELEASE.md`, Tools.

## Contents

- `derive_dispositions.py`: rc.6's, with the version in its first line.
- `dispositions/JUDGMENTS.json`: rc.6's judgments with the version moved,
  and these corrected. D64 (the 3.1.0 Product archive), D65 (Purpose
  Context), D66 (STDO Skills) and D70 (dependency edges) are superseded by
  the shipped companions, where rc.6 proposed them removed for false
  reasons. D04, D06 to D09, D18 and D32 to D34 describe the successor text
  as it now stands. D75 no longer names an unpublished manager.
- `dispositions/MANAGER_SOURCE.json`: the manager source at `ca5d72647`
  and the pre-build's manager assets and records.
- `PREDECESSOR_DISPOSITIONS.json`: derived on the pre-build (88 claims: 64
  superseded, 8 conserved, 16 intentionally removed; SHA-256
  `6438781a904534e90b14b96373f79379c900ba94299fe09f62e636917137f18a`). The
  refusal without one judgment wrote nothing. The claim list is the same 88
  as rc.6's.
- `REF_PLAN.json`: the draft of the 13 refs, with the carrier, two-commit
  and release-branch questions answered from RELEASE §2, §7 and the
  3.1.0-rc.3 transaction.
- `write_qualification.py`: rc.6's, with the limits stated under P4 and no
  `COMPANIONS.json`.
- `run.py`: rc.6's command runner.
- `OPEN_FOR_OWNER.md`.

Unlike rc.6's directory, this one holds no `ASSETS.json`, `INSTALLS.json`,
qualification, cohort draft or command records of the build. Those belong
to the cut and are written here from its own frozen source. The pre-build's
equivalents are in `rc.7-pre/`.

## Pre-build checks

Records are under `rc.7-pre/records/`, one `COMMANDS.json` per group.

- `method`: freeze (97 members), package check (valid, 7 advisory
  signals, as rc.6), 127 frame tests, frame check, link check, cohort tool
  tests.
- `native-commands`: the annotated native cut in an isolated clone, its
  export, frame and link checks.
- `manager`: wheel, runtime, wheel content check (equal to source).
- `manager-tests`: 46, 7 and 8 tests pass. In the whole suite (220 tests),
  2 fail: they need v2.4.3-rc.3 in the default store, which this build does
  not touch. These 2 were not run validly.
- `install-1`, `install-2`: offline install, manifest, install and
  verify in two private stores; frame tests, frame check and link check on
  the installed tree.
- `cases` (6), `bootstrap` (28), `measures` (9): rc.6's checks. The one
  refusal is the intended wrong-digest refusal. The three bootstrap
  comparisons and the frame words and bytes are byte-equal to rc.6's.
- `cohort`: `cohort_record.py draft` on the real assets with stand-in plan
  and qualification inputs (`rc.7-pre/cohort-draft/`). It reports 3
  Products, both companions pending, 4 assets bound, 88 dispositions and
  3 dependency edges. Its asset rows equal the rows that
  `expected_assets.py draft` derives (`rc.7-pre/EXPECTED_ASSETS.draft.json`).
- `tools`: the four tool test files at `63a17960c` (26, 4, 5 and 2 tests
  pass). The ref transaction test passes the plan it writes through the
  cohort tool's final-mode ref checks, commit roles and companion rows.

Not run:

- rc.6's `index` group, which is the Purpose Context index work of package
  B8.
- rc.6's `final-mode` dry-run group. The cohort tool tests and the ref
  transaction test cover the final mode against real Git repositories.
- The 2 suite tests that need v2.4.3-rc.3 in the default store.
- rc.6's control that ran those 2 tests at the rc.5 head.

## Steps left for the cut

1. Package B7 edits the qualification of three frames in
   `FRAME_INPUTS.json` and runs `generate_frames.py`, the frame check and
   the frame tests.
2. Merge `main` into the branch. The carrier must descend from the remote
   `main`.
3. Freeze and check the source, then construct the native cut, the manager
   and the two installs. Run every group above into this directory.
   Record the whole manager suite in its own group, `manager-suite`, as
   rc.6 did. `write_qualification.py` admits no failure inside
   `manager-tests`, and the pre-build recorded the suite there.
4. Re-derive the dispositions. Rewrite the judgments of D35 and of the
   three B7 frames' prior-qualification claims, because those judgments
   cite "not qualified in this form".
5. Package B8 derives the companions' release indexes on the installed
   cut, commits them as commit B, and packages the two archives.
6. Run `expected_assets.py draft` and `write_qualification.py`. The
   publication route needs the status
   `qualified-for-declared-prepublication-claims`.
7. Run `ref_transaction.py prepare` and `check`. Run `cohort_record.py
   final --repository` and `expected_assets.py final`.
8. Then the owner's items, the atomic publish and `public_readback.py`.
