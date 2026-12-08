# Findings on the build, ticket 261206-130536-78cc-a-run-that-stopped

Verdict: yes.

Both grounds for no in the last findings are met. No new ground was found.
The tests pass.

## What was judged, and against what

- Judged: the design, tests and code as they stand in this folder.
  - Since the last evaluation (commit 648e33ba), seven files changed and none
    is committed: `design/CALCULUS.md`, `design/DECISIONS.md`,
    `design/NAMES_RECORD.md`, `packaging/INSTRUCTIONS.md`,
    `src/flows/changed.ts`, `src/flows/step.ts` and
    `tests/references.scenario.test.ts`. The trees at HEAD are the ones the
    packet names as they were: design `b4aacc13`, tests `b82609f0`, src
    `9cbcbfa4` and packaging `9039babc`.
  - Since e312faf5, the branch changes 20 files. No file is untracked.
    `scripts` is unchanged.
- The meaning was judged against:
  - REQ-ALG-008, including L1 (missing identities: the framework asks);
  - REQ-FLOW-001: the row on the framework's own files, and the sentence at
    `specification/requirements/FLOWS.md:73-82` on what an unfound process
    writes, as the owner amended it on 8 December 2026;
  - REQ-FLOW-003-S1 (`FLOWS.md:444-467`), REQ-FLOW-003-L3 and
    REQ-FLOW-007-L2;
  - REQ-METHOD-007;
  - the ticket's triage and its rulings;
  - the grounds for no in the last findings.
- Checks of form:
  - Every `REQ-[A-Z]+-[0-9]+` that the requirements state and do not defer
    is named in the design, in the tests and in the code.
  - None of the three names one the requirements do not state.
  - Three names are each missing from one asset, and each section's
    `**Status**` line says `Deferred`:
    - REQ-ALG-013 and REQ-VERIFY-003 are not in the code;
    - REQ-FLOW-009 is not in the tests.
  - These are checks of form only.

## The last grounds for no, as they stand now

1. **The calculus.** It now states D288's rule in the flows every lawful flow
   goes through:
   - `session` marks the record `returned` and settles nothing
     (`design/CALCULUS.md:341`).
   - Before the brief, `session` compares a `returned` record again, before
     the next session takes its own (`:324`).
   - `commit-step` is each commit of what a step left (`:307-319`):
     - it compares again first, ending waiting where a file differs;
     - where the identities are missing, the start commit stands in;
     - then it commits the names record alone, then the step's result;
     - then it settles the record.
   - `step` and `session` now call `commit-step` where they called `commit`.
   - `run'` commits the record the witness names alone, between the step's
     result and the settle, and the note's record after it, before the user's
     change by hand (`:199-203`).
   - Each term matches the code:
     - `commitStep` and `stillReturned`, and the order in `session`, in
       `src/flows/step.ts`;
     - `told` in `src/flows/run.ts`.
   - The event-log text (`:562-568`) and the table of changes (`:625`) say
     the same. The ground is met.
2. **NAMES_RECORD.md.** Each cell the last findings named now has a case in
   `tests/references.scenario.test.ts`:
   - line 84, the commit-alone cell at a step's first reading where git
     refuses the commit;
   - line 112, the by-hand cell of a kill between the manager's exit and the
     note at a step's first reading;
   - the path cell "before main is taken in or the ticket merged", split into
     two rows, one for the merge and one for a take-in after main moved during
     the steps;
   - the path cell "at the end of a run's steps".

   The law "Committed alone" now states its one exception, D284's limit,
   where no record from a session's start is kept. "Open for the owner" lists
   that limit again, says why the accepted requirements do not close it
   (REQ-FLOW-003-S1's "and by nothing else"), and names the two cases. That
   was one of the two remedies the last findings offered. The ground is met.

## What meets the ticket

- REQ-ALG-008 and REQ-FLOW-003-S1: under D288, the record from a session's
  start is kept until the step's result is committed.
  - The manager's write is witnessed in it as `wrote`, an identity under
    git's own directory.
  - At a run's start, `told` commits in this order: the step's result, the
    witnessed record alone, then the user's change by hand.
  - Nothing is read from the event log (REQ-FLOW-003-L3, REQ-FLOW-007-L2).
- The amended REQ-FLOW-001 sentence: a file a process writes after the
  session's comparison and before the step's commit is put to the user.
  `stillReturned` makes that comparison before the step's commit and before
  the next session takes its own record.
- REQ-ALG-008-L1: the last findings noted that `stillReturned` raised a
  `GitRefused` where the identities were missing. It now stands in:
  - the start commit stands in, with nothing counted as what the step writes
    (`stoodIn`, D246, D255);
  - each file that differs is put to the user;
  - the witness goes with the stand-in;
  - the words no longer say that git refused.

  The lines are those the last findings named. They are D288's own code.
- The user's three cases, and the two the last session added, are unchanged.
  That each of the three fails on the earlier code was not run in this
  session. D288 states it, and the last findings reasoned it from that code.
  The cases of D227 and D260 in `tests/changed_process.scenario.test.ts` and
  `tests/session_result.scenario.test.ts` are unchanged.
- `packaging/INSTRUCTIONS.md` now also says what the next run commits where
  no record from a session's start is kept.

## Noted, not by itself a ground for no

- The stand-in in `stillReturned` has no case. The law "A stand-in keeps the
  witness" (`design/NAMES_RECORD.md`) and D288 both say so.
- The case "D286: where the file refuses the note of the names record the
  manager wrote at a step's first reading, …" names no requirement in its own
  title. It sits under the describe "REQ-METHOD-007 the framework runs the
  reference check of what a session writes", as the two D286 cases that main
  holds do.
- The five cases added for the names record's cells were not written to fail
  on the earlier code, and D288 says so. They show cells; none was a defect.
- `src/flows/run.ts:480-481`, a comment the branch did not change, still says
  that the note's record is committed "first". Where a record is kept, it now
  follows the step's result and the witnessed record.

## Lines changed outside the ticket's named scope

These are unchanged since the last evaluation, which found them required.
They change no product behaviour.

- D293, the PATH order in seven test files. That it is required rests on the
  exits the last evaluation observed. This run shows that the new order
  works; the old order was not run here.
- D294, the 300 s guards of `tests/s10.scenario.test.ts`.

## Test run

`sh build_tenants/typescript/tests/run.sh`, run in this folder, exited with
0. The check "the tests pass" says yes.

- The typecheck passed.
- The main group: 84 files, 1139 tests passed and 1 was skipped, in 835 s.
- S4: 9 tests passed.
- The cuts: 10 files, 126 tests passed. The 17 real-provider cases were
  reported as not run, as D289 gives on a pre-release binding.
- The scale test: 2 passed. The compliance check found "no break".
- Afterwards, `git status --porcelain --ignored` matched the state before
  the run. The only difference was these findings.
