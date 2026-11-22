# Build evaluation: one event log, and the ticket as the work order

Verdict: yes.

Ticket: `261123-021212-4e94-the-product-definition-now`.

## What was judged, and against what

The subject is the working tree on `HEAD` `e26630b`. HEAD's trees are the ones
the packet gives as they were: design `5258e2dc`, tests `43752683`, src
`d69fe3cb` and packaging `ed182ab7`. These are what the last build evaluation
said no to. Scripts (`caf7cbac`) have not changed since. On top of HEAD are
uncommitted changes to eight files: `CALCULUS.md`, `DECISIONS.md`,
`INSTRUCTIONS.md`, `facts.ts`, `step.ts`, and the tests `answer_runs_no_check`,
`induction` and `show_runs_no_check`. They answer the last evaluation's one
ground. That ground was text in the design, the code and the tests that still
described the record of a reading and the answer and verdict files.

The meaning was tested against `specification/requirements` as it now is. The
main sources were:

- REQ-FLOW-001's acceptance: no file holds a record of a reading or a
  question, and no other file holds a resolution;
- REQ-FLOW-004: the checklist and the binding;
- REQ-FLOW-006 step 3;
- REQ-ALG-012: what is read from the ticket and what from the log, its laws,
  and its acceptance;
- REQ-INTERFACE-003: where the user reads a question.

Each rewritten passage was also read against the code it describes.

## Checks of form

- **Names.** The design, the tests and the code each name every requirement
  whose own section does not say `Deferred`. None of them names a requirement
  that the requirements do not state. HELLO was left out of all three, and
  REQ-VERIFY was left out of the code.
  - The tests do not name REQ-FLOW-009, and the code does not name
    REQ-ALG-013. Each is stated in its own section, and that section says
    `Deferred`. Elsewhere they are only referred to: FLOWS.md:305,
    PARAMETERS.md:16, SCENARIOS.md:132 and ALGORITHMS.md:248.
- **Tests.** `sh build_tenants/typescript/tests/run.sh` exits with 0. It ran:
  - the typecheck;
  - 52 test files with 732 tests;
  - the compliance check: 115 modules, 46 requirements, no break.

  It took 292 s. Afterwards `git status --porcelain` was the same as before
  the run.

## The last evaluation's ground: closed

Each item the last findings gave "to close", and where it now holds:

1. **CALCULUS section 5 on `snapshot`.** Lines 112 to 114 now say "Nothing
   keeps a reading … `show` reads the ticket and the log (D204)". This agrees
   with the `show` term and with line 469.
2. **The `step.ts` header.**
   - Lines 19 to 23 now say: a yes or a no is committed, then a `resolved
     evaluation` line is added at each node an evaluation accepts. This is
     `recorded` (lines 320 to 335), called at line 472: it commits the step
     first, then the line.
   - Lines 30 to 34 now say: `session` adds a `bound` line and commits it, and
     `boundNow` reads it. This is lines 258 to 262 and 269, and
     `gather.ts:269`.
   - The comment at line 380 now names the last `bound` line that has not
     ended. This is `bindingOf` (`facts.ts:208`).
3. **The comment on `inducting` (`facts.ts:78-80`).** It now says nothing
   keeps the stretch, and that the binding is the checklist's `bound` line,
   read by `boundNow`. This matches the code.
4. **The `show` paragraph of `INSTRUCTIONS.md` (lines 177 to 184).** It now
   says:
   - whether the ticket waits on the user's answer or on its induction is read
     from the ticket;
   - the rest is read from the log;
   - `show` says which it read, with when that was written;
   - a run reads the workspace again;
   - without the log it says so, and for a ticket that waits on neither it
     says that a run finds what it waits on.

   This is REQ-ALG-012's first bullet and last law. It is also what
   `library.ts:304-321` prints. REQ-INTERFACE-003's "where the user reads a
   question" holds at lines 141 and 142: in the run's ending and in `show`,
   and no file keeps it.
5. **The two tests' words.**
   - The header of `show_runs_no_check` now says "as the ticket shows, with
     when the question was asked", which is what its tests assert (lines 86 to
     106).
   - The header of `answer_runs_no_check` and the test at line 115 now name a
     `resolved user` line that names a commit, which is what `resolvedAt`
     (line 25) reads.
6. **Pointers in DECISIONS.**
   - D68, D157, D164 and D185 now each open with a pointer to D202, D203 or
     D204.
   - D76 and D141 got pointers too.
   - Every entry that names `answers/`, `given/`, `answerPath`, `givenPath`,
     `question.md`, `snapshot.json`, `recordIn` or the record of a reading now
     has a pointer: D34, D45, D68, D74, D151, D157, D164, D165, D170 and D174.
     D200 and D202 to D206 replace these entries.

A grep of src, scripts, packaging and tests for those names, for "last
reading", "record of a reading" and "content identities" finds three kinds of
hit:

- tests that assert the files are absent (`one_log`, `s1_workspace`);
- text that is still true (`facts.ts:41`; see the observations);
- unrelated uses (C1's identities, the record of the release).

## What holds

The changes since the last evaluation are text only. Nothing in them adds a
part the ticket does not ask for. What the last evaluation found to hold of
the behaviour still holds, and its tests pass:

- the framework's part of the ticket (D202);
- resolutions read from the ticket (D203);
- `onCommit`;
- the answer reads the ticket alone;
- the binding in the checklist;
- `show` reads the ticket and the log;
- the log's entries and details (D205);
- `trespass` protects the framework's part;
- the brief names the ticket and its rulings.

## Observations, not grounds

- **`induction.scenario.test.ts:22-23`.** It says the user's edit on main
  "adds an `unbound` line". It is the framework that adds the line, at the
  take-in after the edit (`merge.ts:58`). No test asserts the `unbound` line;
  K1 and K3 assert its effect.
- **`CALCULUS.md:113-114`.** "What a later term needs of it is in the ticket's
  framework part or the log" is loose. Only `show` and `stands` read the log,
  and the page states elsewhere that no decision does (L4, L5).
- **`facts.ts:41`.** It says "as written, with the content identities it was
  given on". `on` is still the identities, now built under the commit
  (`onCommit`). Only "as written" is loose.
- **`tests/cases/brief.json` (`elsewhere/2/says`).** It says "the record at
  their node and what it was given on". The test it points to,
  `gap.scenario.test.ts:103` and 122, asserts the resolution "in the ticket …
  on the commit".
- **Carried from the last evaluation, unchanged:**
  - REQ-FLOW-004's "after each step" is checked once, at the end of `one_log`;
  - `closing` adds `delivered` in a case no scenario reaches;
  - `answer_runs_no_check` checks only that the commit is named;
  - for the PO: under D203, a workspace built before this change counts each
    record as absent once.
