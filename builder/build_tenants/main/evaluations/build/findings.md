# Findings on the build, ticket 261206-130536-78cc-a-run-that-stopped

Verdict: no.

## What was judged, and against what

- Judged: the design, tests and code as they stand in this folder. The
  branch's lines since e312faf5 cover 19 files; two of them,
  `design/DECISIONS.md` and `tests/s10.scenario.test.ts`, are not committed.
  No file is untracked.
- The meaning was judged against:
  - REQ-ALG-008 (identities kept "until the result of its step is
    committed");
  - REQ-FLOW-001: the row on the framework's own files, and the sentence at
    `specification/requirements/FLOWS.md:78-82` on what an unfound process
    writes, as the owner amended it on 8 December 2026;
  - REQ-FLOW-003-S1, REQ-FLOW-003-L3, REQ-FLOW-005-S7 and REQ-FLOW-007-L2;
  - REQ-METHOD-007;
  - the ticket's triage and its rulings.
- Checks of form: every `REQ-[A-Z]+-[0-9]+` that the requirements state and
  do not defer is named in the design, in the tests and in the code, and
  none of the three names one the requirements do not state. These are
  checks of form only.
- Test run: `sh build_tenants/typescript/tests/run.sh`, run in this folder,
  exited with 0. The check "the tests pass" says yes.
  - The typecheck passed.
  - The main group: 84 files, 1134 tests passed and 1 was skipped, in
    849 s.
  - S4: 9 tests passed.
  - The cuts: 10 files, 126 tests passed. The 17 real-provider cases were
    reported as not run, as D289 gives on a pre-release binding.
  - The scale test passed, and the compliance check found "no break".
  - Afterwards `git status` showed only the two files that differed at the
    start, and the findings and the verdict.
- The grounds for no below do not rest on the test run.

## What meets the ticket

- D288 keeps the record from a session's start until the step's result is
  committed. This matches REQ-ALG-008 and REQ-FLOW-003-S1. The details:
  - a clean comparison after the session marks the record `returned`;
  - `commitStep` and `told` settle it;
  - the manager's write is witnessed as an identity in that record, under
    `wrote`, which follows D230's `own`;
  - `told` commits the step's result, then the witnessed record alone, and
    only then the user's change by hand.
  Nothing is read from the event log.
- `stillReturned` compares again before the step's commit and before the
  next session takes its own record. This meets the amended sentence of
  REQ-FLOW-001.
- `tests/references.scenario.test.ts` holds the user's three cases, a fourth
  for a kill between the manager's exit and the witness, and a fifth for a
  file written after the session's comparison. Each names its requirements
  and asserts:
  - no commit as the user's change by hand;
  - the record in a commit alone;
  - the pages in the step's result.
  That each of the three fails on the earlier code was reasoned from that
  code, not run on it. That code settled the record at the session's
  comparison, so the next run's first commit is the user's change by hand,
  and the case's first assertion fails.
- The cases of D227 and D260 in `tests/changed_process.scenario.test.ts`
  and `tests/session_result.scenario.test.ts` are unchanged.
- `packaging/INSTRUCTIONS.md` says what the next run commits after a run
  that stopped before the step's commit.

## Grounds for no

1. **The calculus still states the rule this ticket repairs.**
   - `design/CALCULUS.md` holds the flows that, by the owner's rule on that
     page, every lawful flow goes through. D260 and D284 updated its terms;
     D288 did not.
   - `design/CALCULUS.md:322` still says that a clean comparison after the
     session settles the identities kept. The code now marks them
     `returned` and keeps them, and the old rule falls short of REQ-ALG-008
     and of the amended sentence at `FLOWS.md:78-82`.
   - The ticket names "D227's 'Settled'", and this term cites D227 for the
     settle: it is the same rule in a second place. So the change of D227's
     Settled that the ticket asks for includes it.
   - Three other terms lack what D288 adds:
     - `design/CALCULUS.md:199`, at a run's start, has no commit of the
       witnessed record alone between the step's result and the settle;
     - `design/CALCULUS.md:296-302`, the step's commit, does not compare
       again before it, cannot end waiting there, and does not settle after
       it;
     - `design/CALCULUS.md:304-310`, the start of `session`, does not
       compare a `returned` record again before the new record is taken.
   - Needed: the terms of `session`, of the step's commit and of the run's
     start written for D288.

2. **NAMES_RECORD.md leaves cells the ticket names without a case, and
   drops the limit from the owner's list.**
   - The ticket's triage asks that these items each be closed by a rule and
     a case:
     - the by-hand cell of a run killed between the manager's exit and the
       note;
     - the commit-alone cell where git refuses the commit of a held note;
     - the path cells;
     - the open items "A write the framework could not note" and "D284's
       limit".
   - Read plainly, "the path cells" are every path cell. Two still say
     there is no case:
     - `design/NAMES_RECORD.md:99`, before main is taken in or the ticket
       merged;
     - `design/NAMES_RECORD.md:101`, at the end of a run's steps, which is
       the path of D286's held note.
   - The design splits each cell. The branch where no record from a
     session's start is kept, as at a step's first reading, still says
     "no case": `design/NAMES_RECORD.md:84` and
     `design/NAMES_RECORD.md:112`.
   - In that branch the next run still commits the record the manager wrote
     as the user's change by hand. The page itself says so.
   - Yet "Open for the owner" (`design/NAMES_RECORD.md:127` on) no longer
     lists the limit.
   - The law "Committed alone" (`design/NAMES_RECORD.md:51`) now says the
     witness in the kept record serves at the next run's start. That holds
     only where a record is kept. The page states the law for every path,
     and its own cells at lines 84 and 112 break it.
   - Needed:
     - a case for each of the two cells at lines 84 and 112, which the
       stand-in manager's `KILLS` or `UNNOTED` and `gitOnce` allow at a
       step's first reading;
     - a case for each of the path cells at lines 99 and 101;
     - the law stating its exception, with the limit kept under "Open for
       the owner", or a rule that closes it.

## Noted, not by itself a ground for no

- `src/flows/step.ts:447`: where the identities are missing at the
  comparison made again, the code raises a `GitRefused`. The run's ending
  then reads "git refused: …", though git refused nothing, which falls short
  of REQ-FLOW-003-L2's plain words. No case covers this path.

## Lines changed outside the ticket's named scope

- D293, the PATH order in seven test files, is required. On this machine:
  - `stdo` in `~/.local/bin` exits 2 when it resolves the bound release;
  - the `stdo` first on the path exits 0;
  - with the old order the tests would run the former, so set-up would
    fail. This was reasoned from the two exits, not run with the old order.
  The files are `tests/bundle.test.ts`, `tests/context_inputs.test.ts`,
  `tests/context_provider.scenario.test.ts`, `tests/cut_changed.test.ts`,
  `tests/cut_fails.test.ts`, `tests/method.test.ts` and
  `tests/scenario_driver.ts`.
- D294, the guards of `tests/s10.scenario.test.ts`: these lines answer the
  full check's failure that D294 records. They change no product behaviour.
  Whether S10's first hook still runs past 180 s under the main group's
  load was not measured here: the run's output gives no time per file. S10
  passed within the new guards.
