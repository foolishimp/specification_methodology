# T-004 Capture feedback in Projects

| Field | Value |
|---|---|
| id | T-004 |
| title | Capture feedback in Projects |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Let a modeller give feedback while exploring Projects and paste it into the current chat. |
| change_intent | Keep an observation tied to its original view and example revision across navigation. |
| change_class | `requirement_reprice` |
| re_entry_point | [Project interaction](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) in [Phase 1 discovery](../../../specification/GOALS.md#phase-1-discovery). |
| affected_boundary | Main tenant, Projects only, [C and E](../../../specification/WORKSTREAMS.md#what-each-stream-owns). |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked for feedback on the working PoC and separately upgradable modules. Local Writer grant MV-POC-C. |
| triaged_at | 2026-12-22T13:00:08+11:00 |
| created_at | 2026-12-22T13:00:08+11:00 |
| updated_at | 2026-12-22T13:07:07+11:00 |

## Requirement and trial

**target_truth.** Choose **Feedback** on the shelf or in a project. Describe what worked, what confused you or what to change. Review the exact plain text. Choose **Copy feedback** and paste into the chat yourself. A note is a personal observation. It grants no authority to adopt a requirement.

**superseded_truth.** None. Keep project navigation and persistence unchanged.

- Preserve the starting view, project ID, map or list, model ID, revision and selected item when present. Show a missing source as unavailable. Exclude search text, paths, model content and unrelated items. Include only a validated build label and the details shown in the preview.
- Keep one draft in this tab until cleared or reloaded. On return from another view, flag the earlier context and let the modeller clear the draft to start here.
- Support keyboard entry, Escape, visible focus and return to the opener in both themes at narrow widths. No project shortcut runs inside the dialog. If the clipboard refuses or is absent, select the preview for manual copying.

## Module and proof

The [Projects host](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder) supplies read-only `Host` to `Feedback({s})` on shelf and project. Keep the interface and scoped styles in `code/projects/feedback/`. Read only the optional twelve-digit hexadecimal `multiverse-build` label from the local preview. A missing label leaves the build unidentified. A module version identifies the note format.

React and TypeScript follow the existing [UX contract](../../../contracts/ux/REVIEW.md#required-design-evidence). The view emits open, edit, clear, close, select and copy messages. A pure update retains the draft, selects commands and correlates clipboard outcomes. Only the browser boundary manages dialog focus, selection and an explicitly requested clipboard write. No network, persistent storage, automatic retry, project mutation or Builder access.

**evaluation_criteria** · Replay the draft without effects. Test [navigation](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks), privacy, successful and refused copy, and keyboard recovery.

**proof_surface** · [Draft checks](../../../build_tenants/main/tests/projects-feedback.test.ts) and [offline interactions](../../../build_tenants/main/tests/projects-feedback.mjs) exercise the [Feedback module](../../../build_tenants/main/code/projects/feedback/Feedback.tsx).

**closure_law** · Retain results and the build identifier. Recheck integration and references, then ask Jim to try it and record his decision.

**non_closure_conditions** · A retargeted note, hidden content, unsolicited write, inaccessible fallback or outstanding decision keeps the trial open.

Jim authorised this offline candidate under the [Product Definition](../../../stdo_app_builder.json) and [project frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). The managed execution contract remains `drafted`. [T-001 acceptance](T-001-build-the-phase-1-multiverse-prototype.md#first-round-accepted) covers the earlier round at tenant tree `3368a5846d2306487c0bdc84f601b311c61c326d`. Independent review, owner evaluation and release remain separate.

## Local result

A temporary offline build labelled `2d228122d1b2` passed type checking, four state checks and three Chromium checks. The copied preview included the build and the exact item. Ctrl+S and Ctrl+K left focus in the note. Escape restored the trigger. Clipboard doubles covered success, denial and absence. The dialog had no reported axe violations at 320 px dark and 390 px light.

In a separate scripted check at 320, 390, 800 and 1344 px, a note on Missing evidence kept its references after returning two visits and opening another starter. Clear draft switched to the new context. No stored project was created. Real device copy, unaided use and the final integrated build still need evaluation.
