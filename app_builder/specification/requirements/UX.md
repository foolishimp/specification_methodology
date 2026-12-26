# Interaction guarantees

## REQ-UX-001 Keep both views consistent

- **Status** Active
- **Category** Constraint / Guarantee

People can finish the task they started, abandon it safely or see what prevents them from continuing. From every reachable state, show a meaningful next action, a safe exit or a clear end with the result visible. Explain what is kept and what can still be reversed.

On the [shared canvas](../PRODUCT.md#one-canvas-for-both-workspaces), support overview and direct search without an application. Show the current model, revision, selection and path. Let the modeller keep chosen items in context while following named relationships, operation inputs and evidence. Distinguish descriptive relationships from bindings that supply a computation. On return restore the originating path, selection, canvas position, zoom and keyboard focus.

Opening a feature subsystem retains that context. Showing or hiding a requirements or computational requirements overlay leaves the underlying obligations, bindings and results unchanged. A rule edit requires a separate authorised action, a new revision and reassessment of affected results and build readiness.

Save the [canvas skin](../PRODUCT.md#skins-for-the-infinite-canvas) with the project view. Keep personal display preferences local. Bind widget icons to stable category identities so a renamed category keeps its icon and a namesake can have a different one. Switching or restoring a skin preserves pan, zoom, selection, kept items, focus, trail and any paused run. It leaves categories, status, visibility, authority and inputs unchanged and starts no work.

**Resume** restores [my place in this project](DELIVERY.md#who-remembers-what) across restarts. Recover the active model or application, exact revision, selection, incoming link, Back trail, kept items, pan, zoom, layer, panels, scroll and keyboard focus. Keeping an item in view cannot change which model revision an application uses. With no personal place, use the project's declared opening view or overview. If the saved location is unavailable, explain the gap, preserve [permitted references](DECISIONS.md#r07-what-can-still-be-proved-after-access-changes) for recovery and offer the overview.

**Share view** previews the exact perspective, references and intended audience. Let me cancel, name and share it, revisit it, update it or retire it when authorised. Opening someone else's view is a visit. One Back returns to my preceding position. Keep my private trail and bookmarks out of the shared view. Sharing a selection with the assistant remains a separate choice.

Opening an algorithm from a process in App Builder must reveal the same identified model revision in World Builder and a return path to the selected step. Show confirmed changes consistently wherever the changed record is used. Consumers pinned to an earlier revision retain it and can inspect the difference. Distinguish local navigation, unsaved drafts, pending actions and confirmed records. Only an admitted typed action on the owning contract can change a record. Missing authority, a stale revision, an invalid payload or an absent action must leave it unchanged and explain the next available step.

When a shared operation is reached through more than one hierarchy, keep the current path visible. Explain whether a proposed edit changes this view, a use of the operation or its published source. Show affected consumers before an authorised change. Restoring focus after navigation must not reissue a consequential command.

Open the same working Multiverse workspace in a browser and beside the conversation. Begin with Projects on a conversation launch. Let me create, resume or import a project, visit either builder or deliberately open a review. Leave examples unselected. Explain what the host supports and how to continue locally if pairing fails. I can share from a project canvas without first creating an application. Access to the workspace alone discloses no selection.

In [conversation](../PRODUCT.md#authoring-by-conversation), pair one session with one verified project. Show what the assistant can see. Share only the chosen item, its cited evidence and the identifiers needed to distinguish the project, application, revision and incoming link. Keep later browsing, feedback drafts, saved places and logs private. Let the person keep exploring. A reply identifies the original visit even when the same item is open by another route. Receiving it leaves the camera, current selection and keyboard focus alone.

Each explicit “Show me” or Follow may open the cited evidence once. One Back recovers the visit immediately before following, including the current path, camera, zoom, panel, scroll and focus. While the share remains active, let the person revisit the citation locally without renewing the assistant's permission. Inspection authorises no edit, execution or submission.

In [linked panes](../PRODUCT.md#one-world-many-views), show which selection and time each pane follows or pins. Keep a historical pin distinct from a live view awaiting confirmation. Preserve the path when changing perspective and the selection when changing scale. A delayed answer for another visit, trial or permission must never change even one visible label, count or focus target. A saved layout restores no permission. Check the same journey by keyboard, without motion and in an ordered text view.

## REQ-UX-002 Recover interrupted actions

- **Status** Active
- **Category** Constraint / Guarantee

For every consequential action show the subject and the action's identity. Distinguish confirmed completion, confirmed absence of effect and unknown completion. Correlate late results to the original request. On interruption or an ambiguous result, restore the pending item and consult the owner before retrying or starting dependent work. If ownership cannot be established, keep the action unresolved. Never substitute an optimistic local result for that observation.

Withdrawal, target revision change or disconnection ends a pending share. Explain what stopped, reject late answers and moves, and require a fresh share after reconnecting to a verified project. Never replay a command on reconnect. A person can still inspect the project independently of the session.

Help people return to the last project location within the available privacy and access limits. Explain what is remembered and how to forget it. Keep the current project usable until a replacement has been verified and chosen. Let people cancel, recover from a changed or unavailable file, or close the project without modifying its source. Opening the project locally must remain possible when pairing fails.

Before forgetting, show exactly which shortcut, preference, bookmark or private place will be removed and what will remain. Allow cancellation. Report the actual result. Restarting or closing a stale tab must not recreate forgotten state. A fresh deliberate choice may remember it again.

## REQ-UX-003 Operate without a pointer

- **Status** Active
- **Category** Capability

Every action, including connecting steps, inspecting evidence, comparing runs and responding to STDO Builder, must work from the keyboard. Provide a structured reading order and a list equivalent for spatial flows. Give controls accessible names and visible focus. Announce changes and blocking reasons in text, move focus predictably on navigation and restore it on return. Use WCAG AA contrast and never use colour alone to convey state.

Announce the item and the route with the answer. Keep sharing, withdrawal, following, return and disconnection available by keyboard with motion off.

Let people choose or remove the background and icons by keyboard. Keep names, categories and status available in text. Use a plain background or a labelled widget if artwork is missing, contrast fails or a category is unknown. Keep the item reachable in the list.

## REQ-UX-004 Prove interaction behaviour

- **Status** Active
- **Category** Verification

For both surfaces, replay representative successful, refused, interrupted, resumed and superseded interactions from the declared initial state. Check the final view state and the complete ordered commands, including the absence of a command on refusal. Supply time, identities and responses as inputs. Demonstrate keyboard completion, focus recovery and source traceability for the [trade scenarios](TRADE.md). Independent evaluation of design and behaviour remains separate from these examples.

For every new or changed interaction, [walk each reachable outcome](../../contracts/ux/REVIEW.md#completing-an-interaction) from the person's starting point. Show how they finish, leave or continue from there, what they retain or lose, and the actual effects.

For [two people using one project](../../contracts/ux/REVIEW.md#two-people-one-project), verify isolation, explicit sharing, restart, failed writes and selective forgetting. Compare actual exports and commands as well as the views people see.

For the [sidecar journeys](../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md), compare the intended visit, actual disclosure, evidence, intervening navigation and exact return. Include identical destinations reached through different links. Separate host and uncoached modeller observations from scripted checks.

Ask modellers to identify the world, find an agreement in the overview and follow it to the reviewer. Try a plain view, the background alone, category icons alone and both together. Record what they recognise, time to the correct choice, mistakes and hesitation. While Play is paused, switch skins and make one icon unavailable. Verify the same event, view position, keyboard route and available actions, with no change to run inputs or results.
