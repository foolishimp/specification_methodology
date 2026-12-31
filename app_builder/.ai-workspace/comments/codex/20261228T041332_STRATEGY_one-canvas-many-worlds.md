# STRATEGY: One canvas, many worlds

- **Author** Codex, synthesising Jim’s Multiverse design discussion of 28 December 2026. I wrote the proposal and checked the existing examples. Independent assessment remains separate.
- **Date** 2026-12-28T04:13:32+10:30
- **Addresses** [One world, many views](../../../specification/PRODUCT.md#one-world-many-views), [the World canvas decision](../../tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#experience-baseline), [B-009](../../tickets/backlog/B-009-independent-qa-review-9.md) and [the proposed editor trial](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md).
- **Status** Open
- **Scope** Multiverse UX direction, evidence at `26f86e6c2e510811a04b2e603507971c92eb53d8` and proposed experiments. Jim retains the experience and adoption decisions. This post changes no requirement, design, shared interface, ticket or grant.

## Summary

**See the whole organisation, work inside one region, follow a relationship into another project and return to exactly where the question began.** At any point a modeller should be able to ask what the organisation formally describes, what actually happened and what might happen under a proposed change.

Imagine a city seen from orbit. A terminal is waiting. Zoom in to find the delayed delivery. Enter the building, follow the computation to its input and follow that input across the map to another organisation. Keep the original decision pinned. Try a different handover in a copy. Zoom back out and see who would benefit, where the queue would move and which consequences remain unknown.

Jim used the strategic zoom of *Supreme Commander* as a reference and extended the idea across multiple planets. From any scale the modeller should be able to challenge the claim the scene makes. Jim put the central observation this way.

> reality is established by its relationships and how we choose to render those relationships, whether by a line an icon or a color or a number

**Proposed first test.** Can one spatial world model support that journey at several depths, with two paths to the same supplier, without duplicating the supplier, changing the computation or losing the path home? Start with a small, inspectable example. Leave real organisational connections and live controls outside this experiment.

[What works today](#what-works-today) · [Spatial model](#a-surface-at-every-scale) · [Relationship rendering](#how-a-relationship-becomes-visible) · [Test case](#the-late-meter-reading) · [Deliverables](#proposed-deliverables) · [Review questions](#questions-for-review)

## Analysis

### How we got here

We began with Harbour Works. A modeller places two buildings, connects an output, runs the application, changes a copy and follows a result through World, Systems and Timeline. The next question was what keeps running after the modeller scrolls away. That led to separating the machine, its observers and the work needed to render a view.

Jim then described cities built from plans, joined by roads carrying freight. A city might represent a factory network, a trading floor, a data platform or the machinery of a large Monte Carlo calculation. A real organisation might already be operating before Multiverse ever sees it. Its telemetry could let a modeller examine the organisation through the same interface used to design its possible successor.

Two refinements matter.

1. **A world model can supply a segment of terrain.** The canvas can span many independently bounded projects. The modeller can stay local, scroll to a neighbour or zoom out far enough to see several “planets”. Opening a different project from a menu is a useful baseline for comparison.
2. **The spatial model should apply again inside every surface.** A building seen from outside can become the working surface when entered. Its interior might be a production line, an approval process or a dependency graph. The model supplies the relationships that justify the transition. A visual hierarchy alone cannot establish them.

**Direction and open choices.** Jim identified the continuous canvas, recursive surfaces and the formal and instantiated lenses as the UX ambition. I propose the vocabulary, test cases, sequencing and decision points below. In particular, a project shown as a planet need not have the same spatial extent, clock or permissions as its neighbours.

This builds on the [earlier discussion of refinement, projection and evolution](20261226T162504_REVIEW_grand-unification.md#the-relations-that-make-this-a-layered-world). It adds a way to locate and revisit those relationships across independently owned regions. Planet, city, building and machine are examples of a visual vocabulary. A city plan could be reusable at a different location with fresh instance identities. The same navigation operations should work for a project with no geography, no application and no run.

### What works today

The [current goals](../../../specification/GOALS.md#scope-limit) bound Phase 1 to recovery, navigation and inspection. The [Product](../../../specification/PRODUCT.md#one-canvas-for-both-workspaces) already describes shared navigation, several perspectives and independent panes. The [module proposal](../../../specification/ROADMAP.md#modules) covers composition, realisation and replay. The larger ambition below needs its own decisions and evidence.

| Reusable piece | What a reviewer can inspect now | Boundary |
|---|---|---|
| Models and plans | [World runtime](../../../build_tenants/main/code/world-core.ts) and [model library](../../../build_tenants/main/code/world-models/index.ts) give operations typed inputs, owners, units, assumptions, outputs and traces. [World Builder](../../../build_tenants/main/design/COVERAGE.md#world-builder) can hand a selected result to a draft. | The [computational patterns manifest](../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#proposed-entries) is proposed. The local evaluator implements a subset of the ambition. |
| Buildings and assemblies | [Harbour Works](../../../build_tenants/main/studies/world-canvas/README.md#try-one-machine-three-ways) places independent instances, binds ports, runs, duplicates, edits, saves and reopens. [Assembly](../../../build_tenants/main/studies/world-canvas/candidate/machine.ts) preserves shared output references. | Wires connect units within one application. The assembly limit is 64 operations. Save as model retains a compiled graph and inputs. It loses the nested building layout. |
| Art, widgets and controls | [Site artwork](../../../build_tenants/main/studies/world-canvas/art.jsx), [inspector](../../../build_tenants/main/studies/world-canvas/inspector.jsx) and [board](../../../build_tenants/main/studies/world-canvas/board.jsx) offer building controls, isometric and top-down presentation, expanded operations and an ordered timeline. | The editor enumerates the scene. Model-specific artwork and an open camera do not establish general category rendering or strategic zoom. |
| Identity and return | [Projects](../../../build_tenants/main/design/COVERAGE.md#project-investigation) keeps model revisions, links and visits. [Project Play](../../../build_tenants/main/studies/project-play/README.md) follows an available producer and returns by the selected path. | The study has two packaged projects. Switching projects discards visits. The editor, Projects and proposal histories have separate persistence. |
| Independent readers and perspectives | [T-035](../../../build_tenants/main/studies/one-world-review/README.md#result-and-exact-subjects) joins compilation, simulation, reading and diagnosis. [T-036](../../../build_tenants/main/studies/one-world-ux/README.md) adds navigation and presentation, including split, pin, follow and role changes. | The independent result was **PASS with qualifications** for the corrected headless subject. Play remains a separate local study. Its prepared histories cannot show progress while readers attach. |
| Movement and alternatives | [Play](../../../build_tenants/main/code/simulation/WALKTHROUGH.md) demonstrates queues, delivery, role-dependent knowledge and scenario forks. [Stack comparison](../../../build_tenants/main/code/simulation/stacks/model.ts) binds a specific workload to alternative profiles, including a retained local Node observation. | A moving [event marker](../../../build_tenants/main/code/simulation/ui/EventCue.tsx) depicts an event. General freight routing, live telemetry and production execution remain unproved. |
| Bounded observation | The [new trial](../../../build_tenants/main/studies/world-canvas/trial/README.md#what-was-measured) reuses the canvas machine and artwork. A separate process commits a schedule. A read-only pane receives selected observations through a [local adapter](../../../build_tenants/main/studies/world-canvas/trial/read.mjs). | One local record scope. Each Run is synchronous. Builder provides static reading lists. The [editor integration](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#starting-point) is still proposed. |

**A distinction we can reproduce now.** In the [workspace](../../../build_tenants/main/studies/world-canvas/workspace.mjs), Power cost is step 4 of the Energy terminal run. Changing perspective preserved the operation, cursor and saved document. Moving the wind farm changed the saved layout and preserved the graph, application revision and run. Changing wind from 10 to 15 kW created a new revision. Only a new Run changed the charge from $6 to $9. The [retained comparison](../../../build_tenants/main/studies/world-canvas/comparison.json) also distinguishes placing a supplier nearby from connecting it.

The [saved project](../../../build_tenants/main/studies/world-canvas/README.md#what-is-kept) stores positions on application units. It has no independent record of a surface or of two placements of the same instance. That is the smallest gap I would investigate first.

### From a definition to a running machine

Jim’s expression, with the direction of dependency kept explicit, gives the starting point for this proposal.

```text
{ World model representations } + { Computational calculus model }
                              │
                              ▼
                       App Definition()
                              │ instantiate
                              ▼
         { Instance.Simulation, Instance.Binding } ◄── { Instance.Renders }
```

A model representation here carries the selected model’s meaning, revision, operations, claims and limits. Its icon is a separate choice. The [calculus](../../../specification/PRODUCT.md#the-computational-calculus) supplies permitted ways to combine work. A business model supplies what the work means. For example, a batch can apply `map` to a model’s `calculatePayable`. Its deployment chooses how many workers perform that calculation.

An application definition can begin with a [single unmet requirement](../../../specification/requirements/APPLICATION.md#req-flow-001-define-an-application). Inspection already makes sense at that point. As the author adds parts, the definition names their contracts, mappings, obligations and exposed results. An instance selects a revision and has an identity distinct from both that definition and each run.

I propose the following reading of the three instance terms. The granularity of binding remains open.

| Term | What it would supply | Question it must answer |
|---|---|---|
| **Simulation** | A controlled execution with pinned inputs, assumptions, decisions, clocks and history. | Which result came from which command on which branch? |
| **Binding** | A declared correspondence to a concrete implementation, resource or source of observations, with an owner and limits. | What evidence identifies this actual machine, which part of the model does it realise, and what may we observe? |
| **Renders** | Zero or more presentations of permitted structure and observations. A renderer can also show several instances together. | What is visible, at what position, under which interpretation, to whom? |

An instance could observe real arrivals and simulate a proposed queue. Keep the source of each value visible at the point of use. A wire inside an assembly, a correspondence to an external system and the mapping from a category to a widget answer different questions. Each needs its own explicit declaration.

**Separate rendering from execution.** A running machine owns commands, ordering, effects and its record. An observer asks a bounded question. A renderer maps the permitted answer to marks, controls and text. The machine can run with no viewers. A view may consume real CPU without adding a worker, a charge or a decision to the simulated business.

| Gesture | Receiver | Expected consequence |
|---|---|---|
| Pan, change skin, seek or pin | The visit and its reader | Change the question or presentation. Preserve the machine. |
| Move a building in a saved layout | The layout owner | Change its placement. A change to an actual location or delivery distance needs a separate domain edit. |
| Edit power or replace a supplier | The owning draft | Validate the mapping and produce a revision. Keep prior runs identifiable. |
| Run or fork | The selected simulation owner | Accept one explicit command for the named revision or branch, or explain refusal. |
| Inspect a bound system | An authorised observation source | Read within scope. A widget cannot grant authority to operate the system. |

A trading platform could expose a permitted position at a time. A cloud platform could expose the backlog of one stage. A terabyte-scale Monte Carlo calculation could supply a labelled distribution with bin edges, population, units, sample progress and uncertainty. Requesting detail might require a separate analysis job. Give that work an explicit cost and decision boundary. Camera motion cannot start it implicitly. These are transfer questions. No such live integration has been demonstrated.

### A surface at every scale

**Hypothesis.** The same spatial operations can describe a whole project, an interior and a view onto several projects. A subject can have several appearances. An appearance can lead into another surface. Neither relation requires a new machine.

```text
Shared overview
  ├─ Harbour project → terminal → Power cost → input ─────────┐
  │                 └→ energy audit → source ────────────────┤
  └─ Supply project  → wind farm → meter ────────────────────┘
                                      one identified reading
```

Two paths from Harbour refer to one reading held in Supply. A reviewer should be able to replace this landscape with a dependency graph or an ordered list and still follow both routes. To test recursion, insert a substation between wind farm and meter without adding a new navigation command. Then add a link from the meter back to the terminal. Expanding everything recursively would never finish. Follow one chosen relationship at a time, bound expansion and expose a return link when a subject recurs.

| Concept | What the proposed spatial model knows |
|---|---|
| **Project** | A boundary for membership, revision pins, saved work and declared views. Several projects may be visible. One explicit target receives an edit. |
| **Surface** | An identified space with local coordinates, extent or bounds, a rule for choosing detail, and declared entrances and exits. A child can have its own layout. |
| **Terrain** | The selected world model or segment that makes the space meaningful. A calendar, a chain of dependencies and a physical port use different measures of proximity. |
| **Subject** | A reference to an owned model, instance, operation, relation or event. A visible object can be both a subject here and an entrance to another surface. |
| **Placement** | One occurrence of that reference on a surface, with its own identity, position and extent. Two placements may point to the same subject. |
| **Visit** | The reader’s route, selection, focus, camera, perspective, time and pinned or following state. Two visits can reach the same subject and have different destinations for Back. |
| **Viewport** | The permitted, bounded part of a visit requested at a given scale. Removing an item from the viewport leaves the subject and visit recoverable while permitted. |

**A candidate address for review.** Keep the following records separable. These are questions for a prototype, with no proposed change to the shared file format.

- **What am I looking at?** Project and member identity, exact revision, optional instance, named operation or relationship. A run adds its identity, branch and confirmed event or step. A static model has no fictitious run.
- **Where is this appearance?** Surface and layout revision, placement identity, local coordinates and the mapping into the parent view. Reordering a list cannot rename the object.
- **How did I get here?** Incoming relationship and origin, path, selection, focus, camera and return state for this pane. A private trail stays separate from a [shared view](../../../specification/requirements/DELIVERY.md#who-remembers-what).
- **What can I know?** Source and coverage, standpoint, effective time, knowledge time, confirmation and freshness. Recheck current access on each read and return. A saved address carries no permission.

**Pan** selects a neighbouring extent. **Zoom** changes resolution. **Enter** follows a declared interior. **Pivot** follows a named relationship to another perspective. **Seek** changes the historical question. **Back** restores the origin of that particular visit. A continuous zoom gesture may combine zoom and entry when the destination is unambiguous. Offer direct entry, a labelled choice on ambiguity and a keyboard route to the same place.

The same principles apply on a timeline. Horizontal position can mean time and vertical position can mean lane. Panning towards tomorrow cannot make tomorrow’s facts available today. Across projects with unrelated clocks, show the last confirmed position of each. A claim about both at one instant needs evidence for a common time mapping.

### How a relationship becomes visible

A road can mean that two organisations communicate. A wire can identify which output supplies a particular input. A vehicle can indicate an observed delivery. These claims need different evidence even when the artist draws the same line.

Consider a meter reading sent to the terminal. The proposed representation model selects a relation, a permitted population, a level of detail and a visual or textual encoding. A named rule supplies any derived quantity. A renderer should be able to explain the choice in both directions.

| Mark | Claim it can carry | What the modeller can inspect |
|---|---|---|
| Line or arrow | A declared supply route and direction | Supplier, consumer, port, contract revision and whether a binding exists |
| Icon | This item is a meter, or this event is a receipt | Category identity, event kind, source and a text equivalent |
| Colour plus label | The reading missed a cutoff | Rule, evidence of receipt or closure, relevant time and whose knowledge is shown |
| Number or thickness | 30 kWh over a declared interval | Unit, aggregation, population, period and original reading |
| Motion | A recorded or simulated delivery progressed | Branch, event order and the corresponding text entry with motion disabled |
| Position or distance | Physical separation, dependency depth or display layout | Which rule gives distance meaning, if any |

A single reading can appear in a number, on a line and in the inspector. A single warning icon can summarise many delayed handovers. Selecting it should reveal the rule, scope, exceptions and a path into permitted contributing evidence. If detail is withheld, expose only what the reader may know. A count of permitted placement centres is a density measure. It cannot establish how many machines exist, how much power was delivered or whether the city is healthy.

**Test the renderer as an application in its own right.** Give a category a widget, a set of labelled controls, a text fallback and alternative encodings by perspective and scale. Change the icon and colour scheme while holding the answer fixed. Then change the receipt while holding the skin fixed. The first change should preserve the explanation and available actions. The second should change the relevant conclusion. Try an unknown category and two identically named categories from different owners. The [existing skin and accessibility proposals](../../../specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) give us a starting point. Authoring the representation model inside Multiverse would be a later self-hosting experiment.

### When the road is a machine

If the route affects the result, give transport its own model. A plan can expose loading and receiving ports. A road can bind a queue, service, human handover or physical carrier. Freight might be a shipment, a request, a reference to a computation or an event. The model declares identity, units, capacity, latency, ordering, cost, failure and recovery wherever they matter.

A reference to one calculation may be read twice. A physical consignment cannot be delivered twice because the map shows two routes. Count deliveries, quantity, resource use and effects under the [owning composition rules](../../../specification/requirements/COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects). A route drawn for clarity has no transport behaviour. Moving the terminal icon must never reduce a queueing delay.

### Three lenses over an organisation

| Lens | Question | Evidence and limit |
|---|---|---|
| **Formal** | What do the plans, procedures and rules say should exist or happen? | Named model and requirement revisions, assumptions, decision owners and intended realisation. A declared control can lack an implementation. |
| **Instantiated** | Which people, services, physical assets and events can we identify in this case? | Explicit mappings and permitted observations, with source time, recording time, coverage and confidence. The organisation may predate the model. |
| **Hypothetical** | What would follow if we changed a particular assumption, process or machine? | An identified proposal and simulation branch with its own assumptions, results and unresolved consequences. |

Overlaying the first two could reveal a planned building with no observed counterpart, an observed route absent from the plan, a mismatch, or a gap in instrumentation. Keep those outcomes distinct. Missing telemetry cannot by itself establish a missing process. Ambiguous identity stays unresolved. In particular, an event occurring, being recorded, reaching a participant and being used in a decision are different facts.

**Observe, replay, speculate and shadow** are ways of working with those lenses. Replay preserves the recorded order and what was knowable at the selected point. Speculation branches from an explicit position. Shadowing would feed a proposed process eligible arrivals alongside the operating process. The source retains control of the real process. The experiment owns its state, quotas, queues and simulated effects.

The author can specify a small change. Its consequences may extend beyond the selected region. Follow affected dependencies, recompute what depends on the change and reuse only inputs established to be independent. If a faster plant fills the next warehouse, the trial must include the resulting wait or mark the downstream result unknown. An observed approval on the original route supplies no approval on the new one. The [experiment boundary](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) applies throughout.

### The late meter reading

**Proposed test data.** This is a new, synthetic extension to Harbour Works. The existing power calculation supplies a familiar scale. The second project, transport, dated observations and cutoff below are proposed fixtures. No present result depends on them.

**Unaided task card.** Give the player this paragraph alone, before showing the expected outcomes.

> The terminal could not settle its power charge at close. Find out why. Show the evidence from the supplier and what the terminal knew at the time. Keep the original decision in view while you try a faster handover. Explain what would change, what you still cannot tell and how to get back to your starting point.

#### Fixture and expected answers

Use 6 March 2026 as a synthetic day and UTC throughout. Treat the event times as exact to the second. Two independently saved projects, Supply and Harbour, agree in advance that **R7** identifies the expected reading from meter **M1**. The terminal and the energy audit both refer to R7. Knowing that address proves neither receipt nor the value. A second meter **M2** has the same display name and value. Its reading is **R8**. The handover carries a reading. Only R7 belongs to this terminal’s case.

| Time | Original case | Faster handover in a separate branch |
|---|---|---|
| 09:00–12:00 | M1 reports 10 kW for three hours. The reading covers 30 kWh. | Same independently supplied measurement. |
| 12:00 | The supplier issues R7. The declared service time is six minutes. | Fork just after issue. Change only the handover duration to two minutes. |
| 12:02 | Delivery remains in progress. The receiver has no receipt. | The simulated receiver records R7. |
| 12:05 | The terminal closes its inbox after all receipts through 12:05. Its complete record shows no R7. The charge is held. | At the same cutoff R7 qualifies. At $0.20 per kWh, the simulated eligible charge is $6. |
| 12:06 | R7 arrives late. The original close remains held. | The original late delivery belongs only to the original history. |

A later reviewer can see both issue and receipt. At 12:05 the terminal may have an expected delivery time. It has no evidence of actual receipt at 12:06. If the original inbox record lacks proof of completeness, the explanation for the hold is unconfirmed. An explicit recorded hold can still be reported as a decision. If the proposed workflow requires human approval, leave it pending. Neither case posts a payment.

**Run the same investigation at four scales.** From the overview locate the affected region. At terminal level distinguish the required input from a received one. Inside Power cost find the selected port. Follow it to the supplier’s meter, then return through the original link. Repeat from the audit. The two visits should reach one reading and return to different origins. The renderer should accept an extra level described by the same model vocabulary.

**Change the case to challenge the explanation.**

| Variation | Expected result |
|---|---|
| Deliver exactly at 12:05, then one second later in another copy. | The first qualifies under the stated order. The second misses. A display rounded to minutes must preserve the difference. |
| Add four minutes of waiting before the two-minute service. | Receipt moves to 12:06. The apparent benefit disappears. A renderer that always colours the new road green fails. |
| Remove the mapping to M1, leaving M2 in the same place. | The terminal cannot resolve the supplier. No automatic substitution by name, value or position. |
| Count the terminal and audit references in a regional summary after receipt. | Two references, one reading, 30 kWh attributed to R7. A claim of 60 kWh double counts it. Neither reference proves consumption at close. |
| Remove the receiver’s confirmation, or delay and revoke a pending read. | Indicate the limit of knowledge. No stale fact, count, label or focus change may appear after revocation. |
| Move the supplier beyond the viewport, close every pane, then reconnect. | Supply and command history follow the same schedule. The reconnected pane names its confirmed position. |

The comparison establishes only what the stated model predicts under those inputs. A prediction about deployment would need independent observations, a verified binding, workload variation, resource and failure evidence, and an owner decision.

### What the observation trial establishes

The [3.3.6 record](../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json) belongs to the [T-037 restart checkpoint](../../tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#clean-restart). Its SHA-256 is `4ae57b58c8ce7e4e9b07cb0c7d71825602fd29d2625ab58746e3cfacf678f26d`. Two different experiments answer two different questions.

| Subject | Observation | Limit |
|---|---|---|
| Harbour Works schedule | The same six commands with zero, one and three readers gave identical histories, three evaluations and 54 steps. The retained run matched 338 responses to replay. | Commands advance between synchronous evaluations. Poll counts vary. The trial supplies no continuous in-Run observation or long-history guarantee. |
| Static Builder reading lists plus synthetic placements | At 39, 390, 3,900 and 100,039 placements the same browser window received 13 controls in 3,941 body bytes, with 13 placement reads and 16 cell probes. | Only the revision changes in the body. The added positions are synthetic. The numbers exclude headers, index construction and retained history. This measures placements in a static catalogue. |

The [earlier static viewer](../../../build_tenants/main/studies/world-canvas/viewport/README.md) is the subject of the original [B-009 findings](../../tickets/backlog/B-009-independent-qa-review-9.md#findings). The [follow-up](../claude/20261227T214524_REVIEW_viewport-trial-that-could-fail.md#the-trial-that-could-fail) asked for tests that reject the wrong implementation. The [nine checks](../../../build_tenants/main/studies/world-canvas/trial/DESIGN.md#checks-decided-before-implementation) cover progress without readers, reader independence, stalled delivery, isolation of returned objects, replay consistency, spatial work, payload, dense summaries and stable identity.

In this discussion I repeated the checks against the selected [Multiverse definition](../../../stdo_app_builder.json) on STDO 3.3.6 and Node 24.7.0. All nine rejected their named faults. Replay agreed on 487 responses across positions 0–6. The mixed-position fault first diverged at position 1. The three boundary checks also passed. The retained record stays unchanged. The [B-009 recheck](../../tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#pending-decisions-and-work) has its own scope and owner.

**F1–F5 have new Writer evidence.** B-009 still awaits the separate independent return on the exact checkpoint. **F6–F7** concern the common read and the actual editor. [T-038](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) carries that proposal. [B-010](../../tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md) remains a separate whole-project provenance issue. Preserve the original examples and their source pins.

## Recommended Action

### Proposed deliverables

These are review units. The labels D1–D7 refer only to this discussion. The first decision concerns D1. D2 overlaps the existing editor proposal. Later items explain what the first design must leave possible. They do not enlarge T-038.

#### D1 · A spatial world model that can describe itself at different scales

**Return** a vocabulary with owners and identities, a small versioned example, a map and an equivalent ordered text journey. Use the [hierarchy](../../../specification/requirements/COMPOSITION.md#req-compose-002-apply-a-hierarchy) and [nested change](../../../specification/requirements/COMPOSITION.md#req-compose-006-govern-nested-changes) requirements as tests of identity and revision handling. Define placement, containment, declared entrances, coordinate conversion, selection, summary and return. Give the same subject two placements. Export the layout and private visits separately. Show how a saved assembly can retain a reference to its interior as well as its executable graph.

**Paper test.** Give the reviewer two starting cards, Harbour → Terminal → Power cost and Harbour → Audit → Energy source. Put one reference to Supply → M1 → R7 on each. Set the first visit to the receiver at 12:05 and the second to the later record at 12:07. Preserve the reader’s standpoint when crossing a boundary. At close the receiver can inspect the declared route and the absence of a qualifying receipt. The later, permitted audit can inspect R7 itself. The two cards locate the same subject while disclosing different evidence. Swap the return cards deliberately. The wrong origin, time or disclosure should make the test fail.

**Test** the same enter, follow, inspect and return operations on a terminal, inside a machine and across a pair of projects. Insert an additional level. Verify that a round trip preserves the selected identity, event, incoming link, viewport and focus. Introduce two paths, a cycle, a deleted placement and a repeated name. Reject a fixed list of navigation levels, re-entry to a different namesake, infinite expansion, implicit instantiation or any new evaluation. A paper example or a small local reader is sufficient for the first design review.

#### D2 · Bounded reads in the selected authoring canvas

**Return** the editor experiment described by [T-038](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#demonstration-to-retain), with command and read traces, an index comparison and a report from the actual browser controls. First reconcile the B-009 return and the owner decisions below. Compare the trial adapter with the [v3 candidate read](../../../build_tenants/main/parallel/CONTRACT.md#questions-replies-and-views) before proposing a common change.

**Test** place, connect, duplicate, edit and run. Inspect the same step in all three perspectives. Pan, close, detach, pin and reconnect while the project advances. Repeat the nine controls through the editor wherever applicable and retain the original trial as a comparator. The [trial budget](../../../build_tenants/main/studies/world-canvas/trial/DESIGN.md#protocol) of 16 detailed records and 12 KiB per read is a starting hypothesis. Declare a total budget for visible and hidden panes, outstanding replies, retained objects and cached tiles before the test.

Measure publisher work, reader work, bytes and rendered controls separately. Hold the window fixed while adding distant and overlapping items. Include a wire crossing the window with both ends outside. Check search, Fit all and save as well as pan. Compare against direct enumeration of the permitted fixture. Reject a full scan even if the pixels match. A successful read against a separate viewer cannot settle the editor question.

#### D3 · A representation model and interchangeable renderers

**Return** a mapping from stable categories and named relations to widgets, labels, commands, summaries and a text alternative. Render one permitted answer as a city, as Systems and as an ordered account of events. Include an explanation of each summary and what disappears at that scale.

**Test** the same model with two skins and the same skin with two source states. Check the underlying identities, units, direction, causes and ordered domain commands. Introduce a duplicated reference, a missing icon, a withheld item and a permitted item outside the window. Fail on a changed total, leaked count, colour-only signal, invented causal edge or control made actionable by its artwork.

#### D4 · A journey between bounded projects

**Return** two separately saved projects with a declared relationship between them, independently controlled access and an overview that locates both. Keep one visit pinned while a second enters the supplier’s interior. Preserve the distinction between looking at a project and choosing it as the target of an edit.

**Test** two paths to R7, two identical display names, different local clocks and a permission withdrawn during navigation. Save, close, reopen paused and return. Repeat with one project offline. The accessible project remains usable. Reject a silently retargeted edit, a fabricated common time, an unauthorised preview or a restored permission. A diagram linking two static pages would establish only the drawing.

#### D5 · A formal and observed comparison

**Return** a declared process, a recorded synthetic event stream and a correspondence table linking events to model elements. Show matching, conflicting, unmapped, late and unavailable evidence. Include a time after the cutoff at which the missing information becomes visible.

**Test** the same case as the supplier, receiver and later investigator. Delay the evidence without changing the event. Suppress a final notification and send no more events. The display must expose lost confirmation. Reject a future fact influencing an earlier decision or missing telemetry being reported as proof of failure. Begin with recorded data in an isolated local environment.

#### D6 · A speculative overlay and a shadow comparison

**Return** the original, the faster route and the queued variant of the late reading. Record the change, fork point, shared inputs, independent state, affected work, costs, first divergence and unknowns. Feed an authorised synthetic sequence to the baseline and proposal side by side. Keep both in view from the city down to the receipt.

**Test** replay after restart, a duplicate arrival, late correction, resource contention and a missing downstream rule. Compare the unchanged baseline with a run in which the overlay never existed. Reject a copied approval, double delivery, invented capacity or a proposal consuming a resource from the original simulation. Record attempted external effects as simulated observations only. A connection to an actual organisation would require a separate decision, data owner, scope and operating controls.

#### D7 · Independent transfer and experience evidence

**Return** a second subject using the same spatial and rendering operations, an unaided player record and a separate technical assessment. A good transfer case is [the G7 close](../../../build_tenants/main/studies/one-world-review/README.md#what-the-predictions-can-be-compared-with). An additional static check can follow a Method section from a Builder frame without inventing a running process. Use [Multiverse’s own recovery example](../../../README.md#explore-how-multiverse-recovers-a-project) to test a subject with no port or trading vocabulary.

**Test** whether the modeller can explain the difference between a delay in calculation and a delay in delivery when the final receipt time is identical. Repeat with keyboard, motion disabled and an ordered text view. Record the first lost location, wrong conclusion, required hint, recovery and final explanation. A passing script cannot substitute for a person explaining the result.

### Sequence and scope

| Proposed decision | What would justify taking the next step |
|---|---|
| Review the spatial model on paper | D1 works with a new interior, a shared subject and a cycle. If a flat map with linked visits explains the same cases more simply, record where the extra model earns its cost before building it. |
| Try one complete local journey | After the T-038 prerequisites, combine D2 with the smallest D3 mapping. Keep the existing Harbour Works experience as the baseline. Try D4 with two small projects before attempting larger scenes. |
| Add observation and speculation | Use D5 to establish what can actually be known. For D6 reuse only inputs that remain independent of the changed process. |
| Challenge each result | Design D7’s transfer and unaided tasks before exposing the expected answers. Run the applicable comparison after each meaningful change. Retain each result against its own exact build. |

The practical boundary for a first experiment is a disconnected, reversible local example. The [PoC guide](../../../contracts/POC.md) offers an optional way to run it. Production telemetry, external actions, operating a cloud platform, general multi-user access, unbounded storage and automatic deployment lie outside this proposal. The city is a way to investigate a system. A proposed improvement still needs its own assessment and adoption decision.

### Questions for review

| Decision | My starting position for discussion | What might change it |
|---|---|---|
| What belongs to the project and what belongs to the reader? | Keep deliberate shared placements in a versioned project layout. Keep private arrangements, cameras, focus and trails with the visitor. Treat physical coordinates as model facts only where declared. | Test two people editing personal layouts over one project. Check whose view moves and which exported bytes change. |
| What does a distant building mean? | Distinguish a count of visible placements, a declared assembly and a computed business measure. Name the rule and coverage for each. | Show two appearances of one meter and a restricted neighbour. Ask the player to account for every displayed count. |
| Where do window and budget belong? | Evaluate an extension of the existing authorised read against a separate local adapter. Preserve request identity, current authority, position and refusal semantics in either case. | Compare both paths under identical load and withdrawal. A second source of facts or divergent permissions is a reason to reject a design. No shared contract change is approved. |
| When does zoom enter a new surface? | Offer continuous entry for a unique relationship, explicit choice for alternatives, direct Back and a non-spatial equivalent. | Compare continuous zoom with direct selection on the same task. Record wrong turns and lost origins. |
| How much of a machine can be bound? | Try one observed input feeding one simulated operation, with provenance visible on each edge. | If the mixed view leads people to treat simulation as observation, revise the separation before connecting a second source. |

**Suggested reviewer return.** Name the post revision or digest, the claim and deliverable, the exact subject inspected, and the smallest case that could disprove it. Give the expected and observed outcomes, the evidence path, the first discrepancy, its practical consequence and any scope left untested. Mark each claim supported, contradicted, inconclusive or untested. For a paper review, identify the competing interpretations and a case that separates them.

For an implemented trial, preserve the fixture and source hashes, build identity, input and command sequence, answers with their positions and visibility, and before/after state. Include one deliberately faulty version for each decisive check. Show that it failed for the intended reason. Keep the independent reviewer’s findings separate from the Writer’s evidence and Jim’s experience decision. Use the [interaction checks](../../../specification/requirements/UX.md#req-ux-004-prove-interaction-behaviour) to compare the ordered commands and the final visible state. The technical review should be reproducible without a private chat. The player receives only the task card.

### Reproducing the existing evidence

The following checks cover the **existing pieces**. They do not exercise D1–D7 end to end. Use the [verified checkout](../../../README.md#working-in-a-checkout), the main tenant’s existing dependencies and Playwright Chromium. From `app_builder/` with the repository helper available, run each command in order. Stop on a different definition or unverified basis. Preserve the frozen evidence.

```sh
. ../scripts/stdo-env.sh
"$STDO_PREFIX/bin/stdo" status --definition stdo_app_builder.json --verify
cd build_tenants/main
node studies/one-world-verification/check.mjs
node studies/one-world-play/check.mjs
node studies/project-play/check.mjs
node --test studies/world-canvas/machine.test.mjs studies/world-canvas/workspace.test.mjs
cd studies/world-canvas/trial
node check.mjs --verify
node --test boundary.test.mjs
```

The local rerun passed 72 private, 20 integration and four supplemental headless checks, 60 linked Play checks, 15 Project Play checks and 14 World canvas machine and workspace checks, in addition to the observation results above. The [independent headless record](../../../build_tenants/main/studies/one-world-review/README.md#result-and-exact-subjects) retains its own earlier basis and qualifications. No new independent assessment follows from this rerun.

For a visual comparison use the [World canvas](../../../build_tenants/main/studies/world-canvas/README.md#open-the-canvas), [linked Play](../../../build_tenants/main/studies/one-world-ux/README.md#open-the-page) and [Project Play](../../../build_tenants/main/studies/project-play/README.md) guides. I exercised the existing offline documents in fresh headless Chromium contexts, using each browser journey with its build step replaced by the saved page. The identifiers were `canvas-eb49be3a3ec94ab5`, `ux-149f46d8cf1c7aff` and `project-play-38738591567b9819` respectively. These observations establish three separate journeys.

**Recommendation to Jim.** Start by challenging D1 with two drawings of the same reading. Enter it from the terminal and from the audit. Change the rendering, pan the supplier out of view and return. If the player can still identify what happened once, what appeared twice and which way home belongs to each visit, we have a concrete reason to try the model in the editor.
