# Evaluation of the design: findings of the calculus build

Subject: `build_tenants/typescript/design/` as the working session left it,
uncommitted. Its tree is `38fec39`, as `snapshot.json` records it. Against
`HEAD` (tree `559ebe7`), only `CALCULUS.md` and `COMPUTATIONAL_ALGORITHMS.md`
changed. `DECISIONS.md` did not change, so D75 stands as main has it.

The design was judged as small work: on whether it covers what the ticket
asks, and no more.

Tested against:

- `specification/requirements/` at tree `3d3e227`. It differs from main only
  in REQ-INTERFACE-002. Read: REQ-FLOW-003, REQ-FLOW-007 and the default of
  three attempts in `PARAMETERS.md`.
- The ticket, `git hash-object` `e5d826e`: items 1 to 5, its acceptance
  lines and its placing. The placing, which the user said yes to, reads item
  1 like this: the term and the code are corrected towards D75, and D75 does
  not change.
- D75 (`DECISIONS.md:115`), and J1 to J4 of the last evaluation of this
  vector.

What was done:

- Read all of `git diff` on the design and all of sections 1 to 3, 5, 6, 8
  and 9 of `CALCULUS.md`.
- Read the code the new text describes:
  - the `run` flow (`run.ts:204-224`), and the same flow before the calculus
    build (`eebcc75^1`, `run.ts:131-153`);
  - `repeat` and its bound (`calculus.ts:60-80`);
  - every call of the clock in `src/`;
  - the flows, searched for a member named by a string in brackets and
    called. There is none.

The tests were not run and nothing was built.

## Check of form

Run from the checkout's folder:

```
grep -rhoE 'REQ-[A-Z]+-[0-9]+' <folder> | grep -v '^REQ-HELLO-' | sort -u
```

Over the requirements and over the design this gives the same 43 names. This
is a check of form only.

## Tested against the meaning

- **Item 1. Covered, except for one case: J5.**
  - The `run` term (`CALCULUS.md:139-148`) now decides on the outcome of
    `open`, of reading whether the log is there, of writing `run started`, of
    `run'` and of writing `run ended`. No fault leaves it, so a run ends in
    one of REQ-FLOW-003's four ways.
  - A fault outside every repeat ends the run as refused. A step has not
    started there, so this is D75's ending.
  - Section 8 (`:398-404`) allows the logs this leaves.
  - Section 9 (`:435`) says the term was corrected and the code follows it.
  - The case left is a fault in writing `run ended`, which item 1 names as
    "a run's … last log entry". There the term does not give D75's ending.
- **Item 2. Covered.**
  - `steps(w) = repeat(vector(w), bound = rounds(w))` (`:185`).
  - `rounds(w)` (`:267-275`) bounds every path `vector` can take:
    - each round closes a vector, spends one of its attempts, or ends;
    - attempts are always finite, three where the graph declares none.
  - The bound bites only where a vector that closed opens again. This is the
    cycle that had no bound before.
  - K7 lets the measure be left out.
  - L6 (`:82`) and the row at `:439` say both sides change.
  - `repeat` already takes `rounds` and `reached` (`calculus.ts:60-62`).
- **Item 3. Covered.**
  - Section 6 (`:295-309`) says which spellings a line refuses. The three
    that the check let through are refused.
  - It lists what a line cannot tell (`:319-323`).
  - The self-test is to plant the three (`COMPUTATIONAL_ALGORITHMS.md:144-148`).
  - No flow uses a bracketed call, so refusing every one breaks none.
  - The row at `:445` says both sides change.
- **Item 4. Covered.**
  - Section 1 (`:31-35`) says the clock is read by a plain call, and that a
    term that calls it is not pure. The rows of `decide` and `using`, L9 and
    the clock's row in section 6 agree with it.
  - Every call of the clock is in a flow or a service: `run.ts`, `step.ts`,
    `ticket.ts`, `events.ts`, `sessions.ts` and `stand_in.ts`.
  - The row at `:446` says the page was corrected, and the header of C16 in
    the code follows.
- **Item 5. Covered.** `DECISIONS.md:165` lists the service half of
  REQ-INTERFACE-002 as not built, and nothing claims it is.
- **No more than the ticket asks. Met.** Every changed line serves item 1, 2,
  3 or 4.

## Findings

Count: severity 5: 1.

The grade is of the consequence in the product. The verdict does not rest on
it. This ticket is the batch in which F9 to F12 are repaired, and small work
is judged on whether it covers the ticket.

**J5. A fault in writing `run ended` keeps the ending the run reached. D75
gives the fault ending there, and section 9 says D75 stands as written.**
Severity 5. Item 1.

- Reviewed:
  - `closing` (`CALCULUS.md:148`);
  - the paragraph on faults (`:257-259`), "a fault there leaves the ending as
    it was, which is shown";
  - the `run` row of section 9 (`:435`).
- Claims broken:
  - D75: "A run that meets a fault ends as one of the four endings … The
    ending is refused where no step has started, and stopped, naming the
    step's vector, where one has. The why says in plain words what failed."
    Its last sentence, "Where the fault is in writing the log, the ending is
    shown and the log holds nothing of it", speaks of that same ending.
  - Item 1: "One is corrected and the page says which." The placing chose to
    correct the term towards D75.
- Where: in the term, a run that merged its ticket and then cannot write
  `run ended` ends as done. Its words do not say that the log could not be
  written. By D75 it ends as stopped, naming the vector, with the why "the
  workspace cannot be read or written at <the log>". The row at `:435` says
  both of these:
  - "The term is corrected towards D75, which stands as written";
  - "before the calculus build it became D75's fault ending".
  So for this case the term and D75 still differ. The page also says D75
  stands.
- Evidence: before the calculus build, `run ended` was written inside the
  catch (`eebcc75^1:…/run.ts:137-152`). A `LogRefused` there became
  `faultEnding`, shown and not logged.
- Consequence: the user is not told the log cannot be written. The next run
  says so, since it is refused at `run started`.
- To cover it, as the placing chose: on a fault in writing `run ended`,
  `closing` gives D75's fault ending, shown and not logged. Then the
  paragraph at `:257-259` and the row at `:435` follow. Section 8's sentence
  on a run whose `run ended` could not be written still holds.
- The other way is to keep the ending the run reached and add a sentence to
  D75 for it. Section 9 then says D75 was corrected for this case. That goes
  against the placing's reading of item 1, so it needs the user's word. The
  working session asked the user this in what it printed, not on the page.

## Verdict

The verdict is no. The design covers items 2 to 5 and goes no further than
the ticket. Item 1 is covered except for the fault in writing `run ended`, a
case the item names. There the term gives the ending the run reached, and
D75, which the page says stands as written, gives the fault ending (J5).
