# Findings: judge-build on ticket 261125-212850-f248

Verdict: **yes**.

- N2, the last findings' one ground, is repaired.
- The four checks pass.
- Every line changed since main's e5ccd18 serves the ticket's items or the
  last findings.

Paths are from `build_tenants/typescript/` unless they start with
`specification/`.

## What was judged, and against what

- **Subject.** The lines the branch changed from main's e5ccd18: 20 files,
  with no file git does not hold. `scripts/` is unchanged.
  - Two files have changed since the last evaluation, and neither change is
    committed. HEAD, 4f987ad, holds the trees that evaluation judged. The
    changes are at:
    - `design/DECISIONS.md:768`;
    - `tests/ruling_owed_cases.scenario.test.ts`.
  - The code is as the last evaluation read it.
  - The other 18 files are as the last two evaluations read them. I rely on
    their reading. I spot-checked the branch's changes to `run.ts`,
    `question.ts`, `changed.ts` and `branch.ts` against items 1 to 4.
- **Against.**
  - `specification/requirements` as the user said yes to it at 04d552b, and
    unchanged since.
  - The ticket's items 1 to 6, its "Done when", "What stands" and scope.
  - The last findings: N2.
  - The packet's rules.
- **Not read.** The method, the installation, the graph, the registry, the
  settings, the event log, what sessions printed, the working packets and
  what the checks found.
- **Not run.** The two new tests against the code at e5ccd18. They answer
  N2, not a line of "Done when".

## The last finding, and its repair

**N2. A test now reads the ending where git will not put the folder on main
for a reason other than another working tree. D258 says what that test
does.**

- **The requirement.** REQ-FLOW-003 step 1
  (`specification/requirements/FLOWS.md:429-430`): where git refuses to put
  the folder on the branch the ticket left, the run names what git names, and
  the folder stays on the ticket's branch. Its laws: each ending says what
  the user can do next (`FLOWS.md:461-462`).
- **The trigger is a user's case.**
  - The workspace lies inside a larger repository
    (`tests/ruling_owed_cases.scenario.test.ts:56-65`).
  - The user's commit on main that withdraws the ticket also changes `x.txt`
    at the repository's top (`:94`, `:229`).
  - After the yes, the user changes `x.txt` and does not commit it (`:232`).
  - The run commits only files under the folder (`FLOWS.md:24`). It leaves
    the user's uncommitted change elsewhere as it is (`FLOWS.md:147-149`).
    Main and the ticket's branch hold `x.txt` differently, so `git switch
    main` refuses.
- **What the test reads** (`:419-436`), in the ending that
  `src/flows/branch.ts:256` builds:
  - git's words. A pattern anchored on that line's sentence captures them
    (`:427`). They hold "would be overwritten" and `x.txt` (`:429-430`).
  - That the folder stays on the ticket's branch: in the words (`:427`) and
    in the branch the folder is on (`:433`).
  - The next action: how to put the folder on main (`:427`), and what
    follows a withdrawal (`:431`).
  - `:432` reads that the words of the working-tree case
    (`src/flows/branch.ts:255`) are not given. So the test cannot pass
    through that branch.
  - The folder holds nothing uncommitted (`:434`). The user's change to
    `x.txt` is as the user left it (`:435`, REQ-FLOW-001).
- **It follows the words** (`:438-445`). The user stashes the change and puts
  the folder on main (`:238-239`). The next run is not refused for the
  folder's branch and does not take the withdrawn ticket.
- **The design.** D258's "Tests" bullet (`design/DECISIONS.md:768`) no longer
  says that no honest trigger is known. It says what this test does, and
  the test does that. No other line of the design or the tests still says
  this ending is read by no test.

## Read, and not a ground

- This case starts no run while the folder stays on the ticket's branch,
  unlike the working-tree case (`:408-417`).
  - N2 asked for the ending's words to be read, not for that refusal.
  - The refusal is the same in both cases (`src/flows/branch.ts:185`), and
    the working-tree case reads it.
  - D258 says the test reads that a run is refused there. The test reads
    that in the ending's words.

## Checks of form

- **Naming.** I ran a shell pipeline built from the declared pattern.
  - It takes as stated the 46 names in the `### REQ-…` headings.
  - It leaves out the HELLO family and the six sections that say `Deferred`:
    REQ-ALG-013, REQ-FLOW-009, REQ-INTERFACE-001, REQ-INTERFACE-002,
    REQ-VERIFY-002 and REQ-VERIFY-003. 40 must be named.
  - Design names 46; tests name 45, all but REQ-FLOW-009; code names 44, all
    but REQ-ALG-013 and REQ-VERIFY-003.
  - Each names all 40. None names a requirement that is not stated.
- **The tests.** `sh build_tenants/typescript/tests/run.sh`, run in this
  folder, exited 0 after 647 s. It ran:
  - typecheck;
  - 74 files with 944 tests: the 942 of the last round, and the 2 new ones;
  - the release cuts, 8 files with 109 tests;
  - the scale test, 2 tests;
  - compliance, 149 modules, no break.
- **No skipped tests.** Neither `ruling_owed` test file skips a test or
  focuses on one.
- **The folder after the run.** These were as they had been: the status, the
  refs, the stash, the working trees, and the paths of the files git ignores.
  No process of the tests was left.
- **A first run, stopped.** My first start of `run.sh` read its exit status
  wrongly. I stopped it within seconds.
  - I ended the processes it left. I removed the 15 `dist/scenario-*`
    folders it made, and nothing else.
  - The paths under `dist/` and `.stdo-builder/local` then matched their
    record from before it.
  - The run above is the second.

## Work and unchanged

- Each line changed since 4f987ad serves N2.
  - In `tests/ruling_owed_cases.scenario.test.ts`:
    - the case's description (`:22-26`);
    - the imports it uses (`:34`, `:38`);
    - `WITHIN` and `OUTSIDE` (`:44-47`);
    - `begun`'s larger repository (`:55-65`);
    - `userMoves` reaching the folder from the repository's top and
      changing `OUTSIDE` (`:83-101`), and `movedWhileWorking` passing it
      on (`:110-118`);
    - the case (`:148`, `:225-243`) and its two tests (`:419-445`).
  - Where the workspace is at its repository's top, `within` is empty. So
    `userMoves` acts there as it did before.
  - `design/DECISIONS.md:768` replaces the reason that did not hold with what
    the test does. Its "They" becomes "The tests added after the findings",
    since the sentence before it now speaks of one test.
- The rest of the branch's lines are as the last findings judged them.
- No line differs from e5ccd18 beyond what the ticket's items, its scope and
  the findings require.
- K-2, K-3, R-3 and the event log are untouched, and no new record is kept.
