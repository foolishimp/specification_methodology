# Multiverse
<a id="stdo-app-builder"></a>

[Goals](GOALS.md) · [Intent](INTENT.md) · [Modules](ROADMAP.md#modules) · [Roadmap](ROADMAP.md#roadmap) · [Requirements](requirements/README.md) · [Build register](requirements/DECISIONS.md) · [Use cases](requirements/USE_CASES.md) · [Project frame](REFERENCE_FRAME_BASIS.md)

**Multiverse is a tool for axiomatic systems design.** People state the outcome they want, the rules that must hold and the choices they can make. They use the same world models to learn through play and to build real systems. A model can answer a question in its own right.

**An application is a compound world model in the Applications category.** It exists from its first requirement, recovered or newly expressed, even before anyone chooses a process flow or a way to carry it out.

**World Builder** is the general workspace for modelling. A modeller can define a category or a particular model directly, or infer common structure from evidence and examples. Both are useful without an application. The modeller can inspect sources and algorithms, test examples, compare revisions, compose peers, identify affected consumers and propose a revision for publication. Only the owning workflow can confirm publication.

**App Builder** extends World Builder. An author develops requirements for an application and composes operations from selected model revisions into **process flows**. The flows describe what happens. The **computation** that enacts each step can be human, programmatic or a mixture of both. An operator can simulate alternatives. An authorised owner can review the proposed procedures, software and controls, commission the work and follow its progress.

**Play** is the game within both workspaces. A person can learn the rules of a world by trying to achieve an outcome within its limits. They can experiment with a single model, [replay a real case](#play-from-reality) or test a design for a working system. Play and authoring share the project, canvas and exact model revisions. Play has no authority to act on the world.

**Domain measures belong to world models.** Pricing is one feature a model in a category can offer. A peer model can supply any other measure. Each model owner defines the measure and its behaviour in a specific revision. Categories help people find models. Membership grants no behaviour, compatibility or authority.

## One canvas for both workspaces

World Builder and App Builder share [one canvas and a common way to navigate](requirements/UX.md#req-ux-001-keep-both-views-consistent). A modeller can start from an overview or find a familiar item directly. They can see where they are, keep selected items in context, follow a named relationship to an operation, inspect its inputs and evidence and return to the same place. This works without an application.

The proposed [UX interaction calculus](requirements/COMPUTATIONAL_PATTERNS.md#ux-interaction-calculus) specialises the [computational calculus](#the-computational-calculus) for human interaction. A modeller can select an item, follow its source and return using a pointer, the keyboard or conversation. For equivalent intent, context, authority and observations, the result for the modeller and the ordered domain commands must agree. Preserve the origin of each request. Focus, announcements and conversational confirmations can differ. Gestures and animation remain design choices to test.

Feature subsystems use the same revision, selection and return path. The author can inspect a requirement before choosing any operation and use other features as the application takes shape.

- The **requirements overlay** shows [where an obligation came from](#how-requirements-evolve), who decides, how far it is fulfilled and what has been verified. Requirements without a corresponding step remain visible.
- The **computational requirements overlay** shows how deadlines, memory, capacity and cost limits constrain the choice of [computation](#the-computational-calculus) and execution environment. It shows the people and programs that would perform the work, their dependencies and handovers. The author can see how the application weights the remaining choices and [simulate alternative stacks](#simulate-an-application-on-alternative-stacks).
- A **build proposal** brings the chosen revision, intended work, constraints, evidence and outstanding checks together for review. Only a separate [authorised Build request](requirements/DELIVERY.md#req-build-001-review-the-exact-build) can commission work.
- An **[animated simulation](requirements/DELIVERY.md#req-run-001-exercise-a-process)** replays the events of a bounded run on the canvas. The reviewer can pause, step through events or follow the same events in text without motion.

Showing or hiding an overlay changes only the view. Changing a rule in the proposal requires a new revision. In the [G7 review](requirements/TRADE.md#handover-and-recovery), pause when the case waits for a reviewer. Follow the wait to the 16:30 deadline, check the reviewer’s availability from 16:40 and return to the same event. Hiding the deadline leaves the ten-minute gap intact.

### One world, many views

A modeller can inspect one subject in several panes of a dashboard. Split a view at the current selection. Follow the subject or time together, pin either to an earlier point, or explore independently. A modeller can detach a pane or offload a permitted calculation of its view while the simulation retains control of the run. Each pane keeps its own path, scale, camera and focus.

| Question | What Multiverse does |
|---|---|
| How is this realised? | **Refinement** expands a declared composition or follows the mapping to its procedure and machinery. Collapse returns along the path taken. |
| Who produced this and what depends on it? | **Projection** keeps the subject in context while following named relationships into another perspective, such as a systems view from a business timeline. |
| What changed and when? | **Evolution** reads an interval or the state through a position in the history of a branch. A later observation preserves the evidence of an earlier decision. |

STDO, STDO Builder, Multiverse itself and business applications are [first-class subjects](GOALS.md#four-first-class-uses). A modeller can inspect structure before a run exists. In a run, a controller's view can differ from the risk desk's view at the same instant. Each pane shows whose knowledge it represents and how far its answer is confirmed. Inspecting, refreshing or detaching a view cannot advance the run.

### Skins for the infinite canvas

A skin gives a world a recognisable look across World Builder, App Builder and Play. An author can choose a background for the infinite canvas and a different widget icon for each category. The skin belongs to the project view and can be [saved or changed](requirements/UX.md#req-ux-001-keep-both-views-consistent) without changing the model.

In the [oil delivery exercise](requirements/USE_CASES.md#when-was-the-oil-delivered), a harbour scene helps players recognise the world at a glance. Zoomed out, they can scan for a tank, a document or a person to find a facility, an agreement or a reviewer. Zooming in reveals names and connections. The artwork supplies no domain rules. Any location or distance that affects delivery must come from the model.

## Multiverse projects

A **project** is the unit people save and reopen. It can start empty. Multiverse owns a [versioned project format](requirements/DELIVERY.md#req-build-003-preserve-project-history) that can hold several world models and applications, including an application with only a requirement. Each member has its own identity and revision history. Opening an application in either workspace brings up the same model and history. An application can compose several models by reference. Two applications can share a model revision or deliberately select different revisions of it.

The project keeps those choices, proposals, runs, evidence and deliberately shared views together. Two people can explore the same project and each resume where they left off. Multiverse remembers the person's preferences across projects and their private place in each project. Pairing and permission to guide the canvas belong to the current session. [Who remembers what](requirements/DELIVERY.md#who-remembers-what) determines what survives a restart and what travels with the project.

**Save project** preserves the work. **Resume** restores my own place. **Share view** lets me choose a perspective for someone else to open. Returning to a view leaves the work and its history intact. Reopening a project starts no execution.

Project membership leaves ownership, publication and authority with each source. The STDO Product Definition governs construction of Multiverse. The STDO Builder workspace holds authorised delivery work. A project can refer to that work without acquiring permission to perform it.

## How requirements evolve

Both workspaces can hold unrealised requirements. The distinction lies in **teleology** (what we want to achieve) and **lineage** (where a requirement came from and how it changed).

- In [World Builder](requirements/MODELS.md#req-model-001-discover-and-inspect), the modeller asks what work an existing system was meant to do and what it actually does. They recover requirements from applications, documents and human processes. A document can describe an obligation that nobody carries out.
- In [App Builder](requirements/APPLICATION.md#req-flow-001-define-an-application), the author asks what the application should achieve. They can start with a new requirement, retain or adapt a recovered one, or combine both sources. Retaining or adapting a requirement preserves the link to its source revision and evidence.

Each revision of a world model records the state of its requirements. A reader can ask four questions about each requirement independently.

| Question | What the model shows |
|---|---|
| Where did it come from? | The source evidence or stated intent, earlier versions and reasons for change. |
| Who decided? | Who has authority and whether the requirement was proposed, adopted or superseded for this use. |
| How far is it realised? | Which parts people or programs actually perform. Evidence may establish that the requirement is unrealised, partly realised or fully realised. Where evidence is insufficient, the answer remains unknown. |
| What has been verified? | Which checks were performed, on which revision, with what evidence and results, and what remains unchecked. |

For example, a procedure requires a person to review each request and enter a reason for every refusal in a register. In one observed case a person reviewed and refused the request but left the reason blank in the final entry. The review requirement was met and the recording requirement went unmet. For another refusal the register is inaccessible, so whether anyone recorded a reason remains unknown. A proposal to automate recording leaves both findings intact.

An **application revision** records the requirements and intended outcome. As the author develops it, they add exact model and algorithm revisions, mappings, process flows, relationships that affect behaviour, rules, computational requirements and proposed ways of performing the work. Each saved change preserves its predecessor. A view refers to a revision. The owner can compare alternatives and trace each decision to its source before asking for a build.

**Constructing the application** defines what it can do. Its author specifies the inputs a process needs, their types and units, who supplies them, which rules apply and how to produce and verify the outputs. A modeller can inspect this structure before any case exists.

**Simulating a case within the application** binds particular values, starting conditions and decisions to a chosen revision. The case keeps its own state, events, results and evidence. Changing an input creates a trial. Changing the governing rule creates a new design revision. A person can compare cases, distinguish a supplied record from a fresh calculation and return to the unchanged design.

People can bring fresh observations of the work back into World Builder, compare them with the intended application and use the findings to revise requirements in App Builder. The history preserves the identity and revisions of the application and each contributing model. A proposal, assignment, simulation or completed build alone cannot establish that the work now meets a requirement.

## Authoring by conversation

A person can design an application in conversation with the Executive. Acting as `human_proxy`, the Executive translates the request into a proposed revision in Multiverse. Keep the person’s words distinct from that interpretation. Show which decisions belong to whom and leave unanswered questions open. Only a decision from the responsible owner can settle them.

The assistant can use Multiverse as a tool. From Multiverse a person can also select a step and take a specific question and its evidence back to the assistant. Use the existing host for conversation, delegation and coordination. The project and its decision rights stay independent of that host.

A host can show the same review in the conversation as an embedded view or read it through tools. A standalone page remains available. Whichever route the person chooses, preserve the proposal identity, cited sources, unresolved questions and the distinction between an earlier Builder receipt and current work. The person chooses what to share from the selected step.

On returning after an absence or in another session, reopen the project, see the result and its evidence, recover the decisions already made and identify what still needs attention. Resuming a review grants no new authority.

The person can inspect the model, try a path through it and give feedback on a particular step. The Executive uses the feedback to revise the design while preserving its predecessor. An authorised request can carry the exact reviewed proposal to a separate STDO Builder backlog. Intake, implementation, verification and acceptance each have their own evidence.

An author can keep several alternatives for one proposal. Preserve the exact feedback, whether it concerns the whole proposal or a particular step, and the revision the person saw. A portable history lets the person and the Executive resume at the selected branch after a restart, compare changes and return to the original. Keep a pending correction distinct from a proposed revision and an owner’s decision.

When the application being improved is [Multiverse itself](GOALS.md#towards-self-hosting), keep the working version available. Use it to prepare the change and compare the successor on the same task. The person can then use either version to continue the conversation.

## Boundary

Multiverse adopts the [STDO 4.0 working interfaces](requirements/STDO_4.md) for World Models and Moral Calculus. STDO supplies the common constraints and construction procedure. Multiverse applies them to its own successor first.

Multiverse owns model and application authoring, revision history, experiments and build requests. This Product defines these terms within `urn:stdo-app-builder:bounded-context:main` under the [selected definition](../stdo_app_builder.json). Source owners retain authority over their publications. Policy owners decide which rules apply. The person authorised to commission a build may differ from the application author or a person authorised to act in the modelled process.

STDO owns the general rules for world models, executable operations, composition, hierarchy and realisation. [The Method walkthrough](../STDO_ANSWERS.md) traces their application here. Multiverse owns how a person discovers the available contracts, makes choices, examines consequences and obtains evidence. When a required rule or binding is missing, the author can identify the gap and its owner.

**World Builder, App Builder and the shared modelling framework are domain neutral.** Each domain’s types, units, rules, algorithms and display conventions live entirely in the owning model contracts. Adding or changing a measure requires no change to either interface or the shared framework. They embed no domain behaviour, even as an option or default. This includes pricing, currency, settlement calendars, risk rules, approval processes and resource policies. [The measure invariant](requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) applies from authoring through a pinned rerun.

**Dependencies point towards the model interface.** A model publishes the identities, operations, relationships, constraints, clocks and evidence it owns. Domain conventions such as units and rounding belong there. The consuming composition owns its cross-model mappings. The application chooses bindings, stack and requirement weights. The system implements [observation and navigation](#one-world-many-views). A contributing model needs no knowledge of the applications that select it, their observers, screens, projection code or transport.

Adding a perspective over existing facts must leave the supplying [model contracts](requirements/MODELS.md#req-model-004-keep-consumer-choices-explicit) unchanged. If evidence is missing, show the gap at its owner. A genuine new domain capability follows that model's revision process.

**STDO Builder** is a separate, existing application. It executes authorised delivery work and records its results. Multiverse can hand work to it. A modeller can study the running program as a subject without acquiring permission to run it. The independent STDO World Model describes the Method. Multiverse neither imports that model nor equates it with the running application.

## What the author is working with

| Term | Meaning |
|---|---|
| World model | A bounded account of an existing or intended world for a purpose. A selection identifies what the account can explain, how its claims are supported, what exists or is proposed and how those things relate, with the source owner, context, publication, revision and limits of use. |
| Induction | Inferring a candidate category or model from evidence and examples. The modeller traces common patterns to their sources, identifies possible entities and relationships, and records exceptions, assumptions and uncertainty. |
| Category | A classification the modeller defines to organise models by the knowledge or behaviour they supply. A model can belong to several categories. |
| Model instance | A particular model with its own identity, purpose, context, evidence and revisions. A category alone supplies none of those facts. |
| Measure | A named property with a defined meaning and a unit or scale. The owning revision states how to observe or derive it, what evidence supports it and which comparisons are meaningful. |
| Domain algorithm | A model's named operation with declared inputs, preconditions, outputs, failure cases and effects. Its behaviour can be expressed as a human procedure, calculation, rule or other defined method. |
| Composition | A set of operations connected by explicit mappings, with a declared result, assumptions, stopping conditions and effects. A published composition can itself supply an operation. |
| Hierarchy | A named arrangement of models or work for a purpose. The author distinguishes a view of existing work from a composition that computes a result across its members. |
| Business process | The outcome and the ordered, conditional or concurrent operations that produce it, including permitted effects. |
| Mapping | An explicit interpretation of one output as another input, with its authority, time, transformations, losses and unresolved meanings. |
| Computational world model | A peer model supplying ways to perform work, the laws for combining them, their effects, costs and demands on an execution environment. |
| Machinery blueprint | A reusable plan that wraps business functions in procedures and computational patterns. It describes the parts required, their connections and the choices left to the author. |
| Overlay | The application of identified rules from a model or policy to a particular scope, with conditions, authority and required evidence. |
| Realisation | The way people and programs carry out the work using procedures, algorithms, equipment and services. A selected realisation describes a plan. Evidence of actual performance establishes how far it fulfils a requirement. |
| Toy run | A bounded experiment on a revision, scenario and assumptions. Its trace explains values, events, waits, resource use and outcomes. |
| Build request | The owner's instruction to submit an exact reviewed revision with its evidence, target and permitted effects to STDO Builder. |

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

## The computational calculus

The **computational calculus** is a universal computational world model shared across domains and applications. Its building blocks are typed operations from computer science and functional programming. The model describes the laws for composing them, their effects and how they use resources.

The [manifest](requirements/COMPUTATIONAL_PATTERNS.md) defines which computational patterns and algorithms an application may use. Common constraint axioms set the limits. Canonical patterns and their specialisations inherit those limits and narrow the choices further. This keeps shared behaviour uniform so teams can [refactor it once and upgrade applications consistently](requirements/COMPUTATIONAL_PATTERNS.md#configuration-across-projects).

In App Builder the author selects operations from an exact revision of the calculus and supplies business functions and parameters where the pattern allows. They can wrap an existing business function in a higher-order operation by passing the function as an argument. Its meaning, source model, revision and constraints stay visible. For software, the author binds the resulting computation to a program and the computers that will run it.

In the [trade batch](requirements/TRADE.md#apply-a-computational-model), the calculus supplies `map` and the trade model supplies `calculatePayable`. The expression `map(calculatePayable)` applies the calculation to each independent confirmation. Results follow the input order, even when one reports a missing price. The deadline and memory limit constrain how many workers run the program. Approval remains a separate human decision.

## From a business outcome to a mixed organisation

The author first specifies what the process must achieve. For each operation or group of operations they choose how to perform it, then identify the environment that can carry out that choice.

- A **human computational world model** translates an operation into a procedure. It identifies roles, competence, decision rights, records, working hours, workload, handovers and escalation.
- A **machine computational world model** translates an operation into executable steps. It identifies dependencies, order, concurrency, resource demands, effects and failure behaviour.
- A **mixed realisation** uses both within the same process. Each handover identifies the case, what passes between participants, who owns the next action and how completion becomes known.

An author can compare degrees of automation while preserving the required outcome and authority. Moving a calculation to software does not confer a person's right to approve it.

### Layers of realisation

An author can compose a business flow before choosing any machinery. Composition describes how the parts work together. Constraints set the limits. A realisation describes how people and machines would do the work. Evidence shows what we can establish about the result.

For example, a flow might require an oil producer to deliver a shipment, record the transfer and obtain acceptance. A reusable blueprint could wrap the deal’s delivery test in a procedure that reads a meter service, checks the record and asks a person to decide. The deal model owns the test. The blueprint names the authority a reviewer needs. The owner of the decision grants that authority.

Each part can have its own blueprint. One branch may end at a human procedure or an existing service. Another may refine a calculation into a program that uses a library and native code on a particular computer. At every level the author can trace inherited obligations, add local constraints and see what is still open. Compare [alternative technology stacks](requirements/APPLICATION.md#req-compute-002-compare-realisations) against the same obligations before substituting parts.

In the [oil delivery case](requirements/USE_CASES.md#when-was-the-oil-delivered), the physical model defines transfer and the deal defines the cutoff. The organisation assigns a reviewer. A regulatory model may require records and an IT model may limit where a service can run. Each owner supplies the rules for its world. A [scoped mapping](requirements/APPLICATION.md#req-overlay-001-apply-an-owned-rule) identifies which rules constrain a particular step and how. The mapping transfers no authority.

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

## Play from reality

Start with a question such as “Could the reviewer have known the shipment arrived on time?” A player can explore the answer in a [bounded experiment](requirements/DELIVERY.md#req-run-001-exercise-a-process) on the shared canvas. Animation and text show the same sequence.

1. **Reconstruct the case.** Use permitted observations. Keep the event, its recording and the information available to each role at each decision distinct. Mark later evidence, gaps and conflicts. A player sees only information they may access.
2. **Test the model.** Pin the revisions, inputs and recorded decisions to re-enact the case. Compare the model’s predictions with observations and inspect the first divergence. Leave the comparison open where evidence is insufficient.
3. **Try a different choice.** Take over a role at a decision or redesign part of the flow in a branch. Preserve the past and the original evidence. Recompute affected events or leave them unresolved. A later outcome from the original case is a comparison point, never a predetermined result for the changed branch.

After review, an author can propose a revision based on the experiment. Commissioning a real change still requires the [owner’s Build decision](requirements/DELIVERY.md#req-build-001-review-the-exact-build). After implementation, fresh observations can test the revised model and inform the next change.

### Simulate an application on alternative stacks

**Application → Simulation → Layered composition and application requirement weightings → World model**

In App Builder, choose an application revision and a workload. Instantiate the same business flow on a theoretical stack with assumed capacities or on a model of a real stack, such as a cloud service running on EC2. Each [realisation](#layers-of-realisation) binds the work to particular procedures, software and resources. Run the scenario in Play. Compare what finished, what waited, which limits held and where the runs first differed. The real stack supplies evidence for the model. Play never provisions or operates it.

Pause at a result and follow the responsible step through the layers of the composition. For example, follow a late trade batch from the business deadline to the computation, the workers sharing the load and the world model that estimates their time. Inspect the exact operation, revision, inputs, rule and supporting evidence. Business, organisational and computational views share the same work. In either the isometric or top-down view, return to the same branch, role, paused event and selection.

The **application** owns the [weightings](requirements/APPLICATION.md#req-compute-001-overlay-computational-requirements). A trading application might value low latency most, while a reporting application might favour throughput and low cost. Both can use the same world model. The **world model** supplies the measures and rules. A preference can never excuse a missed deadline, prohibited location or missing approval.

Changing only the weights explains a different preference over the same results. To test a different stack, [run a copy](requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) and preserve the original. The [PoC roadmap](../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#feature-roadmap) connects this journey to the [comparison of blueprints](ROADMAP.md#roadmap).

## Ownership and lifetime

The reviewed definition describes the intended deliverables, including software, human procedures, handovers, controls, recovery instructions and checks where applicable. It identifies the target workflow and outstanding evidence. One installed STDO Builder executes the configured model and application workflows, records work and checks, and routes decisions to their owners. Unsupported work stays visible and unavailable. A simulation can neither publish a model nor commission work.

Multiverse operates in a private project workspace with a verified installation. People can reopen definitions, inspect run records, observe STDO Builder work and review failures locally. Supersession preserves earlier revisions and evidence. Retirement withdraws a revision from new use and identifies affected consumers. Removing the installation leaves authored work readable.

The Product stops at authoring, simulation and governed handoff with work tracking. Operating a live organisation, issuing financial instructions, determining legal compliance, publishing a release and deploying the resulting application belong to their respective owners.

## Reference frame authority

The Product owner decides the project frame and the specification through STDO Builder. The requested UX method applies to both surfaces. Design records how it is realised and evaluated before either surface changes Product truth. The [industry cases](requirements/USE_CASES.md) exercise this boundary. Their terms, policies and numbers belong to the cases that select them.
