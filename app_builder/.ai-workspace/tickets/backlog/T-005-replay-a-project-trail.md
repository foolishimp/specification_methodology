# T-005 Replay a project trail

| Field | Value |
|---|---|
| id | T-005 |
| title | Replay a project trail |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Replay an investigation, try a different route and find where the visits diverge. |
| change_intent | Let a modeller experiment with the trail without losing their place. |
| change_class | `requirement_reprice` |
| re_entry_point | [Exercise a process](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) and [resume an investigation](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks) |
| affected_boundary | [Projects and Play](../../../specification/WORKSTREAMS.md#first-joint-check), local visits and alternatives |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim requested continued parallel builds after the Play and replay proposal. |
| triaged_at | 2026-12-22T13:47:04+11:00 |
| created_at | 2026-12-22T13:47:04+11:00 |
| updated_at | 2026-12-22T13:58:16+11:00 |

**Local grant.** Jim’s instruction and Executive assignment MV-PLAY-H cover a disconnected review copy under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and [selected definition](../../../stdo_app_builder.json). The starting tenant tree is `76ca95e35fe79c6a3aa2211b9dfd920e267eaf73`. The managed execution contract remains `drafted`. No live Builder work, migration, acceptance or release follows.

## Requirement

**Capability · target_truth.** In a populated project, replay the current trail and visit in order. Pause, seek, step or restart. Choose a different model, item or labelled connection at a visit. Compare the resulting route with the original. Leave Play and find the exact working project, selection, Back trail and save state unchanged.

**superseded_truth.** None. [Trail](T-003-return-to-a-visit.md) still returns to an actual visit. Play inspects a copy. Visits show where someone went. They establish neither the action taken between visits nor elapsed time. Reconstructing [real-world events](../../../specification/PRODUCT.md#play-from-reality), simulating work and persisting alternatives remain separate.

## Candidate design and interaction

Extend the [Projects host](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder) with a keyboard-accessible Play action beside Trail. A and H own the pure playback state and navigation adapter. B owns the modal, controls and timer. Comparison reads the original and alternative views. Use the existing [module handoff](../../../build_tenants/main/FLOWS.md#return-a-checked-upgrade) for the joint build.

Take the ordered saved views and current view, keeping repeated visits. Step within a finite route. Run only on request. Give each scheduled advance an identity so a late tick after pausing, seeking or restarting cannot move the playhead. Make alternatives in memory from the prefix through the selected visit. Check the supplied choice against that point, verify the exact source pins and apply the existing navigation rules. Never infer a connection from presentation or carry later visits into a changed branch.

| Interaction | Expected observation |
|---|---|
| Open Play on Project recovery | Step from the project overview through the model overview to Missing evidence. The return path stays intact. |
| Pause or seek while running | The selected visit stays put when an old tick arrives. A new run can advance and stops at its last visit. |
| From Project file only choose the saved place | The original proceeds to Open the project. The alternative follows preserves. Keep the common prefix and show the first different visit. |
| Try a missing or changed target | Explain the gap. No replacement revision, invented result or change to other visits. |
| Close Play, use Back and reopen | Restore keyboard access. Back follows the original trail. Start a fresh replay with no writes or execution. |

## Evidence and decisions

- **evaluation_criteria** · Replay, stop, restart, repeat a visit, reject a stale tick or choice, branch from overviews and items, check missing sources and exercise keyboard use across the combined modules.
- **proof_surface** · `tests/projects-play.test.ts`, `tests/projects-play-joint.mjs`, peer checks and the disconnected suite.
- **closure_law** · Reconcile checks and references with zero breaches, record the exact integrated build, obtain the designated evaluations and Jim’s decision before acceptance.
- **non_closure_conditions** · Gaps in the evidence, changed project state, stale commands, unintended effects or outstanding decisions keep affected claims open. This example leaves the [Phase 1 limits](../../../specification/GOALS.md#scope-limit) and human trials intact.

## Review observations

Follow [Try a branch in Play](../../../build_tenants/main/FLOWS.md#try-a-branch-in-play) with the [Project recovery example](../../../examples/project-recovery/project.json). At visit five, choose **preserves**. Compare **Open the project** with **The saved place** at visit six. The [joint check](../../../build_tenants/main/tests/projects-play-joint.mjs) starts from an imported project. It verifies the note against the alternative, closes Play, uses Back and reopens the saved investigation without additional storage writes.

The Executive tried 58 one-step choices across Project recovery, Multiverse roadmap and Parallel work. There were 33 different destinations, 22 shorter routes and three full matches. The original returned intact in every case. These observations apply to those routes only.

A first [model overview check](../../../build_tenants/main/tests/projects-play.test.ts) counted 641 source reads for 640 simple items. The [route lookup](../../../build_tenants/main/code/projects/play/route.ts) now checks that source once for the overview and again for a new catalogue. The Executive measured roughly 227 ms before and 0.8 ms after on the same machine. This measures choice generation only. Derived inputs require their own evidence checks.

Two different kinds of link could initially look identical when their labels and destinations matched. The regression case now distinguishes each by direction, kind and any named input role. The **Original next** marker identifies a destination only.

## Integrated preview

**22 December 2026, Sydney.** Build `1492a2c3fbca` combines [Play controls](T-006-try-another-route.md), [comparison and feedback](T-007-compare-project-routes.md) and the route engine. From the main tenant, `npm test` with `STDO_G7_SANDBOX` unset passed 149 Node and server checks and 136 Chromium checks, with no skips. The code, test, example and configuration inputs matched their pre-run hashes.

The Executive reopened four earlier projects at 1344 and 390 px, checked Play and Back focus and observed no storage changes. The Executive also checked timer pause and feedback with the real browser clock, then branched at 320, 390 and 1366 px. In a separate Balcony example two items shared a title across revisions 11 and 12. Rejoining retained the difference at step four. Changing revision 11 blocked comparison at step three without substituting revision 12.

The dark 320 px footer scan was inconclusive. The controls Writer measured a contrast ratio of 10.05 to 1 there. Complete accessibility evaluation remains open.

Under the separate preview grant, the Writer verified the previous listener and page before replacing the local preview at 13:58 AEDT. The offline file, temporary listener and [Projects preview](http://127.0.0.1:4184/#projects) matched HTML SHA-256 `5a1f35739498343439ebe95c5b57d879f40f6fcfacb03086666a8f26f8330747`. Same-origin GET and POST requests to the handoff endpoint returned 404. Jim can try the route and decide what to change next.
