# T-010 Oil from production to ledger

| Field | Value |
|---|---|
| id | T-010 |
| title | Oil from production to ledger |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Trace a fictional oil shipment from the production lot to an unsent ledger batch and recalculate its contribution on demand. |
| change_intent | Make the exposures, adjustments and assumptions behind the result inspectable and editable in a local experiment. |
| change_class | `requirement_reprice` |
| re_entry_point | [Domain measures](../../../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models), [oil exercise](../../../specification/requirements/USE_CASES.md#when-was-the-oil-delivered) and [experiment boundary](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) |
| affected_boundary | [Two domains, one interface](T-009-two-domains-one-interface.md), [model composition](../../../specification/requirements/COMPOSITION.md) and [interaction guarantees](../../../specification/requirements/UX.md) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked for production and shipping, trade strategies and financial instruments, risk and valuation, P&L on demand, customer fulfilment, regulatory observation and an adjustments subledger for netting and a proposed corporate ledger submission. |
| triaged_at | 2026-12-22T14:52:31+11:00 |
| created_at | 2026-12-22T14:52:31+11:00 |
| updated_at | 2026-12-22T15:07:52+11:00 |

**Local grant.** The Executive assigned MV-BOOK-M under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and [Product Definition](../../../stdo_app_builder.json) on installed Method 3.3.3. The starting source is `3d04fe4ec46379c78e6239015715c78263d8a23f`, main tenant tree `d5f8d0a554476597c7a2a8d903a8c99b8562c944`. Separate Writers share this host. This assignment covers the ticket, editable model, registry entry and model tests. The managed contract remains `drafted`. The grant excludes live services, Builder operations, publishing, posting, independent evaluation, acceptance and release.

## Requirement

**Capability · target_truth.** A modeller can explain which part of the shipment changes with a market price, distinguish a forecast from the later result and reprice a copy without changing the saved inputs. Missing or incompatible evidence leaves only the affected outputs unresolved. Keep the same [controls and checks across the two domains](../../../specification/requirements/CANVAS_FLOWS.md#check-both-cases-after-a-shared-change).

**superseded_truth.** None. The other Writers supply the [fictional reading route](../../../examples/oil-power/project.json), [connected peer models](../../../examples/oil-power/models.json) and [proposed batch](../../../examples/oil-power/subledger.json). The [construction](T-011-separate-construction-and-simulation.md) defines roles, requirements and models. The commercial quantities below belong only to [one simulated shipment](../../../examples/oil-power/inputs.json). The reading route and the editable sample are separate local representations. No automatic import, reconciliation, regulatory determination or posting connects them.

| Area | What to inspect |
|---|---|
| Production and shipping | Follow lot L42 through custody and shipment. Charge production cost on 1,000 bbl shipped. Exclude the retained 20 bbl. |
| Trades and instruments | Follow the D42 physical sale to North Quay and the distinct H42 cash hedge. Check that both use the same X and that the hedge receives the fixed price. |
| Risk and valuation | Inspect the earlier valuation, remaining exposure and a limit scenario. Reprice the open quantity while holding the fixed terms constant. |
| On-demand P&L | Recalculate the contribution from the two legs, customer credit and costs. Identify which input changed and compare the saved revision. |
| Customer fulfilment | Distinguish physical transfer, late recording, review, customer delivery and the separately agreed credit. |
| Regulatory observation | Inspect the timed evidence and unresolved exception. A reviewer cannot see a later record at the cutoff. |
| Adjustments subledger | Net D42 and its credit for the same customer. Trace separate obligations and holds through to the proposed corporate general ledger batch. Leave it unsent. |

## Candidate design and interaction

Use the [existing World editor](../../../build_tenants/main/design/DESIGN.md#world-builder), model registry and [interaction cases](../../../contracts/ux/REVIEW.md). Install the oil operations as a peer model. Use the existing metering operations for kW, hours and kWh, and settlement money inputs for the credit and freight. Declare the index, barrel quantities, typed ports, terms, units, bounds, signed amounts and calculations in model code. The runtime already selects a dependency closure and keeps a shared input once. Preserve that behaviour and the revision and draft formats.

In this simulation all amounts are fictional USD. D42 earns the 1,000 accepted barrels × (X + $2). Customer acceptance above the shipped quantity leaves the invoice unresolved. H42 contributes 800 × ($76 − X). Subtract the credit only from D42. Combine the receivable and H42, then deduct $60 per shipped barrel, $2,000 freight and P3 energy at $0.20/kWh. Use integer cents for money, round the charge once to the nearest cent with half cents up and keep open barrels separately. The later $500 credit is an explicit scenario input. The simulation does not infer it from an event.

The fictional strategy caps H42 at 80% of firm D42 volume, rounded down to whole barrels. Report the limit and open contract exposure separately from shipped volume and earnings. A review flag cannot change the financial inputs or approve a trade. Full cover is a what-if outside this policy.

### Try it

1. In Projects open **Oil and power**, inspect the construction and choose **Scenario** for **Shipment 42**. Inspect **Proposed ledger batch** and retrace its evidence. Use Play to explore the recorded alternatives. Follow [T-009](T-009-two-domains-one-interface.md) for the paired check.
2. For a separate editable simulation, in World Builder choose **Sample → Oil P&L**. Open **Simulation**, focus the step slider and press **End**, or use **Play**. Inspect **Net P&L** and **Open exposure**. Save the baseline and use **Use in App Builder** to pin the results in a local draft.
3. Return to the source. In **Entities** find **Index X**, choose **Edit**, set **Value** to 79 and apply changes. Replay the simulation, compare against the original, save the revision and rerun the original draft.
4. From the original, try **Pump power** at 4 kW. For the planned case use X = 74, a zero credit and the original planned quantities, costs and 5 kW. Mark an input unknown and inspect the remaining independent outputs.

| Check | Expected observation |
|---|---|
| Baseline X = 78 | D42 $80,000, H42 −$1,600, receivable $79,500, 200 bbl open, 15 kWh, contribution $15,897 |
| X = 79 alone | Contribution $16,097, a $200 change |
| Power at 4 kW alone | 12 kWh, $2.40 charge and contribution $15,897.60 |
| Accepted quantity at 900 bbl alone | Gross invoice $72,000, unchanged $60,000 cost and 200 bbl contract exposure. |
| Firm D42 volume at 900 bbl alone | Limit 720 bbl. The unchanged 800 bbl hedge needs review for 80 bbl excess. Physical shipment and earnings remain unchanged. |
| Planned inputs | Contribution $15,597 with no use of the later credit |
| Missing index or power | Withhold dependent results. Preserve open barrels. Restore the original saved input and rerun. |

## Evidence and decisions

- **evaluation_criteria** · Check formula, units, signed values, bounds, gaps, alternative prices, risk, power, independent outputs and the original pin. Check the generic editor, simulated trace and revision controls with a disposable profile.
- **proof_surface** · `tests/world-oil.test.ts`, World host checks and the [paired investigations](T-009-two-domains-one-interface.md). Identify which observations rely on supplied examples.
- **closure_law** · Reconcile the results with the seven areas, preserve open obligations, then obtain the designated evaluations and Jim’s decision.
- **non_closure_conditions** · A domain branch in the shared engine, incorrect arithmetic, unsupported claim, substituted source, modified pin, live effect or missing assessment keeps the affected outcome open.

## Local checks

The initial model probes failed on the missing sample. After separating [construction from simulation](T-011-separate-construction-and-simulation.md), additional probes first failed on an implicit strategy cap and the absence of distinct accepted volume. The [peer](../../../build_tenants/main/code/world-models/oil.ts) now declares the operations and ports. The [registry](../../../build_tenants/main/code/world-models/index.ts) loads a fresh validated copy of the scenario for **Oil P&L**. A new entity has no preset price, quantity, adjustment or hedge limit. The cap in this case is an editable input.

- The scenario file has SHA-256 `88c3510921f19a4e8f7f676f1853df7a7eb086e0fa8583e58363547e22b052a4`. The [nine model checks](../../../build_tenants/main/tests/world-oil.test.ts) passed. They include missing inputs, invalid units, excessive acceptance, the independent cover limit, negative contribution, half-cent rounding and replay of the pinned draft.
- The Executive separately reported agreement with a signed integer-cent calculation across 225 combinations of accepted volume, mark, hedge volume and pump power. Five unknown-input probes covered index, acceptance, firm volume, power and shipped volume. The only later changes to the tested scenario were two canvas positions.
- In the isolated build `671b4ed9542b`, the World and measure command `node --test --test-concurrency=3 tests/world*.test.ts tests/measure.test.ts tests/world-{host,view}.mjs` passed 68 checks. The shared host row selected the oil example, pinned the result, changed X to 79, compared the revisions, reloaded and reran the original pin. Offline Chromium at 1344 and 390 pixels showed $15,897.00 and then $15,897.60 after editing the pump to 4 kW. The unsaved runs left local storage empty.
- A separate copy with the optional shipment folder removed initially failed to compile. The registry now takes scenario records from the [declared file list](../../../examples/starters.json). The build and opening **Application structure** in offline Chromium succeeded without the shipment. In isolated checks an absent folder, malformed JSON, invalid world, mismatched identity, duplicate scenario ID and attempt to shadow a built-in sample each left the three earlier World samples available. The later private build `0562c7422278` passed 115 targeted World, measure, starter and map checks.
- These observations concern the executable sample in World Builder. Smaller screens require zoom or use of the sequence and inspector to read dense diagrams. The integrated construction and scenario checks belong to T-009 and T-011. No independent evaluation, owner decision or release is recorded here.
