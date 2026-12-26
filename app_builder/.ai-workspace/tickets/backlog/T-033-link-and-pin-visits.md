# T-033 Link and pin visits independently

| Field | Value |
|---|---|
| id | T-033 |
| title | Link and pin visits independently |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | A user can follow one subject in two panes while each retains its own history, focus and camera. |
| change_intent | Define visit and navigation changes independently of simulation commands and scene rendering. |
| change_class | `design_reframe` |
| re_entry_point | [Consistent views](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) and [T-018](T-018-explore-a-layered-canvas.md) |
| priority | Prepare independently, join after T-035 |
| dependencies | [T-028](T-028-one-world-contract.md) v3 contract and Jim’s assignment on that board. Use fixed examples until the headless result is available. |
| affected_boundary | Session `interaction` in its [own copy](../../../build_tenants/main/parallel/README.md#write-boundaries). No shared edits or imports from peer implementations. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim’s 26 December request for a checkpoint and the next [one-world round](../../../build_tenants/main/parallel/ROUND.md). |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T18:28:12+10:30 |

**target_truth.** When the live visit changes time or perspective, the pinned visit retains its original position. Focus and Back belong to the active visit.

## What to demonstrate

1. Start with a subject and event. Split the visit. Link subject and time by default. Support Follow, Pin and independent movement for each coordinate. A pinned 17:00 decision survives a change to 17:32 in the other pane.
2. Pivot from the business timeline to the producer and refine through application, run, composition, requirement weights and provider. For a shared calculation preserve the chosen path. Back restores the initiating control, selection, focus and camera.
3. Reject an expired reply before any visit field changes. Restore a saved layout paused without reusing a temporary share. Keep a shared MCP origin separate from each local visit.

**evaluation_criteria.** Exercise the public adapter on the pinned v3 examples and the counterexample below. Replay keyboard and pointer commands on fixed read results. Compare both panes before and after each transition and assert an empty simulation command log. A projection change during a delayed response must never show the previous answer.

**non_closure_conditions.** A cursor move steps or forks the run, a local zoom moves another camera, Back issues an effect, or a restored layout revives authority.

**proof_surface.** In the private tenant return `design/continuous/interaction/`, `tests/continuous-interaction.test.ts` and `code/simulation/continuous/interaction/index.ts` with its private modules. Include the input digest, commands, observed answers and failed controls in `evidence/` and `RETURN.md`.

**closure_law.** Return through the [session helper](../../../build_tenants/main/parallel/README.md#checks-and-return) to the coordinator. Reconcile the actual adapter on the same contract at [T-036](T-036-compare-linked-views-in-play.md). A receipt alone proves custody. Keep the shared kit and Git untouched.
