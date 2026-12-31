# T-047 Keep navigation and HUD capabilities when a canvas splits

| Field | Value |
|---|---|
| id | T-047 |
| title | Keep navigation and HUD capabilities when a canvas splits |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | A modeller can zoom through regions, arrange a private view and compare a pinned answer with a live reading inside a split authoring workspace. |
| change_intent | Compose the residual identified in the [comparison](../../feature-plan/INTAKE.md). |
| change_class | `design_reframe` |
| re_entry_point | [World model working contract](../../../specification/requirements/STDO_4.md) · [Product](../../../specification/PRODUCT.md) · [MV04](../../feature-plan/FEATURES.md#MV04) · [MV12](../../feature-plan/FEATURES.md#MV12) · [MV13](../../feature-plan/FEATURES.md#MV13) · [MV14](../../feature-plan/FEATURES.md#MV14) · [MV15](../../feature-plan/FEATURES.md#MV15) · [MV16](../../feature-plan/FEATURES.md#MV16) |
| affected_boundary | Investigator · Player · Navigator · Viewer · Workspace owner · Modeller |
| source_ticket | [T-003](../backlog/T-003-return-to-a-visit.md) · [T-007](../backlog/T-007-compare-project-routes.md) · [T-011](../backlog/T-011-separate-construction-and-simulation.md) · [T-018](../backlog/T-018-explore-a-layered-canvas.md) · [T-021](../backlog/T-021-compose-contextual-actions.md) · [T-033](../backlog/T-033-link-and-pin-visits.md) · [T-034](../backlog/T-034-show-one-subject-in-several-views.md) · [T-036](../backlog/T-036-compare-linked-views-in-play.md) · [T-037](../backlog/T-037-build-and-run-apps-on-one-canvas.md) · [T-038](../backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) · [T-039](../active/T-039-multiverse-defines-multiverse.md) · [T-040](../completed/T-040-viewport-history.md) · [T-041](../completed/T-041-common-observers.md) |
| intake_source | Jim, 30 December 2026 · Consolidate the PoCs and identify capabilities lost across iterations. [Priority and scope](../../../BACKLOG.md) |
| priority | P0 |
| dependencies | [T-038](../backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) · [T-046](../backlog/T-046-private-pane-restart.md) · [T-051](../backlog/T-051-investigation-continuity.md) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-29T17:47:11Z |
| created_at | 2026-12-29T17:47:11Z |
| updated_at | 2026-12-29T17:47:11Z |

## Why this remains

Navigation 5 offers motion, personal instruments and frozen questions. T-040 keeps the map, detail and layout history. Pane.jsx sets Instant and passes mode=false. The sampled controls show layout pins. E03-23 documents obstruction, E03-24 missing inspection context and E04-18 unchecked combinations. T-038 covers editor reads. None demonstrates their joint use.

[Trace the comparison](../../feature-plan/FEATURES.md) through [A09](../../feature-plan/EVOLUTION.md#A09) · [A13](../../feature-plan/EVOLUTION.md#A13) · [A19](../../feature-plan/EVOLUTION.md#A19) · [C16](../../feature-plan/EVOLUTION.md#C16) · [C22](../../feature-plan/EVOLUTION.md#C22) · [D01](../../feature-plan/EVOLUTION.md#D01) · [D08](../../feature-plan/EVOLUTION.md#D08) · [D09](../../feature-plan/EVOLUTION.md#D09) · [E01](../../feature-plan/EVOLUTION.md#E01) · [E02](../../feature-plan/EVOLUTION.md#E02) · [E03](../../feature-plan/EVOLUTION.md#E03) · [E04](../../feature-plan/EVOLUTION.md#E04) · [F04](../../feature-plan/EVOLUTION.md#F04) · [G01](../../feature-plan/EVOLUTION.md#G01).

**Starting conditions.** Record a parity baseline now. Use T-051 findings about the return address, T-037 placement and summary decisions and T-038 for editor integration. Use T-046 for any claim of cross-profile privacy. No requirement to preserve a particular button.

## Acceptance checks

1. With two panes, cross a boundary and a sibling with wheel, middle drag, trackpad, pinch, keyboard and List. Check minimap scope, focus, reduced and smooth motion, Automatic, Hold, Maximum and several chosen regions. Distinguish physical Mac evidence from simulated input. Exercise Return to overview, Keep subject, a journey card and the extra domain question in D09-31. Check catalogue and rule owner separately.
2. Move an occurrence without editing its definition. Keep a subject, use Save place and My views, restore one area and a distinct named view. Show Location, Activity, Minimap and a disconnected Copilot. Move, resize and hide instruments. Pin an observation, change live time and recover the original question, inspected capture and source. Use T-046 for layout recall and privacy.
3. Use alternate drawings and representations on a small screen and a dense scene. Compare answers, time, branch, private positions and controls in both panes. An occluded target, lost context, camera moving the machine or replacing a frozen answer by the latest value fails. Pair each retained capability in the [continuity register](../../feature-plan/PRESERVATION.md) with [sampled controls](../../feature-plan/controls.json) as a minimum with a reachable control or an explicit owner decision. Exercise combinations left open in E04-18 and the docked-pin click in E03-23. Cite T-038 for bounded transport. For A19 and D09-04, display a formal definition, recorded event and hypothetical variant in both panes under all three drawings. Any loss of simulated standing fails. Check the Observations instrument, optional Save layout, Reset HUD and Inspect this canvas.

## Evidence and decision

Return a control-by-control comparison, reproducible recordings, permission checks and explicit owner decisions on proposed removals. Reusing a component or passing the single view demo alone is insufficient.

Return the original, comparison, failed controls and remaining limits here. Ask an independent reviewer to challenge the exact subject. Recheck the [working inputs](../../../contracts/stdo4/dev-l1/README.md), dependencies and existing coverage before starting. Reuse this ticket on unchanged evidence. If the earlier work suffices, record that decision here. No adoption, assignment, real effects or release follows from intake.
