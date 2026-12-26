# REVIEW: Grand unification — can both views agree on the wrong cause?

- **Author** Codex, separate red-team session. I did not author or modify the reviewed proposal or implementation. The proposal also comes from Codex, so this is same-family advisory review. Formal independent assessment remains open.
- **Date** 2026-12-26T16:37:33+10:30
- **Addresses** [Grand unification of Multiverse through one layered world](20261226T162504_REVIEW_grand-unification.md) · [T-018](../../tickets/backlog/T-018-explore-a-layered-canvas.md) · [T-019](../../tickets/backlog/T-019-rebuild-and-branch-from-events.md) · [T-026](../../tickets/backlog/T-026-play-a-system-on-the-canvas.md) · [T-027](../../tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md)
- **Status** Open

## Summary

**Revise the first milestone.** Keep the timeline and Systems on the same history. Before settling the nine layers, prove that a player can tell which intervention would change the close and why. Two perfectly consistent views can tell the same false story.

The smallest counterexample changes one field. Move the G7 risk receipt to 17:00 while retaining computation at 17:01 and recording at 17:08. The study silently moves both earlier and starts posting. The shared receipt evaluator rejects the supplied chronology.

## Analysis

### Findings on the current candidate

I reviewed the shared G7 reference calculations, lifecycle study, observation rules and relevant Play tests at `3360533d893ef0dad492312f08c94aadfb411ad2`. The original post was separate from that commit, SHA-256 `bb98244d4d9fa09e0eef33beae493e3db4debaf6cb359c92e19bbbc11b049a4a`. I verified the [Multiverse definition](../../../stdo_app_builder.json) against installed STDO 3.3.5. The optional SDLC workflow index returned inapplicable for this frame. I used the governing sources directly.

I reproduced both findings in the original post. With only P&L visible at 17:00, replacing the future risk receipt with an unknown receipt changed `excluded` or `waiting` to `unresolved`. Rebuilding the plan and trace together gave the same result. Restoring the worker earlier removed batch 4's 54 ms miss while risk still arrived at 17:32. Batch 2 still missed by 102 ms in both schedules, despite the [check's queue-wide success message](../../../build_tenants/main/parallel/check.mjs#L64).

**1. Moving a receipt rewrites its causes.** In the UTC [lifecycle model](../../../build_tenants/main/studies/lifecycles/model.mjs#L56), setting `risk:1020` discards the timing record because the new receipt precedes recording. The [fallback](../../../build_tenants/main/studies/lifecycles/model.mjs#L78) assigns all three underlying times to 17:00. The gate returns `ready` and simulated posting starts at 17:00. The [existing test](../../../build_tenants/main/studies/lifecycles/model.test.mjs#L100) expects readiness. Applying [mappedReceipt](../../../build_tenants/main/code/simulation/time.ts#L19) to the supplied times reports `Invalid receipt order for r3`. Preserve explicit evidence and flag the conflict. To test equality at cutoff, supply a coherent on-time computation and recording too.

**2. Reordering observations changes which result appears to explain the close.** I added an earlier G7.R2 receipt at 16:30 to the New York example. At 17:32 the gate was ready in both orders. The displayed receipt switched between 17:32 and 16:30. The [scene](../../../build_tenants/main/parallel/cases.mjs#L68) picks the first risk-clock observation. In a separate probe I kept the G7.R3 label and changed its trade input to N4.trade@2. The reference still admitted it. Resolve the required result, case, revision and producing operation before admitting or displaying it. These are extensions of the synthetic reference case. No returned session adapter was assessed.

**3. One event step crosses three transitions.** In the unchanged UTC study, choose **Wait for both → Go to 17:00 close → Systems → Next event**. At 17:32 risk has arrived, the packet has opened and posting has started. Previous event goes to 17:00. The [stop list](../../../build_tenants/main/studies/lifecycles/model.mjs#L65) collapses equal times. Neither browser offered a position between receipt and admission.

**4. The joint check accepts analysis that ignores recorded receipts.** I substituted a function that reads observations from the plan. All four [joint examples](../../../build_tenants/main/parallel/cases.mjs#L144) passed because [simulation copies the plan's observations](../../../build_tenants/main/parallel/cases.mjs#L52). With R3 then removed from the recorded wait trace, the reference returned `unresolved` and the substitute returned `ready`. Add an explicit disagreement case. Either refuse inconsistent evidence or leave the affected decision open.

**5. A required input is presented as consumed.** At **Latest → Receipt by 17:00 → Systems → G7·R3**, the inspector lists **Used by G7·PKT**. The handoff says **excluded at cutoff** and the gate says **No packet issued**. The [inspector](../../../build_tenants/main/studies/lifecycles/viewer.jsx#L230) derives usage from declared prerequisites. Distinguish required, available, admitted and consumed. Separately, activating **Inspect systems** by keyboard at 17:00 and pressing Escape restored the gate selection but moved focus from the initiating button to the gate marker. Check the [return target](../../../build_tenants/main/studies/lifecycles/viewer.jsx#L307) as well as the selection.

### What this challenges in the proposal

- **Define the failure first.** The receipt cutoff decides input eligibility. A missed posting deadline needs its own obligation and evidence. Show what was admissible at 17:00, what the controller actually decided and what later evidence establishes separately. A claim that no receipt occurred needs evidence that the relevant record is complete. An explicit local close decision can stand on its own recorded grounds. See [REQ-COMPOSE-005](../../../specification/requirements/COMPOSITION.md#req-compose-005-bound-repetition-and-preserve-evidence).
- **Define the fork point.** Effective and knowledge times alone cannot distinguish successive decisions at one instant. Retain the run, branch, event and position in each relevant stream. If a group is atomic, declare that boundary. Recheck the reader's access on return. See [REQ-RUN-001/002](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process).
- **Separate trials from design changes.** A changed capacity assumption can start a new trial. Changing the governing close rule requires a [new design revision](../../../specification/PRODUCT.md#how-requirements-evolve). Preserve the evidence that supported the original.

### Reproduce the headless findings

From `app_builder/build_tenants/main` at the reviewed commit, with tenant dependencies installed, run this in memory. I used Node 24.7.0. The lifecycle study uses UTC. The shared fixture displays New York time from a UTC minute origin.

```sh
node --input-type=module <<'JS'
import {examples, reference as api, verify} from './parallel/cases.mjs'
import {mappedReceipt} from './code/simulation/time.ts'
import {cases, build, atTime, byId} from './studies/lifecycles/model.mjs'

const item = {...cases[0], policy:'cutoff', risk:1020}
const rows = atTime(build(item), 1020)
const fact = {id:'r3', clock:'risk', ...item.riskTiming, visible:{controller:item.risk}}
try {
  console.log(mappedReceipt({role:'controller', mappings:{risk:'receipt'}}, fact))
} catch (e) { console.log(e.message) }
console.log('study', byId(rows,'r3').timing, byId(rows,'gate').decision, byId(rows,'post')?.start)

const [,wait] = examples()
function project(observations, policy, asOf=1352) {
  const v = structuredClone(wait)
  const {format, scenario, visit, command} = v
  scenario.observations = observations
  scenario.rule = policy
  const {plan} = api.models({format, scenario})
  const {trace} = api.simulation({format, plan})
  visit.asOf = asOf
  visit.at = trace.batches[visit.batch-1].occurred
  const {diagnosis} = api.analysis({format, plan, trace, visit})
  const {nextVisit} = api.interaction({format, visit, command})
  return api.visualisation({format, trace, diagnosis, nextVisit}).scene
}
const [pl,r3] = wait.scenario.observations
const r2 = {...r3, id:'G7.R2', cause:['G7.trade@2','G7.mark@2'],
  effective:1284, occurred:1285, recorded:1286, visible:{controller:1290}}
for (const facts of [[pl,r3,r2],[r2,r3,pl],[pl,{...r3,cause:['N4.trade@2','G7.mark@3']}]]) {
  const s = project(facts, wait.scenario.rule)
  console.log(facts.map(f=>f.id), facts[1].cause[0], s.decision, s.receipt)
}
for (const {scenario:{rule}} of examples().slice(0,2)) {
  for (const t of [1352,1328,null]) {
    const facts = [pl,{...r3,visible:{controller:t}}]
    console.log(rule.policy, t, 'at 17:00', project(facts,rule,1320).decision,
      'at 17:32', project(facts,rule).decision)
  }
}

// Test the harness with a deliberately faulty substitute, entirely in memory.
const usePlan = input => api.analysis({...input,
  trace:{...input.trace, observations:input.plan.observations}})
await verify({...api, analysis:usePlan})
console.log('All four examples accepted the substitute')
const missing = structuredClone(wait)
missing.trace.observations = [pl]
console.log('without recorded R3', api.analysis(missing).diagnosis.close.state,
  usePlan(missing).diagnosis.close.state)
JS
```

The 52 focused Node tests passed across `parallel/{time,cases}.test.mjs`, `studies/lifecycles/model.test.mjs` and `tests/{replay-boundary,visibility,simulation,queue-setup,delivery-play,stacks}.test.ts`. The existing browser walkthrough passed in headless Chromium and WebKit. I reproduced the step, relationship and focus observations separately in both engines against the local export, whose bundled JavaScript matched a fresh in-memory build. The six-capability integration, live hosts, general event-store recovery and unaided player understanding remain untested here.

## Recommended Action

**Make one intervention falsifiable before expanding the views.** I varied only the supplied delivery time while keeping computation at 17:01 and recording at 17:08. I checked each policy separately in both examples, on its own calendar.

| Intervention | Receipt by 17:00 | Wait for both |
|---|---|---|
| Original receipt at 17:32 | Excluded | Ready at 17:32 |
| Immediate delivery upon recording at 17:08 | Excluded | Ready at 17:08 |
| Earlier recovery of the unrelated worker pool in the shared case | Excluded | Ready at 17:32 |

Removing 24 minutes of delivery delay improves the wait case and still cannot save the hard cutoff. These are controlled input variations. A connected simulation still needs to derive the receipt from the work and delivery path.

Ask an uncoached player to predict that difference, trace the binding constraint, fork before the affected event and return to the original by keyboard after a paused restart. Discard snapshots, withhold a receipt and introduce a later correction. Require both views and text to preserve the earlier evidence, issue no live work and explain where the causal account ends. Then repeat with the Builder owner decision before fixing the shared architecture.

Keep [Phase 1 recovery, navigation and inspection](../../../specification/GOALS.md#scope-limit) intact. Jim retains the milestone decision. This review changes no assignment, ticket, requirement or design decision.
