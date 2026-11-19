# Evaluation of the code: every flow goes through the calculus

Subject: `build_tenants/typescript/src`, `scripts` and `packaging` as they
stand in the checkout over HEAD `19fc171`. The code is not committed. Sixteen
files differ from HEAD. Their blobs, from `git hash-object` (nothing written):

- `src/kit/calculus.ts` `caf105e` (new, untracked)
- `src/flows/`: `commit.ts` `e3011b1`, `events.ts` `e71bfde`, `gather.ts`
  `6710d82`, `merge.ts` `dbc638d`, `question.ts` `8a00848`, `run.ts`
  `a82ea6f`, `setup.ts` `cda6d02`, `show.ts` `0708efc`, `step.ts` `7cf293d`,
  `ticket.ts` `86cebfb`, `workspace.ts` `659e7f1`
- `src/library/library.ts` `1fad2b7`, `src/services/log.ts` `e50c607`
- `scripts/compliance.mjs` `42e45c0`, `scripts/compliance.test.mjs` `8397730`

`packaging/` is as at HEAD (tree `01fb0ff`).

The meaning was tested against:

- `specification/requirements/` at tree `cafc439`, in particular REQ-FLOW-003
  (its four endings and the law "Each ending is shown to the user in plain
  words, with what the user can do next"), REQ-FLOW-001 and REQ-FLOW-007.
- The design at tree `559ebe7`. This means `CALCULUS.md` sections 2, 5, 6, 8
  and 9, `COMPUTATIONAL_ALGORITHMS.md`'s C17 and its section 6, and D75 and
  D81 in `DECISIONS.md`.
- The intent's guard rails 1, 3, 4 and 6.
- The ticket's items 1, 2 and 4, and the code's part of item 3: every entry a
  run adds names the run. Also its acceptance: "Every scenario that passes
  today still passes", and "A flow written outside the combinators fails the
  build's checks, shown by a planted break".

The code is judged as small work: does it cover what the ticket asks, and no
more?

## Check of form

"The code names every requirement and no other" was run as my own `rg`
search, with the graph's pattern `REQ-(?!VERIFY-)[A-Z]+-[0-9]+` and its
`others: ["HELLO"]`. The requirements state 39 names. The code's three places
name 38 of them and no other. The one not named, REQ-ALG-013, is Deferred
(`ALGORITHMS.md:293`). The search is mine, not the framework's run of the
check. This is a check of form, and the verdict does not rest on it.

## What was run

- `sh build_tenants/typescript/tests/run.sh` exited 0. `tsc --noEmit`
  passed. Vitest ran 34 files and 415 tests, and all passed. `compliance.mjs`
  checked 97 modules against 17 entries, 6 helpers and 43 requirements, and
  found no break. Every scenario's event log was put through the check of
  item 3 when its folder was removed, and none was refused. `git status` was
  the same before and after.
- Planted breaks, in a copy of `src/` and `tests/` outside the checkout. I
  put HEAD's `src/flows/commit.ts`, written with `Effect.gen` and `.pipe`,
  back in place of today's. `compliance.mjs <copy>` refused it three times:
  for its import of `effect/Effect`, for its generator and for `.pipe`.
  Three other spellings were not refused (F11).
- A probe of the run's fault ending, in two copies of the tenant, one with
  HEAD's `src` and one with today's. Each copy set up a workspace, wrote S1's
  ticket, made `events.log` read-only and started a run. HEAD gave exit 2:
  "The run is refused before any step: the workspace cannot be read or
  written at …/events.log. Put right what it names, then start a run again."
  Today's code gave exit 4: "The event log could not be added to:
  PermissionDenied: …". See F9.
- I removed the copies and the probe's workspaces afterwards.

## Tested against the meaning

- **Item 1, C17 as one module of the kit. Met.** `src/kit/calculus.ts`
  carries C17. It holds `sequence`, `each`, `decide`, `outcome`, `repeat`,
  `held`, `using`, `end` and `fault`, as section 2 lists them, and it is the
  only kit module that a flow reaches Effect through. No file in
  `src/flows/` imports `effect` or `@effect`, by `grep` and by
  `compliance.mjs`. `held` knows the hold service only by its shape
  (`Holds`), and the module imports nothing of the services. `repeat` keeps
  C9's `goesOn` (`bounded_loop.ts`).
- **Item 2, the build refuses a flow built any other way. Met, apart from
  F11 (severity 5).** These were
  added: `LAYER_EFFECT.flows: []`, the one-line rules `FLOW_LINE`
  (`compliance.mjs:134-153`), and the refusal of an import of C4
  (`compliance.mjs:531-539`). Together they cover section 6's list. The
  self-test plants the design's four breaks, and my plant of HEAD's
  `commit.ts` in a real flow was refused. One side effect of the rule is
  that `EventLog.add` was renamed `append` (`log.ts:64`), because the rule
  refuses any `.add(` call. This serves item 2, and is no more than it asks.
- **Item 3, the code's part. Met.** Every `note` that a run makes now
  carries `run`: in `merge.ts`, `ticket.ts`'s `move`, `step.ts` and
  `run.ts`. The notes of set-up and of answers carry no run, as section 8
  says. The tests' check found no scenario's log out of order.
- **Item 4, where the code and the page differ. Met in part.** The rows of
  section 9 that the code corrects hold:
  - Every flow is in C17's terms.
  - The library's refusals moved into `open` (`workspace.ts:266-278`), and
    into `ticket`, `answer`, `set-up`, `show` and `registry`.
  - The round of `build` is a `repeat` that reads the limit of minutes
    before it goes again (`run.ts:139-142`).
  - Every entry of a run names it.

  Three differences are not listed: F9, F10 and F12. F9 is of another kind.
  There the code matches the term, but the term and section 9's claim differ
  from D75.
- **What section 6 of the calculus page leaves to this evaluation.**
  1. A flow function that calls itself outside `repeat`. There is only the
     inner workflow's `steps` → `step` → `working` → `steps`
     (`step.ts:469`, `390`, `310`, `318`), which is lawful (L6). There is
     no other.
  2. A conditional, in a pure term, that picks an effect term from a value
     no `decide` read. Each conditional I read picks on one of these:
     - a value read in an enclosing term;
     - the user's command (`question.ts:153`, `ticket.ts:56`);
     - the state of a `repeat` (`step.ts:321`);
     - the graph that `openWorkspace` read (`step.ts:228`, `234`).

     The one exception is the clock (F12).
  3. Decisions in the library. There are none on the workspace.
     - `folderOf` (`library.ts:86`) turns what the user named into a
       folder.
     - `methodPlaces` (`library.ts:115`) gives set-up the method's place.
     - `layerOf` (`library.ts:63`) picks the sessions layer from the user's
       options.
     - The rest branches on the term's result for its words
       (`library.ts:150`, `214`, `229`, `266`, `281`).
- **Behaviour otherwise kept.** I read each flow against HEAD:
  - Set-up: the bounded `repeat` over the path's parents
    (`setup.ts:199-204`) replaces the `while`, and the decision of D79 is
    unchanged.
  - `answer` keeps D80: no check is run, the identities are compared, and
    the record is written again.
  - A step keeps D81: what a session printed is written before its end is
    noted, and the places of failed sessions are carried in `RunState`.
  - `steps` and `round` decide on the outcome of their bodies. A fault
    there ends the run as stopped at the state's vector, or as refused
    where the state names none (D75).

  The one change in what a run does is F9.
- **No more than the ticket asks. Met,** except for F9. Every changed file
  serves item 1, 2 or 4, or names the run for item 3.

## Findings

Severity is on the frame basis's scale.

- **F9. Severity 4. New. A fault in writing a run's first or last entry is
  no longer one of the four endings.**
  - Reviewed: `run.ts:205-224`.
  - Claim broken: D75, "At its outermost bound, `run` turns every `Fault`
    its flow fails with into an ending, so its type fails with nothing".
    D75 reads REQ-FLOW-003's "exactly one of four ways" and its law "with
    what the user can do next". It also breaks the placing's claim that the
    ticket "changes how the flows are built, not what they do".
  - Where: `run` is typed `Flow<RunGiven, Fault>` (`run.ts:205`). Two log
    writes lie outside `outcome(runOn …)`: `note(run started)`
    (`run.ts:213`) and the `run ended` of an ending that met no fault
    (`run.ts:220`). At HEAD both were inside the catch. A `LogRefused` from
    either now reaches the library and gives exit 4, in the log service's
    words, with no next step. The header at `run.ts:16-20` still says the
    type fails with nothing.
  - Evidence: the probe above, for `run started`, shows exit 2 at HEAD and
    exit 4 now. For `run ended` the evidence is my reading of the code.
  - Cause: section 5 writes `run = open >> … >> note(run started) >>
    decide(outcome(run'))`, and the code follows that word for word. Yet
    section 9's `run` row says that D75 is now expressed. So the page and
    D75 differ, and section 9 does not say which side was corrected.
  - This widens F7 of the last evaluation, which is merged into this one.
    `open` is now inside the run's flow but still outside `outcome`, so a
    git refusal there still gives exit 4.
  - What depends on it: no scenario does. The case needs a log that cannot
    be written, and the words still name the file and the reason. To repair
    it, either put the two writes and `open` inside `outcome`, or decide on
    the outcome of `ended`. Then say on the page which side was corrected.
- **F10. Severity 5. New. The `repeat` of `steps` carries neither the bound
  nor the measure that its term names.**
  - Reviewed: `step.ts:472-483`.
  - Claim: section 5 writes `steps(w) = repeat(vector(w), measure = open
    vectors and attempts left, bound = each vector's attempts and the run's
    limits)`, and L6.
  - The `repeat` is given only `leave`. It ends through `afterStep`
    (`step.ts:422-458`) and through the limits a session reads. A closed
    step counts no attempt (`step.ts:426`). This is the same as HEAD's
    `while (true)`, so nothing changed in behaviour. But C17's `repeat`
    does not carry L6 here, and section 9 does not list the difference.
- **F11. Severity 5. New. Check of form. The rule of how a flow is written
  passes some spellings of what section 6 refuses.**
  - Reviewed: `compliance.mjs:134-153`.
  - Evidence: I planted these in a real flow in the copy, and none was
    refused:
    - `x .pipe (1)`
    - `x["pipe"](1)`
    - `Array.prototype.push.call(xs, 1)`
  - The first two give no way past C17, because a flow has no Effect to
    pipe through. The third changes an array in place, which section 6
    lists. Section 6 says each refused form "can be refused … from one line
    of its text". No flow does any of these.
- **F12. Severity 5. New. The clock is read inside the pure part of a
  `decide` and in a `repeat`'s bound.**
  - Reviewed:
    - `run.ts:138`, `run.ts:140` and `run.ts:209`;
    - `step.ts:148`, reached through `limitReached` (`step.ts:223`);
    - `ticket.ts:47` and `ticket.ts:62`;
    - `events.ts:24`.
  - Claim: section 1 puts C16 among the effect terms, and K6 says the
    function from what was read is pure. Where the clock's value goes is
    within L9. But the read is a plain call, not an effect term, and
    section 9 does not list this.
  - Also, `kit/clock.ts:2-4` still says the clock "enters no content
    identity and no decision but a deadline". C16's row now says otherwise.
    Behaviour is not affected.

Carried, and outside this ticket. Each was read again in the code as it now
stands, and each still holds.

- **F2. Severity 5.** A fault after take-up and before any step is logged
  without its ticket. `run.ts:217` gives `faultEnding` no ticket, so the
  `run ended` entry names none, and `logStep` passes it over
  (`stands.ts:53-54`).
- **F3. Severity 5.** When a run stops on a vector's first attempt, the
  record names no found file. The step writes `found/<v>.md` after its last
  gathering (`step.ts:334`, `358`), and `gather` sets `found` only where
  that file is already there (`gather.ts:153`).
- **F5. Severity 5.** A fault after the last step, in the merge for
  example, ends as stopped at that step's vector (`run.ts:109`). D75
  accepts this.
- **F6. Severity 5.** An active ticket with no record is shown only as
  active, and an answer on it is refused until a run has gathered
  (`question.ts:111`). D74 and D80 choose this.
- **F8. Severity 5.** The comment at `checks.ts:14-15` says the memo keeps
  a step's own time within REQ-PARAM-002, but the memo is keyed on the
  whole checkout. `tests/measure.mjs` was not run.

Count:

- None of severity 1 to 3.
- One of severity 4: F9, which is new.
- Eight of severity 5. Three are new (F10, F11 and F12; F11 is a check of
  form) and five are carried (F2, F3, F5, F6, F8).

No finding breaks a guard rail. None breaks the steel thread or the ticket's
acceptance: every scenario passes, and the planted breaks are refused.

## Verdict

The verdict is yes. The code carries items 1 and 2, its part of item 3, and
item 4 apart from F9, F10 and F12. Every scenario still passes.

F9 changes what a run does in one rare case, against D75. To repair it
lawfully, the term `run` of section 5 and section 9 must change, and those
are design. A no here would send F9 to a session that can change only the
code. That session would either leave F9 as it is, or make the code differ
from the term without the page saying so, which breaks item 4 again. So F9
goes to the product owner (PO) at this step's question. There, a no with a
reason can send the work back to the design. F9 is of severity 4, so under
the frame basis it does not hold the step: it is repaired in a batch or put
off with a reason.
