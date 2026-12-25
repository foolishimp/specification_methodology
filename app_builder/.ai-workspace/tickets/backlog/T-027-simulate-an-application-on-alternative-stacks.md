# T-027 Simulate an application on alternative stacks

| Field | Value |
|---|---|
| id | T-027 |
| title | Simulate an application on alternative stacks |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | As an application author, I can run one workload on different stacks, explain which I would choose and trace the result to the world model that produced it. |
| change_intent | Prove the journey from an application through Play and its layered composition to the underlying rules. Show how application priorities affect the choice of stack. |
| change_class | `product_reprice` |
| re_entry_point | [Simulate an application on alternative stacks](../../../specification/PRODUCT.md#simulate-an-application-on-alternative-stacks) |
| affected_boundary | App Builder, the shared canvas and Play · REQ-FLOW-001, REQ-COMPUTE-001 and 002, REQ-OVERLAY-001, REQ-RUN-001 to 003 and REQ-UX-001 |
| source_ticket | [T-018 layered canvas](T-018-explore-a-layered-canvas.md) · [T-026 Play](T-026-play-a-system-on-the-canvas.md) |
| intake_source | Jim requested the drill-down, application requirement weightings, instantiation on theoretical or real stacks such as EC2, and a simulation. He asked to add this roadmap to the Product and ticket the PoC. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-24T10:42:09+11:00 |
| created_at | 2026-12-24T10:42:39+11:00 |
| updated_at | 2026-12-24T11:27:57+11:00 |

## Which stack would you choose for the same application?

**target_truth.** Open the [G7 trade batch](../../../specification/requirements/TRADE.md#apply-a-computational-model) in App Builder. Choose two stacks, run the same 1,000 confirmations on each and explain the trade-off. Pause at the first difference. Follow the calculation back to its requirements, resource binding and model rule. Change what the application values, then change the available capacity. Explain why only the second change needs another simulation.

**superseded_truth.** The [existing player](../../../build_tenants/main/design/COVERAGE.md#simulation-foundations) can branch a handover and inspect evidence. The [capacity example](../../../build_tenants/main/design/PLAY.md#why-did-the-handover-stop) estimates 850 ms and 12 MiB with four workers. With three it estimates 1,102 ms and 10 MiB. That demonstrates a deadline failure. It leaves open how to bind alternative stacks, compare two feasible choices and trace a weighted preference to its source. Goals, Intent and current delivery priorities stay unchanged.

## Feature roadmap

| Player action | Capability to prove | What the player can explain |
|---|---|---|
| Open the application and enter Simulation | Pin the application revision, flow, scenario, clock, bounds and role. Keep one return path in the shared canvas. | Which workload is running and which facts can I see? |
| Inspect the layered composition | Follow a paused event to the step, shared dependencies, obligations and [application weightings](../../../specification/requirements/APPLICATION.md#req-compute-001-overlay-computational-requirements). | Which rules must hold and what can I trade off? |
| Open a world model and return | Resolve the exact operation, inputs, units, revision, evidence and owner. Show missing mappings. | Where did this estimate come from and what would change it? |
| Instantiate the application | Bind the same flow to a theoretical resource model and a [model of an existing stack](../../../specification/requirements/APPLICATION.md#req-compute-002-compare-realisations), such as an EC2-backed service. | Which software, capacity, placement and scheduling assumptions differ? |
| Run, compare and branch | [Simulate both bindings](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments), expose the first divergence and rank eligible results. | What finished, what waited, which option meets the limits and why do I prefer it? |

Keep the [capabilities](../../../specification/WORKSTREAMS.md#what-each-stream-owns) independently testable. Composition supplies a bound plan or a precise gap. The stack model supplies resource behaviour with units and evidence. The runner returns ordered events and measures. The application evaluates its constraints and weights. The canvas follows references into these results. Exchange versioned examples so each capability can be developed in parallel. Swap a compatible stack model without editing the application, runner or view. Reject an incompatible unit at the boundary.

## What would prove the PoC?

**evaluation_criteria.** Use one calculation stage and keep the approval decision separate. Check the four-worker, 12 MiB and 1,000 ms ceilings before scoring. Keep business outputs, ordering and decision rights fixed. Record estimates separately from observations.

1. **Change the preference.** Use the two synthetic fixtures below. For this test only, score latency from 1 at 800 ms to 0 at 1,000 ms and cost from 1 at one credit to 0 at five credits, linearly between the endpoints. Show the raw measurements or estimates, units, weights and contributions. Reversing the weights must reverse the preference with identical run histories. Equal weights give a tie.
2. **Change the stack.** In a copy, remove one worker from A before the batch. Reproduce the 102 ms miss and trace it to the longest share of 334 calculations. No saving can make that branch eligible. Preserve A and its original decision history. Reopen and rerun the same inputs to reproduce the same ordered events.
3. **Ground the comparison.** Substitute a model of an existing stack using a permitted, revisioned configuration and evidence for the workload. For EC2, show instance type and count, software, placement, capacity and the sources and dates of timing and cost assumptions. Withhold a required input and show exactly what cannot be decided. An example fixture alone leaves this check open. No credentials, provisioning or live calls.
4. **Walk back from the result.** Without coaching, locate the first difference and explain the rule, weighting and evidence. Return to the same branch, paused event, role, selection, camera and focus. Repeat in isometric and top-down views and by keyboard with motion off. In the host-independent sidecar use [MCP interchange](../../../build_tenants/main/design/MCP.md#workspace-interchange). Keep the shared origin unchanged. No desktop automation.

| Synthetic stack | Calculation with four workers | Cost per batch | 70% latency, 30% cost | 30% latency, 70% cost |
|---|---|---|---|---|
| A | 750 ms of work + 100 ms overhead = 850 ms | 4 credits | 0.60 | 0.40 |
| B | 750 ms of work + 200 ms overhead = 950 ms | 2 credits | 0.40 | 0.60 |

The credits and alternative overhead are illustrative PoC inputs. Higher scores are preferred. Neither row describes measured cloud performance or pricing.

**proof_surface.** Return the pinned scenario, model and stack revisions, evidence and gaps, weight calculations, event histories, first difference, refusal and replay checks, compatible substitution result and unaided observations. Recheck the [interaction evidence](../../../contracts/ux/REVIEW.md#required-design-evidence). For page changes require zero breaches from `stdo check-references --definition stdo_app_builder.json` and preserve all prior citers identified with `--cited TARGET`.

**non_closure_conditions.** Keep open if the player cannot explain a choice, a missing value is treated as zero, preferences override obligations, a view changes the run, a substitute needs coordinated code changes, the baseline is lost or any real action is issued.

**closure_law.** Have the exact PoC and its evidence assessed independently. Return findings to Jim for the decision on what to keep, change or discard. The [PoC sprint guide](../../../contracts/POC.md#open-one-record) applies if a disposable sprint is chosen.

## Intake and next step

Jim authorised the proposed Product and requirements edits and this backlog record. Direct Writer scope ends with documentation and reference checks. The [project frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and verified STDO 3.3.5 govern. The optional workflow index declined coverage because this Product has not adopted the workflow defaults. The installed standards govern directly. Execution contract remains `drafted`.

**Intake checks.** The existing G7 handover run reproduced the packaged four-worker and three-worker results. A separate arithmetic check confirmed both score reversals and the equal-weight tie. The Method and Builder binding checks passed. The reference check found zero breaches across 327 files and preserved all prior citations to the affected pages. The weighted application journey and the real stack comparison remain untested.

**At intake.** The first step proposed was to bind the examples and compare their traces without a host or canvas. Jim subsequently authorised the local candidate below.

## Local candidate

**Assignment and start · 2026-12-24 11:07 Sydney.** Jim's “work through this now” grants the direct Writer the main tenant design, tests, code, offline package, checks and this work record for the preceding ticket (`a457f3164584`). The Executive assigned the headless comparison first, then the player and MCP checks against it. This client entered the separate direct Writer role. Use high reasoning for evidence boundaries and replay, ordinary implementation effort for the view and deterministic checks wherever possible. The existing client cannot change or independently confirm its issued effort. Return the candidate and remaining gaps here. No live Builder, cloud, desktop, Git publication or acceptance. Managed execution is still drafted. No independent reviewer has received the new subject.

**Basis.** The installed Method and Product definition (`be92e04ba9ec`) reverified at entry. The same optional context limit applies. Retain the existing Play and sidecar candidates and their evidence. Use an actual offline Node worker pool for the real stack check. No EC2 observations were supplied.

**Headless return · 11:10 Sydney.** The Writer captured a dated offline four-worker [Node sample](../../../build_tenants/main/code/simulation/stacks/node.json) at 11:09. Each output matched G7. All six [comparison checks](../../../build_tenants/main/tests/stacks.test.ts) passed at 11:10 after distinguishing the playback timer generation from the saved domain history. TypeScript passed. The missing memory and price evidence stays explicit. The Executive retained this result for the player increment. The direct Writer started the browser and MCP cases at 11:11 against the same controls. Independent QA remains pending.

**Player return · 11:15 Sydney.** The first four browser and MCP paths passed after stopping the nested inspector's close event at its own boundary. The earlier failing checks had lost the outer trial in App Builder and the MCP panel. The Executive retained the comparison and assigned the direct Writer the remaining source trace and EC2 model paths at 11:16, then the full offline and package checks. The current scope covers supplied configuration and workload evidence only. No live provider, desktop or acceptance effects.

## Candidate for independent evaluation

**Start here.** Open `build_tenants/main/dist/multiverse-lab/t027-stacks/index.html` from the Multiverse folder. It starts on G7 stacks. App Builder also offers **Gas settlement → Compare stacks** on the original plan. In the paired workspace use **Play examples → G7 stacks**. The [walkthrough](../../../build_tenants/main/code/simulation/WALKTHROUGH.md#which-stack-meets-the-deadline) lists the four saved examples.

**Writer return · 11:27 Sydney.** The [player](../../../build_tenants/main/code/simulation/ui/Stacks.tsx) binds two configurations, plays the bounded histories and follows [the selected source](../../../build_tenants/main/code/simulation/ui/StackTrace.tsx) into the declared G7 world models. Comparing raw durations preserves differences hidden by rounding. The [capacity](../../../build_tenants/main/code/simulation/stacks/capacity.ts), [runner](../../../build_tenants/main/code/simulation/stacks/runner.ts) and [weighting](../../../build_tenants/main/code/simulation/stacks/weights.ts) modules built separately and reproduced the same comparison. A.1 and B.1 finish at 850 and 950 ms. Reweighting reverses 0.60 and 0.40 and equal weights give 0.50 each. Removing one worker from A.1 stops its copy at 1,102 ms. The original stays available.

The actual Node worker sample processed 1,000 repeated synthetic G7 confirmations in 58.45 ms on one warm pool. It cannot establish isolated working space or cost. The optional [EC2 editor](../../../build_tenants/main/code/simulation/ui/CloudModel.tsx) uses an explicitly supplied configuration and estimates. A scripts-only MCP host initially blocked HTML form submission. A local button now validates and applies the model with no form submission or additional permission. Both engines passed after repair. Missing cost with a nonzero weight withholds the ranking.

**Writer checks · 11:24–11:27.** All 354 Node and service checks and 269 browser checks passed with zero skips. The extracted package passed all 40 file checks and kept the original induction byte for byte. Chromium and WebKit each opened all four saved examples and passed five packaged MCP and isolation probes. The tested application routes restored the same paused event, camera, zoom, station and keyboard focus. Automated accessibility scans found no violations on the sampled result, model and editor views. Fourteen inconclusive contrast results were checked separately against computed colours and gradient endpoints. The lowest ratio in that result view was 6.95 to 1. Installed Method, separate Builder binding and source probes passed. The reference check found zero breaches across 341 files with 22 destinations outside the check. All 27 preceding citations of the edited guides still resolve.

**Executive disposition.** The local candidate is ready for independent evaluation. Under `build_tenants/main/dist/multiverse-lab`, verify `t027-stacks.zip` against SHA-256 `bc8ad6bef4b8e9266424dadfa6fc6ce29cc195c6bad5c80429b2259a81ffa682`. The evidence manifest in `t027-stacks-evidence` has SHA-256 `7840aa04584f86bcb5a5f7d89ed6b41bb744831a0d5f6699bbfaf1a57a9a4180`. It covers the source inventory, application, screenshots, checks, sample and `REVIEW.md`. The prepared manual assignment asks an independent evaluator to assess that frozen subject against the challenge and return evidence to Jim. Use ordinary review effort and raise it for ambiguous source or authority findings. No reviewer receipt, independent QA interval or unaided observation is claimed.

**Open.** Jim retains the feature decision. The [coverage map](../../../build_tenants/main/design/COVERAGE.md#simulation-foundations) bounds this proof to the G7 batch. General bindings, measured EC2 capacity and pricing, and live client ergonomics remain open. No live service, desktop action, dispatch, ticket move, commit, publication or release was performed.
