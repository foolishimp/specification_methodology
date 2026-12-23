# Multiverse capability map
<a id="what-the-g7-preview-demonstrates"></a>

Use the [main tenant checks](../tests/README.md) to reproduce the local cases. Each row identifies a test of part of the obligation and what still needs evidence. The [first demonstration](../../../specification/GOALS.md#first-demonstration) is a milestone. All 30 [requirements](../../../specification/requirements/README.md) and 15 [interaction cases](../../../contracts/ux/REVIEW.md) remain in scope under [R16](../../../specification/requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build).

## World Builder

The [editor](../tests/world-view.mjs) tests a model on its own. The [workspace checks](../tests/world-host.mjs) save a revision, use its selected results in a draft, edit the source and reopen the original result. Layout changes have their own comparison. A damaged record limits writing while verified records remain available.

The [world editor](../code/world-view.tsx) offers search, navigation along data connections, layers and a simulation stepper. These cover part of the [proposed canvas](DESIGN.md#proposed-shared-canvas-and-project-state). Pins and history in the separate [G7 Explorer](../tests/explorer.mjs) leave the editor’s context and return journey unproved. Browser records alone establish no Multiverse project format.

### Project investigation

**P0 recovery.** [T-025](../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md) extends REQ-BUILD-003 and REQ-UX-001 to 004. For application Trace, the [restart checks](../tests/sidecar-recovery.mjs) exercise two isolated browser profiles, a clean recipient, fresh MCP processes, exact routes, camera, reader, Back and selective forgetting. [Storage replay](../tests/sidecar-memory.test.ts) checks failures and uncertain outcomes. A dedicated browser address is required for durable recall.

For model projects, [file and storage checks](../tests/project-views.test.ts) distinguish a portable project from a private copy and an application history. [Interchange checks](../tests/workspace-interchange.mjs) cover preview, cancellation, transfer, Back, retirement and the absence of a conversation share. [Fresh import](../tests/projects-starters.mjs) starts at overview and keeps named views after a local save. [Personal and shared views](DESIGN.md#personal-and-shared-views) still needs the [two-person walkthrough](../../../contracts/ux/REVIEW.md#two-people-one-project), separate bookmark and preference management, legacy migration and shared views for application Trace.

[Projects](DESIGN.md#projects-in-world-builder) is a local T-001 candidate for exploring read-only model revisions. [Navigation and storage checks](../tests/projects.test.ts) cover identity, missing mappings, view recovery and conflicts. [Sample checks](../tests/projects-examples.test.ts) distinguish observations from missing inputs. [Host replay](../tests/projects-host.test.ts) and the [browser journey](../tests/projects.mjs) exercise commands, focus, restart and file transfer.

These checks cover parts of the [first pass](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks). The [unaided trials](../tests/README.md#project-review), independent transfer after build freeze, full accessibility evaluation and Jim’s decision remain open. Projects has separate storage from the editor and App Builder. Shared authoring, application membership, run history and workflow bindings still need evidence.

[T-016](../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md) covers a different part of the [portable project](ONE_PROJECT.md). The reference host and assistant can carry complete proposal histories and source revisions in a selected file. The [project checks](../tests/executive-project.test.ts) distinguish shared pins, conflicting content and per-application drafts. Shared editing across both workspaces, general run history and recovery of unsaved work remain open.

[T-017](../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md) takes a request with no steps into a proposed flow. [Changes](../tests/executive-view.mjs) compares responsibilities, order, sources, checks and constraints across revisions. The person retains the adoption decision.

### Measure portability

The [three examples](../../../specification/requirements/USE_CASES.md#one-framework-three-measures) supply their own fields, calculations and units. Electrical energy changes from 15 to 12 kWh, throughput from 60 to 50 pieces/h and the G7 payable from $4,250 to $4,500. [Model tests](../tests/measure.test.ts) also exercise a user-defined measure, a separate operation and unavailable revisions.

## Requirements
<a id="inspect-propose-and-compare-models"></a><a id="compose-an-application-and-follow-shared-work"></a><a id="choose-resources-participants-and-rules"></a><a id="run-compare-and-recover"></a><a id="review-a-build-and-return-to-the-project"></a><a id="operate-both-surfaces"></a>

| Requirement | Local evidence | Outstanding proof |
|---|---|---|
| [REQ-MODEL-001](../../../specification/requirements/MODELS.md#req-model-001-discover-and-inspect) | [Inspect a claim, source and named links.](../tests/world-view.mjs) | Restricted evidence and purpose-specific access. Recover requirements and distinguish lineage, authority, realisation and verification by revision. |
| [REQ-MODEL-002](../../../specification/requirements/MODELS.md#req-model-002-propose-and-compare-revisions) | [Save, compare and reopen an earlier model.](../tests/world-host.mjs) | Define or infer a category from examples and exceptions. Submit a proposal to its owner. |
| [REQ-MODEL-003](../../../specification/requirements/MODELS.md#req-model-003-respect-model-authority) | [Refuse invalid pins and keep proposals local.](../tests/replay.test.ts) | Check owner confirmation and permitted use on each operation. |
| [REQ-MODEL-004](../../../specification/requirements/MODELS.md#req-model-004-keep-consumer-choices-explicit) | [Compare one pin and migrate a copy without changing other inputs.](../tests/repair.mjs) | Withdraw a source and identify affected consumers and reviews. |
| [REQ-MODEL-005](../../../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) | [The same editor contract supports three measures. Reject an incompatible unit even with matching labels.](../tests/measure.test.ts) | Verify independent publication, substitutions and controlled migration. |
| [REQ-FLOW-001](../../../specification/requirements/APPLICATION.md#req-flow-001-define-an-application) | [Develop a requirement into a proposed flow](ONE_PROJECT.md#develop-a-flow). [Reopen incomplete work and rerun a draft pinned to selected outputs.](../tests/world-storage.test.ts) | Trace retained, adapted and new requirements into a general multi-model application with incomplete mappings. |
| [REQ-FLOW-002](../../../specification/requirements/APPLICATION.md#req-flow-002-validate-the-meaning-of-connections) | [Missing ports, unit mismatches and cycles block only affected results.](../tests/world.test.ts) | Validate conversions, multiplicity, timing, loss and permission. |
| [REQ-COMPOSE-001](../../../specification/requirements/COMPOSITION.md#req-compose-001-select-peers-by-behaviour) | [Bind declared input and output kinds independently of display names.](../tests/measure.test.ts) | Reclassify a model and revalidate a substitute without repinning. |
| [REQ-COMPOSE-002](../../../specification/requirements/COMPOSITION.md#req-compose-002-apply-a-hierarchy) | [Switch hierarchy and return to the same step without new work.](../tests/replay.test.ts) | Save new groups and track rule, authority and cost changes. |
| [REQ-COMPOSE-003](../../../specification/requirements/COMPOSITION.md#req-compose-003-define-and-reuse-a-combined-operation) | [Join a price view and date view on one confirmed delivery.](../tests/canvas.test.ts) | Publish a general operation, expand it and compare its effects on reuse. |
| [REQ-COMPOSE-004](../../../specification/requirements/COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects) | [Trace both branches to the same record.](../tests/manager.mjs) | Distinguish repeated calls from references and allocate scarce capacity. |
| [REQ-COMPOSE-005](../../../specification/requirements/COMPOSITION.md#req-compose-005-bound-repetition-and-preserve-evidence) | [Detect cycles and withhold undated decisions.](../tests/world.test.ts) | Bound stateful repetition and retain unfinished obligations. |
| [REQ-COMPOSE-006](../../../specification/requirements/COMPOSITION.md#req-compose-006-govern-nested-changes) | [A changed source leaves its earlier consumer pinned.](../tests/world-storage.test.ts) | Propagate a withdrawal through nested parents. |
| [REQ-COMPOSE-007](../../../specification/requirements/COMPOSITION.md#req-compose-007-demonstrate-the-distinctions) | [Follow a shared input through both hierarchies and compare a copy.](../tests/browser.mjs) | Repeat across consumers with changed work and policy. |
| [REQ-COMPUTE-001](../../../specification/requirements/APPLICATION.md#req-compute-001-overlay-computational-requirements) | [Vary worker and memory limits independently of a calculation.](../tests/trade.test.ts) | Revisioned per-step overrides, incompatible units and unknown limits. |
| [REQ-COMPUTE-002](../../../specification/requirements/APPLICATION.md#req-compute-002-compare-realisations) | [Compare normal and degraded capacity against a deadline.](../tests/trade.test.ts) | Verify cost, actual target capacity and later runtime measurements. |
| [REQ-COMPUTE-003](../../../specification/requirements/APPLICATION.md#req-compute-003-combine-human-and-machine-work) | [Compare human and service handovers, waits and refusal.](../tests/trade.test.ts) | Validate workload, competence and delegated authority. Compare observed work with the proposed computation and carry the findings into a successor. |
| [REQ-OVERLAY-001](../../../specification/requirements/APPLICATION.md#req-overlay-001-apply-an-owned-rule) | [Reveal the conflict between recovery access and approval.](../tests/trade.test.ts) | Resolve competing owned policies and show precedence. |
| [REQ-OVERLAY-002](../../../specification/requirements/APPLICATION.md#req-overlay-002-account-for-consequences) | [Denied recovery access leaves an explicit unresolved result.](../tests/repair.mjs) | Account for recursive obligations, shared costs and attestations. |
| [REQ-RISK-001](../../../specification/requirements/COMPOSITION.md#req-risk-001-assess-and-reassess-exposure) | [Compare reviewer absence, a substitute and uncertain authority.](../tests/trade.test.ts) | Reassess independent exposures across commitments after a confirmed response. |
| [REQ-RUN-001](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) | [Select a result, step, pause, reset and reject stale playback ticks.](../tests/canvas.test.ts) | Exercise the full path on arbitrary authored application revisions. Compare animation and text while tracing a wait to its cause and back. |
| [REQ-RUN-002](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | [Replay pinned results and isolate altered records.](../tests/world-storage.test.ts) | Verify every clock, response and effect boundary across restarts. |
| [REQ-RUN-003](../../../specification/requirements/DELIVERY.md#req-run-003-explain-progress-and-interruption) | [Distinguish queueing, lock retention and circular waiting.](../tests/trade.test.ts) | Vary the scheduler and show a timeout without a cycle. |
| [REQ-BUILD-001](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) | [Inspect a baseline request, cancel and refuse an ineligible revision.](../tests/handoff.test.ts) | Verify all deliverables, authority and evidence at the target. |
| [REQ-BUILD-002](../../../specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) | [Private test only. Recover one ticket receipt after restart.](../tests/handoff-browser.mjs) | Reconcile a lost reply across sessions, read decisions and follow completion. |
| [REQ-BUILD-003](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | [Reopen verified earlier records without rewriting them.](../tests/world-storage.test.ts) [Transfer project references and recover a missing model.](../tests/projects.test.ts) [Carry several application proposals and shared revisions in one file.](../tests/executive-project.test.ts) | Recover a missing publication across dependent applications with retained run evidence. Check archival and changed access rights. |
| [REQ-UX-001](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | [Return to the exact source and retain the original application result after an edit.](../tests/world-host.mjs) | Restore the full canvas context across subsystems and project reopen. Distinguish overlay visibility from a rule edit. Show every affected consumer before authorised changes. |
| [REQ-UX-002](../../../specification/requirements/UX.md#req-ux-002-recover-interrupted-actions) | [Distinguish refusal, completion and unknown write outcomes.](../tests/storage.test.ts) | Recover external actions across restart without resending. |
| [REQ-UX-003](../../../specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) | [Operate the editor by keyboard and test narrow layouts.](../tests/world-view.mjs) | Investigate the intermittent difference in card width after keyboard zoom reset in the light theme. Complete keyboard, assistive technology and contrast checks, including graphics. |
| [REQ-UX-004](../../../specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) | [Assert final states and command ordering for selected editor and recovery paths.](../tests/replay.test.ts) | Inject outcomes and prove all interaction families on both workspaces. |

## Interactions

Each row names a partial journey or the missing case. The [UX contract](../../../contracts/ux/REVIEW.md#required-design-evidence) requires more than reaching a screen. The complete replay must cover the final state, commands and failure outcomes.

| Interaction | Local case | Next check |
|---|---|---|
| Publication and evidence | [Inspect publication history and propose edits](../tests/browser.mjs) | Correlate a workflow response with the owner. |
| Consumer pins | [Compare two inputs while changing just one](../tests/repair.mjs) | Assess withdrawal across every consumer. |
| Composed operation | [Follow shared input and missing evidence](../tests/manager.mjs) | Publish and reuse an independently verified operation. |
| Application revision | [Save selected outputs and reopen a pinned draft](../tests/world-host.mjs) | Verify a general mapping across models. Exercise the [refusal example](../../../specification/PRODUCT.md#how-requirements-evolve) from recovery through a revised application to fresh observations. |
| Hierarchies | [Switch paths with focus restored](../tests/replay.test.ts) | Invalidate affected reviews after a rule edit. |
| Competing claims | Unperformed | Apply two claims to one lot. Show shortage before any allocation. |
| Risk and response | [Contrast reviewer absence and substitution](../tests/trade.test.ts) | Reassess on proof of a completed response. |
| Computation and target | [Compare worker limits and deadline misses](../tests/trade.test.ts) | Bind a capable target and measure cost. |
| People, machines and handovers | [Try manual and service preparation](../tests/trade.test.ts) | Verify assignment, permission and escalation. |
| Applicable rules | [Expose a recovery access conflict](../tests/repair.mjs) | Trace extra work and policy owners. |
| Operating system model | [Compare retained and released locks](../tests/trade.test.ts) | Show a resource timeline for the revised handover. |
| Interrupted approval in a toy run | [Observe one lost simulated reply](../tests/replay.test.ts) | Reconcile the original action after a restart. |
| Scenario and run | [Play, pause, inspect and compare results](../tests/canvas.mjs) | Replay all stopping conditions on authored revisions. |
| Reviewed build request | [Review, cancel or refuse a changed request](../tests/handoff.test.ts) | Recheck rights and complete deliverables at dispatch. |
| Existing STDO Builder work | [Private test receipt only](../tests/handoff-browser.mjs) | Read back the owner’s decision and resume safely. |

## Evidence
<a id="earlier-local-study"></a><a id="reproduce-the-observations"></a>

### Stack, theme and scenario comparison

[Stack navigation](../tests/stack.mjs) returns from a layer to the same view. [Theme checks](../tests/theme.mjs) exercise appearance and unavailable storage. [Scenario checks](../tests/experiment.mjs) keep the baseline intact when a fork changes the cutoff. Keyboard and focus are part of the UX checks. These samples establish no general accessibility guarantee.

### Canvas authoring
<a id="explore-the-g7-example"></a>

[Explorer](../tests/explorer.mjs) follows one record through relationships, pins and calendar changes. The [canvas](../tests/canvas.mjs) uses those inputs for a bounded simulation. Only the G7 price and date pair combines in that workflow. Canvas drafts last one tab session.

### Local test ticket
<a id="local-test-ticket--20-december-2026"></a>

The ordinary suite runs disconnected. The [private handoff](../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#local-test-ticket) exercised one isolated backlog and its receipt. The [bridge checks](../tests/bridge.mjs) and [browser journey](../tests/handoff-browser.mjs) require separate disposable targets. A receipt establishes no run, approval or completion.

### Conversation and successor review

[T-012](../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) adds a [separate local probe](DESIGN.md#conversation-and-successor-review) for REQ-BUILD-001 and REQ-BUILD-002. [Adapter tests](../tests/executive-builder.test.ts) exercise preview, refusal and reconciliation with a substitute. Keep the actual installed Builder receipt, successor comparison, human review and remaining delivery obligations separately evidenced. The G7 receipt above covers its original target only.

The [T-012 record](../../../examples/embedding/SOURCES.md) supplies one observed backlog entry and its exact proposal. [T-013](../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#local-use-checklist) compares that input across [tools](../tests/executive-mcp.mjs), an [embedded view](../tests/executive-embed.mjs) and the standalone page. Separate evidence is needed for an actual assistant integration, current work state, any delivery decision and owner acceptance.

[T-015](../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md) applies REQ-UX-001 to the [review map](REVIEW_MAP.md). The [browser checks](../tests/executive-review-map.mjs) follow a source and return to the original step for feedback. They cover only the supplied model revisions. No project editing or library access is available in this view.

[T-022](../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md) extends investigation with [Trace](REVIEW_MAP.md#trace-an-inspection). [Browser checks](../tests/executive-trace.mjs) exercise both review surfaces. [Reducer](../tests/executive-trace.test.ts) and [MCP checks](../tests/executive-mcp.mjs) cover exact choices, refusal and portable places. The [policy check](TRACE_POLICY.md) assumes isolation. Wider domain replay, external recovery and unaided trials remain open.

[T-023](../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md) keeps a [review navigation log](REVIEW_MAP.md#navigation-log) across Trace visits. The [browser checks](../tests/executive-navigation-log.mjs) exercise a refused restore, return focus, exclusions, clearing, clipboard denial and review changes. The person chooses what to paste. Whether the log explains a real difficulty to another person needs a human trial.

[T-024](../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md) exercises [REQ-UX-001 to 004](../../../specification/requirements/UX.md) through [paired Trace](REVIEW_MAP.md#guided-evidence). [Replay](../tests/sidecar.test.ts) checks the incoming link, queue, commands, refusal and supersession. [Browser and stdio checks](../tests/executive-sidecar.mjs) cover both examples, keyboard and pointer, withdrawal, lost contact and fresh pairing. The SDK client supplies scripted tool calls. Live host consent, conversational timing and accuracy, human recognition and independent evaluation remain open.

The [workspace trial](../tests/workspace-interchange.mjs) exercises the negotiated panel and private browser with both project investigations. It checks the projection, link, focus, zoom, citation, duplicate request, withdrawal, host fallback, changed membership, private drafting and session-only saves. The [calculus comparison](../../../examples/sidecar-calculus/README.md) is a bounded match to existing patterns. It leaves generality, live client support and owner acceptance open.

The [project lifecycle](REVIEW_MAP.md#finishing-the-task) extends the same checks to the standalone example, refused pairing, file replacement, return and local evidence revisits. A supplied picker checks the requested starting location. The directory shown by a native browser after restart remains unverified. The wider [interaction review](../../../contracts/ux/REVIEW.md#completing-an-interaction) applies when either workspace changes. Other interactions have no new coverage from this example.

### Independent observations

Follow [B-001](../../../.ai-workspace/tickets/backlog/B-001-independent-qa-review-1.md) for method and recovery limits, [B-002](../../../.ai-workspace/tickets/backlog/B-002-independent-qa-review-2.md) for ambiguous failures, [B-003](../../../.ai-workspace/tickets/backlog/B-003-independent-qa-review-3.md) for navigation, [B-004](../../../.ai-workspace/tickets/backlog/B-004-independent-qa-review-4.md) for damaged records, test sensitivity and layout and [B-005](../../../.ai-workspace/tickets/backlog/B-005-independent-qa-review-5.md) for library recovery and repeatability. Each verdict applies to its own subject. Independent evaluation of this build remains open.

[T-014](../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md) exercises proposal continuity under REQ-BUILD-001 through REQ-BUILD-003. The [history checks](../tests/executive-history.test.ts) cover parent and source identities. The [reference host checks](../tests/executive-history.mjs) follow a correction through comparison, an alternative, export and reopen, including a retained draft. Evidence covers local proposal history only. Further work includes broader project recovery, competing writers and live coordination with separately authorised owners.
