# Findings: write-build, ticket 261126-061423-47c0-what-a-session-wrote

Verdict: yes.

Judged: the design, tests and code as they stand in the folder. That is the
branch at `d78de69`, with the working session's work not committed in seven
files, plus one new file, `tests/session_result.scenario.test.ts`. They were
judged against `specification/requirements` as it now is. The meaning was
tested against the lines the ticket changed there since the last yes (tree
`6a3959f`):

- REQ-ALG-008: what the result of an evaluating session's step holds; the
  record is kept whatever answer the user gives;
- REQ-FLOW-003 step 1, and its two new acceptance lines;
- REQ-FLOW-006 step 3, its law on when an answer is for a delivery, and its
  three new acceptance lines;
- REQ-INTERFACE-003: an answer given again before the run writes nothing.

It was also tested against the ticket's items 1 to 4, its "Done when" and its
"What stands". Under the frame's gap rule, nothing outside what changed since
the last yes was judged again. Paths are from `build_tenants/typescript/`,
except those that begin `specification/`.

## Checks of form

- Requirement names, in design, tests and code: each names all 42
  requirements that are not deferred, and names none that the requirements do
  not state. Deferred and left out: REQ-ALG-013, REQ-FLOW-009, REQ-VERIFY-002
  and REQ-VERIFY-003. REQ-HELLO-* is left out.
- `sh build_tenants/typescript/tests/run.sh`, run in this folder, exited 0
  (07:28 to 07:39). Its parts: the typecheck; 76 files with 979 tests; the
  cuts, 8 files with 112 tests; the scale test, 2 tests; and the compliance
  check, which found no break.

## Results

1. The design says how each changed requirement is met.
   - D260 gives what the step's result holds for an evaluating session's
     record (`resultPaths`).
   - It gives the answer that writes nothing and leaves the record kept, with
     its two wordings and the page.
   - It amends D227 ("Settled"), D241 ("Committed") and D258 ("The answer").
   - In `design/CALCULUS.md`, `run'` commits the working session's files with
     the step's result. `answer` ends refused, writing nothing, where the
     record is kept and nothing differs.
2. The tests are written from the requirements.
   - Each new acceptance line has its own test in
     `tests/session_result.scenario.test.ts`:
     - a file changed on main while the evaluating session works
       (REQ-FLOW-003, first new line);
     - the same, with `AGENTS.md` changed in the folder (second new line);
     - a second yes, and a second no, after the ruling (REQ-FLOW-006, first
       and second new lines);
     - main put back after a no (third new line).
   - Each test starts its sessions by the agent's command, each a process of
     its own, on a built product. Each works in a repository of its own under
     the system's temporary folder.
   - They assert what a user can see: the commits on both branches, the run's
     first line, the answer's words and the log's entries. They also assert
     that the branches, the folder's status, the ticket and the record stay as
     they were.
   - `tests/release.test.ts` pins the new paragraph of
     `packaging/INSTRUCTIONS.md` (REQ-INTERFACE-003).
   - The new test file was also run on main's code: `git archive f9be655`
     into the ignored `dist/`, removed afterwards. 9 of its 10 tests fail
     there, each on a behaviour the ticket names. The one that passes checks
     that the run waits and names `evaluated.md`, which main already does.
     This matches what D260 says.
3. Each test names the requirements it tests.
4. `tests/run.sh` is there. It runs every test file and stops with a non-zero
   exit at the first part that fails.
5. The code passes the tests (above).
6. The code names the requirements it carries out. `resultPaths`, `compare`
   (`given`), `inHold` (`noneAsked`) and the comment on `told` each name
   REQ-FLOW-003 step 1, REQ-ALG-008 or REQ-FLOW-006 step 3, with D260.

## Work and unchanged lines

Each hunk the branch changed from `f9be655` serves the ticket:

| Path, lines | Serves |
|---|---|
| `design/CALCULUS.md` 198; 330-331 | items 1; 2 |
| `design/DECISIONS.md` 578, 581 (D227); 653, 656 (D241); 756, 761 (D258); 784-793 (D260) | items 1 to 4, which the ticket's scope names |
| `packaging/INSTRUCTIONS.md` 405-409 | item 4 |
| `src/flows/changed.ts` 3, 12-15, 226, 253-254, 328, 339-344 and one line taken out before them, 356, 359, 462, 480 | items 1 and 2 |
| `src/flows/question.ts` 15-17, 52, 191, 194-199, 221, 226-233, 300, and lines taken out after 218 and 252 | item 2 |
| `src/flows/run.ts` 372-374 | item 1: the comment on `told` |
| `tests/release.test.ts` 218-226 | item 4 |
| `tests/session_result.scenario.test.ts`, new | "Done when" |

No line was found that the ticket's work does not need. No part was found
that the ticket does not ask for. No file outside the three assets was
changed.

## Observations, not grounds

- Severity 5. `tests/session_result.scenario.test.ts` line 180 reads the
  commit that main was on from the framework's start record. A user takes it
  from git, as `tests/changed_on_main.scenario.test.ts` line 199 does. What
  the user does and what is asserted are the same either way.
- Severity 5. In `design/DECISIONS.md` line 581, the first sentence of
  "Settled" says that a comparison finding nothing marks the record settled.
  Its third sentence says that an answer settles none. Taken together the
  bullet is right, but the first sentence is not true on its own.
