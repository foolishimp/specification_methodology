# B-010 Reconcile the Build chain UX evidence

| Field | Value |
|---|---|
| id | B-010 |
| title | Reconcile the Build chain UX evidence |
| type | bug |
| ticket_category | ordinary |
| status | backlog |
| goal | Distinguish the published T-025 source snapshot from checks of the current linked-pane requirements. |
| change_intent | Recover a reproducible whole-project comparison while preserving the earlier publications and their evidence. |
| change_class | `design_reframe` |
| re_entry_point | [Build chain sources](../../../examples/build-chain/SOURCES.md) and [interaction guarantees](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) |
| affected_boundary | Multiverse source provenance checks and the live comparison command in [T-008](T-008-trace-the-build-chain.md) |
| intake_source | Jim’s clean restart request and the [T-037 investigation](T-037-build-and-run-apps-on-one-canvas.md#testing-a-running-project-and-bounded-reads) |
| priority | Before relying on the whole-project comparison or republishing examples |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-28T01:38:05+10:30 |
| created_at | 2026-12-28T01:38:05+10:30 |
| updated_at | 2026-12-28T01:38:05+10:30 |

## Reproduce

From the repository root run `. scripts/stdo-env.sh`, then `cd app_builder` and `python3.13 -IB scripts/check_build_chain.py`. The [checker](../../../scripts/check_build_chain.py) exits 1 with `UNVERIFIED project changed specification/requirements/UX.md`. The [full probe](../../../scripts/probe_build_chain.mjs) depends on that check.

On 28 December the definition, Builder settings, W52B sources, installed Method and retained example checks passed. Comparing all 22 files selected by the named-views snapshot found one difference. Commit `29a625270` added the linked-pane paragraph. The prior file has SHA-256 `18bcc274cfb92f07ea2db0c8586a2c6b3a46d13e2f6b94f1ae2ab67baabcdde6`. The file after that commit has SHA-256 `b85d684382d1ff2d29778630f9b22d71293e9e2503ba7f7cc9d42e8d8e55211b`. This predates the 3.3.6 migration. T-037 uses a narrower verified input set and draws no whole-project conclusion.

## Required evidence

Reproduce the earlier check on its own sources. Decide which claims the added pin, stale-reply, recovery, keyboard and text obligations affect. Give a current comparison its own complete input set and rerun affected checks. Demonstrate that a mixed snapshot or a further unknown change is refused. Keep earlier digests and publications intact. A hash replacement alone cannot establish the new claims. Return the evidence here before any broader assertion.
