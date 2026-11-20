# Evaluation of the design: findings of the calculus build

Subject: `build_tenants/typescript/design/`, as the working session left it,
uncommitted. Its tree is `1fb645c`, as `snapshot.json` records it. Against
`HEAD` (tree `38fec39`, the subject of the last evaluation), only
`CALCULUS.md` and `DECISIONS.md` changed, and every hunk is item 1's case of
`run ended`.

The design was judged as small work: on whether it covers what the ticket
asks, and no more.

Tested against:

- `specification/requirements/` at tree `3d3e227`. It differs from main only
  in REQ-INTERFACE-002. Read: REQ-FLOW-003, REQ-FLOW-007 and REQ-INTERFACE-002.
- The ticket, `git hash-object` `adf2485`: items 1 to 5, its acceptance and
  its placing. Since `e5d826e`, the ticket of the last evaluation, the user
  added one paragraph to item 1: where the fault is in writing a run's last
  log entry, the run keeps the ending it reached and its words say the log
  could not be written; D75 is corrected for that case, and the page says so;
  elsewhere the term is corrected towards D75. Items 2 to 5 did not change.
- J5 of the last evaluation of this vector (its findings are in commit
  `703b839`).

What was done:

- Read all of `git diff` on the design, all of section 5 of `CALCULUS.md`,
  sections 8 and 9, and D75 (`DECISIONS.md:115`).
- Read the code the new text points to:
  - the `run` flow today (`run.ts:194-224`);
  - the same flow before the calculus build (`eebcc75^1`, `run.ts:131-153`);
  - how the library puts a new log in words (`library.ts:216`).

The tests were not run and nothing was built.

## Check of form

Run from the checkout's folder:

```
grep -rhoE 'REQ-[A-Z]+-[0-9]+' <folder> | grep -v '^REQ-HELLO-' | sort -u
```

Over the requirements and over the design this gives the same 43 names. This
is a check of form only.

## Tested against the meaning

- **Item 1. Covered.** J5 is settled as the ticket now says, not by the
  repair J5 proposed.
  - `closing` (`CALCULUS.md:148-150`): `run ended` written ends the run as it
    reached. A fault in writing it also keeps that ending, "saying the log
    could not be written".
  - The fault paragraph (`:259-265`) says:
    - the ending stands because the log changes no decision (L5);
    - the log holds nothing of the fault;
    - the words name the log's path and say the user puts it right before
      the next run.
    That meets REQ-FLOW-003: one of the four endings, shown in plain words
    with what the user can do next.
  - The run gives this beside its ending, and the library puts it in words
    "as it does where the run started a new log". That mechanism exists:
    `Ran.logStarted` (`run.ts:57`) is worded with the log's path at
    `library.ts:216`.
  - The other faults of item 1 are unchanged from the last evaluation. A
    fault in `open`, in reading whether the log is there, or in writing
    `run started` ends the run as refused (`:139-146`). This is D75's ending.
  - D75 (`DECISIONS.md:115`) has a head note naming this ticket and item 1.
    Its earlier sentence now covers "any other entry of the log". A new
    sentence gives the `run ended` case as the term does. The term and D75
    now agree.
  - The `run` row of section 9 (`:441`) says what item 1 asks:
    - D75 is corrected for a fault in writing `run ended`;
    - everywhere else the term is corrected towards D75;
    - the code follows the term.
  - The row says that D75, and the code before the calculus build, gave the
    fault ending there. This is true: `run ended` was written inside the
    `catch`, and a `LogRefused` became `faultEnding` (`eebcc75^1`,
    `run.ts:131-153`).
  - Section 8 (`:404-408`) still allows a run with no `run ended`.
- **Items 2 to 5. Covered, as the last evaluation found.** Neither the
  ticket's text for them nor the design's text for them changed since.
  - Item 2: `steps(w) = repeat(vector(w), bound = rounds(w))` (`:187`), with
    `rounds` at `:273-281`, L6 at `:82` and the row at `:445`.
  - Item 3: section 6 says which spellings a line refuses (`:301-315`) and
    what a line cannot tell (`:317-331`), with the row at `:451`.
  - Item 4: section 1 says the clock is read by a plain call (`:31-35`),
    with the row at `:452`.
  - Item 5: `DECISIONS.md:165` lists the service half of REQ-INTERFACE-002
    as not built.
- **No more than the ticket asks. Met.** Every changed line is the case of
  `run ended` in item 1.

## Findings

Count: none.

## Note for the tests step

This is not a finding on the design. The placing proposes, as item 1's test,
a log that cannot be written after the merge. That test does not reach the
case. In `round` (`:185`), `note(ticket merged)` comes before `end done`, so
that write fails first, and the run ends as stopped under D75. The test has to
fail only the `run ended` entry, for example through a log service that
refuses that one entry. The working session said the same.

## Verdict

The verdict is yes.

- The design covers items 1 to 5 and goes no further than the ticket.
- J5 is closed in the way the ticket's new text for item 1 chose. The term,
  the section 5 paragraph, the row of section 9 and D75 give the same ending
  and the same words for a fault in writing `run ended`.
