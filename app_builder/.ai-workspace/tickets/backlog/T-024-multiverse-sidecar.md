# T-024 multiverse.sidecar operational model

| Field | Value |
|---|---|
| id | T-024 |
| title | multiverse.sidecar operational model |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Talk to Max while exploring a live Multiverse canvas beside it. |
| change_intent | Share a selection with the Executive and see the evidence in the same canvas while retaining control of my view. |
| change_class | `requirement_reprice` |
| re_entry_point | [Interaction guarantees](../../../specification/requirements/UX.md) · REQ-UX-001 to REQ-UX-004 |
| affected_boundary | [Authoring by conversation](../../../specification/PRODUCT.md#authoring-by-conversation) · selection, consent, navigation and recovery |
| source_ticket | [T-012](T-012-conversation-to-next-multiverse.md) |
| intake_source | Jim asked to work “without embedding a chat” and named the “multiverse.sidecar operational model”. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-22T22:56:26+11:00 |
| created_at | 2026-12-22T22:56:26+11:00 |
| updated_at | 2026-12-23T14:40:00+11:00 |

First integration milestone for the Multiverse 1.0 Minimum Lovable Product. The new requirement is to keep a live exchange tied to its original subject while the modeller explores elsewhere. [Phase 1](../../../specification/GOALS.md#phase-1-discovery), Intent and Product stay unchanged. Execution is `drafted`.

## Starting point for the next session

**23 December 2026 · local candidate ready for a Max trial.** Follow the [pairing guide](../../../build_tenants/main/code/executive/README.md#pair-with-a-conversation). Use the [two origins example](T-022-trace-a-review-without-effects.md#candidate-for-review) and the [conversation flow](T-012-conversation-to-next-multiverse.md#conversation-and-canvas). Record whether Jim can identify A while still on B and whether Back restores B after following the answer.

Keep the existing manual route available. [Copying a log](T-023-share-a-navigation-log.md#candidate-for-review) is optional and separate from sharing the selection. Pairing, withdrawal during a pending reply and reconnecting without replay have [local evidence](#candidate-evidence). Live Max behaviour and uncoached use remain unobserved.

## Proposed operating model

**target_truth.** Max hosts the conversation. The Executive acts as `human_proxy` through Multiverse tools. The standalone browser renders the project and its evidence alongside Max. The modeller can explore freely. Multiverse needs no chat pane.

1. **Connect.** The modeller pairs one session with one open project. Show the connection and what Max can see. Keep the saved project independent of the chat.
2. **Point.** The modeller chooses what to share from a selection. Bind the question to that project, application, revision, item and incoming link. Further browsing stays local. Keep drafts and the [navigation log](T-023-share-a-navigation-log.md) private.
3. **Explain.** Max answers in conversation. Multiverse marks the cited evidence against the shared selection. If the modeller has moved on, offer a route back to the answer without moving the camera or keyboard focus.
4. **Follow.** “Show me” or **Follow** authorises one guided move. [Back](T-018-explore-a-layered-canvas.md) restores the place, zoom, selection and focus immediately before that move.
5. **Disconnect.** Withdrawing the share, changing the target revision or disconnecting stops pending replies from updating either view. Explain the interruption. Reopen the saved project, verify the revision and share again to continue. Reconnecting replays no command.

Inspection changes only the view. A requested edit produces a separate proposal. Play tests a scenario against a chosen revision. Only the owner can authorise a [Builder handoff](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build).

**superseded_truth.** The [MCP trace](../../../build_tenants/main/design/MCP.md#read-only-project-trace) and [standalone viewer](T-022-trace-a-review-without-effects.md) currently exchange a saved place manually. Keep that route and the [optional embedded review](../../../build_tenants/main/design/MCP.md#optional-display). Live pairing with Max remains unverified.

## Can I keep exploring while Max answers?

**evaluation_criteria.** Share A and ask Max “Explain this.” Move to B before the answer arrives. Max explains A and the canvas identifies A’s evidence while camera and focus stay on B. Say “Show me”, inspect A and press Back once. Recover B exactly. Repeat by keyboard with motion off.

Use the [same project](../../../examples/self-evolution/challenge-project.json) and controls twice.

| World | A | B |
|---|---|---|
| Multiverse · Where should Back take me? | Ledger proposal via Follow the layers | Ledger proposal via Go straight there |
| Oil and power · Review adjustments | Agree a credit | Ledger proposal |

**proof_surface.** Compare the [intended target](T-021-compose-contextual-actions.md), actual tool calls, cited evidence and visible state before and after each action. Repeat with a withdrawn share, changed revision and disconnection. Record the actual host and any stand-in separately.

**non_closure_conditions.** A substituted origin, unexpected camera movement, stale reply, disclosure beyond the share, implicit edit or submission, or a required copy and paste leaves the test open.

**closure_law.** Demonstrate both journeys with a paired Max session and an uncoached modeller. Return observed failures and recovery evidence for independent evaluation and Jim’s decision. A scripted demonstration alone leaves usability open.

## Local walkthrough and construction

**23 December 2026 · MV-024-W.** Jim specified the two journeys above, walkthrough followed by implementation, and directed use of the 3.3.5 Executive for model usage. The direct local grant covers a candidate and self-checks against `7c3fbe2c757bd511d1976959e31803938c612b93`, main tenant tree `b40e024cd485ad7857318c15852d0ae8ffc60be4`. The evaluation criteria, exclusions and proof surface above govern. This activation leaves managed execution drafted.

**Role and territory.** Codex leaves coordination and enters the same-session Writer role under that instruction before construction. Limit effects to this record, [interaction guarantees](../../../specification/requirements/UX.md), [UX cases](../../../contracts/ux/REVIEW.md), the main tenant's review design, tests, implementation and kit, usage notes, names, local checks and scoped Git checkpoint. Keep the frozen examples, frame, shared installations and other work intact. No child model, live Builder operation, independent judgment, acceptance or release.

**Model use.** Private 3.3.5-dev.t039.8, Executive revision 3. Use the receiving client for interaction judgment and a single Writer. Existing checks suffice for routing, replay and comparison. The local tokenizer counted 8,223 tokens across the pre-change definition, frame, T-024, UX, REVIEW_MAP and MCP. The Skill's 131,072 limit admitted those materials alone. Whole-request fit was indeterminate. The operator found no Executive assignment in the Product frame. Direct delegation was held. No supervised chat or live launch is claimed.

**Basis.** The installed reader checked Multiverse on Method 3.3.3, manifest `14b5570a16ac6060b5c75479556c4bf92899e5b3d265e6d11eba1854398df383`. The installed `stdo-sdlc-workflow` index `cd926cd0a43d4a55b286ef475861f56a745c1c0a23888f7ebed1fdc126ead530` refused query `16804dc5510d56fa962fbe0b6825a414ab4583133795a9a1d3d5825a001d2976` because this frame has no SDLC_DEFAULTS selection. Use the owning Method sections directly. No coverage claim.

**Walkthrough.** In the unchanged challenge project, both links read “inspect the shared record” and reach oil-accounts revision 1, batch. Three existing keyboard checks passed. Show the originating record by name on the notice even when both destination and relation text match. In Review adjustments the evidence for the credit explains why a missed deadline alone cannot decide an adjustment. Follow opens a temporary view. Back dismisses it over the undisturbed visit. Jim's interpretation and observed Back result remain open.

## Candidate evidence

The [design](../../../build_tenants/main/design/MCP.md#local-sidecar) binds a local stdio session to a verified file opened in one browser tab. A fresh browser acknowledgement is required for each tool read, citation and guided request. The application does not start a model. The [test guide](../../../build_tenants/main/tests/README.md#sidecar-checks) reproduces the journeys.

**Observed.** With Node 24.7.0 and the bridge unset, `npm test` in the main tenant passed 258 Node and server checks and 200 Chromium checks with no skips. The extracted kit passed eight sidecar checks in Chromium and eight in Playwright WebKit. A scripted MCP SDK client stood in for Max. The two builds of the kit agreed byte for byte.

| Journey | Evidence and return |
|---|---|
| Multiverse revision 5 | The notice identified Follow the layers over Go straight there at the same Ledger proposal. The tool followed the accounting service citation. One Back restored the direct route, pan, 120% zoom, reader scroll and canvas focus. |
| Oil and power revision B | The notice identified Agree a credit from Review adjustments while Ledger proposal stayed selected. Follow opened the commercial decision. One Back recovered the ledger, camera, reader scroll and keyboard focus on Follow. |

**Failures and recovery.** Opening a new link in the same tab originally kept the disconnected page. The viewer now restarts verification on a fresh link. After simulated network loss the server initially acknowledged an obsolete citation. A new per-request check withheld the response on loss and in-flight withdrawal. The WebKit pointer probe initially used all text in the focused dialog as its identity. The corrected check compared the actual focused element on arrival and return. Both pointer journeys passed again.

**Local artifacts.** In the tenant's ignored `dist/multiverse-lab/t024-sidecar/`, open `index.html` for the eight captured views, `evidence/` for the tool subject and comparisons and `mcp.local.json` for the checked local command. No host settings were changed. Kit manifest SHA-256 `3fa08bc0f7258571eff0aef4476a806f82fc8f3b962747c3560289be951749df`. The sibling `multiverse-t024-sidecar.zip` includes the kit, project and walkthrough, SHA-256 `535edda3f9d55a435ca43981be61d0ca6593684e8beb62af5a459db8cfbd1a31`.

**Usage and remaining decisions.** The private Executive host and Skill matched all 16 selected archive files. The pre-return check of 19 local inputs measured 49,635 tokens. The running chat's total and actual effort remain unverified. On rechecking the shared effort guidance, the remaining file comparisons and test runs needed deterministic checks only. No worker or reviewer model was launched.

**Next action.** Observe the two journeys in a paired Max session with an uncoached modeller. In particular, verify that the host waits for “Show me” and withholds a pending explanation after withdrawal. Record actual words, failures and recovery before independent evaluation and Jim's decision. A host may retain information already received. Managed execution, acceptance and release remain separate.
