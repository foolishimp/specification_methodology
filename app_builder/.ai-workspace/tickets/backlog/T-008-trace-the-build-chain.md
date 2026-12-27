# T-008 Trace the build chain

| Field | Value |
|---|---|
| id | T-008 |
| title | Trace the build chain |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Answer “Can replay change a saved project?” by tracing a rule through Builder and Multiverse to code and evidence. |
| change_intent | Give the modeller a real cross-model investigation and a readable overview of its sources. |
| change_class | `requirement_reprice` |
| re_entry_point | [Trace an obligation](../../../specification/GOALS.md#phase-1-discovery) and [inspect the application](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks) |
| affected_boundary | [Projects](T-002-open-a-starter-project.md), [Play](T-005-replay-a-project-trail.md) and the [shared overview](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked to continue the parallel builds using STDO, Builder and Multiverse as the real case, including their existing code, models and dependencies. |
| triaged_at | 2026-12-22T14:22:12+11:00 |
| created_at | 2026-12-22T14:22:12+11:00 |
| updated_at | 2026-12-28T01:39:26+10:30 |

**Local grant.** The Executive assigned this disconnected increment under Jim’s direction, the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and [selected definition](../../../stdo_app_builder.json). MV-CHAIN-A/B owns the starter and overview, MV-CHAIN-C assembles and tests the project including Multiverse, and MV-CHAIN-D/F supplies the Method, Builder and shared patterns. The Writers share a host. The source is `14052d79e260997ebe75824b3711d8d84930cba2`, main tenant tree `0d99fc2bf9ec139b20f50478c72d74041930e474`. The managed contract remains `drafted`. No migration, live Builder work, independent evaluation, acceptance or release is authorised here.

## Requirement

**Capability · target_truth.** Start **The build chain**. Inspect the answer, replay the route from STDO’s effect boundary, follow the actual Builder frame to Multiverse, and compare a Play visit with an explicit Save. Distinguish the person making a choice, the program acting on it and the evidence for the result. Keep the answer conditional on the exact evidence. Show missing inputs and leave unrelated facts readable. Keep all seven model revisions reachable by keyboard at wide and narrow widths.

**superseded_truth.** None. This extends the [Phase 1 investigation](../../../contracts/ux/REVIEW.md#phase-1-investigation). The route is a guided reading order. It supplies no run history, authority to perform the steps or proof that a person completed them. [Message replay](../../../specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) checks ordered commands. Play revisits views.

**Overview evidence.** In a separate seven-model archive on build `1492a2c3fbca`, the Executive measured 11 links across models, including a repeated pair and a reverse link. At both 1344 × 860 and 390 × 860 in Chromium, only three cards were fully in the map and seven labels overlapped a card or another label. A modeller cannot reliably read the chain there. Exercise this case alongside the real example.

**Reading a visit.** The Executive found that Play showed the title and identifiers alone. Under the additional MV-CHAIN-C grant, show the active item’s basis and explanation, with an option to inspect its recorded sources in place. Withhold unsupported conclusions and leave unavailable visits clearly identified.

## Candidate design and interaction

Use the [existing Projects design](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder), project and model format 1 and ordinary import and starter controls. Pair a process model and a computation model for each system. Put [shared patterns](../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#proposed-entries) in a seventh peer model. Label interpretations and unknowns. Each item names an inspectable source. Use exact model, revision and item references for every relationship.

The [source record](../../../examples/build-chain/SOURCES.md) distinguishes code checkpoint `14052d79e`, which records Method 3.3.2 and Builder 3.3.3-dev.1, from the local working copy during a separate migration. Its installed Method is `stdo://releases/v3.3.3/` (manifest `14b5570a16ac6060b5c75479556c4bf92899e5b3d265e6d11eba1854398df383`) and its [local settings](../../../.stdo-builder/settings.json) identify Builder `3.3.3-dev.w52b.g771c83dda8`. The [graph](../../../.stdo-builder/graph.json) is byte-identical at those two observations. A frame identifies a route to read. Only a separate observation could establish actual dispatch.

Use the existing map region for an ordered set of model choices and a readable list of connections between them on larger projects. Keep the exact source and destination for each link. In Play, read the active item through the verified visit lookup. Opening source details pauses playback. Render plain text, reset the disclosure when the visit changes and leave comparison, feedback, timer identity, keyboard focus and storage contracts intact.

| Interaction | Expected observation |
|---|---|
| Open the starter and press Play | The answer remains the working selection. The first three visits show the rule, brief and frame. |
| Continue through UX routes to Keep the project intact | Visit five offers Play and Save. The original follows Play to its update, storage check and answer. |
| Open source details while playing and seek to another visit | Playback pauses. Read the evidence by keyboard on narrow and wide displays. The new step starts with its sources folded. A missing or changed revision cannot supply an explanation. |
| From UX routes inspect the section check | Verify the rule in both roles’ projections against the Method, reader, Builder and local frames. Remove an upstream pin. Withhold the projection finding and keep the independent Play finding. |
| Choose Save at visit five | Visit six changes. Follow the request to its readback. Close Play with the original selection, trail and stored record intact. Save outside Play asks to write the working project. Import can also write. |
| Withhold the storage observation | The derived answer identifies the missing role. The separate save mechanism remains inspectable. |
| Inspect the seven-model overview and list | Find each source and inspect directed, repeated and reverse links without depending on overlapping labels. Preserve ordinary focus, selection and project storage. |

## Evidence and decisions

- **evaluation_criteria** · Verify exact revisions and evidence, route continuity, reordering, missing sources, a removed binding, an alternative and a real Save. Repeat the map and keyboard checks on narrow and wide displays.
- **proof_surface** · The two example files, `tests/projects-chain.test.ts`, `tests/projects-chain.mjs`, `tests/projects-play.test.ts`, `tests/projects-play.mjs` and the [joint Play check](../../../build_tenants/main/tests/projects-play-joint.mjs).
- **closure_law** · Reconcile the source and integrated checks, obtain the designated evaluations and ask Jim to judge the investigation.
- **non_closure_conditions** · An unsupported answer, unintended write, obscured route, missing evaluation or pending owner decision keeps the affected claim open. The [T-001](T-001-build-the-phase-1-multiverse-prototype.md) trials and Phase 1 scope remain unchanged.

## Local checks

The [seven models](../../../examples/build-chain/models.json) and [guided project](../../../examples/build-chain/project.json) have SHA-256 prefixes `446cf4ccd988` and `707426543467`. The Executive checked all 40 items, 54 links including 19 across models, and 32 choices over nine visits. Reversing the model, item and link order preserved the identities, next visits and first differences.

From **UX routes**, follow **Which frames include the rule?** The [section check](../../../examples/build-chain/SOURCES.md#what-we-checked) covers 13 UX sections in each of eight projections. Three actual reader calls checked Effect membrane, State transitions and Continuation and replay. From **Keep the project intact**, try **choose Save** and inspect **Request a write** and **Confirm the save**. Following this route writes nothing. The [data tests](../../../build_tenants/main/tests/projects-chain.test.ts) separately confirm a real save of the working view and refusal of a stale write.

Before changing the interface, the Executive imported these files on `1492a2c3fbca` in five fresh Chromium and five Playwright WebKit contexts. Each browser ran the complete case and four cases with revision 2 replacing one revision 1 source. Withholding the Method rule, Method reader or Builder computation blocked the section finding alone. Withholding Multiverse computation blocked the Play finding alone. Importing the exact missing revision restored the result in each case. Only imports wrote records.

The first private build with visit explanations, `238e07d753db`, passed type checking and 32 focused checks for the example, Play, comparison and their integration. The Executive read all nine steps and branched to the section check using Chromium at 1344 px and Playwright WebKit at 390 px. Opening **Sources** by keyboard paused the real timer beyond its next tick. Changing visits folded the details. Neither action wrote data.

Automated contrast results were inconclusive for the 320 px dark footer and two rows clipped by the 1280 px scrolling list. Direct measurements gave 10.05 to 1 for the footer and 6.23 and 6.76 to 1 for the rows after scrolling into view. No sampled text was covered there. Accessibility evaluation remains open.

## Integrated preview

On 22 December 2026, [the first card](../../../build_tenants/main/FLOWS.md#follow-the-build-chain) opened a fresh copy of the investigation. The [larger overview](../../../build_tenants/main/FLOWS.md#inspect-a-larger-project) separates model choices from directed links. The [browser checks](../../../build_tenants/main/tests/projects-chain.mjs) covered the seven-model archive, repeated and reverse links, missing sources and a shortcut within a model. The new light and dark overview scans reported no violations or inconclusive results. Following Save in Play wrote nothing. Explicit Save after closing Play wrote the original once.

On build `3b9d5a265531`, the Executive checked both ends of all 54 links in Chromium at 1344 px and Playwright WebKit at 390 px. All 108 endpoints returned to their originating control via Back in each browser. Both engines also reopened four earlier projects with no storage change, checked the Sources pause and reset, tried both branches and followed the eight Back stops by keyboard across widths from 320 to 1344 px.

The first disconnected run passed 157 of 157 Node and server checks and 145 of 146 Chromium checks. The [invalid draft test](../../../build_tenants/main/tests/world-host.mjs) compared serialised storage in enumeration order. Two keys traded places on reload. All four keys and their raw strings matched. The Executive repeated the case seven times on each build and saw one reorder in 14 trials, with no writes. The revised test compares complete key and raw value pairs sorted by key and watches storage operations from reload through inspection. It passed eight separate repeats.

At 14:37 AEDT the final `npm test` with `STDO_G7_SANDBOX` unset passed all 157 Node and server checks and 146 Chromium checks, with no skips. All 129 hashed inputs remained unchanged during the run. Only the test changed between runs. Some contrast checks elsewhere, including dark Play, remained inconclusive.

Under the separate MV-CHAIN-P grant, the Writer checked the previous process, directory, command and page before replacing the local preview at 14:37:36 AEDT. The offline file, temporary listener and [Projects preview](http://127.0.0.1:4184/#projects) matched HTML SHA-256 `aca633238bb499cb0638d8af8ff47ab70e90b26237a84743b4d713a8827715fa`. The new listener ran as process 10216. Both listeners returned 404 for GET and same-origin POST to the handoff endpoint. Human trials, independent review and Jim’s acceptance remain open.

## Binding checkpoint

**23 December 2026 · B-006-F1.** A fresh Multiverse checkout of `9deb75b61db883656f3511457a95315cce5d8df7` on local `main` reproduced the files used by [the intake adapter](../../../build_tenants/main/code/executive/builder.mjs). The definition, settings, graph and registry matched all four pinned digests. The names record was current.

| File | SHA-256 |
|---|---|
| `stdo_app_builder.json` | `bd8a0bfe115f0269e273fec262aec32761345eb3e59937258c22d9190e383bd6` |
| `.stdo-builder/settings.json` | `7ef96c884529823efd834a926378d520f1d60efb89192ed26ece411384062fdd` |
| `stdo_app_builder.names.json` | `46343814c79610851364c54d35c97492fbc77253591d6b8b498b7e398abc363b` |

The [checkout checks](../../../README.md#working-in-a-checkout) verified Method 3.3.3, direct Skills, references and eight UX frames. Standalone W52B listed nine registry functions and read the backlog. A detached checkout could not resolve `refs/heads/HEAD`. The same commit on a named branch worked. In disposable copies, the [source checker](../../../scripts/check_build_chain.py) rejected the predecessor definition and settings from `76787d8a9` separately. Both checks passed again after restoring the checkpoint bytes. No Builder intake or dispatch took place.

**Separate source gap.** The project check reproduced the 14 files and eight frames from `3d04fe4ec`. At `9deb75b61` the example, bindings, Method and Builder checks passed, but the project check correctly withheld verification. The changed inputs are `COMPUTATIONAL_PATTERNS.md` at `c37033ab4`, `contracts/ux/REVIEW.md` and `Projects.tsx` at `6e2c56bc2`, and `Play.tsx` at `76787d8a9`. Before using the build chain as proof for the current source, recheck these changes against the [source record](../../../examples/build-chain/SOURCES.md#check-the-source-snapshot) and the Play and Save evidence. Preserve the historical pins.

## World models on 3.3.5

Jim requested a 3.3.5 update to the Multiverse world models. Under the [Phase 1 scope](../../../specification/GOALS.md#phase-1-discovery), the Executive routed this direct, offline increment to Writer MV-335 on the same client. The subject is `73f96912562ed53c695c135f3eebca1f3503e7b5` with the separately migrated [definition](../../../stdo_app_builder.json) SHA-256 `be92e04ba9ec37a0b31d93a524440e6b0ec84f5a4e96791166a37f25746898a9`, Method `stdo://releases/v3.3.5/` manifest `7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4` and standalone Builder W52B. The managed contract stays drafted. No dispatch, desktop control, migration of user data, change of lane, acceptance or release.

**Return to this record.** Refresh STDO investigation, The build chain and Sidecar calculus and their current readers. Recheck changed requirements, code, frames, links, the difference between visiting and saving, and the MCP handoff. Keep original observations and frozen reviews. New copies must open the current revisions. Saved copies must recover their exact sources, including evidence and the route back, or report the gap. Keep the computational patterns and the independent STDO World Model under their respective owners.

**Context.** The installed Executive checked 49,773 tokens across 22 selected inputs. High effort for tracing cross-model references and storage across versions. That check covers only the selected inputs. The running client cannot verify its own effort setting. No new client. The workflow query `b09b1045cd953906baba740ff24f7f310680083cd1876337c25402d655955b47` refused applicability because this Product has no adopted SDLC defaults. Use the installed owners directly, including WORLD_MODEL on publication, ACTIVATION on admission and reuse, and UX on the effect boundary and replay.

**Writer return · 23 December 2026.** [Revision 2](../../../examples/build-chain/SOURCES.md#what-we-checked) uses the selected Method for the library, all seven connected models, the interaction calculus and the [sidecar study](../../../examples/sidecar-calculus/README.md). The two example briefs now use distinct revisions on the current sources. The earlier review, continuation and project histories retain revision 1. Both bootstrap targets matched. All 16 source digests matched `73f969125`. The installed reader resolved 22 headings in the [probe](../../../scripts/probe_build_chain.mjs). The separate frame check resolved 26 routes across five standards. The changed-source gap above is rechecked for this candidate only. In a disposable copy the checker refused an older Play view, the previous definition, older or changed models from each starter and a damaged archived project. It passed again on restoration.

**Checks.** On Node 24.7.0 the disconnected suite passed 273 Node and service checks and 220 Chromium checks. Each earlier copy reopened and exported its original project and models. New copies opened revision 2. The MCP client saw the exact admission source on both surfaces, followed it once and lost access on withdrawal. The [study](../../../examples/sidecar-calculus/comparison.json) reproduced 245 transitions in 25 trials. These are Writer checks. No independent assessment, live assistant qualification, closure or release follows.

**Local package.** Two packs of build `85a8fabe5b93` matched byte for byte. Kit manifest SHA-256 `6f7ff064ae790124899978111748c28cb78e732d154a93a8ee891c6790037a05`. Under the ignored tenant output `dist/multiverse-lab/`, `multiverse-models-335.zip` contains the kit and three project/model pairs. The extracted kit passed all 27 sidecar checks in Chromium and all 27 in WebKit through local stdio and an MCP Apps test host. `models-335/` holds the local evidence and optional configuration for the same private browser origin on port 4190. No host configuration was installed. Independent QA can recheck the frozen kit and its source bindings. The owner retains acceptance and lane decisions.

## Bug items

**28 December 2026.** [B-010](B-010-reconcile-build-chain-ux-evidence.md) records the source change that prevents the whole-project comparison from passing. The construction basis is now STDO 3.3.6. The example publications still cite their original 3.3.5 sources. Keep their identities and the current inspection results separate.

| ID | Source | Severity | Priority and reason | Cause and owner | State | Disposition and proof to return |
|---|---|---|---|---|---|---|
| B-006-F1 | [Fable’s review](T-012-conversation-to-next-multiverse.md#fable-review-6) · B-006 §F1 | S3 | Before a clean handoff. The earlier tracked bindings differed from the inputs used locally. | Multiverse binding · T-008 | Verified locally, independent recheck open | [Binding checkpoint](#binding-checkpoint) at `9deb75b61` includes the definition, settings and names. The [new source check](#world-models-on-335) covers the later candidate separately. |
