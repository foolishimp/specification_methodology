# T-011 Separate construction and simulation

| Field | Value |
|---|---|
| id | T-011 |
| title | Separate construction and simulation |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Inspect a reusable application, explore a simulation inside it and return to the design. |
| change_intent | Give the application its own identity and show which facts belong to a particular run. |
| change_class | `product_reprice` |
| re_entry_point | [Application revisions](../../../specification/PRODUCT.md#how-requirements-evolve) and [application definition](../../../specification/requirements/APPLICATION.md#req-flow-001-define-an-application) |
| affected_boundary | [Projects](T-009-two-domains-one-interface.md), [the simulated shipment](T-010-oil-from-production-to-ledger.md) and [experiment history](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim distinguished constructing an application from simulating a case within it. A particular number of barrels belongs to that case. |
| triaged_at | 2026-12-22T14:57:01+11:00 |
| created_at | 2026-12-22T14:57:01+11:00 |
| updated_at | 2026-12-22T15:05:29+11:00 |

The Executive assigned this local increment on `3d04fe4ec46379c78e6239015715c78263d8a23f` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and [Product Definition](../../../stdo_app_builder.json) on installed Method 3.3.3. Goals and Intent stay unchanged. Separate Writers on the same host own the definition, project data, integration and checks. Managed execution remains `drafted`. No live work, release or acceptance is granted.

## Requirement

**Constraint · target_truth.** Start at the application structure. Trace the business requirements, people, programs, rules, inputs and outputs without needing a transaction. Bind a case separately to an exact design. Preserve both identities and histories when trying a different assumption. Changing the governing rule needs a new design revision.

**superseded_truth.** The earlier starter used the application title for a worked shipment. Keep that case intact as **Shipment 42**. **Oil and power** now names the reusable construction.

## Candidate design and interaction

Use the [Projects contract](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder) for a [composition](../../../examples/oil-app/SOURCES.md) and its seven capability models. The [starter catalogue](../../../examples/starters.json) can associate a separate [simulation record](../../../examples/oil-power/SOURCES.md). Validate both project files and exact members independently. Keep the two sets of references disjoint.

1. Inspect **Application structure**. Use **Play** to follow the design or take another route. Trace an output back to its policy and dependencies.
2. Choose **Scenario** on the registered construction. Open the supplied record in a separate read-only Play view with its own sources. Identify the record and leave missing or conflicting bindings unavailable. An ordinary import or matching name cannot select a case.
3. Choose **Try inputs** to run the registered calculation on demand. Derive labels, units, input fields and outputs from the model. Keep a baseline beside temporary trial values. After any edit, clear the previous trial result. **Recalculate** calls the pure evaluator. Explain invalid inputs and unavailable results. **Reset inputs** restores the baseline. Returning to the record or closing discards the trial.
4. Close the record. Return focus to **Scenario** with the design’s selection, search, history, saved state and export intact. In [World Builder](T-010-oil-from-production-to-ledger.md#try-it) run the separate calculation sample for a changed input.

## Evidence and decisions

- **evaluation_criteria** · Inspect the design with no case installed. Remove an input and check that only dependent explanations fail. Test exact case binding, isolation, keyboard return and older projects on a narrow and a wide display.
- **proof_surface** · [Construction checks](../../../build_tenants/main/tests/projects-oil-app.test.ts), [shipment checks](../../../build_tenants/main/tests/projects-oil-power.test.ts), [calculation tests](../../../build_tenants/main/tests/projects-run.test.ts), [browser tests](../../../build_tenants/main/tests/projects-run.mjs) and the paired Projects checks in T-009.
- **closure_law** · Reconcile the integrated observations, obtain the designated evaluations and ask Jim to judge the experience.
- **non_closure_conditions** · Case data in the definition, a guessed binding, an unexpected write, lost work or a pending evaluation or owner decision keeps the affected claim open. Reading supplied cases proves neither a complete executable application nor successful real work.

## Local observations

The design has eight model revisions, 21 items and 36 links. The shipment keeps its original model contents and trail. In a private offline copy the construction, shipment, book and trial tests passed all 20 Node checks. Type checking passed. Two Chromium checks at 320 and 1280 px exercised keyboard entry, missing and invalid inputs, reset and close without storage writes. Changing Index X from 78 to 79 moved net P&L from $15,897 to $16,097. **Calculation steps** showed the gross sale moving from $80,000 to $81,000. Editing again cleared the previous trial. The same driver also evaluated electricity and manufacturing examples.

The calculation area fits all inputs at 1280 × 780 and 1340 × 870. The sampled accessibility scan left dark header and footer contrast inconclusive at 320 px. Their computed colours measured above 14.9 and 10.0 to 1 respectively. Wider accessibility review and Jim’s decision remain open.
