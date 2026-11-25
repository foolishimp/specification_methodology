# Findings: write-build, ticket 261126-021425-37e0-a-run-says-what

Verdict: yes.

Judged: the design, tests and code as they stand in the folder. That is the
branch at `4bd99be`, with the rework not yet committed in six files. They were
judged against `specification/requirements` as it now is. The meaning was
tested against:

- REQ-FLOW-003 step 1 and its acceptance lines;
- REQ-FLOW-007 and its new acceptance line;
- REQ-PARAM-001;
- REQ-INTERFACE-003;
- REQ-FLOW-001's row "Commit".

It was also tested against the ticket's items 1 to 3 and "Done when", and
against the ground of the previous evaluation, at `d4a79db`. Paths are given
from `build_tenants/typescript/`, except those that begin `specification/`.

## The ground of the previous evaluation is closed

That ground: git refused within the commit after `update-ref` had moved the
branch. The commit then stayed on the branch, the run's words did not name
it, and the log held no `commit made` for it.

- Code.
  - What follows `update-ref` runs as one effect: `merge --quit`, and, below
    the top, the staging in the folder's own index. `commit` gives git's
    refusal there as `refused`, with the commit, its files and `merged`
    (`src/kit/three_way_merge.ts:277-288`).
  - Every way git fails there is a `LineRefused`: refused, ran over or could
    not start. So each is caught.
  - `told` passes the refusal on with `ByHand` (`src/flows/run.ts:392`).
  - `withByHand` (`src/flows/run.ts:152`) gives the sentence first and notes
    `commit made` with `held`.
  - The run then ends refused on git's words (`src/flows/run.ts:327`, `478`).
  - The library puts the sentence before those words
    (`src/library/library.ts:298`).
- Other commits.
  - `commitOf` is the only caller of `git.commit`
    (`src/flows/commit.ts:61`), and `told` and `committed` are its only
    callers.
  - `committed` faults on `refused`, with the folder and words the lifted
    refusal gave before (`src/flows/commit.ts:74-80`).
  - So a step's result, an answer, a move on the board and set-up still end
    on git's refusal, as on main.
- Design. D259 "The run" (`design/DECISIONS.md:777`) and
  `design/CALCULUS.md:204` say this. They also say that git's merge state, or
  the folder's own index, stays as git left it.
- Tests.
  - `tests/by_hand.scenario.test.ts:232-264` and `414-476` put a `git` first
    on the framework's path. It refuses, once, the call that follows the
    `update-ref` of the commit by hand.
  - Inside a larger repository, that call is the staging. The `git` holds the
    index's lock, so git refuses in its own words. At the top, it is the
    `merge --quit` of the user's own merge.
  - In each case the run exits with 2. Its first line names main and the
    file, and, at the top, that the commit completes the merge. Git's words
    come after that line.
  - The commit holds that file alone; at the top, its second parent is the
    user's branch. `commit made` holds `held: 1` and comes before `run ended`.
  - Inside the larger repository, the next run makes no second commit by
    hand.
  - These tests pass. They could not pass unless the `git` refused, since
    they require exit 2 and git's words after the sentence.

## Examined and not counted

- After that refusal, git's state stays as git left it (D259). These effects
  were found by reading and not run:
  - Below the top, the folder's own index lacks the commit's files until a
    later commit by hand stages the folder again.
  - At the top, the merge stays in progress. The next run then makes a second
    commit with both parents and says that no file differs.

  Both were so before this ticket, when the run was refused on the same
  words. The rework changes no git state. No requirement this ticket changed
  says what git holds after git refuses.
- A signal that arrives between `update-ref` and `sayFirst` still ends the
  run with no words. This is not counted, for the reason the previous
  evaluation gave: the order of a run's words cannot be held against the
  instant a signal arrives. D259 accepts it: "A run killed outright says
  nothing".

## What holds, as before

- The sentence comes first on each ending and on a cut-off. It names the
  branch, how many files the commit holds, and each file as added, changed or
  removed. The names come from git's `diff-tree --name-status`, with no
  content read.
- It names at most 20 files, counted apart, and adds `; 20 named of <n>`
  where there are more. It says where the commit completes a merge, and names
  a file outside the folder from the repository's top.
- Where nothing is committed, it says nothing (REQ-FLOW-003 step 1,
  REQ-PARAM-001).
- `commit made` holds `held` and no file's name or content (REQ-FLOW-007).
- `packaging/INSTRUCTIONS.md:309-321` and the guide's lines meet
  REQ-INTERFACE-003, and the cut's walk of the guide passes.
- Each acceptance line the ticket added to REQ-FLOW-003 and REQ-FLOW-007 has
  a test.

## Unchanged lines

I traced each line the branch changed from `aa573b2` in the design, tests and
code, in 18 files. I read the previous findings' trace as commentary and did
the trace again from the diffs. Each line traces to the ticket's scope, to
D259 or to the grounds of the two earlier evaluations:

- the design: D259, its pointers in D47, D214, D221, D240, D241 and D256,
  and two lines of the calculus page;
- the code:
  - `--name-status` and `refused` in `commit`;
  - `ByHand`, `heldFrom` and `committed` in `commit.ts`;
  - `byHandWords`, `withByHand`, `told` and `run` in `run.ts`;
  - `held` in `log.ts`, and the library's order of words;
  - `sayFirst` in `supervised_child.ts`, the sessions service and the
    stand-in;
  - the comment on `NAMED`;
  - the two pages;
- the tests:
  - `by_hand.scenario.test.ts`;
  - the lines of the merge in `merge.scenario.test.ts` and
    `one_folder_cases.scenario.test.ts`;
  - the two tests of the pages in `release.test.ts`;
  - `held` in the driver's `LogEntry`.

None is a line that the ticket's work and the findings do not require.

## Checks (of form)

- "the design names every requirement and no other": yes. All 46 names the
  requirements state are named, and no other.
- "the tests name every requirement and no other": yes. REQ-FLOW-009 is not
  named; its section says Deferred. The HELLO names are left out.
- "the code names every requirement and no other": yes. REQ-ALG-013 and
  REQ-VERIFY-003 are not named; their sections say Deferred.
- "the tests pass": `sh build_tenants/typescript/tests/run.sh` was run twice
  in this folder.
  - First run: exit 1.
    - The compiler passed. In the first set, 966 of 969 tests in 74 of 75
      files passed.
    - Vitest's worker for `tests/show_during_run.scenario.test.ts` was ended
      by the kill signal from outside that file. The branch does not change
      that file. Its three tests did not run, and no test failed an
      assertion.
    - I found no cause in this branch:
      - the system's log holds no kill for want of memory;
      - process numbers did not wrap during the run;
      - the framework does not end a process in its own group or in its
        ancestors' groups. In samples taken during the second run, every
        process of the suite was in one group;
      - by reading, no process of the suite carries a test session's mark
        but that session's own processes and those the tests give a mark to
        (`s14_not_over.scenario.test.ts`, `marks.test.ts`). The worker's
        parent is vitest's main process, which carries none;
      - nothing the branch changes sends a signal.
    - What the ended worker left was removed.
  - Second run: exit 0. The compiler passed. Then all 969 tests in 75 files
    passed, 111 in the 8 files of the cut, and 2 in the scale test. The
    compliance check found 150 modules and no break.
