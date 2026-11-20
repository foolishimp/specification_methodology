# Evaluation of the code: findings of the calculus build

Subject: `build_tenants/typescript/src`, `scripts` and `packaging` as they
stand in the checkout over HEAD `8c7cecd`. The code is not committed. Six
files differ from HEAD. Their blobs, from `git hash-object` (nothing written):

- `src/flows/run.ts` `537e234`, `src/flows/step.ts` `b20e40c`
- `src/kit/clock.ts` `c6a8520`, `src/library/library.ts` `0171925`
- `scripts/compliance.mjs` `ed2ea66`, `scripts/compliance.test.mjs` `dd31710`

`packaging/` is as at HEAD (tree `01fb0ff`).

The meaning was tested against:

- `specification/requirements/` at tree `3d3e227`: REQ-FLOW-003 (its four
  endings and "Each ending is shown to the user in plain words, with what the
  user can do next"), REQ-FLOW-007 and REQ-INTERFACE-002.
- The design at tree `1fb645c`: `CALCULUS.md` sections 1, 2, 5 (`run`,
  `closing`, `steps`, "Where a fault is decided", "How `steps` ends"), 6, 8
  and 9, with L5, L6 and L9; D75 in `DECISIONS.md`; section 6 of
  `COMPUTATIONAL_ALGORITHMS.md`.
- The ticket, `git hash-object` `adf2485`: items 1 to 5 and the acceptance.
- T6 of the tests evaluation, which leaves to this review whether the run
  keeps an ending that was not itself a fault ending.
- The intent's guard rails 1, 3 and 6.

The code is judged as small work: does it cover what the ticket asks, and no
more?

## Check of form

"The code names every requirement and no other" was run as my own search,
with the graph's pattern `REQ-(?!VERIFY-)[A-Z]+-[0-9]+` and its `others:
["HELLO"]`. The requirements state 39 names. The code's three places name 38
of them and no other. The one not named, REQ-ALG-013, is Deferred.
REQ-INTERFACE-002 is still named where it was, in `flows/workspace.ts`,
`library/library.ts` and `services/files.ts`. The search is mine, not the
framework's run of the check. This is a check of form.

## What was run

- `sh build_tenants/typescript/tests/run.sh` exited 0. `tsc --noEmit`
  passed. Vitest ran 35 files and 424 tests, and all passed, among them
  `log_fault.scenario.test.ts`. `compliance.mjs` checked 98 modules against 17
  entries, 6 helpers and 43 requirements, and found no break. `git status`
  was the same before and after.
- Two probes, in two copies of the tenant outside the checkout: one with
  HEAD's `src`, one with today's. In each copy I planted two faults, each
  switched on for one run only:
  - the log service refuses the entry `run ended` and no other;
  - `git.currentLine`, which `open` calls, fails with `GitRefused`.

  For each fault a workspace was set up, given S1's ticket, and run with the
  S1 stand-in.
  - `run ended` refused. HEAD: exit 4, "The event log could not be added to:
    planted: run ended refused". Today: exit 0, "The event log could not be
    written at .stdo-builder/local/events.log, so it holds nothing of how this
    run ended. Put that right before you start the next run.", then "The run
    waits for your answer on place-ticket". In both copies the log ends at
    `user asked` with no `run ended`.
  - `open` refused. HEAD: exit 4, "git refused in <folder>: …". Today: exit 2,
    "The run is refused before any step: git refused: planted: currentLine
    refused. Put right what it names, then start a run again." The log holds
    nothing of it. A run started after it went on to place-ticket.
- Planted breaks, in a third copy. I added to a real flow,
  `src/flows/events.ts`, one line each of: `x .pipe (1)`, `x["pipe"](1)`,
  `Array.prototype.push.call(xs, 1)`, `x . then (1)`,
  `xs.sort.apply(xs, [])`, `xs.push?.(1)`, `x[name](1)`, and `xs` with
  `.push(1)` on the next line. `compliance.mjs <copy>` refused the first five
  and the last. It passed `xs.push?.(1)` and `x[name](1)`, which section 6 of
  the calculus page names as forms a line cannot tell. The last plant splits
  the object from its `.`, not the name from its `.` or its `(`, so its
  refusal does not contradict the page.
- `grep` of every import of `kit/clock.js` and every call of it in `src/`.
- I removed the copies and the probes' workspaces afterwards.

## Tested against the meaning

- **Item 1, F9. Met.** `run` is typed `Flow<RunGiven>` and fails with nothing
  (`run.ts:222`). It follows the term:
  - `open` is decided on by its outcome. A fault there ends the run as
    refused (`run.ts:223-225`).
  - The log's read and `run started` are decided on by their outcome. A fault
    there ends the run as refused, and the log holds nothing of it
    (`run.ts:230-237`).
  - `run'` is decided on by its outcome, as before (`run.ts:239-243`).
  - `closing` decides on the outcome of `run ended` (`run.ts:215-216`). A
    fault there keeps the ending the run reached and sets `logUnwritten`. The
    library puts that in D75's words (`library.ts:219`).

  The first probe tells the corrected rule from D75's old one. The run had
  reached waiting, not a fault ending. Today it keeps waiting with exit 0;
  the old rule would have given stopped at place-ticket. So T6 is closed by
  review and probe. The probe's words also hold D75's added sentence, that
  the user puts the log right before the next run. The tests evaluation
  noted that no test checks it. The second probe shows that a fault in
  `open` is now refused, where HEAD gave exit 4. That also closes F7 of an
  earlier evaluation.
- **Item 2, F10. Met.** Section 5 writes `steps(w) = repeat(vector(w), bound
  = rounds(w))`. `rounds` (`step.ts:466`) is, over the vectors of `w`, each
  one's attempts and one more, and one more again, as "How `steps` ends" says.
  The `repeat` is given that bound and no measure (`step.ts:492-495`). It
  leaves as stopped at the state's vector, with "the steps reached their
  bound". C17's `repeat` runs its body at most `rounds` times
  (`calculus.ts:76`, `goesOn`). A round closes a vector, spends an attempt or
  leaves, and a vector's last allowed attempt leaves. So the bound is reached
  only where a vector that closed opens again, as L6 says. Section 9's `steps`
  row says both sides were corrected.
- **Item 3, F11. Met.** `compliance.mjs:132-161` refuses the three spellings,
  and also `.call`, `.apply` and `.bind` of a promise or `.pipe`. A new rule
  refuses any member named by a string in brackets and called. Its comment
  names what a line cannot tell, in the words of section 6. The self-test
  plants the three spellings (`compliance.test.mjs:92-93`, `:198-203`). The
  plants above agree with the page on both sides: what it refuses and what it
  says it cannot tell. Section 9's row says both sides were corrected.
- **Item 4, F12. Met.** Only flows (`step.ts`, `events.ts`, `ticket.ts`,
  `run.ts`) and services (`sessions.ts`, `stand_in.ts`) import or call the
  clock. Its value goes only where L9 lets it:
  - a bound (`run.ts:144`, `step.ts:149`, `stand_in.ts:67`);
  - a note: its stamp (`events.ts:24`), and a session's seconds within it
    (`sessions.ts:66`, `stand_in.ts:71`);
  - a run's id (`run.ts:229`);
  - a ticket's name (`ticket.ts:47`);
  - the simplest ticket's `written` field (`ticket.ts:62`).

  The header of C16 (`clock.ts:1-11`) and the comment on `BOUND`
  (`compliance.mjs:98-102`) now say that, so they agree with sections 1
  and 9.
- **Item 5.** It changes no code. REQ-INTERFACE-002 is still named in the
  code, as above.
- **No more than the ticket asks. Met.** Each changed file serves one item:
  `run.ts` and `library.ts` item 1, `step.ts` item 2, the two compliance
  scripts item 3, and `clock.ts` with `compliance.mjs`'s `BOUND` comment
  item 4.

## Findings

Severity is on the frame basis's scale.

No new finding.

Closed from the last evaluation of the code: F9, F10, F11 and F12, on the
evidence above.

Carried, and outside this ticket. They were not tested again. Only F2's place
was read again, because it moved.

- **F2. Severity 5.** A fault after take-up and before any step is logged
  without its ticket. `refusedFor` (`run.ts:219`) gives `faultEnding` no
  ticket.
- **F3. Severity 5.** When a run stops on a vector's first attempt, the
  record names no found file.
- **F5. Severity 5.** A fault after the last step ends as stopped at that
  step's vector (`run.ts:115`). D75 accepts this.
- **F6. Severity 5.** An active ticket with no record is shown only as
  active. D74 and D80 choose this.
- **F8. Severity 5.** The comment at `checks.ts:14-15` overstates what the
  memo keeps.

Count: none of severity 1 to 4. Five of severity 5, all carried. No finding
breaks a guard rail, the steel thread or the ticket's acceptance.

## Verdict

The verdict is yes. The code carries items 1 to 4 as the corrected page and
D75 state them, and item 5 needs none. Every test passes. The two cases of
item 1 that no test holds were shown by probe: a run keeps a waiting ending
when `run ended` cannot be written, and a fault in `open` ends the run as
refused.
