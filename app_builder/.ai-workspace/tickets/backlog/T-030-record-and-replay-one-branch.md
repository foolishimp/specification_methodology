# T-030 Record and replay one causally ordered branch

| Field | Value |
|---|---|
| id | T-030 |
| title | Record and replay one causally ordered branch |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | The same commands produce the same recorded close and evidence after replay or a change in the number of readers. |
| change_intent | Generate the case from work and clocks. Extend the two-role replay to explicit receipts, seals, decisions and corrections. |
| change_class | `design_reframe` |
| re_entry_point | [Event sourcing](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse) and [Shipment 42](../../../build_tenants/main/design/PLAY.md#shipment-42-and-the-cutoff) |
| priority | Headless proof |
| dependencies | [T-028](T-028-one-world-contract.md) v3 contract and Jim’s assignment on that board. Join at T-035. |
| affected_boundary | Session `simulation` in its [own copy](../../../build_tenants/main/parallel/README.md#write-boundaries). No shared edits or imports from peer implementations. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim’s 26 December request for a checkpoint and the next [one-world round](../../../build_tenants/main/parallel/ROUND.md). |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T18:28:12+10:30 |

**target_truth.** The owner alone can append a decision. Restoring a recorded prefix reproduces its visible evidence even if the rest of the branch is unavailable.

## What to demonstrate

1. Run the [six decision examples](T-028-one-world-contract.md#decision-examples). Each event carries its own identity, source order, branch, subject revision, named clock and resolvable causes. Preserve same-minute order. Reject a receipt without its recording and an impossible conversion between clocks.
2. Use the shared rule for knowledge at a position in decision and replay. Seal only the simulated inbox after cutoff receipts. Record the exact rule and evidence read. A recorded decision with incomplete imported evidence can be reported with limits. Do not reconstruct a seal from silence.
3. Append a correction. Replay through the earlier position with all later facts removed. Fork before delivery and compare the affected future. Expose required, available, admitted and consumed independently, including received P&L that was never used.

**evaluation_criteria.** Exercise the public adapter on the pinned v3 examples and the counterexample below. Compare continuous and stepped histories after dropping caches. At 17:08 the desk sees the baseline recording and the controller cannot. Withhold delivery through the trial end and the wait rule must still wait. Preserve the oil case’s five clock stops.

**non_closure_conditions.** A future event changes a past answer, a clock conversion is guessed, replay issues an effect, or opening a reader allocates simulated resources.

**proof_surface.** In the private tenant return `design/continuous/simulation/`, `tests/continuous-simulation.test.ts` and `code/simulation/continuous/simulation/index.ts` with its private modules. Include the input digest, commands, observed answers and failed controls in `evidence/` and `RETURN.md`.

**closure_law.** Return through the [session helper](../../../build_tenants/main/parallel/README.md#checks-and-return) to the coordinator. Reconcile the actual adapter on the same contract at [T-035](T-035-prove-one-world-without-a-screen.md). A receipt alone proves custody. Keep the shared kit and Git untouched.
