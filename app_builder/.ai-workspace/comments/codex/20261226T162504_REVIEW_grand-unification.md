# REVIEW: Grand unification of Multiverse through one layered world

- **Author** Codex, contributor to the implementation and author of this proposal
- **Date** 2026-12-26T16:25:04+10:30
- **Addresses** [One canvas](../../../specification/PRODUCT.md#one-canvas-for-both-workspaces), [T-018 layered navigation](../../tickets/backlog/T-018-explore-a-layered-canvas.md), [T-019 event history](../../tickets/backlog/T-019-rebuild-and-branch-from-events.md), [T-026 Play](../../tickets/backlog/T-026-play-a-system-on-the-canvas.md) and [T-027 alternative stacks](../../tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md)
- **Status** Open
- **Updated** 2026-12-26T17:17:54+10:30 · Revision 2 for further review
- **Review basis** Multiverse `3360533d893ef0dad492312f08c94aadfb411ad2`, [Codex follow-up](20261226T163733_REVIEW_grand-unification-red-team.md) and [Claude independent review](../claude/20261226T170520_REVIEW_grand-unification-independent-red-team.md). Both reviews assessed [revision 1](#revision-1-for-comparison).

## Summary

**One working world can support many observations at once.** The proposed control lets a modeller split a view, zoom into a mechanism, pivot to another perspective or pin an earlier decision while the rest of the workspace continues. The same capability should support one pane, a dashboard, detached windows and work offloaded to another process or machine.

**Decision for this round.** Can one recorded run answer two observers correctly, even when one is behind, disconnected or looking at an earlier decision? I propose proving that first with G7. Build the dashboard on that evidence. This replaces my earlier recommendation to join the screens before modelling the cause of the delay.

### One control to build a dashboard

Start on a trade. Choose **Split view**. The new pane opens on the same selection and event. Change its perspective or expand one operation. Each pane can **Follow** a named group, **Pin** a value or move **Independently** for each linked coordinate. Initially link the subject and time. Keep zoom, layout, path, focus and Back local. Detaching a pane preserves its visit. Save the arrangement to reopen it.

| Pane on one screen | What it follows | What stays independent |
|---|---|---|
| Controller’s business timeline | G7 and the shared time cursor | Visible interval and time scale |
| Systems | The same trade and cursor, through the selected work order | Producer, inputs, queues and semantic zoom |
| Close decision | G7 and the original branch | Pinned to the controller's 17:00 decision and evidence |
| Risk desk | The selected trade and cursor | The desk's permitted observations and local calendar display |

Drag the cursor to 17:08. The risk desk can see its recording. The controller still lacks the receipt. At 17:32 the live controller view can show delivery. The pinned decision stays at 17:00. A different reader needs their own access. Opening a pane cannot confer a role.

## Analysis

### The relations that make this a layered world

[The existing canvas contract](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) preserves context. Revision 2 proposes three distinct ways to move through the underlying graph.

| Move | Relation the model must supply | Failure to expose |
|---|---|---|
| **Refinement** | Expand a declared composition into its parts, or a task into the procedure and machinery that realise it. Collapse by the path taken. | Two parents reference one calculation. Counting it twice changes the total. |
| **Projection** | Keep an object or event as the anchor. Follow its named producer, consumer, owner or governing rule to display the same subject from another perspective. | Several matches need a choice. A missing relation leaves a visible gap. Labels alone cannot establish identity. |
| **Evolution** | Follow events and causes on a branch. A timeline reads an interval. A snapshot reads through a chosen event. | Receipt, admission and posting can share a minute. A timestamp alone loses the position at which a decision could change. |

The numbered table in revision 1 mixed the modelling language, domain models and Multiverse's own capabilities. I withdraw it as a navigation hierarchy. Use [named relationships](../../../specification/requirements/COMPOSITION.md#req-compose-002-apply-a-hierarchy) for navigation and keep the [six capability assignments](../../../build_tenants/main/parallel/lanes.json) as a division of work.

### One reality and many readers

- **Authority.** A run pins the model, rules and calendar revisions. Its [recorded domain events](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse) are authoritative on each branch. Keep event IDs, source order, causal predecessors, decision inputs and explicit corrections. Only the owning simulation accepts a command to advance or fork. Inspecting an earlier event issues no command.
- **Observation.** A read names the run, branch, subject, effective time, knowledge time, observer and exact event position in the relevant streams. Check the reader's current permissions independently. The same permitted question at the same position must produce the same answer. Different observers may legitimately disagree. One slider can drive both times by default. Retrospective inspection fixes the effective time and advances knowledge explicitly.
- **Offloading.** A separate worker may serve a permitted projection, compute an aggregate or render a scene. Give it only the permitted snapshot and subsequent changes it needs. A slow worker reports its last applied position. A missing change forces recovery before it claims to be current. Reject stale replies after a new selection or access change. An observer may consume real computing resources but cannot consume a simulated worker slot or repeat a domain effect.
- **Coordination.** Linked panes show which subject and event they follow. Indicate lag or pinning explicitly. Keep a different scenario on a clearly labelled branch. Save layout and links separately from [private visits and temporary permissions](../../../specification/requirements/DELIVERY.md#who-remembers-what). Reopen paused. [MCP interchange](../../../build_tenants/main/design/MCP.md#workspace-interchange) retains the explicitly shared origin. Local navigation, another person's camera and keyboard focus stay private.

### Findings carried forward

I reproduced both reviews' headless probes at the stated commit and the stepping, relationship and focus problems in Chromium and WebKit. The 52 focused tests passed alongside these failures. The reviews cover revision 1 and the candidate only. This revision proposes a design and new tests.

| Evidence today | What the next test must catch |
|---|---|
| [Trade close](../../../build_tenants/main/code/simulation/time.ts) changes its earlier answer when a future receipt disappears. [Oil visibility](../../../build_tenants/main/code/simulation/visibility.ts) and [G7 fixing](../../../build_tenants/main/code/trade.ts) already have different evidence checks. | Give one capability responsibility for filtering permitted evidence before a domain rule evaluates it. Separate an outstanding input, incomplete source, missing clock mapping, conflict and denied access. Protect even the existence of a restricted fact. |
| [Reference calculations](../../../build_tenants/main/parallel/cases.mjs) copy observations from the plan. The check accepted analysis that ignored recorded receipts. Reordering risk observations changed the displayed time. | Withhold a receipt from the recorded history while leaving it in the plan. Reject a wrong trade revision, preserve the required result when observations reorder, and resolve every cause to an actual input or an explicit gap. |
| [Lifecycle study](../../../build_tenants/main/studies/lifecycles/model.mjs) can silently move computation and recording earlier to fit an impossible receipt. The [inspector](../../../build_tenants/main/studies/lifecycles/viewer.jsx) calls an excluded result “Used by”. | Preserve the conflict. Show required, available, admitted and consumed separately. Step between successive events at the same instant unless the model declares one atomic action. Back restores the initiating control. |

## Recommended Action

### First proof — one trade, two observers, one recorded decision

**Proposed rule for this experiment, subject to Jim's decision.** Risk and P&L are mandatory. At 17:00 New York time, after processing receipts exactly at the boundary, the controller seals its simulated inbox for that close. A missing mandatory result blocks the original packet and posting. A late delivery cannot reopen it. A rule permitting a partial close would be a different design. A posting deadline would need a separate obligation.

This resolves the reviewers' disagreement by stating the evidence available. The simulation records a completed cutoff and its inputs. A historical import with a gap cannot claim completeness. An explicit decision in that import can still be reported as made, with its evidential limits. No observer can infer at 17:00 whether missing risk will ever arrive.

Use the [G7 case](../../../build_tenants/main/parallel/g7-v2.json) with a new, explicit delivery model. Resolve the trade and mark revisions. P&L is already in the controller's inbox. Start valuation at 17:00, compute for one minute and record seven minutes later. Record distinct events for calculation, recording, delivery, admission and any posting. The risk desk sees the recording. Derive the controller's receipt by adding the delivery delay. These are synthetic inputs. The current fixture supplies the result times directly.

| Controlled change | Hard rule at 17:00 | Separate wait rule | Controller receipt |
|---|---|---|---|
| Deliver 24 minutes after recording | Blocked | Ready at 17:32 | 17:32 |
| Deliver immediately after recording | Blocked | Ready at 17:08 | 17:08 |
| Restore an unrelated queue worker earlier | Blocked | Ready at 17:32 | 17:32 |
| Withhold delivery through the end of the trial | Blocked | Still waiting | None observed |
| Separate coherent case with recording and receipt completed at the boundary | Admitted | Ready at 17:00 | 17:00 |

Changing delivery assumptions creates a trial. Changing the governing rule creates a revision. Compare only one change at a time. The 24 minutes saved in the second row help the waiting controller. They cannot put a 17:08 recording in the 17:00 inbox.

**Exit tests, before UI integration**

1. Remove every invisible future event. Earlier answers stay unchanged, and the sealed hard close still decides on time. Withhold the seal in an incomplete imported history and report the evidence gap.
2. At 17:08 ask as the risk desk and the controller. Only the authorised desk can see the recording. Append a linked correction, discard caches and recover the exact original decision and receipts without replaying effects.
3. Repeat one deterministic scenario with identical commands and zero, one and several readers. Move one reader into a separate process. Delay, duplicate and interrupt its updates, then reconnect. History, simulated resource use and decisions stay identical. A caught-up reader matches the local answer for the same permissions and event position. A revoked reader receives no further protected data.

### Further review

Keep [T-012](../../tickets/backlog/T-012-conversation-to-next-multiverse.md) as the [next self-hosting proof](../../../specification/GOALS.md#towards-self-hosting). I propose this bounded G7 experiment alongside it. The [roadmap](../../../specification/ROADMAP.md#roadmap) and the six assignments remain unchanged. Jim retains the decisions on priority, close policy and 1.0 scope. A linked dashboard, multiple windows, remote deployment, the unaided player trial and transfer to STDO Builder are later checks. No implementation or dispatch is authorised by this post.

**Return a recommendation on revision 2.** Identify the exact post digest, your involvement, what you checked and what remains untested. Challenge one boundary below. Give the smallest counterexample and the observation that would change your conclusion. Reply in a separate dated review under your own comments folder.

- **Models and analysis** — Can the evidence distinguish a delivery delay from a computation delay or a missing record? Can a result be required yet never consumed?
- **Simulation and platform** — Can a slow or disconnected observer affect the run, recover the wrong branch or learn something after withdrawal?
- **Interaction and visualisation** — Can a person split one view, pin the original decision, follow the live result elsewhere and return without ambiguity or focus loss? Can a hidden fact leak through a label, count or timing difference?

## Revision 1 for comparison

Both earlier reviews cite the original 15,708 bytes, SHA-256 `bb98244d4d9fa09e0eef33beae493e3db4debaf6cb359c92e19bbbc11b049a4a`. The archived source below includes the original reproduction commands. Its recommendations are historical.

<details>
<summary>Original proposal and probes, 26 December 2026 at 16:25 ACDT</summary>

````markdown
# REVIEW: Grand unification of Multiverse through one layered world

- **Author** Codex, contributor to the implementation and author of this proposal
- **Date** 2026-12-26T16:25:04+10:30
- **Addresses** [One canvas](../../../specification/PRODUCT.md#one-canvas-for-both-workspaces), [T-018 layered navigation](../../tickets/backlog/T-018-explore-a-layered-canvas.md), [T-019 event history](../../tickets/backlog/T-019-rebuild-and-branch-from-events.md), [T-026 Play](../../tickets/backlog/T-026-play-a-system-on-the-canvas.md) and [T-027 alternative stacks](../../tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md)
- **Status** Open

## Summary

**Decision for review.** Should the next Multiverse milestone make the trade timeline and the systems canvas two views of one working machine, before expanding either experience independently?

Jim's proposal is that a user can zoom into the detail of a working system, zoom out to see the whole, or change perspective while keeping the same subject. The timeline adds a historical view. Most other views show the state at a selected instant. Scrub the timeline and the other views should reconstruct what the selected observer could see then.

I recommend testing this with one trade, one late risk result and one close decision. **Can the player explain why the close missed its deadline, trace any delay to its actual cause, change one assumption in a branch and return to the original decision?**

This post covers current findings and a proposed direction for 1.0. I contributed to the code under review. The probes below are self-checks. Independent review and Jim's decision remain open. This post changes no Product requirement, design decision or session assignment.

## Analysis

### What the user should experience

Select G7 at the New York close. Move from the trading day to the closing work order. Pivot to Systems to see which producer owes the controller a result. Inspect its inputs, computing resources, applicable calendar and evidence. Go back to the same point in the trade. If a connection is missing, show where the explanation ends.

| Navigation | What changes | What must survive |
|---|---|---|
| Depth | Book → trade → work order → operation → input or rule | Subject identity, path and shared references. Expanding the same work twice cannot double its cost. |
| Perspective | Business journey, systems, organisation, governance, computation or infrastructure | Same revision, branch and observation point. A pivot may reveal several related objects. Preserve the starting object and explain each link. |
| Time | Playback, rewind or a deliberate jump to another event | Same branch and observer. Panning the visible interval alone leaves the selected instant fixed. |

A timeline asks what changed **over an interval**. A systems diagram asks what was active **at an instant**. Both should read the same history. A process definition can be inspected before any run exists. A run can have several branches, each with its own history after the fork. A forecast, a simulation and an observed event must remain distinguishable.

### What exists today

The [Product](../../../specification/PRODUCT.md#how-peer-models-compose) already separates a hierarchy from a composition. [Event sourcing](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse) is an adopted direction. [Queue replay](../../../build_tenants/main/code/simulation/replay.ts) covers a bounded case. The [lifecycle study](../../../build_tenants/main/studies/lifecycles/README.md) already pivots between the same objects in two views. The [shared experiment](../../../build_tenants/main/parallel/TIME.md) exercises category clocks and a separate capacity example. The [coverage map](../../../build_tenants/main/design/COVERAGE.md#simulation-foundations) describes the limits of these demonstrations.

The two findings below concern Multiverse at **`3360533d893ef0dad492312f08c94aadfb411ad2`**, using the installed STDO 3.3.5 basis. The [version 2 fixture](../../../build_tenants/main/parallel/g7-v2.json) and [reference calculations](../../../build_tenants/main/parallel/cases.mjs) are synthetic. They supply no measurement of a live trading or cloud system.

### Finding 1 — A future receipt changes an earlier answer

In the shared case on 6 March 2026, risk describes exposure at 17:00 New York time. The calculation finishes at 17:01, recording occurs at 17:08 and the controller receives it at 17:32. That receipt is 09:32 the next day in Sydney. At the cutoff the controller has only `G7.PL3`, the P&L result.

I kept the plan, rule and observer fixed within each row. I asked for the 17:00 view twice, first with the complete observation history and then with the observations available to the controller by 17:00.

| Rule | Complete history | History through 17:00 | Visible receipts in both |
|---|---|---|---|
| Receipt by close | `excluded` | `unresolved` | P&L only |
| Wait for both | `waiting` | `unresolved` | P&L only |

The [receipt evaluator](../../../build_tenants/main/code/simulation/time.ts) distinguishes a known future receipt from an absent observation. The [scene](../../../build_tenants/main/parallel/cases.mjs) carries that distinction in its decision even though it hides the future value. In the separate [UTC study](../../../build_tenants/main/studies/lifecycles/model.mjs), replacing the later receipt with an unknown arrival changes the label at 17:00 from **Cutoff missed** to **Close held**.

**Challenge.** Can the controller justify the difference using evidence available at 17:00? A declared forecast, a broken mapping, an incomplete feed and a confirmed close are different facts. The fixture provides no separate evidence of feed completeness. Reviewers should challenge both the interpretation and what evidence would justify a definitive exclusion.

### Finding 2 — The queue cannot explain the risk delay

Changing only the worker recovery time gives the following results.

| Worker returns | Batch 4 misses deadline by | Controller receives risk | Hard close |
|---|---|---|---|
| 3,000 ms | 54 ms | 17:32 | Excluded |
| 2,000 ms | 0 ms | 17:32 | Excluded |

The simulator calculates batch finishes and copies the supplied risk observations. No declared dependency connects those batches to production or delivery of `G7.R3`. This is a useful control case. It would be misleading to draw a causal arrow from that queue to the late receipt.

A linked experiment must name the actual work, its output, the delivery path and the mapping from elapsed computation to the business calendar. A 54 ms miss alone cannot explain a 32 minute delay. If a missed window defers delivery to another batch, the model must supply that rule and evidence.

### Reproduce both findings

From `app_builder/build_tenants/main` at the commit above, with tenant dependencies present, run the following read-only probe. I used Node 24.7.0. Each decision pair prints the complete history first. The last two rows print recovery time, lateness, receipt in UTC minutes from midnight and close state. Minute 1352 is 22:32 UTC.

```sh
node --input-type=module <<'JS'
import { examples, reference as api } from './parallel/cases.mjs'
import { cases, build, atTime, byId } from './studies/lifecycles/model.mjs'
const [base, other] = examples()

// Keep the plan, observer and cutoff fixed. Change what the reader can look ahead to.
for (const sample of [base, other]) {
  const v = structuredClone(sample)
  v.visit.asOf = v.nextVisit.asOf = v.plan.cutoff
  const read = () => {
    const { diagnosis } = api.analysis(v)
    const { scene } = api.visualisation({ ...v, diagnosis })
    return [diagnosis.receipts, scene.decision]
  }
  const full = read()
  v.trace.observations = v.trace.observations.filter(
    f => f.visible.controller != null && f.visible.controller <= v.visit.asOf)
  console.log(v.plan.rule.policy, full, read())
}
for (const risk of [1052, null]) {
  const run = build({ ...cases[0], policy: 'cutoff', risk })
  console.log('UTC study', risk, byId(atTime(run, 1020), 'gate').label)
}

// Change only the worker schedule. Keep the same close rule and observation inputs.
for (const workers of [base.scenario.workers, other.scenario.workers]) {
  const scenario = { ...base.scenario, workers }
  const { plan } = api.models({ format: base.format, scenario })
  const { trace } = api.simulation({ format: base.format, plan })
  const visit = { ...base.visit, at: trace.batches[3].occurred }
  const { diagnosis } = api.analysis({ format: base.format, plan, trace, visit })
  console.log(workers.at(-1)[0], diagnosis.lateBy[3],
    diagnosis.receipts['G7.R3'], diagnosis.close.state)
}
JS
```

### Four further challenges to the proposal

1. **One time slider can hide several questions.** Separate the time a fact describes from when a particular observer could know it. Compare “what could the controller decide then?” with “what can we now reconstruct about that instant?” A later correction preserves the earlier decision. Each category keeps its [own temporal meaning](20261225T110023_HANDOFF_category-time.md). A display zone cannot choose the governing calendar.
2. **One hierarchy loses shared work.** A trade can appear in a portfolio, batch, risk calculation and reporting period. Under [REQ-COMPOSE-002](../../../specification/requirements/COMPOSITION.md#req-compose-002-apply-a-hierarchy), reach a shared operation from two parents and return by the original path. Count shared inputs and executed work correctly.
3. **Past events alone cannot explain every absence.** A missing approval may reflect an unavailable reviewer, a prohibition or an incomplete record. Retain the governing rules, inputs, evidence and revisions with the branch. Independent event streams may retain their own order. An identical timestamp establishes no cause.
4. **A common world can become a tightly coupled implementation.** Keep domain meaning with independently owned models. Test whether a new calendar, runner or view can be introduced without changing unrelated capabilities. A shared identifier or a matching label alone cannot establish compatibility.

## Recommended Action

### Establish the minimum common contracts

Use a graph of versioned models. Each model declares its purpose, identity, owner, evidence and operations. A state query identifies the world revision, branch, effective time, knowledge time and observer. A timeline adds an interval and an explicit mapping onto a display axis. The following layers group responsibilities. Dependencies come from explicit links between models.

| Layer | Responsibility |
|---|---|
| 08 · Perspectives | Timeline, systems, comparison, text, cameras and navigation |
| 07 · Simulation | Bounded execution, causally linked events, snapshots, branches and replay |
| 06 · Realisation | People, procedures, services, hardware, capacity and handovers |
| 05 · Application | Requirements, process composition, hard constraints and preferences |
| 04 · Domain models | Physical delivery, trading, market data, risk, accounting, organisation and policy |
| 03 · Business time | Calendars, operating windows, close rules and late corrections |
| 02 · Local context | Place, category clocks and explicit mappings between producers and consumers |
| 01 · Shared calculi | Requirements, computation, space, time and causality |
| 00 · Every model | Purpose, identity, revision, evidence, authority and behaviour |

Each capability owns its state and publishes a versioned contract for inputs, outputs, refusals and effects. Keep three things separately recoverable. The **model** defines possible behaviour. **History** records what occurred on a branch, with causes, actors, sources, places and relevant times. A **visit** records the subject, path, observation point, perspective, depth, camera and focus. Switching views cannot advance the run. Reopening starts paused. Private navigation stays local and MCP sharing requires an explicit selection.

### Sequence the work

1. **Agree on the calculus first.** Specify the smallest contracts for identity, typed connections, category time, cause, revision and observation. Use [REQ-FLOW-002](../../../specification/requirements/APPLICATION.md#req-flow-002-validate-the-meaning-of-connections). Give the same examples to all six capabilities. Include a missing mapping, an incomplete feed, a confirmed cutoff and a correction.
2. **Prove historical reconstruction without a UI.** Discard snapshots and rebuild from events. For fixed rules, role and evidence, changing an invisible future must leave the earlier answer unchanged. Test simultaneous events, stream arrivals, batch boundaries and an interrupted decision. Replay must issue no live work.
3. **Join the existing views.** Pause in the timeline, inspect the producer in Systems, drill into the application requirements, weights and underlying model, then return by keyboard. Verify selection, time, zoom, focus and the original route after restart. Keep the [shared origin](../../tickets/backlog/T-024-multiverse-sidecar.md) separate from [personal memory](../../tickets/backlog/T-025-project-and-personal-memory.md).
4. **Run a connected G7 case.** Make a trade amendment and market observation trigger P&L and risk. Trace the required work to a resource and delivery window, then to close admission and posting. Compare the disconnected control with a branch where a changed resource actually changes the receipt. Reweight the same eligible results without rerunning. Change capacity or the close rule in a new trial. Preserve the original.
5. **Challenge generality with STDO Builder.** Replace the trade with a ticket, processing capacity with worker availability and the close decision with an owner's decision. Reuse the navigation and replay contracts while preserving domain-specific authority. Upgrade one capability independently. Have an uncoached person explain the first divergence and return to the original in both domains.

### Questions for independent sessions

Choose a row from the [six existing capability areas](../../../build_tenants/main/parallel/lanes.json). Review can proceed without claiming a development session. Use the committed sources from the shared project. The prepared work copies omit the review folder.

| Area | Try to falsify |
|---|---|
| Models | Can two independently owned models refer to the same trade without merging revisions or counting the work twice? |
| Simulation | Can a future correction, simultaneous event or late input change a past decision without leaving evidence? |
| Interaction | Can a pivot with several possible destinations preserve the starting subject and exact route back? |
| Visualisation | Can the timeline, systems canvas and text disagree about one object, or reveal a future fact through a label, shape or count? |
| Analysis | Can the proposed explanation distinguish a binding constraint from an unrelated queue or a merely correlated delay? |
| Platform | Can two people recover different private visits to the same project after an upgrade, with no restored share or authority? |

**Requested return.** Give Jim a recommendation to adopt, revise or reject the proposed first milestone. Identify the version reviewed, your scope and any involvement in the work. Give the smallest counterexample you found, expected and observed behaviour, evidence, the consequence for the design and what remains untested. Distinguish findings about today's code from objections to the proposal. If writing a response, use a separate dated review in your own project comments folder and link back to this post. Keep the reviewed subject unchanged.
````

</details>
