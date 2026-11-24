# Findings: judge-build on ticket 261124-091541-a64b, sixth evaluation

Verdict: **yes**.

## What was judged, and against what

I judged the design, tests and code the packet names, as they stand in this
folder. That is 84c5965, whose trees for them are those of fc46117, where the
fifth evaluation said no, with the changes not yet committed in four files:
`design/CALCULUS.md`, `design/DECISIONS.md`,
`tests/inside_session.scenario.test.ts` and `tests/script_agent.ts`. The code
is as the fifth evaluation judged it. I judged them against these:

- `specification/requirements` as they now stand, unchanged since 6f11db1,
  where the user said yes to them;
- the ticket and its ruling;
- the packet's rules.

The fifth evaluation's findings routed attention, not authority. The method
was not read. Paths below are from `build_tenants/typescript/` unless they
start with `specification/`.

## Checks

- **Of form only.** The design, the tests and the code each name every `REQ-`
  name the requirements state, and none other (HELLO left out). The six whose
  sections say Deferred are excepted: REQ-ALG-013, REQ-FLOW-009,
  REQ-INTERFACE-001, REQ-INTERFACE-002, REQ-VERIFY-002 and REQ-VERIFY-003.
  Yes, yes and yes.
- **The tests pass: yes.** I ran `sh build_tenants/typescript/tests/run.sh`
  once in this folder. It exited 0 after 553 s:
  - the compiler passed;
  - 63 files and 814 tests passed, 2 more than at the fifth evaluation, both
    in `inside_session.scenario.test.ts`, which went from 4 cases to 6;
  - the 8 files that cut a release passed, 106 tests;
  - the scale test passed, 2 tests;
  - the compliance check found no break in 138 modules;
  - no test was skipped.

  This session was started by the framework, so the run is also a case of
  `specification/requirements/INTERFACE.md:51-52`: the product's own tests
  pass when they are run from inside a session that builds this product.

  Afterwards `git status`, the whole diff, the refs, the stash, the working
  trees and HEAD were as at the start, in this folder and in the workspace's
  own folder. My checking script and the records of the run were in the
  system's temporary folder, not in either folder.

## The fifth evaluation's finding, as it now stands

1. **A command given from inside a session on a folder inside the workspace:
   met.**

   Tested against REQ-INTERFACE-001
   (`specification/requirements/INTERFACE.md:33-35`, acceptance `:48-50`).
   A session works in the workspace's own folder (`FLOWS.md:580-581`,
   `:653-654`), so a folder inside the workspace is now a folder other than
   the session's own.

   What the test now does:
   - The user sets a second product up in a folder inside the workspace,
     `inner`, makes its sessions start nothing, and commits it
     (`tests/inside_session.scenario.test.ts:41-50`). A case checks that it
     is set up, with a log of its own (`:72-76`).
   - The session gives the seven commands on the workspace, the same seven on
     `inner`, and set-up of a folder inside `inner`
     (`tests/script_agent.ts:75-78`). The test asserts which folder each
     names, and that each exits with 2 and says why (`:78-89`).
   - The check that nothing changed looks where a command that was not
     refused would write (`:101-111`):
     - every file under `inner`, ignored ones among them, with what it holds;
     - `git status` there, with ignored files;
     - no ticket lanes there, and no folder set up inside it;
     - no `stdo/` branch but the workspace's own ticket's.

     A commit by such a command would change a file there. The workspace's
     settings, log and board are checked as before (`:91-99`).

   The code is unchanged and not at fault. `open` refuses a command on a
   folder a session's workspace covers before it reads anything else
   (`src/flows/workspace.ts:103-108`, `:386`). Set-up does the same
   (`src/flows/setup.ts:211`).

   The Tests bullet after D224 (`design/DECISIONS.md:563`) now says what this
   test tries, and the header of `script_agent.ts` (`:9-11`) says what
   `inside` does. Both follow from the test's change.

## The fifth evaluation's smaller points

1. **`run'`: met.** `design/CALCULUS.md:190` now says that the commit
   completes a merge in progress at the top whosever it is (D47), and below
   the top only the take-in's. That agrees with D240's "Left unresolved"
   (`design/DECISIONS.md:647`).
2. **D201's set-up words: met.** D201's set-up bullet
   (`design/DECISIONS.md:431`) gives the words set-up prints
   (`src/library/library.ts:167`), word for word. `packaging/GETTING_STARTED.md:46`
   shows the same words.
3. **Stands, not a ground.** `packaging/INSTRUCTIONS.md:90-93` still does not
   name the branch on which a merge of the user's own is left under way once a
   run pulls a ticket. Nothing there changed this round.

## Unchanged lines: none found

What I read for this rule:
- Every line changed since the fifth evaluation (`git diff HEAD`). Each is
  required by its finding, or by its smaller points 1 and 2, which its
  findings named.
- In the branch's diff from 46512078, these parts, which the fifth
  evaluation did not read line by line:
  - `design/CALCULUS.md`;
  - `packaging/INSTRUCTIONS.md` and `packaging/GETTING_STARTED.md`;
  - `tests/setup_inside_repository.scenario.test.ts`,
    `merge.scenario.test.ts`, `changed_refs.scenario.test.ts`,
    `trespass.scenario.test.ts`, `s7.scenario.test.ts`, the five s14 tests
    and `scenario_driver.ts`.

  Each hunk does one of these:
  - renames the checkout that is gone;
  - traces to the ticket's rule, one of its numbered items, or a bug item
    (S13's rewrite, item 14; bug item 7 in `changed_refs`);
  - traces to R-1, the ruling on 6f11db1, or an earlier evaluation's
    finding.

What I did not read line by line for this rule:
- the branch's changes to `src/` and `scripts/`;
- `tests/one_folder.scenario.test.ts` and
  `tests/one_folder_cases.scenario.test.ts`;
- the other changed tests and test cases;
- `design/DECISIONS.md` outside this round's two lines.

The code has not changed since the fifth evaluation. The earlier findings say
who read each of these:
- the first evaluation read `src/`, `scripts/` and the two files then new;
- the second read the file then new, and the design and packaging diffs in
  full;
- each later one read every line changed since the one before;
- the fifth read the other changed tests and the decisions.

I relied on that.

## Smaller, not grounds

1. In the header of `tests/s14_shell.scenario.test.ts`, the branch's new
   words on line 9 follow line 8's last words, which are as main has them, so
   the sentence names the folder twice.
