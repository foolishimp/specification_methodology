# STDO App Builder

[Goals](GOALS.md) · [Intent](INTENT.md) · [Requirements](requirements/README.md) · [Build register](requirements/DECISIONS.md) · [Use cases](requirements/USE_CASES.md) · [Project frame](REFERENCE_FRAME_BASIS.md)

STDO App Builder lets a process owner **define, simulate and commission an application for work performed by people, machines or both**. An application includes the procedures people follow, the software they use, the work performed automatically and the controls that govern the whole process.

The author composes **algorithms from peer world models**. They can examine the same work through different hierarchies, define a new operation across several models and reuse the result as part of a larger whole. This lets an owner ask whether a set of individually sound decisions will work together.

**Domain measures belong to world models.** Pricing is one feature a model in a category can offer. A peer model can supply any other measure. Each model owner defines the measure and its behaviour in a specific revision. Categories help people find models. Membership grants no behaviour, compatibility or authority.

The central object is an **application revision**. It brings together the intended outcome, exact model and algorithm revisions, mappings, process, relationships that affect behaviour, rules, computational requirements and proposed way of performing the work. A saved change to that definition preserves its predecessor. A view refers to a revision. The owner can compare alternatives and trace each decision to its source before asking for a build.

## Boundary

STDO App Builder owns application authoring, revision history, experiments and build requests. This Product defines these terms within `urn:stdo-app-builder:bounded-context:main` under the [selected definition](../stdo_app_builder.json). Source owners retain authority over their publications. Policy owners decide which rules apply. The person authorised to commission a build may differ from the application author or a person authorised to act in the modelled process.

STDO owns the general rules for world models, executable operations, composition, hierarchy and realisation. [The Method walkthrough](../STDO_ANSWERS.md) traces their application here. App Builder owns how a person discovers the available contracts, makes choices, examines consequences and obtains evidence. When a required rule or binding is missing, the author can identify the gap and its owner.

**World Model Manager, App Builder and the execution framework are domain neutral.** Each domain’s types, units, rules, algorithms and display conventions live entirely in the owning model contracts. Adding or changing a measure requires no change to either interface or the shared framework. They embed no domain behaviour, even as an option or default. This includes pricing, currency, settlement calendars, risk rules, approval processes and resource policies. [The measure invariant](requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) applies from authoring through a pinned rerun.

**World Model Manager** lets a modeller inspect sources, evidence, published objects, algorithms, laws and examples. They can draft and exercise a revision, compare it with its predecessor, see affected consumers and request publication through the configured workflow. Only the owning workflow can confirm publication.

**App Builder** lets an author compose a process from those publications. An operator can exercise it under different conditions. The owner can inspect a revision and its evidence, request a build and follow the resulting work. From either view a person can trace a result to the same source revision and return to the affected operation.

## What the author is working with

| Term | Meaning |
|---|---|
| World model | A bounded account of a domain for a purpose. A selection identifies what the account can explain, how its claims are supported, what exists and how those things relate, with the source owner, context, publication, revision and limits of use. |
| Category | A way of classifying the knowledge or behaviour a model supplies. A model can participate in more than one category. |
| Measure | A named property with a defined meaning and a unit or scale. The owning revision states how to observe or derive it, what evidence supports it and which comparisons are meaningful. |
| Domain algorithm | A model's named operation with declared inputs, preconditions, outputs, failure cases and effects. Its behaviour can be expressed as a human procedure, calculation, rule or other defined method. |
| Composition | A set of operations connected by explicit mappings, with a declared result, assumptions, stopping conditions and effects. A published composition can itself supply an operation. |
| Hierarchy | A named arrangement of models or work for a purpose. The author distinguishes a view of existing work from a composition that computes a result across its members. |
| Business process | The outcome and the ordered, conditional or concurrent operations that produce it, including permitted effects. |
| Mapping | An explicit interpretation of one output as another input, with its authority, time, transformations, losses and unresolved meanings. |
| Computational world model | A peer model supplying ways to perform work, the laws for combining them, their effects, costs and demands on an execution environment. |
| Overlay | The application of identified rules from a model or policy to a particular scope, with conditions, authority and required evidence. |
| Realisation | The selected procedures and algorithms for the work, together with the people, equipment, services and other resources that can perform it. |
| Toy run | A bounded experiment on a revision, scenario and assumptions. Its trace explains values, events, waits, resource use and outcomes. |
| Build request | The owner's instruction to submit an exact reviewed revision with its evidence, target and permitted effects to Builder. |

## Teleology, epistemology and ontology

For every model, including a model composed from peers, the modeller and consumer should be able to follow the same line of inquiry.

1. **Teleology.** What purpose does this model serve? Name the intended decision, who relies on it, the conditions for a useful answer and the limits of that purpose.
2. **Epistemology.** How can we know enough to answer? Trace claims to observations, assumptions, derivations and authorities. Identify when each fact became knowable, what might disprove it and what remains uncertain.
3. **Ontology.** What must the model distinguish? Inspect entities, their identities, relationships, boundaries, states, events and changes over time.

For example, deciding whether two commitments can be met together requires evidence that they draw on the same limited resource. The model must distinguish the resource from each claim on it. If a source cannot establish whether the resource is shared, the owner can see why the combined answer remains uncertain.

An author can work back from a missing relationship to the evidence needed, or narrow the question when the evidence cannot support it. Reusing a published model for another purpose requires checking its fitness for that purpose.

## How peer models compose

The behaviour of each world model is expressed through its algorithms. The user can inspect the steps, the meaning and evidence of the information they use, and how people or machines can perform them. A business model may determine what is owed. A risk model may assess the consequences of a shortfall. A human model may define a procedure and an operating system model may explain a wait. Each contributes on its own terms. A model's position in a hierarchy gives it no rights over another model.

The author connects these operations in a graph. Several branches can refer to the same fact, action or limited resource. The author can apply a hierarchy for a particular purpose without losing those shared relationships.

- **A view groups existing work.** A process owner can follow an outcome by stage. A team leader can see the same work by responsibility. Changing the view preserves the result, the work performed, its cost and its authority.
- **A composition can create a new result.** Two teams may each be able to fulfil a promise using the same available item. Assessing both commitments together reveals a shortage. Deciding which team gets the item requires an allocation rule. The shortage can be known while that decision is still open.
- **A composition can become a peer.** The modeller can give the combined operation a contract and propose it for publication. Once the owning workflow confirms publication, another author can select that exact revision and inspect its dependencies. This can repeat at further levels. An instruction to repeat work still needs a defined stopping rule.

The [composition requirements](requirements/COMPOSITION.md) distinguish a shared reference from repeated work, a grouping from a decision and an experiment from a publication.

## From a business outcome to a mixed organisation

The author first specifies what the process must achieve. For each operation or group of operations they choose how to perform it, then identify the environment that can carry out that choice.

- A **human computational world model** translates an operation into a procedure. It identifies roles, competence, decision rights, records, working hours, workload, handovers and escalation.
- A **machine computational world model** translates an operation into executable steps. It identifies dependencies, order, concurrency, resource demands, effects and failure behaviour.
- A **mixed realisation** uses both within the same process. Each handover identifies the case, what passes between participants, who owns the next action and how completion becomes known.

An author can compare degrees of automation while preserving the required outcome and authority. Moving a calculation to software does not confer a person's right to approve it.

## How concerns compound

An overlay can constrain a choice or introduce work. The same revision can draw on several independently owned models of security, regulation or operations. The author can follow each addition back to its originating rule and forward to the people, software, resources and evidence it affects.

| Concern | Example of its contribution |
|---|---|
| Risk | Identify exposure before commitment, reassess it when conditions change and determine what remains after a response. |
| Security | Limit who can read a case and introduce an access check at handover. |
| Regulatory and organisational governance | Determine which evidence to retain and whether approval requires a different person. |
| Operational recovery | Reconstruct an interrupted case, reconcile an uncertain outcome and assign unresolved exceptions. |
| Resilience | Define the service that must continue with a resource unavailable and the permitted degraded behaviour. |
| Operations and observability | Detect stalled work, notify a responsible role and record how service was restored. |
| Computational and financial limits | Bound the time, capacity and cost of the entire process, including controls and recovery. |

For example, an independent approval creates a queue. The queue needs access controls and a way to recover outstanding cases. The recovery procedure itself consumes time and needs an authorised operator. Applicable concerns follow each addition. The author can see where the obligations are accounted for, conflict, or remain unresolved. A limit on exploration leaves the unexamined part open.

Risk management illustrates the distinction between a world model and an overlay. The model supplies algorithms for assessing exposures. An overlay identifies the policy, limits and responses that apply to this process. A procedure or service carries out the response. The application then reassesses every affected exposure. A risk assessment alone cannot authorise a commitment.

## Behaviour of the whole system

An **operating system model** is a selectable computational world model for the behaviour of a running organisation. It describes how work becomes ready, waits, receives resources, communicates, synchronises, fails and resumes. The same run can include a human work queue, a machine scheduler and a shared case. A person's availability and decision remain explicit assumptions or observations.

The owner examines three questions together.

| Question | Evidence the owner can inspect |
|---|---|
| Do the parts fit? | Meaningful connections, applicable rules, authority and unresolved obligations |
| Can the work progress and recover? | Event order, queues, competing claims on resources and interrupted handovers |
| Will it meet its targets? | Time, cost and capacity against the same workload under normal and degraded conditions |

A trace can expose a circular wait even when every operation works alone. One successful trace establishes only the case explored.

The process defines the outcome. Its operating model explains how work can progress. STDO Builder's work graph governs how the application itself is constructed and checked. A decision in one has no automatic effect in another.

## Ownership and lifetime

The reviewed definition describes the intended deliverables, including software, human procedures, handovers, controls, recovery instructions and checks where applicable. It identifies the target workflow and outstanding evidence. One installed STDO Builder executes the configured model and application workflows, records work and checks, and routes decisions to their owners. Unsupported work stays visible and unavailable. A simulation can neither publish a model nor commission work.

App Builder operates in a private project workspace with a verified installation. People can reopen definitions, inspect run records, observe Builder work and review failures locally. Supersession preserves earlier revisions and evidence. Retirement withdraws a revision from new use and identifies affected consumers. Removing the installation leaves authored work readable.

The Product stops at authoring, simulation and governed handoff with work tracking. Operating a live organisation, issuing financial instructions, determining legal compliance, publishing a release and deploying the resulting application belong to their respective owners.

## Reference frame authority

The Product owner decides the project frame and the specification through Builder. The requested UX method applies to both surfaces. Design records how it is realised and evaluated before either surface changes Product truth. The [industry cases](requirements/USE_CASES.md) exercise this boundary. Their terms, policies and numbers belong to the cases that select them.
