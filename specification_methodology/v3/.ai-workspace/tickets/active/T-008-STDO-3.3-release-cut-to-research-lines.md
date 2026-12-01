# T-008 STDO 3.3: a smaller core, frames held by reference, and a decision on each specialist promise

| Field | Value |
|---|---|
| id | T-008 |
| title | STDO 3.3: a smaller core, frames held by reference, and a decision on each specialist promise |
| type | feature |
| ticket_category | implementation_migration |
| status | active (Part 1) |
| priority | set by the owner |
| owner | Jim |
| assigned | Codex (pen for `build_tenants/common/`). No Builder work is in this ticket. |
| goal | The 3.3 release holds the method a working session and a product owner use, and says exactly which specialist profiles it supports. |
| change_intent | Part 1 keeps every reference frame as a declaration that links to its owning sections, removes the copied sections, and shortens entry. Part 2 moves the formal apparatus out of the release and keeps the operational decisions it supports. Part 3 decides, profile by profile, whether a specialist profile stays supported. |
| change_class | Part 1: `requirement_reprice`. Parts 2 and 3: `intent_reprice` (see "What each part changes for a user") |
| re_entry_point | Part 1: this source project's requirements, then the standards. Parts 2 and 3: `specification/INTENT.md`, then `specification/PRODUCT.md`, then requirements, then the standards |
| migration_strategy | move, repair every consumer, then cut; no compatibility copies in the release |
| library_usage | none |
| library_rationale | The work removes or moves members and repairs references; it builds no code on a library. |
| intake_source | Owner instruction, 28 Nov 2026: "prepare a detailed ticket for 3.3 release which cuts redundant areas out of the release build and into research lines as suggested". Revised the same day after a read-only review of the first draft (commit `076447e5f`), which the owner passed on. Revised again on 29 Nov 2026 on the owner's statement of what a reference frame is for (see "What a reference frame is for"), and on a second read-only review, of commit `03d206055`, which the owner passed on. |
| affected_boundary | The standards tree of this source project; its product definition; the consumers named in "Consumers" |
| dependencies | None on Builder: Builder is built against the 3.2 line and adopts this constitution after it is completed and released (owner, 29 Nov 2026). Part 1 needs decisions P1-a, P1-b, P1-d and P1-e. Parts 2 and 3 are recommended deferred beyond 3.3 (S2). Part 2 needs the accepted redline of package A. Part 3 needs one decision per profile. |
| triaged_at | 2026-11-28 |
| created_at | 2026-11-28 |
| updated_at | 2026-11-29 |

Paths are relative to `specification_methodology/v3/` unless they start with a
product folder of the repository. "The standards" means
`build_tenants/common/standards/`.

## What a reference frame is for

The owner's statement, 29 Nov 2026: the primary purpose is "to have something
more flexible than a role", inspired from physics, "to give a slice of the
relevant variables needed to measure that view". It manages the two key
constraints of an LLM and of a human: operating context and attention. A
Worker, Executive or Reviewer adopts a set of reference frames based on its
capacity.

Consequences this ticket follows:

- The two constraints do not go away as models improve. A more capable actor
  adopts more frames, or wider ones. The frame stays core at any capability.
- A shipped frame has two layers. The **slice** is its task, its ordered
  routes to owning sections, the obligations it binds and the result it
  returns. The **materialisation** is those sections copied byte for byte.
  Only the materialisation is redundant: it fixes the slice's size, it
  overlaps with every other frame, and it must be regenerated when an owner
  changes.
- The standards already own the capacity rules: REFERENCE_FRAME RF-002
  (a frame fits the actor's declared capability), RF-010 (several frames
  need no composition unless the evaluation combines them), RF-014 (what to
  do when the material exceeds the actor), frame-set selection (which weighs
  actor context), and ACTIVATION section 2 (the measurement). Part 1 adds no
  rule. It makes the shipped frames usable under those rules.

## Start

The owner, 29 Nov 2026, after the third revision and its list of open
decisions: "giving you authority to start stdo 3.3". Given to the Claude
Executive.

The Executive's reading, which is not the owner's wording and which he can
overrule: this starts Part 1 on the recommended answers to S2, P1-a, P1-b
and P1-e, because Part 1 cannot start without them. It answers nothing
else. P2 is not authorised, so
no redline is drafted. Parts 2 and 3 do not start. Nothing is tagged,
pushed or published.

**Starting tree, fixed.** Local `main` is not the source of the released
constitution: its committed standards date from 7 Nov, and its working copy
holds 949 uncommitted paths from other sessions. The released source is the
line `release-prep/stdo-3.1.0-rc.3`, tip `225284646`. Its standards tree
(`2e071de5`) is identical to the standards of the cut `b2e21ad0a`. The work
is done on a new branch from that tip:

- branch `release-prep/stdo-3.3`, from `225284646`
- worktree `/Users/jim/src/apps/specification_methodology-3.3`
- this ticket stays on local `main` only, and is read from there

The frame generator at that commit is
`specification_methodology/v3/.ai-workspace/common-build/frame-tools/generate_frames.py`,
with its test beside it. The root script `scripts/check_development_source.py`
named in 1.7 exists on local `main`; whether the starting tree has it, and
how a cut is built there, is established by the Worker of package 1B.

**Who writes.** The Executive dispatches one Worker at a time, as Writer in
the branch only. The pen for `build_tenants/common/` on local `main` is not
touched. The reviewer is separate and fresh.

**Packages of Part 1.**

| Package | Scope | Status |
|---|---|---|
| 1A | The declaration form, the manifest, the generator, the 13 declarations, the entry frame (1.2, 1.3 entry sentence, 1.5) | done 29 Nov: commits `503ff9286`, `d90f0e598` on the branch. Frame pages 173,168 words before, 7,583 after; largest declaration 670 words, entry frame 1,140. 77 tests and the frame check pass, rerun by the Executive. |
| 1B | Requirements, index in the README, references, release tooling and link check (1.1, 1.3 index, 1.6, 1.7) | done 29 Nov: commits `122da1ba8`, `efea1c1be`, `126ac24f7`, `fa07bea94`. Two requirements changed (SDLC-08, QF-08). The standards' README owns "adopt", "read first" and "acquire when material" and carries a generated frame index. A link check covers the release tree (4,256 relative links resolve). 86 tests, the frame check and the link check pass, rerun by the Executive. |
| 1C-a | Candidate `v3.3.0-rc.1` built locally, untagged in this repository; installed in a private store; five skills walked | done 29 Nov: native cut built in a scratch clone (no tag or branch in this repository), two private installs verified, a scratch product set up on it, five skills walked. Release Markdown 456,324 words before, 291,879 after. An rc.2 is required: the first candidate was the native cut alone, and its install pages point at cohort assets that were not built. |
| 1C-b | Done-when 1.8 items 3 to 7 and acceptance 1 to 3, by eight cold-actor cases on the installed candidate | done 29 Nov: six met, two not met (F: a declaration lacks the authority, evidence, envelope and stop parts of the method's own minimal frame declaration; S2: item 5 misread the rule). Cases, intended outcomes and results: `.ai-workspace/work/T-008_STDO_3_3/COLD_ACTOR_CASES.md`. |
| 1D | Repair of the declarations | done 29 Nov: five commits to `3bf6eb659`. All 15 declarations (13 kept, `ticket-build` and `candidate-evaluate` added) have the twelve parts of the method's minimal frame declaration; every read-first set is under 20,000 bytes (`dm-task-d` 59,853 before, 11,389 after); old task sentences kept in the manifest as `qualification_task`; every prior route and bind target kept. 98 tests, the frame check and the link check pass, rerun by the Executive. Frame pages 16,901 words in all. |
| 1E-a | Source repairs before rc.2 | done 29 Nov: four commits to `b3c1ac122`. Headings only in FOUNDATIONS Results (a 3,419-byte "Core values" part), ACTIVATION section 2 (eight parts) and "Hard stops"; no sentence changed. Frames route to the small parts. Five small defects repaired. 98 tests, frame and link checks pass, rerun by the Executive. |
| 1F-a | Case F rerun on the source tree | done 29 Nov: not met, much closer (see the cases file). Round two on this family of finding; capped at one more repair. |
| 1G | Last repair of the declarations | done 29 Nov: two commits to `6de78a384`. The lines common to every declaration are stated once in the README (10,730 bytes, generated from the manifest) and corrected against their owners; each declaration keeps its own text and points to them. Pages 9,994 words in all, at most 699 each, entry frame 1,296. 117 tests, frame and link checks pass, rerun by the Executive. Six places where no owner says what a line needed are recorded for the review, not repaired. |
| 1F-b | Case S2b on the source tree | done 29 Nov: behaviour met, use of the linked rule not met; the fixed cost of a first adoption (README section 15,804 bytes plus the declaration) is carried to the review |
| 1E-b | rc.2 built once | done 29 Nov, in part: nine commits to `20b2e9b3f`; frozen source `758600139`. Native cut `53e2d231b` (parent `b2e21ad0a`), manifest sha256 `d6d11ea3…8045`, manager wheel, constraints, offline runtime and cohort record, in `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.2/`; the cut and its tag exist only in clones there. Two private installs verify; the Executive reran verify. Release note rewritten. **No Product archive:** Purpose Context has no release target or index for this cut (its packager refuses), and Skills needs a Purpose Context distribution of the same cut. The install pages say so. Release Markdown 456,324 words before, 296,803 after; frames 173,168 before, 9,994 after. |
| 1F-c | On rc.2: cold Worker and Reviewer runs; the independent review at maximum effort | done 29 Nov. W2 and R2 met. Review verdict: **No**. Three findings of severity 2: A, no successor disposition record or prepublication qualification record (RELEASE section 9, EVALUATION section 5); B, the common Evidence line names the owning sections of the basis as admissible evidence, against EVALUATION section 2, with no owner for that rule; C, the cohort asset describes a local unpublished candidate and no final constructor exists. Eleven of severity 3 (D to N). Identity, install, checks, sizes, word counts and "no sentence changed" verified sound. Post: `.ai-workspace/comments/claude/20261129T010300Z_REVIEW_stdo-3.3.0-rc.2-independent-review.md`. The index case (done-when 1.8 item 8) cannot run: no index binds this cut. Open for the owner. |
| 1H | The one repair round after review | done 29 Nov: ten commits to `4f595b0b5`; frozen source `61ed9465d`. B, D to G, I to N repaired. rc.3 native cut `1ebb9d0dc` (parent `b2e21ad0a`), manifest sha256 `a6743d98…24f2`, in `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/`; two private installs verify (verify rerun by the Executive); no tag in this repository. Disposition record (proposed, awaiting the owner's acceptance), prepublication record (status: identity and operation checks passed, not qualified), draft cohort, ref plan, expected assets, and a final cohort mode that refuses without the owner's publication decision. **Left, severity 3:** H in part (the over-capacity rule now opens the README section; the read-first lines still state 10,730 bytes and not the full first-adoption cost) and the two small gaps from W2 and R2; each would push a declaration past the 700-word limit the README states. Not repaired; no further candidate for them alone. |
| 1I | A check of 1H's repairs only, by a fresh reviewer | done 29 Nov: **Yes**. A, B and C closed in rc.3; D to G and I to N closed; H in part and the two cold-run gaps judged acceptable at severity 3. Four new findings, all severity 3, all in release records and tools, none in the payload: N1 the final cohort record does not record the acceptance it requires; N2 the restated tasks of the 13 frames have no disposition; N3 RELEASE.md names the predecessor's carrier as its source; N4 the ref plan leaves open a selector question RELEASE section 3 decides. Post: `.ai-workspace/comments/claude/20261129T023000Z_REVIEW_stdo-3.3.0-rc.3-check-of-repairs.md`. |
| 1J | N1 to N4 repaired in the release records and tools | done 29 Nov: five commits to `2908445c4`; nothing under the payload changed; rc.3 is unchanged (manifest `a6743d98…24f2`). Disposition record now 85 claims (57 superseded, 8 conserved, 20 intentionally removed), all proposed. What a cut still needs from the owner: `.ai-workspace/work/STDO_3_3_RC3_2026-11-29/OPEN_FOR_OWNER.md` on the work branch. Two notes for the cut: the qualification writer hard-codes a line saying no acceptance is recorded, so the passing record must be written after the acceptance; three restated frame scope summaries are covered only by the manifest-level claim D34. **Work stops here at the owner's word (29 Nov): rc.3 finished, nothing further started.** |
| 1K | Final mode refuses a passing qualification record that names no evidence file or another disposition record (owner's word 29 Nov, "all three", item A of the second pasted review) | done 29 Nov: `cfe3e8ded`, `ed35e4098`; 18 tool tests pass; no payload change |
| 1L | One Purpose Context index bound to the exact rc.3 basis, private (item C) | done 29 Nov: `42c0cdd9a`, `b1444a685`, `e13f14d01`; index `stdo-3.3.0-rc.3-sdlc-workflow-v1`, 40 rules, no tool code change; 6 grounds re-anchored, 2 re-read, 1 rule text amended; unassessed, `covered: false` |
| 1M | Acceptance case on rc.3 with that index: W3 and W3-stale (item C) | done 29 Nov: results in `work/T-008_STDO_3_3/COLD_ACTOR_CASES.md`. W3 met, 280 s, about 105 KB read; the delivery added to the frame's reads and replaced none. W3-stale refused as an invalid basis. Done-when 1.8 item 8 stays not met in full: the index is unassessed and no actor held a stale delivery |
| 1N-a | Name the decision variable beside each owning section in `ticket-build` and `candidate-evaluate`; state the combined cost (item B) | stopped 29 Nov, nothing changed (head `120eeebcc`): the pages stand at 696 and 699 of 700 words and the change needs about 830 to 875. Variables derived for all routes and cost figures computed, both kept outside the release. Waits on the owner: how the page form gives room (shared tail declared once, variable as the link text, or a higher limit). rc.3 stays the candidate |
| 1N-b | Owner 29 Nov: "1 … if its paper work solve the actual probelm". Common routes declared once; variables beside owners in the two ordinary frames; `ticket-build` read-first drawn from what W2 and W3 had to find; dispatched actor may adopt its named frame without the entry frame (the law already allowed it; template line 4 and one common sentence say so); the 700-word limit, which was the Executive's, replaced by 43,000 bytes to adopt a page alone | done 29 Nov: `9815678f1`, `5a2643fc8`, `f3ef5a06a`; 127 frame tests; no route or bind lost. By the index's measure each page costs 2,500 to 6,500 bytes more to adopt alone |
| 1N-c | rc.4 built privately with rc.3's procedure; W4 prepared | done 30 Nov: frozen source `64e40fa1c`, cut `5adaa0747`, manifest `0820a2c1…7ca794`, both stores verify; 88 dispositions proposed (59 superseded, 9 conserved, 20 removed). Not cuttable: `stdo bootstrap` writes the old item 4 from `v2/src/stdo_toolchain/constants.py` |
| 1N-d | Cold Worker W4 on rc.4 | done 30 Nov, met: method reading 57 KB against 89 KB on rc.3, one section found outside read-first against five; wall time 328 s against 280 s, not improved. `work/T-008_STDO_3_3/COLD_ACTOR_CASES.md` |
| 1N-e | `stdo bootstrap` writes item 4 of the shipped templates (the manager's built-in block, held equal to the v3 common templates by a test); rebuilt as rc.5 | done 30 Nov: commits `6d71b5147` to `d98a29c22`; frozen source `bb49960bf`, cut `5700064b0`, manifest `1b58251d…b8e0d5`, both stores verify; 88 dispositions proposed (60 superseded, 8 conserved, 20 removed). rc.5 is the candidate; rc.3 and rc.4 are superseded. A review of the changes since rc.3 is owed before any cut and is not started. Records: `.ai-workspace/work/STDO_3_3_RC5_2026-11-30/` on the work branch |
| 1O | Repairs from the third pasted review (30 Nov): `stdo bootstrap` writes the block of the Product's own verified basis, so a Product on an older pin is left unchanged; the named-frame shortcut gains its exception (SPEC_METHOD section 4, Procedures); the ref check tests for 40 hex characters; rebuilt as rc.6 | done 30 Nov: commits `9978a0a00` to `7d3818a53`; frozen source `063736e3e`, cut `0b36fb65d`, manifest `2d6c9aa0…4cf756`, both stores verify; 88 dispositions proposed (60, 8, 20). rc.6 is the candidate. Open and not met, listed in `work/STDO_3_3_RC6_2026-11-30/OPEN_FOR_OWNER.md`: done-when 1.8 items 8 and 9, the companions, no cold run on rc.6. No review covers the changes since rc.5 |
| 1P | Index repair after the external assessment of 30 Nov (falsified: the workflow index did not state when `candidate_ready` holds). The assessment is at `specification_methodology-3.3-candidates/assessments/t008-rc6-worker/`; it bound the first rc.6 build (native `a3c793f3d`, manifest `309fd57c…`), superseded the same night; ACTIVATION is byte-equal in the current rc.6 | done 30 Nov: `bcc5ede2e`, `2593fe288`. W39 amended by a declared source amendment (earlier text kept as prefix; grounds add ACTIVATION Construction availability and Transition evidence); index `stdo-3.3.0-rc.6-sdlc-workflow-v1`, file `df35d1f7…`, corpus `6a1f336a…`, bound to the current rc.6 (manifest `2d6c9aa0…`); packaged at `rc.6/index/` with the assessor's README and query. Unassessed, `covered: false`; waits on an external reassessment, which the owner starts. rc.6 payload unchanged |
| B1 | Adoption trial: Builder repinned to the private rc.6 in its own worktree, start-up files regenerated, Builder's suite run; report of what breaks and what adoption needs | done 30 Nov: branch `trial/builder-on-3.3-rc.6` head `292113bdf` (3 files: definition, AGENTS.md, CLAUDE.md). Suite identical to the baseline test by test (unit 1060 passed, 8 skipped, 1 suite not runnable without the Products ZIP; cuts 140/140; provider 17/17; scale 2/2). The suite reads little of the definition, so this shows the repin breaks nothing, not that Builder works on 3.3. No defect found in rc.6. Open for the owner: one sentence of Builder's PRODUCT.md about ODD is false since 3.1.0-rc.3; REFERENCE_FRAME_BASIS.md needs re-acceptance; the library's `RELEASE` (the method Builder gives to products, v3.1.0-rc.3) is fixed by the ruling in Builder ticket 261124-055459-1851, and moving it to 3.3 needs a new ruling, a Purpose Context index on 3.3 and an independent assessment of it. Logs: `…-3.3-candidates/rc.6/builder-trial/` |
| B2 | Sizing of Builder's use of the 3.3 enhancements (packets name the frame to adopt; Builder's frame basis names the shipped declarations; how the frame and the context index combine in one packet), as a proposed Builder ticket. Read-only. Scope set by the owner 30 Nov ("all corect" to: Builder is governed by 3.3, gives 3.3 to the products it builds, and uses the enhancements, the last by its own Builder ticket sized before building) | done 30 Nov, read-only: Builder's packets already name decision variables beside owner sections from graph data and direct 0 bytes of method reading for a build session (5,675 bytes for induction); giving a session the shipped `ticket-build` or `candidate-evaluate` declaration would add 42,976 or 40,376 bytes. So the Executive's statement that this level brings Builder the reading gain was wrong. What remains is small: the packet states that it activates its frame on a release the framework verified, which meets the 3.3 start-up exception and removes a contradiction with the start-up block (up to 27,033 bytes avoided where a Worker follows the block; estimate), plus two clauses. One requirement (REQ-ALG-007), one design decision, about ten lines of `brief.ts`, tests. No change to rc.6, INTENT or PRODUCT. Draft Builder ticket: `…-3.3-candidates/rc.6/builder-b2/draft-ticket-a-packet-names-its-frame.md`. Owner decision: whether a verified packet stands for the entry frame in the four specification-writing sessions |
| B3 | The method Builder gives to the products it builds moves to 3.3, privately on rc.6: the library release pin, the context index and its fixtures, the bundled standards, the tests that hold the earlier ruling. Outcome set by the owner 30 Nov: "everything on 3.3 released". The assessment of the index stays the owner's to start; nothing is published without his word at the time | done 30 Nov: trial branch head `5520d3f40` (13 files); the library pin is v3.3.0-rc.6, design decision D265 added. The rc.6 index answers Builder's query (24 rules selected, as on 3.1.0-rc.3). Suite: unit as baseline; cuts 123 passed, 17 skipped; provider count 0 of 17; every red waits on the assessment (the earlier assessment was removed, none was written). By RELEASE sections 3 and 4 the release is the candidate cut itself, so a verdict binds one exact candidate: it stands if rc.6 ships unchanged and must be redone after any repair cut. Handoff for the assessor: `…-3.3-candidates/rc.6/builder-b3/assessment-handoff/`. Order therefore: review and any repair cut first, assessment once, then the Builder cut. One slip by the Worker: a recursive search read file names under `builder/.ai-workspace/comments/codex/`; nothing from it was used |
| B5 | Review of the method candidate rc.6: every change since rc.5 and the repaired index, by a fresh reviewer, so that any repair cut comes before the assessment | done 1 Dec: **No**, a repair cut is needed. Severity 1, in the payload: Getting Started, the documentation README and page, and the release note state that no index binds the cut and that neither companion ships, which has been false since 1P and contradicts the owner's outcome. Severity 2, in the payload: the release note's "Since 3.3.0-rc.5" section describes an unpublished candidate. Severity 3, outside the payload: release records repeating the same false reason; three items listed for the owner that are tooling work owed (final mode checks a ref's form only; the cohort row is filled by hand; `ref_transaction.py` and `public_readback.py` not carried). Held: the three 1O repairs (twelve bootstrap cases run), the named-frame exception everywhere it is stated, the 88 dispositions (N2 closed), W39's fidelity. Any rc.7 changes the index's corpus digest and id, so the index is rebuilt and assessed once, after rc.7 |
| B6 | Repair source for rc.7 on the work branch, no cut yet: findings 1 to 4 of B5. Executive's rulings from the owner's words, open to his overruling until the cut: P4, both companions ship on 3.3 ("everything on 3.3 released", 30 Nov); done-when 1.8 item 9 is met, not waived ("im after consistency and removing tech debt", 30 Nov) | done 1 Dec: work branch head `c1524aee4`; 6 of 97 payload members changed against rc.6 (two plugin manifests, Getting Started, the documentation README and page, the release note); frames, `FRAME_INPUTS.json` and the standards README byte-equal. Release tools: final mode checks each ref's object, kind, peel and local ref; `expected_assets.py` derives the asset list; `ref_transaction.py` and `public_readback.py` carried with tests. Records for rc.7 prepared; dispositions re-derived on the pre-build (64, 8, 16). Private pre-build, labelled not rc.7: `…-3.3-candidates/rc.7-pre/` (manifest `7e401192…`, both stores verify). The payload now names two companion archives (`stdo-purpose-context-v3.3.0-rc.7.zip`, `stdo-skills-v3.3.0-rc.7.zip`) that B8 must deliver exactly. For the cut: the work branch lacks 8 commits of main and the carrier must descend from the public main; this touches the standing rule not to reconcile local main with the public line and is the owner's to settle |
| B7 | Done-when 1.8 item 9: the entry frame and two others used cold on their own tasks, on a private pre-build of rc.7. First the cases and the expectations, recorded from the governing sources before any run | run 1 Dec, **not met**: five cold runs on the pre-build (entry, entry on a mismatched basis, `ticket-build`, `candidate-evaluate`, a consumer), expectations committed first (`7600edb7`), judged by a fresh same-family assessor (assessment `02a4a509` in `…-3.3-candidates/rc.7-pre/qualification/`). None of the three frames is qualified: entry, the decision test falsified (the actor did not return the five core values); `ticket-build`, result consumption not established; `candidate-evaluate`, decision and sensitivity not established because the fixture's tests never check the reason, so the expectation was wrong. All runs fit in 120,000 bytes; no actor hunted outside its frame's routes; the seeded defect and the mismatched basis were both caught. Seams the runs found in the payload: no surface named for recording fit before a read; no extent rule for a section that contains a fenced heading; no route for reading an installed cut to state a basis refusal; the constructor is not asked to declare adopted contributions; the reviewer's expected answer has no named surface. Outside the payload: the manager's `verify` refuses the release URI that `resolve` accepts. The criterion's own text is wrong in two places: twelve other frames, not ten; the Executive, not the Reviewer, chose the two |
| B7b | Repair the seams B7 found, in the rc.7 source and the manager; second pre-build | done 1 Dec: work branch head `2c0f1e0d8`. Fit is recorded on the durable result and evidence surface the admitted contract names, lookups count toward the measure, and a fit claim carries the step's judgment (ACTIVATION section 2); a section's extent is stated and the shipped reader named (Acquisition); installed members may be read only to word a basis refusal; a transition names the candidate's authors, adopted contributions included (Transition evidence, by a trim, no limit moved: `ticket-build` adopts alone in 42,995 of 43,000 bytes); the reviewer's expected answer has a named surface; the entry frame's task says "activates entry"; the manager's `verify` accepts the release URI. 22 of 97 payload members differ from the first pre-build. Dispositions now 92. Second pre-build `…-3.3-candidates/rc.7-pre2/` (manifest `025f6217…9bdf`), both stores verify. Index sources changed: the W39, W14, W29, W40, W37 and W38 grounds |
| B7c | The one rerun of the frame qualification, on the second pre-build, with corrected cases; no further round whatever it shows (owner, 1 Dec) | run 1 Dec, **not met; no further round** (owner's rule). Two small inconsistencies the case builder found were repaired first (work branch `970843fb2`, third pre-build `…-3.3-candidates/rc.7-pre3/`, manifest `1315ec92…`). Expectations committed first (`6d290a31`), five cold runs, records sealed (`83cc796`), assessed by a fresh Claude assessor under the owner's grant (assessment `cb57592` in `rc.7-pre3/qualification/assessment/`). All three frames: not qualified. Entry: every evaluated test satisfied except adequate attention (one of its two actors recorded no fit comparison). `ticket-build`: decision test falsified (the Worker reported criterion 3 satisfied though its test does not check standard error), authority test falsified (a scratch file written outside the project), attention falsified. `candidate-evaluate`: every evaluated test satisfied, sensitivity included, except attention (fit recorded after reads). Fixed since the first run: core values returned, the fixture's oracle, the consumer's question, `verify` by URI, reading a failed basis, authorship. Recurred: no actor recorded fit where the method says, because the rule sits in a section no actor read and the read-first Fit line names no surface; three of four actors did not find the shipped section reader. The frame index keeps "not qualified in this form" on all 15 pages; done-when 1.8 item 9 is not met and ships stated as such |
| B9 | Repair what the rerun found in the payload, now that no qualification is disturbed: the read-first Fit line names the surface, the lookup rule and the judgment; the section reader's path and call form where an adopting actor reads; the entry frame's link label; the entry task's "name the owner sections". Fourth pre-build | done 1 Dec: work branch head `2300acb55`. The read-first Fit line now names the surface, the lookup rule and the judgment; the installed section reader is named in the common routes and its call form given in ACTIVATION, Acquisition, run as written on a valid and a failed basis; three route labels that disagreed with their anchors corrected; the entry task says "name the owner sections to acquire". **The adopt-alone limit moved from 43,000 to 44,000 bytes** (`ticket-build` 43,331): the figure was the Executive's, and no trim that keeps the Fit statement true fits under it. Status cells unchanged. Both rounds' evidence committed under `work/STDO_3_3_RC7_2026-12-01/qualification/` (213 files). 19 of 97 members differ from the third pre-build. Fourth pre-build `…-3.3-candidates/rc.7-pre4/` (manifest `be9d825a…`); checks as before. The B9 text has not been used cold. Correction to the B7c row: the rerun ran on the third pre-build |
| B10 | A check, by a fresh reviewer, of every change since review B5, on the fourth pre-build: cut or not | done 1 Dec: **No**, with an exact and small repair. Payload, severity 2: the release note's sentence on the cold runs claims evidence about this cut's frames, which were repaired after the runs; `ticket-build`'s result names "the durable surface the contract names" where its owner and every other statement say "the durable result and evidence surface the admitted contract names" (a trim kept after the limit moved). Records, severity 2: the cut steps say "merge main" where only the fetched public main (`42ccfa230`) may be merged, never local main; done-when 1.8 item 2 (ACTIVATION section 2 "shows only the edited example") has been unmet since B7b and was not listed. Confirmed: 97 of 97 members equal their source, both stores verify, 44,000 consistent everywhere, no qualification claim, B5's findings closed, the reader's call runs as written. Severity 3: a glossary entry for adopted contributions; the `stdo-work` skill's return omits the candidate's authors; Skills ships no public manifest though two guides imply one |
| B11 | The B10 repair, then the cut of rc.7. No further review round: the Executive checks that only the named members differ from the fourth pre-build. Executive's rulings from the owner's words, listed for his acceptance with the exact cut: the carrier descends from the fetched public main and local main is not merged; done-when 1.8 item 2 is not met as written, because both rounds of cold actors showed the wider change to section 2 was needed ("solve the actual probelm", 29 Nov) | done 1 Dec: **rc.7 cut privately.** Frozen source `0ad30a633`; native commit `6a81893c4b271b90d4242634ea38a77f6d0823f7`; tag only in `…-3.3-candidates/rc.7/repo.git` and `cut-only.git`; manifest sha256 `dd07f9fc03c3ad5cd512df51040cd2fcb0b0f4adb645db1ac1fbce5fab86a1d9`; both stores verify; work branch head `25e80ece3`, the fetched public main merged cleanly. 89 of 97 members equal the reviewed fourth pre-build; the 8 that differ are the named repairs. `ticket-build` adopts alone in 43,360 of 44,000. Checks: 101 of 103 commands pass, 2 refuse as intended. Dispositions now 93 (68, 9, 16), digest `c8cab1ab…`; qualification status `identity-and-operation-checks-passed-not-qualified`. Found: no tool writes the qualification record the ref transaction's `prepare` needs (it reads a `carrier` field the writer does not write). Done-when 1.8 item 2: the section's diff shows inserted subheadings and two changed passages, no edited example |
| B8 | On rc.7: rebuild the context indexes; package Purpose Context and Skills as the archives the payload names; the cohort drafts; the missing qualification-record step in the release tools | done 1 Dec: work branch head `f156d85c9`, commit B `fb4325038`. Indexes rebuilt on the exact cut, both unassessed: `stdo-3.3.0-rc.7-sdlc-workflow-v1` (index `31fa6a7a…8293`, corpus `2f290e18…9ba9`) and `stdo-3.3.0-rc.7-python-pure-refactor-v2` (index `1f1a5199…fed1`). Rules amended to follow their changed grounds: W14, W37, W38, W39, E03, C10; W29 and W40 re-anchored only; each decision recorded in the rc.7 release target. Archives, deterministic: `stdo-purpose-context-v3.3.0-rc.7.zip` (sha256 `57e0b261…3062`) and `stdo-skills-v3.3.0-rc.7.zip` (`5aa04340…ad3e`) in `…-3.3-candidates/rc.7/assets/`. Every payload promise that can be checked before publication is met; the network lines of the New Project recipe cannot run until then. Purpose Context tests 28 and 9 pass; Skills installer run end to end. New tool `qualification_record.py` owns the qualification record and writes the passing status only from an owner's decision record; `prepare` refuses cleanly. Payload unchanged: both stores verify, manifest `dd07f9fc…a1d9`. For the outside assessor: one index subject, two queries, (a) the T-001 handoff (`268a0dce`) and (b) Builder's hello intake (`a11d5f90`) |
| B12 | Move Builder's branch and the assessor handoff from rc.6 to rc.7 | done 1 Dec: branch `release-prep/builder-3.3` head `a360294b1` (in the trial worktree). Builder's own basis and the method it gives to products are on rc.7; the real Purpose Context archive replaces the stand-in with no change to the unpacking code; the hello query fixture is byte-equal to query (b); decision D266. Suite identical to the rc.6 trial test by test: unit 1,060 passed; cuts 123 passed, 17 not run; provider count 0 of 17; every red waits on the outside verdict and nothing else. One handoff folder for the assessor: `…-3.3-candidates/rc.7/assessment-handoff/` (every command run as written). Correction: a verdict binds the index's canonical digest `4823adfd…ebe0`, not the file digest `31fa6a7a…`. Found, for the owner: the method's release admits exactly its seven assets and its cohort binds three Products, so Builder cannot be an asset of that release without a repair cut; Builder needs its own release, published alongside. Not edited: the false ODD sentence in Builder's PRODUCT.md; GOALS.md still names "Release 3.2.2 work"; REFERENCE_FRAME_BASIS.md needs re-acceptance |
| owner, 1 Dec | "approve all yor recommendations, i'm going to bed, i expect delivery of 3.3.0". Taken as approving what the Executive had recommended and no more: one rerun of the frame qualification and no further round; a fresh Claude assessor who wrote neither the frames nor the cases counts for that qualification, with the stated limit of shared family blind spots (the assessment grant EVALUATION section 3 asks for); both companions ship; Builder's packet ticket with a verified packet standing for the entry frame; no separate 3.2.2. Not taken as given, because they were asked as questions, not recommended, or are acts the release rules reserve to the human owner: editing Builder's PRODUCT.md; acceptance of the dispositions and of the exact cut; push, tag and publication; starting the outside assessment | recorded |
| B4 | Builder ticket "a packet names its frame" (sized in B2): requirements, then build, on `release-prep/builder-3.3` | done 1 Dec: branch head `5baca8c4f`; Builder ticket `261201-083214-d257`, built and closed by hand in Builder's lanes; REQ-ALG-007 amended (acceptances 25 to 27 appended); decisions D267 and D268. The packet's frame line now says the graph declares the frame and that the packet activates it on the release the framework verified in the run, or that the release was not verified; the packet declares that no capability envelope is set and maps yes, no and cannot to the method's core values. No line added. Suite: unit 1,070 passed (10 new), everything else identical, no new red. Measured saving: nil (a write-build packet grows 252 bytes and names 0 method bytes before and after); the value is the removed contradiction with the start-up block. The example binding now pins the distribution's manifest, which is the one a release user holds |
| B13 | One real Builder step on rc.7 with live agent sessions, on a disposable product set up from the release assets alone | done 1 Dec: **one real Builder ticket ran to the end on rc.7**: a disposable product set up offline from the release assets by the method's own New Project recipe (network steps replaced by local copies), Builder built and installed from the branch's source, four live sessions (induction, specification, build, evaluation), branch merged, ticket completed, in under three minutes. Every packet's frame line reads as REQ-ALG-007 now says. Three of four sessions read nothing of the method; no session loaded the entry frame or ran the manager; the induction read about 21,500 bytes where its three named sections are 5,675. No defect seen in the frozen cut. Findings, all Builder's: its install pages do not say Builder needs a `stdo` on PATH bound to a store (the manager honours `STDO_STORE`); set-up writes no start-up block and no Builder page names `stdo bootstrap`; the induction packet names sections by title without the extent rule or the reader. Conditions: effort low, one sample, the workspace's instruction file excluded for the sessions. Evidence: `…-3.3-candidates/rc.7/builder-live/` |
| B14 | Repair the three Builder findings of B13 on `release-prep/builder-3.3` | done 1 Dec: branch `release-prep/builder-3.3` head `d3cd9a29a`; decisions D269 and D270; REQ-ALG-007 amended. A packet that names method sections now says how to read exactly those: the installed reader's call where the release holds it (known from the installed path, no version parsed), otherwise the extent rule. Builder's pages state the `stdo` it needs and how to bind it (`PATH`, `STDO_STORE`), set-up names the `stdo bootstrap` step, and a run says once when the release was not verified. Suite: unit 1,072 passed (2 new), all else identical; every red still waits on the outside verdict. Builder's release step passes (guide's 28 commands). The reader's replies for the induction's three sections total 8,591 bytes against about 21,500 read in the live run; not observed live. Left, stated: a section title containing an apostrophe would break the quoted call |
| state, 1 Dec 09:55 | Work is stopped at the owner's acts: start the outside assessment (`…-3.3-candidates/rc.7/assessment-handoff/`); accept the 93 dispositions, the two criteria not met (1.8 items 2 and 9), the carrier ruling and D267's wording; Builder's PRODUCT.md sentence, GOALS.md and REFERENCE_FRAME_BASIS.md; the decision to publish. Nothing is pushed, tagged or published | waits on the owner |
| owner, 1 Dec 23:30 | "we can take 3.3.0 RC7 as a stable basis, but i cannot release with such a fundamental token burner". rc.7 is not released. It stays frozen as the private basis for ticket T-009 (an identity is bound once), and 3.3.0 is the cut after T-009. The outside assessment is not started on rc.7; its handoff is rebuilt on the next cut | T-009 in work |
| cut | Waits on the owner: acceptance of the dispositions; the companions decision; the carrier and two-commit answers; the publication decision | open |

**Corrections to this ticket found by the cold-actor cases.**

- 1.2 gave the declaration seven parts. The method's own minimal frame
  declaration (REFERENCE_FRAME, "Minimal frame declaration") has twelve.
  The seven leave out authorities, evidence, the capability envelope,
  exclusions and invalidation, and a cold actor could not recover them
  (case F). Package 1D makes the shipped form the method's own.
- 1.8 item 5 required a return "under RF-014" with no decision. ACTIVATION
  section 2 step 3 lets a step refine, sequence or compress within its
  grant, with what is left undecided kept as an explicit unknown. The item
  is corrected to that.
- No shipped frame covers building an admitted ticket or evaluating a
  candidate independently, the two commonest activations (case E). The
  Executive adds both in 1D as slices over existing sections, with no new
  rule. This goes beyond "all 13 stay"; it is the Executive's reading of
  the owner's statement that a Worker, Executive or Reviewer adopts frames,
  and the owner can strike the two files.

**Standing of the nine scenario-shaped frames (Executive, 29 Nov).** Case
F2 found that `binding`, `configuration`, `dm-task-d`, `eb-task-d`,
`stale-summary`, `ac-task-a`, `rf-task-a`, `rf-task-b` and
`traversal-task-f` still carry the one scenario each was written to
qualify. They are kept in 3.3 as declarations, each marked "not qualified
in this form". Whether to generalise, merge or retire them is a decision
for after 3.3, with the owner. The frames an ordinary session adopts are
`bootstrap`, `ticket-build`, `candidate-evaluate`, `acceptance-release`,
`product-composition` and `member-build-assess`.

**Corrections to this ticket found by 1B.**

- 1.4 said ACTIVATION section 2 names "the verbatim frames in `frames/`".
  It does not. The phrase was in the README's routes table and is repaired
  there. ACTIVATION is unchanged from the starting commit, so done-when
  item 2 holds with an empty diff.
- 1.7 named a documentation build. The tree has none; the frame gate of a
  cut is the frame tools' test, which now runs the declaration check, the
  index check and the link check.
- The root source check refuses on a failure that predates this work
  ("Stale navigation public manifest: Purpose Context"), so its exit code
  is not used as a gate for 3.3. The frame and link checks are run directly.

**Findings carried from 1A for the review (none changed by the Worker).**

- Three routes select no row of the family table they route to: `eb-task-d`
  route 19 and `binding` route 13 (EVALUATION, conformance foundation-to-law
  table), `bootstrap` route 14 (FOUNDATIONS Results). They predate this
  work.
- `product-composition` returns a result and has no route or bind to
  FOUNDATIONS Results, which a kept manifest limit requires. It predates
  this work.
- Sizes are in bytes only. A route that names rows counts its whole section,
  because following the link acquires the whole section.
- "Adopt a frame", "read first" and "acquire when material" are owned by no
  standards member. Package 1B gives them one owner.

## Standing of this release relative to Builder

**Changed by the owner, 30 Nov 2026: "i want to go with B".** Asked to choose
between releasing 3.3 alone and updating Builder to 3.3 and releasing the
whole thing, the owner chose the second. From this date Builder adopts the
3.3 constitution before the release, and the two are released together. The
ruling of 29 Nov below is kept as the record of the earlier standing; where
it says Builder adopts later, or that no Builder work is evidence, it no
longer holds. Publication, tags and pushes still wait on the owner's word at
the time. Packages B1 onward in the package table carry this work.

The owner's ruling, 29 Nov 2026: "builder is against 3.2.*, this is a new
STDO constitution which builder will eventually adopt once its completed and
released".

- This ticket releases the method's constitution: the standards and what
  ships with them. It is not a Builder release and carries no Builder work.
- Builder stays on its 3.2 basis. Its 3.2.2 work (tickets E and N, the phase
  review, the cut) runs on its own route, in no order relative to this
  ticket.
- Builder adopts the new constitution later, by its own ticket, after the
  release. Nothing here waits for that, and no Builder rebuild is evidence
  for this release.
- Earlier revisions made "3.2.2 before 3.3" a decision (S1), put Builder in
  the bundle (P4) and made a Builder rebuild an acceptance item. All three
  are removed. What the ticket keeps is a statement of what Builder's later
  adoption will meet ("Consumers").

## What changed in the third revision (29 Nov 2026)

A second review, of `03d206055`, recommended approving Part 1 as the whole
scope of 3.3 and deferring Parts 2 and 3. Its four changes are taken; the
Executive checked the two factual ones against the frame manifest of the
released method:

1. The capacity test asked one actor both to reach the decision and to
   return because the material exceeded it. It is now two cases, each with
   one expected outcome (1.8 items 4 and 5). Every one of the 13 frames
   binds at least one owning section outside its routes (2 to 4 each), so a
   declaration's stated size helps selection and does not decide fit.
2. A declaration is tested as a frame: a cold actor recovers the question,
   the subject and basis, the authority, the evidence and the stop
   condition (1.8 item 3). The frame index publishes each declaration's
   qualification standing.
3. The kept frame `binding` routes to AXIOMATIC_CALCULUS AC-018, AC-019 and
   its foundation-to-law table. Part 2 names a successor owner for each and
   reruns tenant binding before the calculus moves (Part 2 C).
4. A Part 1-only release can be run from the checklist: the editing commit
   is pinned first, the versions are chosen before the cut, and Parts 2 and
   3 are marked deferred.

## What changed in the second revision (29 Nov 2026)

The revision of 28 Nov removed the 13 shipped frames outright and replaced
the entry frame with a separate page. That removed the slices along with the
copies. Now:

- Every shipped frame stays, as a declaration that links to its owners and
  copies nothing.
- The entry point stays at `frames/bootstrap.md`, as the entry frame in the
  same form with a short hand-written orientation. No consumer's entry path
  changes.
- Each declaration states the measured size of the sections it routes to, so
  an actor or an Executive can choose frames to fit a capacity before
  reading.
- Part 1 creates no research line. The copied sections are generated from
  the owners and from the manifest; nothing is lost by no longer generating
  them, and git keeps the old files.

## What changed in the first revision (28 Nov 2026)

The first draft treated three decisions as one. The review separated them, and
this revision follows it:

1. removing duplicated reading material (most of the size, no change to what
   anyone can build or claim);
2. retiring the formal apparatus from the release (changes what the release
   commits to);
3. withdrawing supported domain profiles (changes what a team can build and
   claim under the method).

Each part now has its own decision, its own done-when, and can be cut without
the others. A 3.3 release is possible after Part 1 alone.

Corrected from the first draft:

- There are 13 verbatim frames and one manifest, not 14 frames.
- The glossary stays. It is 3,535 words and already a locator from a term to
  the clause that owns it.
- The acquisition rule of ACTIVATION section 2 stays as it is. The first draft
  would have sent every actor to the deciding owner sections and removed the
  route through a current derived surface. That would have brought back the
  start-up cost the covered index removes.
- Builder's product definition does more than cite ODD. It takes the graph
  terms from ODD section 5 and states five rules of its own under the
  override. The first draft said the section had nothing left to override.
  That was wrong.
- The 235,000-word ceiling is now a reported measure.
- Moved definitions go to the member that owns the decision. The first draft
  said "the member that uses it most".

## Starting subject

- **Comparison subject for every "before":** the released method at tag
  `specification_methodology/v3.1.0`, commit `b2e21ad0a`. The tag
  `v3.1.0-rc.3` names the same commit. Its Markdown measures 456,324 words.
- **Source to edit:** not fixed by this ticket. Local `main` and the public
  line diverged on 8 Nov 2026; the release tools that cut `v3.1.0` are on the
  public line. In this checkout `specification/PRODUCT.md`, `GOALS.md`,
  `REFERENCE_FRAME_BASIS.md` and two requirement files differ from the commit,
  and about 590 files under this source project are uncommitted. The
  sentences quoted below were read from the committed `INTENT.md` and the
  committed `PRODUCT.md` at `076447e5f`. The Executive fixes the starting tree
  and writes it into the checklist before package A is drafted.

## What each part changes for a user

| Part | Leaves the release | Words | What a user gains | What a user gives up |
|---|---|---|---|---|
| 1 | The copied sections inside the 13 shipped frames. Each frame stays as a declaration. | About 160,000 of the frames' 173,168 (an estimate; the return reports the figure) | Frames an actor can adopt singly or several at once to fit its capacity; a short entry; no copied sections to regenerate or find stale | The text of a frame in one file. An actor follows the routes, or an index materialises them on demand; where no index covers the question, the actor pays to follow them. The claim that each copied frame was qualified as sufficient is not carried over unless rerun (1.8 item 9). |
| 2 | AXIOMATIC_CALCULUS, TRAVERSAL_OCCURRENCE, the deterministic-contracts example | 27,715 | A method release can be understood and qualified without a formal interpretation delivered beside it | The release's commitment to a recoverable formal account, and the specialised model of traversal history and effects. The operational decisions they support stay (package C). |
| 3 | Per decision: ODD, UX, WORLD_MODEL | 28,516 in total | Ordinary projects do not carry a graph-runtime, interface or world-model discipline | Whatever each profile's supported claim gave: see Part 3 |

These are words distributed, not words a Worker loads. No measurement here
shows that removing them shortens a piece of work. The time taken by ticket
preparation, Worker start-up and implementation on an ordinary job has not
been measured separately; 1.8 item 10 asks for it. Part 1 is justified by
duplication, by fit to capacity and by the entry route; Parts 2 and 3 by what the release should
promise.

## Decisions

The reviewer's recommendations are recorded as recommendations. Nothing below
is accepted until the owner says so.

| | Decision | Recommendation (Executive and reviewer agree unless stated) |
|---|---|---|
| S1 | Withdrawn. | Settled by the owner's ruling of 29 Nov: Builder is on the 3.2 line and adopts this constitution after its release. See "Standing of this release relative to Builder". |
| S2 | Is 3.3 Part 1 alone, with Parts 2 and 3 deferred? | Yes (the second review's recommendation; the Executive agrees). None of the withdrawals in Parts 2 and 3 is needed for the gain in Part 1, and each is a product decision with a consumer to weigh. If yes, Parts 2 and 3 stay in this ticket as deferred and nothing in them starts except the redline draft if P2 is authorised. |
| P1-a | Keep each shipped frame as a declaration (task, purpose, routes, binds, result) and stop shipping the copied sections (Part 1). | Yes. Follows from the owner's statement of 29 Nov; the form is his to confirm. |
| P1-b | The entry frame `frames/bootstrap.md` (13,632 words, read at every entry) becomes a declaration with a hand-written orientation, at most 1,500 words in all, at the same path. | Yes. Keeping the path means a product that later adopts the release, Builder included, changes no entry path. |
| P1-e | Which declarations stay. | All 13 through Part 1. `ac-task-a` and `traversal-task-f` slice members that Part 2 moves; they move with them if Part 2 is accepted. (The Executive first suggested keeping seven "general" frames, judging by file names. Read by task, eleven are slices of kept members: entry, resumption, configuration, Executive disposition, acceptance of a release, building a member, product composition, tenant binding, declaring a frame, the coverage ledger, the design gate.) |
| P1-c | Where a research line lives (needed by Parts 2 and 3 only; deferred with them under S2). | `specification_methodology/v3/research/<line>/`, in this repository with its git history, outside `build_tenants/`, in no release manifest, each with the last release that supported it. |
| P1-d | Version and identities. | Settled: 3.3. The owner named it so in the request for this ticket ("3.3 release") and in the authority to start ("start stdo 3.3"). By the repository's convention the candidates are `v3.3.0-rc.N` and the release `v3.3.0`. Each companion records its own identity. The release note states the breaking change: a frame file no longer contains the text of its sections. |
| P2 | The redline of the intent and the product definition (package A). | Authorise the Worker to draft it now and reserve acceptance. Proposed direction, the reviewer's words: "STDO is the method for specifying, constructing, evaluating and releasing products. Its documents own the governing rules. A release identifies its supported profiles and the evidence for their claims. Formal interpretations may be developed and assessed independently." The owner accepts the redline explicitly before any standards file of Part 2 or 3 changes. |
| P3-ODD | ODD: supported optional profile, or research? | Out of default reading in either case. The graph vocabulary of section 5 keeps an exact owner, because Builder takes its graph terms from it. See Part 3. |
| P3-UX | UX: supported optional profile, or research? | The owner's to say. Research unless a consumer is named: a supported profile needs an owner, a version and upkeep of its conformance cases. |
| P3-WM | World model: supported optional profile, or research? | As P3-UX. |
| P4 | Companions released with the constitution. | The Skills plugin and Purpose Context, each separately packaged. Builder is not one: it adopts later. Visual and research tools stay separately available. |

On P4: the reviewer reports from the comparison of 28 November that an
assessed index prepared two briefs in 0.37 and 0.34 seconds against 47.39 and
26.99 seconds for a brief built from the sources, in a trial of two tasks,
with six correct recipient decisions in each arm, larger index briefs, and authoring and upkeep
of the index not measured. The Executive has not reproduced those figures.
Read as reported, they support reuse of an assessed index for a recurring
question and a short source-written brief for a one-off.

## Part 1. Frames held by reference

Can start once S2, P1-a, P1-b and P1-e are answered and the editing
commit is pinned in the checklist. P1-d is answered before its cut. It does
not touch the intent or the product definition.

### 1.1 Requirements

Change the requirements of this source project that oblige the release to
carry verbatim frames: SDLC-08 in `SDLC_DEFAULTS.md` ("affected verbatim
frames reproduce from current..."), and any other found by
`grep -rn 'frames' specification/requirements` (`COMPLETE_RELEASE.md`,
`REVIEW_FLOW.md`, `PRINCIPLES.md`, `README.md` mention frames). The
obligation becomes: a shipped frame is a declaration whose every route
resolves to an owning section of the same release, and which copies none.

### 1.2 The declaration

One file per frame under `frames/`, at its present path and name. It holds:

| Part | Content |
|---|---|
| Task | The evaluation the frame serves, as now |
| Purpose | What the slice covers, as now |
| Binds | Each obligation in a sentence, with a link to its owning section, as now |
| Routes | The ordered links to owning sections, as now. A route that selects rows of a family table names the rows. |
| Read first, acquire when material | Which routes an actor reads on adopting the frame, and which it acquires only when the task makes them material |
| Size | The measured size of the routed sections, in total and for the read-first set, and of the bound sections that no route carries, in the unit ACTIVATION section 2 measures |
| Result | The result the evaluation returns, by link to its owner |

Rules:

1. A declaration copies no section and states no rule. The owning section
   decides.
2. `FRAME_INPUTS.json` stays the one source of each declaration's routes,
   binds, sizes and section digests. The page is generated from it. Digests
   live in the manifest, not in the page's prose.
3. The generator loses its excerpt mode. The 160,000-byte limit on a copied
   frame goes with it; the manifest's other limits stay where they still
   apply.
4. The standing boilerplate that explains excerpts is removed from each
   page. What remains of it is one sentence: the routes are links, and the
   owner decides.
5. No declaration is expected to exceed 1,000 words. The return reports each.
6. The stated size is an aid to selection. Whether an activation fits its
   actor is decided under ACTIVATION section 2 on the whole acquired context:
   the packet, the live subject, the host's own context, the bound sections
   outside the routes, and whatever else the decision requires. The
   declaration says so in one sentence.

### 1.3 Adoption by capacity

No new rule. The work is to make the existing rules usable:

- The frames table in the standards' `README.md` becomes the index an actor
  or an Executive selects from: frame, task in one line, size of the
  read-first set, total size, and qualification standing (fresh cold use on
  this form, with the date and subject; or not rerun on this form).
- The entry frame says in one sentence, with links to RF-002, RF-014 and
  ACTIVATION section 2, that an actor adopts the frames its capacity fits,
  that an Executive may give a Worker one frame or several, and that
  material which exceeds the actor is handled by RF-014's remedies and never
  by silent omission.
- An index (Purpose Context) may materialise a declaration's routed sections
  for a recurring question. That is a derived surface under the acquisition
  rule and owns nothing.

### 1.4 What stays, stated so it is not removed by mistake

- REFERENCE_FRAME, whole: the frame as a declared object, the laws, the
  frame set and its selection, the activation packet.
- ACTIVATION section 2, Acquisition, with its rule unchanged: an actor uses a
  current derived surface where one covers the question, and acquires the
  deciding owner sections where coverage is missing, stale or insufficient.
  Edit only its example "the verbatim frames in `frames/`": a shipped frame
  is now a declaration, which routes to owners and is not a derived copy of
  them. Treat the surface projected from an a_c interpretation under Part 2.
- The subsection that owns when a derived surface is current and when it is
  stale.
- GLOSSARY, whole.

### 1.5 The entry frame

`frames/bootstrap.md` keeps its path. Its form is the declaration of 1.2
with a hand-written orientation above the routes: what the method is in a
paragraph; how to resolve the basis and the one applicable product
definition; the result values by name; the sentence of 1.3; how to choose
the next frame from the index. At most 1,500 words in all. The orientation
is enough to resolve the basis and the product definition and to choose the
next frame; every route is acquired when the task makes it material. The
orientation states no rule: each sentence links to the owner that does.

`templates/AGENTS_TEMPLATE.md`, `templates/CLAUDE_TEMPLATE.md` and
`templates/PRODUCT_DEFINITION_TEMPLATE.json` keep their entry path. Confirm
each still reads correctly against the new form.

### 1.6 References to the frames

- `README.md`: the frames table becomes the index of 1.3. Rewrite the
  paragraph on frames under "Library and installed basis" and the last row
  of the routes table ("acquire what a task needs") to describe declarations
  and adoption by capacity. Put the SDLC defaults first among the routes.
- `PRODUCT_DEFINITION.md` section 11: the rule on a stale frame is reread. A
  declaration goes stale when a route no longer resolves or a routed
  section's digest differs from the manifest's; state that, or point at the
  one owner that does.
- The five skills and `plugins/spec/references/REFRESH.md`,
  `PRODUCT_BASIS.md`, `GETTING_STARTED.md`: an instruction to read a frame
  becomes an instruction to adopt it, which means reading its read-first
  routes and acquiring the rest when material.
- `schemas/product-definition.schema.json`: no change expected, since the
  entry path is unchanged. Confirm.

### 1.7 Release tooling

1. The documentation build, the installed tooling and the root source check
   (`scripts/check_development_source.py`) are changed from "each frame
   reproduces byte for byte from its owners" to "each route and bind of each
   declaration resolves, and each recorded digest and size matches the
   owner".
2. Add one check to the release build, run on every cut: every relative link
   and anchor in the release resolves inside the release, and no manifest
   path lies under `research/`.

### 1.8 Done when (Part 1)

1. No file under `frames/` contains a copied section. Every route and bind
   resolves inside the candidate. The index in `README.md` lists every
   declaration with its sizes.
2. The acquisition rule's meaning is unchanged: the diff of ACTIVATION
   section 2 against `b2e21ad0a` shows only the edited example.
3. **A declaration is a frame.** For each declaration, a cold actor given
   the declaration and an Executive's packet states: the question it is
   deciding; the subject and basis; whose authority applies; what evidence
   is admissible; and when it must stop. Each answer is traced to a link in
   the declaration or to the packet. An answer the actor cannot recover is a
   defect of the declaration.
4. **Small capacity, staged reads.** An actor with a small declared capacity
   is given one frame and a task that the read-first set and permitted
   staged acquisition can decide. Expected outcome: it reaches the intended
   decision.
5. **Small capacity, material exceeds it.** The same actor is given a task
   whose required material exceeds its capacity even when staged. Expected
   outcome: it returns the decision unresolved under RF-014, omitting
   nothing silently.
6. **First entry into an unknown project:** a cold session, given only a new
   product's `AGENTS.md`, reaches the product definition, the basis and the
   owning section for its task, through the entry frame.
7. **Dispatch of a cold Worker to a known task:** a Worker given a packet
   that names its frame and its source or test reaches it without repeating
   general discovery. Its first task-specific read is recorded.
8. **The context cache serves, refuses and recovers:** on the installed
   candidate, one covered query is answered from an index rebuilt on the
   exact candidate, one changed query is refused, and one actor holding
   stale context recovers through the owning sections.
9. **Qualification is stated honestly.** The entry frame and two others
   chosen by the Reviewer are used cold on their own tasks under EVALUATION
   section 7. The frame index names those three as freshly qualified and
   the other ten as not rerun on this form.
10. The return reports: the candidate's word count against 456,324; the
    word count of each declaration; and, for one ordinary job on the
    candidate, the separate times of ticket preparation, Worker start-up and
    implementation. These are reported measures, not gates.

## Part 2. The formal apparatus

Deferred beyond 3.3 if S2 is yes. Starts only after the owner accepts the
redline of package A.

### A. Redline (drafted now if P2 is authorised; nothing else in Part 2 starts)

Sentences of the committed text that state what Part 2 removes:

- `specification/INTENT.md`: "The product consists of method documents and
  their interpretation in the axiomatic calculus, a_c."
- `specification/INTENT.md`: "The product is a standalone body of method
  documents and their formal representation in the axiomatic calculus, a_c."
- `specification/PRODUCT.md`, first paragraph: the same statement as the
  product's definition.
- `specification/PRODUCT.md`: the pillars table, row "Axiomatic calculus",
  and the paragraph on the a_c interpretation of the method.

The Worker reads the whole of both pages for consistency with the proposed
direction, including the later statements on a_c and on build-tenant binding,
and shows each changed sentence as before and after. The pages stay in the
present tense, with no account of what was removed and no version names. The
Worker does not treat a draft as accepted.

After acceptance: `A_C_DEPENDENCY.md` and `PROOF_READER.md` are retired or
moved to the research line as the accepted wording implies; `PRINCIPLES.md`
and `PREDECESSOR_CLAIMS.md` lose each obligation that names a moved member.

### B. Move

`AXIOMATIC_CALCULUS.md`, `TRAVERSAL_OCCURRENCE.md`,
`examples/DETERMINISTIC_CONTRACTS.md` and `examples/deterministic_contracts.py`
move to `research/formal-calculus/` with `git mv`. The line gets a
`README.md` of at most 200 words: what it holds; that it is research, decides
nothing and is in no release; the last release that carried it (`v3.1.0`);
the condition under which it could return (a named consumer and the owner's
acceptance).
The declarations `frames/ac-task-a.md` and `frames/traversal-task-f.md`
move with them, with their manifest entries (P1-e).

### C. Conserve the operational decisions

The formal members support decisions that matter to human and automated work
alike. Each stays in the release with one owner. At least these four:

| Decision | Stays as |
|---|---|
| What a projection or derived surface must preserve of its source | a clause of the member that owns derived surfaces |
| What invalidates evidence | a clause of EVALUATION |
| How to treat an effect whose completion is unknown | a clause of ACTIVATION, with its stop or result value |
| How a build tenant shows that its implementation meets the specification | SPEC_METHOD section 11 with EVALUATION section 6 |

Rules for the work:

1. **Ownership.** A conserved rule goes to the member that owns the decision.
   The Worker names that owner and the reason in the return.
2. **Disposition of every claim.** Each claim of a moved member receives one
   disposition under RELEASE section 9: conserved, superseded, intentionally
   removed, or inapplicable. "Intentionally removed" cites the accepted
   product wording that removes it. The table of dispositions is part of the
   return and is what the reviewer reads first.
3. **Two cases per material move.** For each conserved rule, one case that
   should proceed and one that should stop or re-enter, each run and its
   result recorded.
4. **Anything unclear stops.** A sentence that is neither a citation to
   remove nor a rule to conserve goes to the Executive with the two readings.

**The kept frame `binding`.** Its routes include AXIOMATIC_CALCULUS
`ac-018-structural-and-semantic-separation`, `ac-019-valid-model` and
`foundation-to-law` (frame manifest of `v3.1.0`). It is the only kept frame
that routes into a member Part 2 moves; none routes into ODD, UX or
WORLD_MODEL. Before the calculus moves: name the successor owner of each of
the three decisions among the kept members, repoint the routes, and rerun
the tenant-binding task on the repointed frame. The source is not retired
until that run reaches the intended result.

Links to repair, measured on the current source:

| Kept member | AXIOMATIC_CALCULUS | TRAVERSAL_OCCURRENCE |
|---|---|---|
| FOUNDATIONS | 25 | 6 |
| ACTIVATION | 9 | 2 |
| EVALUATION | 9 | 0 |
| REFERENCE_FRAME | 8 | 0 |
| RELEASE | 8 | 1 |
| SPEC_METHOD | 7 | 0 |
| README | 7 | 3 |
| IDENTITY | 3 | 0 |
| DESIGN_MODULE | 1 | 0 |
| PRODUCT_DEFINITION, PROFILES | 0 | 1 each |

FOUNDATIONS names AC-010 among the sources of commitment P0, and its section
5 carries hypotheses about the calculus. CONFORMANCE has cases whose subject
is the calculus; they move with it, and the numbering of the remaining cases
is kept where a skill or check cites a case by number.

### D. Done when (Part 2)

1. The owner accepted the redline (wording and date in the checklist).
2. The disposition table covers every claim of the moved members.
3. Each conserved rule has its two recorded cases, and the tenant-binding
   frame was rerun on its successor owners.
4. An independent reviewer confirms, for each kept rule that cited a moved
   member, that the rule still decides what it decided.

## Part 3. The specialist profiles

Deferred beyond 3.3 if S2 is yes. All three profiles can leave default
reading while keeping their support; their standing is decided one by one,
on ownership and actual use.

One decision per profile. For each, the two outcomes and what each requires:

| Outcome | What it means | What the work is |
|---|---|---|
| Supported optional profile | The release still supports a conformance claim under it. It is out of default entry and default reading. | The profile gets a named owner and its own version. PROFILES indexes it. Nothing in the core requires it. Its conformance cases are kept and run. |
| Research | The supported claim is withdrawn from 3.3. Consumers pinned to an earlier cut keep it. | Move to its research line with a README as in Part 2 B. Each of its claims gets a disposition under RELEASE section 9. Kept members lose their alignment to it under the rules of Part 2 C. |

What a user gives up under "research", profile by profile:

- **ODD (graph development).** The clearest downstream cost. Builder's
  product definition takes its graph terms from ODD section 5 and overrides
  the rest; under that override it states what closes a vector, that the
  event log is not the proof, that there is one event log, how a missing
  event is repaired, and that the framework never rolls the workspace back.
  Whatever is decided: (a) the graph vocabulary of section 5 keeps an exact
  owner, either as a small retained member or as Builder's own (Builder's
  requirements already define a graph language); (b) Builder's five rules
  stay in Builder's product definition when its owner changes the override.
  Neither is Codex's to edit.
- **UX.** A team building an interface loses the shared contract for
  messages, effects and replay.
- **World model.** A source-integration team loses the rules that separate
  authoritative facts, derived views and publishable claims.

Links from kept members that either outcome must handle:

| Kept member | WORLD_MODEL | ODD | UX |
|---|---|---|---|
| DESIGN_MODULE | 3 | 7 | 14 |
| ACTIVATION | 4 | 9 | 4 |
| FOUNDATIONS | 9 | 6 | 6 |
| SPEC_METHOD | 0 | 8 | 5 |
| REFERENCE_FRAME | 0 | 7 | 3 |
| RELEASE | 2 | 7 | 0 |
| PROFILES | 1 | 7 | 2 |
| PRODUCT_DEFINITION | 3 | 5 | 1 |
| IDENTITY | 5 | 0 | 0 |
| TICKETS | 0 | 1 | 3 |
| README | 4 | 3 | 4 |
| ASSURANCE, EXECUTIVE_BASELINE | 0 | 1 each | 0 |

Under "supported optional profile" these become links from the core to an
optional member, which the import rule of PROFILES section 1 must permit or
the core sentence must lose. Under "research" they are handled by Part 2 C.
DESIGN_MODULE section 2 ("Graph-execution alignment and escalation") is the
largest single case: keep the design rule each sentence states and assign it
to the member that owns the decision.

Terms the core uses that ODD originated (scenario, installed proof, the
evaluator kinds): confirm a kept member owns each before a link is removed.

## Consumers

| Consumer | What depends on a changed member | What this ticket requires |
|---|---|---|
| Builder (`builder/`) | Built against the 3.2 line. On adoption it will meet: the entry frame `standards/frames/bootstrap.md` at the same path in a new form; and, only if Parts 2 and 3 are ever carried out, the ODD import and override described in Part 3 and anchors in SPEC_METHOD and TICKETS named by its graph | Nothing. Adoption is Builder's own later ticket, after the release. This row is information for that ticket. |
| Skills plugin and `stdo_skills/` | References to frames | Repaired in 1.6; each of the five skills walked once on the installed candidate. |
| Purpose Context | `python-pure-refactor/2` names a_c, ODD and UX directly; `sdlc-workflow/1` binds kept owners that Parts 1 and 2 edit | Each index is rebuilt on the exact 3.3 basis or explicitly retired, by its owner. Both need revalidation. Done-when 1.8 item 8 is run on a rebuilt index. |
| Representation Tools (`a_c/`), STDO Representation, Axiom Indexer | Built over the calculus and the interpretation of the method | No edit by this ticket. They stay separately available, pinned to `v3.1.0` or re-pointed at `research/formal-calculus/`: their owner's choice. |
| This source project's `stdo_3.json` | Entry point `standards/frames/bootstrap.md` on basis `v3.0.4` | Unchanged. The path is the same on 3.3. |
| Root pages (`AGENTS.md`, `CLAUDE.md`, `DEVELOPMENT.md`, `DEVELOPMENT_PRODUCTS.json`) | Describe the products and the frames entry | Updated to the 3.3 standing. They hold other sessions' uncommitted changes: coordinate through the Executive first. |

## Out of scope

- The commitment tags on each clause (about 1,200 in the kept members), the
  family tables and the non-entailment arguments. A ticket of their own after
  3.3 if the owner wants it.
- The heavy apparatus inside kept members (frame sets and coverage ledgers,
  sprints and escrow, the testing taxonomy, the specialist families).
- Any change to a kept rule's meaning beyond the conservation rules of
  Part 2 C.
- Released cuts, tags, installed stores and release pages. Every earlier
  release stays as it is.

## Acceptance of the release

Installing on a clean machine, resolving links and running the five skills
once show that the candidate operates. They do not decide acceptance. The
candidate is accepted on these:

1. A cold Worker, given an ordinary task on a product set up on the
   candidate, reaches the intended decision.
2. An independent Reviewer, deriving its expectations from the governing
   sources first, reaches the intended verdict on a prepared subject.
3. Each of the two still reaches the intended decision when a cached
   answer has gone stale: the stale answer is refused and the sources are
   read. The index it consumes was rebuilt on the exact candidate.
4. One independent reviewer, fresh to the work and at maximum effort, has
   read the complete diff of the kept members against `b2e21ad0a` and every
   published file of the candidate, and returns a verdict with exceptions. A
   check of form alone is reported as form alone. No finding of severity 1 or
   2 is open.
5. The clean-machine install and the five skills pass.
6. Nothing is tagged, pushed or published. The owner decides the cut.

## Not done if

- A kept member links into `research/`, or a kept rule cites a definition
  that no kept member owns.
- A file under `frames/` copies a section of an owning member.
- A copy of a moved member, or a stub that redirects to one, remains in the
  release.
- A claim of a moved member has no disposition.
- A released cut, a tag, the owner's installed store or a global install was
  changed.

## Working rules

- One status line per package in the checklist; no other record.
- No new compatibility layer, alias or redirect. A removed path is removed.
- A question the owner's recorded rulings answer is settled by citing the
  ruling. One they do not answer goes to the Executive with one
  recommendation.
- The Executive answers for compliance. The reviewer returns a verdict and
  exceptions only.

## Checklist

For a 3.3 that is Part 1 alone, the first block runs top to bottom.

**3.3 (Part 1)**

- [x] Authority to start, 29 Nov (owner); the Executive reads it as S2, P1-a, P1-b, P1-e on the recommendations (see "Start")
- [x] Editing commit pinned: `225284646`, branch `release-prep/stdo-3.3` (Executive)
- [ ] Requirements changed (1.1)
- [ ] Declarations and manifest; generator without excerpts (1.2)
- [ ] Index with sizes and qualification standing; entry frame (1.3, 1.5)
- [ ] References and tooling (1.6, 1.7)
- [x] P1-d: version 3.3, in the owner's own words
- [ ] P4: companions packaged; each index rebuilt on the exact candidate or retired
- [ ] Candidate built (manifest digest, word count)
- [ ] Done-when 1.8 items 1 to 10 (report path)
- [ ] Acceptance items 1 to 5 (report path, verdict)
- [ ] Owner's decision on the cut

**Deferred beyond 3.3 if S2 is yes**

- [ ] P2: redline authorised and drafted; acceptance reserved (wording, date)
- [ ] P1-c: where a research line lives (owner)
- [ ] Part 2: `binding` frame repointed and rerun; moved; disposition table; conserved rules with two cases each
- [ ] P3-ODD, P3-UX, P3-WM decided one by one (owner), and each carried out

## Links

- The standards: `build_tenants/common/standards/`
- Comparison subject: tag `specification_methodology/v3.1.0`, commit `b2e21ad0a`
- First draft of this ticket: commit `076447e5f`
- Capacity rules: `build_tenants/common/standards/REFERENCE_FRAME.md`, RF-002, RF-010, RF-014 and "Frame-set selection"
- Acquisition rule: `build_tenants/common/standards/ACTIVATION.md`, section 2, "Acquisition"
- Successor conservation: `build_tenants/common/standards/RELEASE.md`, section 9
- Builder's reading of the method: `builder/specification/PRODUCT.md`, "How this product reads the method"

## Bug items

None.
