# Build evaluation: three small findings from using the product on itself

Verdict: yes.

Ticket: `261122-232152-1198-three-small-findings-from`.

## What was judged, and against what

The subject is the working tree as it stands on `HEAD` `cb0976f`. It holds
uncommitted changes to the design (`CALCULUS.md`, `DECISIONS.md`), the
packaging (`INSTRUCTIONS.md`), the code (`algorithms/passes.ts`,
`flows/gather.ts`, `flows/question.ts`, `flows/workspace.ts`,
`library/library.ts`, `services/questions.ts`) and the tests
(`s1.scenario.test.ts`). It also holds two new test files,
`tests/new_ticket.scenario.test.ts` and
`tests/setup_agent_command.scenario.test.ts`. `scripts` is unchanged.

The meaning was tested against `specification/requirements` as of `172c0bc`
and against the ticket. Per the packet's gap rule, this evaluation judges what
changed since the last no: whether the changes meet the two new lines of
REQ-ALG-012 and REQ-FLOW-004 and the ticket's three items, and whether they
add any part the ticket does not ask for.

## Checks of form

- The design, the tests and the code each name every requirement whose
  section does not say `Deferred`, and name none that the requirements do not
  state. The HELLO family is left out. REQ-VERIFY is left out for the code.
  The deferred sections are REQ-ALG-013, REQ-FLOW-009, REQ-INTERFACE-002 and
  REQ-INTERFACE-005.
- `sh build_tenants/typescript/tests/run.sh` exits with 0. It ran the
  typecheck, 50 test files with 687 tests (11 more than at the last no), and
  the compliance check (114 modules, 46 requirements, no break). The run left
  no change that git does not ignore.

## The earlier findings, each closed

1. **REQ-ALG-012: show says the calls are the agent's own report.**
   - Code: `spent` (`src/library/library.ts:320`) gives
     `N calls by the agent's own report`. That covers each session's line and
     the ticket's `in all:` line. The cost and its words are unchanged.
   - Design: D199 (`design/DECISIONS.md:410`) says how the line is met, and
     D91 points to it.
   - Tests: `tests/s1.scenario.test.ts:240-241` checks the words on the
     session's line and on the `in all:` line. The test names REQ-ALG-012.
2. **REQ-FLOW-004: a new ticket after an earlier one was confirmed and merged.**
   - Code: the answer on the first vector names its ticket
     (`services/questions.ts:26`). The answer flow writes it
     (`flows/question.ts:123`). `gather` reads the first vector's answer only
     where it names the branch's ticket (`ownAnswer`, `flows/gather.ts:97`,
     with `Here.name` set by `hereOf` at line 72). The answer reaches
     `recordOf` the same way (line 196). A search of `src` finds no other
     reader of an answer file. So `confirmation`, `confirmedOn`, `inducting`,
     `overturned`, the question, the step, the brief and `stands` read only
     this ticket's confirmation. On main, the ticket reads as `simplest`, so
     the first vector takes no part there (`next.ts:45`) and the change does
     not reach `take_up`.
   - Design: D200 (`design/DECISIONS.md:416`) and CALCULUS.md. D37, D143, D151
     and D165 point to D200.
   - Tests: `tests/new_ticket.scenario.test.ts` runs the program from end to
     end. It first checks that the precondition holds: the earlier ticket is in
     the done lane on main, with a yes at `answers/induct-ticket.json`. The
     first question on the new ticket does not say that the ticket changed
     after the user confirmed it (line 81). After the user's yes, the run
     builds by the new ticket's term.
   - The test follows the requirement and is not bent to fit the code. Under
     the code as it was, `confirmation` took any yes. The new ticket's identity
     differs from the answer's `on`, and the ticket before its induction fails
     a check of the first vector. So `overturned` would have spoken, and the
     test would fail. The tests where the user edits a ticket they confirmed
     still pass: acceptance 14 and the D165 block of the induction tests, and
     S12.
3. **Ticket item (1): the default agent command.**
   - Code: `defaultSettings` gives `--tools` and `--allowedTools`, both with
     the same six tools from `TOOLS` (`flows/workspace.ts:138`, 157).
     `packaging/INSTRUCTIONS.md:203` gives the same command, and says what
     each option does and that the command is the user's.
   - Design: D198 settles both open questions:
     - Both options stay: under `-p` with `acceptEdits`, Bash would otherwise
       wait for an answer that no one gives.
     - `--tools` names built-in tools only, so the tools of the user's MCP
       servers stay as the user's configuration gives them.

     The agent's help (Claude Code 2.1.329, run here) confirms both: `--tools`
     is "Built-in tools to make available", and `--allowedTools` is "tool
     names to allow". D198 adds no check of what a session does.
   - Tests: `tests/setup_agent_command.scenario.test.ts` runs set-up through
     the program and reads the settings it wrote. It checks that:
     - `--tools` names the six, and neither `Agent` nor `Task`;
     - `--allowedTools` names the same six;
     - `--output-format json` comes last;
     - the instructions give the same command.

     What the agent does with these options is not tested. D198 says so: it
     shows only in a live session.
4. **The ticket's open question on the brief.** D200 says the fix at the cause
   also corrects the brief (REQ-ALG-007). `tests/new_ticket.scenario.test.ts:88`
   checks that the induction's packet on the new ticket says
   `nothing is recorded at it`.

## Scope

- The ticket lists `passes.ts`, `question.ts` and `step.ts` for item (3). The
  fix also changes `flows/gather.ts` and `services/questions.ts`, and in
  `passes.ts` it changes a comment only.
- These files fall within the ticket's scope line, "how a confirmation is tied
  to the ticket it confirms". Its triage also says "the fix lies in how a
  confirmation is tied to its ticket". An answer that names its ticket, and a
  reading that takes only such an answer, is that tie.
- The ticket names CALCULUS.md nowhere. Its change there is the design's own
  statement of D200.
- No change touches what the event log records, the calls among it, the
  settings' `reports`, the cost show gives, any other command, or any check of
  what a session does.
- No part was found that the ticket does not ask for.

## For the user's decision

These two consequences of the changes do not block a yes. They are for the
user to weigh at the decision on the code.

- **Each active ticket is asked about its induction once more.** An answer
  written before this build names no ticket, so it no longer counts as a
  confirmation. This includes Builder's own active ticket. Where the ticket
  passes the induction's checks, no session runs (D200, "For the PO"). This
  follows from fixing the cause. It is not an added part.
- **Settings already written keep their command.** Builder's own
  `.stdo-builder/settings.json` keeps `--allowedTools` alone until the user
  adds `--tools` by hand (D198, "For the PO").
