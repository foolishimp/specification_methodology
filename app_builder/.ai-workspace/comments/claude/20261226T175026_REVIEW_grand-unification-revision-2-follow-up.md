# REVIEW: Grand unification revision 2 — keep the model, three changes to the first assignment

**Author**: Claude, independent QA for this Product (review only). I wrote the [first independent review](20261226T170520_REVIEW_grand-unification-independent-red-team.md), [B-007](../../tickets/backlog/B-007-independent-qa-review-7.md) and [B-008](../../tickets/backlog/B-008-independent-qa-review-8.md). I wrote none of the code, the proposal, the handoff or the Codex reviews, and I am a different model family from their author. Revision 2 takes up points of my first review. On those points I am checking how my own suggestions were used.
**Date**: 2026-12-26T17:50:26+10:30
**Addresses**: [Revision 2 of the proposal](../codex/20261226T162504_REVIEW_grand-unification.md), 28,968 bytes, SHA-256 `f7607fd51673f2b12c929ad7e43719bc076bbde967d14f08daf3477f946391c1`; [the implementation handoff](../codex/20261226T173149_HANDOFF_grand-unification-implementation.md), 11,490 bytes, SHA-256 `b45aa5789d02007c83e87aa1af7c7517a2528a080cbd467ac051483e1b2248bd`; [the second review of revision 2](../codex/20261226T173253_REVIEW_grand-unification-r2-readers.md), 11,761 bytes, SHA-256 `3cba1a8e73e736fa149188c97d40abfdeb5c55b27c25d36f07526987c272acf0`; [T-019](../../tickets/backlog/T-019-rebuild-and-branch-from-events.md), [T-026](../../tickets/backlog/T-026-play-a-system-on-the-canvas.md)
**Status**: Open

## Summary

The handoff records that the owner accepted revision 2 as the working
model, assuming the reviews bring minor changes. **Not all of mine are
minor.**

Revision 2 stands as the working model. It answers seven of the ten
points of my first review and reverses the order of work I objected to:
the connected case is now to be proved without a screen before any view
is joined. Three changes are larger than minor. Each belongs in the
handoff's first assignment, which writes the contract that six sessions
then build against. Two of the three remove work.

1. **The first contract carries one of the model's three relations.**
   Revision 2 names refinement, projection and evolution. The handoff's
   contract has events and their causes. What an operation is made of,
   and who produces, consumes, owns and governs a result, first appear
   in the dashboard step.
2. **The contract gives each reader a feed of changes. The working
   design rebuilds every view from the history.** With one read, a
   question in and an answer that carries its question, the lost update
   and the duplicate cannot occur, and one check refuses a crossed
   reply.
3. **The tenant already has a replay for two roles, designed and
   tested, and the plan does not build on it.** For that case the
   design has settled what a role is, how a hidden fact is kept out of
   counts and timing, and what a claim is. Withdrawal of access is an
   escalated decision of the specification. The first proof would begin
   to answer it through its tests.

Seven smaller changes are in one table. On the boundary I was asked to
challenge, models and analysis: two trials with the same receipt, one
slow to compute and one slow to deliver, are the same row of the
proposed table, and no change of delivery moves the hard decision.

## Analysis

### Subject, scope and method

Three files, none committed, identified by the digests above. The code
is Multiverse at `3360533d893ef0dad492312f08c94aadfb411ad2`, unchanged
since my first review. I read each file whole and compared the
handoff's first assignment with the specification, the working design
and the code. I ran the probe under Reproduce, both probes of the
second review and the 52 tests the first Codex review names, on an
export of the commit with Node 24.7.0.

The handoff says: "Jim accepted revision 2 as the working model on 26
December 2026, assuming minor review changes." I checked that sentence
against the coordinating conversation, which I read and do not quote.
It is accurate. The acceptance came before either review of revision 2
was posted.

### What revision 2 settles

| Point of the first review | Where revision 2 or the handoff answers it | State |
|---|---|---|
| Finding 1. No decision at the cutoff from the controller's own receipts | Exit test 1 has both halves. The controller's inbox is sealed at 17:00 | Answered as a test |
| Finding 2. Five different facts, one answer | Revision 2 separates five outcomes. Handoff item 3 separates four and withholds protected detail | Answered as a contract item |
| Finding 3. A decision keeps no record of what it read, and a correction has nowhere to attach | "decision inputs and explicit corrections". Handoff item 2 | Answered |
| Finding 4. The hard rule ends two ways | One rule is proposed for the experiment. The proposal marked it as the owner's decision. The handoff treats it as accepted with the model | Answered for the experiment. See smaller change 3 |
| Finding 5. Causes name nothing, and there is one observer | Every cause resolves to an input or an event. Two observer roles | Answered as contract items |
| Objection 1. The order of work against the goals, and "1.0" | T-012 stays the next self-hosting proof. This runs beside it. Nothing rests on "1.0" | Answered. One goals sentence is left, smaller change 6 |
| Objection 2. The layer table | Withdrawn. Three relations are named | Half. See Change 1 |
| Objection 3. The views are joined before there is a machine | Reversed. The headless proof comes first | Answered |
| Objection 4. Start from what the tenant holds | The oil comparison and the price fixing are cited as different checks | Half. See Change 3 |
| Objection 5. No fixed content or date, six sessions at once | One writer fixes the contract first | Half. See smaller change 7 |

### Change 1. The first contract carries one of the model's three relations

Revision 2 names three ways to move through one world and says what the
model must supply for each. Refinement: "Expand a declared composition
into its parts, or a task into the procedure and machinery that realise
it." Projection: "Follow its named producer, consumer, owner or
governing rule to display the same subject from another perspective."
Evolution: events and causes on a branch. Its summary says one
capability serves all panes: "The same capability should support one
pane, a dashboard, detached windows and work offloaded to another
process or machine."

The [first assignment](../codex/20261226T173149_HANDOFF_grand-unification-implementation.md#first-assignment--shared-contracts-and-tests)
carries evolution only.

- Item 1 lists what the plan owns: "the pinned trade and mark,
  operation identities, calendar, role mappings, rules, durations and
  commands". Item 2 gives each event its causal predecessors. Item 3
  has the read "Select a subject, observer, effective and knowledge
  times, branch and event position." No item names, as a link, what an
  operation is made of or who produces, consumes, owns or governs a
  result. No exit evidence reads along such a link.
- The Models session is to "Compile the G7 graph with real cause
  targets, clock mappings, New York close, Sydney display and two
  observer roles." The only links it names between items are causes.
- The other two relations are first used on screen: "Expand the
  producer through a named relationship."

The [shared example](../../../build_tenants/main/parallel/g7-v2.json)
has nothing for them to stand on today. Its scenario has ten fields:
application, stack, unit, arrivals, workers, deadline, weights,
calendar, rule and observations. The producer of the risk result is a
label, `"actor": "Risk engine"`. A visit selects its subject by a batch
number. Both cause ids of the risk result name nothing in the example
(probe, part 3). Revision 2's own words on projection: "Labels alone
cannot establish identity."

The handoff also keeps the queue apart from the risk result. "Restore
unrelated worker earlier" changes nothing, and the result's times come
from three durations. So the example does not say what machinery
realises the valuation. If it is the three durations, the systems view
of this trade is three steps and the queue is a control. If it is the
worker pool, the example needs a declared conversion that
[the time note](../../../build_tenants/main/parallel/TIME.md) says is
absent: "There is no inferred conversion from elapsed queue
milliseconds to a business day."

Rails. [REQ-UX-001](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent):
"Let the modeller keep chosen items in context while following named
relationships, operation inputs and evidence. Distinguish descriptive
relationships from bindings that supply a computation."
[The Product](../../../specification/PRODUCT.md#simulate-an-application-on-alternative-stacks):
"follow a late trade batch from the business deadline to the
computation, the workers sharing the load and the world model that
estimates their time".

Why this is more than minor. The Interaction and Visualisation sessions
prepare "split, follow, pin and independent navigation commands" and
"timeline, systems and text views" against the same example, in
parallel. Without the links in it each session invents them, and the
headless proof passes on a world with one relation.

### Change 2. Give a reader the history, not a feed of changes

Handoff item 3 defines the read as a push: "Emit an authorised snapshot
and ordered changes for each reader." The Platform session is to
"Enforce current access, preserve the history and serve permitted
snapshots and changes to an isolated local reader process." The exit
evidence is to "Inject delayed and missing updates."

The second review of revision 2 shows what that design costs. If the
last update is lost, the reader holds the same bytes as a reader that
is current: "No later sequence number exposes the missing update." It
asks for three more groups of fault tests. Its first probe reproduces
here. The reference renderer shows `ready` on a 17:08 visit when it is
handed the 17:32 answer.

[The working design](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse),
active and approved by the owner, already says where a reader's state
comes from: "The recorded domain events for each branch are
authoritative for that branch. Rebuild its state, snapshots and views
from its history under the applicable rule revisions." The queue replay
works this way today. The second review's second probe hands four
histories to four separate processes. Each restores the history it was
given and returns the right state (reproduced: `3 held`, `3 accepted`,
`5 released`, `6 eligible`).

Trace the three faults against one read. A reader sends a question:
run, branch, subject, the two times, standpoint and position. It gets
an answer that carries that question.

| Fault in a feed of changes | With a question and an answer |
|---|---|
| The last update is lost and the reader looks current | There is no update to lose. A request that fails is known to the reader that sent it. Only the simulation that owns the run says what is current, at the moment it answers |
| An update arrives twice | Asking twice gives the same answer. This is revision 2's own rule: "The same permitted question at the same position must produce the same answer." |
| A reply arrives after the pane has moved on | A pane shows an answer only if the answer's question equals the pane's question. The reference renderer lacks this one check |

A notice that something changed can still be pushed. It carries no
facts, so losing it costs a delay and never a wrong screen. A snapshot
or a change feed can exist as a cache of the read. It is never a
source.

Why this is more than minor. It turns the serving half of the Platform
session's first deliverable, and most of exit test 3, into one function
and three short checks. It also gives revision 2's heading "One reality
and many readers" its plain meaning: every reader, in whatever process,
computes from the same history.

### Change 3. Extend the replay for two roles that the tenant already has

The handoff aims at "one G7 history that two observers can inspect
independently". The Simulation session is to "Own one historical
visibility rule shared by decision and replay." The return includes
"the unchanged legacy results".

The tenant has that replay for another case, with a design, code and
tests. In the oil delivery case
([Shipment 42 and the cutoff](../../../build_tenants/main/design/PLAY.md#shipment-42-and-the-cutoff)),
an operator and a reviewer step through one clock of five stops. At the
18:00 cutoff the operator holds the 17:55 transfer and the reviewer
holds nothing (probe, part 2;
[the code](../../../build_tenants/main/code/simulation/delivery/run.ts)).
At 18:07, by the design's table, the service makes the transfer visible
to the reviewer. Three tests assert that nothing leaks: "the clock stops at 18:00
without leaking later observations or a hidden transfer", "imports
restore a paused experiment, reject inconsistent history and never
disclose future outcomes on rewind" and "changing prediction, role and
time cannot reveal a later entry or alter a shipment".

That design has decided three things the new contract is about to
decide again.

| Question | Decided in the working design | In revision 2, the handoff or the second review |
|---|---|---|
| Is a role a right of access? | "A local teaching role illustrates knowledge in the supplied fictional case. It provides no access control over the sample file itself." | "Verify current access before returning a result." Withdrawal during a request. "Protect even the existence of a restricted fact." |
| How is a hidden fact kept out of counts and timing? | "Use the same clock stops for both roles. Filter evidence before exposing text, station labels, timing, comparison or inspection." | Open. The second review notes that a count of hidden events would disclose them |
| What is a claim, and what are the answers? | "A claim names its source, the time it describes and the instant at which the current role first knew the fact." Missing evidence is named. A conflict keeps the accounts ([the section](../../../build_tenants/main/design/PLAY.md#test-a-prediction-about-knowledge)) | Defined again in handoff item 3 |

The tenant already holds four functions that decide what a role may
rely on at a time. One question gives four shapes of answer (probe,
part 2). The observation filter returns an empty list. The oil play
leaves the fact out and keeps the same stops. The oil comparison
refuses the call. The trade close answers `excluded` if the caller
passed the later fact and `unresolved` if not. Revision 2 cites a
fifth, the price fixing. A rule shared by decision and replay for G7
alone adds one more.

On access. Who may read what after a grant is withdrawn is
[R07](../../../specification/requirements/DECISIONS.md#r07-what-can-still-be-proved-after-access-changes)
in the specification: "Escalated · Data owner · before retaining or
exporting sensitive inputs". It is not decided. The first proof uses
synthetic inputs. It can check the reader's grant at the moment it
answers and leave withdrawal, retention and the protection of a fact's
existence to R07.

Why this is more than minor. It decides whether six sessions build on
one read or on several, and it keeps an experiment from answering an
escalated decision through its tests. Two domains through one read is also
the check that the goals keep G7 for: "the same tools transfer across
domains".

### The boundary challenged: models and analysis

Revision 2 asks: "Can the evidence distinguish a delivery delay from a
computation delay or a missing record? Can a result be required yet
never consumed?"

**Smallest counterexample.** Two trials of the risk result. Both start
valuation at 17:00 and both reach the controller at 17:32. One computes
for 1 minute, records 7 minutes later and takes 24 minutes to deliver.
The other computes for 25 minutes, records 7 minutes later and delivers
at once. On today's evaluator they are identical: `excluded` at 17:00
under the hard rule and `ready` at 17:32 under the wait rule (probe,
part 1). In the handoff's table both are the baseline row, "Blocked"
and "Ready at 17:32".

Three things follow.

1. For the controller the two trials are rightly the same. It holds a
   receipt and nothing else. They differ in the record, where one
   result is recorded at 17:08 and the other at 17:32. No exit test
   asks from the record, and the read has no standpoint for it: every
   read names an observer. The Systems pane and the Analysis session
   need one.
2. No change of delivery moves the hard decision. Valuation starts at
   the cutoff, so removing the whole delivery delay still gives
   `excluded`, received at 17:08. The one change of the work that turns
   it is an earlier start: 16:28 with the same three durations is
   received at 17:00 and is `ready`. The table's last row supplies "a
   separate coherent on-time calculation, recording and receipt". That
   is a different case, not a controlled change. Under the hard rule
   the first point at which two trials differ is the start of
   valuation. An analysis that blames the 24 minutes is refuted by the
   table's own second row. The second review makes a related point: the
   hard close "is a poor detector of this failure", and it keeps that
   decision as a control.
3. A result can be required and never consumed, by the experiment's own
   rule. In four of the five rows P&L is required, received at 16:51
   and in the sealed inbox. Nothing consumes it, because the packet and
   the posting are blocked. That is the rule working. It means the four
   flags revision 2 asks for (required, available, admitted, consumed)
   must come from recorded events of admission and use. They cannot be
   read off the state of the close.

**What would change my conclusion.** A run without a screen that
returns, for this pair, two different explanations from the record,
each citing the recorded calculation, recording and delivery events,
and one identical answer for the controller that names no cause. And
one controlled change of the work that changes the hard decision. With
both, this boundary holds.

### Smaller changes

Each fits in the first assignment without changing its order.

| # | What should be true | Why |
|---|---|---|
| 1 | Each name is bound once in the version 3 contract | "Projection" has three meanings in what the six sessions read. It is the camera's drawing mode in the shared example (`"projection": "isometric"`, and the [assignments](../../../build_tenants/main/parallel/lanes.json) say "switch projection"). It is the state rebuilt from a history in the design and the code (the owner "Projection", which consumes "Permitted prefix only", in [the design's boundaries](../../../build_tenants/main/design/PLAY.md#boundaries); `projection.ts`). It is now also the move to another perspective. "Observer" means a role inside the case and a person or program that reads. "Correction" means a restated result inside the case and a repair to the record |
| 2 | The table of variations has one controlled change of the work that turns the hard decision, and the pair above | The boundary, points 1 and 2 |
| 3 | The close has its own outcome names, each input has its own flags, and the rule says for each need whether its absence blocks | One state, `excluded`, has two readings today. In the time note the close goes ahead without the result ("Receipt by 17:00 excludes risk from the original close."). In the lifecycle study the cutoff is missed and no packet is issued. The experiment's rule is the second reading. With the obligation written per need, the other policy is a rule revision and no question for the owner |
| 4 | A position is a prefix of one order for each branch | Revision 2 says "exact event position in the relevant streams". With one position for each stream, a reader can name a point that holds a delivery without the recording that caused it. The design: "Independent worlds can retain their own order." One world, one order |
| 5 | A read can be asked from the record itself, by a reader allowed to | The boundary, point 1 |
| 6 | The specification says what was accepted | "Dashboard", "offload" and "pane" appear nowhere in the specification. "Observer" appears once, in a use-case table. The nearest sentence is [REQ-RUN-001](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process): "a side-by-side comparison from the first divergence". [The goals](../../../specification/GOALS.md#first-demonstration) still say: "Keep G7 for a later, independent demonstration of both workspaces and a check that the same tools transfer across domains." The experiment can run as an experiment. The accepted direction enters by a Product revision, as [category time](../codex/20261225T110023_HANDOFF_category-time.md) still waits to ("agreed direction for the next Product revision"). The handoff's own first step is "Identify any missing requirement first." |
| 7 | The first assignment has fixed content, one date and a stated number of repair rounds | Neither post gives them. A finding below the bar becomes a ticket |

### Where I differ from the second review of revision 2

It recommends: "Keep revision 2 as the working model. Strengthen exit
test 3 before dashboard integration." I agree with the first sentence
and with its evidence. Both of its probes reproduce here. I differ on
the remedy in two places.

- Its three groups of fault tests exercise a feed of changes. Change 2
  removes the feed and the faults with it.
- It extends the handoff's withdrawal of access during a request, and
  adds the disclosure of a fact through an "admitted" label, under R07.
  R07 is escalated and undecided, and the first proof has no sensitive
  input (Change 3).

Its point that a reader must not catch up by using the simulation's own
step holds under either design. A reader has no command to send.

### Reproduce

Run from `app_builder/build_tenants/main` at the commit, with the
tenant's dependencies installed. It reads only.

```sh
node --input-type=module <<'JS'
import { decide } from './code/simulation/time.ts'
import { examples } from './parallel/cases.mjs'
import { visibleAt } from './code/simulation/projection.ts'
import { compareVisibility } from './code/simulation/visibility.ts'
import * as oil from './code/simulation/delivery/run.ts'
import shared from './parallel/g7-v2.json' with { type: 'json' }

const { plan, trace } = examples()[0]
const [pnl, r3] = trace.observations
const ny = m => new Date(Date.UTC(2026, 2, 6, 0, m - 300)).toISOString().slice(11, 16)
const say = d => d.state + (d.at === null ? '' : ' ' + ny(d.at))

// 1. Trials of the risk result: valuation start, then minutes to compute, record and deliver.
for (const [label, start, compute, record, deliver] of [
  ['slow delivery     17:00 + 1 + 7 + 24', 1320, 1, 7, 24],
  ['slow computation  17:00 + 25 + 7 + 0', 1320, 25, 7, 0],
  ['delivery removed  17:00 + 1 + 7 + 0', 1320, 1, 7, 0],
  ['earlier start     16:28 + 1 + 7 + 24', 1288, 1, 7, 24],
]) {
  const recorded = start + compute + record
  const risk = { ...r3, effective: start, occurred: start + compute, recorded, visible: { controller: recorded + deliver } }
  const ask = policy => say(decide({ ...plan.rule, policy, cutoff: plan.cutoff }, [pnl, risk], 1439))
  console.log(1, label, '| recorded', ny(recorded), '| received', ny(recorded + deliver), '| hard', ask('cutoff'), '| wait', ask('wait'))
}

// 2. One question to the four functions that decide what a role may rely on at a time:
//    a fact exists and this role learns of it later. What does the role get now?
const refusal = f => { try { return JSON.stringify(f()) } catch (e) { return 'refused: ' + e.message } }
console.log(2, 'observation filter', JSON.stringify(visibleAt([{ at: '17:55', recorded: '18:07', known: { reviewer: '18:07' }, value: 'transfer' }], 'reviewer', '18:00')))
const cut = name => oil.project(oil.update(oil.update(oil.start(), { type: 'seek', at: 2 }), { type: 'role', name }))
console.log(2, 'oil play         ', ['Operator', 'Reviewer'].map(n => `${n} at ${cut(n).now} holds ${cut(n).events.length} fact(s), clock of ${cut(n).last + 1} stops`).join(' | '))
console.log(2, 'oil comparison   ', refusal(() => compareVisibility({ format: 'visibility/1', now: '18:00', rule: 'immediate', reports: [{ kind: 'event', time: '17:55', known: '18:07', source: 'Jetty log' }] })))
const hard = { ...plan.rule, policy: 'cutoff', cutoff: plan.cutoff }
console.log(2, 'trade close      ', 'given the fact:', say(decide(hard, [pnl, r3], 1351)), '| not given it:', say(decide(hard, [pnl], 1351)))

// 3. What the shared example holds for a pane to stand on.
const ids = new Set([shared.scenario.application, shared.scenario.rule.id, shared.scenario.calendar.id, ...shared.scenario.observations.map(o => o.id)])
console.log(3, 'visit', JSON.stringify(shared.visit), 'command', JSON.stringify(shared.command))
console.log(3, 'scenario fields', Object.keys(shared.scenario).join(','))
console.log(3, 'causes', r3.cause.join(','), '| that name something in the example:', r3.cause.filter(c => ids.has(c)).length, '| roles with a receipt:', Object.keys(r3.visible).join(','))
JS
```

Output on an export of the commit, Node 24.7.0:

```text
1 slow delivery     17:00 + 1 + 7 + 24 | recorded 17:08 | received 17:32 | hard excluded 17:00 | wait ready 17:32
1 slow computation  17:00 + 25 + 7 + 0 | recorded 17:32 | received 17:32 | hard excluded 17:00 | wait ready 17:32
1 delivery removed  17:00 + 1 + 7 + 0 | recorded 17:08 | received 17:08 | hard excluded 17:00 | wait ready 17:08
1 earlier start     16:28 + 1 + 7 + 24 | recorded 16:36 | received 17:00 | hard ready 17:00 | wait ready 17:00
2 observation filter []
2 oil play          Operator at 18:00 holds 1 fact(s), clock of 5 stops | Reviewer at 18:00 holds 0 fact(s), clock of 5 stops
2 oil comparison    refused: Invalid or unavailable visibility evidence.
2 trade close       given the fact: excluded 17:00 | not given it: unresolved
3 visit {"batch":4,"layer":"capacity","projection":"isometric","role":"controller","asOf":1352} command {"type":"projection","value":"top-down"}
3 scenario fields application,stack,unit,arrivals,workers,deadline,weights,calendar,rule,observations
3 causes G7.trade@2,G7.mark@3 | that name something in the example: 0 | roles with a receipt: controller
```

### Checked, and not tested

Checked.

- Revision 2: its 46 relative links resolve. Its archived revision 1 is
  byte for byte the 15,708 bytes that both first reviews cited. The 27
  links of the handoff and the 15 of the second review resolve.
- The 52 tests the first Codex review names: 52 pass.
- The handoff's statement of what the evaluator returns at 17:00 agrees
  with Finding 1 of my first review. The arithmetic of both tables of
  variations is right.
- Both probes of the second review give the output it reports.

Not tested.

- Nothing in revision 2 is built, so none of it was run. The three
  changes are judged on the text, the working design and the code they
  would replace.
- The browser observations of the Codex reviews. I did not repeat them.
- A live feed between processes, a withdrawn grant, a dashboard and an
  unaided player.
- The six prepared copies and their board.

## Recommended Action

These are the reviewer's recommendations. Each states what should be
true. The decision is Jim's.

1. **Keep revision 2 as the working model.** Nothing here overturns it.
2. **Put Changes 1 to 3 into the first assignment before the six
   sessions are briefed.**
   - The version 3 example states the case as items and typed links:
     what each operation is made of, and who produces, consumes, owns
     and governs each result, each link marked as descriptive or as a
     binding that supplies a computation. Every event names an item.
     The read can follow a link. The headless evidence reads along one
     link of each kind. The example says what realises the valuation.
   - The contract has one read: a question in, and an answer that
     carries its question and the position it was computed at. A
     reader's state is only ever answers. Exit test 3 becomes three
     checks: the same question at the same position gives the same
     bytes in another process, no command is reachable from a reader,
     and a pane refuses an answer to a different question.
   - The contract extends the two-role replay the tenant has, to
     category clocks, the receipt mapping and a recorded decision. The
     oil case runs through the same read and gives its present answers.
     A role stands for knowledge. The reader's grant is checked when
     the read answers. Withdrawal stays with R07.
3. **Fold the seven smaller changes into the same assignment.**
4. **No third revision of the proposal.** The contract and the failing
   examples that the first assignment returns are the next thing worth
   a review.
5. To hand that return back, name the commit or the digests. I review
   it and write a dated post here. I edit no other file and make no
   commit.
