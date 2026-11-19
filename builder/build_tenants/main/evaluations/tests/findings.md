# Evaluation of the tests: minor findings of the first build

Subject: `build_tenants/typescript/tests/` as it stands in the checkout. That is
the tests of `0cb33af` (tree `863b910`, the one the earlier yes stood on),
with this round's uncommitted change to `fault_ending.scenario.test.ts`
(blob `cfba12f`). The change adds a second case to item 2: a fault after a
step has started. No other test changed. Judged as small work: on whether the
tests cover the ticket's three items and no more. Tested against
`specification/requirements/` (REQ-ALG-012, REQ-FLOW-003), the ticket
`261119-b20d-minor-findings-of-the-first-build` and its acceptance, and design
D74 to D76.

What was done: the ticket, the requirements, D74 to D76, the change and the
driver functions it uses (`gated`, `s1ToRequirements`, `until`, `start`) were
read. So were the ending words (`src/library/library.ts:159-196`) and the `run
ended` entry (`src/flows/run.ts:103-111`). Run on the unrepaired code: `tsc
--noEmit` (passes), `node scripts/compliance.mjs` (no break), the changed test
alone, and the whole suite. The whole suite gave 9 failed and 368 passed, and
the 9 are the new assertions of the three new files. The code is not repaired,
so "passes after" is reasoned against D74 to D76 and was not shown by a run.

## Check of form

This is a grep with the `traced` check's pattern `REQ-[A-Z]+-[0-9]+` over
`specification/requirements/` and `build_tenants/typescript/tests/`, fixtures
included, as the check reads them. It is a check of form only, and the verdict
below does not rest on it.

The requirements state 43 names. Of the names the tests do not give, only
REQ-FLOW-009 is deferred. The check gives what
`.stdo-builder/local/found/write-tests.md` already holds: the tests do not
name REQ-INTERFACE-002, REQ-PARAM-001, REQ-PARAM-002 and REQ-VERIFY-001. They
name REQ-HELLO-001 and REQ-HELLO-002, which the requirements do not state. This
round's change did not alter that. See F1.

The changed test names REQ-FLOW-003, which is correct.

## Tested against the meaning

The ticket's acceptance: "Each has a test that fails before its repair and
passes after."

- **Items 1 and 3.** Their tests are unchanged since the earlier evaluation of
  this step. They fail on the unrepaired code as it found: 1 assertion for
  item 1 and 2 for item 3. Its reading of them against REQ-ALG-012, D74 and
  D76 holds. Met.
- **Item 2 (QA-13), against REQ-FLOW-003**: "exactly one of four ways",
  "states the vector and the reason", "shown … with what the user can do next",
  and the law "it stops and says so". The case before any step is unchanged:
  it leaves the lock on main's `.git/index.lock` and fails with exit 4 and
  git's raw words. The new case runs S1 to write-code with the gated fixtures.
  Once the session has written `hello.sh` and waits at the gate, the case
  leaves the lock on the checkout's own index
  (`.git/worktrees/<ticket>/index.lock`) and opens the gate. The session
  cannot return before the lock is in place, so the case does not depend on
  timing. Before the repair the step's commit fails: the log holds write-code's
  three checks passed and no `commit made`. The run ends with exit 4 instead of 1, with `git
  refused in …: fatal: Unable to create '…/index.lock'` and without "start a
  run again". The log holds `run started` and no `run ended`. After D75 ("stopped,
  naming the step's vector, where one has") the existing stopped ending gives
  exit 1 and `The run stopped on the ticket <t>, at write-code: git refused:
  …`, followed by its `Next: … then start a run again.` line. It logs `run ended`
  with `ending` stopped, `vector` write-code and the why. These are what the
  case asserts. The lock is then removed and the run started again, and it
  goes on to wait on write-code, which shows the advice is true. Met. A repair
  that handles only the refused path now fails this test. That was the
  earlier F2, and it is repaired.
- **No more than the ticket asks.** The new case covers the second half of
  D75's rule for item 2 and asserts only that item's words and the law the
  placing cites. No other test changed.

For the PO, and not a finding of the tests: REQ-FLOW-003's list of reasons for
stopped names no fault. The stopped ending for a git fault rests on the law
"it stops and says so" and on D75. The design's evaluation raised this as its
F4.

## Findings

Severity is on the frame basis's scale.

- **F1. Severity 3. This was there before the ticket.** The vector's check
  "the tests name every requirement and no other" says no (see Check of form),
  so a yes here does not close the step. What depends on it: the step closing,
  and with it the code vector the placing sends this ticket to. The earlier
  evaluation said a work session can add the four missing names. That is
  corrected here: the vector's result is "Each test names the requirements it
  tests". A name added to a test that does not test the requirement breaks
  that result. Writing tests of REQ-INTERFACE-002, REQ-PARAM-001,
  REQ-PARAM-002 or REQ-VERIFY-001 is more than this ticket asks. REQ-HELLO-001
  and REQ-HELLO-002 cannot be removed either. They are the requirement names of
  S1's stand-in product in `tests/fixtures/` and in `s4`, `s5`, `s7`, `s8`,
  `s9`, `s10`, `paths`, `merge` and `verdict`. The frame basis keeps them out
  of the requirements. So neither half of the check's no can be settled by the
  tests asset. The earlier evaluation said that re-entering the step unchanged
  would end the same way, and it has. This round's session repaired F2, F1 is
  unchanged, and the step will be left open again whatever this verdict says.
  Each further round spends sessions against the limit of 12. **For the PO:**
  this needs a decision on the `tests` place, the check's pattern or the
  fixtures.
- **F2. Repaired.** Item 2's test now reaches a fault after a step has
  started (see Tested against the meaning).
- **F3. Severity 5.** In item 3, the lock case takes only the lock on the index
  of identities. For the checkout's own index and main's, only a byte
  comparison checks that `show` does not write them.
- **F4. Severity 5.** Some assertions already pass before the repair, so they
  do not tell the repaired code from the unrepaired. In item 1 that is "show
  changes nothing in the workspace". In item 2 it is both "with the lock
  removed, a run started again goes on" cases, the after-step one added this
  round. Each still tests the law. In each item another assertion fails before
  the repair.

Count: severity 3, one (F1); severity 5, two (F3, F4).

No finding breaks a guard rail or is of severity 1 or 2.
