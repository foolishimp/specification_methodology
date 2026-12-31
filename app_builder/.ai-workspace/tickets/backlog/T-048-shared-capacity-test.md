# T-048 Distinguish competing applications from a single queue

| Field | Value |
|---|---|
| id | T-048 |
| title | Distinguish competing applications from a single queue |
| type | spike |
| ticket_category | ordinary |
| status | backlog |
| goal | A planner can tell whether two independent applications missing one deadline share a scarce worker or merely display coincident waits. |
| change_intent | Investigate the residual identified in the [comparison](../../feature-plan/INTAKE.md). |
| change_class | `design_reframe` |
| re_entry_point | [World model working contract](../../../specification/requirements/STDO_4.md) · [Product](../../../specification/PRODUCT.md) · [MV11](../../feature-plan/FEATURES.md#MV11) · [MV22](../../feature-plan/FEATURES.md#MV22) |
| affected_boundary | Player · Planner |
| source_ticket | [T-026](../backlog/T-026-play-a-system-on-the-canvas.md) · [T-027](../backlog/T-027-simulate-an-application-on-alternative-stacks.md) · [T-028](../backlog/T-028-one-world-contract.md) · [T-030](../backlog/T-030-record-and-replay-one-branch.md) · [T-035](../backlog/T-035-prove-one-world-without-a-screen.md) · [T-036](../backlog/T-036-compare-linked-views-in-play.md) · [T-041](../completed/T-041-common-observers.md) |
| intake_source | Jim, 30 December 2026 · Consolidate the PoCs and identify capabilities lost across iterations. [Priority and scope](../../../BACKLOG.md) |
| priority | P1 |
| dependencies | No new ticket required to start the bounded comparison |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-29T17:47:11Z |
| created_at | 2026-12-29T17:47:11Z |
| updated_at | 2026-12-29T17:47:11Z |

## Why this remains

Queue, stack, timeline and two-desk examples cover contention, estimates or labels in isolation. P18 still lacks a demonstrated cost and interference rule across two independently replayable workloads.

[Trace the comparison](../../feature-plan/FEATURES.md) through [C01](../../feature-plan/EVOLUTION.md#C01) · [C04](../../feature-plan/EVOLUTION.md#C04) · [C05](../../feature-plan/EVOLUTION.md#C05) · [C06](../../feature-plan/EVOLUTION.md#C06) · [C07](../../feature-plan/EVOLUTION.md#C07) · [C08](../../feature-plan/EVOLUTION.md#C08) · [C09](../../feature-plan/EVOLUTION.md#C09) · [C24](../../feature-plan/EVOLUTION.md#C24) · [G01](../../feature-plan/EVOLUTION.md#G01).

**Starting conditions.** Reproduce existing controls first. Check the unrun C24 page separately as a diagram. Use two local jobs and one finite worker without proposing new platform machinery. T-026 retains the unaided prediction, setup and restart tests for C04–C06. Only the queue is reused here.

## Acceptance checks

1. Run each workload alone, then together under declared ordering and deadlines. Compare the schedule, intervals, release, total work and missed deadline with a hand calculation.
2. Change only an observer and then only a preference. Neither can buy capacity. Add a worker and then cancel one job. Trace the altered wait and budget and replay the exact original order.
3. Try tied arrivals and an interrupted worker. A hidden resource, double charge or silent progress invalidates the model. Decide whether existing queue and cost operators suffice.

## Evidence and decision

Retain a minimal schedule, counterexample or derivation and scope limits. A proposed new primitive requires separate upstream triage. No platform capacity claim.

Return the original, comparison, failed controls and remaining limits here. Ask an independent reviewer to challenge the exact subject. Recheck the [working inputs](../../../contracts/stdo4/dev-l1/README.md), dependencies and existing coverage before starting. Reuse this ticket on unchanged evidence. If the earlier work suffices, record that decision here. No adoption, assignment, real effects or release follows from intake.
