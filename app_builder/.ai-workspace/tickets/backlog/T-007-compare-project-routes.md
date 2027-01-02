# T-007 Compare project routes

| Field | Value |
|---|---|
| id | T-007 |
| title | Compare project routes |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Find the first different destination in a replay and describe it to someone else. |
| change_intent | Compare the visits in the original and a branch. Keep feedback attached to the observed step. |
| change_class | `design_reframe` |
| re_entry_point | [Projects design](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder) for [T-005 replay](T-005-replay-a-project-trail.md) and [T-006 controls](T-006-try-another-route.md) |
| affected_boundary | [Projects](../../../build_tenants/main/FLOWS.md), replay comparison and [Feedback](T-004-capture-feedback-in-projects.md) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim requested continued parallel builds. C and E own comparison and feedback under MV-PLAY-C. |
| triaged_at | 2026-12-22T13:49:06+11:00 |
| created_at | 2026-12-22T13:49:06+11:00 |
| updated_at | 2026-12-22T13:56:51+11:00 |

## Requirement

**target_truth** · From **Project recovery** in Play, reach **Project file only** at step 5. Follow **preserves** to **The saved place**. Show five shared steps, then put **Open the project** and **The saved place** together at step 6. Following another link preserves this first difference. These are visited destinations. Actual system outcomes remain unknown.

**superseded_truth** · None. Apply [first divergence](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) to [project visits](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks). An earlier end or an unavailable source leaves a separate explanation. Never infer another visit.

## Design and interaction

- The [replay state](../../../build_tenants/main/code/projects/play/route.ts) supplies both paths. Compare the trail and current view in order by exact model, revision and item. Distinguish the project and model overviews. Ignore presentation, search text, zoom and focus. Check source availability before comparing a visit.
- `Compare` reads the active host and replay. Show the first difference by step, route name and identity, stacked on small screens. A shared title cannot establish identity.
- Opening **Feedback** pauses replay. Show the selected route, step and destination, any first difference and the build label. The same tab keeps one draft across Play and Projects. Escape restores focus to the opener. Copy requires a separate action. Retain the [UX effect boundary](../../../contracts/ux/REVIEW.md#required-design-evidence) and issue no save, submission or network request.

## Checks

**evaluation_criteria** · Test repeated and equally named visits, a matching path, a shorter branch, missing and changed sources and keyboard feedback on both routes. Check the original remains unchanged.

**proof_surface** · [Comparison checks](../../../build_tenants/main/tests/projects-compare.test.ts) and [offline interactions](../../../build_tenants/main/tests/projects-compare.mjs) in the main tenant. Recheck the existing Feedback tests.

**closure_law** · Retain observations and the candidate label. Recheck integration and references and obtain Jim’s decision.

**non_closure_conditions** · False agreement, premature divergence, lost focus, a misdirected note, unintended writes or missing evaluations keep the claim open.

The [project frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and [Product Definition](../../../stdo_app_builder.json) apply. This is an offline candidate based on tenant tree `76ca95e35fe79c6a3aa2211b9dfd920e267eaf73`. The managed execution contract remains `drafted`. No acceptance or release follows.

## Local result

On 22 December the temporary offline build `7fc6319c1f8c` passed the five comparison checks, five comparison browser checks, seven Feedback checks and fourteen replay and integration checks. At 320 px both destinations were visible above the next choices. The note kept the step 6 difference after continuing to step 7, switching routes and closing Play. Opening a note paused playback. Escape restored focus. No project changes or network requests followed.

The comparison scan reported no axe violations at 320 and 1280 px. A separate nested dialog scan left contrast inconclusive on the privacy and status text and the copy button. Computed colours on opaque backgrounds gave at least 6.24 to 1 on those elements at 800 px light and 8.01 to 1 at 320 px dark. Clipboard tests used a substitute. Real device and modeller checks remain open.
