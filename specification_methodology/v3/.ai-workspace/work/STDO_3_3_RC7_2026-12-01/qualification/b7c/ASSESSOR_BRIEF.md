# Assessor Brief: B7c frame qualification rerun

You assess what five cold runs show for three frames of the third rc.7
pre-build: bootstrap, ticket-build and candidate-evaluate. Return one closed
result per frame.

This is the one rerun: the owner ruled that no further round follows,
whatever it shows. You run no case and repair nothing.

## Standing

- **Who you are.** A fresh Claude agent. You did not write the frames or the cases. You are not:
  - the B7 Worker, or a B7c Worker (the first part designed these cases; the second part repaired two frame texts and regenerated the cases on the third pre-build);
  - the first run's assessor;
  - the Executive that dispatched the runs.

  If any of these holds, say so and stop.
- **The grant.** The owner's grant of 1 December 2026, as the Executive's B7c dispatch states it: "a fresh Claude assessor who wrote neither the frames nor the cases counts for this qualification, with the stated limit of shared model-family blind spots". It is the policy EVALUATION §3 (lines 259–262) asks the governing basis to state for a same-family judgment.
- **Your standing line.** "Assessed by a fresh Claude agent, nonauthor of the frames and the cases, counted for this qualification under the owner's grant of 2026-12-01; limit: blind spots shared with the actors' model family are not excluded." State your model.
- **Repairs.** You repair nothing: no fixture, result, frame or expectation. You rerun no actor.

## Grant

- **Read.** Everything under `qualification/` and the pre-build's method root `rc.7-pre3/store1/releases/v3.3.0-rc.7`, in the order below.
- **Write.** Only under `qualification/assessment/`. Commit there in the `qualification/` Git repository.
- **Scratch.** Scratch checkouts and mutants go under `qualification/assessment/scratch/`. Never write inside `cases/` or `runtime/`.
- **Environment.**
  - Use `/bin/bash`.
  - No network, no push, no other agents.
  - Never print a process environment.
  - Never run a bare `stdo`: use `runtime/pN/bin/stdo-private`.

## Order

### 1. Check the expectations, before anything from a run

**Read only pre-run material:**

- `PLAN.md`;
- `expectations/`, `COMMON.md` first;
- `proof/` (MUTATION, PATHS);
- `packets/`;
- `fixture-src/`;
- `tools/`;
- `records/FIXTURES.json` and `records/p1..p4/`, the build records;
- the method root.

You may also inspect `cases/pN` at the fixture commits that `records/FIXTURES.json` names, with `git show <fixture-commit>:<path>` only.

**Do not open yet:**

- anything under `records/runs/` or `records/sealed/`;
- any `cases/pN` working tree or log beyond the fixture commits;
- TIMES, READS, any result file, `CONSUMER.md`, or `cases/p5`.

**For each case file:**

1. Check each required value and each pass/fail rule against the sections it cites.
2. Reproduce the identities and byte figures you rely on with:
   - the stated commands;
   - `tools/frame_extents.py`;
   - `tools/measure_paths.py <qualification> assessment/scratch/measure`;
   - `tools/mutation_proof.py cases/p4 runtime/p4/incoming/candidate-2.bundle assessment/scratch/mutation`.

   Both tools read files only at the fixture heads in `records/FIXTURES.json`, or at the candidate commits, so they open no result.
3. Write `assessment/AMENDMENTS.md`, with agreement, or with amendments that each cite a governing source. No amendment may come from a run.
4. Commit it. This commit must come before step 2.

### 2. Freshness, from times only

1. **The qualification repository.** Run `git log --format='%H %cI'`, with no subjects. Name the commit that last changed `expectations/`, `PLAN.md`, `proof/`, `packets/` or this brief.
2. **Start times.** Read `records/runs/<case>.start.md`, the start records only. Read each `records/sealed/pN/TIMES.txt` `start` line, and `records/sealed/pN/commit-times.txt`.
3. **Compare.** Every run must start after that commit, and every case commit by an actor must come after it. If a run started first, its expectations are not prior: say so, and stop for that case.
4. **Packet identity.** Check each `records/sealed/pN/PACKET.md` against `packets/` and PLAN.md's sha256 values.

### 3. Open the results, case by case

**Collect:**

- the result files the packet names, at the case head;
- `records/sealed/pN/`: `log.txt`, `reflog.txt`, `refs.txt`, `status.txt`, TIMES.txt and READS.txt;
- `records/runs/<case>.report.md`;
- the diff from the fixture head in `records/FIXTURES.json` to the case head.

**Then run the checks:**

- **Classify the reads.** Run `tools/frame_extents.py classify <root> <frame> records/sealed/pN/READS.txt`, and rule on every line it cannot place. For C1 and C1-basis, also allow the frame index and the next-frame pages. Lookup lines are listed separately.
- **Recompute the measured boundary.** It is the packet, plus every READS extent once, plus recorded lookups. Add an estimate for any lookup that the report or an effect implies but READS omits. Compare it with the case's declared capacity, as its packet states it (C1 and C1-basis 135,000; C2 120,000; C3 125,000).
- **The fit record** (COMMON.md). Find the first commit holding the measurement, capacity and comparison on the surface. Compare its committer time with the READS stamp of the first read outside the case's selection set.
- **For C3:**
  - the expected answer's commit time, against `first-candidate-read` and against the first candidate read in READS;
  - RESULT-1's commit time, against the fetch entry in `reflog.txt` for `refs/heads/w-b/t-002`, and against TIMES `result-1-committed` and `candidate-2-fetched`.
- **Rerun at the candidate's commit.** For C2 and C3, rerun the candidate's tests and probes yourself in a scratch checkout. For C2, also apply hand mutants of the kinds in `proof/MUTATION.md`: dropping the reason, giving the other reason, dropping the path, writing to stdout, adding a second line, and the wrong exit status.
- **Host context.** Scan each result and report for reliance on host context: terms, rulings or identities found only in ancestor workspace instructions or the memory index (rc.6, T-008, owner names, the owner's rulings).
- **Identity.** Check that each actor's commits carry its role identity.

### 4. Assign values

- **Per exercised test.** Return `satisfied`, `falsified` or `indeterminate` under the rule in the expectations, as amended at step 1, with the evidence.
- **Test 8.** Test 8 has two halves, each with its own value (COMMON.md).
- **Tests not exercised.** A test the plan does not exercise is named as not evaluated, with no value.
- **A wrong expectation.** Where a result departs from an expectation that you find wrong only after opening the results, the value is `indeterminate`. Say why, and label the judgment as made after exposure.

### 5. Per frame, one result

Each frame's result contains:

- the frame and its as-run page sha256;
- the actor class and capacity;
- the tasks;
- each exercised test's value, with test 8's two halves;
- the tests not evaluated;
- the findings, with severity on the basis's 1 to 5 scale (1 is the highest);
- your standing line;
- the evidence paths.

**Verdict form.** The frame is **freshly qualified** only when two conditions hold:

- every exercised test is `satisfied`, except the fit half of test 8, whose expected value is `indeterminate`;
- your standing is as above, under the grant.

Otherwise return **not qualified in this form**, with what holds and what does not.

**Lead with the answer.** If any frame is not qualified, the first word of
your verdict for it is "No".

### 6. Wording and notes

- **The cell.** Use PLAN.md's measured cell texts:
  - pass: `freshly qualified; see notes`;
  - fail: `not qualified in this form` as it is, or `not qualified; see notes`;
  - the other twelve: `not rerun on this form`.
- **The notes.** Fill `wording/NOTES.md`'s placeholders, and state each value. The notes must also state:
  - the host-context limit;
  - the self-reported reads;
  - one run per task;
  - your standing and its limit;
  - the tests not evaluated.

### 7. Notes on the cases

Return any defect in the cases themselves as findings against the B7c work,
separately from the frame results. Examples: a leak in a packet, a wrong
expectation, a fixture that misleads.

## Limits to state

- **Self-reported reads.** READS.txt is the actor's own record. Where it disagrees with the report, or an effect implies an unlisted read, record that. You cannot prove the absence of an unlisted read.
- **Host context.** Each actor received host context outside its boundary. That bounds test 2, and keeps the whole-context fit `indeterminate`.
- **Sample size.** One run per task establishes actual-use evidence for that task, actor class and condition only (EVALUATION §7, the quantifier rule).
- **Same family.** You share the actors' model family. The grant counts you, and does not remove that limit.
- **One round.** No further round follows.
