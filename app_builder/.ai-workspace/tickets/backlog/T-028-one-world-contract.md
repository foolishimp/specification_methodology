# T-028 Define the contract for one world and many readers

| Field | Value |
|---|---|
| id | T-028 |
| title | Define the contract for one world and many readers |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Prove that a new perspective can be built from existing model interfaces and one recorded history. |
| change_intent | Make one-way dependencies and four first-class uses explicit. Supply a versioned contract and failing cases before six sessions build against it. |
| change_class | `product_reprice` |
| re_entry_point | [Product boundary](../../../specification/PRODUCT.md#boundary) and [One world, many views](../../../specification/PRODUCT.md#one-world-many-views) |
| priority | First assignment |
| dependencies | [Checkpoint](../../../build_tenants/main/parallel/ROUND.md#checkpoint) at `7209ec1b0`. No capability implementation required. |
| affected_boundary | Shared examples, contract, checks and session kit. [T-019](T-019-rebuild-and-branch-from-events.md) and [T-026](T-026-play-a-system-on-the-canvas.md) retain their broader scope. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim accepted the working model, identified four first-class subjects, clarified dependency direction and asked to bound the next round on 26 December. |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T18:28:12+10:30 |

## Return one runnable contract

**target_truth.** One integration Writer can give six independent sessions the same unambiguous inputs, expected refusals and versioned public interfaces. Each session can exercise its boundary without importing another implementation.

**superseded_truth.** The [v2 cases](../../../build_tenants/main/parallel/TIME.md) and old prompts remain regression material. V2 predicts receipt in the input, and its close state can conceal whether a packet was formed. No existing consumer migrates in this experiment.

**Re-entry.** The existing hierarchy and replay rules protect identity and behaviour. They left simultaneous observations, offloading and the direction of model dependencies implicit. The [goals](../../../specification/GOALS.md#four-first-class-uses) retain the same self-hosting priority and the [intent](../../../specification/INTENT.md) still applies. Trace the clarified Product through REQ-MODEL-004, REQ-COMPOSE-002 to 005, REQ-FLOW-002, REQ-RUN-001/002 and REQ-UX-001. Record the proposed design and failure tests before changing the kit.

**Work area.** One Writer owns shared files in `build_tenants/main/parallel/` and the corresponding design and test notes. Preserve private session outputs, existing simulation runners and other Products. Use the [round guide](../../../build_tenants/main/parallel/ROUND.md) for scopes and review evidence.

## Fixed contents

1. Add `g7-v3.json` with format `multiverse.g7-flow/3` beside the earlier examples. Separate model publications, application mappings, trial inputs, commands and the resulting history. Resolve trade and mark revisions. Specify the actor, source revision, units, named clock and permitted mappings. No future receipt belongs in the plan.
2. Define stable identities for a definition, an invocation and a reference. Name the typed links for parts, realisation, producers, consumers, owners and rules. Mark which links supply computation. Exercise one path of each kind without a renderer. Distinguish semantic perspective, camera mode and state reconstructed from history. A correction to a fact and a new rule revision have different effects.
3. Define the [read](../../../build_tenants/main/parallel/ROUND.md#what-crosses-an-interface) and the event, decision and correction records. Use one ordered prefix per branch for this case. Give an explicit standpoint for the authorised record and for each participant. Reuse [Shipment 42](../../../build_tenants/main/design/PLAY.md#shipment-42-and-the-cutoff) and include small [transfer cases](../../../build_tenants/main/parallel/ROUND.md#four-first-class-uses) from the other subjects.
4. Return field-level inputs, outputs, version rejection and immutable examples for all six adapters. Keep expected answers in tests. Provide a command for the four real headless adapters and individual checks for each remaining pair of inputs and outputs. The checker must reject a constant answer, a copied plan, a substituted revision, impossible ordering, a missing cause and an answer taken from the wrong trial.
5. Update the versioned cases, guide, time note, assignments, checker, copy inventory and prompts together. Use [B-007 F1–F5](B-007-independent-qa-review-7.md) and [B-008 F4](B-008-independent-qa-review-8.md) as negative controls. Prove the platform checks run in the actual copy. Verify ticket-only edits preserve a return and material drift stops joins.

## Decision examples

Use 6 March 2026 in New York. P&L is received at 16:51. Risk valuation, recording and delivery are the declared mechanism. The queue is an unrelated control. Map the baseline receipt to 09:32 on 7 March in Sydney. Record the calculation, recording, desk visibility, controller delivery and each decision separately. Retain ordering even for equal timestamps.

| Trial | Start | Compute + record + deliver in minutes | Desk record | Controller receipt | Hard close | Separate wait rule |
|---|---|---|---|---|---|---|
| Baseline | 17:00 | 1 + 7 + 24 | 17:08 | 17:32 | Blocked | Ready 17:32 |
| Slow calculation | 17:00 | 25 + 7 + 0 | 17:32 | 17:32 | Blocked | Ready 17:32 |
| Immediate delivery | 17:00 | 1 + 7 + 0 | 17:08 | 17:08 | Blocked | Ready 17:08 |
| Restore unrelated worker earlier | 17:00 | 1 + 7 + 24 | 17:08 | 17:32 | Blocked | Ready 17:32 |
| Withhold through trial end | 17:00 | 1 + 7 + withheld | 17:08 | None | Blocked | Waiting |
| Start earlier | 16:28 | 1 + 7 + 24 | 16:36 | 17:00 | Admitted | Ready 17:00 |

These are expected answers for synthetic rules. Pin the work inputs so both starts are eligible. For the hard rule, process equal-time receipts before sealing the inbox at 17:00. Both results are mandatory. An absent one blocks the original packet and posting. Later evidence cannot reopen that decision. Under the separate wait rule the packet can become ready later. Define obligations per input. Record actual admission and consumption independently. A received P&L can remain unused. An incomplete import without a seal cannot establish absence.

## Return and stop

**evaluation_criteria.** Demonstrate the failing examples first. Run the old examples unchanged. In a disposable checkout exercise the proposed v3 cases, explain each rejection and recover a genuine local return. No implementation is required to pass the full integration proof yet.

**proof_surface.** Return the exact source commit or digests, design, cases, rejection transcript, unchanged v1/v2 checks and the scratch board report to Jim through the coordinator. Give the frozen contract and tests to independent QA. Suggested first review on 27 December 2026 ACDT with one bounded repair pass. Report unresolved work for triage at that point. Timing grants no approval.

**non_closure_conditions.** A UI-specific provider field, an inferred clock conversion, disconnected causes, a canned adapter passing as real work, a hidden dependency on the shared build, or a prompt naming v2 prevents handoff.

**closure_law.** Reconcile the return and any material review findings on that candidate. Only the shared Writer updates `round.json` to `assignable` with the matching v3 kit, lists `parallel/g7-v3.json` in every lane's sources and verifies a new board digest. Jim assigns the sessions. This milestone establishes the kit alone. [T-035](T-035-prove-one-world-without-a-screen.md) owns the joint result.
