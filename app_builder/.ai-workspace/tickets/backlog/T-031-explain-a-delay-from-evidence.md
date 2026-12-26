# T-031 Explain a delay from permitted evidence

| Field | Value |
|---|---|
| id | T-031 |
| title | Explain a delay from permitted evidence |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | A controller can see the same outcome for two trades while an authorised investigator distinguishes their causes. |
| change_intent | Find the first relevant divergence between trials using only permitted history and declared mappings. |
| change_class | `design_reframe` |
| re_entry_point | [Run comparison](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) and [decision cases](T-028-one-world-contract.md#decision-examples) |
| priority | Headless proof |
| dependencies | [T-028](T-028-one-world-contract.md) v3 contract and Jim’s assignment on that board. Join at T-035. |
| affected_boundary | Session `analysis` in its [own copy](../../../build_tenants/main/parallel/README.md#write-boundaries). No shared edits or imports from peer implementations. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim’s 26 December request for a checkpoint and the next [one-world round](../../../build_tenants/main/parallel/ROUND.md). |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T18:28:12+10:30 |

**target_truth.** Two controller answers can agree while two authorised explanations cite different event paths for the same trade.

## What to demonstrate

1. Compare the same 17:32 receipt from 1 + 7 + 24 and 25 + 7 + 0 minutes. Give the controller the same receipt-level answer in both. Under record inspection cite the calculation, recording and delivery events that establish the difference.
2. Compare immediate delivery with an earlier valuation start. Explain why only the earlier start meets the 17:00 cutoff. Restore an unrelated queue worker and demonstrate that the risk path is unchanged.
3. Distinguish evidence withheld, evidence missing, unmapped clocks, conflicting observations and a confirmed outstanding obligation. Cite only accessible causes. Treat the absence of a record as a gap unless the relevant boundary is complete.

**evaluation_criteria.** Exercise the public adapter on the pinned v3 examples and the counterexample below. Remove the delivery evidence but leave predicted timing in the plan. The analysis must stop at the first unsupported link. Reorder input declarations while keeping the same source identities and recover the same answer.

**non_closure_conditions.** A duration is attributed from arrival time alone, hidden evidence changes a participant explanation, or uncertainty is presented as a completed result.

**proof_surface.** In the private tenant return `design/continuous/analysis/`, `tests/continuous-analysis.test.ts` and `code/simulation/continuous/analysis/index.ts` with its private modules. Include the input digest, commands, observed answers and failed controls in `evidence/` and `RETURN.md`.

**closure_law.** Return through the [session helper](../../../build_tenants/main/parallel/README.md#checks-and-return) to the coordinator. Reconcile the actual adapter on the same contract at [T-035](T-035-prove-one-world-without-a-screen.md). A receipt alone proves custody. Keep the shared kit and Git untouched.
