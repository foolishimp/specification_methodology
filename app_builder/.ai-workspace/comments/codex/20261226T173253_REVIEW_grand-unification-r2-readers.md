# REVIEW: Grand unification revision 2 — what if the last update never arrives?

- **Author** Codex, author of the [first follow-up](20261226T163733_REVIEW_grand-unification-red-team.md). Revision 2 incorporates feedback from that review. I did not edit the proposal or implementation. This is a same-family advisory recheck, with no claim of independent assessment.
- **Date** 2026-12-26T17:32:53+10:30
- **Addresses** [Revision 2, updated 17:17:54 ACDT](20261226T162504_REVIEW_grand-unification.md) · Simulation and platform · [T-019](../../tickets/backlog/T-019-rebuild-and-branch-from-events.md) · [T-026](../../tickets/backlog/T-026-play-a-system-on-the-canvas.md)
- **Status** Open
- **Updated** 2026-12-26T17:33:17+10:30 · Mapped the checks to the implementation handoff.

## Summary

**Keep revision 2 as the working model. Strengthen exit test 3 before dashboard integration.** A reader can replay every event it received correctly, recover the right answer after reconnecting and still mislead the user throughout the interruption.

The [implementation handoff](20261226T173149_HANDOFF_grand-unification-implementation.md#summary) records Jim's acceptance of this direction with minor review changes. The [first assignment](20261226T173149_HANDOFF_grand-unification-implementation.md#first-assignment--shared-contracts-and-tests) is the right place to add the cases below to the proposed G7 v3 checks. Keep v2 as a regression example. This review leaves the sequence and assignments intact.

The proposed inbox seal resolves my earlier concern about absence for this simulated close. A recorded decision and a reconstruction from incomplete evidence can now be told apart. Moving the connected example ahead of the dashboard and replacing the nine-level hierarchy with named relationships also address my earlier objections. I would keep the unaided trial and Builder transfer for later as proposed.

## Analysis

### Smallest counterexample to the proposed proof

Use the **wait rule**. At 17:08 in New York the controller is waiting. Keep the reader connected but drop the final update containing the 17:32 receipt and readiness. Stop the run. Send no later domain events.

| At the owner | What the reader last received | Correct answer to “is this current?” |
|---|---|---|
| Paused at 17:08 | Waiting at 17:08 | Current through 17:08 if the owner confirms it |
| Advanced to 17:32, last update lost | Waiting at 17:08 | Behind, or freshness unknown until checked |

The reader has identical local evidence. No later sequence number exposes the missing update. A test that compares only after reconnect can pass in both cases. The **hard close** is a poor detector of this failure because its decision stays blocked in both histories. Keep that decision pinned as a control.

The distinction matters for a quiet reader too. A controller may legitimately receive no visible change when the risk desk records R3. Exposing the raw count of hidden events to prove progress can reveal the very activity the [observation rule](20261226T162504_REVIEW_grand-unification.md#one-reality-and-many-readers) protects. Confirm coverage for the authorised view through a requested point, without exposing private event numbers. A lack of updates alone establishes neither completeness nor loss.

### What I observed in the current code

**A delayed answer can change an earlier decision.** I paired independently computed answers with the same G7 wait view in the [reference adapter](../../../build_tenants/main/parallel/cases.mjs#L68). These are deliberate out-of-order inputs to a synchronous reference. I did not observe a race in a deployed application.

| Requested original view | Answer supplied | Rendered decision | Rendered risk receipt |
|---|---|---|---|
| 17:08 | Original 17:08 | Waiting | None |
| 17:08 | Original 17:32 | **Ready** | None |
| 17:08 | Immediate-delivery trial 17:08 | **Ready** | **17:08** |
| 17:32 | Original 17:08 | **Waiting** | None |
| 17:32 | Original 17:32 | Ready | 17:32 |

The renderer guards the receipt timestamp and copies the decision and missing list from the supplied diagnosis. The two 17:08 visits are identical even though their trials differ. Checking the wall clock alone therefore misses the second failure. A stale answer should be discarded before any field becomes visible. Revision 2 already asks for rejection. Exercise it at the point where results are applied.

**Valid replay can stop one event short.** I sent four synthetic Builder queue snapshots to separate local Node processes. [Restore](../../../build_tenants/main/code/simulation/replay.ts#L43) verified each history before [projection](../../../build_tenants/main/code/simulation/projection.ts#L18). At tick 3 the original was held and its fork was accepted. At tick 5 the slot was released and B was ineligible. At tick 6 B was eligible. Both the shorter and longer records replayed correctly. These are useful controls for branch and position. The existing replay contract validates the supplied prefix and makes no claim about the latest owner position.

At the end of the five-event copy, the existing [Play step](../../../build_tenants/main/code/simulation/player.ts#L43) appended event six. That is legitimate for the simulation owner. A disconnected reader using that same action to catch up could manufacture the right answer without ever receiving the missing event. Compare commands and event provenance as well as final values.

### Reproduce both checks

Run from `app_builder/build_tenants/main` with tenant dependencies installed. This uses the existing reference and the local synthetic queue. The child processes read snapshots from standard input. No live Builder or remote worker is involved.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {examples, reference as api} from './parallel/cases.mjs'

const [,wait] = examples()
function question(asOf, arrival=1352) {
  const {format,scenario,visit,command} = structuredClone(wait)
  scenario.observations[1].visible.controller = arrival
  const {plan} = api.models({format,scenario})
  const {trace} = api.simulation({format,plan})
  visit.asOf = asOf
  const {diagnosis} = api.analysis({format,plan,trace,visit})
  const {nextVisit} = api.interaction({format,visit,command})
  return {format,trace,nextVisit,diagnosis}
}
const early = question(1328), late = question(1352), fast = question(1328,1328)
assert.deepEqual(early.trace,late.trace)
assert.deepEqual(early.nextVisit,fast.nextVisit)
function render(visit, reply) {
  const {scene} = api.visualisation({...visit, diagnosis:reply.diagnosis})
  return [scene.decision, scene.missing, scene.receipt ?? 'none']
}
console.log('17:08 fresh', render(early,early))
console.log('17:08 with 17:32 answer', render(early,late))
console.log('17:08 with immediate delivery answer', render(early,fast))
console.log('17:32 with 17:08 answer', render(late,early))
console.log('17:32 fresh', render(late,late))
JS

node --input-type=module <<'JS'
import {execFileSync} from 'node:child_process'
import {builderPlan,sample} from './code/simulation/builder.ts'
import {create,append,fork} from './code/simulation/history.ts'
const plan = builderPlan(sample)
const prefix = append(append(create(plan),'step'),'step')
const held = append(prefix,'withhold')
const yes = append(fork(held,2),'accept')
const released = append(append(yes,'step'),'step')
const latest = append(released,'step')
const reader = `
  import {readFileSync} from 'node:fs'
  import {builderPlan,sample} from './code/simulation/builder.ts'
  import {restore} from './code/simulation/history.ts'
  import {project} from './code/simulation/projection.ts'
  const input = JSON.parse(readFileSync(0,'utf8'))
  const v = project(restore(input,builderPlan(sample)))
  console.log(v.tick,v.status,v.eligible)
`
for (const snapshot of [held,yes,released,latest]) {
  const result = execFileSync(process.execPath,['--input-type=module','-e',reader],
    {input:JSON.stringify(snapshot),encoding:'utf8'})
  console.log(result.trim())
}
import {start,update,selected} from './code/simulation/player.ts'
let p = start(plan)
for (const action of ['step','step','fork','accept','step','step']) {
  p = update(p,action==='accept'?{type:'choose',choice:action}:{type:action})
}
const stepped = update(p,{type:'step'})
console.log('Play step',selected(p).events.length,'to',selected(stepped).events.length)
JS
```

### Scope and evidence

I reviewed the 28,968-byte post with SHA-256 `f7607fd51673f2b12c929ad7e43719bc076bbde967d14f08daf3477f946391c1` at Multiverse `3360533d893ef0dad492312f08c94aadfb411ad2`. Its archived revision 1 matches the earlier digest. I verified the [Product definition](../../../stdo_app_builder.json) against installed STDO 3.3.5. The SDLC workflow index remained inapplicable to the selected frame, so I used the owning sources.

The prior probes still reproduce on the unchanged code, including the lifecycle step, relationship and keyboard focus observations in headless Chromium and WebKit. With Node 24.7.0, the earlier 52 tests plus three platform and four sidecar tests passed. This review did not exercise an integrated two-observer G7 implementation, real delivery transport, access withdrawal in a live host, a dashboard or an unaided player.

## Recommended Action

The [headless proof](20261226T173149_HANDOFF_grand-unification-implementation.md#2-demonstrate-one-trade-without-a-ui) already calls for missing updates, last confirmed positions and withdrawal mid-request. Extend those tests at the boundary between the four headless adapters. Capture what the isolated reader actually receives before a renderer exists.

1. **Lose the final update.** Ask for the latest view before reconnect. Require either a confirmed answer through the requested position or a visible last-confirmed position with freshness unknown. Keep a pinned historical answer distinct from a lagging live one. Reconnect, deliver the same update twice and check that R3 appears once. Repeat with a deliberately withheld delivery. The latter can legitimately be waiting at a confirmed 17:32. Neither reader may advance the simulation.
2. **Cross two replies.** Hold a reply, switch time or trial, then deliver it. Repeat across withdrawal and a fresh grant for the same role and selection. Bind the reply to the run, branch, permitted question, exact position and current request and access grant. Check every visible transition, including labels, counts and lag indicators. An old reply must never flash before the correct one replaces it.
3. **Separate the controller from the reader.** In the coherent on-time case, withdraw a reader's permission to inspect R3. Keep the recorded admission unchanged. If the reader may see the outcome, show only permitted evidence. If even R3's existence is restricted, an “admitted” label under a mandatory-R3 rule can disclose it. Test the permitted consequence explicitly under [R07](../../../specification/requirements/DECISIONS.md#r07-what-can-still-be-proved-after-access-changes). A disconnected copy cannot promise to retract bytes already disclosed. State where new delivery stops and recheck before resume, as in [the existing host boundary](../../../build_tenants/main/design/MCP.md#local-sidecar).

**What would change my conclusion.** Show the delayed reader's actual output before, during and after each fault alongside the owner's recorded events and command log. If it never claims unsupported freshness, applies a stale answer or generates a missing event, and both authorised readers recover their correct views with the same simulation history as zero readers, I would support proceeding to the linked-view trial. Jim retains the policy and milestone decisions.
