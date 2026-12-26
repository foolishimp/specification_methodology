# T-032 Serve independent readers from one history

| Field | Value |
|---|---|
| id | T-032 |
| title | Serve independent readers from one history |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | A separate reader can ask for a permitted answer without advancing the simulation or mistaking stale knowledge for current state. |
| change_intent | Serve a deterministic read from pinned history, separating the knowledge of a simulated role from the caller’s actual grant. |
| change_class | `design_reframe` |
| re_entry_point | [Replay](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) and [MCP interchange](../../../build_tenants/main/design/MCP.md#workspace-interchange) |
| priority | Headless proof |
| dependencies | [T-028](T-028-one-world-contract.md) v3 contract and Jim’s assignment on that board. Join at T-035. |
| affected_boundary | Session `platform` in its [own copy](../../../build_tenants/main/parallel/README.md#write-boundaries). No shared edits or imports from peer implementations. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim’s 26 December request for a checkpoint and the next [one-world round](../../../build_tenants/main/parallel/ROUND.md). |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T18:28:12+10:30 |

**target_truth.** An isolated process can reproduce an authorised local answer, recognise an unconfirmed position and reject a stale response with no access to simulation commands.

## What to demonstrate

1. Send the same authorised question to a second local process. Compare the answer bytes at a fixed branch prefix. A request for latest resolves to a confirmed permitted position. A lost change notification or failed refresh must leave a visible last confirmation, even when there is no later event.
2. Delay responses across times, branches, trials and a fresh grant for the same role. Check question, request and current authority before returning or applying any field. A duplicate answer cannot create another fact. A withheld delivery can legitimately remain waiting through a confirmed 17:32.
3. Use the copy's offline broker and protocol checks for [B-008 F4](B-008-independent-qa-review-8.md). Reconnect paused without sharing or authority. Local Follow moves a recipient from a fixed shared origin. No reader command can step the owner. Keep private focus and camera local.

**evaluation_criteria.** Exercise the public adapter on the pinned v3 examples and the counterexample below. Compare actual reader output before, during and after the failures with the owner's event and command log. Disable a synthetic grant mid-request. No new protected answer, revealing derived label or global count may appear. Leave sensitive retention to [R07](../../../specification/requirements/DECISIONS.md#r07-what-can-still-be-proved-after-access-changes).

**non_closure_conditions.** A passive reader manufactures the missing event, a crossed reply flashes, a lost refresh looks current, or reproduction needs a live host, shared build or desktop control.

**proof_surface.** In the private tenant return `design/continuous/platform/`, `tests/continuous-platform.test.ts` and `code/simulation/continuous/platform/index.ts` with its private modules. Include the input digest, commands, observed answers and failed controls in `evidence/` and `RETURN.md`.

**closure_law.** Return through the [session helper](../../../build_tenants/main/parallel/README.md#checks-and-return) to the coordinator. Reconcile the actual adapter on the same contract at [T-035](T-035-prove-one-world-without-a-screen.md). A receipt alone proves custody. Keep the shared kit and Git untouched.
