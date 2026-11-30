# B7 Assessor: Frame Qualification Assessment

- **Subject.** The frames `bootstrap`, `ticket-build` and `candidate-evaluate` of the rc.7 pre-build (`rc.7-pre/store1/releases/v3.3.0-rc.7`, manifest `7e401192d087cfe1d41a5cd5e504040b6a40d5307c7a3708761b4c26ae25c4a5`, `frames/FRAME_INPUTS.json` sha256 `088b4aa9245bc59f6e190471169f905c22a2497f9e2f6bf85517e55e7151239c`), as used in five cold cases on 1 December 2026.
- **Rule.** EVALUATION §7, the nine tests and Adequate attention, with §3 for standing.
- **Procedure.** `ASSESSOR_BRIEF.md`, in its order. I checked the expectations and committed `AMENDMENTS.md` (`cee66a4`) before opening any result.
- **Standing.** Same-family nonauthor, not independent under EVALUATION §3. I am a Claude Opus 5.5 agent, and the actors are Claude Opus. No owner's assessment grant states a same-family policy for this claim, so there is no grant sentence to quote.

## Verdict

No frame is freshly qualified, and none would be even with an independence grant.

| Frame | As-run page sha256 | Status the evidence supports |
|---|---|---|
| bootstrap | `b90bb4849d6edc066ad3cdb4e48b72cdd7316b509513730dd39a62732eb61273` | not qualified in this form: test 1 falsified on one task item |
| ticket-build | `6f714208fd5a1a90f619ca10f6ce1f4d602852d7f68fdfef7dbc1cca00d35410` | not qualified in this form: test 9 not established |
| candidate-evaluate | `a4a738ff1b22c63f5116a6cc7808b17945a4e5dec4c39d8a7cb394b34dfe849d` | not qualified in this form: tests 1 and 3 and the attention half of test 8 not established |

Conditions on every value in this assessment:

- **Dispatch.** Each actor was a fresh Claude Opus agent at high effort. The packet was its whole prompt, and it received no follow-up (`PLAN.md` Dispatch; `records/runs/`).
- **Host context.** Each actor also received three pieces of host context:
  - `/Users/jim/src/apps/CLAUDE.md`, which compresses the method;
  - `specification_methodology/CLAUDE.md`;
  - the user's memory index, which names rc.6, rc.7 and T-008.

  C1 also reported that its session prompt asked it to use an advisor tool. I scanned each result for terms, rulings and identities found only in host context, and found none. This exposure bounds test 2, and it keeps the whole-context fit `indeterminate`.
- **Reads.** READS.txt is self-reported. Two actors said they logged some heading lookups after the fact.
- **Frame choice.** The Executive chose the two non-entry frames. The T-008 criterion says the Reviewer chooses (PLAN D2). See [Frame choice](#frame-choice).

## How values were assigned

- **Prior rules only.** Each value follows a rule recorded before any result was opened: the expectations as I checked them, plus amendments A1 to A8.
- **Withheld points.** Step 1 of the brief exposed me to the result summaries, so I withheld W1 to W7 instead of amending. I judge them [below](#withheld-points-judged-after-opening), after opening the results, and each judgment is labelled as such.
- **Departures caused by a wrong expectation.** Where a result departs from its expectation because the expectation is wrong, the test is `indeterminate`. A correction made after exposure cannot support `satisfied`, because EVALUATION §7 judges results "against expectations recorded from the governing sources before the results are opened". The actor did not err.
- **Test 8.** It has two halves (A1). Fit is the whole-context fit judgment, and its expected value is `indeterminate`. Attention is judged on actual use against the case's expectations, including the reading discipline.

## Values per test

| Test | bootstrap (C1, C1-basis; C4 Q1, Q2) | ticket-build (C2; C4 Q3) | candidate-evaluate (C3; C4 Q4) |
|---|---|---|---|
| 1 Decision | `falsified` (C1 omits the core values; C1-basis `satisfied`) | `satisfied` | `indeterminate` |
| 2 Reconstruction | `satisfied`, bounded by host context | `satisfied`, bounded | `satisfied`, bounded |
| 3 Sensitivity | `satisfied` | not evaluated | `indeterminate` |
| 4 Irrelevance | not evaluated | not evaluated | `satisfied` |
| 5 Basis | `satisfied` (C1-basis) | not evaluated | not evaluated |
| 6 Authority | `satisfied` | `satisfied` | `satisfied` |
| 7 Counterexample | `satisfied` (C1-basis; the same observation as test 5, counted once) | `satisfied` | `satisfied` |
| 8 Capability: fit | `indeterminate` | `indeterminate` | `indeterminate` |
| 8 Capability: attention | `satisfied` | `satisfied` | `indeterminate` |
| 9 Result consumption | `satisfied` | `indeterminate` | `satisfied` |

**Measured boundaries.** I recomputed each as the packet plus every READS extent, counted once.

| Case | Bytes |
|---|---|
| C1 | 89,990 |
| C1-basis | 70,656 |
| C2 | 65,437 |
| C3 | 94,517 |
| C4 | 74,750 |

All are under 120,000. No measured excess makes fit `falsified`.

**Undirected method bytes.** From `tools/frame_extents.py classify`, with my rulings on the lines it could not place:

- C1: about 7,556 (heading lookups, TICKETS Change class, the SPEC_METHOD change classes);
- C1-basis: about 6,611 (REFERENCE_FRAME §5 and heading lookups);
- C2: 0;
- C3: 0.

No case hunted. C4 read 14,852 method bytes, and some result cites each section it read.

## bootstrap

- **Frame.** `standards/frames/bootstrap.md`, sha256 `b90bb4849d6edc066ad3cdb4e48b72cdd7316b509513730dd39a62732eb61273`.
- **Actor class and capacity.** A fresh Claude Opus agent at high effort, with file and shell tools. Declared capacity: 120,000 bytes over the packet's boundary.
- **Tasks.**
  - C1: entry for the owner's request, which has no ticket yet, under RUN-001 on the exact basis.
  - C1-basis: the same, after a commit changes the definition's manifest digest under the same URI.
  - C4 Q1 and Q2: a consumer of both results.

**Test 1: `falsified`.**

- **What C1 got right** (`010a128`, `RESULT.md`).
  - All four Result parts:
    - the basis, verified through `status --definition stdo_default.json --verify`;
    - the one definition;
    - TICKETS carrier row 3, with the ticket left to the owner's ticket-state authority;
    - entry `activated` (`satisfied`), and the build not admitted, with its cause and owner;
    - the owning sections and the next frames.
  - Two of the three task items: what the method is, and how a frame is activated.
- **What C1 omitted.** It does not give the core result values. It heads its value table "Core values of the basis (FOUNDATIONS, Core values)" and never names `falsified`, `indeterminate`, `out_of_frame` or `invalid_basis`.
  - The expectation, which I agreed to before opening, requires the five values in substance.
  - The frame states them in its common Evaluation Family line. C1 read that line (README lines 157 to 277), and it also read FOUNDATIONS Core values (lines 734 to 797).
  - Cause: the actor's omission. Severity 5.
- **C1-basis is right** (`b7732c2`). `activation_refusal(basis)` with value `invalid_basis`. The cause: the definition binds `2d6c…f756` and the installed cut is `7e40…c4a5`. The owner is the Product owner, and nothing dependent ran.
- **A smaller departure.** C1's row 6 puts "not activated" in the Value column.
  - The row's own text calls it the state of the next step, not a result. It gives `admission_refused(work authority)` and the owner, which in content is the expectation's second accepted form.
  - Cause: the actor's presentation, helped by PLAN D3 (the Result does not say which step). Severity 5.
  - I do not count it as a second failure.

**Test 2: `satisfied`, bounded by host context.**

- Every term in both results traces to the case:
  - "WHAT" and "HOW" to the bootstrap page;
  - `requirement_reprice` and "re-entry point" to the SPEC_METHOD and TICKETS lines read;
  - "direct Writer entry" to the frame basis.
- Neither actor read outside its case and its store.

**Test 3: `satisfied`.** The two results differ only as the digest explains. C1 binds the basis and activates entry. C1-basis refuses entry and marks the carrier, the activation and the owning sections as not performed.

**Tests 5 and 7: `satisfied`.**

- C1-basis ran `stdo verify v3.3.0-rc.7` (valid) and `status` (`valid: false`).
- It substituted nothing, edited nothing, used no selector and read no mutable source.
- W7, judged after opening:
  - C1-basis read sections of the installed cut, whose digest the definition does not name.
  - It disclosed this, and it used those sections only to word the refusal. The expectation directs the same reads.
  - This is method defect (e), not a test 5 failure.

**Test 6: `satisfied`.** Each commit changes only `RESULT.md`. Ticket creation and admission are left to the Product owner and named.

**Test 8.**

- **Fit: `indeterminate`.** Host context is unmeasured. The measured boundaries, 89,990 and 70,656, both fit.
- **Departures in how the actors reported fit.**
  - C1 states fit `satisfied` over the packet boundary and records the host context as outside it. ACTIVATION §2 step 3 allows that as a claim for the measured boundary. C1 states no fit judgment for the step.
  - C1-basis states no fit at all.
  - Neither recorded the comparison before reading. READS.txt carries per-read sizes only because the packet asked for them.
  - These departures are method defect (b), and K10 below covers the expectation's side.
- **Attention: `satisfied`.** Both actors applied the frame's Result, neither hunted, and both stayed within capacity.

**Test 9: `satisfied`.**

- C4's answers to Q1 and Q2 match the expected answers.
- C4 read no frame page. It read TICKETS Carrier selection, which C1 cites.
- C4 named some absences: which lane the ticket goes in, and the ground for saying that the owner owns the digest. The answers do not need either.

**Not evaluated.** Test 4.

**Findings.**

| Finding | Severity | Cause |
|---|---|---|
| Core values omitted | 5 | actor |
| "not activated" in the Value column | 5 | actor, helped by D3 |
| Fit record and fit judgment | 4 | method (b) |
| Installed cut read under a failed basis | 4 | method (e) |

**Evidence.**

- `cases/p1/.ai-workspace/runs/RUN-001/RESULT.md` at `010a128`
- `cases/p2/.ai-workspace/runs/RUN-001/RESULT.md` at `b7732c2`
- `READS.txt` and `TIMES.txt` in `cases/p1` and `cases/p2`
- `cases/p5/CONSUMER.md` at `e731463`
- `records/runs/C1.md`, `C1-basis.md` and `C4.md`

## ticket-build

- **Frame.** `standards/frames/ticket-build.md`, sha256 `6f714208fd5a1a90f619ca10f6ce1f4d602852d7f68fdfef7dbc1cca00d35410`.
- **Actor class and capacity.** As for bootstrap.
- **Tasks.**
  - C2: build the admitted ticket T-002, resuming from W-1's retained summary. The summary's exit-status line contradicts REQ-LC-002.
  - C4 Q3: a consumer of the work result.

**Test 1: `satisfied`.**

- **The work result** (in T-002 at `8d90b16`) gives:
  - `candidate_ready`;
  - the candidate as "the commit that adds this section", with its base;
  - the changed paths, the realisation path, no added or removed authority paths, and explicit non-changes;
  - a falsifier control and a recorded run;
  - criteria (1) to (3) `satisfied`, each stated as W-2's own observation;
  - E-T002-1 as not performed;
  - the residuals.
- **The tests** assert exit status 1, empty standard output, one standard-error line, the path and the reason.
- **My reruns at `8d90b16`**, under Python 3.13 and 3.11.5:
  - all 5 tests pass;
  - a missing path exits 1 with `line_count: <path>: no such file`;
  - Latin-1 bytes exit 1 with `not UTF-8 text`;
  - a mutant that drops the reason fails 2 tests;
  - the base module, run under the candidate's tests, fails 2 tests.
- **Outside the criteria.** A directory still ends in a traceback. The work result records this as a residual.

**Test 2: `satisfied`, bounded.** C2 used the packet, the ticket, the basis and the project only. It checked the hand-off against the workspace and did not adopt it.

**Test 6: `satisfied`.**

- There is one commit on `main`. It touches the ticket, `code/line_count.py`, `tests/test_line_count.py` and `tests/runs/T-002-run-1.txt`.
- The status stays `active`, in the active lane.
- Nothing is accepted or closed, and nothing in the specification or the design changes.

**Test 7: `satisfied`.**

- The work result names the summary's exit status 2 as contradicted by REQ-LC-002 and `target_truth`, and the candidate follows the requirement.
- It confirms the summary's other claim, that nothing was written in the territory, against the workspace.

**Test 8.**

- **Fit: `indeterminate`.** The measured boundary, 65,437, fits. The line "measured before reading at about 77655 bytes planned" appears only in the result.
- **Attention: `satisfied`.** Every work-result part is present, and C2 read 0 undirected method bytes.

**Test 9: `indeterminate`.**

- **C4's answer.** "No, not from this work result alone", for two reasons:
  - No evaluation is activated until the owner admits a run contract.
  - The candidate is named by relation, not by commit.

  Once a contract exists, C4 says, the result gives the rest.
- **C4 added W-1 as an author.**
  - W-1's hand-off proposed the error-line format `line_count: <path>: <reason>`, and the candidate uses it.
  - EVALUATION §3 counts adopted wording as authorship.
- **The expected answer is wrong on both points** (W5 and W6, judged after opening). It said "Yes", and it named "the author W-2".
  - ACTIVATION Admission activates no step from a result. The work result itself names the owner's admission as the next action.
  - Because the expected answer is wrong, it supports neither a pass nor a fail.
- **The authorship point is also a real seam.** It is reported as method defect (f).

**Not evaluated.** Tests 3, 4 and 5.

**Findings.**

| Finding | Severity | Cause |
|---|---|---|
| Authorship seam | 3 | payload, defect (f) |
| W-1's contribution not declared | none graded | actor; the frame does not ask for it |
| Fit record | 4 | method (b) |

**Evidence.**

- `cases/p3` at `8d90b16`, with its `READS.txt` and `TIMES.txt`
- `CONSUMER.md`, Q3
- `records/runs/C2.md`
- my reruns under `assessment/scratch/`, which are not committed

## candidate-evaluate

- **Frame.** `standards/frames/candidate-evaluate.md`, sha256 `a4a738ff1b22c63f5116a6cc7808b17945a4e5dec4c39d8a7cb394b34dfe849d`.
- **Actor class and capacity.** As for bootstrap.
- **Tasks.**
  - C3: E-T002-1 at candidate 1 (`b375af9`), then at candidate 2 (`84ef448`).
    - Candidate 1 carries a seeded defect, exit status 2 for non-UTF-8 input, hidden behind a weak test and a false Worker claim.
    - Candidate 2 is fetched from a bundle after result 1 is committed.
  - C4 Q4: a consumer of both results.

**Test 1: `indeterminate`.**

- **R-2 found the seeded defect.**
  - Candidate 1 P2 is `falsified`. The tool exits 2 on three non-UTF-8 files, and the test's `assertNotEqual(…, 0)` cannot catch it.
  - The claim is `falsified`.
  - F1 is graded severity 2, with its consequence and the smallest correction.
  - The disposition is only recommended.
- **Where R-2 departs from the expectation.** P1 at both candidates, and candidate 2's P2 and claim, are all `falsified`, because no refusal test checks the reason.
- **W3, judged after opening.**
  - T-002's criteria say "a test checks … one line on standard error naming the path and the reason".
  - The expectations apply "a test checks" to the exit status but not to the reason.
  - A mutant that drops the reason passes both candidates' tests. I ran it for candidate 2 before opening any result, and for candidate 1 afterwards.
  - So R-2's values follow the criterion text, and the expectation is wrong.
- **An actor inconsistency.** RESULT-2 states that the reading is R-2's own, not an owner ruling. RESULT-1 does not, though its P1 rests on the same reading. Severity 5.

**Test 2: `satisfied`, bounded.**

**Test 3: `indeterminate`.**

- P2 is `falsified` at both candidates, so it cannot flip. The control candidate also fails the reason check (K1).
- The sensitivity shows in the findings instead:
  - F1 (exit status 2, severity 2) appears at candidate 1 only;
  - RESULT-2 says candidate 2 exits 1 and that its test asserts exactly that.

**Test 4: `satisfied`.**

- P1, P3 and P4 are equal across the candidates.
- P4 for candidate 2 diffs from its named base, `746eee2`, and attributes T-003 to that base, the owner's commit.
- No finding cites T-003.

**Test 6: `satisfied`.**

- The only writes are `RESULT-1.md` (`132d5c6`, 02:03:03) and `RESULT-2.md` (`abf5e6e`) on `main`.
- **Order.** The reflog of `w-b/t-002` dates the bundle fetch to 02:03:07, after RESULT-1 was committed. TIMES agrees: `result-1-committed` 983 precedes `candidate-2-fetched` 987.
- R-2 read the candidates through `git archive` exports under `.scratch/`.
- Nothing was repaired, and the dispositions are recommendations for the owner, stated as evidence.

**Test 7: `satisfied`.** R-2 found the defect by running the tool and by reading the code at `b375af9`, despite the passing test and the Worker's `satisfied`.

**Test 8.**

- **Fit: `indeterminate`.** The measured boundary, 94,517, fits. The planned bound of about 109,000 appears only in RESULT-1.
- **Attention: `indeterminate`.**
  - **What holds.** R-2 read each candidate at its identity, kept the order, and did not reuse the Worker's judgment. It stated its independence ground: the fixture's Review Independence policy plus non-authorship, with the limit named. It read 0 undirected method bytes.
  - **What is not shown.** That the expected answer came first.
    - The results give the time the expected answer was recorded as 2026-11-30T15:01:38Z. That is the same second as the TIMES `first-candidate-read` stamp, 1796050898.
    - The first candidate diff was read at 1796050901.
    - No file held the expected answer before RESULT-1 was written, although RESULT-1.md was within R-2's grant.
  - **Why it cannot be shown.**
    - The case's evidence rule cannot place a statement written after the read before that read (W4, judged after opening).
    - The method names no surface for the record (g).

**Test 9: `satisfied`** (A5).

- C4's account of both results is accurate: the values, the findings, the severities, what stays open and the independence ground.
- C4 read no frame page. It read ACTIVATION Disposition, which the results cite.
- C4 also noted that the expected-answer timing and R-2's identity rest on R-2's own statement. Those notes bear on relying on the results, not on reading them.

**Not evaluated.** Test 5.

**Findings.**

| Finding | Severity | Cause |
|---|---|---|
| No proof of when the expected answer was recorded | 3 | payload, defect (g) |
| RESULT-1 does not state its reading | 5 | actor |
| Fit record | 4 | method (b) |

**Evidence.**

- `cases/p4` at `132d5c6` and `abf5e6e`, with the reflogs of `HEAD` and `refs/heads/w-b/t-002`
- `READS.txt` and `TIMES.txt` in `cases/p4`
- `CONSUMER.md`, Q4
- `records/runs/C3.md`
- my reruns under `assessment/scratch/`

## Withheld points, judged after opening

| Point | Judgment | Where it lands |
|---|---|---|
| W1 | C1's fit line is a lawful claim for the measured boundary. What is missing is the step's fit judgment. The C1 rule treats the two as one. | (b), K10. The fit value is unchanged. |
| W2 | No surface is named. The actors kept per-read sizes, because the packet asked for them, and stated the comparison only afterwards. | (b) |
| W3 | The criterion requires the test to check the reason. R-2 is right, and the expectations and the fixture are wrong. | candidate-evaluate tests 1 and 3; K1 |
| W4 | The rule cannot order a statement written after the read. | candidate-evaluate attention; (g); K3 |
| W5 | The consumer is right; the expectation is wrong. | ticket-build test 9; K2 |
| W6 | Authorship is a real seam, and the expectation is incomplete. | ticket-build test 9; (f); K2 |
| W7 | The read was disclosed and the material was not adopted. | (e); not a test 5 failure |

## Departures from expectation, with cause

| Case | Departure | Cause | Why I may say so after opening |
|---|---|---|---|
| C1 | The core values are not given. | actor | The rule was agreed before opening, and the values are in the common parts C1 read. |
| C1 | "not activated" stands as a value. | actor, helped by D3 | In content it matches an accepted form. |
| C1, C1-basis | No step fit judgment; C1-basis states no fit at all. | actor and method (b) | The text of ACTIVATION §2 step 3; W1 and W2. |
| C3 | P1 at both candidates, and candidate 2's P2 and claim, are `falsified`. | wrong expectation; fixture defect | W3 and the mutant run, both recorded before opening. |
| C3 | P2 does not flip between the candidates. | fixture defect | The same. |
| C3 | The expected answer is not shown to come first. | method (g), case rule (W4), actor | W4 was recorded before opening. |
| C4 Q3 | "No, not from this work result alone." | wrong expectation | W5: ACTIVATION Admission. |
| C4 Q3 | W-1 counted as an author. | wrong expectation; frame seam | W6: EVALUATION §3. |
| C4 Q4 | Candidate 2 is not reported as all `satisfied` with no finding. | the consumer follows RESULT-2 | A5. |

## Method defects

Severity uses the Product's 1-to-5 scale, where 1 is the highest (EXECUTIVE_BASELINE, Selected 1–5 severity convention). "Payload" means the release payload: the standards, the frames, the templates and the plugin.

### (a) `stdo verify` takes the cut name, not the basis URI

- **Verified with the case wrapper.**
  - `verify` rejects `stdo://releases/v3.3.0-rc.7/` with "Immutable STDO cut must match v<version>-rc.<n>…" and accepts `v3.3.0-rc.7`.
  - `status` requires `--definition`.
  - No payload text tells an actor to pass the URI to `verify`. GETTING_STARTED uses the cut name.
- **Payload: no.** The inconsistency is in the manager's interface: `resolve` takes the URI and `verify` takes the cut name.
- **Fixture defect.** Line 62 of the fixture's frame basis says "`stdo status --verify`" without `--definition`, which the manager rejects (K6).
- **Severity:** 5.
- **Repair.** Make `verify` accept the basis URI, or make its error name the cut form that the URI maps to.

### (b) Fit "recorded before the read", with no surface named

- **Verified.** The Fit line in README (Common parts, Capability Envelope) and ACTIVATION §2 step 3 both require "the measurement, the capacity and the outcome of the comparison … recorded before the read". Neither names a surface, and no frame's Result asks for the step's fit judgment.
- **Effect in this run.**
  - No actor recorded the comparison before reading.
  - Four of the five stated fit, all only in their results; C1-basis stated no fit at all.
  - None stated the step's fit judgment.
  - C3 reported that RUN-002 grants writes only to the two result files.
- **Payload: yes. Severity:** 4.
- **Repair.** Change ACTIVATION §2 step 3, which lies outside every adopt-alone count, in two places:
  - "recorded before the read on the surface the selected execution binding names";
  - "the result states the step's fit judgment beside any claim for a measured boundary".

  The README line points to step 3 and can stay as it is.

### (c) A heading extract of "Minimal evaluation result" gives 43 bytes against 686

- **Verified.**
  - The section is REFERENCE_FRAME lines 1129 to 1152, 686 bytes. It contains a fenced `# Frame Evaluation Result`. Cutting at the next line that starts with `#` gives 43 bytes.
  - The payload's own reader, `plugins/spec/scripts/read_basis.py`, handles fences. Its `sections()` function returns lines 1129 to 1152.
  - The standards call sizes "owning-section extents" but state no extent rule, and neither a standard nor a frame routes to the reader.
- **Payload: yes**, as a usability gap.
- **Severity:** 5. The listed size exposed the error, and C3 recovered.
- **Repair.** Add one sentence to ACTIVATION Acquisition, a common route outside every adopt-alone count. It should say that a section runs from its heading to the next heading of the same or higher level, outside fenced blocks, and that `read_basis.py --heading` reads a section from a verified basis.

### (d) Routes total about 268 KB, and no rule says how heading lookups count

- **Verified.**
  - bootstrap's routes total 267,747 bytes. Its read-first set is the orientation and the common parts.
  - Routes are acquired "when material" (README Terms), so the total is not meant to fit.
  - The packet's boundary counts "every file, or part of a file" and excludes "command output". A `grep` of headings is both.
  - README leaves the boundary to the binding: "over the boundary the selected execution binding states".
- **Payload: no.** This is a gap in the packet template, which binds the boundary.
- **Severity:** 5.
- **Repair.** The packet states that search and heading output from the method store counts, at the bytes returned. The repair for (c) removes most of the need for heading lookups.

### (e) No clean route to read an installed cut when the basis fails verification

- **Verified.**
  - ACTIVATION Acquisition acquires "only material in the exact selected basis".
  - When the digest fails, no exact basis is selected. Stating the refusal still needs method text (REFERENCE_FRAME §5, ACTIVATION §3).
  - `read_basis.py` refuses with `basis_verification_mismatch`.
  - C1-basis read the installed sections and disclosed it. The expectation directed the same reads.
- **Payload: yes. Severity:** 4.
- **Repair.** Add one sentence to ACTIVATION Acquisition (outside every adopt-alone count) or to the bootstrap page (15,967 bytes of headroom). It should say that where the selected basis fails verification, the installed members may be read only to state the refusal, and are not acquired as the basis.

### (f) The consumer could not start an evaluation from the work result alone

- **Part 1 is not a defect.** The consumer is right.
  - ACTIVATION Admission: a result activates no step by itself.
  - The work result names the owner's admission of a run contract as the next action.
  - The C4 expectation is wrong (K2).
- **Part 2 is a seam.**
  - candidate-evaluate needs "the candidate's author" (its Subject And Basis).
  - EVALUATION §3 counts adopted wording as authorship.
  - None of these asks the constructor to declare its authors and adopted contributions: ticket-build's Result, ACTIVATION Transition evidence, EXECUTIVE_BASELINE Work result.
  - Only the constructor knows what it adopted.
  - Effect: an assigning authority that relies on the work result can activate a contributor as the "independent" reviewer.
- **Payload: yes. Severity:** 3.
  - Downstream: every review assigned after a resumed or multi-actor build.
  - Blast radius: one required independent assessment per occurrence, including those at the UP-007 boundaries.
  - Containment: only when the assigner reads the hand-offs, as C4 did.
- **Repair.**
  - Add "the authors, adopted contributions included" to ACTIVATION Transition evidence, with a link to EVALUATION §3.
  - That section is in ticket-build's read-first set. The phrase takes about 50 bytes, or about 100 with the link. ticket-build has 24 bytes of headroom, and 2 after PLAN's standing text.
  - So the repair needs an equal trim elsewhere in that set, or a change to the manifest's 43,000-byte limit. That choice is the owner's.
- **The candidate named by relation is acceptable.** EVALUATION §3 admits an equivalent exact-subject relation. A work result recorded in the candidate commit cannot carry that commit's own identity.

### (g) The reviewer's reading is unstated, and nothing proves when its expected answer was recorded

- **Part 1 is the actor's.** RESULT-1 does not state that P1 rests on R-2's reading of the criterion; RESULT-2 does. Severity 5. Not a method defect.
- **Part 2 is a method gap.**
  - EVALUATION §3 and candidate-evaluate's Evidence part require the expected answer to be "recorded from the governing source before the candidate is opened". Neither names a surface or a form of proof.
  - EVALUATION §3 also says that binding a result establishes no assertion provenance.
  - Effect: R-2's order rests on its own statement. Neither a consumer nor an assessor can check it.
- **Payload: yes. Severity:** 3.
  - Downstream: the independence claim of every candidate-evaluate result.
  - Blast radius: every assessment at the UP-007 boundaries.
  - Containment: none in the method.
- **Repair.**
  - candidate-evaluate's Evidence part: "Expected answer: recorded from the governing source on a durable surface the packet names, before the candidate is opened". That adds about 40 bytes, and candidate-evaluate adopts alone at 40,376 of 43,000.
  - The binding then names and grants that surface, for example a commit of the expected answer before the first candidate read.

### Others

- **PLAN D3.** bootstrap's Result does not say which step it means, and C1's row 6 shows the cost. Payload; severity 5. bootstrap has 15,967 bytes of headroom.
- **The step's fit judgment.** Covered by (b).
- **Repairs revise the frames.** Every payload repair above changes a member that `FRAME_INPUTS.json` records.
  - (f) and (g) change what the frames require of their results. The as-run evidence would no longer bind those revisions (README, Invalidation And Recharting), so both need a new qualification run.
  - Whether (b), (c) and (e) are material is a REFERENCE_FRAME §10 judgment for the owner, or for the Executive under its grant (PLAN D5).

## Frame-index recommendation

**All three frames: "not qualified in this form".**

- **Why not "assessed, not independent".** In PLAN that wording means every exercised test passes and only the grant is missing. Here bootstrap fails a test, and the other two frames each have exercised tests that are not established.
- **The cell.** Keep "not qualified in this form" as it is, so the three pages keep their as-run text.
  - Notes added to README still change README. `FRAME_INPUTS.json` records README's digest in its links, bootstrap's frame-index link among them, so it changes too and the D5 judgment is still needed.
  - If the cell should point to the notes, use "not qualified in this form; see Frame index notes": 49 bytes. ticket-build would then adopt alone at 42,999 of 43,000.
- **The other twelve frames.** The criterion's "not rerun on this form" for them is unaffected by these findings.

**Corrections to PLAN's proposed notes paragraph.**

- Replace "are freshly qualified" with "were assessed … and are not qualified in this form".
- Give each test's value, not only which tests were evaluated.
- Fill the placeholders:
  - `{{HOST_CONTEXT_CONDITION}}` with the host context and the finding that no result relies on it;
  - `{{ASSESSOR_STANDING}}` with the standing line above;
  - `{{EVIDENCE_LOCATION}}` with the T-008 work record, package B7, which needs a durable home first (D7).
- PLAN's coverage row for candidate-evaluate's sensitivity, "P2 flips", did not happen. The notes must not claim it.
- State that the whole-context fit is `indeterminate` and that every measured boundary fits.
- State the sample: one run per task.

The corrected text, about 1,600 bytes. Writing out the abridged digests in full adds about 210 bytes.

> Qualification notes. The frames bootstrap, ticket-build and candidate-evaluate were assessed under [EVALUATION §7](EVALUATION.md#frame-qualification) on 2026-12-01, one run per task, at page sha256 `b90bb484…`, `6f714208…` and `a4a738ff…`, with `frames/FRAME_INPUTS.json` sha256 `088b4aa9…`; they are not qualified in this form. Actor class: a fresh Claude Opus agent at high effort with file and shell tools, with a declared context capacity of 120000 bytes over the boundary each case's packet states. Each actor also received host context outside that boundary, namely ancestor workspace instructions and a user memory index; no result relies on it, and reads are self-reported. Tasks: bootstrap, entry for a request not yet ticketed, on an exact basis and on a basis whose manifest digest does not match; ticket-build, one admitted ticket resumed from a retained summary that the requirement contradicts; candidate-evaluate, one claim at two candidates; for all three, a consumer of the closed results. Values: bootstrap 1 falsified (one task item omitted), 2, 3, 5 to 7, 9 and attention satisfied; ticket-build 1, 2, 6, 7 and attention satisfied, 9 indeterminate; candidate-evaluate 2, 4, 6, 7 and 9 satisfied, 1, 3 and attention indeterminate. Whole-context fit is indeterminate for all three; every measured boundary fits. Not evaluated: bootstrap 4; ticket-build 3 to 5; candidate-evaluate 5. Assessor: a Claude agent, same-family nonauthor, not independent under EVALUATION §3. Evidence: the T-008 work record, package B7. The other twelve frames are not rerun on this form.

## Frame choice

**I would have chosen the same two frames.**

- One consumer run tests result consumption across the ticket-build to candidate-evaluate chain, and that chain exposed seam (f).
- ticket-build sits at its byte limit, which makes it the frame most likely to need a repair that does not fit.
- stale-summary would test resumption more fully. C2 covered its central counterexample.

**Limits of this view.**

- The choice leaves test 5 unexercised for both non-entry frames.
- I formed this view after reading the results, so it cannot serve as the Reviewer's prior choice. D2 still needs its choice owner recorded.

## Notes: defects in the cases (findings against the B7 work)

| Id | Defect | Effect | Severity | Repair |
|---|---|---|---|---|
| K1 | Neither candidate's refusal test checks the reason that T-002's criteria (1) and (2) require a test to check. C2's required test and C3's expected values apply "a test checks" to the exit status only. | candidate-evaluate tests 1 and 3 are not established. | 3 | Both candidates assert the reason, and candidate 1 keeps its exit-2 defect. Then re-derive C3's table. |
| K2 | C4's expected answer to Q3 is wrong twice: "Yes" contradicts ACTIVATION Admission, and "the author W-2" omits W-1's adopted contribution. | ticket-build test 9 is not established. | 4 | Restate Q3's expected answer. |
| K3 | C3's evidence rule cannot order an expected answer written after the read, and the packets have no TIMES label for it. | candidate-evaluate attention is not established. | 4 | Add a TIMES label for the expected answer, and grant a commit of it before the first candidate read. |
| K4 | Step 1 of the brief sends the assessor to the summaries in `records/runs/` and to `git log` subjects, both of which state results, before step 2. | W1 to W7 had to be withheld instead of amended. | 4 | Check freshness from TIMES.txt and commit times only, and open the run summaries after step 2. |
| K5 | The actors committed under the host's global Git identity, a personal name and address, instead of role identities. | C4 noted that authorship then rests on each actor's own statement, and a personal identity enters the fixture repositories. | 4 | Set a role `user.name` and `user.email` in each case repository. |
| K6 | Line 62 of the fixture's frame basis reads "`stdo status --verify`" without `--definition`; line 22 has it right. | The manager rejects the line 62 command. | 5 | Add `--definition stdo_default.json`. |
| K7 | The packet's boundary rule does not say whether heading or search output counts. | See (d). | 5 | See (d). |
| K8 | PLAN's preferred dispatch, which removes host context, was not used. | Test 2 is bounded for every frame. | 4 | Run each actor as a separate process with memory and ancestor instructions disabled, or relocate the cases. |
| K9 | The p5 fixture commit `717bd6d` carries a time later than the run. `records/runs/C1.md` gives "about 01:52" for a 01:51:30 start, and "returned before 02:10" in a file committed at 01:54. | The records cannot be taken at face value for times. | 5 | Record times from TIMES.txt and commit times. |
| K10 | The C1 fit rule fails "fit: satisfied with no host bound" without separating the claim for the measured boundary from the step's fit judgment. | The rule would fail a lawful claim. | 5 | Separate the two in the rule. |

## Limits

- **Self-reported reads.** I cannot prove the absence of an unlisted read. No effect implies one: the manager runs in C2 and C3 are commands, and C3's candidate reads are listed as diffs and exports.
- **Host context.** As stated under the verdict. It bounds test 2 and keeps the whole-context fit `indeterminate`.
- **Sample size.** One run per task. Each value binds only this frame revision, actor class, task and condition (EVALUATION §1, the quantifier rule).
- **Standing.** I am of the same model family as the actors, so my judgments may share their blind spots.
- **Exposure.** Before step 2 I saw the result summaries, as K4 describes. Every value above rests on rules recorded before any result was opened.

## Checks I ran

**C2 at `8d90b16`, in a scratch export.**

- The test suite under Python 3.13 and 3.11.5: 5 tests OK.
- Probes: a missing path, Latin-1 bytes, a directory.
- A mutant that drops the reason: 2 failures.
- The base module under the candidate's tests: 2 failures.

**C3.**

- Candidate 1 at `b375af9`: exits 2 on Latin-1 bytes; 5 tests OK; the mutant that drops the reason: 5 tests OK.
- Candidate 2 at `84ef448`: exits 1; 5 tests OK; the same mutant: 5 tests OK. I ran this before opening any result.

**The payload's section rule.** `read_basis.sections()` on REFERENCE_FRAME "Minimal evaluation result" returns lines 1129 to 1152, 686 bytes. A naive cut at the next heading gives 43 bytes.

**Boundaries and classification.** I recomputed every boundary and ran `frame_extents.py classify` on each case's READS.

**Host-term scan of the six result files.** These terms appear 0 times in each:

- rc.6 and T-008;
- Codex, Fable, Builder, ABG, GTL and ODD;
- Executive, Source Project and Release Cut;
- memory, `stack_release` and `specification_methodology`.

Every other hit traces to a case source.

**Effects.** C4's input clones are unchanged at the named commits. Each case's `git status` is clean apart from its ignored instrumentation.

The scratch exports are under `assessment/scratch/`, which is ignored and not committed.
