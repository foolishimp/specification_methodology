# Evaluation of the code: minor findings of the first build

Subject: `build_tenants/typescript/src`, `scripts` and `packaging` as
committed at `0b88d6a`, trees `ff59311`, `75a8c92` and `25e60d2`. These are
the identities in `.stdo-builder/given/write-code.json`. The working session
since the last evaluation changed nothing: `git status` is clean and the trees
are those the last yes was given on. The change under the ticket is the one
`0b88d6a` made to `src/flows/` (gather, question, run, show, step, workspace)
and `src/library/library.ts`.

The meaning was tested against `specification/requirements/` (tree `f31806c`;
for this ticket REQ-ALG-012 and REQ-FLOW-003), the intent's guard rails, the
ticket `261119-b20d-minor-findings-of-the-first-build` and its acceptance, and
design D74 to D76. It is judged as small work: does the code cover the
ticket's three items, and no more?

## For the PO first: write-code cannot close by further attempts

The check "the code names every requirement and no other" says no. This is a
check of form, and the verdict does not rest on it. What is new: one more
working session, under small work, has now left the code and that check as
they were. Further attempts will do the same. Only a change by the PO closes
it: to the check, to the places, or to the scope of this ticket.

What the check found (`.stdo-builder/local/found/write-code.md`), confirmed by
`git grep` over the code's places:

- Missing: REQ-METHOD-001, REQ-METHOD-002, REQ-METHOD-004, REQ-PARAM-002,
  REQ-VERIFY-001 and REQ-VERIFY-003. Each is named in `tests/` and nowhere in
  the code. The three REQ-METHOD names are carried by `src/method/graph.json`,
  which is JSON and holds no comment. REQ-VERIFY-001 and REQ-VERIFY-003 are
  carried by the tests, so naming them in the code would claim what the code
  does not do. REQ-PARAM-002 left the code when the user moved `measure.mjs`
  from `scripts/` to `tests/` in `9f4ce18`.
- Extra: REQ-ALG-099. It is the break planted in the compliance self-test,
  `scripts/compliance.test.mjs:30` and `:111`.

None of these lies in the ticket's three items. The gap was there before this
ticket.

## What was run

- `sh build_tenants/typescript/tests/run.sh`: `tsc --noEmit` passes. Vitest
  gives 29 files and 377 tests, all passing. `compliance.mjs` reports 90
  modules against 43 requirements and no break. It exited with 0, and the
  checkout was left clean.
- `git grep` of the six missing names and the extra one, as above.
- The installed `stdo-builder` was not run, so nothing was written in this
  checkout.

## Tested against the meaning

- **Item 1 (QA-08), against REQ-ALG-012, "starts no session and changes
  nothing in the workspace", and D74.** `show.ts` calls no `gather`. For each
  active ticket it reads `.stdo-builder/local/found/snapshot.json` and decodes
  it by `snapshotOf`. `snapshotOf` is used nowhere else, so no step reads the
  record in place of the workspace (guard rail 3). `gather` writes the record
  for a ticket's checkout each time it runs (`gather.ts:146-158`), by a write
  beside the place and a rename onto it. The answer flow gathers again after
  its commit (`question.ts:108-109`). The written form covers every field of
  `Snapshot`, `VectorFacts`, `Given`, `CheckResult` and `BranchTicket`
  (`algorithms/facts.ts:14-60`). The record holds identities and results, not
  content (guard rail 5). It lies under `.stdo-builder/local/`, which git
  ignores, so it does not move the checks' memo key. `stands` still works out
  the standing when it is asked. Met.
- **Item 2 (QA-13), against REQ-FLOW-003, "exactly one of four ways", the law
  "it stops and says so", "with what the user can do next", and D75.** `run`
  now has the type `Flow<Ran>`. Its outermost `Effect.catch` (`run.ts:141-147`)
  turns every `Fault` into an ending, and `faultWhy` covers all three members
  of the union. With no step started, the ending is refused (exit 2). Once a
  step has started, it is stopped at `at.vector` (exit 1). `step` sets
  `at.vector` and sets it back after an inner workflow (`step.ts:209,235`).
  The why names what failed and says "Put right what it names, then start a
  run again". The ending is logged as `run ended`. Where the log itself
  refuses, the ending is shown and not logged. Met.
- **Item 3, against REQ-ALG-012, REQ-FLOW-003 and D76.** `show` makes no
  identity and does not call C1. `openWorkspace` and `boardOf` only read
  files. `show`'s git calls are `for-each-ref`, `rev-list --merges`,
  `rev-parse --verify` and `diff --numstat` between commits
  (`kit/three_way_merge.ts:93,188-217`). None of them writes an index.
  `show_during_run` passes. Met.
- **No more than the ticket asks.** Each part of the change serves one of the
  three items: the record and its encoding, the fault ending and the `at`
  tracking, and the refused `fault` words. Nothing else changed. Met.
- **The code names the requirements it carries out.** The new names are
  REQ-ALG-012 in the headers of `gather.ts` and `workspace.ts`, which now
  produce `stands`' input. Met for the change. The older gap is the check of
  form above.

## Findings

Severity is on the frame basis's scale.

- **F1. Severity 3. Present before the ticket.** The check "the code names
  every requirement and no other" says no (see the top). Depends on it:
  write-code cannot close, so the ticket cannot be merged, until the PO acts.
- **F2. Severity 5. Carried and re-read.** A fault after take-up and before
  any step is logged without its ticket. `faultEnding`'s refused branch
  (`run.ts:75`) drops `at.ticket`, so `logStep` passes the entry over
  (`algorithms/stands.ts:54`), and
  `show`'s "last run" for that ticket still gives the run before.
- **F3. Severity 5. Carried and re-read.** When a run stops on a vector's
  first attempt, the record names no found file. `step` writes `found/<v>.md`
  after its last gather (`step.ts:286-288`), and `gather` sets `found` only
  where that file already exists (`gather.ts:135`). This happens when a check
  cannot be run, or when one attempt is allowed. `show`'s held-up line then
  leaves out "what was found is at …" (REQ-ALG-012, "where what they found is
  kept"). Before the repair it gave that place. The run's own ending still
  names it.
- **F4. Severity 5. Carried and re-read.** The answer command now runs every
  command check a second time. The memo key holds the checkout's root
  (`checks.ts:163-169`), and the committed answer changes it. That costs about
  50 s for this product. No requirement bounds the answer's time.
- **F5. Severity 5. Carried.** A fault after the last step, for example in
  the merge, gives "stopped" at the last step's vector. So does a
  `LogRefused` on the `run ended` note of a run that has merged. The user then
  reads "stopped" for a ticket that is done. D75 accepts the first case.
- **F6. Severity 5. New.** An active ticket with no record yet is shown only
  as "active", with nothing it waits on. That is the case for a checkout made
  before this build, or one whose run faulted before its first gather.
  REQ-ALG-012 asks what an active ticket waits on. `show`'s words also do not
  say that the standing is as the last run found it. D74 chooses both.
- **F7. Severity 5. New.** The library's `run` calls `opened` before the run
  flow (`library.ts:89-102,207-209`), outside D75's bound. A fault there still
  exits 4 with raw words and is not logged. `isRepository` and `currentLine`
  use `git` and not `must` (`kit/three_way_merge.ts:72,86`), so this happens
  only when git cannot start or runs over, or when the folder's real path
  cannot be read. It matches D75's "its flow".

Count: one finding of severity 3 (F1, a check of form, present before the
ticket and outside it). Six of severity 5. None of severity 1, 2 or 4. No
finding breaks a guard rail, and none lies inside the acceptance of the
ticket's three items.

For the PO, and not findings of the code:

- REQ-FLOW-003's list of reasons for stopped names no fault. The stopped
  ending for a fault rests on the law "it stops and says so" and on D75.
- D68 still names `scripts/measure.mjs`, which is now `tests/measure.mjs`.
