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
| updated_at | 2026-12-23T12:16:19+11:00 |

First integration milestone for the Multiverse 1.0 Minimum Lovable Product. The new requirement is to keep a live exchange tied to its original subject while the modeller explores elsewhere. [Phase 1](../../../specification/GOALS.md#phase-1-discovery), Intent and Product stay unchanged. Execution is `drafted`.

## Starting point for the next session

**23 December 2026 · design ready for walkthrough.** Reopen the [two origins example](T-022-trace-a-review-without-effects.md#candidate-for-review) on the [checkpointed project](T-008-trace-the-build-chain.md#binding-checkpoint). Use [the conversation flow](T-012-conversation-to-next-multiverse.md#conversation-and-canvas) to rehearse the delayed answer below. Record whether Jim can identify A while still on B and whether Back restores B after following the answer.

Keep the existing manual route available. [Copying a log](T-023-share-a-navigation-log.md#candidate-for-review) is optional and separate from sharing the selection. A walkthrough can reveal UX problems. Live Max pairing, withdrawal during a pending reply and reconnecting without replay still need an implementation and host observations.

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

**Next action.** Walk through the delayed answer with Jim and check whether he can identify which item Max is explaining before he chooses to follow it.
