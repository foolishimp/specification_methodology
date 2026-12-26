# T-034 Show one subject in timeline, systems and text

| Field | Value |
|---|---|
| id | T-034 |
| title | Show one subject in timeline, systems and text |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | A reader can recognise the same work and decision in a timeline, a systems view and a plain text account. |
| change_intent | Render multiple perspectives of permitted facts while preserving identity and gaps. Leave navigation and calculation with their owners. |
| change_class | `design_reframe` |
| re_entry_point | [Interaction guarantees](../../../specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) and [T-026](T-026-play-a-system-on-the-canvas.md) |
| priority | Prepare independently, join after T-035 |
| dependencies | [T-028](T-028-one-world-contract.md) v3 contract and Jim’s assignment on that board. Use fixed examples until the headless result is available. |
| affected_boundary | Session `visualisation` in its [own copy](../../../build_tenants/main/parallel/README.md#write-boundaries). No shared edits or imports from peer implementations. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim’s 26 December request for a checkpoint and the next [one-world round](../../../build_tenants/main/parallel/ROUND.md). |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T18:28:12+10:30 |

**target_truth.** A single permitted answer supplies all renderings. A person can recover the selected subject, its dependencies and the limits of the evidence in each.

## What to demonstrate

1. Display an ordered set of business lanes, including streaming work, batches and a sealed close. Draw dependencies from the permitted graph. Distinguish required, available, admitted and consumed for each input. A received but unused P&L must remain visibly unused.
2. Show the same anchor through a named producer and its parts. Support isometric, top-down and text output. Camera mode changes presentation only. Preserve selection, causal links, equal-time ordering, New York and Sydney dates and explicit missing mappings.
3. Show the distinction between a pinned historical decision, waiting through a confirmed position and an unconfirmed latest answer. No label, count, gap marker or timing cue can disclose a restricted fact.

**evaluation_criteria.** Exercise the public adapter on the pinned v3 examples and the counterexample below. Use the same answer for each rendering. Compare IDs and supported claims without animation, colour or pointer input. Add a responsibility view using existing relations and verify that no provider change is needed.

**non_closure_conditions.** A renderer infers consumption from readiness, reads raw private history, calculates a new result, changes selection or needs a domain-specific field on the provider for a camera.

**proof_surface.** In the private tenant return `design/continuous/visualisation/`, `tests/continuous-visualisation.test.ts` and `code/simulation/continuous/visualisation/index.ts` with its private modules. Include the input digest, commands, observed answers and failed controls in `evidence/` and `RETURN.md`.

**closure_law.** Return through the [session helper](../../../build_tenants/main/parallel/README.md#checks-and-return) to the coordinator. Reconcile the actual adapter on the same contract at [T-036](T-036-compare-linked-views-in-play.md). A receipt alone proves custody. Keep the shared kit and Git untouched.
