# Current goals

## Current decision

### Epic · Bootstrap Multiverse

Use the [adopted STDO 4.0 interfaces](requirements/STDO_4.md) to model the working seed and challenge one proposed change. The [recorded Back case](requirements/STDO_4.md#first-use-in-multiverse) is one worked example.

Use Multiverse to help build its next version. Start with a small, manually built version. Discover how people explore connected world models, then model Multiverse itself. With each cycle, use compositions made in the current version to build more of its successor.

Decide whether [Multiverse](PRODUCT.md) and its [requirements](requirements/README.md) support two related goals. In **World Builder**, a modeller can infer a model from evidence, define categories and create, inspect, test, compare and compose models for a purpose. In **App Builder**, an author can assemble an application from selected model revisions for work performed by people, machines or both.

An owner should be able to distinguish a change in how someone looks at work from a change in what the organisation actually does. Use the [risk and ambiguity register for this build](requirements/DECISIONS.md) to challenge the proposal before adopting it. Design, implementation, independent evaluation and release each require separate evidence.

The proposed [modules](ROADMAP.md#modules) and [roadmap](ROADMAP.md#roadmap) connect this work to Play and the design of real systems. The current Phase 1 scope stays with project recovery, navigation and inspection.

## Next build priority

### Phase 1 discovery

T-001 tracks a small, disconnected proof of concept. Use the [seven user flows](requirements/CANVAS_FLOWS.md) to shape the initial requirements. Try each increment with a modeller and use the difficulties they encounter to revise the experience.

1. **Keep a project.** Create a [Multiverse project](PRODUCT.md#multiverse-projects), add existing world models by reference, save it and reopen the same revisions.
2. **Explore a world.** Start at an overview or search for a known item on the [shared canvas](PRODUCT.md#one-canvas-for-both-workspaces). Follow a connection and return to the same place without creating an application.
3. **Trace an obligation.** Follow one STDO constitutional obligation through a process, the decisions people make and the steps a program performs. Cross model boundaries into an application, its computation and supporting evidence. Make gaps in the mapping visible.

STDO supplies the first material to explore. Model the Method, its constitutional rules, the family of applications including STDO Builder, and the computational calculus as data with their own sources and revisions. Keep the interface and engine independent of these subjects. The [Builder study](../BUILDER_CALCULUS.md) supplies limited source observations. The independent STDO World Model stays [outside the project’s dependencies](PRODUCT.md#boundary).

### Four first-class uses

Exercise the same [model interfaces and views](PRODUCT.md#one-world-many-views) on four subjects. STDO supplies an obligation and its evidence. STDO Builder supplies a working application and its decision procedure. Multiverse supplies its own recovery and successor cases. Business examples include the G7 trade and Shipment 42. Each can expose a missing capability. The product must work without any one of these examples installed.

The next [shared experiment](../build_tenants/main/parallel/ROUND.md) checks that the same questions work across these subjects. G7 supplies a controlled timing failure. The experiment can run alongside T-012. Its results cannot establish self-hosting, a successful player trial or readiness for release.

### Towards self-hosting

4. **Model Multiverse.** Use the same tools to describe how the current version works, including its own processes, computations and gaps.
5. **Capture a needed improvement.** Turn a difficulty observed in use into an [unrealised requirement](PRODUCT.md#how-requirements-evolve) for Multiverse. Keep the observation, the affected revision and a way to check the improvement.
6. **Help build the successor.** Compose the change in the current version and use the reviewed composition as input to an [authorised STDO Builder handoff](requirements/DELIVERY.md#req-build-001-review-the-exact-build). Reopen the project in the successor, inspect its behaviour against the requirement and repeat from there.

The next local proof is [T-012](../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md). Start with a conversation. Freeze a working Multiverse, use it to prepare one improvement to itself and trace the reviewed request into a private Builder backlog. Use that request to build a separate candidate. Bring both versions and the evidence back to the person who asked for the change.

Demonstrate that a model change affects the built software. For example, if a modeller needs search by alias, vary just that rule in the composition. With the same project and queries, show which build finds the item by its alias and that both find it by its original name. Trace the difference to the model revision and record any manual steps.

Requirements overlays, computational requirements overlays, build proposals and animated simulations should each extend the shared canvas and navigation. The [first demonstration](#first-demonstration) remains a wider delivery goal.

## First demonstration

Keep the full G7 walkthrough for a later, independent demonstration of both workspaces. The smaller timing experiment can use G7 sooner. Phase 1 discovery uses the STDO material above.

In the G7 world, start at the overview or find **Delivery date** directly. Keep it in context, follow **confirms** to **Delivered gas** and follow its use as an input to **Amount**. Inspect the calculation, its inputs and their evidence. Return to **Delivery date** on the same revision with the original position and focus restored. Save and reopen the [project](PRODUCT.md#multiverse-projects) and check that the same context is available.

Use the [installed Method's answers](../STDO_ANSWERS.md) to prepare the interaction walkthrough and its evidence. For each selected model and the combined result, show the purpose, the basis for its claims and the entities and relationships it depends on. Refer general questions about modelling and execution to STDO. Keep an unsupported action unavailable and show what information is missing.

Follow [one synthetic gas delivery](requirements/TRADE.md) from confirmation to a proposed payable and a simulated approval. The owner should be able to answer five questions.

1. **Where did the amount and date come from?** Inspect four published model revisions, trace both results and compare a change without disturbing the original.
2. **Who does the work?** Compare a person and a machine preparing the same case for an authorised reviewer. Follow the approval rule into its access, evidence and recovery obligations.
3. **Can the process finish under the stated conditions?** Compare normal and degraded capacity. Use an operating system model to explain a circular wait and test a revised handover. Recover an interrupted approval without duplicating it.
4. **What exactly would we build?** Inspect the software, human procedure, controls, evidence and outstanding checks together. Exercise revision, refusal and one owner-authorised handoff to a test target through the existing STDO Builder.
5. **What did the hierarchy change?** Inspect the same proposed payable by business outcome and by responsibility. Expand the calculation, follow a shared input and prove that changing the view neither repeats work nor changes an approval. Change an underlying input in a copy and identify the affected results in both views.

Check that the same authoring and simulation framework can use [three different measures](requirements/USE_CASES.md#one-framework-three-measures). Start with G7. Electrical energy and manufacturing throughput are small test inputs for that portability check.

Use our installed STDO Method and UX profile to develop both surfaces through the existing STDO Builder application. Retain reproducible tool findings separately from Product behaviour.

## Challenges before expansion

Use the [industry cases](requirements/USE_CASES.md) to test the vocabulary and proposed behaviour on paper. In particular, demonstrate why two adequate local plans can fail together, why resolving one risk can leave another open and why a change of grouping cannot grant authority. These cases inform the [intent](INTENT.md) and future applications. They add no second industry implementation to this demonstration.

## Scope limit

Phase 1 ends with project recovery, navigation and inspection across models. The local successor experiment has its own scope. Full self-hosting, general simulation, commissioning a build from Multiverse and the [wider obligations](requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build) remain open for separate evaluation.

One private workspace, one process, a small set of example policies and bounded simulations are sufficient for the G7 demonstration. A second industry application, a general library of policy and scheduling models, production operation and deployment are outside this wave. The example supplies no authority over real trades, people or systems.
