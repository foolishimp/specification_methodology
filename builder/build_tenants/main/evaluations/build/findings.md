# Findings on the build, ticket 261128-192335-897c-a-step-starts-with

Verdict: yes.

## What was judged, and against what

- Judged in full: what changed since the evaluation's yes at ad0e1d6, after
  the user's no at b39e4b0. HEAD holds the tenant as ad0e1d6 held it, so that
  is the working tree against HEAD (`git diff HEAD`), four files:
  - `design/DECISIONS.md`, D263's "Tests" and "For the PO" entries;
  - `tests/cases/brief.json`, the case of REQ-ALG-007 acceptance 9;
  - `tests/gap.scenario.test.ts`, one `describe` title;
  - `tests/one_rule.scenario.test.ts`, the new trial.
- The code was judged against what changed since the yes at ad0e1d6, which is
  the design and the tests. The code itself has not changed. It passes the
  changed tests, the five new ones among them. Neither the corrected D263 nor
  the user's reason asks for a change to it.
- The rest of the branch's diff from 50e0fcb7 falls under the brief's gap
  clause. The yes at ad0e1d6 holds it, and no gap opens there.
- The meaning was judged against:
  - REQ-ALG-007 acceptance 9, at `specification/requirements/ALGORITHMS.md:463`;
  - REQ-FLOW-005 step 1, the one rule, and REQ-ALG-004;
  - the user's reason for the no, in the ticket at line 76;
  - the ticket's scope and its ruling on 3392c08.
- Checks of form: every `REQ-[A-Z]+-[0-9]+` that the requirements state and
  do not defer is named in the design, in the tests and in the code. None of
  the three names one that the requirements do not state. These are checks of
  form only.

## The user's reason, item by item

1. **The regression in the suite.** The user asked that, on a graph of the
   project's own that declares a check of the requirements, a change of the
   product definition makes that check say no before any new refusal of the
   user's, and that the requirements' working session starts. The new
   `productChanged` case in `one_rule`, with its five tests, does this:
   - It builds S1 and accepts the requirements under a ticket from the
     requirements to the code. Then it changes the product definition on
     main.
   - The framework itself starts the re-induction: the expected sessions
     begin with `induct-ticket work`. The test does not edit the ticket's
     words, so this is the normal entry and not item 5's path.
   - With the check declared, the check says no, a working session on the
     requirements is started, and the ticket holds no user no at them.
   - The first working brief names the ticket's yes and its commit, and the
     product definition's earlier identity with `git show`. The test runs that
     command and compares the output with the accepted bytes.
   - Where the sessions leave the requirements as they were, the run stops
     there and no session below them starts.
   - The test is in the tenant's own suite, which `run.sh` runs. That matches
     how "portable" is used in ticket 261128-192030-d29f: a suite that runs
     from a clean export with the normal prerequisites.
2. **Keep the working behaviour.** The same case without the declared check
   asks the user on the requirements, with no session first. `gap` is
   unchanged apart from its title.
3. **Point the case index to it.** `tests/cases/brief.json` adds an entry for
   acceptance 9 in `one_rule.scenario.test.ts`. The `gap` entry no longer
   claims a conflict.
4. **Correct D263.** "For the PO" now says that acceptance 9 and the rule
   hold together. It separates the method's graph, where the step starts with
   judgement, from a graph that declares a check, where the check's no is a
   known gap. The old claim of a conflict is gone from the design and the
   tests. A search for it found nothing else.
5. **Change nothing else.** No runtime feature was added and no history across
   tickets was read: `src`, `scripts` and `packaging` are as the yes held
   them. The run/show and guide changes are kept.

Each changed line is accounted for by one of these items. None was changed
without need.

## Test run

`sh build_tenants/typescript/tests/run.sh`, run in this folder, exited with 0:

- 79 test files: 1050 tests passed and 1 was skipped, in
  `algorithms.test.ts`, which this change does not touch. All 24 tests of
  `one_rule` passed, the five new ones among them.
- The 10 cut files: 140 tests passed. Of the real-provider cases, 17 passed
  and none were skipped.
- The scale test passed.
- The compliance check found "no break".

After the run, `git status` showed only the four files listed above.
