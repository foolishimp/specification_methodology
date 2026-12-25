# B-007 Independent QA review 7 · red team before the six-session round · eight findings

- id: B-007
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the result of independent QA review 7 in front of the Multiverse decision owner before the six subsystem sessions start.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-25T18:13:11+10:30
- updated_at: 2026-12-25T18:13:11+10:30
- intake_source: Jim to the reviewer's session on 25 Dec 2026: "red team the multiverse work and current tickets that were prepared before i start next round of development". The standing grant is quoted in [B-001](B-001-independent-qa-review-1.md#authority-and-standing).
- affected_boundary: the six-session kit under `build_tenants/main/parallel/`; tickets T-026 and T-027; the timeline study under `build_tenants/main/studies/lifecycles/`; the stack comparison under `build_tenants/main/code/simulation/stacks/`; the uncommitted working copy of `app_builder/`.
- links: [T-001](T-001-build-the-phase-1-multiverse-prototype.md), [T-026](T-026-play-a-system-on-the-canvas.md), [T-027](T-027-simulate-an-application-on-alternative-stacks.md), [B-006](B-006-independent-qa-review-6.md)

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket and takes the backlog in name order.
Triage it before a Builder run here.

## Result

No. The round is not ready to start as prepared.

The work it starts from is sound wherever a program can check it. The
whole test script passes from a fresh copy, with the writer's own
figures. The session tool keeps sessions apart. The trouble is in the
round's inputs: what the six sessions are given to build against, what
tells them they are done, and where the work is kept.

| What must hold | Result |
|---|---|
| The candidate's test script passes from a fresh copy | satisfied: 354 and 269 tests, none failed or skipped |
| The frozen stack-comparison package is the one T-027 names | satisfied |
| The session tool keeps sessions apart and refuses foreign files | satisfied |
| The example the six sessions share can carry what T-026 asks of a run | falsified, F1 |
| A session can add a cause or a source without failing the shared check | falsified, F1 |
| The sessions' inputs carry the direction agreed on 25 Dec | falsified, F2 |
| A commit holds the base the sessions were prepared from | falsified, F3 |
| The joint check fails for an adapter that ignores its input | falsified, F4 |
| A record written to a ticket leaves running sessions able to hand over | falsified, F5 |
| The unaided trial that each ticket puts first has a record | falsified, F6 |
| In the timeline study the drawn dependencies decide the outcome | falsified, F7 |
| The stack comparison ties a weight to a revision and reads a location | at risk, F8 |

## Standing and subject

Reviewer: Claude Fable 5.2, the independent QA session, under the grant
quoted in B-001. I wrote none of the product. Beyond this ticket I
changed no file, and I made no commit. This file is uncommitted.
Severity is 1 highest to 5 lowest and is mine. Priority and disposition
are yours.

Subject: the working copy of `app_builder/` as it stood from 17:42 to
18:10 Adelaide time on 25 Dec 2026, over commit `8d64b113b` of 23 Dec.
No file in it was newer than 14:10 that day.

The **kit** is the folder `build_tenants/main/parallel/`: a guide
(`README.md`), an assignment list (`lanes.json`), one recorded example
(`g7.json`), a check of that example (`check.mjs`) and a session tool
(`sessions.py`). Each of the six sessions publishes one function, its
**adapter**, which takes named fields of the recorded example and
returns one field. The kit's baseline is `3b55f894…`, prepared
2026-12-24T23:46:37+00:00, which is 10:16 Adelaide time on 25 Dec. No
session had started: the board showed six rows `prepared`.

Method: I made a copy-on-write copy of the whole Product in a scratch
folder and ran everything there, the session tool included. Nothing in
the project was written. Paths are relative to `app_builder/`; `code/`,
`tests/`, `design/`, `parallel/`, `studies/` and `dist/` are under
`build_tenants/main/`. "Step N" is a step of the script in
[Reproduction](#reproduction).

## Findings

### B-007-F1 · Severity 2 · The example the six sessions share cannot carry a cause, a second time or the source of a rule, and the round gives no way to add one

**Result** falsified.

**Claim.** T-026 and T-027 are the tickets this round serves; the tool
watches both. T-026 lists what a run still needs. For the runner: "Emit
each transition with its cause." For the view: "Separate occurrence,
recording and visibility times." For the plan: "Bind each relevant step
and source revision to an explicit operation, typed inputs, units, rules
and role." Its test of independence: "independently add runner
diagnostics and change the capacity overlay", and "Neither change may
require edits to the other capability."

The assignment list asks the same of single sessions. `models`: "Return
enough provenance to drill back to the rule." `analysis`: "trace back to
the first divergence." `interaction`: "Zoom from application to run,
composition with weights, and model rule."

The guide sets the question for the joined result: "Can the player
explain why batch 4 is late after capacity returns?" It also limits what
crosses between sessions: "Each public adapter takes one object with
`format` and **only** its input fields, and returns `format` with one
output field."

**Observed.**

1. The recorded example holds ten fields. A fact of the run is
   `{"id": 4, "arrival": 3000, "start": 3204, "finish": 4054, "workers": 4}`.
   The plan names an application, a stack, the unit `ms`, arrivals,
   worker counts, a deadline, two service times and a batch size. The
   diagnosis is four arrays of numbers. The view is checked against
   `{"batch": 4, "projection": "top-down", "workers": 4, "wait": 204, "lateBy": 54}`.
   No field names a cause, an actor, a rule, a requirement, a weight, a
   piece of evidence or a revision of any of them. Every time is one
   number on one clock.
2. The contract the candidate already has carries more. In
   `code/simulation/contract.ts` every event has `cause`, `actor` and
   `source`, and a run names the implementation that produced it by id
   and digest. `code/simulation/replay.ts` rebuilds a saved run step by
   step and finds the first difference between two histories. The stack
   comparison's runner gives each of its events a cause too (step 10c).
   None of this is in the new format.
3. A session cannot add such a field. `check.mjs` line 65 requires an
   adapter's answer to equal the recorded value exactly. An adapter that
   computes the run by the kit's own rule passes. The same adapter with
   one more field on each fact, naming the batch it waited for, fails
   with `AssertionError [ERR_ASSERTION]: simulate`. An adapter that
   builds the plan passes; with one field naming the application and
   stack as its source it fails with `AssertionError [ERR_ASSERTION]:
   compile` (step 8).
4. A session cannot change the example either. With its own copy of
   `g7.json` edited the tool answers `interaction outside assignment:
   ['build_tenants/main/parallel/g7.json']` (step 2). A change to the
   original stops every session (F5).
5. The answer to the joint question is not in what the view receives.
   The worker is lost at 1,000 ms. That is recorded in the plan. By the
   guide's table the adapter that draws the view receives the run, the
   diagnosis and the visit, and not the plan.
6. The rule that produces the lateness is in the guide's prose only: "A
   single pool takes the oldest waiting batch. Changes at an instant
   precede starts. Running work retains its worker count." The plan has
   no field for it, and `check.mjs` lines 23 to 27 hold a second copy of
   it. In the recorded run the pool is back to four workers at 3,000 ms,
   batch 3 keeps its three until 3,204 ms, and batch 4, which arrived at
   3,000 ms, starts at 3,204 ms. The 204 ms the player must explain
   exist because of that rule. `specification/PRODUCT.md` says of the
   shared framework: "They embed no domain behaviour, even as an option
   or default. This includes pricing, currency, settlement calendars,
   risk rules, approval processes and resource policies." REQ-RUN-003:
   "An operator can select an operating system model for a bounded run."
7. The guide links T-027 and none of T-024 to T-026. A session is not
   sent to the T-026 sentences quoted above.

**Consequence.** What two sessions exchange is limited to these fields
for the whole round. Six results can each be complete and the joined
result still cannot show why a batch is late: no field takes a cause, a
rule or a second time from one session to the next. Each session that
needs the scheduling rule writes its own copy of it from one sentence.
The join then needs a new example, and a new example means a new round.

**Containment.** The guide allows a private implementation "richer
types" and gives a route for a change: "send the owner a minimal failing
input, expected result, affected consumers and compatibility plan." A
session's own tests can cover more than the example.

**Closes when** the example the sessions share carries, for each fact,
what caused it and the times T-026 separates, and for the plan the rule
it was scheduled by and the sources it was built from; and a session
that adds such a field does not fail the shared check. Or the owner
rules that this round stays inside the recorded fields and that a later
round joins its results.

**Confidence** high for points 1 to 4, 6 and 7, from the files and the
runs. Point 5 is from the guide's table of inputs.

### B-007-F2 · Severity 2 · The round was prepared before the direction agreed the same morning, and nothing a session reads carries that direction

**Result** falsified.

**Claim.** The Executive's note
`.ai-workspace/comments/codex/20261225T110023_HANDOFF_category-time.md`
names the parallel subsystem sessions on its "Addresses" line. It says:
"**Status** Open · agreed direction for the next Product revision". "Jim agreed that
**each domain category has its own meaningful time**." "Use one
counterexample across the sessions. A risk result describes exposure at
17:00. The controller first receives it at 17:32." "Preserve the same
result identity and both times in either run."

**Observed.**

1. Order of writing on 25 Dec, Adelaide time, from the files: assignment
   list and example 10:10, check 10:11, guide and tool 10:16, baseline
   recorded 10:16:37. The timeline study 10:25 to 10:39 by its own
   record. The note 11:00.
2. The note is under `.ai-workspace/comments/`. The tool copies and
   watches nothing in that folder. The guide, the assignment list and
   the printed assignment do not name the note. A session that follows
   its assignment does not read it.
3. The words `timeline`, `lifecycle`, `calendar`, `category` and
   `received` occur in none of `lanes.json`, `g7.json`, the guide and
   `check.mjs`. The 24 capabilities in the assignment list include no
   timeline of one item's journey, no calculus of time and no business
   calendar. The nearest is "09 Clock and scheduler", whose brief is
   "Advance a bounded queue in logical time."
4. The counterexample needs two times for one result. The example has
   one (F1).
5. The timeline study is under `studies/`, which the tool does not copy.
   No session has it.
6. The phrase "own meaningful time" is in the note and in no
   specification page, ticket or design page. `specification/PRODUCT.md`
   was last written on 24 Dec.
7. Composition, requirements and weights, and the computational calculus
   belong to one session of the six: `models`, capabilities 01 to 08,
   streams C to G. The guide starts it after the first three.

**Consequence.** Six sessions build the queue on one clock. The
direction agreed the same morning reaches none of them: a time for each
category, two times for one result, the journey of a trade as a second
view. Their results are redone when the Product is revised, or the
revision is fitted around them.

**Containment.** The note exists and states the counterexample. The
guide calls the round "local proposals for one joint experiment", and
the round changes no Product page.

**Closes when** a ticket or page that the sessions read says which
question this round answers, the queue on one clock or the journey with
a time for each category; and, for the second, the shared example
carries the note's counterexample.

**Confidence** high for the files and their times. The owner's
statements of 25 Dec are in the coordinating conversation. I read them
there and do not quote them here.

### B-007-F3 · Severity 2 · The base of the round, and what the round will produce, are in no commit, on a disk with 4.8 GiB free

**Result** falsified. This is the condition of
[B-006-F1](B-006-independent-qa-review-6.md), now larger.

**Claim.** The guide: "The local work areas include the on-disk
candidate, including files absent from Git. A checkout of the current
commit alone misses the simulation." And: "New work stays local and
Git-ignored until collected."

**Observed.**

1. The last commit that touches `app_builder/` is `8d64b113b` of 23 Dec
   19:48 +11:00. It is the head of local `main`. No remote branch
   contains it. `main` is 500 commits ahead of `origin/main` and 863 behind it.
2. Since that commit, under `app_builder/`: 37 tracked files changed,
   with 1,063 lines added and 180 removed, and 122 untracked files of
   10,340 lines. T-026, T-027, the kit, the timeline study and their
   tests are among the untracked.
3. Git ignores `dist/` (402 MB) and `parallel/work/` (33 MB). The first
   holds the frozen packages that T-026 and T-027 hand to review,
   `t027-stacks.zip` among them. Two studies exist nowhere else: the
   layer map `world-model-layers` and `t027-map-study`. The second
   ignored folder holds the six sessions' folders and will hold their
   returns.
4. The disk that holds the repository showed 4.8 GiB available and
   100 % used at 18:00.
5. The same working copy shows 88,189 uncommitted deletions that belong
   to other Products. A commit of this work has to name its paths.

**Consequence.** One working copy is the only holder of two days of work
and of everything six sessions will add. The sessions' folders and the
review packages stay outside Git even after a commit of the tracked
tree. A reset, a clean-up aimed at the unrelated deletions or a write
cut short by a full disk loses it.

**Containment.** `parallel/work/base.json` records a SHA-256 for every
input, and the tool overwrites nothing. I did not look for a machine
backup.

**Closes when** a commit holds every file the baseline lists and the
tickets and kit that govern the round; and each session's return and
each frozen review package is held where Git or a second disk keeps it.

**Confidence** high. The figures are from Git and `df` at 18:00.

### B-007-F4 · Severity 3 · The joint check passes six adapters that compute nothing

**Result** falsified.

**Claim.** The guide, third step of joining: "Run `node
parallel/check.mjs together` from the joint tenant against the actual
six adapters." `check.mjs` line 41: "Test one public adapter with
recorded inputs, or chain the actual outputs in a joint copy." T-026
stays open "if the result depends on a scripted tour".

**Observed.**

1. I gave each session an adapter that ignores its input and returns the
   recorded value. Each was started, handed over and joined with the
   tool. `check.mjs together` printed "passed the example and refused an
   unknown format" six times and exited 0 (step 6).
2. The chain adds nothing. Line 68 passes each answer to the next
   adapter, and line 65 has already required that answer to equal the
   recorded value.
3. With one input changed, the worker returning at 2,050 ms instead of
   3,000 ms, the kit's own rule finishes batch 3 at 2,952 ms and starts
   batch 4 at 3,000 ms. The constant adapter still answers 3,204 ms for
   both (step 7). The kit holds one input for each function.
4. The guide asks each session to "Show at least one variant from your
   assignment as well", in its own tests. No variant is shared, so no
   two sessions are checked on the same second input.
5. `handoff` asks for a non-empty `RETURN.md` and runs nothing. The
   guide says so: the tool "cannot judge completion or quality."

**Consequence.** A green joint check says that each adapter can return
the recorded answer. It cannot tell six working subsystems from six
recordings, and it cannot show two sessions reading the scheduling
sentence differently.

**Containment.** The guide says: "The small adapter check covers the
common example." It asks for separate evidence of other behaviour.

**Closes when** the check run on the joined result fails for an adapter
that returns the recorded answer to a different input.

**Confidence** high, from the run.

### B-007-F5 · Severity 3 · One line added to a watched ticket or page stops every session, and the tool offers no way on except putting the old bytes back

**Result** falsified.

**Claim.** The guide: "For a changed baseline preserve the work areas
and reconcile the named inputs before preparing a new round." And:
"Durable Product decisions stay with Jim and the governing tickets."

**Observed.**

1. The tool watches (`CONTROL` in `sessions.py`) the Product definition,
   `AGENTS.md`, `README.md`, every file under `specification/` and
   `contracts/ux/`, the guide, the tool itself and tickets T-024 to
   T-027. It also watches every file it copied (`COPY`), among them the
   tenant's `code`, `tests` and `design`, the example, the assignment
   list and the check.
2. Before every action it compares all of them with the baseline.
3. With two sessions started and one ready to hand over, I added one
   line to T-027. `handoff`, `check`, `start`, `prompt` and `join` each
   answered "Shared inputs changed. Reconcile before reuse:
   ['.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md']"
   and exited 1. `status` printed the board and exited 1. `prepare`
   answered "… work exists. Use status. No reset performed." (step 4).
4. The tool has seven actions: `join`, `prepare`, `status`, `prompt`,
   `start`, `check`, `handoff`. None reconciles.
5. With the ticket's bytes restored, `handoff` succeeded (step 4).
6. Edits elsewhere are not seen. A line added to T-001, a line added to
   the names record and a new file under `scripts/` left `status` at
   exit 0 (step 5).

**Consequence.** Tickets are where returns and decisions are recorded,
and `specification/` is where the agreed Product revision will be
written. Writing either while sessions are out stops all six, a finished
session's hand-over and the join included. The revision in F2 and this
round cannot go on at the same time.

**Containment.** A refusal changes nothing in a session's folder, and
restoring the file releases it.

**Closes when** a record added to a ticket, or a change to a page a
session did not use, leaves that session able to hand over; and the way
from a changed input to a usable round is a step the tool gives.

**Confidence** high, from the run.

### B-007-F6 · Severity 3 · The test that T-001, T-026 and T-027 put first, a person using the thing unaided, has no record and is outside the round

**Result** falsified.

**Claim.** T-026: "Give a new player only the challenge. Without
coaching, can they locate the blockage, predict the effect of their
choice, change the outcome, explain it and return home? Record the first
point of confusion." T-027, check 4: "Without coaching, locate the first
difference and explain the rule, weighting and evidence." T-001: "All
six checks are required."

**Observed.**

1. T-001 has had two of its six checks open since 22 Dec: "The
   modeller’s unaided explanation and comparison with the source
   revisions remain outstanding." and "Observations, decisions and
   evidence of unaided passes remain outstanding."
2. T-026: "Live host behaviour and an unaided player trial remain
   unverified. Independent review has not started." T-027: "No reviewer
   receipt, independent QA interval or unaided observation is claimed."
3. The round leaves it out. The guide: "A test client supplies no
   evidence of an unaided trial." and "Keep unaided evaluation, ticket
   decisions, real services and acceptance separate."
4. The owner did try the last two candidates and told the Executive what
   he found: on 24 Dec about the stack comparison and on 25 Dec about
   the simulation view. Neither verdict is in a ticket, a specification
   page, a comment or a design page. I searched them for the verdicts'
   key words. T-027's last entry is of 24 Dec 11:27 Sydney time and
   still reads "The local candidate is ready for independent
   evaluation."
5. Three studies followed those verdicts: `t027-map-study`, `lifecycles`
   and `world-model-layers`. No ticket, specification page or design
   page names any of them. The note in F2 links the second.
6. What programs can check is green: see
   [Checked with no finding](#checked-with-no-finding).

**Consequence.** Four tickets and a six-session round rest on what the
writer's programs can check, and those checks pass. The question each
ticket asks first has been put once, by the owner, and his answer is in
no record the next session can read. More subsystems widen what has not
been tried.

**Containment.** Each ticket states the gap in its own words and claims
no closure.

**Closes when** each of T-001, T-026 and T-027 holds a dated record of
the trial it names, or the owner's own verdict stands in the ticket as
that record.

**Confidence** high for the tickets' text and the searches. Point 4
rests on the coordinating conversation, which I read and do not quote.

### B-007-F7 · Severity 4 · In the timeline study the drawn dependencies do not decide when the close opens, and a result that never arrives reads as ready

**Result** falsified.

**Claim.** The study's page, `studies/lifecycles/README.md`: "Looking
ahead in the viewport must never make an unfinished result available."
"While work is in flight its result remains unavailable." The note in
F2 says the study "demonstrates a wait for both closing results." and
gives the rule: "When the mapping is missing, leave eligibility
unresolved."

**Observed.** `studies/lifecycles/model.mjs` takes the time of each
closing result as a number typed into the case (line 10:
`risk:1052,pnl:1009`). Line 55 computes when the close opens: `const
open=Math.max(close,item.risk,item.pnl)`. Line 59 lists what the close
needs, `['bell','p3','r3']`, as a separate value that the views draw.
Step 9, for the first case:

| Case | Asked at | Close ready | Still missing | Close opens | Text shown |
|---|---|---|---|---|---|
| a. As shipped | 17:10 | no | the risk result | 17:32 | "The close waited 32 min for risk" |
| b. The close no longer needs risk | 17:10 | no | nothing | 17:32 | the same |
| c. The close also needs a check that is never made | 18:20 | yes | that check | 17:32 | the same |
| d. Risk arrives at 17:00 | 17:10 | yes | nothing | 17:00 | "Both results were ready at the cutoff" |
| f. Risk never arrives (`null`) | 17:10 | yes | nothing | 17:00 | "Both results were ready at the cutoff" |

In case f the risk result itself reads ready, with the value $125.00.
With the time left out, or infinite, the model stops with "Invalid time
value". Case e, risk at 17:01, reads as it should.

**Consequence.** The view draws lines from the P&L and risk results to
the close, and the close's time comes from two typed numbers. A reader
takes the lines for the reason. As shipped the two agree, so nothing
shows. Carried into the product as it stands, the timeline would not run
on the world model's dependencies. The note's own rule for a missing
input is not met.

**Containment.** It is a study, outside the product code and outside the
round's inputs. Its page says: "This study assumes instant observation,
one UTC day, one subject at a time and fixed topology."

**Closes when** the state and time of the close follow from what it
needs and when each result arrives: taking a need away or holding a
result back changes the outcome, and a result with no arrival leaves the
close unresolved.

**Confidence** high, from the run on unchanged source. Cases b and c
change an in-memory copy only.

### B-007-F8 · Severity 4 · In the stack comparison one preference name covers every weight, and a location is a label that no rule reads

**Result** at risk. T-027 leaves "General bindings" open and claims
neither point as done.

**Claim.** `specification/PRODUCT.md` has the application own the
weightings, and says: "A preference can never excuse a missed deadline,
prohibited location or missing approval." REQ-COMPUTE-001: "Record the
owner, revision, scope, weight and how each measure is put on a common
scale". REQ-COMPUTE-002: "If both return the expected value but the
service processes data outside a permitted location, identify the
violated rule and reject that binding."

**Observed** (step 10).

1. `code/simulation/stacks/weights.ts` declares one preference record,
   `G7.calculation@1`, with an owner, a scope and two scales, and no
   weight. The weight is a value of the trial (`trial.ts`). Two saved
   comparisons, at weights 70 and 30, both name `G7.calculation@1`. The
   first prefers the left stack and the second the right.
2. The application record in `model.ts` declares three limits: workers,
   elapsed time and peak space. It names no permitted location. A
   stack's `region` is free text. Two stacks that differ only in region,
   one of them named `prohibited-region`, both come out `eligible`, with
   no first difference and a tie.

**Consequence.** A saved comparison cites a revision of the
application's preference that does not fix the weighting. The weighting
lives in the trial, and a reader who follows the name to the application
finds no weight. A location cannot fail a stack, so the Product's own
example of a rule that no preference can excuse has no place to be
checked.

**Containment.** The saved comparison records the weight beside the
name. The Executive reported the second point itself on 25 Dec, in
conversation.

**Closes when** a saved comparison names a revision, held by the
application, that fixes the weights it used; and a stack in a location
the application does not permit is refused with the rule named.

**Confidence** high for the run. The reading of what "owns" requires is
mine.

## Observations, not graded

- **Lane state.** All 27 delivered tickets, T-001 to T-027, are in
  `backlog/` with status `backlog`. `active/` and `completed/` are
  empty. The lanes do not show which tickets hold a working candidate.
- **Goals.** `specification/GOALS.md`, last written on 22 Dec: "Phase 1
  ends with project recovery, navigation and inspection across models."
  It lists general simulation among what "remain open for separate
  evaluation". T-026 and T-027 and this round stand outside the goals
  page.
- **Where a session opens.** The guide says to paste each assignment
  "into a separate client at this repository root". The repository's own
  entry page, `AGENTS.md` at the root, says: "Open a fresh client in
  that Product directory for its installed Skills." The assignment says
  "Use STDO Work". The root's skill folders hold `stdo-context` and
  `stdo-executive`. `stdo-work` is under `app_builder/.agents/skills/`.
  I launched no client, so I do not know what a session at the root does
  with that line.
- **Effort.** The assignment says "Set reasoning effort to high for …".
  The guide's preparation record says the preparing client "could not
  independently set or verify reasoning effort". The setting belongs to
  whoever opens the client.
- **Reading set.** The pages that the guide's session instructions link
  come to 196,014 bytes as whole files, before any code and before the
  STDO Work procedure. The links point at sections. A session that opens
  the pages reads all of it, six times over.
- **A stray file.** A file that the system leaves in a session's folder
  makes the tool refuse that session. With a `.DS_Store` there, which
  Finder writes when a folder is opened, the answer is `interaction
  outside assignment: ['.DS_Store']` (step 3).
- **Earlier findings.** T-025 records: "B-005-F1 and Jim’s decision
  remain open." I did not recheck it.

## Checked with no finding

- **The candidate's test script**, `tests/run.sh`, in a fresh copy of
  the working tree, build included: 351 Node and service tests and 265
  browser tests, none failed or skipped. Seven more tests register only
  when the optional induction file is supplied (`MV_INDUCTION`, SHA-256
  `74a76bd1…`, as T-026 gives it). With it: 354 and 269, none failed or
  skipped. That is T-027's figure: "All 354 Node and service checks and
  269 browser checks passed with zero skips."
- **The frozen package.** `dist/multiverse-lab/t027-stacks.zip` has
  SHA-256 `bc8ad6be…fa682`, as T-027 states.
- **The recorded example's arithmetic.** Recomputed by hand and by
  `check.mjs`: batch 4 waits 204 ms and finishes 54 ms late.
- **The session tool.** Its own four tests pass. A claim is an exclusive
  create, so the first claim on a row wins. A session's change outside
  its own paths is refused (steps 2 and 3). `join` copies only files
  inside each session's paths and runs none of them. A refusal changes
  nothing.
- **The board.** No session had started: six rows `prepared`, and no
  claim or return file.

## Not performed

- An attack on the sidecar (T-024) and on project and personal memory
  (T-025). I read their headers and dispositions only.
- The player in a browser by hand, and any unaided trial. I cannot
  supply one.
- T-027's review brief, `dist/multiverse-lab/t027-stacks-evidence/REVIEW.md`,
  as an evaluation. I ran the test script and step 10 only.
- The `world-model-layers` and `t027-map-study` packages, beyond finding
  where they are kept.
- The requirements pages COMPOSITION, MODELS, TRADE, USE_CASES,
  DECISIONS and CANVAS_FLOWS, and the design pages DESIGN.md and MCP.md.
- A client launched with an assignment.
- A machine backup, and why the work since 23 Dec is uncommitted.

## Reproduction

One script. It copies the Product, copy on write, into a new scratch
folder and writes only there.

    /bin/bash repro.sh /path/to/app_builder /path/to/a/new/scratch/folder

It ran to the end on 25 Dec at 18:06 Adelaide time with Node v24.7.0 and
Python 3.11.5. Its step numbers are the ones the findings cite.

```sh
#!/bin/bash
# Reproduces the runs behind B-007. Writes only under the scratch folder.
# Usage: /bin/bash repro.sh <path to app_builder> <new scratch folder>
set -u
SRC=$1; S=$2
mkdir -p "$S" && cp -Rc "$SRC" "$S/app_builder" || exit 1   # copy-on-write copy of the Product
cd "$S" || exit 1
P=app_builder/build_tenants/main/parallel; W=$P/work; T=$P/sessions.py
TICKET=app_builder/.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md
tool(){ python3 -B "$T" "$@" 2>&1 | cut -c1-200; echo "   exit=${PIPESTATUS[0]}"; }
check(){ (cd "$1" && node parallel/check.mjs "$2" 2>&1 | grep -E 'passed|ERR_ASSERTION'; echo "   exit=${PIPESTATUS[0]}"); }
constant(){ # $1 session  $2 exported operation  $3 output field
  d="$W/$1/build_tenants/main/code/simulation/continuous/$1"; mkdir -p "$d"
  cat > "$d/index.ts" <<EOF
import {readFileSync} from 'node:fs'
const recorded = JSON.parse(readFileSync(new URL('../../../../parallel/g7.json', import.meta.url), 'utf8'))
// Ignores every input field except format and returns the recorded value.
export const $2 = (input: {format: string}) => {
  if (input.format !== recorded.format) throw new Error('unsupported format')
  return {format: recorded.format, $3: recorded.$3}
}
EOF
  echo "Constant adapter for a control." > "$W/$1/RETURN.md"; }

echo "== 1 board before any change";                      tool status

echo "== 2 a started session changes its own copy of the shared example"
tool start interaction probe-interaction | tail -1
G="$W/interaction/build_tenants/main/parallel/g7.json"; cp "$G" g7.saved
python3 -I -c "import json,sys;p=sys.argv[1];d=json.load(open(p));d['visit']['application']='G7.A.1000';open(p,'w').write(json.dumps(d,indent=2))" "$G"
tool check interaction; cp g7.saved "$G"
echo "== 3 a stray file in a session's folder"
printf x > "$W/interaction/.DS_Store"; tool check interaction; mv "$W/interaction/.DS_Store" stray.moved

echo "== 4 one line added to a ticket that the tool watches"
tool start simulation probe-simulation | tail -1; constant simulation simulate trace
cp "$TICKET" ticket.saved; printf '\nA recorded return.\n' >> "$TICKET"
for a in "handoff simulation" "check interaction" "start models probe-models" "prompt analysis" "join simulation" "prepare"; do echo "-- $a"; tool $a; done
echo "-- status (last two lines)"; tool status | tail -2
cp ticket.saved "$TICKET"; echo "-- ticket restored byte for byte, handoff simulation"; tool handoff simulation

echo "== 5 edits the tool does not watch"
printf '\nnote\n' >> app_builder/.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md
printf '\n' >> app_builder/stdo_app_builder.names.json; printf x > app_builder/scripts/stray.txt
tool status | tail -1

echo "== 6 six adapters that return the recorded value, handed over and joined"
tool start models probe-models | tail -1;               constant models compile plan;            tool handoff models
tool start analysis probe-analysis | tail -1;           constant analysis diagnose diagnosis;    tool handoff analysis
constant interaction navigate nextVisit;                tool handoff interaction
tool start visualisation probe-visualisation | tail -1; constant visualisation project scene;    tool handoff visualisation
tool start platform probe-platform | tail -1;           constant platform restore reopened;      tool handoff platform
J=$(python3 -B "$T" join models simulation analysis interaction visualisation platform | tail -1); echo "joined at ${J#$S/}"
(cd "$J" && node parallel/check.mjs together; echo "   exit=$?")

echo "== 7 a second input: the worker returns at 2,050 ms, not 3,000 ms"
cat > variant.mjs <<'EOF'
import {readFileSync} from 'node:fs'
const [tenant] = process.argv.slice(2)
const fixture = JSON.parse(readFileSync(tenant + '/parallel/g7.json', 'utf8'))
const {simulate} = await import(tenant + '/code/simulation/continuous/simulation/index.ts')
const plan = structuredClone(fixture.plan); plan.workers = [[0,4],[1000,3],[2050,4]]
const reference = []                       // the rule check.mjs applies at lines 23 to 27
for (const [i, arrival] of plan.arrivals.entries()) {
  const start = Math.max(arrival, reference[i-1]?.[2] ?? 0)
  const workers = plan.workers.findLast(([at]) => at <= start)[1]
  reference.push([i+1, start, start + plan.serviceByWorkers[workers], workers]) }
const got = (await simulate({format: fixture.format, plan})).trace.map(e => [e.id, e.start, e.finish, e.workers])
console.log('by the rule ', JSON.stringify(reference)); console.log('adapter     ', JSON.stringify(got))
console.log('adapter agrees with the rule:', JSON.stringify(reference) === JSON.stringify(got))
EOF
node variant.mjs "$J"

echo "== 8 adapters that compute, without and with one added field"
A="$J/code/simulation/continuous"
cat > simulation.ts <<'EOF'
type Plan = {arrivals:number[], workers:[number,number][], serviceByWorkers:Record<string,number>}
export const simulate = (input: {format: string, plan: Plan}) => {
  if (input.format !== 'multiverse.g7-flow/1') throw new Error('unsupported format')
  const {plan} = input
  const trace: Record<string, number|null>[] = []
  for (const [i, arrival] of plan.arrivals.entries()) {
    const previous = trace[i-1] as {id:number, finish:number} | undefined
    const start = Math.max(arrival, previous?.finish ?? 0)
    const workers = plan.workers.findLast(([at]) => at <= start)![1]
    const fact: Record<string, number|null> = {id:i+1, arrival, start, finish:start + plan.serviceByWorkers[workers], workers}
    /*CAUSE*/
    trace.push(fact)
  }
  return {format: input.format, trace}
}
EOF
cat > models.ts <<'EOF'
import {application, bind, theory} from '../../stacks/model.ts'
type Scenario = {application:string, stack:string, unit:string, arrivals:number[], workers:[number,number][], deadline:number}
export const compile = (input: {format: string, scenario: Scenario}) => {
  if (input.format !== 'multiverse.g7-flow/1') throw new Error('unsupported format')
  const stack = theory.find(s => s.revision === input.scenario.stack)
  if (!stack || input.scenario.application !== application.id || input.scenario.unit !== 'ms') throw new Error('unbound scenario')
  const serviceByWorkers = Object.fromEntries([3,4].map(workers => [workers, bind({...stack, workers}).resources.elapsed]))
  const plan: Record<string, unknown> = {...input.scenario, serviceByWorkers, batchSize: application.count}
  /*SOURCE*/
  return {format: input.format, plan}
}
EOF
echo "-- simulate computes the trace";                 cp simulation.ts "$A/simulation/index.ts"; check "$J" simulation
echo "-- the same, and each fact names what it waited for"
sed 's#/\*CAUSE\*/#fact.waitedFor = start > arrival ? previous!.id : null#' simulation.ts > "$A/simulation/index.ts"; check "$J" simulation
node variant.mjs "$J" | tail -1
echo "-- compile builds the plan";                     cp models.ts "$A/models/index.ts"; check "$J" models
echo "-- the same, and the plan names its application and stack as its source"
sed 's#/\*SOURCE\*/#plan.source = {application: application.id, stack: stack.revision}#' models.ts > "$A/models/index.ts"; check "$J" models

echo "== 9 the timeline study"
cat > life.mjs <<'EOF'
const [dir] = process.argv.slice(2)
const {cases, build, atTime, byId, clock} = await import(dir + '/model.mjs')
const g7 = cases[0], gateOf = run => run.entries.find(e => e.id === 'gate')
const show = (label, run, cut) => { const g = byId(atTime(run, cut), 'gate')
  console.log(label.padEnd(44), 'at', clock(cut), '| close ready', g.ready, '| missing', JSON.stringify(g.missing), '| opens', gateOf(run).end, '|', gateOf(run).result.split('. ')[0]) }
show('a as shipped', build(g7), 1030)
const b = build(g7); gateOf(b).needs = ['bell','p3'];                     show('b the close no longer needs risk', b, 1030)
const c = build(g7); gateOf(c).needs = ['bell','p3','r3','limit-check']; show('c the close also needs a check never made', c, 1100)
for (const [label, risk] of [['d risk arrives at 17:00', 1020], ['e risk arrives at 17:01', 1021], ['f risk never arrives (null)', null]]) {
  const run = build({...g7, risk}); show(label, run, 1030)
  const r3 = byId(atTime(run, 1030), 'r3'); console.log(''.padEnd(44), '   risk result ready', r3.ready, 'value', r3.value) }
for (const risk of [undefined, Infinity]) try { build({...g7, risk}) } catch (e) { console.log('g risk', String(risk).padEnd(37), 'build threw:', e.message) }
EOF
node life.mjs "$PWD/app_builder/build_tenants/main/studies/lifecycles"

echo "== 10 the stack comparison"
cat > stacks.mjs <<'EOF'
const [tenant] = process.argv.slice(2)
const {bind, cloud, application} = await import(tenant + '/code/simulation/stacks/model.ts')
const {run, difference} = await import(tenant + '/code/simulation/stacks/runner.ts')
const {compare, preferences} = await import(tenant + '/code/simulation/stacks/weights.ts')
const {start, update, save} = await import(tenant + '/code/simulation/stacks/trial.ts')
const profile = {instanceType:'test.medium', instances:2, slots:2, region:'permitted-region', software:'Worker demo v1',
  revision:'1', source:'Synthetic exercise', date:'2026-12-24', perTrade:3, overhead:120, shared:2, perWorker:2, credits:2}
const inside = run(bind(cloud(profile))), outside = run(bind(cloud({...profile, region:'prohibited-region'})))
console.log('a two regions    status', inside.status, outside.status, '| first difference', difference(inside, outside),
  '| preferred', compare([inside, outside], 70).preferred, '| limits the application declares', JSON.stringify(application.limits))
const t = start(); const saved = [70, 30].map(w => { const doc = JSON.parse(save(update(t, {type:'weight', value:w})))
  return [doc.weight, doc.comparison.preferences.id, doc.comparison.preferred] })
console.log('b two weights   ', JSON.stringify(saved), '| declared', JSON.stringify(preferences))
console.log('c events        ', JSON.stringify(inside.events.map(e => [e.tick, e.cause, e.kind])))
EOF
node stacks.mjs "$PWD/app_builder/build_tenants/main"
```

The test script ran separately in a second copy: `./tests/run.sh` from
`build_tenants/main` with `STDO_G7_SANDBOX` unset, once without
`MV_INDUCTION` and once with it set to that copy's
`dist/multiverse-lab/stdo-builder-induction/project.json`.
