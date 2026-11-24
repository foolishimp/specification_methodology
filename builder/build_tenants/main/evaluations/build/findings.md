# Findings: judge-build on ticket 261125-014851-46cb, second evaluation

Verdict: **yes**. The ground of the last evaluation is met. After a session,
the commit the folder is on no longer stands in. Judged against the
requirements as they stand, the design, tests and code are what the six
results say they must be.

Paths are from `build_tenants/typescript/` unless they start with
`specification/`.

## What was judged, and against what

- **Subject.** The design, tests and code as they stand in this folder: HEAD
  78f55e0, with five files changed and not committed:
  - `design/CALCULUS.md`
  - `design/DECISIONS.md`
  - `src/flows/changed.ts`
  - `src/flows/step.ts`
  - `tests/started_from.scenario.test.ts`

  The last evaluation said no to the trees d2fc298 holds (ef7f870, a51218f,
  c30e97f). These five files are what changed since then. No yes is recorded
  on the branch's work, so I judged every line the branch changed from main's
  fd14815: 13 files.
- **Against.**
  - `specification/requirements` as they stand, accepted by the user at
    0a64e72;
  - the ticket and its rulings;
  - the packet's rules.
- **Not read:** the method, the installation, the graph, the registry, the
  settings, the event log, what sessions printed, the working packets and
  what the checks found.

## The last ground, and how it is met

The last ground was this: after a session, where git no longer held the
commit the session started from, the code let the commit the folder is on
stand in.

- **Code.** `afterSession` (`src/flows/changed.ts:329-339`) no longer reaches
  that fallback.
  - Where the record cannot serve, it asks git (`tipOf`) about `from`. That is
    the commit the run named in `session started` (`src/flows/step.ts:280`,
    `:319`).
  - Where `from` is not known, or git does not hold it, the flow fails with
    `cannotCompare` (`:298`) before anything is written.
  - Otherwise `stoodIn` is given that commit, and `standIn` keeps it with
    `stood: "start"`.
  - The commit the folder is on still stands in at a later run's start where
    the record gives no commit, or names one git does not hold (`standing`,
    `:356`). That is the accepted limit of REQ-ALG-008 and the ticket's
    item 2.
- **What it meets.**
  - REQ-ALG-008 (`specification/requirements/ALGORITHMS.md:416-424`): the run
    that started the session knows the commit. The commit the folder is on
    stands in only for a later run or an answer.
  - REQ-ALG-008, law 1 (`:431-434`): the framework never goes on without the
    user's ruling.
  - The ticket's item 3: "where even the stand-in cannot be compared, the
    flow fails".
  - REQ-FLOW-003 (`specification/requirements/FLOWS.md:394`): a run that
    stops states the vector and the reason.
- **Design.** These say so:
  - D255, "Which commit" and "After a session" (`design/DECISIONS.md:713-714`);
  - CALCULUS `session` (`design/CALCULUS.md:307`);
  - L12 (`:89`), which gives the fallback to a later run alone.
- **Test.** The case `amended`, `tests/started_from.scenario.test.ts:231-247`.
  - The evaluating session amends the commit it started from with its change
    to `AGENTS.md`. It then expires git's reflogs and gives
    `git gc --prune=now`.
  - The test asserts that git no longer holds that commit.
  - It asserts that the run exits with 1, stops at write-build and says it
    cannot compare with the commit the session started from. No verdict is
    read, no check is run, nothing is committed and no stand-in is kept.
  - It fails on the code the last evaluation judged. There `standIn` found
    the commit missing and read `HEAD`, the session's own commit. Nothing
    differed, and the run asked the user to accept the build, exiting with 0.
    I reasoned this from that source and did not run it.

## Checks

- **The requirement names: a check of form only.**
  - The requirements state 46 names, none of the HELLO family.
  - Six sections say Deferred: REQ-ALG-013, REQ-FLOW-009, REQ-INTERFACE-001,
    REQ-INTERFACE-002, REQ-VERIFY-002 and REQ-VERIFY-003.
  - The design, the tests and the code each name all 40 others, and no name
    the requirements do not state. Yes, yes and yes.
- **The tests pass: yes.** `sh build_tenants/typescript/tests/run.sh`, run in
  this folder from 03:48:25 to 03:58:46, exited with 0. It ran:
  - the typecheck;
  - 69 files with 868 tests, all passed, none skipped. Among them are the 9
    tests vitest lists in `tests/started_from.scenario.test.ts`: the 7 of the
    last round and the 2 of `amended`;
  - the 8 files that cut a release, with 107 tests;
  - the scale test, with 2 tests;
  - compliance: 144 modules checked against 17 entries, 6 helpers and 46
    requirements, with no break.
- **The run changed nothing in this folder.** These are as they were at the
  start:
  - `git status`, the files git ignores among it;
  - HEAD and the 17 branch tips;
  - the stash, which is empty;
  - the one working tree;
  - the index, with nothing staged.

  `dist/` holds only `src`, as before. No workspace of the tests is left in
  the system's temporary folder.

## Results, read against the requirements

- **Design.**
  - D255 (`design/DECISIONS.md:710-719`) says how each requirement the ticket
    changed is met, and names each one: REQ-ALG-008, REQ-FLOW-003 step 1,
    REQ-FLOW-005 step 3, REQ-FLOW-006 step 1 and REQ-INTERFACE-003.
  - These agree with it: the notes at the head of D226, D227 and D241; D246's
    bullets; and CALCULUS L12, `run'` (`:192`) and `session` (`:307`).
- **Tests.**
  - `tests/started_from.scenario.test.ts` holds REQ-ALG-008 acceptance lines
    13 to 16, and the case `amended`.
  - Sessions are started by the agent's command, as processes of their own.
  - Each workspace is a repository of its own under the system's temporary
    folder.
  - The tests of ticket 261124-190535-753f pass. cleaned 1f and
    changed_process assert the sentence of the commit the session started
    from. one_folder_cases keeps the sentence of the commit the folder is on,
    the accepted limit.
  - The four acceptance tests fail on 3.2.1-rc.6. There `standIn` read `HEAD`
    alone, the session's own commit, so nothing differed. I reasoned this from
    the source at fd14815 and did not run it.
- **Code.** It does what D255 says, and names the requirements it carries
  out. `missingWords` gives, for each stand-in, the sentence REQ-FLOW-006
  step 1 gives.
- **Pages.** `packaging/INSTRUCTIONS.md:270-285` says what stands in, and in
  the same paragraph the accepted limit, as REQ-INTERFACE-003 asks.

## Lines changed since main

None is a ground. The ticket's work or the last findings require each one.

- **Since the last evaluation.** Each hunk carries the last ground:
  - CALCULUS L12 and `session`;
  - D255's "Which commit", "After a session" and "Tests";
  - in `changed.ts`, the comments, `cannotCompare` and the branch of
    `afterSession`;
  - the comment in `step.ts`;
  - the case `amended`.
- **The earlier hunks.** The two least plain:
  - `tests/cleaned.scenario.test.ts:186-187`. The trio cases asserted that
    the sentence was absent. `MISSING` is now the sentence of the commit the
    session started from, so the old assertion would no longer exclude the
    other sentence. The broader assertion keeps what the test tested.
  - `tests/cases/trespass.json:490` describes the cleaned cases with the
    sentence 1f now asserts.

## Observations, not grounds

- **After the run stops.** The record still names the pruned commit, so the
  next run lets the commit the folder is on stand in. That is the session's
  own commit, so nothing differs. This is REQ-ALG-008's accepted limit for a
  later run.
- **The instructions do not name this stop.** It is not under "When a run
  stops" in `packaging/INSTRUCTIONS.md`.
  - The sentence the ticket added to REQ-INTERFACE-003 asks only for what
    stands in, and for the limit.
  - A stand-in that cannot be compared stopped the run before this ticket
    (D246), and main does not name that stop either.
- **Words left as they were.**
  - `tests/cases/trespass.json:418` still describes the stood case as "each
    file not committed". It is unchanged since main, and the pure function is
    the same for both stand-ins.
  - CALCULUS `answer` (`:320`) and `standInRefused` say "every file not
    committed". REQ-FLOW-006's law gives those words.
- **No test reaches D255's carried rulings** (`own`).
