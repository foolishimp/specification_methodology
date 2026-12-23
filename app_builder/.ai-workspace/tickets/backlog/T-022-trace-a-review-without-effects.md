# T-022 Trace a review without effects

| Field | Value |
|---|---|
| id | T-022 |
| title | Trace a review without effects |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Explore evidence across a review, keep two records to compare and recover the exact way back. |
| change_intent | Add a read-only Trace to both review surfaces and the project MCP tools. Bound replay to inspection actions. |
| change_class | `design_reframe` |
| re_entry_point | [Review map](../../../build_tenants/main/design/REVIEW_MAP.md) under the [interaction contract](../../../build_tenants/main/design/DESIGN.md#interaction-contract) |
| affected_boundary | [Interaction guarantees](../../../specification/requirements/UX.md), [contained experiments](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) and [inspection patterns](../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#ux-interaction-calculus) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim said “implement” after [the design challenge](T-012-conversation-to-next-multiverse.md#design-challenge-before-implementation), with “continue in parallel builds” and “attach the work to appropriate tickets”. |
| triaged_at | 2026-12-22T18:45:07+11:00 |
| created_at | 2026-12-22T18:45:07+11:00 |
| updated_at | 2026-12-23T12:16:19+11:00 |

The Executive admitted this bounded local implementation on `2740590c7130a4dc5858d2e288c1c862058d3df6` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). The working Product Definition `bd8a0bfe…` selects verified STDO 3.3.3, manifest `14b5570a…`. The Writers share a host. Managed execution stays `drafted`. Jim retains acceptance.

## What the modeller can check

**target_truth.** In a standalone or embedded review, open Trace at the selected step or one named source. Jump by list, then try the same journey with cinematic zoom. Follow the evidence, keep records, compare them and return by the path actually taken. Keep the originating review, step, focus and feedback intact.

Preview a sequence of inspections, step through it or cancel. Rewind the recorded actions and branch without losing the original. Close to discard the visit. Explicitly copy a place as JSON and paste it to resume after reopening that same review. Check the same records through MCP in project mode. Every inspection, branch and recovery must issue zero live requests.

**superseded_truth.** [Map](T-015-inspect-the-map-from-a-review.md), Play, the proposal and project formats, feedback and the frozen [fourth](../../../examples/self-evolution/project.json) and [fifth](../../../examples/self-evolution/challenge-project.json) revisions remain available unchanged. No external work, domain simulation, general automation or implicit save follows.

## Local evidence to return

- **evaluation_criteria** · Cover the [two routes](T-018-explore-a-layered-canvas.md), [event history](T-019-rebuild-and-branch-from-events.md), [effect boundary](T-020-check-executable-world-rules.md) and [queue](T-021-compose-contextual-actions.md) on the upgrade and oil examples. Start on another step. Check a source shared by different origins, reduced motion, narrow screens and keyboard return.
- **proof_surface** · [Trace design](../../../build_tenants/main/design/REVIEW_MAP.md#trace-an-inspection) with reducer, MCP and [browser checks](../../../build_tenants/main/tests/executive-trace.mjs). Record exact inputs, commands, results and unresolved gaps.
- **non_closure_conditions** · A substituted target, missed event, lost kept item or branch, silent retarget, invalid restore, changed proposal, unrequested handback or live request leaves the affected check open.
- **closure_law** · Return a reproducible candidate with the agreed checks, regressions, bounds and any outstanding decisions. Keep the [bounded Lean result](T-020-check-executable-world-rules.md#first-executable-rule) separate from integration checks, independent assessment, provider qualification, owner acceptance and release.

## Local implementation

Trace keeps a temporary visit. [Save place](../../../build_tenants/main/code/executive/README.md#trace-evidence) transfers the inspection to the same review and starting step in another viewer or a [project MCP session](../../../build_tenants/main/design/MCP.md#read-only-project-trace). Keep the project separately. The [admission rule](../../../build_tenants/main/design/TRACE_POLICY.md) assumes isolation. Verify actual navigation and host effects separately.

The Executive exercised 840 actions across the 12 reviews in the [fifth revision project](../../../examples/self-evolution/challenge-project.json). The reducer admitted 634 and refused 206 without changing the inspected state. The probe included 120 save and restore round trips. These are finite local checks.

### Candidate for review

Open the local **Open Multiverse.html** at **Where should Back take me?**. Choose **Trace** → **One record, two origins** → **Follow the layers** → **Ledger proposal**. Back twice, choose **Go straight there**, then open the same record. Check which link regains focus on Back. Repeat under **Oil and power** → **Review adjustments** with **Agree a credit** and **Ledger proposal** queued. Try the [comparison, branch and restore controls](../../../build_tenants/main/code/executive/README.md#trace-evidence).

On 22 December 2026 with Node 24.7.0 and `STDO_G7_SANDBOX` unset, `npm test` in the main tenant passed all 248 Node and server checks and 188 Chromium checks. No skips. Two builds and two 16-file kits matched. The 237 inputs, both earlier project files and all 137 previous lab files stayed intact.

| Local artifact | SHA-256 |
|---|---|
| Kit manifest · build `b3c687350475` | `8110a0779a4bb1d7c37d355c7cdc6df6d9b061b94ca27cb8e73e8207fd73c954` |
| Presented fifth revision · `35616f312337` | `45394c9d1a49bc4d1a2c79f8f64831e2b2e0bb96e85acd6e13aef89be760673f` |
| `multiverse-trace.zip` | `dce04f1b8a7786268ba103dd72b0850bb8878208f6e86493d107bd1dc2a1f392` |

The Executive checked 56 steps, 126 citations and their returns, 56 queues and 12 refused retries across all reviews, including two empty ones. The exported project was unchanged. Chromium and WebKit exercised MCP and viewer transfers in both directions, both return paths, kept records, pan and zoom, a restored branch and refusal after switching revisions. No extra requests or intercepted Storage writes appeared.

The extracted kit reproduced the exact page. Both browsers followed the two paths, compared the oil sources and restored their queue. WebKit’s offline mode blocked the file URL initially. The repeat allowed only that local page. Automated axe checks found no WCAG 2.1 A or AA violations on the embedded Trace opening, Save and Replay panels sampled. Some contrast readings elsewhere, including World Builder and 3D views, were inconclusive. Manual accessibility, independent evaluation and Jim’s decision remain open.

The [T-023 navigation log](T-023-share-a-navigation-log.md) lets the modeller describe where a visit became difficult after going back or closing Trace. The log and resumable place have separate lifetimes.

**23 December 2026.** The Trace implementation is recorded at `416581589`. Preserve both incoming routes in the [T-024 delayed-answer trial](T-024-multiverse-sidecar.md). An answer about one visit must identify its origin even when the modeller is already looking at the same item through the other route.
