# STDO 3.3.0-rc.7: the repair source and the private cut

Ticket T-008, package B6, prepared the repair source for candidate
3.3.0-rc.7 on the branch `release-prep/stdo-3.3` and built it privately in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.7-pre/`;
packages B7b to B9 built three more pre-builds. Package B11 repaired what
review B10 found and cut rc.7 privately in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.7/` (`D`
below); [The cut](#the-cut) has its identities and checks. Its tag exists
only in `D/repo.git` and `D/cut-only.git`. Nothing is pushed, tagged in a
shared repository, published or qualified.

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
  the numbers in this section are those derived on `rc.7-pre4` (B11 moves
  D18 onward by one; see below).

## B11 repairs

Review B10 (verdict No) found two payload defects and two records defects of
severity 2, and three of severity 3. Package B11 repaired them at
`faf7decd4` (payload) and `3cc0cd56d` and `0ad30a633` (records), then
merged the fetched public `origin/main` and cut rc.7.

- `ticket-build`'s Result says "the durable result and evidence surface the
  admitted contract names", the owner's words in ACTIVATION §1 Admission.
  The page grows by 29 bytes, to 8,427; ticket-build adopts alone in 43,360
  of 44,000 bytes, and holding candidate-evaluate, adopting ticket-build
  adds 23,536. No other frame figure moves.
- The release note's Evidence boundaries say that the cold runs used earlier
  private builds of the three frames, that the frames were repaired after
  them and no cold actor has used the repaired text, and that no frame is
  qualified.
- GLOSSARY §17 gains a row for "adoption" as a contribution adopted into a
  realised subject, owned by EVALUATION §3. The `stdo-work` skill's Return
  names the candidate's authors, adopted contributions included. The
  release note states both.
- Getting Started, New Project, and the documentation page say that the
  cohort record binds each companion archive by bytes and digest, and name
  only Purpose Context's public manifest. STDO Skills ships no public
  manifest: its source has `stdo_skills.json`, and its packaging procedure
  (`stdo_skills/scripts/package.py`) writes an `INVENTORY.json` into the
  package it makes; neither guide now names a Skills file.
- The Size table: 298,401 words in 79 files; `standards/` 278,006 in 67;
  frames 9,018 in 15.
- The `stdo-work` Return is a new leaf, D18, so every later claim moves by
  one: 93 claims, 68 superseded, 9 conserved, 16 intentionally removed. D22
  (Evidence boundaries), D28 (GLOSSARY §17), D10 (New Project) and D39 (the
  documentation page) describe the repaired text. B10's "D21" is D22 here.
- The records: merge the fetched `origin/main`, never local `main`; the
  fourth pre-build's identities do not carry to rc.7; `OPEN_FOR_OWNER.md`
  adds the carrier answer and done-when 1.8 items 2 and 8.

## The cut

The work branch merged the fetched `origin/main` (`42ccfa230`) at
`1c73cbb60`. No path had changed on both sides since the shared base
`225284646`, and none of the 316 public-side paths lies under the payload,
the manager, the rc.7 tools or the companions. Local `main` is not merged.
The step scripts are `D/scripts/s0-setup.sh` to `s15-compare.sh`; each
command is recorded here by `run.py`, one `COMMANDS.json` per group.

- frozen source `0ad30a63351c6ba8aa2e13e74f447b2734931eb2`, tree of
  `specification_methodology/v3/build_tenants/common`
  `d37942bc9918bb74a0a50310624ce4d770cef681`, 97 members; freeze inventory
  `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `3c59f2e23ac88f936a707c6eb5620ee5cac317fc85c6e3e8f558fc74b31a0405`
- native commit `6a81893c4b271b90d4242634ea38a77f6d0823f7`, tree
  `54c24eeb7743cf42721cef05db0769f68dd00a66`, parent `b2e21ad0a`
  (native 3.1.0-rc.3); annotated tag `specification_methodology/v3.3.0-rc.7`,
  object `ac6247ced10284809a3707a95ee4084ab3684023`, only in `D/repo.git`
  and `D/cut-only.git`
- installed manifest SHA-256
  `dd07f9fc03c3ad5cd512df51040cd2fcb0b0f4adb645db1ac1fbce5fab86a1d9`;
  `D/store1` and `D/store2` both verify valid against it
- manager `stdo 3.3.0rc7`: wheel
  `45fa3ab9f15e3c456a42347503856189ab36c3ec561d8f7568680618c8ee1810`
  (63,138 bytes), runtime
  `fa49243d4addbe0e2adae4e1c4777cbfb18b29d157844acb9f9afef0a7e2cf2d`
  (3,001,861 bytes), constraints
  `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255`,
  byte-equal to 3.1.0's. The wheel's 19 members are byte-equal to the
  fourth pre-build's; the runtime differs from it only in that wheel,
  `WHEELS.json` and the requirements file.
- `PREDECESSOR_DISPOSITIONS.json`, SHA-256
  `c8cab1ab2d2b8cb4f36db84bbfa5140e03887a3963aaea984fa2165aeef072b5`: 93
  claims, 68 superseded, 9 conserved, 16 intentionally removed, each
  proposed by the build and awaiting the owner's acceptance.
- `PREPUBLICATION_QUALIFICATION.json`, written by `write_qualification.py`,
  SHA-256 `d8c0b742de2e3220452725e04b346f4bd58c8446c6d9e8955145b97f8cb9f011`:
  status `identity-and-operation-checks-passed-not-qualified`, 103 commands
  of ten groups (101 passed, 2 refused as intended), an empty
  `qualified_files`. `PREPUBLICATION.md` states its scope.
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (the draft with this cut's
  identities and the carrier answered), `dispositions/MANAGER_SOURCE.json`,
  written by `D/scripts/s14-records.py` and `s10a-manager-source.py`;
  `EXPECTED_ASSETS.json`, derived by `expected_assets.py draft` (four
  bound, three pending); `COHORT_DRAFT.json` (3 Products, both companions
  pending, 4 assets bound, 93 dispositions, 3 dependency edges), whose asset
  rows equal `EXPECTED_ASSETS.json`'s.

### Equal to what was reviewed, except the repair

`compare/`: of the 97 member digests in the installed manifest, 89 equal the
fourth pre-build's and 8 differ, the same 8 as a byte comparison of the two
exported trees. Each is a member the B11 repair changed:
`standards/frames/FRAME_INPUTS.json` (the ticket-build result text and the
recorded digests and sizes), `standards/frames/ticket-build.md` (its
Result), `standards/README.md` (ticket-build's adopt-alone figures in the
frame index), `release/release-note.md` (Evidence boundaries, the GLOSSARY
and `stdo-work` bullets, the Size table), `standards/GLOSSARY.md` (the §17
row), `plugins/spec/skills/stdo-work/SKILL.md` (Return),
`plugins/spec/references/GETTING_STARTED.md` and
`standards/documentation/index.html` (the companion manifest sentence).

### Groups

Every group of the fourth pre-build ran again here with the same command
names and exits, except as stated.

- `method`: freeze (97 members); package check valid with the 7 advisory
  signals of rc.6 (Getting Started's at line 864); 127 frame tests; frame
  check over 15 declarations; link check over 80 files and 4,717 relative
  links; 26 cohort-tool tests.
- `native-commands` (14, one more than the pre-build: the copy of the cut
  records into `native/`), `manager` (10), `install-1` (12, with 127 frame
  tests, the frame check and the link check on the installed tree),
  `install-2` (9).
- `manager-tests`: 47, 7 and 8 tests pass. `manager-suite`, kept out of the
  qualification record as rc.6 did: 221 tests, 2 fail,
  `test_calculus_basis_is_exact_jcs_acyclic_and_cross_carrier` and
  `test_basis_requires_exact_jcs_uris_digests_and_manifest_membership`;
  both need v2.4.3-rc.3 in the default store under the replaced `HOME`,
  which this build does not touch.
- `cases` (6), `bootstrap` (28), `measures` (9): the one refusal is the
  intended wrong-digest refusal; the three bootstrap comparisons are
  byte-equal to the fourth pre-build's; the words are those of the Size
  table, and the words and bytes per frame differ from the fourth
  pre-build's only for ticket-build (865 to 869 words, 8,398 to 8,427
  bytes).
- `repairs` (15): verify by cut and by URI give the same report, a wrong
  digest exits 1, a member URI is refused, Getting Started's `status`
  command runs as written, the reader returns the three REFERENCE_FRAME
  sections with fenced headings whole, and the reader's call as
  Acquisition writes it returns Acquisition (3,846 bytes, its digest equal
  to the one `FRAME_INPUTS.json` records) on the valid basis and refuses
  the failed one.
- `dispositions`: the derivation, and the refusal without D93, which
  writes nothing. The pre-builds' rows of this group were removed first;
  git keeps them.
- `tools`: 26, 4, 5 and 2 tests pass; `expected-assets-draft`.
- `cohort`: the first `cohort-draft` refused `REF_PLAN.json`, whose kind is
  the draft's; the tool takes a plan of kind
  `stdo.atomic-ref-transaction/1`, which only `ref_transaction.py prepare`
  writes, after commit B. The second ran, as the pre-builds did, on a
  stand-in plan with this cut's identities (`D/cohort-draft/PLAN.json`,
  `D/scripts/s13b-cohort-standin.sh`), and on this cut's own installs and
  qualification record.
- `compare`: the comparison above, and the index sources below.

Not run: rc.6's `index` and `final-mode` groups (package B8 and the
publication route); the 2 suite tests that need v2.4.3-rc.3 in the default
store; any network command.

### Index sources against rc.6

`compare/index-sources-against-rc6.stdout` reads the two Purpose Context
indexes bound to 3.3.0-rc.6 (`stdo-3.3.0-rc.6-sdlc-workflow-v1`,
`stdo-3.3.0-rc.6-python-pure-refactor-v2`) against this cut. Of their source
members only `standards/ACTIVATION.md` and `standards/EVALUATION.md`
differ. Spans whose content differs: in sdlc-workflow, W14 (EVALUATION
190-261), W29 and W40 (ACTIVATION 1701-1789), W37 and W38 (ACTIVATION
693-953) and W39 (ACTIVATION 1770-1789); in python-pure-refactor, E03
(EVALUATION 190-260) and C10 (ACTIVATION 693-780). Every other span of
those two members keeps its bytes and moves, by 27 lines in ACTIVATION
and by 2 in EVALUATION (the file lists each).
None of the B11 members is a source of either index.

## Contents

- `derive_dispositions.py`: rc.6's, with the version in its first line.
- `dispositions/JUDGMENTS.json`: the build's judgment of each of the 93
  claims; `dispositions/judgments-missing-one.json`, the same without D93,
  for the refusal; `dispositions/MANAGER_SOURCE.json`, the manager source
  at the freeze and the cut's manager assets and records.
- `write_qualification.py`: rc.6's, with the limits stated under P4 and no
  `COMPANIONS.json`. `run.py`: rc.6's command runner.
- The cut's records, listed in [The cut](#the-cut), and one directory per
  command group.
- `qualification/`: the evidence of the two frame qualification rounds.
- `OPEN_FOR_OWNER.md`.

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

## Steps left to publication

Done for the cut: review B10, the merge of the fetched `origin/main`, the
freeze, the native cut, the manager, the two installs, every group above,
the dispositions, `expected_assets.py draft` and `write_qualification.py`.
What remains, in order. `T` is `releases/3.3.0-rc.7/tools`, `W` this
directory, `D` the cut's directory, `M` the manifest digest `dd07f9fc…a1d9`,
`N` the native commit `6a81893c…23f7`; `<repo>` is the repository with the
public remote that the transaction runs in.

1. **Companions (package B8), done.** Commit B is `fb432503…6d3166`:
   Purpose Context's rc.7 indexes (unassessed, `covered: false`) and both
   companions' source changes. The archives are in `D/assets/`
   (`stdo-purpose-context-v3.3.0-rc.7.zip` `57e0b261…3062`,
   `stdo-skills-v3.3.0-rc.7.zip` `5aa04340…ad3e`), packaged from commit B
   and archived by `T/companion_archive.py`. `W/EXPECTED_ASSETS.json` and
   `W/COHORT_DRAFT.json` are rerun on them: both archives bound, the cohort
   record pending. Records: `index/README.md`, `companions/README.md`. The
   release tools and these records are committed after commit B; commit B's
   `purpose_context/` and `stdo_skills/` trees equal those of the later
   commits. Which commit the transaction carries as `main` is the owner's.
2. **Owner and assessor.** The independent exact-cut review; the owner's
   acceptance of the 93 dispositions by the digest `c8cab1ab…72b5`; and the
   prepublication qualification record that `prepare` reads, written by
   `python3 -I -B T/qualification_record.py --repository <repo> --native N
   --carrier <carrier> --expected-remote-main <remote main read fresh>
   --scope-record W/PREPUBLICATION.md --dispositions
   W/PREDECESSOR_DISPOSITIONS.json --evidence <each evidence file>
   --decision <the owner's decision> --out <new file>`. The tool writes
   `qualified-for-declared-prepublication-claims` only from a decision record
   of kind `stdo.prepublication-qualification-decision/1` that states that
   status, names its decider and binds exactly the evidence digests, the
   dispositions digest, `N`, the carrier and the remote main; without one it
   writes `identity-and-operation-checks-passed-not-qualified`, which
   `prepare` refuses. The decision, and the evidence it rests on, are the
   owner's. `W/PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
   stays the check-evidence record, not-qualified.
3. **Owner's act, the shared repository.** Put the native cut tag into
   `<repo>`, where `prepare` verifies it: `git -C <repo> fetch --no-tags
   D/cut-only.git
   refs/tags/specification_methodology/v3.3.0-rc.7:refs/tags/specification_methodology/v3.3.0-rc.7`
   (object `ac6247ce…4023`). Carry commit B to `<repo>`.
4. **Network, under the owner's grant.** `python3 -I -B
   T/ref_transaction.py prepare --root <repo> --plan W/REF_TRANSACTION.json
   --carrier <commit B> --native N --qualification <the qualified record>
   --result W/ref-prepare.json`, then `check` with the same `--root`,
   `--plan` and `--result W/ref-check.json`. Both read `git ls-remote
   origin`.
5. **Owner's publication decision**, naming the digest of each record it
   rests on. Then `python3 -I -B T/cohort_record.py final --root <work
   tree> --native W/native/NATIVE.json --assets D/assets --installs
   W/INSTALLS.json --dispositions W/PREDECESSOR_DISPOSITIONS.json
   --qualification <the qualified record> --plan W/REF_TRANSACTION.json
   --repository <repo> --expected-remote <remote refs fetched before the
   push> --decision <the decision> --out
   D/assets/cohort-release-v3.3.0-rc.7.json`, and `python3 -I -B
   T/expected_assets.py final --root <work tree> --assets D/assets --out
   W/EXPECTED_ASSETS.json`.
6. **Owner's act, network.** `python3 -I -B T/ref_transaction.py publish
   --root <repo> --plan W/REF_TRANSACTION.json --result W/ref-publish.json`
   (the 13 refs in one atomic push with a lease per ref); then the GitHub
   release at the fixed tag with the seven assets.
7. **Network.** `python3 -I -B T/public_readback.py --release-id <id>
   --expected W/EXPECTED_ASSETS.json --out W/readback`.
8. **Owner.** The exact-cut acceptance (`OPEN_FOR_OWNER.md`).
