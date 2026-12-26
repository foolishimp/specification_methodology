# T-028 Define the contract for one world and many readers

| Field | Value |
|---|---|
| id | T-028 |
| title | Define the contract for one world and many readers |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Prove that a new perspective can be built from existing model interfaces and one recorded history. |
| change_intent | Make one-way dependencies and four first-class uses explicit. Supply a versioned contract and failing cases before six sessions build against it. |
| change_class | `product_reprice` |
| re_entry_point | [Product boundary](../../../specification/PRODUCT.md#boundary) and [One world, many views](../../../specification/PRODUCT.md#one-world-many-views) |
| priority | First assignment |
| dependencies | [Checkpoint](../../../build_tenants/main/parallel/ROUND.md#checkpoint) at `7209ec1b0`. No capability implementation required. |
| affected_boundary | Shared examples, contract, checks and session kit. [T-019](T-019-rebuild-and-branch-from-events.md) and [T-026](T-026-play-a-system-on-the-canvas.md) retain their broader scope. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim accepted the working model, identified four first-class subjects, clarified dependency direction and asked to bound the next round on 26 December. |
| triaged_at | 2026-12-26T18:22:09+10:30 |
| created_at | 2026-12-26T18:22:09+10:30 |
| updated_at | 2026-12-26T22:50:44+10:30 |

**Current QA target** — `cea6bf4f346f3b3d6ef39fba9be351b28e0f2260`. An independent reviewer should first derive and record expectations from this ticket and the governing Product at `29a625270` before reading candidate files or either return. Use the [independent QA handoff](#independent-qa-handoff) against that new target. The [bounded repair return](#bounded-repair-return) follows the earlier evidence.

## Return one runnable contract

**target_truth.** One integration Writer can give six independent sessions the same unambiguous inputs, expected refusals and versioned public interfaces. Each session can exercise its boundary without importing another implementation.

**superseded_truth.** The [v2 cases](../../../build_tenants/main/parallel/TIME.md) and old prompts remain regression material. V2 predicts receipt in the input, and its close state can conceal whether a packet was formed. No existing consumer migrates in this experiment.

**Re-entry.** The existing hierarchy and replay rules protect identity and behaviour. They left simultaneous observations, offloading and the direction of model dependencies implicit. The [goals](../../../specification/GOALS.md#four-first-class-uses) retain the same self-hosting priority and the [intent](../../../specification/INTENT.md) still applies. Trace the clarified Product through REQ-MODEL-004, REQ-COMPOSE-002 to 005, REQ-FLOW-002, REQ-RUN-001/002 and REQ-UX-001. Record the proposed design and failure tests before changing the kit.

**Work area.** One Writer owns shared files in `build_tenants/main/parallel/` and the corresponding design and test notes. Preserve private session outputs, existing simulation runners and other Products. Use the [round guide](../../../build_tenants/main/parallel/ROUND.md) for scopes and review evidence.

## Fixed contents

1. Add `g7-v3.json` with format `multiverse.g7-flow/3` beside the earlier examples. Separate model publications, application mappings, trial inputs, commands and the resulting history. Resolve trade and mark revisions. Specify the actor, source revision, units, named clock and permitted mappings. No future receipt belongs in the plan.
2. Define stable identities for a definition, an invocation and a reference. Name the typed links for parts, realisation, producers, consumers, owners and rules. Mark which links supply computation. Exercise one path of each kind without a renderer. Distinguish semantic perspective, camera mode and state reconstructed from history. A correction to a fact and a new rule revision have different effects.
3. Define the [read](../../../build_tenants/main/parallel/ROUND.md#what-crosses-an-interface) and the event, decision and correction records. Use one ordered prefix per branch for this case. Give an explicit standpoint for the authorised record and for each participant. Reuse [Shipment 42](../../../build_tenants/main/design/PLAY.md#shipment-42-and-the-cutoff) and include small [transfer cases](../../../build_tenants/main/parallel/ROUND.md#four-first-class-uses) from the other subjects.
4. Return field-level inputs, outputs, version rejection and immutable examples for all six adapters. Keep expected answers in tests. Provide a command for the four real headless adapters and individual checks for each remaining pair of inputs and outputs. The checker must reject a constant answer, a copied plan, a substituted revision, impossible ordering, a missing cause and an answer taken from the wrong trial.
5. Update the versioned cases, guide, time note, assignments, checker, copy inventory and prompts together. Use [B-007 F1–F5](B-007-independent-qa-review-7.md) and [B-008 F4](B-008-independent-qa-review-8.md) as negative controls. Prove the platform checks run in the actual copy. Verify ticket-only edits preserve a return and material drift stops joins.

## Decision examples

Use 6 March 2026 in New York. P&L is received at 16:51. Risk valuation, recording and delivery are the declared mechanism. The queue is an unrelated control. Map the baseline receipt to 09:32 on 7 March in Sydney. Record the calculation, recording, desk visibility, controller delivery and each decision separately. Retain ordering even for equal timestamps.

| Trial | Start | Compute + record + deliver in minutes | Desk record | Controller receipt | Hard close | Separate wait rule |
|---|---|---|---|---|---|---|
| Baseline | 17:00 | 1 + 7 + 24 | 17:08 | 17:32 | Blocked | Ready 17:32 |
| Slow calculation | 17:00 | 25 + 7 + 0 | 17:32 | 17:32 | Blocked | Ready 17:32 |
| Immediate delivery | 17:00 | 1 + 7 + 0 | 17:08 | 17:08 | Blocked | Ready 17:08 |
| Restore unrelated worker earlier | 17:00 | 1 + 7 + 24 | 17:08 | 17:32 | Blocked | Ready 17:32 |
| Withhold through trial end | 17:00 | 1 + 7 + withheld | 17:08 | None | Blocked | Waiting |
| Start earlier | 16:28 | 1 + 7 + 24 | 16:36 | 17:00 | Admitted | Ready 17:00 |

These are expected answers for synthetic rules. Pin the work inputs so both starts are eligible. For the hard rule, process equal-time receipts before sealing the inbox at 17:00. Both results are mandatory. An absent one blocks the original packet and posting. Later evidence cannot reopen that decision. Under the separate wait rule the packet can become ready later. Define obligations per input. Record actual admission and consumption independently. A received P&L can remain unused. An incomplete import without a seal cannot establish absence.

## Return and stop

**evaluation_criteria.** Demonstrate the failing examples first. Run the old examples unchanged. In a disposable checkout exercise the proposed v3 cases, explain each rejection and recover a genuine local return. No implementation is required to pass the full integration proof yet.

**proof_surface.** Return the exact source commit or digests, design, cases, rejection transcript, unchanged v1/v2 checks and the scratch board report to Jim through the coordinator. Give the frozen contract and tests to independent QA. Suggested first review on 27 December 2026 ACDT with one bounded repair pass. Report unresolved work for triage at that point. Timing grants no approval.

**non_closure_conditions.** A UI-specific provider field, an inferred clock conversion, disconnected causes, a canned adapter passing as real work, a hidden dependency on the shared build, or a prompt naming v2 prevents handoff.

**closure_law.** Reconcile the return and any material review findings on that candidate. Only the shared Writer updates `round.json` to `assignable` with the matching v3 kit, lists `parallel/g7-v3.json` in every lane's sources and verifies a new board digest. Jim assigns the sessions. This milestone establishes the kit alone. [T-035](T-035-prove-one-world-without-a-screen.md) owns the joint result.

## Contract candidate returned for independent review

**26 December 2026 ACDT.** Jim authorised the start after the Mesh fit review. The coordinating client recorded its change to the integration Writer role before editing. It retained the review and Multiverse context, used deterministic checks first and targeted high effort for the coupled clock, read and disclosure rules. The client did not expose a separate effort setting. Scope covered only the shared kit, this work record and scoped local Git. There was no fresh worker dispatch or independent assessment.

- Entry and basis check at 19:47. The [design and failure plan](../../../build_tenants/main/parallel/CONTRACT.md) preceded the failing checks at 19:51. At 19:53 all six rows under both rules ran in the test model. The first combined checker ran at 19:55. The [Product Definition](../../../stdo_app_builder.json) verified against its installed basis. All eight frame routes resolved. The proposed Mesh supplied tests only.
- Base `29a625270a5663c2a7fa2dcf550628b997cd558f`. Review the 18 kit files at `422666b72ab5cd838cca1c39a46c484a45a7dc70` (parallel tree `da5e82747c2a0ea7b05621012fd6bfd9505bebdc`). The [v3 input](../../../build_tenants/main/parallel/g7-v3.json) SHA-256 is `bd34998f42b958bd10acc2f9f80e095d539a3ab2626be5b7ca4fa910b296ee54`. The local ticket commit records this subject separately.
- At entry the reference checks passed and `headless` failed with `Unknown session`. The new tests could not resolve the missing v3 module. The original two input files, prior exchange oracle and earlier tests remain byte-identical to the base. The new command runs the old assertions before v3.
- Run the [case checks](../../../build_tenants/main/parallel/CONTRACT.md#reproduction-and-scope) from the main tenant with Node 24.7.0 and Python 3.13. The reference run reproduced the 204 ms wait and 54 ms miss, all four prior cases, twelve v3 trial and rule pairs, and fifteen additional reads. The printed `--examples` stream including its final newline had SHA-256 `88954be4c6429759fb59216fc92cbc3799c50fb06e55dc291d576e732637b715`.
- The [contract tests](../../../build_tenants/main/parallel/v3.test.mjs) and [transfer tests](../../../build_tenants/main/parallel/v3-transfer.test.mjs) ran with the existing parallel and lifecycle tests. All 31 passed. The [session checks](../../../build_tenants/main/parallel/test_sessions.py) passed 12 of 12. The disposable offline build and all 351 application, server and Executive tests passed.

### Rejection transcript

The following observations are from the shared checker and controlled substitutions. The test exports never count as a capability return.

| Deliberate fault | Observed refusal and reason |
|---|---|
| Constant adapter that rejects an obsolete version | `baseline/wait returned different` for plan, history, nextVisit and scene. Platform and analysis diverged at `controller 1320`. The first output cannot answer a changed rule or role. |
| Copied plan, missing cause or impossible chronology | `simulation baseline/hard returned different history` on each change. A schedule supplies no recorded receipt. |
| Earlier unrelated P used as the delivery cause | `incorrect cause for R.in`. The risk path must point back to the desk recording. |
| Changed mark or display field in a publication | `input unavailable at start` for the substituted pin. The closed publication field comparison refused the camera. |
| Changed offset or omitted receipt mapping | `Calendar offset does not match America/New_York` and `unmapped receipt`. No conversion was inferred. |
| Crossed rule or withdrawn authority | `wrong question` and `inactive or stale grant` before the answer was accepted. |
| Headless command in an unimplemented copy | `Missing real adapters: models, simulation, platform, analysis. No substitutes.` T-035 remains open. |

### Disposable board report

The Writer archived the base into a temporary checkout, overlaid the exact kit paths, copied installed dependencies and changed only the scratch round phase to `assignable`. All 420 copied inputs and 16 controls were compared with the shared Product, allowing that one explicit phase difference. Six prepared copies issued six matching prompts. None mentioned the obsolete format. The live board stayed in the contract phase.

- Scratch baseline `b5b6dc7971b56070e82d701e0b5eacf607dc72fbffceb6978853256a3f2d4cc0`. The same Writer claimed the scratch platform row at 20:03:49. In that copy the [private checks](../../../build_tenants/main/parallel/README.md#checks-and-return) passed 31 kit and lifecycle tests, seven replay and sidecar tests, 17 offline interchange tests and TypeScript with no emit. The platform command built its own page. No shared build, live host, desktop control or Builder dispatch was used.
- At 20:07:20 the helper recorded eight files for the local reproduction report and evidence with receipt `fe31201590afdae5732130c5f56bee1d846ae283ed216bbb16ec549713fa1596`. A scratch ticket edit preserved the receipt. Appending a line to the contract stopped the join with `Shared inputs changed`. Restoring the contract yielded `joint-db3f5825521a` with the identical design report and no private return. This exercised custody only. No T-032 implementation was supplied.

### Browser regression and return

The existing headless browser suite passed 253 of 265 in its concurrent run. Ten page loads and two panel controls timed out. Running `node --test --test-concurrency=1 tests/repair.mjs tests/workspace-interchange.mjs tests/world-host.mjs` passed 55 of 56, including all twelve original failures. One different page load timed out. That test passed alone with `node --test --test-name-pattern 'UX-R1-04 Older G7' tests/repair.mjs`. No timeout, application code or browser assertion was changed. Every case passed at least once. Concurrent reliability remains open.

Writer return to Jim through the coordinator at 20:11 ACDT. The shared checks and copy rehearsal support independent review. They do not establish the six implementations. The original QA findings remain with their decision owner.

### Independent QA handoff

The manual assignment is ready for a separate reviewer. Review only the frozen candidate above against T-028, the [round brief](../../../build_tenants/main/parallel/ROUND.md#what-crosses-an-interface), B-007 F1–F5 and B-008 F4. Use a clean disposable checkout and its installed dependencies. Keep the shared candidate unchanged. Choose high effort for the interaction between ordered time, evidence and permission. Start with the deterministic checks.

1. Derive the expected trade answers from the ticket first. Try to make a forecast or an unrelated earlier cause pass for delivery. Challenge the equal-minute seal, missing mapping, lost notice, stale grant, crossed policy and a hidden successful packet.
2. Trace a standalone publication, two paths to a shared calculation and two executions. Check the four first-class uses with no example-name dispatch in a consumer. Try an independently supplied adapter and an adapter that returns the first valid result for every input.
3. In the disposable copy alone set the phase to `assignable`. Follow the [copy protocol](../../../build_tenants/main/parallel/README.md#launch-from-the-repository-root). Verify the private platform checks, all six prompts, preserved ticket-only return and blocked material drift. Record the exact digest, minimal reproduction and affected claim for each finding.

Return pass, revise or stop to Jim and the coordinator against the frozen hash. Independent review has no recorded start or receipt. T-028 remains open for reconciliation and the bounded repair pass. The shared phase remains `contracts`. Jim retains assignment and acceptance. The headless integration proof, linked player trial, live pairing and release each retain their own evidence requirements.

## Bounded repair return

**26 December 2026 ACDT.** Executive re-entry verified the unchanged kit and installed Method at 22:42. The first 16 v3 tests passed. Further mechanical probes at 22:44 exposed failures on the frozen subject. The same client ended coordination and took the existing direct local Writer assignment for the bounded repair. It retained the prior construction context. Work stayed in a disposable copy until the shared checks passed. Scope covered the kit, tests, this record and path-only local commits. High effort was targeted for coupled evidence and time checks. No independent QA interval is claimed.

**New subject.** Review `cea6bf4f346f3b3d6ef39fba9be351b28e0f2260`, parallel tree `a263ccb814ee4361ae5d631e18a3e13b9eb80d60`. The original `422666b72` remains available for reproduction. The six capability adapters remain unimplemented. The production runner, g7-v3 inputs and live assignment phase are unchanged. The two deterministic example exports matched at SHA-256 `48f872fa1f613fb2b731b06a59bd29d2141def51de1446716078df4ff7d8ed4f`. Printed operations now have distinct, reproducible request IDs.

| Failing case on the first candidate | Bounded correction and check |
|---|---|
| A two-answer navigation stub selected the camera or systems view solely from the rule. It passed all 13 checks at seed 815. | Vary camera, perspective and pin for the same permitted question under both rules. Exercise the restricted scene as well. The same isolated stub failed with `interaction camera returned different nextVisit`. A command-driven substitute passed at the same seed. |
| A changed publication revision or a path to a nonexistent parent still compiled. | Resolve the selected revisions and each G7 reference path. Keep standalone inspection independent. |
| A blocked history admitted a manufactured packet, changed audience, wrong event kind and late admission from the waiting trial. | Validate the packet, chronology, permitted fields and audience. Require an actual decision and consumption. Reject admission after the hard seal. |
| A 17:32 fact under relabelled 17:00 headers passed. A repeated latest reply could regress a confirmation. | Check the request instance, actual fact times and permitted position before application. Preserve previous confirmation on refresh failure. A historical pin remains valid. |
| Removing the cited P receipt still gave a definite blocked diagnosis. | Require evidence reachable through the permitted earlier facts. The incomplete answer now gives `unresolved`. |

The [added tests](../../../build_tenants/main/parallel/v3.test.mjs) first exposed five failures at 22:45 and two more at 22:47. All 23 v3 checks passed at 22:48. The combined parallel and lifecycle run passed 38 of 38. Session management passed 12 of 12. Earlier application and browser results retain their original scope. No new browser reliability claim follows.

**Private rehearsal.** Scratch board `2e5d42716b4b6d4c8559cbca4f3d2fdc2b791f06594315d5782b9deebc1a01b2` issued six v3 prompts. Its 420 inputs and 16 controls matched apart from the deliberate scratch phase switch. The private platform copy passed all 38 combined checks, seven replay and sidecar checks, 17 offline interchange checks and TypeScript with no emit. The four missing real adapters still stopped the headless command. The helper recorded receipt `f5b12108e08adf99cd70f5523f56df7ce1aec92ba9504d4bab66bd5d01e19305`. A ticket edit preserved it. Reader drift blocked joining and restoration produced `joint-1d6913eec25f` with the exact report.

**Return at 22:50 ACDT.** The integration Writer returns the repaired subject to Jim and the Executive. Independent QA is pending. Review the new identity using the earlier handoff procedure, preserving any findings on the earlier subject separately. Return material findings for triage. Leave session choice, acceptance and any release decision with Jim.
