# Build evaluation: show prints a cost to the cent

Verdict: yes.

Ticket: `261122-201744-c1b4-show-prints-a-cost`. What changed and was judged:
REQ-ALG-012, which went from tree `dfe05db` to `9e7a7e7`; and the working-tree
changes to `design/DECISIONS.md` (D91, D102, D195), `src/algorithms/stands.ts`,
`src/library/library.ts`, `tests/cases/stands.json`,
`tests/show_runs_no_check.scenario.test.ts` and the new
`tests/show_cost.scenario.test.ts`.

## Checks of form

- The design, the tests and the code each name every requirement that is not
  Deferred, and no other. Deferred: REQ-ALG-013 and REQ-FLOW-009. The HELLO
  family is left out, and so is REQ-VERIFY-* for the code. All three pass.
- `sh build_tenants/typescript/tests/run.sh` exits with 0. It ran tsc, then
  vitest (47 of 47 files and 653 of 653 tests passed, `show_cost` among them),
  then compliance with no break. Afterwards `git status` and `git diff --stat`
  were the same as before the run.

## Meaning, tested against REQ-ALG-012 as it now stands, and against the ticket's scope

- **The design.** D195 says how the new sentence of REQ-ALG-012 is met. A cost
  is given with two places after the decimal point when it reads as a number;
  any other cost is given as it was reported. The sum is of the costs as
  reported, and shown with the unit or with none. D91 and D102 point to D195.
  No other design file states anything about cost that D195 contradicts.
- **The tests.** The tests come from the requirement, not from the code.
  `show_cost.scenario.test.ts` works through the CLI as a user would: setup,
  ticket, run and answer, with the stand-in printing `total_cost_usd`, then
  `show`.
  - Acceptance 4: `show` prints `0.65 USD`. After the user removes the unit
    from the settings, it prints `0.65`.
  - Acceptance 5: `show` prints `0.33 USD` for each session and
    `in all: cost 1.00 USD`, not `0.99`.
  - The cases in `stands.json` cover acceptance 3, 4 and 5 for the function.
  - The case for deleted code is now numbered acceptance 6, because the
    requirement inserted two items before it.
- **The code.** `stands` gives each session's cost to the cent where it is a
  plain number, and as reported otherwise. It sums the costs as reported, and
  only where the sessions share one unit or none. `TicketRuns.cost` is text.
  `show` prints what `stands` gives. Nothing else prints a cost.
- **The work.** The changes stay within the ticket's scope: the cost lines of
  `show`, D91, D102, D195, show's tests and the code that prints a cost. No
  part was found that the ticket does not ask for.

## Observation, not a ground

`toFixed(2)` rounds the binary number that is held. A text such as `1.005`
therefore gives `1.00`, as D195 says. REQ-ALG-012 states no rule for ties.
