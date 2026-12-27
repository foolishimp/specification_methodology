# T-001 Build the Phase 1 Multiverse prototype

| Field | Value |
|---|---|
| id | T-001 |
| title | Build the Phase 1 Multiverse prototype |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Let a modeller reopen a project, explore a world and explain how one obligation relates to people, software and evidence. |
| change_intent | Use a small working prototype to discover where people lose their way or misread a connection. |
| change_class | `goal_reprice` |
| re_entry_point | [Goals, Phase 1 discovery](../../../specification/GOALS.md#phase-1-discovery) |
| affected_boundary | Multiverse projects, shared canvas and navigation across model revisions |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked for the epic and one Phase 1 implementation ticket on 21 December 2026. |
| triaged_at | 2026-12-21T18:56:30+11:00 |
| created_at | 2026-12-21T18:56:30+11:00 |
| updated_at | 2026-12-28T01:39:26+10:30 |

**Managed execution contract** · `drafted`. The ticket remains in backlog. [STDO Builder](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) has no recorded admission, dispatch or owner answer for this ticket.

On 21 December 2026 Jim accepted the revised Phase 1 scope and all six closing criteria at `f542e7922e8008f23b2f4c25b521b027d6ff70c7`.

## Resume Multiverse

**28 December 2026 · Start here.** Open a fresh client in `app_builder/` and use [T-037 · Clean restart](T-037-build-and-run-apps-on-one-canvas.md#clean-restart) on STDO 3.3.6. The nine-check trial is ready for an independent recheck. [B-009](B-009-independent-qa-review-9.md) retains the original findings. [T-038](T-038-bring-bounded-reads-to-the-authoring-canvas.md) proposes bringing the bounded reader to the selected editor. [B-010](B-010-reconcile-build-chain-ux-evidence.md) isolates the older Build chain source drift. No new acceptance or managed run follows from this handoff.

### Earlier Phase 1 checkpoints

**23 December 2026.** Start with the [main tenant](../../../build_tenants/main/design/DESIGN.md) and the [checkout guide](../../../README.md#working-in-a-checkout). The [T-008 checkpoint](T-008-trace-the-build-chain.md#binding-checkpoint) at `9deb75b61db883656f3511457a95315cce5d8df7` records the Method 3.3.3 and standalone W52B bindings used for the local PoC. The interactive sidecar is checkpointed at `476b6baef`.

| Where to resume | What to try |
|---|---|
| [Trace](T-022-trace-a-review-without-effects.md#candidate-for-review) and [Log](T-023-share-a-navigation-log.md#candidate-for-review) | Reach the same ledger proposal by two routes. Use Back and inspect the log. The modeller chooses which text to share. |
| [Conversation and review](T-012-conversation-to-next-multiverse.md#conversation-and-canvas) | Keep Max as the conversation host. The standalone and embedded reviews can already show a saved project. |
| [T-024 · multiverse.sidecar](T-024-multiverse-sidecar.md) | P0. Share A, move to B and receive a delayed answer about A. Follow it only on request, then return to B. Repeat with the oil and power example. Live Max evaluation remains open. |
| [T-025 · Project and personal memory](T-025-project-and-personal-memory.md) | P0. Two people resume different visits in the same project. Share a view deliberately and forget one person's place without changing the other person's work. |

**Current example publications.** The [3.3.5 recheck](T-008-trace-the-build-chain.md#world-models-on-335) covers the changed build-chain sources at `73f969125`. New copies of STDO investigation, The build chain and Sidecar calculus open revision 2. Earlier saved copies retain their source revisions. Independent evaluation remains open.

**Still open.** Protect verified work when one saved record is unreadable (B-005-F1). Investigate the [intermittent zoom reset](#keyboard-zoom-recheck) and retain the [intake](T-012-conversation-to-next-multiverse.md#bug-items) and [legacy import](T-016-keep-applications-in-one-project.md#bug-items) limits. The [Phase 1 closing criteria](#evidence-for-closing-phase-1), independent evaluation and owner decisions remain in force. This checkpoint changes no ticket lane.

## First round accepted

On 22 December 2026 (Sydney), Jim said “i accept the currnet round” in the project conversation. He then said “continue”. The team had presented the [local build](#candidate-for-review) at `ca07ef92d546bf9c2c76353e531dc815828bdfb8` and [review evidence](../../../scripts/t001-transfer/README.md) at `2fd3cd880bb9500be9ce0e4e77f6c548da46e31b`.

Jim’s acceptance covers this delivered first round only. Later changes require their own decision. [Phase 1 closure](#evidence-for-closing-phase-1), R16, Product acceptance and release remain open.

## Local first pass

**21 December 2026, 19:46–23:46 Sydney time.** Jim approved this bounded main-tenant pass with “ok approved, i expect the first pass in a few hours” and “thats my expectation a 4 hour build window and then a review”. This direct authority covers a disconnected candidate from `e72c0a3e5934bb992ead0b8cb5b5ad83a90bc5aa`. Stop at the end of the window for review. The [estimate of 8–10 working days](#estimated-build-timeline) covers the whole ticket.

### Candidate for review

The [Projects preview](http://127.0.0.1:4184/#projects) served the local build frozen at 20:42 Sydney time on 21 December 2026. The served page matched the offline file.

| Subject | Identity |
|---|---|
| Local commit | `ca07ef92d546bf9c2c76353e531dc815828bdfb8` |
| Main tenant tree | `3368a5846d2306487c0bdc84f601b311c61c326d` |
| `dist/index.html` SHA-256 | `a545e504b6e3621cc6dd1d221bd6f76379e2636331daa22828ac6a92ae044e99` |

**Verification.** Disconnected `npm test` passed all 238 checks on unchanged inputs, including 47 for Projects. The 124 Node and server checks and 114 browser checks had zero skips. At 390 and 1344 px, replacing the browser session and reopening the project restored the exact saved state. Each of nine Back steps matched the recorded view, focus, identities and remaining trail. Only explicit saves wrote records.

**[Transfer rechecks](../../../scripts/t001-transfer/README.md).** Two reviewers from the same model family tested the frozen page. Neither implemented it. Both knew the earlier findings. Neither observed external requests or page errors.

- **Observatory.** The 12 inputs retained their digests. All 256 checks passed, including 48 Back comparisons. The original role, focus and conflict cases passed. Both refused imports left storage untouched. At 1360 × 890 the four vertical branch cases showed no label intersections. The reviewer confirmed arrow placement in screenshots.
- **Bell festival and weaving.** The second reviewer repeated four festival cases and independently prepared a weaving example after the final freeze. Both models passed the original, reordered, redirected and missing input cases, with 64 Back visits after restart. Removing a required mapping withheld the affected conclusion and preserved independent evidence.

**Limits.** These scripted checks are advisory. Dense graphs and long labels need further review. The earlier axe contrast result was inconclusive. A [separate measurement](../../../scripts/t001-transfer/README.md#keyboard-observations) found at least 13.60:1 for the wrapped connection at 320 px in both themes. Manual accessibility checks remain open. Simultaneous saves across tabs are non-atomic.

**Next.** Invite a modeller to the [three proposed unaided trials](../../../build_tenants/main/tests/README.md#questions-for-the-modeller). Record their explanations, the outcomes and any changes to retest. The [frozen coverage notes](../../../build_tenants/main/design/COVERAGE.md#project-investigation) predate the transfer checks and Jim’s decision. See the [current status](#evidence-for-closing-phase-1) below.

### Scope and decisions

- **Scope.** Take the [first pass checks](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks) through proposed design, tests and code in the main tenant. Join local project save and reopen, read-only models, navigation and evidence in one investigation. Allow local data exchange. Keep live workflows and other tenants out of scope.
- **Evidence.** Record the exact build, requirement traces, [interaction checks](../../../contracts/ux/REVIEW.md#phase-1-investigation), replay, browser and regression results, observations and gaps here or by linked evidence. Return partial results at the stop. Missing proof, a failed check or a pending decision keeps the affected claim open.
- **R16.** The main tenant retains responsibility for outstanding coverage across [30 requirements and 15 interaction cases](../../../build_tenants/main/design/COVERAGE.md#requirements). The designated evaluators retain the design, test, code and build assessments. Jim retains milestone and Product decisions. This review clears no graph gate and leaves the six checks below in force.

### First checkpoint at 2528ef4d

The team froze the first candidate at 20:12 Sydney time on 21 December 2026.

| Subject | Identity |
|---|---|
| Local commit | `2528ef4db9691aecc1ed864d55fc9f25f5154a91` |
| Main tenant tree | `c3ec98d3f8737b96513879a64c900bc59b1bc82d` |
| `dist/index.html` SHA-256 | `f4373c2cfa4440c63f87c19cfd231dc8e676edebfaeb00b096d6014dfcdd826a` |

- **Automated checks.** With `STDO_G7_SANDBOX` unset, `npm test` passed 120 Node and server checks and 105 browser checks on unchanged inputs, with zero skips. These include 23 new Node checks and 11 new browser checks for Projects. See the [test trace](../../../build_tenants/main/tests/README.md#test-trace), [coverage limits](../../../build_tenants/main/design/COVERAGE.md#project-investigation) and [UX investigation](../../../contracts/ux/REVIEW.md#phase-1-investigation). The local server returned the same page bytes with HTTP 200. GET `/api/handoff` returned 404.
- **Additional scripted checks.** In a 390 px viewport the tester reopened an empty project, added both models, used the overview, list and direct search, kept **Work intake**, panned 48 px right and zoomed to 125%. They followed a link into the STDO Builder model and saved at the evidence heading. A new Chromium process received only browser storage state. Reopening and all nine Back steps matched the original identities, kept items, focus, query, position, zoom, layer and remaining trail. Only explicit Ctrl+S checks wrote records during comparison. A lost receipt led to readback without a duplicate write. A refused save preserved the previous record.
- **Limits.** Local saves check for conflicts. Simultaneous saves across tabs are non-atomic. Projects passed sampled axe checks at 320, 390 and 1280 px. A separate contrast check on wrapped connection text at **Choose a task** was inconclusive. Manual accessibility checks remain open.

### Advisory review of 2528ef4d

The reviewer came from the same model family, had reviewed the ticket and took no part in implementation. They recorded expectations before reading the [first candidate](#first-checkpoint-at-2528ef4d) and independently prepared an unfamiliar model after the freeze. They reported 134 positive assertions, 30 Back comparisons, no external requests and no page errors. Their severity scale runs from 1 (highest) to 5.

- **Severity 3 · Understanding.** Swapping the suppliers of two inputs with identical labels changed the resolved targets correctly. The map and inspector omitted the distinct role IDs. The visible text and accessible descriptions stayed identical.
- **Severity 4 · Continuity.** Import JSON restored all missing references, then keyboard focus fell to `BODY`.
- **Unrated · Conflict guidance.** The importer safely refused different content at an occupied model ID and revision. The instructions directed the modeller to repeat the blocked import.

**Separate recovery check.** In the [Reading room example](../../../build_tenants/main/code/README.md#import-a-model), save at **Empty chairs** in A with focus on **Evidence**. Transfer just the project to a browser with B. It reports missing A and leaves B unselected. Import A from the blocked inspector. The content returns and focus moves to `BODY`. The next save records `location` in place of `evidence`.

### Repair checkpoint at 08985f8d

| Subject | Identity |
|---|---|
| Local commit | `08985f8db883d9c7abd88bff409d1ac988ec5f3b` |
| Main tenant tree | `f0e85bab979f8b5ee6853989cb385ffe793d4dda` |
| `dist/index.html` SHA-256 | `685acc0350f436c6fdeef0f3ed534efa3f3c11f32fdf474d4159f53616982b3d` |

Disconnected `npm test` passed 123 Node and server checks and 110 browser checks with zero skips. On the served build, all nine Back steps matched at 390 and 1344 px without extra writes. Both advisory reviewers came from the same model family and took no part in implementation. Their results cover the cases exercised.

- **Observatory.** The original reviewer repeated the retained case and rotated three input assignments using fixed data. The 256 positive checks included 48 Back comparisons. All three [original findings](#advisory-review-of-2528ef4d) passed rechecks. Role IDs were visible and accessible, evidence focus returned immediately and persisted after restart, and recovery in a clean profile worked.
- **Bell festival.** A second reviewer knew the ticket history and independently set expectations before reading the import contract. After the freeze they created two margins with the same title and a shared slot. They checked the original data, reordered records, a redirected link and a deleted required role. All four cases passed twice with byte-identical results, eight Back visits each and no external requests or page errors.

**Severity 4 · Label overlap.** At 1360 × 890 the observatory reviewer measured 14.3 CSS px of overlap between vertical branch labels. It obscured one letter and punctuation. The role and target IDs and inspector remained intact. The [candidate for review](#candidate-for-review) gives these labels more room. Browser tests passed for branches with three and four named inputs.

### Import failure during layout verification

On the intermediate page with SHA-256 prefix `ae9b94e4`, 123 Node and server checks and 111 of 112 browser checks passed. The empty model case in [projects.mjs](../../../build_tenants/main/tests/projects.mjs) timed out after 4,500 ms waiting for the project heading after import. It passed five isolated runs unchanged.

Holding `File.text()` open independently reproduced the problem. Creating a project too soon could discard a pending model. An import receipt could also take focus from the project name. The current build waits for the receipt before enabling Create or Open and preserves focus. Tests now wait for the imported record and exercise delayed and cancelled reads. The timeout remains 4,500 ms.

## First step after admission

At admission, reconcile [R16](../../../specification/requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build) with the [Builder graph](../../../.stdo-builder/graph.json). Record which tests, traces, evaluations and decisions apply to this milestone and who owns each wider outstanding obligation. All Product gates remain in force.

Start with the [opening user flow](../../../specification/requirements/CANVAS_FLOWS.md) and the [current gaps](../../../build_tenants/main/design/COVERAGE.md#world-builder). For each increment, derive initial and detailed requirements, review the [interaction](../../../contracts/ux/REVIEW.md) and [design](../../../build_tenants/main/design/DESIGN.md#proposed-shared-canvas-and-project-state), then write tests and code.

## Estimated build timeline

Allow **8–10 active working days** from an authorised start, assuming one implementer and prompt feedback from a modeller.

| Days | Planned work and feedback |
|---|---|
| 1–2 | Reconcile Phase 1 evidence with the wider obligations in R16. Trace two small model slices to their sources, pin their revisions and save a versioned project. First hands-on reopening trial on day 2. |
| 3–4 | Add the shared overview, direct search, pins and Back. Try the journey by keyboard. |
| 5–6 | Follow an obligation across models to evidence and a gap. Interrupt the investigation there and resume in a fresh session. Walk through the full journey on day 6. |
| 7–8 | Freeze the candidate. Have someone else prepare unfamiliar data. Check transfer, recovery, replay and regressions. Prepare the evidence for Jim’s decision. |
| 9–10 | Reserve for changes to the experience and fresh verification of the revised build if needed. |

## Progress and hands-on checks

Build in three increments. Demonstrate all three in one investigation on the same identified build, including a deliberate restart.

1. **Keep a project.** Create an empty project. Add at least two existing models, pin their [exact revisions](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) and save.
2. **Find the way back.** Without creating an app, find the same item from the overview and by direct search. Keep a second item in context. Complete the whole journey by [keyboard and structured list](../../../specification/requirements/UX.md#req-ux-003-operate-without-a-pointer).
3. **Explain a decision.** Follow an STDO constitutional obligation across models through a process, a human decision, an application step and its computation. Save at the supporting evidence, close the session, reopen in a fresh session and use Back along the actual trail.

**Example investigation.** What could keep T-001 waiting? Use a read-only snapshot. Compare TICKETS, Lanes and TICKETS, Execution contract admission with [Builder’s selection policy](../../../BUILDER_CALCULUS.md#three-decisions-from-one-fold) in REQ-ALG-010. Follow `take_up` to C8 for rule priority and H2 for name order.

In a read-only example, a person requests T-001 by name. One other active ticket is held, no ruling is owed and ordinary ticket entry is available. An active limit of one gives `none/limit`. A limit of two selects T-001. Hide the limit and ask what is missing. This example establishes no live decision.

## Evidence for closing Phase 1

All six checks are required. Four are supported for the [first round](#first-round-accepted) under the [Multiverse scope](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). Understanding and Discovery await unaided trials. Recheck affected results if the build, inputs or governing basis change or a counterexample appears.

- [x] **Continuity.** Compare the saved and reopened [view](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) and each Back step against the original model and item IDs, revision, selection, trail, retained item, position, zoom, layer and focus. [Replay](../../../specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) the keyboard journey and verify that navigation and reopening issue no execution commands.

  On 22 December the Executive reran all 47 Projects checks with zero skips, including the [keyboard test](../../../build_tenants/main/tests/projects.mjs), [view replay](../../../build_tenants/main/tests/projects.test.ts) and [host tests](../../../build_tenants/main/tests/projects-host.test.ts). The [full host replay](../../../scripts/t001-transfer/continuity.ts) checked 65 supplied messages, 38 ordered commands and all nine Back states. Only three explicit saves wrote records. Navigation and reopening started no work. The [separate browser observations](../../../scripts/t001-transfer/README.md#keyboard-observations) and [state comparisons](#candidate-for-review) confirmed restoration on the frozen build.

- [x] **Generality.** After freezing the build, have someone else prepare an unfamiliar model from another domain with branches, a shared input and identical labels on different IDs. Repeat the investigation using that domain’s own obligation in place of the STDO obligation. Change only the data. Use no domain-specific screens or engine behaviour. Show that reordering items preserves target IDs and redirecting a link changes the route as the data specifies.

  The reviewer’s [weaving model](../../../scripts/t001-transfer/fresh/weaving.json) asks how to leave cloth at both edges. Two branches named **Selvage allowance** share the cloth width. On the frozen page, [changing only the data](../../../scripts/t001-transfer/fresh/transfer.cjs) kept the route to `iris` and `card-x` after reordering. Redirecting it reached `rose` and `card-y` in the [recorded visits](../../../scripts/t001-transfer/fresh/observations.json).

- [ ] **Understanding.** Without coaching, the modeller explains the decision, who has authority, what the sources establish, what they inferred and what evidence is missing. Record their explanation and check it against the source revisions. Distinguish descriptive links, computational inputs and evidence.

  The modeller’s unaided explanation and comparison with the source revisions remain outstanding.

- [x] **Epistemic integrity.** Remove a mapping. Identify the gap, withhold only the affected conclusion and keep the independent one readable. Hide a pinned revision while a newer one exists. Report the missing revision without substitution, preserve unrelated work and recover when the original returns.

  The [observatory checks](../../../scripts/t001-transfer/observatory/observations.json) named the missing `anchor`, withheld **Line fit** and kept **Frame tally** readable. With [L4 available and L3 absent](../../../scripts/t001-transfer/observatory/make-fixtures.mjs), the project reported missing L3 and preserved the other branch. Restoring L3 recovered the original evidence, focus and result.

- [ ] **Discovery.** Observe a short trial at each increment. Agree on the question, expected answer and time limit in advance. Stop at the answer or the limit, whichever comes first. Record the route, wrong turns and help given. A correct unaided answer passes. A wrong answer fails. Assistance, uncertainty or no answer by the limit makes the trial inconclusive. Decide what to keep, revise or discard. Update requirements where warranted and retest changes. Keep repeatable evidence of an unaided pass for each increment.

  The [trial protocol](../../../build_tenants/main/tests/README.md#questions-for-the-modeller) is ready. Observations, decisions and evidence of unaided passes remain outstanding.

- [x] **Owner acceptance.** Jim personally decides whether the experience provides a sufficient foundation for the next phase. Record his dated decision against the exact build and evidence. Only explicit acceptance meets this check.

  [Jim’s decision on 22 December 2026](#first-round-accepted) applies to the presented build and evidence only.

Retain regression results. For page edits, verify existing links and zero breaches from `stdo check-references --definition stdo_app_builder.json`. Use disconnected local data without depending on the standalone STDO World Model. G7 remains a later portability check. Live Builder work, simulation, self-hosting and release stay outside Phase 1. Jim’s milestone decision is separate from work admission, Product acceptance and release.

## Bug items

On 22 December 2026 Jim asked to “attach the work to appropriate tickets”. T-001 carries the remaining work from the [original prototype request](261220-135643-6e41-i-want-to-build.md). [Fable](B-001-independent-qa-review-1.md#authority-and-standing) assigned severity. The Executive set the priorities below.

**Reviewed subjects.** Each verdict applies only to the cited evidence. These reviews supply no independent evaluation of T-001 or the latest build. The [first-round decision](#first-round-accepted) and Phase 1 criteria stand.

- [B-001](B-001-independent-qa-review-1.md#subject-and-basis) examined the 20 December copy `26db25304cd3…` and the isolated managed branch. [Recheck 1](B-001-independent-qa-review-1.md#recheck-1--2026-12-20t1700061100) names the individual commits below.
- B-002 examined the private G7 handoff at `6ba318f9d` and [rechecked it](B-002-independent-qa-review-2.md#recheck-1--2026-12-20t1855111100) at `17f7c1c0b`.
- B-003 examined the stack and comparison at `17f7c1c0b`. [Recheck 1](B-003-independent-qa-review-3.md#recheck-1--2026-12-20t2001101100) satisfied both findings. [Rechecks 2](B-003-independent-qa-review-3.md#recheck-2--2026-12-20t2311541100) and [3](B-003-independent-qa-review-3.md#recheck-3--2026-12-20t2330311100) confirmed both remained satisfied.
- B-004 examined World Builder at `2ae14e123`. Its [recheck](B-004-independent-qa-review-4.md#recheck-1--2026-12-21t1713321100) and [B-005](B-005-independent-qa-review-5.md#standing-and-subject) cover `7d519af7b`.

| Finding | Severity | Cause group and owner | Priority and reason | State, evidence and next action |
|---|---|---|---|---|
| [B-001-F1](B-001-independent-qa-review-1.md#b-001-f1--severity-2--app-builder-is-in-no-repository-history) | 2 | Evidence retention · Executive | Before relying on cited results. Scratch files can disappear. | **Open.** Source preserved at `8994eb8e8`. Preserve or replace scratch-only proof before closure. Residual severity 4. |
| [B-001-F2](B-001-independent-qa-review-1.md#b-001-f2--severity-3--review-it-first-and-evaluate-it-has-no-trace) | 3 | Review scope · Jim | Before formal design reliance. Both workspaces depend on the method. | **Open.** `c161eecc5` restored the trace. Jim still decides what “it” meant and whether the assessment satisfied his request under [R16](../../../specification/requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build). |
| [B-001-F3](B-001-independent-qa-review-1.md#b-001-f3--severity-4--designmd-calls-the-project-frame-accepted-no-decision-is-recorded) | 4 | Frame status · Design owner | Retain. The status claim was corrected. | **Verified** at `1025053ff`. The design records the proposed frame and leaves acceptance unconfirmed. |
| [B-001-F4](B-001-independent-qa-review-1.md#b-001-f4--severity-4--the-ticket-branch-commits-a-machine-path-into-product-settings) | 4 | Installation · Builder integration owner | Retain. The workaround stayed isolated. | **Verified** for shared settings at `8994eb8e8`. Exclude the [managed branch](../../comments/codex/20261220T163034_HANDOFF_executive-ux.md#managed-run) machine path from shared settings. |
| [B-001-F5](B-001-independent-qa-review-1.md#b-001-f5--severity-4--one-unverifiable-saved-run-locks-the-whole-local-library-drafts-included) | 4 | G7 storage · App Builder owner | Before G7 recovery closure. One malformed draft hides sound drafts. | **Open.** `aee1559f2` restored writing after an unverifiable run. Restore and recheck access alongside a structurally invalid draft. Residual severity 5. |
| [B-002-F1](B-002-independent-qa-review-2.md#b-002-f1--severity-4--the-handoff-accepts-one-installed-copy-and-refuses-a-clean-install) | 4 | Installation · Builder integration owner | Retain. The instructions now name the limited target. | **Verified** at `17f7c1c0b` for instructions only. The original installation or a byte copy qualified. |
| [B-002-F2](B-002-independent-qa-review-2.md#b-002-f2--severity-4--every-bridge-failure-reads-as-an-unconfirmed-request-with-no-cause) | 4 | Failure reporting · Builder integration owner | High before another trial handoff. A refusal can look like an uncertain write. | **Open.** Still failed at `17f7c1c0b`. Show the cause before dispatch and distinguish a lost response. Check the original board before retry. |
| [B-002-F3](B-002-independent-qa-review-2.md#b-002-f3--severity-4--the-decision-register-still-withholds-the-route-the-preview-now-offers) | 4 | Target authority · Executive | Retain. The register identifies the allowance. | **Verified** at `17f7c1c0b`. [R04, R17 and R19](../../../specification/requirements/DECISIONS.md#private-g7-test-target) record the private target and evidence. Risks remain open. |
| [B-003-F1](B-003-independent-qa-review-3.md#b-003-f1--severity-5--the-coverage-record-has-no-entry-for-the-stack-the-theme-or-the-scenario-comparison) | 5 | Coverage · Test owner | Retain. Missing traces were supplied. | **Verified** at `754d04b10`. Stack, theme and scenario comparison each name the requirement, check and limits. |
| [B-003-F2](B-003-independent-qa-review-3.md#b-003-f2--severity-5--the-register-names-one-test-target-the-running-handoff-writes-to-another) | 5 | Target records · Executive | Retain. Both targets were identified. | **Verified** at `754d04b10`. The record names the served revision and allowance per target. No new write follows. |
| [B-004-F1](B-004-independent-qa-review-4.md#b-004-f1--severity-4--one-draft-that-no-longer-replays-hides-every-local-world-and-draft-and-a-reworded-sentence-in-the-next-build-causes-it) | 4 | Record isolation · World Builder owner | Retain. Good records stayed visible. | **Verified** at `7d519af7b`. A changed trace or unreadable record was named and verified drafts remained usable. See B-005-F1 for saving. |
| [B-004-F2](B-004-independent-qa-review-4.md#b-004-f2--severity-5--five-of-seven-rules-i-removed-on-purpose-pass-all-164-checks) | 5 | Test sensitivity · World Builder test owner | Before relying on the suite. Two removed rules still went undetected. | **Open.** `7d519af7b` caught stale numbers, changed sources and truncated reads. Show each removal fails a check for unbound inputs and for leaving unsaved work via a changed address. |
| [B-004-F3](B-004-independent-qa-review-4.md#b-004-f3--severity-5--a-card-moved-and-saved-reads-as-a-changed-item-and-as-a-newer-revision) | 5 | Comparison · World Builder owner | Retain. Movement was distinguished from a model change. | **Verified** at `7d519af7b`. Compare and pinned drafts identify layout-only revisions. |
| [B-005-F1](B-005-independent-qa-review-5.md#b-005-f1--severity-4--one-record-the-library-cannot-verify-stops-saving-in-that-profile-and-the-page-names-no-step-the-product-offers) | 4 | Write recovery · World Builder owner | **First, before widening Play.** One bad record stops saving across worlds. | **Open.** Reproduced below. Demonstrate a way to resume saving without losing verified work, or document that the profile stays blocked and what clearing it costs. |
| [B-005-F2](B-005-independent-qa-review-5.md#b-005-f2--severity-5--a-world-builder-browser-check-fails-in-some-runs-of-an-unchanged-commit) | 5 | Repeatability · Browser test owner | Before relying on the suite. False failures can hide regressions. | **Open.** `3d04fe4ec` sorts [storage entries](../../../build_tenants/main/tests/world-host.mjs) and checks for writes. Recheck key order and investigate intermittent [keyboard zoom](../../../build_tenants/main/tests/world-view.mjs) failures on repeated unchanged runs. |

**B-005-F1 · Executive observation, 22 December 2026 at 17:34 Sydney time.** In a fresh offline Chromium profile on kit `050afcb49c80`, `index.html` SHA-256 `d9363da9acb7142240eb19a5fdd220676e38da512249351e6821940cf730dcf5`, the Executive saved Electrical energy and a draft, added one unreadable record and reloaded. The draft reran and both original records were unchanged. Save and Compose stayed disabled for energy and a fresh manufacturing example. The page offered no recovery. Independent recheck on this kit remains open.

### Keyboard zoom recheck

**B-005-F2 · 23 December 2026.** On a clean Multiverse checkout of `9deb75b61`, Node 24.7.0, with a populated local npm cache and `STDO_G7_SANDBOX` unset, `npm ci --offline --no-audit --no-fund` succeeded. From `build_tenants/main`, `npm test` passed 256 of 256 Node and server checks and 191 of 192 Chromium checks. In light mode, [the width assertion](../../../build_tenants/main/tests/world-view.mjs#L168) failed after four zooms and pressing **0**. It expects the card width to return to within one pixel of its starting width.

On the same source, five runs of `node --test --test-name-pattern='Keyboard zoom and movement' tests/world-view.mjs` passed in both palettes. A repeat of `npm run test:browser` passed 192 of 192. No checks were skipped. Keep B-005-F2 open. Capture the starting width, width after reset, actual zoom and focus on the next failure before changing the test or interaction.

Follow [T-018](T-018-explore-a-layered-canvas.md) for future navigation, [T-019](T-019-rebuild-and-branch-from-events.md) for safe Play and [T-016](T-016-keep-applications-in-one-project.md) for portable application histories. These links grant no implementation or handoff.
