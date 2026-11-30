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

## B7b repairs and the second pre-build

Package B7b repaired the method seams that the B7 assessment
(`rc.7-pre/qualification/assessment/ASSESSMENT.md`) found, at `ca9faa1c6`
(manager) and `6c30fa35b` (method), and built the source privately again
in `rc.7-pre2/`, which is not rc.7 either. The first pre-build and its
qualification directory are unchanged.

- ACTIVATION §2 step 3 names the recording surface of the fit measurement,
  counts lookup output toward the measured boundary, and requires a fit
  claim to carry the step's fit judgment. Acquisition states the extent of
  an owning section with fenced code blocks, names the plugin's reader,
  and limits reading a failed basis to wording the refusal. Transition
  evidence names the candidate's authors, adopted contributions included.
  EVALUATION §3 names where the assessor records its expectations.
- `FRAME_INPUTS.json`: the bootstrap task and result ask whether entry is
  activated; candidate-evaluate's expected answer is recorded on the
  durable surface the packet names. The frames, the frame index and the
  common route sizes are regenerated; all 15 pages change through common
  route 3. No stated byte limit moves; ticket-build adopts alone at 42,995
  bytes of 43,000.
- `stdo verify` accepts the release URI that `stdo resolve` takes; Getting
  Started and the coordinated handoff give `stdo status` with
  `--definition`.
- The release note, its Size table (298,122 words in 79 files;
  `standards/` 277,850 in 67; frames 9,000 in 15) and the dispositions
  follow. The 88 claims are now 92: the new leaves are D04
  (COORDINATED_HANDOFF, Compact Source Acquisition), D08 (GETTING_STARTED,
  Use The Selected Native Skills), D24 (ACTIVATION, Transition evidence)
  and D25 (EVALUATION §3); D22 (ACTIVATION §2) is now superseded, and D06,
  D20, D79 and D83 are amended. Every later claim number moves; the
  numbers below are those derived on `rc.7-pre2`.

## B7c repairs and the third pre-build

The first part of B7c found two inconsistencies in the second pre-build's
frame texts. The second part repaired them at `70c47fa4d` and built the
source privately again in `rc.7-pre3/`, which is not rc.7 either. The
earlier pre-builds and their qualification directories are unchanged.

- F1: candidate-evaluate's expected answer now says "on the durable result
  and evidence surface of the assessor's admitted contract", as EVALUATION
  §3 does; its Result names "the durable result and evidence surface the
  admitted contract names", and ticket-build's Result "the durable surface
  the contract names". Each said "the packet names". ticket-build adopts
  alone at 42,997 bytes of 43,000; candidate-evaluate at 40,602.
- F3: bootstrap's `qualification_task` says "what entry may and may not do
  before its contract is admitted", as its task and Result do.
- The release note's Size table (298,130 words in 79 files; `standards/`
  277,858 in 67; frames 9,008 in 15) and the dispositions follow. D83's
  judgment names the entry wording. The claims and their values are
  unchanged; the numbers below are those derived on `rc.7-pre3`.
- The frame qualification cases are regenerated in
  `rc.7-pre3/qualification/` and committed there before any run.

## Frame qualification: done-when 1.8 item 9 not met

Two rounds of cold actors used the entry frame, `ticket-build` and
`candidate-evaluate` under EVALUATION §7: B7 on the first pre-build and the
rerun B7c on the third. None of the three frames is qualified. The owner
allowed one rerun and no further round (1 December 2026). Done-when 1.8
item 9 is **not met**, and 3.3.0-rc.7 ships stated as such: all 15 frames
keep "not qualified in this form", and the release note's Evidence
boundaries say that none of the three frames run cold earned
qualification. The evidence of both rounds, with the per-test values and
the conditions, is in `qualification/` (see its `README.md`).

## B9 repairs and the fourth pre-build

Package B9 repaired what the rerun found in the payload, at `a0e797295`
and `080f71138`, and built the source privately again in `rc.7-pre4/`,
which is not rc.7 either. Review B10 found it not ready to cut, so its
identities do not carry to rc.7. The earlier pre-builds and their
qualification directories are unchanged. The repairs were made after the
runs, and no cold actor has used them.

- F2: the read-first Fit line of the README common parts now records the
  comparison before the read on the durable result and evidence surface
  the admitted contract names, counts lookup output toward the measured
  boundary, and has a fit claim state the fit judgment beside it, in
  ACTIVATION §2 step 3's words. The Terms Sizes line drops a clause that
  the subsection's first sentence already states.
- (a): ACTIVATION, Acquisition gives the reader's call from the installed
  release root, and common route 5 names
  `plugins/spec/scripts/read_basis.py`. The `repairs` group runs that call
  as written on the valid basis and on a basis that fails verification.
- (b): a numbered step of a numbered section is labelled "§N step M,
  Title". This changes the generator, bootstrap's orientation and route 11,
  and eb-task-d's route 9.
- (f): bootstrap's `qualification_task` says "name the owner sections to
  acquire".
- The adoption limit moves from 43,000 to 44,000 bytes. ticket-build now
  adopts alone at 43,331 bytes, candidate-evaluate at 40,936, and the
  common parts are 15,687 bytes. Package 1N-b set 43,000 at `5a2643fc8`
  in place of the 700-word limit the ticket records as the Executive's;
  no owner ruling names either figure.
- The release note follows: the limit, the Acquisition bullet, the
  qualification sentence and the Size table (298,311 words in 79 files;
  `standards/` 277,981 in 67; frames 9,014 in 15). D21, D22, D30, D39 and
  D83 describe the new text. The claims and their values are unchanged;
  the numbers below are those derived on `rc.7-pre4`.

## Contents

- `derive_dispositions.py`: rc.6's, with the version in its first line.
- `dispositions/JUDGMENTS.json`: rc.6's judgments with the version moved,
  and these corrected. D68 (the 3.1.0 Product archive), D69 (Purpose
  Context), D70 (STDO Skills) and D74 (dependency edges) are superseded by
  the shipped companions, where rc.6 proposed them removed for false
  reasons. D05, D07, D09 to D11, D20 and D36 to D38 describe the successor
  text as it now stands. D79 no longer names an unpublished manager.
- `dispositions/MANAGER_SOURCE.json`: the manager source at `080f71138`
  (its v2 tree is the same as at `6c30fa35b`) and the fourth pre-build's
  manager assets and records.
- `PREDECESSOR_DISPOSITIONS.json`: derived on the fourth pre-build (92
  claims: 67 superseded, 9 conserved, 16 intentionally removed; SHA-256
  `582155cc3e7d6dd66173725eb287a299370b5bfdfb95be96100d85054fed90e1`). The
  refusal without one judgment (D92) wrote nothing. The claim list is
  rc.6's 88 with the four B7b leaves.
- `REF_PLAN.json`: the draft of the 13 refs, with the carrier, two-commit
  and release-branch questions answered from RELEASE §2, §7 and the
  3.1.0-rc.3 transaction.
- `write_qualification.py`: rc.6's, with the limits stated under P4 and no
  `COMPANIONS.json`.
- `run.py`: rc.6's command runner.
- `qualification/`: the evidence of the two frame qualification rounds.
- `OPEN_FOR_OWNER.md`.

Unlike rc.6's directory, this one holds no `ASSETS.json`, `INSTALLS.json`,
prepublication qualification record, cohort draft or command records of
the build. Those belong
to the cut and are written here from its own frozen source. The pre-build's
equivalents are in `rc.7-pre/` to `rc.7-pre4/`.

## Pre-build checks

Records are under `rc.7-pre/records/`, one `COMMANDS.json` per group. The
second pre-build ran the same groups into `rc.7-pre2/records/`, with the
same results except: 47 tests in test_toolchain and 221 in the whole suite
(the same 2 failures); 92 dispositions in the cohort draft; and a
`repairs` group (verify by cut and by URI give the same report, a wrong
digest exits 1, a member URI is refused, Getting Started's `status`
command runs as written, and the plugin reader returns the three
REFERENCE_FRAME sections that contain fenced headings whole).
`rc.7-pre2/README.md` lists its identities and its payload difference
from `rc.7-pre`. The third pre-build ran the same groups into
`rc.7-pre3/records/` with the same results as the second;
`rc.7-pre3/README.md` lists its identities and its five-member payload
difference from `rc.7-pre2`. The fourth pre-build ran the same groups into
`rc.7-pre4/records/` with the same exits, and its `repairs` group adds the
reader's call as Acquisition writes it; `rc.7-pre4/README.md` lists its
identities and its 19-member payload difference from `rc.7-pre3`.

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

1. Review B10 checks every change since review B5 on the fourth
   pre-build. No frame qualification is written: all 15 frames keep "not
   qualified in this form".
2. Merge the fetched `origin/main` (`42ccfa230`), never local `main`,
   into the branch. The carrier must descend from the remote `main`.
3. Freeze and check the source, then construct the native cut, the manager
   and the two installs. Run every group above into this directory.
   Record the whole manager suite in its own group, `manager-suite`, as
   rc.6 did. `write_qualification.py` admits no failure inside
   `manager-tests`, and the pre-build recorded the suite there.
4. Re-derive the dispositions. The judgments of the frames'
   prior-qualification claims, which cite "not qualified in this form",
   stay true.
5. Package B8 derives the companions' release indexes on the installed
   cut, commits them as commit B, and packages the two archives.
6. Run `expected_assets.py draft` and `write_qualification.py`. The
   publication route needs the status
   `qualified-for-declared-prepublication-claims`.
7. Run `ref_transaction.py prepare` and `check`. Run `cohort_record.py
   final --repository` and `expected_assets.py final`.
8. Then the owner's items, the atomic publish and `public_readback.py`.
