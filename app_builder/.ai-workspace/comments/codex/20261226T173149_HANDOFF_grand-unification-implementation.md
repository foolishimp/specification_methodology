# HANDOFF: Implement one Multiverse run with many observers

- **Author** Codex
- **Date** 2026-12-26T17:31:49+10:30
- **Addresses** [Grand unification, revision 2](20261226T162504_REVIEW_grand-unification.md), [T-019 event history](../../tickets/backlog/T-019-rebuild-and-branch-from-events.md) and [T-026 Play](../../tickets/backlog/T-026-play-a-system-on-the-canvas.md)
- **Status** Open

## Summary

Jim accepted revision 2 as the working model on 26 December 2026, assuming minor review changes. The next local experiment should produce **one G7 history that two observers can inspect independently**. The first demonstration runs without a screen. The second lets a user split a view and pin the original decision while following the trade. Both should answer the same question. What did the controller know when the book closed or failed to close?

The accepted proposal is SHA-256 `f7607fd51673f2b12c929ad7e43719bc076bbde967d14f08daf3477f946391c1`. The code baseline is `3360533d893ef0dad492312f08c94aadfb411ad2` on installed STDO 3.3.5. The [Codex](20261226T163733_REVIEW_grand-unification-red-team.md) and [Claude](../claude/20261226T170520_REVIEW_grand-unification-independent-red-team.md) reports address revision 1. Assess later findings against the affected contract or test. Keep the reviewed proposal intact.

This is a plan for the local experiment. [T-012](../../tickets/backlog/T-012-conversation-to-next-multiverse.md) remains the [self-hosting proof](../../../specification/GOALS.md#towards-self-hosting). The G7 experiment can proceed alongside it. No ticket moves, session starts, release decision or production policy follow from this plan.

## Analysis

### Why the first change belongs in the shared example

The [current reference](../../../build_tenants/main/parallel/cases.mjs) copies observations from its plan. The [scenario](../../../build_tenants/main/parallel/g7-v2.json) supplies the controller's future receipt time and has only one observer. At 17:00, [the evaluator](../../../build_tenants/main/code/simulation/time.ts) returns `unresolved` for either rule if it sees only the controller's inbox. Give it the whole day and the hard rule returns `excluded` while the wait rule returns `waiting`. All 52 focused tests still pass on this baseline.

Revision 2 of the proposal and version 2 of the G7 interchange are different things. The six prepared copies target the old interchange. Their prompts would send people to build against the wrong inputs. Keep those examples for regression.

### First assignment — shared contracts and tests

One integration Writer owns this change before the parallel round. Return the evidence to Jim through the coordinating session under T-019 and T-026. Use the existing Product, [composition rules](../../../specification/requirements/COMPOSITION.md#req-compose-005-bound-repetition-and-preserve-evidence), [connection rules](../../../specification/requirements/APPLICATION.md#req-flow-002-validate-the-meaning-of-connections) and [run requirements](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process). Identify any missing requirement first. Record the design, specify the tests and then implement the shared checks.

1. Add `parallel/g7-v3.json` alongside version 2 in [the kit](../../../build_tenants/main/parallel/README.md#exchange-only-data). The plan owns the pinned trade and mark, operation identities, calendar, role mappings, rules, durations and commands. An input can describe a simulated delay. It cannot stand in for an observed receipt.
2. Define the emitted history. Each event has a stable identity, branch, source order, causal predecessors, subject revision and applicable clock. Every cause resolves to a declared input or event. A recorded decision identifies the exact evidence read, its rule revision and the controller's inbox position. Append corrections with an explicit reference to what they correct.
3. Define the permitted read. Select a subject, observer, effective and knowledge times, branch and event position. Verify current access before returning a result. Distinguish missing evidence, a missing clock mapping, conflicting evidence and a valid outstanding obligation. Withhold protected details from unauthorised callers. Emit an authorised snapshot and ordered changes for each reader.
4. Add failing examples before adapting the runners. Keep expected answers in the tests and exercise the real adapters. Make the checker catch use of predicted receipts instead of recorded history, wrong trade or revision, reordered observations, impossible chronology and hidden future dependence. Include a headless check for the four contributing capabilities so it can run before either UI adapter exists.
5. Update [the time note](../../../build_tenants/main/parallel/TIME.md), [assignments](../../../build_tenants/main/parallel/lanes.json), [checks](../../../build_tenants/main/parallel/check.mjs) and [copy inventory](../../../build_tenants/main/parallel/sessions.py) together. Verify in a scratch copy, retain the exact inputs and [refresh the board](../../../build_tenants/main/parallel/README.md#if-the-base-changes) only after reconciling claims. Issue prompts against the new digest.

The current [session helper](../../../build_tenants/main/parallel/sessions.py) and [joint check](../../../build_tenants/main/parallel/check.mjs) have different roles. A recorded return establishes who handed over which bytes. Only a run against the actual joined adapters tests their behaviour.

**Return** a versioned example, a contract for each owner, the deliberately faulty answers the checker rejected, the unchanged legacy results and the new board digest. Jim assigns the sessions.

## Recommended Action

### 1. Build the working machine in parallel

After the contract is fixed, each session can use the agreed examples while its upstream implementation is pending. Follow the [existing private write boundaries and return procedure](../../../build_tenants/main/parallel/README.md#session-instructions). Each owner supplies design, tests, a versioned adapter and evidence of refusal as well as success. Keep private imports out of peer capabilities. Work from the shared checkout for the plan and review posts. The isolated copies omit the comments folder.

| Session | First deliverable | Proof |
|---|---|---|
| Models | Compile the G7 graph with real cause targets, clock mappings, New York close, Sydney display and two observer roles. | Missing or mismatched bindings cannot silently become eligible. |
| Simulation | Generate the ordered events, seal the inbox, record the decision and rebuild a branch. Own one historical visibility rule shared by decision and replay. | Removing the invisible future preserves the decision. Discarding caches preserves it too. |
| Analysis | Explain the decision using permitted recorded causes. Identify the earliest point where two trials differ. | A change to an unrelated queue cannot explain a risk delay. Missing evidence stops the inference. |
| Platform | Enforce current access, preserve the history and serve permitted snapshots and changes to an isolated local reader process. | A slow, duplicate, disconnected or revoked reader cannot change the run or expose a protected fact. |
| Interaction | Prepare the split, follow, pin and independent navigation commands against fixed visits. | Moving the cursor emits no simulation command. Back restores the exact initiating control. |
| Visualisation | Prepare timeline, systems and text views against permitted observations. | Each distinguishes required, available, admitted and consumed. A hidden result leaves no revealing label or count. |

The first four sessions supply the headless proof. The final two can work on interaction examples in parallel. Join their implementations after the evidence below holds. One integration Writer owns shared wiring and evaluates the actual returned adapters against the examples.

### 2. Demonstrate one trade without a UI

Use New York on 6 March 2026. P&L is available. Risk starts at 17:00, computes for one minute and takes seven further minutes to record. The desk sees the record at 17:08. The delivery path adds 24 minutes for the controller, giving 17:32 in New York and 09:32 the following day in Sydney. Calculate these events from the work. Preserve separate event positions even in the same minute.

Change delivery assumptions in a trial. Change policy in a separate model revision. For this experiment, the hard rule requires both results. Process receipts at the cutoff before sealing the simulated inbox. A missing mandatory receipt blocks the packet and posting at 17:00. No posting deadline is implied.

| Single variation | Hard decision at 17:00 | Wait rule |
|---|---|---|
| Baseline | Blocked | Ready at 17:32 |
| Remove delivery delay | Blocked | Ready at 17:08 |
| Restore unrelated worker earlier | Blocked | Ready at 17:32 |
| Withhold delivery through trial end | Blocked | Waiting |
| Supply a separate coherent on-time calculation, recording and receipt | Admitted | Ready at 17:00 |

**Exit evidence**

- At 17:08 the desk sees the record and the controller cannot. A later correction leaves the original decision and evidence readable. An incomplete import without a seal cannot establish a complete inbox.
- Repeat the same commands with zero, one and multiple readers. Compare ordered domain events, decisions, simulated costs and resource use. Inject delayed and missing updates. A lagging reader shows its last confirmed position and catches up to the same authorised local answer. Withdraw access mid-request and reject the stale reply.
- Replay stepwise and uninterrupted. Fork before delivery. Only the affected future changes. Retain the original and verify that replay starts no live work. Give the exact candidate, trace and failed counterexamples to an independent reviewer.

### 3. Give the user a working dashboard

1. **First visible result.** In [Play](../../../specification/PRODUCT.md#play-from-reality), select G7 and choose **Split view**. Follow the trade and event cursor in Timeline and Systems. Expand the producer through a named relationship. Keep path, camera, zoom and focus local to each pane. Check [T-018](../../tickets/backlog/T-018-explore-a-layered-canvas.md) by keyboard and without motion.
2. **First comparative result.** Pin the 17:00 decision. Add the permitted risk desk view. Scrub the remaining panes to 17:08 and 17:32. Save the layout, restart paused and recover each visit. Preserve private context under [T-025](../../tickets/backlog/T-025-project-and-personal-memory.md) and share only an explicit origin through [T-024](../../tickets/backlog/T-024-multiverse-sidecar.md) using host-independent MCP. Keep desktop automation off.
3. **First portability result.** Detach a pane and offload its projection. Repeat the lag and access tests. Ask an uncoached user to predict which intervention helps, explain the cause and return to the original. Then exercise the same contracts on the STDO Builder owner decision and [T-027 stack comparison](../../tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md). Keep remote deployment, wider industry rules and release qualification separate.

**Handoff point.** The first work item is the new shared example and its failing checks. The first integration review should receive a replayable decision and the two observers' accounts of it. No screen is needed to judge that result.
