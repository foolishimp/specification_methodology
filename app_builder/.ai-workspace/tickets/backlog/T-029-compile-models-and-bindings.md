# T-029 Compile models and application bindings separately

| Field | Value |
|---|---|
| id | T-029 |
| title | Compile models and application bindings separately |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | A modeller can inspect an operation in isolation, bind it twice and explain which choices belong to the application. |
| change_intent | Compile the public graph for inspection and the selected bindings for execution as distinct inputs. |
| change_class | `design_reframe` |
| re_entry_point | [Peer composition](../../../specification/requirements/COMPOSITION.md#req-compose-003-define-and-reuse-a-combined-operation) and [consumer choices](../../../specification/requirements/MODELS.md#req-model-004-keep-consumer-choices-explicit) |
| priority | Headless proof |
| dependencies | [T-028](T-028-one-world-contract.md) v3 contract and Jim’s assignment on that board. Join at T-035. |
| affected_boundary | Session `models` in its [own copy](../../../build_tenants/main/parallel/README.md#write-boundaries). No shared edits or imports from peer implementations. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim’s 26 December request for a checkpoint and the next [one-world round](../../../build_tenants/main/parallel/ROUND.md). |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T18:28:12+10:30 |

**target_truth.** The same provider revision and one valuation identity appear in both hierarchies. All application choices can be removed without breaking standalone inspection.

## What to demonstrate

1. Follow a typed part, a realisation, a producer, a consumer, an owner and a rule. Distinguish links from computational inputs. Preserve the path through two parents referring to one invocation. Two actual invocations remain distinct.
2. Pin G7 trade and mark revisions, calendar, units, operation identities and input roles. Keep the stack, workload, weights and cross-model mappings in the consuming application. Compile work durations and delivery assumptions. A forecast cannot become a recorded receipt.
3. Exercise STDO, Builder, Multiverse and business inputs through the [same interfaces](../../../build_tenants/main/parallel/ROUND.md#four-first-class-uses). Inspect a partial model before any run. Withhold the affected binding on an ambiguous link, wrong revision or incompatible unit.

**evaluation_criteria.** Exercise the public adapter on the pinned v3 examples and the counterexample below. Load the provider without the consumer. Add an ownership perspective outside it and compare provider bytes, public schema, dependencies and calculated totals before and after. Reverse a preference without changing the workload.

**non_closure_conditions.** A camera, application identity, viewport or transport is required by the provider, a descriptive label supplies work, or a shared operation incurs double cost.

**proof_surface.** In the private tenant return `design/continuous/models/`, `tests/continuous-models.test.ts` and `code/simulation/continuous/models/index.ts` with its private modules. Include the input digest, commands, observed answers and failed controls in `evidence/` and `RETURN.md`.

**closure_law.** Return through the [session helper](../../../build_tenants/main/parallel/README.md#checks-and-return) to the coordinator. Reconcile the actual adapter on the same contract at [T-035](T-035-prove-one-world-without-a-screen.md). A receipt alone proves custody. Keep the shared kit and Git untouched.
