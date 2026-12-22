# T-021 Compose contextual actions

| Field | Value |
|---|---|
| id | T-021 |
| title | Compose contextual actions |
| type | spike |
| ticket_category | ordinary |
| status | backlog |
| goal | Predict what an instruction will do across pointer, keyboard and conversation. |
| change_intent | Challenge one visible queue across two domains and three input routes. |
| change_class | `design_reframe` |
| re_entry_point | [Interaction contract](../../../build_tenants/main/design/DESIGN.md#interaction-contract) |
| affected_boundary | [UX interaction calculus](../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#ux-interaction-calculus) and [interaction proof](../../../specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) |
| intake_source | Jim’s “ux method -> ux interaction calculus as you suggested above” and contextual queue discussion. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-22T17:42:56+11:00 |
| created_at | 2026-12-22T17:42:56+11:00 |
| updated_at | 2026-12-22T17:44:34+11:00 |

## What did I ask to happen?

Open [the project](../../../examples/self-evolution/project.json) at [self-evolution revision 4](../../../examples/self-evolution/interaction.json) (`83998f53ef06`), step `interaction`. The [recorded comparison](../../../examples/self-evolution/SOURCES.md#revision-4) covers selection and inspection. Conversation and queues remain proposals. [UX calculus revision 1](../../../examples/self-evolution/interaction-model.json) specialises the computational calculus for Multiverse.

Try **Select → Inspect evidence → Compare alternatives** twice. Compare the Multiverse upgrade with its baseline, then compare holding a disputed oil batch with setting one line aside. Neither case permits submission.

Preview the actor, mode, receiver, target revision, relation, rules, permission and effect of each step. Try Jim’s Supreme Commander-inspired idea. Left-click selects, Ctrl/Cmd-click extends the selection, right-click takes a visible, unambiguous safe default and Shift-click appends to the preview. Offer choices when ambiguous, named keyboard controls, conversation and cancellation before dispatch. These bindings are hypotheses.

## When must the queue pause?

- Move focus from the upgrade to oil. Inspect must still address the original target. Now revise that target, change the evidence link or withdraw permission. Recheck before Inspect and stop. Never silently substitute a match.
- Lose a reply. Hold dependent actions until the owner resolves that exact request. Keep Back for visits, Undo for drafts, Rewind for playback and Branch for a different future.
- Have an independent reviewer compare all six traces. Within each case, matching conditions must give the same domain result and ordered commands, including zero submissions. Keep route provenance. Check each route’s focus and feedback separately.

Bring the traces and first mismatch to Jim for a focused follow-up ticket or an explicit stop. [T-012](T-012-conversation-to-next-multiverse.md) coordinates. [T-017](T-017-develop-a-requirement-into-a-flow.md) holds the observations. Discussion only. Execution stays `drafted`. Goals, intent, Product, requirements and release scope stand.
