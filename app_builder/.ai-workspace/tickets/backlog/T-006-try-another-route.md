# T-006 Try another route

| Field | Value |
|---|---|
| id | T-006 |
| title | Try another route |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Let a modeller follow an investigation step by step, spot a choice and try another route while keeping the original. |
| change_intent | Add interactive playback of actual project visits in the offline prototype. |
| change_class | `requirement_reprice` |
| re_entry_point | [Play from reality](../../../specification/PRODUCT.md#play-from-reality) |
| affected_boundary | Projects → Play and replay |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim requested parallel upgrades to the working prototype and asked the parallel builds to continue. |
| triaged_at | 2026-12-22T13:48:15+11:00 |
| created_at | 2026-12-22T13:48:15+11:00 |
| updated_at | 2026-12-22T13:57:57+11:00 |

## Scope and requirement

Jim’s direction and the Executive assignment `MV-PLAY-B` cover the local playback controls, visual route and browser checks. The [Product Definition](../../../stdo_app_builder.json) and [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) govern. Start from main tenant tree `76ca95e35fe79c6a3aa2211b9dfd920e267eaf73`. The managed contract remains `drafted`. This grant leaves migration, Builder operation, acceptance and release separate.

**Capability · target_truth.** During [an investigation](../../../specification/requirements/CANVAS_FLOWS.md#phase-1-initial-requirements), let a modeller replay actual project visits from the beginning. Pause or move to any step, take a different labelled connection and continue from that point. Compare the routes, return to the original and leave with the project, position and saved record intact. Keep missing sources visible and unavailable. A person can use the same steps without motion or a pointer.

**superseded_truth.** None. [Your trail](T-003-return-to-a-visit.md) still moves the project itself. This experiment takes the step controls, preserved original and changed branch from [REQ-RUN-001](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) and applies them to a navigation trace. It cannot reconstruct a historical process, predict a domain outcome, change model semantics, adopt a shortcut or discharge the wider [joint check](../../../specification/WORKSTREAMS.md#first-joint-check).

## Design and interaction

Follow the [upgrade boundaries](../../../build_tenants/main/FLOWS.md), [keyboard contract](../../../specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) and [review procedure](../../../contracts/ux/REVIEW.md#required-design-evidence). B owns the named `Play(Panel)` component, dialog and style in `code/projects/play/`. A mounts the button and integrates the styles and tests. A and H own the pure route reducer and source resolution. C owns the embedded comparison and draft. No second project history or persistence path is introduced.

1. **Enter.** Play opens a native dialog at the first visit, paused. Use the actual ordered trail followed by the current view. Identify each visit by its position and pinned location, including repeated visits. Show the selected step, full identity and any source problem in text.
2. **Inspect.** A numbered list, step controls and a seek slider share one cursor. Only explicit Play starts timed movement. Each committed playing generation admits a single timer. Pause, navigation, hiding, comparison feedback and close cancel pending movement. Reject stale ticks. Restart goes to the first visit on the selected route.
3. **Choose.** Show the original next destination and alternatives with relationship labels and exact identities. An alternative uses only the prefix and chosen visit. It pauses there for the next choice. Label the original and branch separately, allow switching and show the comparison. Make clear that leaving ends the experiment.
4. **Exit.** Closing the inner feedback dialog returns to Play. Escape or Close on Play removes the playback session and returns keyboard focus to the launcher. No host navigation, Save, model change or external request follows.

## Evidence and limits

**evaluation_criteria.** In Project recovery, go to Project file only. Follow preserves to The saved place, then proposal to A shortcut for Back. Return to the original route and verify its actual ending. Exercise keyboard, pause, stale timers, source gaps, repeated visits, a single visit, long names, narrow layout, both themes and focus on exit.

**proof_surface.** The [offline Chromium checks](../../../build_tenants/main/tests/projects-play.mjs) inspect the [Play dialog](../../../build_tenants/main/code/projects/play/Play.tsx), its [responsive layout](../../../build_tenants/main/code/projects/play/style.css) and effects. The route owner checks the lower-level replay. The comparison owner checks its evidence and notes.

**closure_law.** Record the local build, results and limits here. Return the changed files for integrated regression and separate assessment. **non_closure_conditions.** A wrong destination, extra effect, lost origin, inaccessible route, source leak or unresolved evidence blocks the affected claim. Owner review stays open.

**Feedback prompt.** Where did your route first differ? Could you find the original ending again? When you closed Play, was the investigation where you left it?

## Local candidate check

The Writer recorded this contract and wrote the browser checks before the implementation. The earlier build lacked the Play launcher. In a temporary main tenant copy with the route and comparison modules connected, `npm run build` and `node --test tests/projects-play.mjs` on Node 24.7.0 produced build `1492a2c3fbca` and passed all five checks. The HTML SHA-256 was `5a1f35739498343439ebe95c5b57d879f40f6fcfacb03086666a8f26f8330747`.

- The Project recovery routes matched through step 5. Step 6 showed Open the project alongside The saved place. The new route continued to A shortcut for Back. Switching restored Missing evidence on the original. Closing returned focus to Play and the original Back action reached Open the project.
- Controlled callbacks covered pause, stale delivery, seek, hide, switch, close and reopen. Repeated and single visits, long titles and unavailable revisions were exercised separately. The checks observed no playback storage writes or outside requests.
- In offline Chromium the automated dialog checks reported zero axe violations. Light mode at 1280 × 780 had no inconclusive checks. Dark mode at 320 × 780 left one footer contrast check inconclusive. At that size the footer was readable in the screenshot, the computed colours gave a contrast ratio of 10.05 to 1, and all 6,902 sampled points in its text rectangles hit the footer. This targeted check leaves other browser and assistive technology combinations open.

The comparison now appears before further choices when a branch exists. Narrow screens have a Steps button to jump to the selected visit in the list. These are implementation checks on the local navigation experiment. Integrated regression, independent assessment, hands-on feedback and owner decisions remain separate.
