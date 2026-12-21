# T-001 Build the Phase 1 Multiverse prototype

| Field | Value |
|---|---|
| id | T-001 |
| title | Build the Phase 1 Multiverse prototype |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Let a modeller reopen a project, explore a world and explain how one obligation relates to people, software and evidence. |
| change_intent | Use a small working prototype to discover where people lose their way or misread a connection. |
| change_class | `goal_reprice` |
| re_entry_point | [Goals, Phase 1 discovery](../../../specification/GOALS.md#phase-1-discovery) |
| affected_boundary | Multiverse projects, shared canvas and navigation across model revisions |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked for the epic and one Phase 1 implementation ticket on 21 December 2026. |
| triaged_at | 2026-12-21T18:56:30+11:00 |
| created_at | 2026-12-21T18:56:30+11:00 |
| updated_at | 2026-12-21T18:56:30+11:00 |

**Execution contract** · `drafted`. The owner authorised recording this work. Implementation awaits admission under the [project frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope).

## First step after admission

Take the [opening user flow](../../../specification/requirements/CANVAS_FLOWS.md) from project creation to browsing. Work out the initial and detailed requirements for that journey. For each increment, review the [interaction](../../../contracts/ux/REVIEW.md) and [design](../../../build_tenants/main/design/DESIGN.md#proposed-shared-canvas-and-project-state), derive tests, then write the code. Compare with the [current editor and open gaps](../../../build_tenants/main/design/COVERAGE.md#world-builder). The G7 demonstration remains a later portability check.

## Progress and hands-on checks

- [ ] **Keep a project.** Ask a modeller to create an empty project, add two existing models, save, close and reopen. Confirm the [exact revisions](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) even after a newer one appears. Remove access to one reference. Show what is missing, keep the other model readable and recover when the original returns.
- [ ] **Find the way back.** Start from an overview or find a known item without creating an app. Follow a named link and keep an item in context. Return, then close and reopen. Check the [model, revision, selection, trail, context, view and focus](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent). Complete the same journey by [keyboard and structured list](../../../specification/requirements/UX.md#req-ux-003-operate-without-a-pointer).
- [ ] **Explain a decision.** Trace an obligation across models into a process, a human decision, an application step, a computation and its evidence. Let the modeller explain which links describe relationships, which supply inputs and which support a claim. Remove one mapping. The gap should be visible and the unsupported conclusion should remain open.

One possible question is “Why is this ticket waiting?” Use a read-only snapshot of T-001. Follow the backlog rule in TICKETS, Lanes. Identify the human decision to request work and check the separate conditions in TICKETS, Execution contract admission. Compare [Builder’s selection policy](../../../BUILDER_CALCULUS.md#three-decisions-from-one-fold) in REQ-ALG-010. Follow `take_up` to C8 for rule priority and H2 for name order. Show each source revision and distinguish recorded facts from inferred links. The study establishes no live decision about this ticket.

## Evidence for closing Phase 1

After each increment give a modeller the task without directions. Record the starting revision, route, wrong turns, help needed and what they understood. Revise the experience and repeat the task. Record the decision to keep, revise or discard here with links to the comparison, [interaction replay](../../../specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) and test results. For page changes, check that previous links still resolve and `stdo check-references --definition stdo_app_builder.json` reports zero breaches.

Repeat the journey with unrelated model data, such as a maintenance procedure and an inspection record. Change only the data. A special case in the interface or engine, an unexplained substitution, a lost return path or an untested gap keeps this ticket open. Close only with repeatable evidence for all three increments and the transfer check. Keep remaining Product obligations visible.

Use local, disconnected data. Navigation and reopening issue no external action. Live Builder work, simulation, self-hosting and release remain outside Phase 1.
