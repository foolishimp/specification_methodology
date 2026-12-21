# What the G7 preview demonstrates

The local study and the [first demonstration](../../specification/GOALS.md#first-demonstration) are milestones within the [Product](../../specification/PRODUCT.md). All 30 active [requirements](../../specification/requirements/README.md) and all 15 [interaction cases](../ux/REVIEW.md) remain in scope. This evidence map supports [R16](../../specification/requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build). It grants no acceptance or deferral.

## Measure portability

**REQ-MODEL-005 · Fails in preview `2ae14e123`.** The editor asked for USD. The runtime embedded prices, currency, calendar and decision behaviour. A second delivery example exercised those same assumptions.

**Partial evidence on the [model-owned measures checkpoint](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#model-owned-measures).** The [model checks](../../ux-preview/tests/measure.test.ts) exercise [three definitions](../../specification/requirements/USE_CASES.md#one-framework-three-measures), a custom measure and a separately defined operation. The [editor checks](../../ux-preview/tests/world-view.mjs) reject a same-named energy reading as power. The [draft checks](../../ux-preview/tests/world-host.mjs) compare changed results and replay the original pins through the same two surfaces. Verify independent model publication, broader substitution and controlled migration before claiming the full guarantee.

[Storage checks](../../ux-preview/tests/world-storage.test.ts) cover damaged records, unavailable revisions, stale sources, incomplete writes and known earlier records. The browser keeps verified items visible and identifies unavailable ones. Comparison and draft notices distinguish layout changes. Independent rechecks and recovery beyond local storage remain open. Earlier counts below describe their original subjects.

## World Builder

The [first World Builder iteration](../../ux-preview/DESIGN.md#world-builder) adds a separate authoring path. The [Executive checkpoint](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#world-builder) identifies the local evidence. These observations apply to the preview only.

| Journey | Local evidence | Still open |
|---|---|---|
| Define a model · REQ-MODEL-001, REQ-UX-001/003 | [Editor checks](../../ux-preview/tests/world-view.mjs) create typed items, bind inputs, draw descriptive links and step through a simulation by keyboard. | Validate new operation kinds and test the editor with users and assistive technology. |
| Run a selected result · REQ-RUN-001/002/003 | [Evaluation checks](../../ux-preview/tests/world.test.ts) cover distinct delivery examples, unknowns, unit errors, missing dates, calendar limits and cycles. | Exercise external time, scheduling, access control and real handovers. |
| Save and reuse · REQ-FLOW-001, REQ-COMPOSE-003/004, REQ-UX-002 | [Storage checks](../../ux-preview/tests/world-storage.test.ts) reject damaged records and verify append outcomes. [Browser checks](../../ux-preview/tests/world-host.mjs) pin chosen results, reopen a revision and compare a changed rate before replaying the original draft. | Verify independent model owners, controlled migration, shared storage and recovery across devices. |

The World Builder checks use 1280, 390 and 320 pixel widths. Keyboard regressions at 1440 pixels keep the focused card visible during zoom and movement. Axe found no accessibility violations in the tested views. Contrast over graphics still needs visual assessment. No live decision, publication, payment or build request is available from a world draft.

## Canvas authoring

The [G7 canvas](../../ux-preview/DESIGN.md#canvas-authoring) adds partial evidence for three journeys. See the [Executive checkpoint](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#canvas-authoring) for the observed checks.

| Journey | Local evidence | Still open |
|---|---|---|
| Context and dependencies · REQ-MODEL-001, REQ-UX-001/003 | [Browser checks](../../ux-preview/tests/canvas.mjs) follow Explorer pins into a movable canvas, add missing inputs and restore a saved view. | Test with users, assistive technology and real access restrictions. |
| Application revision · REQ-FLOW-001/002, REQ-COMPOSE-003/004 | [Model checks](../../ux-preview/tests/canvas.test.ts) validate one price and date pairing, one G7 confirmation, source integrity and editing a copy. | Author arbitrary bindings, verify units and authority, then reopen a durable revision. |
| Scenario and run · REQ-RUN-001/002/003 | [Playback checks](../../ux-preview/tests/canvas.test.ts) isolate five results, reject stale ticks and preserve known values at a stop. | Verify external clocks, real scheduling, interruptions and recovery beyond this tab. |

All eight [model tests](../../ux-preview/tests/canvas.test.ts) and seven [canvas browser tests](../../ux-preview/tests/canvas.mjs) passed within the 134-check run. At 1280 pixels in light mode, 390 in dark and 320 in light, axe reported no violations. Text contrast over graphics remained inconclusive in Entities and Algorithms. Supplemental opaque colour samples had a minimum ratio of 5.14:1. These samples leave full accessibility evaluation open.

## Explore the G7 example

The [read-only study](../../ux-preview/DESIGN.md#explore-the-g7-example) exercises publication and evidence, shared identity and keyboard navigation. Five [model checks](../../ux-preview/tests/explore.test.ts) passed alongside the previous 51 Node checks. They follow direct and indirect links to one entity, navigate history, retain pins, vary all eight cutoff and calendar combinations, reject invalid changes and restore the original workspace with no write command. This is partial evidence for REQ-MODEL-001, REQ-COMPOSE-004 and REQ-UX-001/004.

The [browser journeys](../../ux-preview/tests/explorer.mjs) target the same records across Map and Calendar, launcher and search focus, saved-run isolation, narrow layouts and accessibility under REQ-UX-003. All seven passed. After a 320-pixel overflow was corrected, Map and Calendar fit at 320, 390 and 1280 pixels. The sampled axe checks reported no violations or inconclusive rules on those views. The [combined evidence](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#explore-the-g7-example) records 119 checks on the frozen source. Broader model selection, real source permissions, open-ended graph traversal, manual accessibility and evidence that users understand the distinctions remain open.

## Stack, theme and scenario comparison

At `17f7c1c0bd1fb13044fa0f77892b6fa924af4ee0`, 51 Node checks and 53 offline browser checks passed. Three separate private handoff checks passed on disposable targets. These are the [stack checkpoint](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#stack-comparison-and-delivery) results before Explore. The earlier 79 checks below belong to their original snapshot.

| Interaction and partial requirement coverage | Observed check | Still open |
|---|---|---|
| Inspect the hierarchy · REQ-MODEL-001, REQ-UX-001/003 | [Stack](../../ux-preview/tests/stack.mjs) opens the eight source cards by layer, checks the inspected revision and restores selection, camera and focus on return. | Verify new hierarchies, access limits and semantic changes to shared sources. |
| Choose a palette · REQ-UX-003 | [Theme](../../ux-preview/tests/theme.mjs) checks keyboard operation, system defaults, explicit selection across reload, denied storage, mobile reachability and sampled contrast. | Resolve inconclusive contrast observations and manually check the full keyboard and reading order. |
| Compare two runs · REQ-RUN-001/002, REQ-UX-004 | [Fork replay](../../ux-preview/tests/experiment.test.ts) preserves A, blocks ticket eligibility and rejects bad links. The [keyboard journey](../../ux-preview/tests/experiment.mjs) restores a named B at $4,500 next to A at $4,250. [Compare runs](../../ux-preview/tests/browser.mjs) shows the first differing step. | Replay the first divergence for arbitrary authored flows, external inputs and interrupted comparisons. |

## Local test ticket · 20 December 2026

[Run the handoff](../../README.md#create-one-local-test-ticket) with a saved G7 baseline. The [browser journey](../../ux-preview/tests/handoff-browser.mjs) covers review, cancellation, a single submission and receipt recovery. The [Executive checkpoint](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#local-test-ticket) identifies the observed ticket and evidence.

- **REQ-BUILD-001 and reviewed build request** remain partial. Cancelling left an empty backlog. Builder then recorded exactly the reviewed multiline text. Support is limited to the original G7 run and one private test target.
- **REQ-BUILD-002 and existing Builder work** now have partial evidence. Reopening, reloading and restarting the bridge recovered the same backlog item. Running work, an owner decision, completion and recovery of a live build remain untested.

Across both snapshots, 29 requirements and 14 interaction cases have some evidence. Competing claims remain unperformed. No row establishes full coverage. The tables below preserve the earlier snapshot.

## Earlier local study

At UX-W1c plus UX-W2c, 28 requirements and 13 interaction cases had partial evidence. One requirement and two cases remained unperformed. A browser observation alone leaves exact message and command replay outstanding.

## Reproduce the observations

On 20 December 2026 the [local preview](../../ux-preview/DESIGN.md#ux-r1b-comparison-basis) passed **79 checks** in an isolated copy. These comprised 38 Node tests, 9 Chromium journeys, 28 targeted browser checks and 4 composition checks. From `ux-preview`, with Playwright Chromium available or `CHROMIUM_PATH` set, run the following in order.

```sh
npm test
npm run test:browser
node --test tests/repair.mjs
node --test tests/manager.mjs
```

The tested subject combined the UX-W1c source manifest and the separately supplied Manager tests. The SHA-256 digests below identify each input and the resulting page.

- UX-W1c manifest of 21 files — `7a5640d50734c495ad73deeb447eff9a6498c16c189ecf726819c529b76208a4`
- `tests/manager.mjs` — `a30f528dec735e064ff80f05b06151134d1fbb46b7770566d6b126bb1c87cd15`
- Generated `dist/index.html` — `d54dbcb8042fe85bcde5f80489dd894973df50f407cda82886ec73c114ec84b6`

Each test link opens its source file. Search for the link text to find the unique test declaration in that snapshot. Only `replay.test.ts` asserts the complete ordered commands and final view state. The other checks examine storage, synthetic results or the built page.

**Comparison recheck.** On UX-W1b, comparing one revision while previewing another gave the wrong amount or date in 12 cases and omitted the basis in four more. All 16 [UX-R1b-01 Compare](../../ux-preview/tests/repair.mjs) cases passed on UX-W1c. They vary the input being compared, the two working pins and the cutoff. Only the chosen input changes when migrating a copy.

**Earlier failures.** The original UX-W1 preview failed the denied-access journey in [Denied access records an attempt](../../ux-preview/tests/browser.mjs) and the first 12 targeted checks. The repaired cases cover UX-R1-01 false confirmation of a read, UX-R1-02 unavailable or incompatible price evidence, UX-R1-03 lost comparison pins and UX-R1-04 missing links after stepped recovery. See [UX-R1-01 Denied access](../../ux-preview/tests/repair.mjs), [UX-R1-02 Removed FX-01](../../ux-preview/tests/repair.mjs), [UX-R1-02 Evidence explains](../../ux-preview/tests/repair.mjs), [UX-R1-03](../../ux-preview/tests/repair.mjs), [UX-R1-04 Stepped](../../ux-preview/tests/repair.mjs), [UX-R1-04 Older G7.1](../../ux-preview/tests/repair.mjs) and [UX-R1-04 A stepped check](../../ux-preview/tests/repair.mjs). These results concern the simulated G7 record and browser library only.

The [Builder graph](../../.stdo-builder/graph.json) still requires the requirements and UX contract as inputs to evaluated design and tests. The managed design, tests and code must each trace every active requirement. Code also runs the managed `run.sh`. These local runs leave those checks, independent evaluation and owner decisions outstanding.

## Inspect, propose and compare models

| Requirement or interaction | User action | Standing | Local observation | Next missing proof |
|---|---|---|---|---|
| REQ-MODEL-001 | Discover and inspect | Partial | [Keyboard walkthrough](../../ux-preview/tests/browser.mjs) follows a fixing from search to evidence and entities. [UX-R1-02 Removed FX-01](../../ux-preview/tests/repair.mjs) separates catalogue and run facts. | Check source restrictions and follow each entity back to affected decisions. |
| REQ-MODEL-002 | Propose and compare revisions | Partial | [Draft changes](../../ux-preview/tests/browser.mjs) edits, removes evidence, tries a price and discards an edit. [Draft, trial, save](../../ux-preview/tests/replay.test.ts) checks save and compare. | Submit through a model workflow and distinguish checks from publication. |
| REQ-MODEL-003 | Respect model authority | Partial | [Unavailable and malformed pins](../../ux-preview/tests/replay.test.ts) refuses invalid pins. [Draft changes](../../ux-preview/tests/browser.mjs) keeps a local proposal separate. | Verify owner confirmation, access and purpose limits at selection and use. |
| REQ-MODEL-004 | Keep consumer choices explicit | Partial | [Inspecting B keeps A](../../ux-preview/tests/replay.test.ts) keeps A while migrating a copy. [UX-R1-03](../../ux-preview/tests/repair.mjs) follows B through consumers. [UX-R1b-01 Compare](../../ux-preview/tests/repair.mjs) isolates the proposed change. | Withdraw a source, block new use and trace affected reviews across applications. |
| Publication and evidence | Choose a purpose → inspect the claims and supporting evidence → trace entities and relationships → compare → propose revision → configured model workflow | Partial | [Current-only fixing](../../ux-preview/tests/browser.mjs) shows why a current quote cannot reconstruct the early payable. [Draft changes](../../ux-preview/tests/browser.mjs) compares a draft. | Replay the entire path including purpose choice and a correlated owner response. |
| Consumer pins | Inspect impact → keep pin or migrate an application copy | Partial | [Inspect, keep, migrate calendar B](../../ux-preview/tests/browser.mjs) compares calendar A and B, keeps A, migrates a copy and restores A. | Propagate uncertain impact through several consumers and recheck affected builds. |

## Compose an application and follow shared work

| Requirement or interaction | User action | Standing | Local observation | Next missing proof |
|---|---|---|---|---|
| REQ-FLOW-001 | Define an application | Partial | [Inspect, keep, migrate calendar B](../../ux-preview/tests/browser.mjs) changes one selected pin in the fixed G7 flow. | Author a flow, remove a binding and reopen an incomplete application revision. |
| REQ-FLOW-002 | Validate the meaning of connections | Partial | [Blocked price](../../ux-preview/tests/trade.test.ts) blocks missing, incompatible and circular price inputs. [UX-R1-02 Evidence explains](../../ux-preview/tests/repair.mjs) explains the cause. | Bind an authorised conversion with cardinality, time and loss evidence. |
| REQ-COMPOSE-001 | Select peers by behaviour | Partial | [Keyboard walkthrough](../../ux-preview/tests/browser.mjs) finds a fixing by operation and follows its evidence. | Reclassify a peer without repinning and revalidate a substitution. |
| REQ-COMPOSE-002 | Apply a hierarchy | Partial | [Inspect one shared source](../../ux-preview/tests/replay.test.ts) returns to each hierarchy without a second business command. | Save and expand groups and compare costs, authority and revision after a rule edit. |
| REQ-COMPOSE-003 | Define and reuse a combined operation | Partial | [Gas settlement links purpose](../../ux-preview/tests/manager.mjs) checks the joint case and its evidence. [Missing fixing blocks settlement](../../ux-preview/tests/manager.mjs) preserves the date through a price failure. | Execute an authored contract, compare its expanded effects and reuse a confirmed publication. |
| REQ-COMPOSE-004 | Preserve identity, quantity and effects | Partial | [G7 shares a single confirmed delivery](../../ux-preview/tests/trade.test.ts) counts one delivery. [Both settlement branches](../../ux-preview/tests/manager.mjs) reach the same G7 record and return to the same step. | Contrast two real invocations with two references and test exclusive allocation and inherited rights. |
| REQ-COMPOSE-005 | Bound repetition and preserve evidence | Partial | [Blocked price](../../ux-preview/tests/trade.test.ts) blocks a cycle. [Current-only fixing](../../ux-preview/tests/browser.mjs) preserves both cutoffs. | Run nested repetition with a changing state, a stopping rule and an exhausted bound. |
| REQ-COMPOSE-006 | Govern nested changes | Partial | [UX-R1-03](../../ux-preview/tests/repair.mjs) retains an alternate revision along a dependency path. | Withdraw a nested dependency and refuse a new use through its parent. |
| REQ-COMPOSE-007 | Demonstrate the distinctions | Partial | [Inspect one shared source](../../ux-preview/tests/replay.test.ts) checks navigation. [Inspecting B keeps A](../../ux-preview/tests/replay.test.ts) checks a migrated copy separately. | Replay both views before and after a change, then check repeated work, policy impact and a second consumer. |
| Composed operation | Inspect the purpose of the whole → check evidence across peers → identify shared entities → expand nested inputs → compare → seek publication | Partial | [Both settlement branches](../../ux-preview/tests/manager.mjs) trace nested inputs. [A descriptive settlement draft](../../ux-preview/tests/manager.mjs) checks refusal, comparison and preservation of the source. | Replay the full action sequence, remove shared identity evidence and trace publication and withdrawal through nested consumers. |
| Application revision | Select publication → bind operation inputs → validate → save revision | Partial | [UX-R1-02 Evidence explains](../../ux-preview/tests/repair.mjs) exposes a disconnected price. [Inspect, keep, migrate calendar B](../../ux-preview/tests/browser.mjs) saves a run with changed inputs. | Save the application definition itself and verify the mapping after reopening. |
| Hierarchies | Switch from outcome to responsibility → follow the shared input → return → propose a changed rule | Partial | [Keyboard walkthrough](../../ux-preview/tests/browser.mjs) switches paths and returns focus. [Inspect one shared source](../../ux-preview/tests/replay.test.ts) checks the command list. | Change a rule and show which revision and review are invalidated. |
| Competing claims | Inspect local results → evaluate shared resources → inspect policy → compare a permitted allocation | Unperformed | No replay | Replay two promises against one lot, withhold a winner, then apply an authorised allocation. |

## Choose resources, participants and rules

| Requirement or interaction | User action | Standing | Local observation | Next missing proof |
|---|---|---|---|---|
| REQ-COMPUTE-001 | Overlay computational requirements | Partial | [G7 capacity](../../ux-preview/tests/trade.test.ts) changes worker and memory limits without changing the payable. | Apply a revisioned overlay with per-step overrides, unknown limits and conflicting units. |
| REQ-COMPUTE-002 | Compare realisations | Partial | [G7 capacity](../../ux-preview/tests/trade.test.ts) compares one, four and degraded workers. [Inspect, keep, migrate calendar B](../../ux-preview/tests/browser.mjs) shows the deadline misses. | Exercise the eight-worker refusal, total cost, target binding and outstanding runtime measurements. |
| REQ-COMPUTE-003 | Combine human and machine work | Partial | [Manual and service preparation](../../ux-preview/tests/trade.test.ts) compares manual and service handovers, waits and refusal. | Assign roles and verify competence, completion evidence and workload at each handover. |
| REQ-OVERLAY-001 | Apply an owned rule | Partial | [Observing the supplied record](../../ux-preview/tests/trade.test.ts) exposes the simulated ACL-1 and APR-1 conflict. | Apply multiple owned revisions and test applicability, precedence and blocked readiness. |
| REQ-OVERLAY-002 | Account for consequences | Partial | [Manual and service preparation](../../ux-preview/tests/trade.test.ts) follows the queue and lock. [Observing the supplied record](../../ux-preview/tests/trade.test.ts) exposes the recovery obligation. | Trace recursively added work, shared cost, independent attestations and the exploration bound. |
| REQ-RISK-001 | Assess and reassess exposure | Partial | [Manual and service preparation](../../ux-preview/tests/trade.test.ts) contrasts absence, an authorised substitute and unknown authority. | Select a risk peer and reassess separate exposures and other commitments after a confirmed response. |
| Risk and response | Assess → change availability → propose a response → confirm or withhold evidence → reassess | Partial | [Manual and service preparation](../../ux-preview/tests/trade.test.ts) checks the ten-minute gap and the 16:27 substitute decision. | Replay one case before and after mitigation, with and without evidence of completion. |
| Computation and target | Set bounds → compare realisations → select plan | Partial | [Inspect, keep, migrate calendar B](../../ux-preview/tests/browser.mjs) changes the service plan. [G7 capacity](../../ux-preview/tests/trade.test.ts) checks time and memory. | Bind the selected plan to a capable target and verify remaining margins and costs. |
| People, machines and handovers | Select a procedure and service → assign roles → inspect the handover | Partial | [Manual and service preparation](../../ux-preview/tests/trade.test.ts) preserves the case across two preparation routes and refuses the same preparer. | Replay explicit assignment, authorisation and escalation from the controls. |
| Applicable rules | Apply an approval rule → inspect added work → trace recovery access to its source | Partial | [UX-R1-01 Denied access](../../ux-preview/tests/repair.mjs) checks denied reconciliation and escalation. | Follow an added obligation back to each policy owner and account for shared work. |

## Run, compare and recover

| Requirement or interaction | User action | Standing | Local observation | Next missing proof |
|---|---|---|---|---|
| REQ-RUN-001 | Exercise a process | Partial | [Keyboard walkthrough](../../ux-preview/tests/browser.mjs) steps and runs. [Inspect, keep, migrate calendar B](../../ux-preview/tests/browser.mjs) reopens a trace and locates the first difference. | Pause and resume a bounded authored revision and navigate from a stop to the faulty mapping. |
| REQ-RUN-002 | Contain and reproduce experiments | Partial | [Rejects altered traces](../../ux-preview/tests/storage.test.ts) rejects altered traces. [Keyboard walkthrough](../../ux-preview/tests/browser.mjs) checks an offline journey and disabled submission. | Reproduce from complete operation identities, clocks, bounds and replies, then verify containment for every effect. |
| REQ-RUN-003 | Explain progress and interruption | Partial | [Manual and service preparation](../../ux-preview/tests/trade.test.ts) distinguishes waiting from a circular lock. [UX-R1-04 Stepped](../../ux-preview/tests/repair.mjs) reopens interrupted traces. | Select a scheduler and derive waits from transitions, including a timeout without a cycle. |
| Operating system model | Compare normal and degraded runs → inspect a circular wait → revise the handover | Partial | [G7 capacity](../../ux-preview/tests/trade.test.ts) changes capacity. [Manual and service preparation](../../ux-preview/tests/trade.test.ts) compares retained and released locks. | Replay one revision through degradation, circular wait and revised handover with a resource timeline. |
| Interrupted approval in a toy run | Lose the response → inspect simulated evidence → recover or escalate | Partial | [Only one linked observation](../../ux-preview/tests/replay.test.ts) verifies one linked observation. [UX-R1-04 Stepped](../../ux-preview/tests/repair.mjs) covers stepped recovery and denial after restart. | Replay the stepped save interruption with full command payloads and verify the escalation recipient. |
| Scenario and run | Set inputs → step or run → pause, reset or compare | Partial | [Step and reset](../../ux-preview/tests/replay.test.ts) checks reset. [Inspect, keep, migrate calendar B](../../ux-preview/tests/browser.mjs) compares runs without changing the original. | Replay pause and resume at a declared bound and compare the full observation sequence. |

## Review a build and return to the project

| Requirement or interaction | User action | Standing | Local observation | Next missing proof |
|---|---|---|---|---|
| REQ-BUILD-001 | Review the exact build | Partial | [Keyboard walkthrough](../../ux-preview/tests/browser.mjs) opens review, checks unavailable submission and returns without a write. | Verify all deliverables, failed scenarios, stale rejection and a single authorised test submission. |
| REQ-BUILD-002 | Observe and resume Builder work | Unperformed | No replay | Read the Builder identity, handle a decision and reconcile a lost reply across sessions. |
| REQ-BUILD-003 | Preserve project history | Partial | [An incompatible library](../../ux-preview/tests/browser.mjs) refuses incompatible data. [UX-R1-04 Older G7.1](../../ux-preview/tests/repair.mjs) preserves an older unlinked observation. | Verify project bindings and archive, reinstall and reopen with intact provenance and no replayed writes. |
| Reviewed build request | Review → cancel or submit once to Builder → observe | Partial | [Inspect one shared source](../../ux-preview/tests/replay.test.ts) opens and closes review without a business command. | Revalidate the target and revision at submission and confirm one correlated receipt. |
| Existing Builder work | Observe → respond to a named decision or recover | Unperformed | No replay | Recover an existing request, distinguish unknown from refusal and read back a named owner decision. |

## Operate both surfaces

| Requirement or interaction | User action | Standing | Local observation | Next missing proof |
|---|---|---|---|---|
| REQ-UX-001 | Keep both views consistent | Partial | [UX-R1-03](../../ux-preview/tests/repair.mjs) returns to the precise source path. [Another tab changes](../../ux-preview/tests/browser.mjs) forks a concurrent edit. | Refuse a stale authorised source change and show all affected consumers before editing. |
| REQ-UX-002 | Recover interrupted actions | Partial | [Unknown effect](../../ux-preview/tests/replay.test.ts) blocks writes pending observation. [UX-R1-04 A stepped check](../../ux-preview/tests/repair.mjs) recovers a lost local save response. | Survive restart with an unresolved external action and reconcile against its owner before retry. |
| REQ-UX-003 | Operate without a pointer | Partial | [Keyboard walkthrough](../../ux-preview/tests/browser.mjs) checks keyboard focus. [Narrow layout](../../ux-preview/tests/browser.mjs) exercises a narrow viewport. | Complete all paths by keyboard and resolve the 38 inconclusive contrast observations across six snapshots. |
| REQ-UX-004 | Prove interaction behaviour | Partial | [Draft, trial, save](../../ux-preview/tests/replay.test.ts) checks successful edits. [Mismatched replies](../../ux-preview/tests/replay.test.ts) ignores unrelated replies. [Interrupted run save](../../ux-preview/tests/replay.test.ts) resumes a run. | Supply exact final states and commands for every missing interaction, then obtain independent evaluation. |
