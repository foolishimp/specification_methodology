# T-046 Restore private multi-pane work across users and changed grants

| Field | Value |
|---|---|
| id | T-046 |
| title | Restore private multi-pane work across users and changed grants |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Two people can reopen the same evolving project with independent HUDs, histories, cameras, grades of detail and pinned layouts while current access is checked anew. |
| change_intent | Compose the residual identified in the [comparison](../../feature-plan/INTAKE.md). |
| change_class | `design_reframe` |
| re_entry_point | [World model working contract](../../../specification/requirements/STDO_4.md) · [Product](../../../specification/PRODUCT.md) · [MV03](../../feature-plan/FEATURES.md#MV03) · [MV10](../../feature-plan/FEATURES.md#MV10) · [MV12](../../feature-plan/FEATURES.md#MV12) · [MV14](../../feature-plan/FEATURES.md#MV14) · [MV15](../../feature-plan/FEATURES.md#MV15) |
| affected_boundary | Project member · Observer · Player · Viewer · Workspace owner |
| source_ticket | [T-024](../backlog/T-024-multiverse-sidecar.md) · [T-025](../backlog/T-025-project-and-personal-memory.md) · [T-032](../backlog/T-032-serve-independent-readers.md) · [T-033](../backlog/T-033-link-and-pin-visits.md) · [T-036](../backlog/T-036-compare-linked-views-in-play.md) · [T-038](../backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) · [T-040](../completed/T-040-viewport-history.md) · [T-041](../completed/T-041-common-observers.md) · [B-008](../backlog/B-008-independent-qa-review-8.md) |
| intake_source | Jim, 30 December 2026 · Consolidate the PoCs and identify capabilities lost across iterations. [Priority and scope](../../../BACKLOG.md) |
| priority | P0 |
| dependencies | [B-008](../backlog/B-008-independent-qa-review-8.md) · [T-025](../backlog/T-025-project-and-personal-memory.md) · [T-033](../backlog/T-033-link-and-pin-visits.md) · [T-038](../backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) · [T-045](../backlog/T-045-branching-observations.md) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-29T17:47:11Z |
| created_at | 2026-12-29T17:47:11Z |
| updated_at | 2026-12-29T17:47:11Z |

## Why this remains

T-025 restores personal places. T-040 persists a single profile with splits. T-041 separates trusted in-memory observers. Their restart under changed grants on a shared, running editor is unproved.

[Trace the comparison](../../feature-plan/FEATURES.md) through [B17](../../feature-plan/EVOLUTION.md#B17) · [B18](../../feature-plan/EVOLUTION.md#B18) · [B19](../../feature-plan/EVOLUTION.md#B19) · [B20](../../feature-plan/EVOLUTION.md#B20) · [C15](../../feature-plan/EVOLUTION.md#C15) · [C16](../../feature-plan/EVOLUTION.md#C16) · [C20](../../feature-plan/EVOLUTION.md#C20) · [C22](../../feature-plan/EVOLUTION.md#C22) · [E03](../../feature-plan/EVOLUTION.md#E03) · [E04](../../feature-plan/EVOLUTION.md#E04) · [G01](../../feature-plan/EVOLUTION.md#G01).

**Starting conditions.** Compare storage and permission lifetimes on synthetic profiles now. Reuse T-025 failure handling and T-033 links. Require T-038 editor reads and T-045 answers for the integrated demonstration. Resolve applicable B-008 findings first.

## Acceptance checks

1. Give Ada two views of the original and one of a branch. Give Ben a separate layout. Split and drag, navigate, close, recover by category and optionally label a prior pin. Keep unlinked views independent.
2. Link only the subject. Restart the two durable stores under changed grants and revision. Verify every restored address is freshly resolved. Own the no-authority-on-recall check. Consume the T-038 stale editor reply result and T-045 withheld-claim result separately.
3. Corrupt one history, deny storage and forget one profile. Compare the unaffected profile and zero-reader machine hashes. A moved peer camera, private answer after revocation or implicit run on recall fails.

## Evidence and decision

Retain two isolated durable stores, redacted readbacks, source hashes and a repeat after restart. Distinct tabs, mock principals alone or single-profile recovery are insufficient.

Return the original, comparison, failed controls and remaining limits here. Ask an independent reviewer to challenge the exact subject. Recheck the [working inputs](../../../contracts/stdo4/dev-l1/README.md), dependencies and existing coverage before starting. Reuse this ticket on unchanged evidence. If the earlier work suffices, record that decision here. No adoption, assignment, real effects or release follows from intake.
