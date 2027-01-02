# T-003 Return to a visit

| Field | Value |
|---|---|
| id | T-003 |
| title | Return to a visit |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Let a modeller recognise and return to an earlier visit, even on a route that visits the same item twice. |
| change_intent | Make the existing project trail navigable in the local prototype. |
| change_class | `design_reframe` |
| re_entry_point | [Projects in World Builder](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder) |
| source_ticket | [T-001 first round](T-001-build-the-phase-1-multiverse-prototype.md#first-round-accepted) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| affected_boundary | World Builder → Projects → Your trail |
| intake_source | Jim requested separate flows that deliver upgradable parts of the local prototype for hands-on feedback. |
| triaged_at | 2026-12-22T12:58:53+11:00 |
| created_at | 2026-12-22T12:58:53+11:00 |
| updated_at | 2026-12-22T13:06:26+11:00 |

## Local scope

Jim’s direct request and the Executive’s bounded Writer assignment `MV-POC-B` cover this ticket, a navigation action, the trail component and its focused tests. The [Product Definition](../../../stdo_app_builder.json) and [project frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) govern. Start from the first round’s main tenant tree `3368a5846d2306487c0bdc84f601b311c61c326d`. The managed execution contract remains `drafted`. Acceptance of that round does not cover this increment.

**Requirement.** In [flows 2, 4 and 7](../../../specification/requirements/CANVAS_FLOWS.md), a modeller can recognise an earlier search or selection and retrace the actual path in one action. [REQ-UX-001](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) already requires the same return context. Only the way to get there changes. The prototype uses the existing project format and Back behaviour. The separate shortcut hypothesis in the [first joint check](../../../specification/WORKSTREAMS.md#first-joint-check) remains open.

## Design and interaction

The [two cooperating streams](../../../specification/WORKSTREAMS.md#what-each-stream-owns) share the existing typed project view. B supplies the timeline and the return operation. A mounts it inside the existing dialog and owns the host, focus interpreter, build entry and test registration. Future changes to the timeline stay inside `code/projects/trail/` behind the named `Trail(Panel)` export and its stylesheet. The sole navigation reducer in `code/projects/state.ts` owns the new message. No secondary history or storage format is needed.

- **Open.** Your trail replaces the passive list with the current location and its earlier visits, most recent first. Only earlier visits are buttons. Show the number of steps back, layer, location identity, revision and any query. Explain that later visits leave the trail. With no previous visit, show how to start one.
- **Choose.** On click or keyboard activation, send `close` and `navigate` with `{type:'retrace', steps}` together. The destination is the position in the trail, independent of the title or item ID. A positive integer within the trail restores that entire view and keeps just the preceding visits. Reject invalid distances without changing the project. Back remains a one-step return.
- **Resume.** Preserve kept items, membership and the confirmed record. The host restores the chosen focus and scroll position. If a reference cannot resolve, identify the blocked visit and focus its explanation. Keep the intended location for recovery. Escape closes without navigating. Only the existing explicit Save can change the stored project.

## Evidence and decisions

| Contract field | Check |
|---|---|
| target_truth | Choosing a visit matches that many Back actions, including focus, selection, query, layer, list scroll, pan, zoom and remaining trail. |
| superseded_truth | The passive list shows visits but requires repeated Back actions to reach one. |
| evaluation_criteria | Compare every distance on a repeated route. Try invalid distances, unavailable and conflicting revisions, Escape, keyboard activation and a narrow screen in light and dark themes. Confirm the accessible destination and absence of writes on return. |
| proof_surface | [Reducer and host replay](../../../build_tenants/main/tests/projects-trail.test.ts), [offline browser checks](../../../build_tenants/main/tests/projects-trail.mjs) and the [interaction contract](../../../contracts/ux/REVIEW.md#phase-1-investigation). |
| closure_law | Retain focused results here. Check integrated regressions and zero reference breaches, obtain applicable assessments and ask Jim to try the integrated build. |
| non_closure_conditions | A wrong visit, leaked replacement content, lost context, extra effect, unresolved evidence or outstanding decision keeps the claim open. |

**Feedback prompt.** Find the same item twice by different routes. Can you tell which visit came from search and return to it? Did the change to your trail match what you expected?

## Local candidate check

On 22 December the Writer recorded the return contract here and wrote both tests before changing the reducer and dialog. Two replay checks failed on the first round. The browser found no buttons for three visits to the same item. The [timeline](../../../build_tenants/main/code/projects/trail/Trail.tsx) and its [stylesheet](../../../build_tenants/main/code/projects/trail/style.css) now use the [shared Back transition](../../../build_tenants/main/code/projects/state.ts) for any valid distance.

In a temporary copy of the main tenant with the other flows mounted, Node 24.7.0 ran `npm run build` then `node --test tests/projects-trail.test.ts tests/projects-trail.mjs`. All three replay checks and four offline Chromium checks passed. The temporary HTML had SHA-256 `a1168f2188c7ba152a1876705ffc37e5dc809b2522918981e362a326dcb07a76`.

- Each of four return distances restored the expected view and remaining trail. Replay covered invalid steps, missing and changed sources, recovery, kept references and focus commands.
- The browser restored the selected map at 125% and offset (48, −48), followed Back to a list scrolled 72 pixels, and recovered search on a separate return. A conflicting revision showed the unavailable location. The checks observed no storage method writes after setup or external requests.
- The dialog had zero axe violations and zero inconclusive results at 1280 pixels in light mode and 360 pixels in dark mode. Additional temporary runs checked the layout at 320 and 640 pixels. This covers emulated sizes and automated checks only.

These are Writer checks on a local candidate. The final integrated suite, independent assessment, managed admission, owner acceptance and release decisions remain separate.
