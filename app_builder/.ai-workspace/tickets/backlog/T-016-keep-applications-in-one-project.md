# T-016 Keep applications in one project

| Field | Value |
|---|---|
| id | T-016 |
| title | Keep applications in one project |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Reopen several application proposals and their world models as one named project. |
| change_intent | Keep alternatives and unfinished work for each application together across browser and assistant sessions. |
| change_class | `requirement_reprice` |
| re_entry_point | [REQ-BUILD-003](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) |
| affected_boundary | [Multiverse projects](../../../specification/PRODUCT.md#multiverse-projects) and [shared project state](../../../build_tenants/main/design/DESIGN.md#proposed-shared-canvas-and-project-state) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked “i think Multiverse needs its own project format to retain a project state, that may contain multiple world models and apps within a project”. |
| triaged_at | 2026-12-22T16:38:21+11:00 |
| created_at | 2026-12-22T16:38:21+11:00 |
| updated_at | 2026-12-22T17:42:15+11:00 |

The Executive assigned this local increment on `5f04f6415005fdfc5f557d00e05af096ce41e885` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). Managed execution stays `drafted`. Jim retains judgement.

The native `stdo-work` handoffs MV16-D, MV16-E and MV16-U share a Codex host. The Executive verified the working Product Definition `bd8a0bfe…` and Method 3.3.3 manifest `14b5570a…`. The matching Purpose Context catalogue `stdo-sdlc-workflow`, purpose `sdlc-workflow/1`, index `cd926cd0a43d4a55b286ef475861f56a745c1c0a23888f7ebed1fdc126ead530` remains unassessed. The project frame leaves its default projection unselected. The native owners govern these construction checks. They establish no context coverage or independent assessment.

## Requirement

**Constraint · target_truth.** Create a named project. Add existing world models and complete application histories. Save one versioned file explicitly. Reopen it without chat history or a model library. Resume the active application and each application’s own branch, step, shared note, draft wording, open decisions and exact sources. A project can also be empty or hold only models.

**superseded_truth.** [T-014](T-014-resume-a-proposal-after-restart.md) carries one proposal history. [T-015](T-015-inspect-the-map-from-a-review.md) explores its sources. Keep both usable. Show which applications use a shared revision. A different revision remains a separate choice.

## Predecessor

The previous kit prepared [this proposal](../../../examples/one-project/SOURCES.md) as `0ff0d525e8b79cd3384ccb5c5d2455ae3d1e1a463f0cdb5e180f69ce0ecf1dad`. The command line and MCP over stdio returned Jim’s request, five steps and eight citations. The kit could reopen individual histories. It had no project tool.

In Chromium and WebKit the Executive reopened the embedded review and oil histories at their saved steps. Opening a combined project file failed and left oil B intact. No browser storage writes or external requests were observed.

## Local proof

1. Use the [preserved kit](../../../examples/one-project/SOURCES.md) to describe this change. Bring it together with another application sharing a source, the oil alternatives and a separately added world model.
2. Change only the chosen step of one application. Return to the oil decision at B and compare A. Verify the other applications and their earlier decisions, sources and open drafts have stayed intact.
3. Export and reopen in a fresh browser, command line and MCP client. Verify selections and branch identities. Save a different application as active. Also try an empty project, a model alone and an unrelated application.
4. Refuse a conflicting source at the same pin, an ambiguous application, a stale correction or a damaged history. Keep the previous work intact. Withhold unresolved evidence. A Builder receipt still belongs only to its exact original.

In the local preview, **Projects → Assistant workspace** opens [Multiverse and oil](../../../build_tenants/main/FLOWS.md#keep-several-applications-together). The command `present --project` carries the whole checked file into an offline page. Verify the active step on opening, then change a draft and explicitly download a copy. The page and the input remain unchanged.

- **evaluation_criteria** · Match the exported project and each application’s retained and changed records against the selected inputs. Compare both successful and refused actions.
- **proof_surface** · [One project](../../../build_tenants/main/design/ONE_PROJECT.md), the portable example, browser checks and command line and MCP readback.
- **closure_law** · Demonstrate that a change in one application survives a restart with the others intact. Return evidence for evaluation.
- **non_closure_conditions** · A lost branch, implicit substitution, leaked feedback, unrequested write or invented authority keeps the affected check open. No automatic save, ticket, run, approval or release.

## Construction evidence

An earlier private build made applications with the same title, revision and outcome look identical. The updated [application picker](../../../build_tenants/main/code/executive/embed/host.tsx), cards and citation links show IDs where titles coincide. The [browser check](../../../build_tenants/main/tests/executive-project.mjs) follows one use and returns to the other application. The Executive distinguished the two in Chromium and WebKit and checked four surfaces at 36 widths from 320 to 1380 px.

In separate construction checks, 24 alternating edits across four applications retained every earlier review and each unaffected history. Verification rejected 144 damaged inputs, including changes to inactive applications. The [fourth application](T-017-develop-a-requirement-into-a-flow.md) uses the same project sources.

## Candidate for review

Build `050afcb49c80` passed 235 Node and server checks and 181 Chromium checks with no skips. The 326 monitored inputs stayed stable. The kit manifest SHA-256 is `d2e406fc61010adcc2589f0ed57116b311c916ddd2b221da62860107c57cf221`.

Extract `multiverse-project.zip` and open **Open Multiverse.html**. It starts at **Compare both versions**. Both [sample files](../../../examples/one-project/SOURCES.md#reproduce-the-complete-project) open in the assistant workspace. The extracted kit reproduced the page byte for byte. ZIP SHA-256 is `dcedacb1641dcc41c27e73047c0db303854f79c910babd342e9a317bd838dedd`.

The Executive transferred the project between Chromium and WebKit in both directions through the command line and MCP. The unfinished shared note, other application’s step and oil B survived. The private oil note stayed out of the export. The standalone page restored the selected step, played the flow and reopened the oil alternatives without changing their content.

A fresh assistant with only the kit and four-application file recovered the active step, original request, assumptions, open decision and three exact sources. It found the other use of `stdo-ux` revision 1 item `proof` in `embed-review` step `return`. The full command line response ran to about 788 lines. Its index names model consumers. Finding the exact item took further scoped reads.

The Executive checked the project, expanded sources, fourth flow and **Changes** at 1376 px in light mode and 346 px in dark mode. Automated checks reported no violations. All 19 uncertain contrast results passed when retested in view. Manual accessibility, other surfaces, provider qualification and owner judgement remain open. No new Builder action, acceptance or release followed.

## Five applications

The [portable project](../../../examples/self-evolution/project.json) has SHA-256 `5dcc047c37611b2ed168124652781b3706a00e21b4bb2dc483391daec0f89905`. It contains five applications, eleven reviews and sixteen source revisions. The kit reproduced it by [adding a source and revising the fifth application](../../../examples/self-evolution/SOURCES.md#revision-4). The four earlier histories and all three earlier reviews of `self-evolution` matched their inputs. The export resumed revision 4 at `interaction`. See [map and return checks](T-015-inspect-the-map-from-a-review.md#return-from-the-interaction-map).

## Bug items

| ID | Source | Severity | Priority and reason | Cause and owner | State | Disposition and proof to return |
|---|---|---|---|---|---|---|
| B-006-F3 | [Fable’s review](T-012-conversation-to-next-multiverse.md#fable-review-6) · B-006 §F3 | S5 | Before relying on imported identity. The legacy `multiverse.project/1` member check guards against accidental drift. A match alone cannot establish original content. | Transfer assurance · T-016 project owner with [T-001](T-001-build-the-phase-1-multiverse-prototype.md#evidence-for-closing-phase-1) | open | The concern remains untested. Check v1 import with unchanged, changed and missing members. Return the user-visible limit or evidence for a stronger claim. Keep this separate from the v2 proposal histories above. |
