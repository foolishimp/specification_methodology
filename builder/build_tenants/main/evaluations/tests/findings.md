# Evaluation of the tests: findings of the calculus build

Subject: `build_tenants/typescript/tests/` as the working session left it,
uncommitted. Its tree is `2928147`, as `snapshot.json` records it. Against
main (`f5a5401`, the subject of the last evaluation), two files changed:

- `s1.scenario.test.ts`: the note on REQ-INTERFACE-002, lines 8 to 11;
- `log_fault.scenario.test.ts`: new.

The tests are tested against:

- `specification/requirements/` at tree `3d3e227`. Read: REQ-FLOW-003,
  REQ-FLOW-007 and REQ-INTERFACE-002.
- The ticket `261120-c4a1-findings-of-the-calculus-build`, `git hash-object`
  `adf2485`: its items 1 to 5, its acceptance and its placing.
- The design at tree `1fb645c`, whose verdict stands. Read: `CALCULUS.md`, the
  `run` and `closing` terms and the paragraph on where a fault is decided;
  D75.

The tests are judged as small work: do they cover what the ticket asks, and
no more?

What was done:

- Read the diff, the new file, and the driver helpers it calls
  (`scenario_driver.ts`: `start`, `until`, `gated`, `s1ToRequirements`,
  `since`).
- Read the code the new test reaches:
  - `run.ts:205-224`;
  - `step.ts:124-136`, `:225-266`, `:420-430` and `:469-482`;
  - the words and exit 4 in `library.ts`;
  - `append_only_log.ts:23-29`, which appends with the flag `a`, so a log
    made read-only refuses the entry.
- Ran `vitest run` on `log_fault` and `s1` on today's code. In `log_fault`, 4
  of its 8 tests fail and 4 pass. Each failure is exit 4 with "The event log
  could not be added to", which is F9. `s1` passes.
- Copied the tenant to a scratch folder outside the repository and applied a
  minimal repair there:
  - `run` decides on the outcome of writing `run started`, ending as refused;
  - `run` decides on the outcome of writing `run ended`, keeping the ending;
  - the library adds `The event log could not be written at <path>`.
  All 8 tests of `log_fault` passed. The copy was deleted.
- `tsc --noEmit` and `scripts/compliance.mjs` (98 modules, no break) passed on
  the subject. The whole of `run.sh` was not run.
- No file in the repository was written but these two.

## Check of form

By the pattern `REQ-[A-Z]+-[0-9]+`, with `REQ-HELLO-` left out, the tests
name 42 of the 43 names the requirements state, and no other. The one left
out, REQ-FLOW-009, is Deferred. The new file names REQ-FLOW-003 and
REQ-FLOW-007. REQ-INTERFACE-002 is named as before, at
`s1.scenario.test.ts:9`. This is a check of form only.

## Tested against the meaning

- **Item 1, a test that fails before its repair and passes after. Met.**
  `log_fault.scenario.test.ts` makes the event log read-only, as a user or
  another program may leave it, and has two cases:
  - First entry. `run started` cannot be written. The run must end as
    refused with exit 2, its words must name the log and say what the user
    does next, and the log must hold nothing of it (REQ-FLOW-003; the `run`
    term, `fault → end refused`).
  - Last entry. The log is made read-only while write-code's session waits
    at a gate. `session returned` fails, and the round ends as stopped at
    write-code, since the state carries that vector (`step.ts:479`). Then
    `run ended` fails. The run must keep stopped with exit 1, and its words
    must say "the event log could not be written at" the log's path (the
    `closing` term; D75). The log must end at `session started` with no
    `run ended` (section 8).
  - In both cases a run started again with the log writable goes on.
  - Before the repair, both cases fail on exit 4, for the reason F9 gives.
    After a minimal repair as the term reads, both pass. This is the second
    shape the last evaluation's note allowed: the log made unwritable,
    expecting the fault ending the round gave. See T6 for what that shape
    cannot tell.
  - Item 1 also names a fault in opening the workspace. No test covers it.
    The acceptance asks for "a test", so this is not counted.
- **Item 5, the S1 test's note points to the deferral. Met.** The note
  (`s1.scenario.test.ts:8-11`) now says that a workspace reached through a
  service "is Deferred, as REQ-INTERFACE-002 says, and no test covers that
  half". REQ-INTERFACE-002 stays named, as item 5's acceptance asks. The
  ticket says only a review can see that, and this review sees it at line 9.
- **Items 2 to 4. Not counted**, as in the last evaluation. Their acceptance
  is the code's and the design's work.
- **No more than the ticket asks. Met.** The S1 change is item 5. Each case
  of the new file is item 1.

## Findings

Severity is on the frame basis's scale.

**T6. The last-entry case cannot tell "keeps the ending it reached" from
D75's old fault ending. Severity 4.**

- Reviewed: `log_fault.scenario.test.ts:96-120` at tree `2928147`.
- Claim not held: item 1's new text, "the run keeps the ending it reached".
  This is the point where D75 was corrected.
- Evidence:
  - The ending the run reached is itself a fault ending. It comes from the
    `LogRefused` of `session returned` (`step.ts:266`), with the state's
    vector set to write-code (`:479`). The run on the scratch copy ended
    "at write-code".
  - D75 as it stood gave, for a fault in writing `run ended`, the fault
    ending at the last vector (`faultEnding`, `step.ts:133-136`). On the same
    log and the same vector, that is the same ending, exit code and why.
  - So `:98-99` hold under either rule. Only the words at `:103` tell the two
    rules apart.
  - A repair that gave D75's old fault ending and added the words would pass.
- What depends on it: the case the new text settles, a run that reached done
  or waiting, is held by a review of the code alone.
- The way round: the code evaluation reads the repair against `closing`. Or
  a test fails only the `run ended` entry, as the design evaluation's note
  proposed.

Closed from the last evaluation:

- T4, item 1 has no test: closed by `log_fault.scenario.test.ts`.
- T5, the S1 note does not point to the deferral: closed by
  `s1.scenario.test.ts:8-11`.

Carried, and not counted for this ticket: T2 and T3 (severity 5) of an
earlier evaluation of the tests, in `event_log_terms.ts`, as the last
evaluation carried them.

Count: severity 4, one (T6). None of severity 1 or 2. None breaks a guard
rail.

## Note for the code step

Not a finding. The assertion `toContain("start a run again")` at `:104` is
already met by the stopped ending's own words (`step.ts:129`,
`library.ts:189`). So it does not test D75's added words, that the user puts
the log right before the next run. The ticket asks only that the words say
the log could not be written, and `:103` tests that.

## Verdict

The verdict is yes. The tests now hold what the ticket puts in them:

- item 1's test, which fails on today's code and passes after a repair as
  the term reads;
- item 5's note.

They add nothing beyond those two. T6 is of severity 4. It leaves one rule
of item 1 to the review of the code.
