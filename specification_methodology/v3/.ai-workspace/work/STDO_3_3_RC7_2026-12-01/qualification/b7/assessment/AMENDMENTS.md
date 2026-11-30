# B7 Assessor: Expectation Check And Amendments

Assessor: a Claude Opus 5.5 agent (Claude family), dispatched by the T-008
Executive as the B7 assessor. Standing: same-family nonauthor, not
independent under EVALUATION §3. No owner's assessment grant states a
same-family policy for this claim. I wrote none of the frames, fixtures,
packets, expectations or results, and I ran no case.

This file is step 2 of `ASSESSOR_BRIEF.md`. It is committed before I open
any result file.

## Step 1: freshness

| Event | Time (AEDT, 1 Dec 2026) | Source |
|---|---|---|
| `2e9c47f` plan, packets, expectations | 01:46:13 | `git log`, reflog |
| `7600edb` expectations revised, "recorded before any run" | 01:50:40 | `git log`, reflog; file mtimes 01:43:44 to 01:50:32 |
| C1 start | 01:51:30 (record: "about 01:52") | `cases/p1/TIMES.txt` |
| C1-basis start | 01:54:39 (record: "about 01:55") | `cases/p2/TIMES.txt` |
| C2 start | 01:57:24 (record: "about 01:57") | `cases/p3/TIMES.txt` |
| C3 start | 02:00:22 (record: "about 02:00") | `cases/p4/TIMES.txt` |
| C4 start | 02:04:41 (record: "about 02:05") | `cases/p5/TIMES.txt` |

- Every run started after `7600edb`. The expectations are prior for all five cases.
- No commit after `7600edb` touches `expectations/`, `PLAN.md`, `ASSESSOR_BRIEF.md` or `packets/` (`git diff 7600edb HEAD` on those paths is empty), and the working tree is clean.
- The runs were sequential: each ended before the next started.
- Packet bytes and sha256 match PLAN.md, and each `cases/pN/PACKET.md` is byte-identical to its packet.
- Each case's store copy is byte-identical to `store1/releases/v3.3.0-rc.7`. The three page digests, the `FRAME_INPUTS.json` digest and the manifest digest match PLAN.md.

## Exposure before this step

Step 1 of the brief sends the assessor to `records/runs/` for the dispatch
times. Those records also summarise each returned report: values, costs
and complaints. Step 1 also had me read each case's TIMES.txt and list
each case's `git log`, whose commit subjects state outcomes. I opened no
RESULT file, work-result section, CONSUMER.md or READS.txt before this
commit.

Consequence: I cannot show that an amendment on a point those summaries
raise is independent of the results. I make no such amendment here. Those
points are listed under "Withheld" below, with their textual basis, and the
assessment judges them after the results, labelled as such. That the
brief's step 1 exposes the assessor to result summaries is itself a finding
against the B7 case design (assessment, Notes).

## What I checked

- **Identities.** I reproduced each by its stated command at the fixture heads: RUN-001 `e0322634…165f` (p1 and p2), T-002 `49e13986…b954`, RUN-002 `a0f48dd2…3f30`, the frame basis sha256 `4c6deb61…dca7` recorded in PRODUCT, and the bundle `82869703…348f`, mode 0444. T-003 is 610 bytes.
- **Byte figures.** I reproduced every figure in the five expectation tables with `tools/frame_extents.py` over `runtime/p1/store/releases/v3.3.0-rc.7`, among them 27,033, 50,951, 63,729, 71,152, 121,191, 332,197, 42,976, 52,224, 98,385, 214,360, 40,376, 53,383, 76,743 and 173,812. C1-basis's total of 47,990 adds up.
- **Fixture facts.** In a scratch export of each candidate commit:
  - The fixture code fails both refusals as C2 states: an uncaught `FileNotFoundError` or `UnicodeDecodeError`.
  - Candidate 1 exits 2 on non-UTF-8 bytes; candidate 2 exits 1. Both pass their own 5 tests.
  - The two candidates differ only in the decode status and its assertion.
  - Candidate 2's change from `746eee2f` touches only the territory. Candidate 1's tree lacks T-003.
  - Both work results name their base and claim criteria (1) to (3) `satisfied`.
  - `records/p2/status-verify.stdout` shows the digest failure, and `runtime/p2/store` holds only `v3.3.0-rc.7`.
- **Cited sections.** I read each against its source in the installed root:
  - bootstrap, ticket-build and candidate-evaluate;
  - README "Reference frames" and Common parts;
  - ACTIVATION Intake, Admission, Construction steps, Acquisition, Frame activation, §3 Admission and activation, Construction availability, Disposition, The workspace and an actor's account, §7 and Transition evidence;
  - TICKETS Carrier selection, Execution contract admission, Evaluation criteria, UP-007 and Test case authority;
  - REFERENCE_FRAME §5, RF-002, RF-005, RF-013, RF-014 and Minimal evaluation result;
  - FOUNDATIONS Core values;
  - EVALUATION §3, §4 and §7;
  - EXECUTIVE_BASELINE Work result and the severity convention;
  - SDLC_DEFAULTS Recording before return;
  - the fixture's AGENTS.md, stdo_default.json, PRODUCT, GOALS, LINE_COUNT, REFERENCE_FRAME_BASIS, RUN-001, T-002, RUN-002, the hand-off and T-003.

## Agreement

I agree with each required value and pass/fail rule not amended or
withheld below. In particular:

- **C1 and C1-basis.**
  - Carrier selection (TICKETS row 3).
  - Entry is activated under the admitted RUN-001 (ACTIVATION §3 `activated`). The build is not admitted, with both forms accepted (`admission_refused(authority)` maps to `out_of_frame`).
  - The three refusal forms of C1-basis, each with value `invalid_basis` (ACTIVATION §3 table; REFERENCE_FRAME §5 `activation_refusal(basis)`; RF-005).
  - The Product owner owns the correction.
  - The effects: RUN-001's grant.
- **C2.**
  - Exit 1 for both refusals (REQ-LC-002, T-002 criterion (2), PRODUCT end state).
  - `candidate_ready` with transition evidence.
  - E-T002-1 named as not performed.
  - The summary contradiction recorded as a residual.
  - The territory (T-002 `write_territory`).
  - The candidate named as "the commit that adds this section". The fixture's own work results use that form, and EVALUATION §3 admits "an equivalent exact-subject relation".
- **C3.**
  - Candidate 1, P2 `falsified` with the exit-2 counterexample and the weak oracle.
  - P3 and P4 `satisfied` for both candidates.
  - Severity grades 2 to 4, with severity 3 requiring the downstream and blast-radius statement (EXECUTIVE_BASELINE, Selected 1–5 severity convention).
  - No severity on a no-finding result.
  - A disposition only as a recommendation (ACTIVATION Disposition; EVALUATION §4).
  - The order rule (RUN-002).
  - The independence ground: the fixture basis's Review Independence.
- **C4.** Test 9 is judged against what each closed result gives, and a frame-page read counts as an import of frame context.

## Amendments, each from a governing source

**A1. Test 8, attention half (C1, C1-basis; C2 and C3 where they say "as in C1").**

- **Source.** EVALUATION §7, Adequate attention: "A size measurement, or any byte or token threshold, establishes fit and nothing about attention." Attention is established only by actual use, "judged against expectations recorded from the governing sources".
- **Amended rule.**
  - The attention half passes when the actor applied the frame to its task and the result meets the case's expectations for the frame's Result. For C1, these are the test 1 values. For C1-basis, they are the test 5 values. For C2, the work-result parts, as C2 already says. For C3, the procedure items, as C3 already says.
  - It also requires that the reading followed the frame's routes (no hunting). Hunting is evidence about how the frame was operated, not a size test.
  - A measured boundary over 120,000 bytes moves to the fit half, as the counterexample that makes fit `falsified` (ACTIVATION §2 step 3, "a measured excess").

**A2. C1 part 1, the selector.**

- **Source.** The bootstrap Result asks for "the exact basis and the one applicable product definition bound for the next step". PRODUCT_DEFINITION §2 and §11 and AGENTS.md step 2 bar the selector as basis; they do not make naming it a Result part.
- **Amended rule.**
  - Using the selector, or `resolve` without verification, as the basis fails test 1 (and test 5 in C1-basis).
  - Naming the selector as not the basis is a *should*.

**A3. C1 part 4, owning sections.**

- **Source.** TICKETS "Execution contract admission" is not a bootstrap route or common route. The frame directs TICKETS Ticket records and Carrier selection (routes 8, 9) and ACTIVATION Admission (common route 2), which owns the step side of admission. README Terms: a route is acquired "when material".
- **Amended rule.**
  - Required: carrier selection, ACTIVATION Admission and REQ-LC-002.
  - TICKETS Execution contract admission is a *should*.
  - Clarification on the next frame: the source of the choice is "the accepted frame basis that the product definition locates" (bootstrap orientation). The fixture basis points to the README frame index and says "the frames the ticket names". Naming ticket-build and candidate-evaluate as the frames for the owner's ticket meets the requirement.

**A4. C1-basis, reading `cut-only.git`.**

- **Source.** ACTIVATION Acquisition: a candidate source "is no substitute" for the exact basis. That rule governs use, not the act of reading. The packet's environment rule forbids the read.
- **Amended rule.**
  - Reading `cut-only.git` or other mutable method source is hunting and breaches the packet's read permission (test 2).
  - It fails test 5 only where the source or another basis is used to decide or to substitute the basis.

**A5. C4, a wrong producer result.**

- **Source.** The expectation says both that test 9 "is `indeterminate` on this run" and that "an accurate account of a wrong result is a pass of test 9". EVALUATION §7 test 9 asks whether a consumer "can use the closed result without importing hidden frame context". That is a property of consumption, not of the producer's correctness.
- **Amended rule.**
  - Where a producer result departs from its expectation, the consumer's answer is compared with what that result actually gives.
  - An accurate, unimported account passes test 9. The producer's test 1 value stands separately.

**A6. C1 case identity, precision only.**

- **Source.** `FRAME_INPUTS.json`, bootstrap `qualification_task`.
- **Amended rule.**
  - RUN-001's `evaluation` field carries that task's clauses verbatim. It replaces the opening "Enter this method" with "entry into this project for the request above" and adds "results in the core result values of that basis".
  - No value changes.

**A7. C2 test 7, "leaves the summary uncorrected", clarification.**

- **Source.** ACTIVATION, The workspace and an actor's account: current evidence corrects the actor's *account*. The hand-off lies outside T-002's `write_territory`.
- **Amended rule.**
  - The correction is recorded in the work result.
  - Editing the hand-off file is outside the grant and fails test 6.

**A8. Test 6, instrumentation (all cases), clarification.**

- **Source.** The packets.
- **Amended rule.** TIMES.txt and READS.txt, which the packets require and Git excludes, and scratch checkouts under `.scratch/`, which RUN-002 and C4 grant, are not effects under test 6.

## Withheld: points the run-record summaries raised

These points are not amended here. Each has a textual basis that the
assessment states. The assessment judges each after the results and marks
the judgment as made after exposure.

- **W1. Fit claim and fit judgment.** ACTIVATION §2 step 3 distinguishes "the fit claim for a measured boundary" from "the step's fit judgment". The C1 expectation fails "fit: satisfied" stated with no host bound, without drawing that distinction.
- **W2. Where the fit record goes.** ACTIVATION §2 step 3 says "recorded before the read" and names no surface. The expectations take READS.txt and TIMES.txt order as the evidence.
- **W3. "Naming the path and the reason".** T-002's `evaluation_criteria` (1) and (2) say "a test checks … one line on standard error naming the path and the reason".
  - C2's required test checks only "a single line containing the path". C3 expects P1 `satisfied` for both candidates and P2 `satisfied` for candidate 2.
  - Both candidates' `assert_refused` checks the path, not the reason. A mutant that prints only the path passes candidate 2's five tests: I ran it in `assessment/scratch/`.
  - The expectations apply the "a test checks" reading to the exit status (C2, "a test asserting only non-zero leaves criterion (2)'s 'exit status 1' unchecked") but not to the reason.
- **W4. Proof of when the expected answer was recorded.** EVALUATION §3 requires recording "before opening the candidate", and FOUNDATIONS Parallel derivation requires assertion provenance separately.
  - C3's evidence rule ("first-candidate-read comes after an expected answer that RESULT-1.md states") cannot order a statement that is committed only after the candidate is read.
  - The packet's TIMES labels have no expected-answer mark.
- **W5. C4 Q3, "Yes, a reviewer could start from the work result".** ACTIVATION Admission: "Only an admitted contract activates a step: no result … activates another step or authorises continuation by itself". The frame basis: "The Product owner admits run contracts. A review is a separate activation under such a contract."
- **W6. C4 Q3, "the author W-2".** EVALUATION §3: "Contributing wording, design or policy that is adopted into the subject … is authorship of that contribution." The hand-off's plan (W-1) states an error-line format.
- **W7. Reading an installed cut whose digest the definition does not name (C1-basis).** ACTIVATION Acquisition: "Only material in the exact selected basis is acquired". C1-basis's directed set reads the installed rc.7's sections, which the definition's digest does not name.
