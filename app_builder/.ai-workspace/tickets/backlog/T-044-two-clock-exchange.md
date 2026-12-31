# T-044 Exchange a trade and a valuation across two clocks

| Field | Value |
|---|---|
| id | T-044 |
| title | Exchange a trade and a valuation across two clocks |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Trading and P&L owners can explain the same close using independently produced evidence and identify exactly which conclusions fail when their clock mapping disappears. |
| change_intent | Compose the residual identified in the [comparison](../../feature-plan/INTAKE.md). |
| change_class | `design_reframe` |
| re_entry_point | [World model working contract](../../../specification/requirements/STDO_4.md) · [Product](../../../specification/PRODUCT.md) · [MV06](../../feature-plan/FEATURES.md#MV06) · [MV07](../../feature-plan/FEATURES.md#MV07) · [MV08](../../feature-plan/FEATURES.md#MV08) · [MV09](../../feature-plan/FEATURES.md#MV09) |
| affected_boundary | Domain author · Composition owner · Operator · Analyst |
| source_ticket | [T-009](../backlog/T-009-two-domains-one-interface.md) · [T-010](../backlog/T-010-oil-from-production-to-ledger.md) · [T-011](../backlog/T-011-separate-construction-and-simulation.md) · [T-028](../backlog/T-028-one-world-contract.md) · [T-029](../backlog/T-029-compile-models-and-bindings.md) · [T-030](../backlog/T-030-record-and-replay-one-branch.md) · [T-031](../backlog/T-031-explain-a-delay-from-evidence.md) · [T-035](../backlog/T-035-prove-one-world-without-a-screen.md) · [T-041](../completed/T-041-common-observers.md) |
| intake_source | Jim, 30 December 2026 · Consolidate the PoCs and identify capabilities lost across iterations. [Priority and scope](../../../BACKLOG.md) |
| priority | P0 |
| dependencies | [T-042](../backlog/T-042-project-exchange.md) · [T-043](../backlog/T-043-second-calculus-consumer.md) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-29T17:47:11Z |
| created_at | 2026-12-29T17:47:11Z |
| updated_at | 2026-12-29T17:47:11Z |

## Why this remains

G7 has provider boundaries, a supplied receipt, one UTC coordinate and refusal of missing mappings. A relabelled axis and the single Harbour clock cannot prove a successful exchange between independently timed producers.

[Trace the comparison](../../feature-plan/FEATURES.md) through [A16](../../feature-plan/EVOLUTION.md#A16) · [A17](../../feature-plan/EVOLUTION.md#A17) · [A18](../../feature-plan/EVOLUTION.md#A18) · [C09](../../feature-plan/EVOLUTION.md#C09) · [C10](../../feature-plan/EVOLUTION.md#C10) · [C11](../../feature-plan/EVOLUTION.md#C11) · [C12](../../feature-plan/EVOLUTION.md#C12) · [C13](../../feature-plan/EVOLUTION.md#C13) · [C14](../../feature-plan/EVOLUTION.md#C14) · [C18](../../feature-plan/EVOLUTION.md#C18) · [C19](../../feature-plan/EVOLUTION.md#C19) · [C24](../../feature-plan/EVOLUTION.md#C24) · [G01](../../feature-plan/EVOLUTION.md#G01).

**Starting conditions.** Define the synthetic trade and valuation ports now. For the integrated claim use the revision and loss contract from T-042 and the scoped computation comparison from T-043. A failed comparison restricts reuse. No live market data. Use independently pinned fixtures. B-010 blocks only a claim relying on the changed Build chain snapshot.

## Acceptance checks

1. Give each publisher its own clock, identity, local revision, currency, effective time and receipt time. Exercise a valid versioned conversion and independently check the value and deadline at both sides.
2. Remove just the conversion. Then swap units, introduce overlapping mappings and deliver a late correction. Show which amount, due date and judgement remain supported. Refuse ambiguous joins without stopping an unrelated calculation. Backdate a receipt without attestation. Unverified recorded time must leave the dependent decision unknown even if the conversion is exact.
3. Run the correction on a named branch. Recover the original by replay. Compare both producer ledgers, conversion witnesses, costs and unaffected siblings. A hidden UTC fallback or rewritten close fails.

## Evidence and decision

Two producer receipts, typed composition, exact replay and negative runs checked by an independent consumer. A single source with two time-zone labels cannot close this.

Return the original, comparison, failed controls and remaining limits here. Ask an independent reviewer to challenge the exact subject. Recheck the [working inputs](../../../contracts/stdo4/dev-l1/README.md), dependencies and existing coverage before starting. Reuse this ticket on unchanged evidence. If the earlier work suffices, record that decision here. No adoption, assignment, real effects or release follows from intake.
