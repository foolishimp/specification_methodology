# Multiverse · Feature register

[Browse and filter](.ai-workspace/work/T-051/index.html) · [Spreadsheet CSV](FEATURES.csv) · [Service contracts](.ai-workspace/work/T-051/SERVICES.md) · [Handoff investigation](.ai-workspace/work/T-051/README.md) · [Priority order](BACKLOG.md)

**103 actions · 22 outcomes · six layers · 30 December 2026**

This is a review list of what a person or system should be able to do. It expands the [22 outcomes](.ai-workspace/feature-plan/FEATURES.md) and connects every currently numbered interaction requirement. An action is a proposed unit for discussion. Its requirement is a related source, sometimes broader or narrower than the action. The register makes no claim that all clauses are covered or that a particular action was built.

The [781 evidence rows](.ai-workspace/feature-plan/trace.csv) include failures and proposals. Each outcome links to its own studies, dependencies, transfer limits and work. Keep the [61 adverse observations](.ai-workspace/feature-plan/PRESERVATION.md#challenges) in view. The [Phase 0 proposal](specification/proposals/formal-induction/README.md) and the later handoff checks add evidence outside those counts.

## What is missing between products?

STDO provides the world model builder, common tools and rules. Each publisher needs a way to serve a revision and its operations. A computational realisation supplies a particular way to carry out an operation. Multiverse needs project services, simulation engines, authorised bindings and a rich viewer over the mesh.

The six questions below classify the same actions by their main service boundary. These proposed responsibilities are additional design work. They are neither six new Products nor six extra delivered features. Keep the [ownership and transaction decisions](.ai-workspace/work/T-051/SERVICES.md) open.

| Boundary | Related actions | Decision to settle |
|---|---:|---|
| S1 · Publish a model | 7 | Who can publish an immutable revision and decide a conflict? |
| S2 · Serve a mesh | 11 | How does a reader resolve and follow exact revisions across independent owners? |
| S3 · Change a project | 13 | What belongs to a project edit, a placement, a draft copy or a source revision? |
| S4 · Bind computation | 15 | How does a declared operation select a permitted implementation and mode? |
| S5 · Execute and reconcile | 19 | Who commits a command and resolves an uncertain external effect? |
| S6 · Observe and return | 38 | Which observation can a reader recover and which parts of the visit remain private? |

## Feature list by layer

### 1 · World and purpose

#### [MV01](.ai-workspace/feature-plan/FEATURES.md#MV01) · Author a world independently of a running app

Existing evidence applies to the whole outcome · 11 rows · Separate · T-001 T-025 T-042

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV01.01 | Build a model from documents, observation or a direct statement | [REQ-MODEL-001](specification/requirements/MODELS.md#req-model-001-discover-and-inspect) | S1 |
| MV01.02 | Inspect inferred entities, relationships, evidence and unresolved assumptions | [REQ-MODEL-001](specification/requirements/MODELS.md#req-model-001-discover-and-inspect) | S1 |
| MV01.03 | Edit an incomplete draft, compare revisions and retain ancestry | [REQ-MODEL-002](specification/requirements/MODELS.md#req-model-002-propose-and-compare-revisions) | S1 |
| MV01.04 | Check ownership and authority before publication | [REQ-MODEL-003](specification/requirements/MODELS.md#req-model-003-respect-model-authority) | S1 |
| MV01.05 | Pin a published revision and decide whether to adopt its successor | [REQ-MODEL-004](specification/requirements/MODELS.md#req-model-004-keep-consumer-choices-explicit) | S3 |
| MV01.06 | Define measures, units and rounding in the owning peer model | [REQ-MODEL-005](specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) | S1 |

#### [MV05](.ai-workspace/feature-plan/FEATURES.md#MV05) · Trace a claim to its exact source, version and builder

Existing evidence applies to the whole outcome · 38 rows · Scoped hold · T-008 T-015 T-042 T-049 T-051 B-010

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV05.01 | Trace a result to its source, operation, exact revision and builder | [REQ-MODEL-001](specification/requirements/MODELS.md#req-model-001-discover-and-inspect) | S2 |
| MV05.02 | Resolve missing, withdrawn or conflicting sources without silently substituting | [REQ-MODEL-004](specification/requirements/MODELS.md#req-model-004-keep-consumer-choices-explicit) | S2 |
| MV05.03 | Inspect the chain from a requirement to its tests and built evidence | [REQ-BUILD-001](specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) | S2 |

#### [MV21](.ai-workspace/feature-plan/FEATURES.md#MV21) · Turn an intention and constraints into a reviewable proposed flow

Existing evidence applies to the whole outcome · 4 rows · Partial · T-017 T-039 T-042 T-049

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV21.01 | Recover the intention, constraints and unfulfilled requirements | [REQ-FLOW-001](specification/requirements/APPLICATION.md#req-flow-001-define-an-application) | S3 |
| MV21.02 | Propose a flow and expose assumptions for human review | [REQ-FLOW-001](specification/requirements/APPLICATION.md#req-flow-001-define-an-application) | S3 |
| MV21.03 | Compare a proposed change with the current design and its consumers | [REQ-COMPOSE-006](specification/requirements/COMPOSITION.md#req-compose-006-govern-nested-changes) | S3 |

### 2 · Application and composition

#### [MV02](.ai-workspace/feature-plan/FEATURES.md#MV02) · Compose model algorithms into a versioned App Definition

Existing evidence applies to the whole outcome · 33 rows · Partial · T-016 T-028 T-029 T-042 T-043

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV02.01 | Assemble an App Definition with named model and algorithm revisions | [REQ-FLOW-001](specification/requirements/APPLICATION.md#req-flow-001-define-an-application) | S3 |
| MV02.02 | Distinguish a descriptive link from a binding that supplies a value | [REQ-FLOW-002](specification/requirements/APPLICATION.md#req-flow-002-validate-the-meaning-of-connections) | S3 |
| MV02.03 | Validate inputs, outputs, dimensions, units and conversions | [REQ-FLOW-002](specification/requirements/APPLICATION.md#req-flow-002-validate-the-meaning-of-connections) | S4 |
| MV02.04 | Give a combined operation its own contract and reuse it recursively | [REQ-COMPOSE-003](specification/requirements/COMPOSITION.md#req-compose-003-define-and-reuse-a-combined-operation) | S4 |
| MV02.05 | Apply a versioned computational model and priorities to an application | [REQ-COMPUTE-001](specification/requirements/APPLICATION.md#req-compute-001-overlay-computational-requirements) | S4 |
| MV02.06 | Bind human work, automation and escalation to named roles | [REQ-COMPUTE-003](specification/requirements/APPLICATION.md#req-compute-003-combine-human-and-machine-work) | S4 |
| MV02.07 | Apply a rule overlay to an application revision and retain its owner | [REQ-OVERLAY-001](specification/requirements/APPLICATION.md#req-overlay-001-apply-an-owned-rule) | S4 |
| MV02.08 | Trace an overlay to new work, costs, controls and obligations | [REQ-OVERLAY-002](specification/requirements/APPLICATION.md#req-overlay-002-account-for-consequences) | S4 |

#### [MV06](.ai-workspace/feature-plan/FEATURES.md#MV06) · Apply one construction to distinct domains without moving their rules

Existing evidence applies to the whole outcome · 33 rows · Separate · T-009 T-010 T-043 T-044

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV06.01 | Discover peer operations by behaviour across a mesh of models | [REQ-COMPOSE-001](specification/requirements/COMPOSITION.md#req-compose-001-select-peers-by-behaviour) | S2 |
| MV06.02 | Choose a hierarchy and distinguish aggregation from new behaviour | [REQ-COMPOSE-002](specification/requirements/COMPOSITION.md#req-compose-002-apply-a-hierarchy) | S2 |
| MV06.03 | Account once for identities, conserved quantities and effects | [REQ-COMPOSE-004](specification/requirements/COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects) | S4 |
| MV06.04 | Reuse one construction across finance, shipment, energy and software examples | [REQ-COMPOSE-007](specification/requirements/COMPOSITION.md#req-compose-007-demonstrate-the-distinctions) | S4 |
| MV06.05 | Change a measure without embedding domain rules in the renderer | [REQ-MODEL-005](specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) | S4 |

#### [MV07](.ai-workspace/feature-plan/FEATURES.md#MV07) · Connect producer and consumer positions across clocks

Existing evidence applies to the whole outcome · 18 rows · Partial · T-027 T-028 T-029 T-044

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV07.01 | Identify producer and consumer ports, interpretation and clock | [REQ-FLOW-002](specification/requirements/APPLICATION.md#req-flow-002-validate-the-meaning-of-connections) | S4 |
| MV07.02 | Bound recursion, detect cycles and preserve a prior result | [REQ-COMPOSE-005](specification/requirements/COMPOSITION.md#req-compose-005-bound-repetition-and-preserve-evidence) | S4 |
| MV07.03 | Join independent streams at explicit positions and handle missing deliveries | [REQ-COMPOSE-004](specification/requirements/COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects) | S5 |
| MV07.04 | Trace a changed dependency through its enclosing compositions | [REQ-COMPOSE-006](specification/requirements/COMPOSITION.md#req-compose-006-govern-nested-changes) | S3 |

### 3 · Running machine

#### [MV08](.ai-workspace/feature-plan/FEATURES.md#MV08) · Run a named instance, record events and branch without rewriting the case

Existing evidence applies to the whole outcome · 41 rows · Carried · T-011 T-019 T-030 T-035 T-043 T-044

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV08.01 | Instantiate an application at pinned revisions and a chosen scenario | [REQ-RUN-001](specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) | S5 |
| MV08.02 | Keep a simulation distinct from an authorised binding to a real system | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S5 |
| MV08.03 | Record ordered events, commands, inputs, outcomes and costs per instance | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S5 |
| MV08.04 | Branch at an event, replay and compare without changing the original | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S5 |
| MV08.05 | Inspect progress, failure, interruption and outstanding work | [REQ-RUN-003](specification/requirements/DELIVERY.md#req-run-003-explain-progress-and-interruption) | S5 |

#### [MV11](.ai-workspace/feature-plan/FEATURES.md#MV11) · Pause, predict, intervene and replay in a safe sandbox

Existing evidence applies to the whole outcome · 22 rows · Separate · T-026 T-036 T-048

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV11.01 | Play a goal with roles, limits, feedback and consequences | [REQ-RUN-001](specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) | S5 |
| MV11.02 | Make a prediction before revealing the result | [REQ-RUN-001](specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) | S5 |
| MV11.03 | Pause, step, seek and replay a contained experiment | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S5 |
| MV11.04 | Intervene in a copy and distinguish a changed outcome from an observation | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S5 |

#### [MV22](.ai-workspace/feature-plan/FEATURES.md#MV22) · Compare cost, capacity and scheduling on alternative stacks

Existing evidence applies to the whole outcome · 29 rows · Partial · T-026 T-027 T-028 T-048

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV22.01 | Compare alternative algorithms, execution plans and stacks | [REQ-COMPUTE-002](specification/requirements/APPLICATION.md#req-compute-002-compare-realisations) | S4 |
| MV22.02 | Compare latency, cost, resource requirements and quality | [REQ-COMPUTE-002](specification/requirements/APPLICATION.md#req-compute-002-compare-realisations) | S4 |
| MV22.03 | Change weights or priorities and explain the resulting choice | [REQ-COMPUTE-001](specification/requirements/APPLICATION.md#req-compute-001-overlay-computational-requirements) | S4 |
| MV22.04 | Model shared capacity, scheduling and competition between applications | [REQ-RUN-003](specification/requirements/DELIVERY.md#req-run-003-explain-progress-and-interruption) | S5 |

### 4 · Knowledge, authority and assessment

#### [MV09](.ai-workspace/feature-plan/FEATURES.md#MV09) · Explain a missing event and compare alternatives at one cut

Existing evidence applies to the whole outcome · 20 rows · Partial · T-026 T-031 T-044 T-045

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV09.01 | Ask what could have been known at a stated time and role | [REQ-RUN-001](specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) | S6 |
| MV09.02 | Separate absence, delay, missing coverage and contradictory evidence | [REQ-RUN-003](specification/requirements/DELIVERY.md#req-run-003-explain-progress-and-interruption) | S6 |
| MV09.03 | Compare commitments, exposure, mitigation and residual risk | [REQ-RISK-001](specification/requirements/COMPOSITION.md#req-risk-001-assess-and-reassess-exposure) | S6 |
| MV09.04 | Explain a decision using the original record and reassess it later | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S6 |

#### [MV10](.ai-workspace/feature-plan/FEATURES.md#MV10) · See only permitted answers over the same running system

Existing evidence applies to the whole outcome · 15 rows · Partial · T-032 T-041 T-045 T-046 T-050

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV10.01 | Give independent readers permitted answers over one model or run | [REQ-MODEL-003](specification/requirements/MODELS.md#req-model-003-respect-model-authority) | S2 |
| MV10.02 | Recheck permission on every disclosure and disregard a stale reply | [REQ-MODEL-003](specification/requirements/MODELS.md#req-model-003-respect-model-authority) | S2 |
| MV10.03 | Explain withheld support and retain a permitted route to recovery | [REQ-MODEL-004](specification/requirements/MODELS.md#req-model-004-keep-consumer-choices-explicit) | S2 |
| MV10.04 | Compare observations across branches and different readings of a shared history | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S6 |

#### [MV17](.ai-workspace/feature-plan/FEATURES.md#MV17) · Read a bounded window while a project advances

Existing evidence applies to the whole outcome · 32 rows · Partial · T-037 T-038

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV17.01 | Request a bounded spatial region or time window before or during a run | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S2 |
| MV17.02 | Follow updates, pin a confirmed reading or reconnect from a known position | [REQ-RUN-003](specification/requirements/DELIVERY.md#req-run-003-explain-progress-and-interruption) | S2 |
| MV17.03 | Measure work, bytes and responsiveness with distant or overlapping content | [REQ-UX-004](specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) | S2 |
| MV17.04 | Let a run advance with zero, one or several viewers | [REQ-RUN-002](specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) | S5 |

#### [MV19](.ai-workspace/feature-plan/FEATURES.md#MV19) · Authorise exact effects, reconcile interruptions and retain recourse

Existing evidence applies to the whole outcome · 36 rows · Partial · T-012 T-020 T-022 T-024 T-039 T-049 T-050

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV19.01 | Inspect target, proposed effect and evidence before commissioning work | [REQ-BUILD-001](specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) | S5 |
| MV19.02 | Check the exact grant at execution and reconcile a lost reply | [REQ-UX-002](specification/requirements/UX.md#req-ux-002-recover-interrupted-actions) | S5 |
| MV19.03 | Resume or refuse interrupted delivery without issuing a duplicate effect | [REQ-BUILD-002](specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) | S5 |
| MV19.04 | Constrain delegated action by principal, purpose, expiry and withdrawal | [REQ-MODEL-003](specification/requirements/MODELS.md#req-model-003-respect-model-authority) | S5 |
| MV19.05 | Record recourse, outstanding duties and cross-owner remedies | [REQ-RISK-001](specification/requirements/COMPOSITION.md#req-risk-001-assess-and-reassess-exposure) | S5 |

### 5 · Representation and workspace

#### [MV03](.ai-workspace/feature-plan/FEATURES.md#MV03) · Resume privately, exchange a selected view and forget local data

Existing evidence applies to the whole outcome · 42 rows · Split · T-014 T-024 T-025 T-046 T-051

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV03.01 | Create a project, add models and retain exact member revisions | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S3 |
| MV03.02 | Export and reopen a project separately from a private copy | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S3 |
| MV03.03 | Resume a personal place after restart and explain an unavailable location | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV03.04 | Preview, share, visit, update or retire one named perspective | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S6 |
| MV03.05 | Separate local profiles and forget private navigation data | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S6 |

#### [MV04](.ai-workspace/feature-plan/FEATURES.md#MV04) · Find, keep and retrace visits, annotate feedback and compare routes

Existing evidence applies to the whole outcome · 50 rows · Split · T-001 T-002 T-003 T-004 T-005 T-006 T-007 T-018 T-021 T-023 T-047 T-051

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV04.01 | Reopen a starter, search by name and tell similar results apart | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV04.02 | Keep related items, change between map and ordered list and retrace a link | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV04.03 | Operate with the keyboard and restore focus on the exact control | [REQ-UX-003](specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) | S6 |
| MV04.04 | Create feedback on a selected visit without losing its original context | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV04.05 | Preview and copy a selected navigation log without private notes | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S6 |
| MV04.06 | Replay an alternative route and identify the first difference and annotations | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |

#### [MV12](.ai-workspace/feature-plan/FEATURES.md#MV12) · Link or pin subject and time separately and return to the selected event

Existing evidence applies to the whole outcome · 39 rows · Split · T-033 T-034 T-036 T-046 T-047 T-051

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV12.01 | Link subjects independently of clocks across panes | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV12.02 | Freeze a reading in one pane while another follows the current position | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV12.03 | Inspect only the selected event’s disclosed producer or stay at the receipt | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV12.04 | Return through nested visits to the exact occurrence, path and focus | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |

#### [MV13](.ai-workspace/feature-plan/FEATURES.md#MV13) · Move continuously across bounded worlds and choose local or global detail

Existing evidence applies to the whole outcome · 104 rows · Split · T-037 T-038 T-047

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV13.01 | Navigate bounded regions and projects within a continuous spatial canvas | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV13.02 | Pan, wheel, pinch and expand around the pointer or gesture centre | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV13.03 | Locate the current region with a minimap, breadcrumbs and an overview | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV13.04 | Distinguish semantic zoom, drill-down, drill-through and overlay | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV13.05 | Set automatic, held or maximum detail globally or per region | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV13.06 | Place one subject in several contexts and reach its counterpart | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |

#### [MV14](.ai-workspace/feature-plan/FEATURES.md#MV14) · Change drawing, motion and overlay without changing the answer

Existing evidence applies to the whole outcome · 25 rows · Split · T-034 T-037 T-046 T-047

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV14.01 | Change skins, motion and relationship encodings without changing the machine | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV14.02 | Layer formal, observed and hypothetical views over a common subject | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV14.03 | Inspect the meaning behind a line, colour, icon, number or animation | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV14.04 | Check successful and refused interactions across representations | [REQ-UX-004](specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) | S6 |

#### [MV15](.ai-workspace/feature-plan/FEATURES.md#MV15) · Compose personal HUDs and restore an earlier split without a Save prompt

Existing evidence applies to the whole outcome · 44 rows · Split · T-025 T-040 T-041 T-046 T-047

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV15.01 | Split, resize, reorder and close independent viewports | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV15.02 | Configure a HUD per viewport with global and local context | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV15.03 | Capture categorised layout history automatically without a Save dialogue | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S6 |
| MV15.04 | Restore a prior layout and optionally pin, label or unpin it | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S6 |
| MV15.05 | Reopen a layout under current permissions without recovering old authority | [REQ-MODEL-003](specification/requirements/MODELS.md#req-model-003-respect-model-authority) | S6 |

#### [MV16](.ai-workspace/feature-plan/FEATURES.md#MV16) · Place, connect, copy, edit and run on one authoring canvas

Existing evidence applies to the whole outcome · 18 rows · Separate · T-037 T-038 T-047 T-051

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV16.01 | Place models and connect typed ports on one authoring canvas | [REQ-FLOW-001](specification/requirements/APPLICATION.md#req-flow-001-define-an-application) | S3 |
| MV16.02 | Duplicate an application, edit a copy and preserve the original | [REQ-COMPOSE-006](specification/requirements/COMPOSITION.md#req-compose-006-govern-nested-changes) | S3 |
| MV16.03 | Run the copy and inspect the same step through World, Systems and Timeline | [REQ-RUN-001](specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) | S5 |
| MV16.04 | Provide an ordered, keyboard-operable path through canvas work | [REQ-UX-003](specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) | S3 |

#### [MV18](.ai-workspace/feature-plan/FEATURES.md#MV18) · Review a proposal beside a conversation without losing local control

Existing evidence applies to the whole outcome · 34 rows · Separate · T-013 T-022 T-024 T-049 T-050

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV18.01 | Review a model and a proposal beside a conversation | [REQ-UX-001](specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) | S6 |
| MV18.02 | Select what a copilot may see and withdraw the share | [REQ-MODEL-003](specification/requirements/MODELS.md#req-model-003-respect-model-authority) | S6 |
| MV18.03 | Let a personal proxy propose work through the user’s explicit authority | [REQ-UX-002](specification/requirements/UX.md#req-ux-002-recover-interrupted-actions) | S6 |
| MV18.04 | Keep conversation, application focus and fallback controls independently usable | [REQ-UX-003](specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) | S6 |

### 6 · Evolution

#### [MV20](.ai-workspace/feature-plan/FEATURES.md#MV20) · Use Multiverse to inspect, specify, build and challenge its successor

Existing evidence applies to the whole outcome · 93 rows · Partial · T-012 T-039 T-049 T-051

| ID | Capability to examine | Related requirement | Boundary |
|---|---|---|---|
| MV20.01 | Model Multiverse in Multiverse and propose an immutable successor | [REQ-MODEL-002](specification/requirements/MODELS.md#req-model-002-propose-and-compare-revisions) | S1 |
| MV20.02 | Connect a promised outcome to requirements, Lean declarations, design and code | [REQ-BUILD-001](specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) | S4 |
| MV20.03 | Commission a bounded build and inspect its result through Multiverse | [REQ-BUILD-002](specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) | S5 |
| MV20.04 | Compare earlier and successor revisions, challenges and affected consumers | [REQ-MODEL-004](specification/requirements/MODELS.md#req-model-004-keep-consumer-choices-explicit) | S1 |
| MV20.05 | Selectively adopt or roll back a revision while retaining evidence and duties | [REQ-MODEL-002](specification/requirements/MODELS.md#req-model-002-propose-and-compare-revisions) | S3 |
| MV20.06 | Trace an observed failure back to the first inadequate decision | [REQ-BUILD-003](specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) | S6 |

## How to challenge the list

- Try the [seven canvas journeys](specification/requirements/CANVAS_FLOWS.md). The first comes from the owner. The remaining six are proposals.
- Run the [G7 walkthrough](specification/requirements/TRADE.md) and the [cross-domain cases](specification/requirements/USE_CASES.md) against the same contracts. Keep the [decisions and risks](specification/requirements/DECISIONS.md) attached to the affected uses.
- Check the [13 facets and 19 computational groups](.ai-workspace/feature-plan/FEATURES.md) and [candidate algorithms](specification/requirements/COMPUTATIONAL_PATTERNS.md) before proposing another primitive.
- Challenge formal coverage with the [four Phase 0 obligations](build_tenants/main/design/induction/requirements.md). A missing model declaration or cross-model obligation must remain visible.

### Scope and changes

These identifiers are local to this inventory. Existing outcome IDs, requirement IDs, ticket ownership and prioritisation remain intact. For new evidence, compare the outcome, its uses and the original failure before adding an action or ticket. Retain superseded observations. Proposed transaction boundaries require a separate decision before use as a service specification.
