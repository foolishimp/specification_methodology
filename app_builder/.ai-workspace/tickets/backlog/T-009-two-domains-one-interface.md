# T-009 Two domains, one interface

| Field | Value |
|---|---|
| id | T-009 |
| title | Two domains, one interface |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Explore the real build chain and a fictional oil application with the same project controls. |
| change_intent | Keep subject matter in model data and catch changes that depend on one featured example. |
| change_class | `requirement_reprice` |
| re_entry_point | [Product boundary](../../../specification/PRODUCT.md#boundary), [domain measures](../../../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) and the proposed [paired check](../../../specification/requirements/CANVAS_FLOWS.md#check-both-cases-after-a-shared-change) |
| affected_boundary | [Project investigation](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks), [starters](T-002-open-a-starter-project.md), [Play](T-005-replay-a-project-trail.md) and [the build chain](T-008-trace-the-build-chain.md) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked for both real and synthetic cases to be worked on together so that neither gets a hard-coded interface. He requested parallel builds and the tickets needed for them. |
| triaged_at | 2026-12-22T14:45:31+11:00 |
| created_at | 2026-12-22T14:45:31+11:00 |
| updated_at | 2026-12-22T15:09:11+11:00 |

**Local grant.** The Executive assigned the disconnected increment under Jim’s instruction, the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and the verified [Product Definition](../../../stdo_app_builder.json) on Method 3.3.3. Source `3d04fe4ec46379c78e6239015715c78263d8a23f` starts at main tenant tree `d5f8d0a554476597c7a2a8d903a8c99b8562c944`. The starter, example and cross-domain checks have separate Writers on the same host. MV-PAIR-C/E owns this record, the guide and common checks. Managed admission stays `drafted`. Live Builder operations, migration, independent evaluation, owner answers and release remain outside this grant.

## Requirement

**Constraint · target_truth.** Show **The build chain** and **Oil and power** together in Projects, identifying the real case and the synthetic exercise. Make the next subject inspectable by importing its model and project files. A modeller should use the same controls to follow evidence, identify an input, try another route, return to the original, save and resume. A missing source blocks only claims that need it. Keep prior projects and private starter sources separate.

**superseded_truth.** None. The [delivery cutoff](../../../specification/requirements/USE_CASES.md#when-was-the-oil-delivered) and [meter calculation](../../../specification/requirements/USE_CASES.md#one-framework-three-measures) are worked examples. Source data supplies the events, units, rules and results. Play follows a reading route. This increment leaves calculation, unit compatibility, simulated events, application authoring and independent transfer to their respective checks.

## Candidate design and interaction

Use the [Projects contract](../../../build_tenants/main/design/DESIGN.md#projects-in-world-builder) and [investigation cases](../../../contracts/ux/REVIEW.md#phase-1-investigation). The shelf reads questions and provenance from data and builds its previews from the actual visits. Model owners provide revision 1 data in the same file formats. No renderer or navigation rule may dispatch by case, subject, title, label or unit. A named role connects a claim to its exact supplier. A declared basis and evidence explain what can be relied on.

Use the same state changes, Play controls, storage commands and receipts for both designs, the separate shipment record and a test-only archive with different names, keys and revisions. Supply all four after the build through Import JSON. Keep the archive unregistered. Compare readings against the supplied files, including the selected revision, original route, first divergence and missing source. Check keyboard return and focus under the [interaction rules](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent).

The [extended oil case](T-010-oil-from-production-to-ledger.md) adds production, fulfilment, control and finance records. A larger overview needs room to read every card. Let the model grid scroll when the next row would no longer fit at a readable size. Keep the connections and keyboard return path accessible regardless of the number of models.

Jim clarified that a particular shipment quantity belongs inside the application. [T-011](T-011-separate-construction-and-simulation.md) separates the reusable construction from the simulation. MV-APP-C pairs two independently validated projects in the [catalogue](../../../examples/starters.json). A copy keeps the binding identity in its project ID. Check the exact design members, record and registered sample inputs before offering **Scenario**. Keep ordinary imports independent. A failure of this optional binding leaves the design usable.

| Action | Expected observation |
|---|---|
| Open either card | See its question, working selection and evidence. A fresh copy stays unsaved. |
| Open Play, choose a visit and inspect Sources | The same controls show the relevant explanation and source. An alternative leaves the original record intact. |
| Trace a rule or decision | Compare Play with Save, or Hedge policy with Open exposure. The first changed visit belongs to the chosen branch. |
| Open Scenario on the paired construction | Inspect the supplied record, try different inputs and return to the same control. The design retains its own search, visits and export. |
| Follow a named input and use Back | Return to the same item and control. Saving and reopening preserve the chosen view without altering another record. |
| Withhold a source and offer a newer namesake | The dependent claim stays hidden. A separate answer remains readable. Restore the exact revision and recover the claim. |
| Import the unfamiliar archive | Repeat the route and evidence checks without changing the installed page or registering a domain. |

## Evidence and decisions

- **evaluation_criteria** · Exercise these cases together on future changes to Projects, including shelf presentation, navigation, storage and replay. Keep missing and changed inputs visible as failures of the affected claim.
- **proof_surface** · Starter checks, `tests/projects-oil-power.test.ts`, `tests/projects-portability.test.ts`, `tests/projects-portability.mjs`, the existing chain checks and the disconnected suite.
- **closure_law** · Reconcile the example evidence and integrated results with the affected requirements, then obtain the designated evaluations and Jim’s decision.
- **non_closure_conditions** · A domain-specific branch, an unsupported conclusion, a substituted source, unintended storage change or missing evaluation keeps the affected result open. The [coverage limits](../../../build_tenants/main/design/COVERAGE.md#project-investigation) and [first build decision](../../../specification/requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build) still apply.

## Local observations

The Executive imported the three [example pairs](../../../build_tenants/main/FLOWS.md#compare-two-designs) in reverse model, item and link order on the earlier build `3b9d5a265531`. Chromium at 1344 px and Playwright WebKit at 390 px each passed 40 visits, 50 source checks and 37 Back focus returns. Only imports wrote. Replacing each source in turn with a later revision produced 446 expected outcomes against a separate traversal of the supporting links.

| Case | Model and project SHA-256 prefixes | Withheld | Still supported |
|---|---|---:|---:|
| The build chain | `446cf4ccd988` · `707426543467` | 6 | 8 |
| Oil and power | `19658f951535` · `3b4906a5ccca` | 35 | 61 |
| Shipment 42 | `409b289fec25` · `65e23b15ad7d` | 100 | 236 |

The shared browser journey also used a museum archive with new names, identifiers and revisions. On desktop and phone it followed the same missing input, recovery, branch, Save, reopen and Back checks. The registration check paired two unrelated examples without a calculation sample. A separate check rejected a self-link, unsafe folder and absent record while opening the design.

In private builds, changing the registered index input from 78 to 79 withheld the scenario on the previous saved copy. A new copy could open the changed sample. Removing the input file or the entire record left both designs readable with Scenario unavailable. Restoring the original files recovered the binding. Saved bytes stayed unchanged throughout.

## Integrated check

On 22 December 2026 at 15:08 Sydney time, MV-PAIR-I ran `npm test` with `STDO_G7_SANDBOX` unset. All 194 Node checks, one disconnected server check and 156 Chromium checks passed without skips. All 152 input hashes matched before and after. They cover code, tests, examples, package files, TypeScript configuration and local Product and Builder bindings. The large project checks included the 12-model shipment. At 1280 and 320 px the keyboard trial changed the index, inspected the calculation and returned to the application without a storage call.

Build `0562c7422278` produced HTML SHA-256 `96ad590fc7f2b7be694e945bafc17d7e5e139d8f83b941c7a264c90550035f03`. MV-PAIR-P verified identical bytes in a temporary loopback preview, then replaced the verified prior listener at `127.0.0.1:4184`. At 15:09 the new listener served those same bytes. Both previews returned 404 for GET and POST to `/api/handoff`.

On the served page the Executive repeated the nine build chain and eleven design visits in Chromium at 1344 × 862 and Playwright WebKit in dark mode at 390 × 844. Each browser passed 24 source checks and 18 Back returns and reopened five older projects. The simulation, calculation and record stayed separate from design search, history and the eight-model export. Only explicit Save wrote.

Contrast checks remained inconclusive on some surfaces, including dark playback. These observations cover the local candidate. They leave human trials, independent portability under G7, formal evaluation, acceptance and release open.
