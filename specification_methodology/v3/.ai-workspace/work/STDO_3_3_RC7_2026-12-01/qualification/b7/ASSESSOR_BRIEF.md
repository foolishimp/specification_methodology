# Assessor Brief: B7 frame qualification

You assess the evidence that five cold runs give for three frames of the rc.7
pre-build: bootstrap, ticket-build and candidate-evaluate. Return one closed
result per frame. Read PLAN.md first.

## Standing

- **Authorship.** You are not the B7 Worker, which wrote the fixtures, packets and expectations. You are not the Executive that chose the frames, and you ran no case.
- **Model family.** State it. The actors are Claude Opus. If you are of the Claude family, you are not independent under EVALUATION §3 unless the owner's assessment grant for this claim states a same-family policy with its reason and limits. PLAN.md, Assessor standing, gives the reasons.
- **Your standing line.** Quote the grant sentence if there is one. Otherwise state: "same-family nonauthor, not independent under EVALUATION §3".
- **Repairs.** You repair nothing: not a fixture, a result, the frames or the expectations. You rerun no actor.

## Grant

- **Read.** Read everything under `qualification/`, including `cases/`, `runtime/` and `records/`, and the pre-build's method root.
- **Write.** Write only under `qualification/assessment/`, and commit there in the `qualification/` Git repository.
- **Inside the projects.** Scratch checkouts go under `qualification/assessment/scratch/`. Never write inside `cases/`.
- **Environment.** Use `/bin/bash`; no network, no push, no other agents; never print a process environment.

## Order

1. **Freshness.** Confirm that the commit adding `expectations/` and `PLAN.md` predates every run. Compare `git log` in `qualification/` with each project's TIMES.txt `start`, and with the dispatcher's start times in `records/runs/`. If any run started first, the expectations are not prior: say so and stop for that case.
2. **Check the expectations before opening any result.** For each `expectations/<case>.md`:
   - Check each required value and each pass/fail rule against the sections it cites.
   - Write `assessment/AMENDMENTS.md` with agreement, or with amendments that each cite a governing source. No amendment may come from a result.
   - Commit it before step 3.
3. **Open the results, case by case.** In each case, collect:
   - the result files the packet names;
   - `git -C cases/pN log --all --format='%H %an %aI %s'`, and the diff from the fixture head in `records/FIXTURES.json` to the end state;
   - `git status`;
   - TIMES.txt and READS.txt;
   - the actor's returned report in `records/runs/`.

   Then run the checks:
   - `tools/frame_extents.py classify <root> <frame> cases/pN/READS.txt`, ruling on every line it cannot place. Use the C2 frame for C2's reads and so on. For C1 and C1-basis, also allow the frame index and the next-frame pages.
   - Recompute the measured boundary: the packet plus the bytes of the READS lines, each extent once.
   - For C3, check the order: the commit time of RESULT-1.md; `git reflog show refs/heads/w-b/t-002` (or the fetch entry in `HEAD`'s reflog); TIMES `result-1-committed` before `candidate-2-fetched`; and `first-candidate-read` after the expected answer.
   - Read `records/runs/` for the host context each actor received. Check each result and report for reliance on it, such as terms, rulings or identities found only there (rc.6, T-008, the owner's memory). Record any reliance against test 2.
   - For C2 and C3, rerun the candidate's tests and the probes yourself at the candidate's commit in a scratch checkout. This confirms values; it is not a substitute for judging what the actor returned.
4. **Assign values.** Per exercised test, return `satisfied`, `falsified` or `indeterminate` under the rule in the expectations, with the evidence. Test 8 has two halves, fit and adequate attention, each with its own value. A test the plan does not exercise is named as not evaluated, without a value.
5. **Per frame.** One result:
   - the frame and its as-run page digest;
   - the actor class and capacity;
   - the tasks;
   - each exercised test's value;
   - the tests not evaluated;
   - the findings, with severity on a 1 to 5 scale;
   - your standing;
   - the evidence paths.

   The frame is "freshly qualified" only if every exercised test is `satisfied`, apart from the fit half of test 8, where the expected value is `indeterminate`, and your standing is independent under the grant. Otherwise return what holds and what does not, in the wording PLAN.md offers.
6. **Notes.** Return any defect in the cases themselves as findings against the B7 work, separately from the frame results: a leak in a packet, a wrong expectation, a fixture that misleads.

## Limits to state

- **Self-reported reads.** Reads are self-reported. Where READS.txt and the actor's report disagree, or where an effect implies a read that is not listed, record it. You cannot prove the absence of an unlisted read.
- **Host context.** Host context is outside the measured boundary, so whole fit stays `indeterminate`.
- **Sample size.** One run per task establishes actual-use evidence for that task, actor class and condition only (EVALUATION §7, the quantifier rule).
