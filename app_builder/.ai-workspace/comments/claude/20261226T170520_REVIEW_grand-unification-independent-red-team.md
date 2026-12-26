# REVIEW: Grand unification — independent red team, revise the first milestone

**Author**: Claude, independent QA for this Product (review only). I wrote [B-007](../../tickets/backlog/B-007-independent-qa-review-7.md) and [B-008](../../tickets/backlog/B-008-independent-qa-review-8.md). I wrote none of the code, the proposal or the second review, and I am a different model family from their author.
**Date**: 2026-12-26T17:05:20+10:30
**Addresses**: [Grand unification of Multiverse through one layered world](../codex/20261226T162504_REVIEW_grand-unification.md); [the second review of it](../codex/20261226T163733_REVIEW_grand-unification-red-team.md); [T-018](../../tickets/backlog/T-018-explore-a-layered-canvas.md), [T-019](../../tickets/backlog/T-019-rebuild-and-branch-from-events.md), [T-026](../../tickets/backlog/T-026-play-a-system-on-the-canvas.md), [T-027](../../tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md)
**Status**: Open

## Summary

The post asks whether the next milestone should make the trade timeline
and the systems canvas two views of one working machine. **Not as the
post sequences it. Revise before adopting.**

Keep three things: the direction, the test (one trade, one late risk
result, one close decision) and a question that carries two times and an
observer. Three things stand in the way.

1. **The function both views share cannot decide a close from what the
   controller holds.** Given only the controller's own receipts it
   answers `unresolved` at 17:00 under both rules. Under the rule
   "receipt by 17:00" it decides at 17:32, when the result it excludes
   arrives, and never if that result never arrives. The check proposed
   in step 2 passes this behaviour.
2. **There is no machine yet.** The study's two views already share one
   set of objects. In both artefacts the times of the results are typed
   in. Step 3 joins the views before step 4 computes anything for them
   to show.
3. **Adopting the milestone changes the order of work, and the post
   cites neither the goals nor the roadmap.** It also adds a nine-row
   layer table whose order stands for no relation, and a fifth step
   that doubles the scope.

This post describes current reality at commit `3360533d8` and comments
on a proposed direction. It is commentary. It changes no ticket,
requirement, design decision or assignment. It is in the working tree,
uncommitted.

## Analysis

### Subject, scope and method

- **Subject.** The post, SHA-256
  `bb98244d4d9fa09e0eef33beae493e3db4debaf6cb359c92e19bbbc11b049a4a`,
  unchanged. Multiverse at `3360533d893ef0dad492312f08c94aadfb411ad2`.
  For tracked files the `app_builder` working tree equals that commit.
- **Scope.** The direction and sequence of the proposal, the two
  artefacts it rests on and the pages that govern them. The **shared
  experiment** is the example the six sessions share: a
  [fixture](../../../build_tenants/main/parallel/g7-v2.json), its
  [reference calculations](../../../build_tenants/main/parallel/cases.mjs)
  and [TIME.md](../../../build_tenants/main/parallel/TIME.md). The
  **lifecycle study** is the standalone
  [timeline and Systems views](../../../build_tenants/main/studies/lifecycles/README.md).
- **Method.** An export of the commit in a scratch folder, the tenant's
  installed dependencies linked read-only, Node 24.7.0. No browser.
- **Reproduced.** The post's probe: every printed value matches. All 22
  relative links in the post resolve. The second review's headless
  probe: its findings 1, 2 and 4 and its remark on batch 2 reproduce.
  Its findings 3 and 5 are browser observations that I did not repeat.
  Three test files pass, 12 of 12: `parallel/time.test.mjs`,
  `parallel/cases.test.mjs` and `studies/lifecycles/model.test.mjs`.
- **The owner's proposal.** I read the coordinating conversation in
  which it arose and do not quote it. The post's second paragraph
  states it faithfully.

### What holds

- Both findings of the post are real.
- The Product already asks for this behaviour, so no Product page
  changes. [PRODUCT.md](../../../specification/PRODUCT.md#simulate-an-application-on-alternative-stacks):
  "follow a late trade batch from the business deadline to the
  computation, the workers sharing the load and the world model that
  estimates their time".
- Proving the history without a user interface first is the right
  order, and the post marks its own probes as self-checks.

### Findings about today's code

Times are New York unless marked. The **hard rule** is "Receipt by
17:00": admit only results the controller has received by the cutoff.
The **wait rule** is "Wait for both". The **evaluator** is `decide` in
[time.ts](../../../build_tenants/main/code/simulation/time.ts), which
both artefacts call.

**Finding 1 · The evaluator cannot decide a close from what the
controller holds, and step 2's check does not ask it to.**

The post's table shows `unresolved` at 17:00 from the controller's
receipts. Follow that through the evening. "Whole day" gives the
evaluator every observation. "Own receipts" gives it only what the
controller has received by the minute asked about.

| Asked at | Hard rule, whole day | Hard rule, own receipts | Wait rule, whole day | Wait rule, own receipts |
|---|---|---|---|---|
| 16:51 | `pending` | `unresolved` | `pending` | `unresolved` |
| 17:00 | `excluded` | `unresolved` | `waiting` | `unresolved` |
| 17:31 | `excluded` | `unresolved` | `waiting` | `unresolved` |
| 17:32 | `excluded` | `excluded` | `ready` | `ready` |

- **Expected.** The direction agreed on 25 December, in the
  [handoff](../codex/20261225T110023_HANDOFF_category-time.md): "Under a
  rule that admits only results received by 17:00, the original close
  lacks that result", and "When the mapping is missing, leave
  eligibility unresolved." My reading: the controller knows at 17:00
  what it has received by 17:00, so the hard decision is settled at
  17:00.
- **Observed.** Under the hard rule, from the controller's receipts,
  the evaluator settles the 17:00 close at 17:32, when the result it
  excludes arrives. With a result that never arrives it still answers
  `unresolved` at 18:59. Under the wait rule the state `waiting` cannot
  occur: it needs a receipt time later than the minute asked about.
- **Cause.** `decide` compares a receipt time with the cutoff. Until a
  receipt exists there is nothing to compare, so "not received by
  17:00" has no value of its own. TIME.md widened the agreed wording to
  "A missing receipt or unmatched mapping leaves eligibility
  unresolved". Beside it stand "Receipt by 17:00 excludes risk from the
  original close" and "A role at a time sees only facts visible by
  then." At 17:00 the three cannot all hold. With the whole day the
  evaluator keeps the first two and breaks the third, which is the
  post's Finding 1. With the controller's receipts it keeps the first
  and third and breaks the second.
- **Consequence.** Step 2 says "changing an invisible future must leave
  the earlier answer unchanged". An evaluator that answers `unresolved`
  until the last required receipt arrives meets that check and cannot
  close a book at its cutoff. The check needs its other half: at the
  cutoff a hard rule gives a definite decision from the observer's own
  receipts. Which of the three sentences gives way is a decision about
  meaning, and it is the owner's.

**Finding 2 · Five different facts about a result give one answer.**
Hard rule.

| Fact about the risk result | Asked at | Answer |
|---|---|---|
| It never arrives | 18:59 | `unresolved`, risk missing, P&L counted |
| No record of it exists | 18:59 | the same |
| Its clock has no mapping in the rule | 18:59 | the same |
| It has not arrived yet | 17:31 | the same |
| The asking role has no access | 18:59 | `unresolved`, both results missing |

- **Expected.** The post: "A declared forecast, a broken mapping, an
  incomplete feed and a confirmed close are different facts", and
  step 1 wants an example of each.
  [PRODUCT.md](../../../specification/PRODUCT.md#play-from-reality):
  "Mark later evidence, gaps and conflicts."
- **Observed.** One state. The lifecycle study shows it as "Close
  held", the label it also gives a close that is waiting under the wait
  rule.
- **Cause.** A rule names a required result by identifier only. Which
  clock the result reads is known from the observation, so a missing
  mapping cannot be told from a missing receipt until the result
  arrives.
- **Consequence.** The test asks the player to "trace any delay to its
  actual cause". The answer cannot carry the cause. Step 1 needs an
  answer with one value for each of these facts before a view is built
  on it.

**Finding 3 · A decision keeps no record of what it was decided from,
and a correction has nowhere to attach.**

- **Observed.** The record of the close holds its state, its time, the
  missing and the counted results, the role, the rule and the calendar.
  Two records for 17:00, one made from the whole day and one from the
  controller's receipts, differ in state and time only. The receipts
  listed beside each are the same, P&L alone. Neither says which
  observations it read or as of when. A corrected risk result under the
  same identifier is refused: "Ambiguous observation identity". Under a
  new identifier nothing reads it, because the rule names `G7.R3`
  exactly, and no field relates it to the result it corrects.
- **Expected.** [REQ-COMPOSE-005](../../../specification/requirements/COMPOSITION.md#req-compose-005-bound-repetition-and-preserve-evidence):
  "A later correction may produce a comparison run. It cannot change the
  evidence available at the original decision."
  [DESIGN.md](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse):
  "Append a correction to fix a mistake."
- **Consequence.** "Return to the original decision" has nothing to
  return to but a recomputation, and Finding 1 shows the recomputation
  moving. The shared experiment records no events. Its trace is computed
  from the plan on every call and its observations are copied from the
  fixture. The queue replay the post cites cannot carry this case as it
  stands. Its [contract](../../../build_tenants/main/code/simulation/contract.ts)
  allows a tick clock, 64 events in a run and one cause for an event,
  the number of an earlier event. A batch in the shared experiment has
  up to three causes and each result has four times. DESIGN.md says
  "The broader event store and its independent review remain open."

**Finding 4 · The hard rule ends two ways in the two artefacts the
milestone would join.**

- The handoff and TIME.md describe a close that goes ahead without
  risk: "the original close lacks that result"; "Receipt by 17:00
  excludes risk from the original close."
- In the lifecycle study the same rule with the same late result shows
  "Cutoff missed". The gate never opens and the ledger gets no P&L entry
  for the rest of the day, though P&L arrived at 16:49 UTC. Its
  [test](../../../build_tenants/main/studies/lifecycles/model.test.mjs)
  asserts it: "a hard close never becomes eligible because of a late
  receipt".
- **Consequence.** The test asks why "the close missed its deadline".
  Under the hard rule one artefact answers that it did not and left
  risk out. The other answers that it never happened. Under the wait
  rule the close opens 32 minutes late. The test needs the rule named
  and one meaning for a hard close. The second review makes a related
  point about the posting deadline.

**Finding 5 · The results' causes name nothing, and the fixture has one
observer.**

- Both results give their causes as `G7.trade@2` and `G7.mark@3`. No
  input, batch, observation or rule in the fixture or the reference
  calculations has either identifier. TIME.md says "Inspect an outcome
  by following its cause IDs to a rule and an input." For these two
  results the path ends at its first step. This extends the post's
  Finding 2.
- Every observation carries a receipt time for one role, the
  controller, and all four joint examples ask as the controller. No
  example can tell a reader that respects the observer from one that
  ignores it. The observer is a coordinate of every state query in the
  proposal, and the fixture gives it one value.

### Objections to the proposal

**Objection 1 · Adopting it changes the order of work, and the post
cites neither the goals nor the roadmap.** These would change.

- [GOALS.md](../../../specification/GOALS.md): "The next local proof is
  T-012."
- GOALS.md: "Keep G7 for a later, independent demonstration of both
  workspaces and a check that the same tools transfer across domains."
- GOALS.md, [scope limit](../../../specification/GOALS.md#scope-limit),
  lists general simulation among the things that "remain open for
  separate evaluation".
- [ROADMAP.md](../../../specification/ROADMAP.md) puts the replay of a
  decision at step 5, on the oil case, and G7 at step 6 as the check of
  transfer.
- "1.0" is defined in none of GOALS.md, ROADMAP.md and PRODUCT.md.
  Tickets T-024 and T-026 use the term.

The G7 work of 25 and 26 December is already ahead of these sentences.
This is a change of goals and it is the owner's to make. If he makes
it, the two pages change in the same step. Otherwise the next session
reads that T-012 is next.

**Objection 2 · The layer table orders nine things by no stated
relation.** The post says the layers "group responsibilities" and that
dependencies come from links between models. Then the numbers 00 to 08
mean nothing, and a numbered stack will be read as an order.
[REQ-COMPOSE-002](../../../specification/requirements/COMPOSITION.md#req-compose-002-apply-a-hierarchy)
begins "Name a hierarchy, its purpose and the relationships it
represents."

- The rows are of three kinds. Rows 00 and 01 are the language that
  models are written in. Rows 02 to 06 are the world being modelled.
  Rows 07 and 08 are Multiverse's own functions, which act on every
  other row.
- One object of the test case sits in three rows. The close rule the
  evaluator receives has a hard or wait policy (row 05, hard
  constraints), a cutoff from the calendar (row 03, close rules) and a
  role with clock mappings (row 02).
- What a player moves along is the other list in the post: book, trade,
  work order, operation, input or rule. The table does not say which
  rows a step along that path crosses. The post gives neither the
  relation a zoom follows nor the relation a change of perspective
  follows as links in the model data. As I read the owner's proposal,
  those two relations are the layered world it needs.
- It would be a fourth list of parts, beside the 8 modules of
  ROADMAP.md, the 9 streams of
  [WORKSTREAMS.md](../../../specification/WORKSTREAMS.md) and the 24
  capabilities in 6 lanes of
  [lanes.json](../../../build_tenants/main/parallel/lanes.json). The
  word "layer" already has two other meanings here: a level that a step
  is refined through (PRODUCT.md, "the layers of the composition") and
  an overlay on a scene (capability 18, "Layers and overlays").

**Objection 3 · The sequence joins the views before there is a
machine.** The study's README says "Switching views preserves the
selected object, clock and cycle." The two views already share one set
of objects. What neither artefact has is a machine that produces the
times. In the study the time of every input to the close is typed into
the [case](../../../build_tenants/main/studies/lifecycles/model.mjs). In
the shared experiment the queue is computed and the four times of each
result are typed into the fixture. Step 3 joins the views and step 4
then connects the case. In that order the joined views agree about
typed numbers, and the test cannot fail for the right reason. The
second review reaches the same order from the player's side.

**Objection 4 · Step 1 should start from what the tenant already
holds.** The post's list of what exists omits the oil delivery's
evaluator, `compareVisibility` in
[visibility.ts](../../../build_tenants/main/code/simulation/visibility.ts).
It answers the same underlying question for another case: what may this
observer rely on at this time.

| | Oil delivery, `compareVisibility` | Trade close, `decide` |
|---|---|---|
| Evidence dated after the time asked about | Refused | Accepted and used |
| A missing input | `missing`, naming what is needed | `unresolved` |
| Two accounts of one thing | `conflict`, with the reason and both accounts | Refused: "Ambiguous observation identity" |
| Time | Text, hours and minutes of one local day | Whole minutes from a UTC origin |

A third place answers "known by the cutoff", for the G7 fixing in
[trade.ts](../../../build_tenants/main/code/trade.ts): "No price known
by 16:00. The 16:05 correction is too late." One history needs one
owner for this question and one way to write a cause. Step 1 is where
to choose them, before six sessions build on the three that exist.

**Objection 5 · The milestone has no fixed content and no date, and
step 5 doubles it.**

- Step 5 adds a second domain, an upgrade of one capability and an
  uncoached person in both domains.
- An uncoached person is already owed. ROADMAP.md: "Understanding and
  Discovery await three unaided trials within Phase 1." B-007,
  finding 6, reported no record of one, and I have not rechecked it.
  Both posts of today end with another.
- "Each capability owns its state" stands beside "one working machine".
  With six capabilities each holding state, the proposal should say
  which state is the source and which is rebuilt. DESIGN.md has the
  rule: "The recorded domain events for each branch are authoritative
  for that branch."
- The joint check is how six sessions learn that they agree. The second
  review's finding 4, reproduced here, shows it accepting an analysis
  that ignores the recorded history.

### Where I differ from the second review

I agree with its recommendation and its order. Two differences.

- It says "A claim that no receipt occurred needs evidence that the
  relevant record is complete." That holds for a reconstruction from
  real records. In a simulated run, and from the controller's own
  standpoint, what the controller has received by 17:00 is complete by
  definition, so the hard decision needs no further evidence
  (Finding 1). The calculus should say which of the two cases it is in.
- Its recommended action adds an uncoached player, a fork, a paused
  restart, discarded snapshots, a withheld receipt, a correction and
  the Builder case before the architecture is fixed. That is a larger
  milestone than the one under review. I recommend a smaller one.

### Reproduce

From `app_builder/build_tenants/main` at the commit, with the tenant's
dependencies installed. Node 24.7.0. Read-only. Minutes count from
midnight UTC. 1311, 1320, 1351, 1352 and 1439 are 16:51, 17:00, 17:31,
17:32 and 18:59 in New York. In the study 1020, 1052 and 1110 are 17:00,
17:32 and 18:30 UTC. Output lines 1 to 5 back Findings 1, 2, 3, 3 and 4.
Line 6 backs Objection 4 and line 7 backs Finding 5.

```sh
node --input-type=module <<'JS'
import { examples, reference as api } from './parallel/cases.mjs'
import { decide } from './code/simulation/time.ts'
import { compareVisibility } from './code/simulation/visibility.ts'
import { cases, build, atTime, byId } from './studies/lifecycles/model.mjs'

const base = examples()[0], { plan, trace } = base, all = trace.observations
const rule = policy => ({ ...plan.rule, policy, cutoff: plan.cutoff })
const inbox = t => all.filter(f => f.visible.controller != null && f.visible.controller <= t)
const say = d => d.state + ' missing=' + d.missing + ' causes=' + d.causes

// 1. The controller's own receipts only, minute by minute. 1320 is 17:00 in New York.
for (const policy of ['cutoff', 'wait'])
  console.log(1, policy, [1311, 1320, 1351, 1352].map(t => t + ' ' + decide(rule(policy), inbox(t), t).state).join(' | '))

// 2. Five different facts about the risk result, hard rule, asked at 18:59.
const lost = all.map(f => f.id === 'G7.R3' ? { ...f, visible: { controller: null } } : f)
console.log(2, 'never arrives      ', say(decide(rule('cutoff'), lost, 1439)))
console.log(2, 'no record of it    ', say(decide(rule('cutoff'), all.slice(0, 1), 1439)))
console.log(2, 'clock not mapped   ', say(decide({ ...rule('cutoff'), mappings: { pnl: 'receipt' } }, all, 1439)))
console.log(2, 'not yet, at 17:31  ', say(decide(rule('cutoff'), inbox(1351), 1351)))
console.log(2, 'role has no access ', say(decide({ ...rule('cutoff'), role: 'risk-desk' }, all, 1439)))

// 3. The record of the close at 17:00, made from two states of knowledge.
for (const observations of [all, inbox(1320)])
  console.log(3, JSON.stringify(api.analysis({ format: base.format, plan,
    trace: { ...trace, observations }, visit: { ...base.visit, asOf: 1320 } }).diagnosis.close))

// 4. A correction to the risk result, received at 18:20.
const fix = { ...all[1], visible: { controller: 1400 } }
try { decide(rule('wait'), [...all, fix], 1439) } catch (e) { console.log(4, 'same id:', e.message) }
console.log(4, 'new id:', say(decide(rule('wait'), [...all, { ...fix, id: 'G7.R3@2' }], 1439)))

// 5. The timeline study under the hard rule. 1020 is 17:00 UTC.
for (const risk of [1052, null]) {
  const run = build({ ...cases[0], policy: 'cutoff', risk })
  console.log(5, 'risk', risk, [1020, 1052, 1110].map(t => {
    const rows = atTime(run, t)
    return byId(rows, 'gate').label + ', ledger ' + (byId(rows, 'post')?.start ?? 'none')
  }).join(' | '))
}

// 6. The oil evaluator, asked about 18:00, without and with an entry made at 18:07.
const transfer = { kind: 'event', time: '17:55', known: '17:55', source: 'jetty log' }
const entry = { kind: 'record', time: '18:07', known: '18:07', source: 'entry receipt' }
for (const reports of [[transfer], [transfer, entry]])
  try {
    console.log(6, JSON.stringify(compareVisibility({ format: 'visibility/1', now: '18:00', rule: 'recording', reports })))
  } catch (e) { console.log(6, 'refused:', e.message) }

// 7. Cause identifiers that name nothing in the plan or the trace, and the roles in the fixture.
const ids = new Set([...trace.inputs, ...trace.batches, ...all].map(x => x.id))
console.log(7, [...new Set(all.flatMap(f => f.cause))].filter(c => !ids.has(c)),
  [...new Set(all.flatMap(f => Object.keys(f.visible)))])
JS
```

### Not tested

- No browser, host or person. The second review's findings 3 and 5.
- The recheck that T-026 asks for of B-007 findings 1 to 5 and 7 and
  B-008 finding 4.
- The six adapters under `code/simulation/continuous/` and the tenant's
  other tests.
- The studies of T-018 and T-019 and the stack comparison of T-027.
- Whether a controller's desk treats a hard cutoff as Finding 1 reads
  it. That is a question of the domain.

## Recommended Action

These are the reviewer's recommendations. Each states what should be
true. The decision is Jim's.

1. **Adopt the direction and the test. Revise the milestone to its
   headless part**, true in this order before the views are joined.
   - On paper, for the one case: an answer for the close with one value
     for each fact of Finding 2; the events of the case, each with its
     causes; the relation between a result and its correction; one
     owner for "what may this observer rely on at this time".
   - The receipt time of the risk result is computed from modelled
     work, so that a changed assumption can move it. This is the post's
     step 4.
   - The decision made at 17:00 can be read back later exactly as made,
     with the receipts it read, whatever arrives afterwards.
   - Both checks pass without a user interface: an unseen future
     changes no earlier answer, and a hard close is decided at its
     cutoff from the observer's own receipts.
2. **Three rulings from the owner before work starts**: what a hard
   close does when a required result is late, and when it is decided
   (Findings 1 and 4); whether this milestone replaces T-012 as the
   next proof or runs beside it (Objection 1); what "1.0" contains.
3. **Leave out of this milestone** the layer table, step 5 and any work
   in six sessions before the paper step is agreed. Each can be a
   ticket.
4. **Fix the content, one date and the number of repair rounds** when
   the milestone is adopted.
5. To hand a revision back, name the commit. I review it and write a
   dated post here. I edit no other file and make no commit.
