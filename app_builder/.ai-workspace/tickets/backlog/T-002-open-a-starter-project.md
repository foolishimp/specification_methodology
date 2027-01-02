# T-002 Open a starter project

| Field | Value |
|---|---|
| id | T-002 |
| title | Open a starter project |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Let a modeller try a real investigation immediately and keep a personal copy if useful. |
| change_intent | Reduce setup before collecting feedback on Projects. |
| change_class | `requirement_reprice` |
| re_entry_point | [Create, explore and resume](../../../specification/requirements/CANVAS_FLOWS.md#phase-1-initial-requirements) |
| affected_boundary | [Stream A](../../../specification/WORKSTREAMS.md#what-each-stream-owns), Projects shelf and shared host |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim requested a working PoC to experience and separate flows that can deliver upgrades. |
| triaged_at | 2026-12-22T12:59:09+11:00 |
| created_at | 2026-12-22T12:59:09+11:00 |
| updated_at | 2026-12-22T13:08:50+11:00 |

**Local grant.** Jim’s instruction and Executive assignment MV-POC-A cover this disconnected review increment and its tests. Use the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and the [selected definition](../../../stdo_app_builder.json). Start from tenant tree `3368a5846d2306487c0bdc84f601b311c61c326d`. Managed execution contract remains `drafted`. No Builder action, migration, acceptance or release follows. The [T-001 decision](T-001-build-the-phase-1-multiverse-prototype.md#first-round-accepted) covers its own round only.

## Requirement

**Capability · target_truth.** From Projects choose an investigation by question. Open a fresh unsaved copy at the intended item, with its exact sources and return path. Save explicitly, reopen, export both files or discard the copy. Preserve every earlier copy. Refuse conflicting source content and retain local records.

**superseded_truth.** None. This adds an entry route to the [existing investigation](../../../contracts/ux/REVIEW.md#phase-1-investigation). Empty creation, choosing models, importing and recovery retain their contracts. An imported project with missing references must still report them.

## Candidate design and interaction

Extend the [Projects host](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder) with a data catalogue in `code/projects/starters/`. Bind the two STDO examples at Authority to start. Bundle the original project and model files for Project recovery, Multiverse roadmap and Parallel work. Check schemas, identities, content stamps and visits. Keep the portable formats intact. A starter key and fresh UUID identify each copy. Only a matching copy can use the bundled sources for its pinned members. Retain old revisions when upgrading a sample or expose a missing pin.

| Interaction | Expected observation |
|---|---|
| From the shelf choose a named card by pointer or keyboard | Read the question in text. Focus the selected item, report unsaved changes and preserve the trail. No write. |
| Try a conflicting local revision | Explain the refusal and keep the shelf available. An exact match remains usable. |
| Leave without saving or save and revisit | Confirm discard or explicitly save. Reopen the same view and export the matching sources. A new start has its own identity. |
| Switch theme or use a narrow viewport | Keep the cards, import and blank project controls operable with visible focus and readable text. |

Pure host messages choose the starter and request identity. The browser supplies a new identity and current shelf. Only the existing save and file commands may persist project data. Replay inputs and compare ordered commands. Navigation starts no work.

**Upgrade interface.** A owns starter data, presentation and tests. One integration change in Projects mounts Trail with the active panel and Feedback with the host. Their owners retain controls, styles and behaviour. The preview bundles the three styles and exposes a short content digest for feedback. The browser suite includes each flow. Subsequent changes within each module keep these contracts or request an integration change with a failing example. See [Upgrade one part of Projects](../../../build_tenants/main/FLOWS.md).

## Evidence and decisions

- **evaluation_criteria** · Exercise all four cards, save and restart, repeated starts, export, conflict refusal, unavailable sources, narrow and dark views, and the original Projects path.
- **proof_surface** · `tests/projects-starters.test.ts` and `tests/projects-starters.mjs` plus disconnected integration checks and observations here.
- **closure_law** · Recheck affected traces and references with zero breaches. Record the exact build, evaluations and Jim’s decision before treating the flow as accepted.
- **non_closure_conditions** · Missing checks, unresolved drift, lost or unsolicited writes, unsupported accessibility claims or absent owner decisions keep affected claims open. The [three unaided trials](../../../build_tenants/main/tests/README.md#questions-for-the-modeller) remain separate.

## Offline review copy

**22 December 2026, Sydney.** The six [starter replay checks](../../../build_tenants/main/tests/projects-starters.test.ts) first failed against the earlier host. The [browser checks](../../../build_tenants/main/tests/projects-starters.mjs) now cover all four choices by keyboard, fresh copies, restoration, exports and conflicting sources. A narrow preview exposed an overlap between Projects and Save. After adjusting the header, those controls remained separate at 320 px.

The combined build is `2d228122d1b2`. The short label identifies the compiled script, bundled styles and font. The full HTML SHA-256 is `a1168f2188c7ba152a1876705ffc37e5dc809b2522918981e362a326dcb07a76`. With `STDO_G7_SANDBOX` unset, `npm test` passed 137 Node and server checks and 125 Chromium checks, with no skips. The [joint check](../../../build_tenants/main/tests/projects-upgrade.mjs) kept a note attached to the original item through a trail jump. The earlier imported project still reported its missing sources. No additional storage writes occurred.

Under the local preview grant the Writer checked the previous process, directory and page, then replaced that process on the same browser origin at 13:07 AEDT. The [local Projects preview](http://127.0.0.1:4184/#projects) served the same HTML as the offline file and temporary listener. Same-origin GET and POST requests to the handoff route returned 404. The existing page remains open in browsers until refreshed.

**Executive observations.** A project saved by the earlier build reopened at Recorded checks with Work intake kept and both revision 1 references intact. At 1344 and 390 px all seven keyboard Back stops restored the recorded focus and list layer without writing. A draft from Authority to start remained unchanged through Parallel work, Trail, C · Evidence and a return to E · Constraints. No external requests or storage changes were observed on that route.

**Next decision.** Jim can try the examples and choose which interaction to change. The scripted checks do not settle human understanding, complete accessibility or formal evaluation. A saved copy needs access to the exact sources. Export both files before changing builds.
