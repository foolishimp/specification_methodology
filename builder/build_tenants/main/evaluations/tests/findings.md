# Evaluation of the tests: minor findings of the first build

Subject: `build_tenants/typescript/tests/` at `380001f` (tree `71499ff`).
It is tested against `specification/requirements/` (tree `f31806c`; for this
ticket REQ-ALG-012 and REQ-FLOW-003), the ticket
`261119-b20d-minor-findings-of-the-first-build` (blob `336969f`) and its
acceptance, and design D74 to D76. It is judged as small work: on whether the
tests cover the ticket's three items and no more.

The subject differs from the tests the last yes stood on (tree `5dcbf85`,
`c513e40`) only by the user's commit `9f4ce18`. That commit moved
`scripts/measure.mjs` to `tests/measure.mjs`, changing only its usage line. It
added two sentences to the header of `s1.scenario.test.ts`. In the same
commit, the governing graph's `traced` pattern became
`REQ-(?!HELLO-)[A-Z]+-[0-9]+`. The three tests of the ticket are unchanged.

What was done: the ticket, REQ-ALG-012, REQ-FLOW-003, D74 to D76, the three
tests of the ticket and the user's change were read. These were run on the
unrepaired code. `tsc --noEmit` passes. `node scripts/compliance.mjs` reports
90 modules and no break. The whole suite gave 9 failed and 368 passed, of 377.
All 9 failures are in the ticket's three files: 6 in `fault_ending`, 2 in
`show_during_run` and 1 in `show_runs_no_check`. The other 26 files pass.
`node tests/measure.mjs 3,0,10` runs from its new place and prints its table.
The code is not repaired, so "passes after" is reasoned against D74 to D76 and
was not shown by a run.

## Check of form

The `traced` check's reading (`src/services/checks.ts:140-159`: sections,
"Deferred", names stated and named) was run again over the files git holds,
with the pattern the governing graph now gives. The requirements state 43
names. The tests name each of them that is not deferred, and no other. Yes.
With the old pattern, nothing is missing and REQ-HELLO-001 and REQ-HELLO-002
are extra. `.stdo-builder/local/found/write-tests.md` was written before the
user's change and still says no. It is stale.

This is a check of form only. The verdict does not rest on it. Of the four
names the check lacked, two are now named in comments of `measure.mjs`
(REQ-PARAM-001 and REQ-PARAM-002). The other two are named in the prose of
`s1`'s header (REQ-VERIFY-001 and REQ-INTERFACE-002), not in its `@is` line.

## Tested against the meaning

The ticket's acceptance: "Each has a test that fails before its repair and
passes after."

- **Item 1 (QA-08), against REQ-ALG-012, "starts no session and changes
  nothing in the workspace", and D74.** `show`, asked twice after S1 waits on
  write-code, must not run the tests' `run.sh`. A counter outside the
  workspace shows it. Before the repair the counter grew while `show` ran (1
  failed assertion).
  After D74, `show` gathers nothing and runs no check. Met.
- **Item 2 (QA-13), against REQ-FLOW-003, "exactly one of four ways", the
  stopped ending that "states the vector and the reason", "with what the user
  can do next", the law "it stops and says so", and D75.** It has two cases.
  In the first, git's lock is on main's index before any step. In the second,
  it is on the checkout's own index while write-code's session waits at a
  gate. The file was run again this round. Before the repair, the refused case
  exits 4 where 2 is asserted, and the stopped case exits 4 where 1 is
  asserted. Each prints only `git refused in …: fatal: Unable to create
  '…/index.lock'` and no "start a run again". Each log holds `run started` and
  no `run ended`. That is 6 failed assertions. After D75, they end as refused
  (exit 2) and as stopped at write-code (exit 1). Each names what git refused,
  says "start a run again" and logs `run ended` with its `ending`, `why` and,
  for stopped, `vector`. Met.
- **Item 3, against REQ-ALG-012, REQ-FLOW-003 and D76.** `show` is asked during
  a step. Before the repair it rewrote the checkout's
  `.stdo-builder/local/identity.index`. With git's lock on that index taken,
  `show` ended with exit 4 and "git refused". That is 2 failed assertions.
  After D76, `show` writes no index of git's, so it can take no lock from the
  run. The run then ends waiting on write-code. Met.
- **Each test names the requirements it tests.** The three files of the ticket
  name REQ-ALG-012, REQ-FLOW-003 or both, and test them. The user's change
  holds this result. `measure.mjs` takes REQ-PARAM-002's measurements at
  REQ-PARAM-001's sizes. `s1` is the S1 that REQ-VERIFY-001 names first. Its
  header says that only the mounted-file-system half of REQ-INTERFACE-002 is
  covered. Its `@is` line claims neither. No test claims a requirement it does
  not test.
- **No more than the ticket asks.** The session's tests cover the three items
  and nothing else. The user's change lies outside the ticket. It is the
  product owner's own decision on the earlier F1, made by hand on main, and it
  is not counted against the session's asset.

## Findings

Severity is on the frame basis's scale.

- **F1 (earlier). Closed by `9f4ce18`.** The check "the tests name every
  requirement and no other" now says yes (see Check of form).
- **F2 (earlier). Repaired**, as the last evaluation found. Item 2's test
  reaches a fault after a step has started.
- **F3. Severity 5, carried.** In item 3, the lock case takes only the lock on
  the index of identities. Only a comparison of bytes checks that `show` does
  not write the checkout's own index or main's.
- **F4. Severity 5, carried.** Of the 15 assertions in the ticket's three
  files, 6 already pass before the repair, so they do not tell the repaired
  code from the unrepaired:
  - in item 1, "the run waits … and ran the tests' run.sh", "show changes
    nothing in the workspace" and "show says … that the ticket waits for the
    answer on the code";
  - in item 2, both cases of "a run started again goes on";
  - in item 3, "the run ends as it should, waiting for the answer on the code".

  Each still tests the law or sets up the case. In each item another assertion
  fails before the repair.
- **F5. Severity 5. This was there before the ticket.** The check's yes covers
  three gaps that a reader of the check does not see:
  - REQ-INTERFACE-002's acceptance has a second half, a workspace reached
    through a service, and nothing tests it. `s1` says so itself.
  - `measure.mjs` prints REQ-PARAM-002's figures and asserts none against
    REQ-PARAM-002's limits. It throws only where the run or `show` fails.
  - `measure.mjs` lies in `tests/`, but `run.sh` does not run it. Vitest takes
    only `*.test.*` files, and compliance reads `.ts` only. The suite still
    counts 377. So a yes from "the tests pass" says nothing about
    REQ-PARAM-002.

  None of this falls under the ticket, and it does not block this step.

Count: severity 5, three (F3, F4, F5). None of severity 1 to 4. No finding
breaks a guard rail.

For the PO, and not findings of the tests:

- D68 still names `scripts/measure.mjs`, which is now at `tests/measure.mjs`.
- REQ-FLOW-003's list of reasons for stopped names no fault. The stopped ending
  for a git fault rests on the law "it stops and says so" and on D75. The
  design's evaluation raised this as its F4.
