# T-019 Rebuild and branch from events

| Field | Value |
|---|---|
| id | T-019 |
| title | Rebuild and branch from events |
| type | spike |
| ticket_category | ordinary |
| status | backlog |
| goal | Let a modeller try a different decision and return to the unchanged original. |
| change_intent | Identify the smallest history that explains a replay, a fork and recovery after interruption. |
| change_class | `design_reframe` |
| re_entry_point | [Event sourcing in Multiverse](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse) |
| affected_boundary | [Project history](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) and [contained experiments](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) |
| intake_source | Jim’s “event sourcing is fundamental approved” and request to model Multiverse’s own evolution. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-22T17:42:23+11:00 |
| created_at | 2026-12-22T17:42:23+11:00 |
| updated_at | 2026-12-22T18:50:32+11:00 |

## What has to survive a restart?

In [the project](../../../examples/self-evolution/project.json), compare the [safety request](../../../examples/self-evolution/request.json) (`self-evolution` revision 1, `72541618b017`) with [revision 2](../../../examples/self-evolution/events.json) (`83423df32b84`). [The export](../../../examples/self-evolution/SOURCES.md#revisions-1-to-3) retains proposal history. An event store remains to be designed. Jim approved event sourcing as the foundation for Multiverse itself. Each modelled application keeps its own storage choices.

Walk [evolution revision 1](../../../examples/self-evolution/models.json) from **Ask for a change** to **Keep or change course**. The stable build captures feedback about its successor. Compare the candidate against that baseline before any adoption decision.

## Challenge one history

- Draw the command, accepted event and later correction separately. Keep each source’s identity, order, cause and rule revision. Discard the snapshot. Will replay reconstruct the same view from the recorded inputs with zero live requests?
- Fork a Multiverse return route. Then fork [Shipment 42](../../../examples/oil-power/SOURCES.md). Over three hours, lowering pump power from 5 to 4 kW changes energy from 15 to 12 kWh. Throughput stays unknown. Keep simulated quantities in that branch’s run, separate from application design and live facts. Rewind and discard the branch. The original must replay unchanged. A fork cannot inherit the original’s later approval or become live through replay.
- Remove evidence or lose a reply. Show the gap, retain unrelated work and hold dependent steps until the owner can establish the outcome. Use [B-005-F1](B-005-independent-qa-review-5.md) to challenge whether the proposed recovery is actually available. Its repair stays separate.

Bring the two traces, first divergence and unresolved evidence to Jim for a narrower ticket or an explicit stop. [T-012](T-012-conversation-to-next-multiverse.md) coordinates. [T-017](T-017-develop-a-requirement-into-a-flow.md) holds the observations. Discussion only. Execution stays `drafted`. Goals, intent, Product, requirements and release scope stand.

## Paper study

Read [One Back action](../../../examples/self-evolution/replay-study.md#one-back-action), [Shipment 42](../../../examples/self-evolution/replay-study.md#shipment-42) and [the missing reply](../../../examples/self-evolution/replay-study.md#restart-with-a-missing-reply). The Executive imported [both models](../../../examples/project-recovery/models.json) and the [saved visit](../../../examples/project-recovery/project.json) into disposable Chromium and WebKit profiles. Two Enter presses on Back returned from visit 7 through 6 to 5 with the saved focus at each stop. Local storage stayed unchanged and no further requests appeared. This exercised ordinary Back only.

The faulty shortcut, the oil fork and the lost reply are paper cases. Compare two saves that differ only in Kept. Require isolation before restoring the timed-out request. A retry before the owner accounts for that exact request, or any live call from replay, refutes the proposed recovery. Keep unrelated history readable. Jim decides whether to pursue the trial.

The [T-022 follow-up](T-022-trace-a-review-without-effects.md) rebuilds the inspection history and explores a branch. Shipment events and service recovery remain separate.
