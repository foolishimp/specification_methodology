# Frame: bootstrap

Parts as in [REFERENCE_FRAME, Minimal frame declaration](../REFERENCE_FRAME.md#minimal-frame-declaration); each sentence selects or paraphrases its linked section, which decides.

Orientation:

The method defines the process constitution of a product, and the product's intent, product definition and requirements define its project constitution ([SPEC_METHOD, Canonical statement](../SPEC_METHOD.md#canonical-statement)). Specification is constitutional source: it defines WHAT, design and realisation define HOW, and each product publishes one product definition, a routing overlay that locates its constitution, its WHAT, its build tenants, its work surfaces and its composition with other products ([SPEC_METHOD, Canonical statement](../SPEC_METHOD.md#canonical-statement)). Work proceeds in steps, each the activation of one reference frame, or one declared configuration of frames, on an exact subject ([ACTIVATION §1 The step](../ACTIVATION.md#1-the-step)). A reference frame is the finite attention scope that one evaluation family requires: its basis, material relations, authority, admissible evidence, exclusions, result algebra and the capability envelope of the actor that performs it ([FOUNDATIONS, The frame tuple](../FOUNDATIONS.md#the-frame-tuple)).

First resolve the product definition: product definitions are the `stdo_*.json` files found recursively within the workspace boundary; for the requested product scope exactly one applicable definition is selected, zero or several unresolved definitions fail closed, and a symlinked definition is refused ([PRODUCT_DEFINITION §9 Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#9-recursive-discovery-and-explicit-composition)). Its `constitution.stdo` names the exact installed release basis with its manifest digest, beside a mutable version-line selector that serves discovery and is not an exact basis ([PRODUCT_DEFINITION §2 Required definition relations](../PRODUCT_DEFINITION.md#2-required-definition-relations); [FOUNDATIONS, Product lineage objects](../FOUNDATIONS.md#product-lineage-objects)). Only that released basis governs: mutable method source may author a future cut and never silently governs a consumer, and a derived surface whose source digests no longer match is stale until it is regenerated or re-accepted ([PRODUCT_DEFINITION §11 One constitutional surface and version boundary](../PRODUCT_DEFINITION.md#11-one-constitutional-surface-and-version-boundary)). The definition's `what` binds the product's current Intent, Product and specification, and its `reference_frame_bases` locate the accepted frame bases for the governed scope ([PRODUCT_DEFINITION §2 Required definition relations](../PRODUCT_DEFINITION.md#2-required-definition-relations)).

Every performed evaluation returns one value of the core result algebra, directly or through a refinement mapped into it: `satisfied`, `falsified`, `indeterminate`, `out_of_frame` or `invalid_basis`; an evaluation that was not performed has no result and is never reported as one ([FOUNDATIONS, Results](../FOUNDATIONS.md#results)).

An actor adopts the frames its capacity fits ([REFERENCE_FRAME, RF-002 Finite attention](../REFERENCE_FRAME.md#rf-002-finite-attention)): it reads first the routes each declaration marks and acquires the other routes when the task makes them material, in the senses that the standards' [README, Reference frames](../README.md#reference-frames) gives these terms; the actor or its assigning authority, such as an Executive activating a Worker ([EXECUTIVE_BASELINE §12, Executive activates Worker](../EXECUTIVE_BASELINE.md#2-executive-activates-worker)), selects one frame or a declared configuration of several ([ACTIVATION, Configuration](../ACTIVATION.md#configuration); [ACTIVATION §2 Context construction under an envelope](../ACTIVATION.md#2-context-construction-under-an-envelope), Activation); and material that exceeds the actor is handled by the remedies of [REFERENCE_FRAME, RF-014 Capability fit](../REFERENCE_FRAME.md#rf-014-capability-fit), never by silent omission.

Choose the next frame from the accepted frame basis that the product definition locates ([PRODUCT_DEFINITION §7 Collective reference-frame basis](../PRODUCT_DEFINITION.md#7-collective-reference-frame-basis)). The frames shipped with the method are listed with their tasks, sizes and qualification standing in the standards' [README, Frame index](../README.md#frame-index). Where no available frame declares what the evaluation needs, activation returns `out_of_frame` ([ACTIVATION §2 Context construction under an envelope](../ACTIVATION.md#2-context-construction-under-an-envelope), Activation). Execution begins only after the step's contract is admitted ([ACTIVATION, Admission](../ACTIVATION.md#admission)); acquisition is read-only observation within the inputs the intake permits, and grants no operation ([ACTIVATION §2 Context construction under an envelope](../ACTIVATION.md#2-context-construction-under-an-envelope), Acquisition).

Where the packet names no product scope, the actor returns that missing input before any dependent action instead of choosing a definition ([ACTIVATION §2 Context construction under an envelope](../ACTIVATION.md#2-context-construction-under-an-envelope), Acquisition; [PRODUCT_DEFINITION §9 Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#9-recursive-discovery-and-explicit-composition)). Where the packet gives no admitted contract, the step executes nothing, and the missing work authority returns as `admission_refused` with its cause ([ACTIVATION, Admission](../ACTIVATION.md#admission)).

## Evaluation Family

For an actor entering this method on a task not yet specified: which exact basis and which one product definition govern the next step; which smallest lawful carrier holds the work once it enters execution; whether an admitted contract activates the step, and what the step may do before one does; and which owning sections decide the task and any resumption.

Result: the exact basis and the one applicable product definition bound for the next step, or the refusal that stops entry ([PRODUCT_DEFINITION §2 Required definition relations](../PRODUCT_DEFINITION.md#2-required-definition-relations); [PRODUCT_DEFINITION §9 Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#9-recursive-discovery-and-explicit-composition); [ACTIVATION, Admission](../ACTIVATION.md#admission)).

Core values: `satisfied`, `falsified`, `indeterminate`, `out_of_frame`, `invalid_basis`; their table opens [FOUNDATIONS, Results](../FOUNDATIONS.md#results).

## Subject And Basis

- the task or work reference the packet states
- the requested product scope, and the workspace boundary in which product definitions are discovered
- for resumption, the existing work carrier and the current workspace state

The packet names each input by identity ([ACTIVATION, Intake](../ACTIVATION.md#intake)). Before any dependent action, a missing input is returned, named; its absence is no licence to read elsewhere ([ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope), Acquisition and step 4).

## Material Manifold

The owning sections for the method's canonical statement; the product lineage objects; the product definition's required relations, recursive discovery and the one constitutional surface with its staleness binding; the authority kinds, frame tuple and activation packet; ticket records and carrier selection; the step's intake and admission; context construction with size measurement, acquisition, activation and evaluation; and the core result algebra. Resumption and continuity bind their owners below for acquisition when material.

Read first, acquire when material and named rows mean what the [README, Reference frames](../README.md#reference-frames) says.

Routes, in order, with sizes in bytes; each links its owning section, which decides:

1. [SPEC_METHOD, Canonical statement](../SPEC_METHOD.md#canonical-statement): 2930.
2. [FOUNDATIONS, Product lineage objects](../FOUNDATIONS.md#product-lineage-objects): 4076.
3. [PRODUCT_DEFINITION §2 Required definition relations](../PRODUCT_DEFINITION.md#2-required-definition-relations): 2044.
4. [PRODUCT_DEFINITION §9 Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#9-recursive-discovery-and-explicit-composition): 12778.
5. [PRODUCT_DEFINITION §11 One constitutional surface and version boundary](../PRODUCT_DEFINITION.md#11-one-constitutional-surface-and-version-boundary): 3462.
6. [FOUNDATIONS, Authority kinds](../FOUNDATIONS.md#authority-kinds): 3569.
7. [FOUNDATIONS, The frame tuple](../FOUNDATIONS.md#the-frame-tuple): 1300.
8. [REFERENCE_FRAME §11 The activation packet](../REFERENCE_FRAME.md#11-the-activation-packet): 3239.
9. [ACTIVATION, Intake](../ACTIVATION.md#intake): 1967.
10. [TICKETS, Ticket records](../TICKETS.md#ticket-records): 383.
11. [TICKETS, Carrier selection](../TICKETS.md#carrier-selection): 5201.
12. [ACTIVATION, Admission](../ACTIVATION.md#admission): 2354.
13. [ACTIVATION §2 Context construction under an envelope](../ACTIVATION.md#2-context-construction-under-an-envelope): 15715.
14. [ACTIVATION, Construction steps](../ACTIVATION.md#construction-steps): 5244, within route 13.
15. [ACTIVATION, Acquisition](../ACTIVATION.md#acquisition): 2814, within route 13.
16. [ACTIVATION, Frame activation](../ACTIVATION.md#frame-activation): 837, within route 13.
17. [ACTIVATION, Standalone scope](../ACTIVATION.md#standalone-scope): 541, within route 13.
18. [FOUNDATIONS, Results](../FOUNDATIONS.md#results): 39786.
19. [FOUNDATIONS, Core values](../FOUNDATIONS.md#core-values): 3419, within route 18.
20. [PRODUCT_DEFINITION, Foundation to law: binding a project to the method](../PRODUCT_DEFINITION.md#foundation-to-law-binding-a-project-to-the-method): 19759; family-table rows 1, 2, 7 and 9 of 10.
21. [REFERENCE_FRAME, Foundation to law](../REFERENCE_FRAME.md#foundation-to-law): 50429; family-table rows 5, 7, 8, 9, 10, 11, 12, 18, 19, 20, 21, 33, 34, 35 and 36 of 36.
22. [SPEC_METHOD, Foundation to law: chain, outcome and build-tenant binding](../SPEC_METHOD.md#foundation-to-law-chain-outcome-and-build-tenant-binding): 20531; family-table row 8 of 13.
23. [REFERENCE_FRAME, RF-005 Exact basis and coordinates](../REFERENCE_FRAME.md#rf-005-exact-basis-and-coordinates): 833.
24. [PRODUCT_DEFINITION §7 Collective reference-frame basis](../PRODUCT_DEFINITION.md#7-collective-reference-frame-basis): 5266.
25. [FOUNDATIONS, Assertions and observation](../FOUNDATIONS.md#assertions-and-observation): 5942.
26. [FOUNDATIONS, Parallel derivation and mutual assurance](../FOUNDATIONS.md#parallel-derivation-and-mutual-assurance): 3281.
27. [EVALUATION §2 Separation](../EVALUATION.md#2-separation): 2970.
28. [REFERENCE_FRAME, RF-014 Capability fit](../REFERENCE_FRAME.md#rf-014-capability-fit): 657.
29. [REFERENCE_FRAME, RF-017 Proportional compression](../REFERENCE_FRAME.md#rf-017-proportional-compression): 592.
30. [REFERENCE_FRAME, RF-011 Topology mutation and recharting](../REFERENCE_FRAME.md#rf-011-topology-mutation-and-recharting): 453.

Read first, on adopting this frame: the orientation above, and no route. Acquire each route when the task makes it material.

## Coordinates And Equality

The exact subject, basis and evidence scope a result binds; apparent equality is not declared equality ([RF-005](../REFERENCE_FRAME.md#rf-005-exact-basis-and-coordinates)).

## Invariants

- This task binds the construction relation: A is the exact subject and basis the activation binds, Z is the task's required outcome with the acceptance conditions the task states, and the actor's claims keep preservation, progress and outcome satisfaction distinct; a judgment its evidence cannot decide is `indeterminate`, and work it cannot finish is reported as unresolved work, not as a judgment ([ACTIVATION, Construction relation](../ACTIVATION.md#construction-relation); 9732 bytes).
- When entry resumes work, acquire current material state and reconcile uncertain effects before a repetition or dependent action; the disposable actor account cannot override current evidence ([ACTIVATION §5 Work state and restart](../ACTIVATION.md#5-work-state-and-restart); 19042 bytes).
- Before relying on a retained result, check its exact applicability and invalidators; a new session alone invalidates nothing and reuse does not supply a required independent judgment ([ACTIVATION §7 Closed result and reuse](../ACTIVATION.md#7-closed-result-and-reuse); 5189 bytes).
- Preserve reusable judgments and original owner rulings with their owning work through the existing named result and evidence surface under the applicable effect grant ([TICKETS, Recorded judgment and owner-ruling continuity](../TICKETS.md#recorded-judgment-and-owner-ruling-continuity); 5763 bytes).

## Authorities

- Semantic: each relation's owner of meaning; for the Product, its `what` bindings ([PRODUCT_DEFINITION §2](../PRODUCT_DEFINITION.md#2-required-definition-relations)).
- Evaluation: the activated actor; adopting a frame creates no authority ([FOUNDATIONS, Authority kinds](../FOUNDATIONS.md#authority-kinds)).
- Operation: none if read-only; otherwise the exact grant of the operation's owner, which no frame creates (Authority kinds).
- Decision: the role the packet names to dispose the result.
- Frame set: the adopting Product's authority, owner of its frame basis and grants ([PRODUCT_DEFINITION §7](../PRODUCT_DEFINITION.md#7-collective-reference-frame-basis)).

## Evidence

- Admissible: the subject, the declared inputs and the owning sections of the exact basis, read-only ([ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope), Acquisition).
- Provenance: a pass is an observation until its oracle's fidelity is established ([Assertions and observation](../FOUNDATIONS.md#assertions-and-observation)); assertion and execution provenance stay apart ([Parallel derivation](../FOUNDATIONS.md#parallel-derivation-and-mutual-assurance)).
- Excluded: evidence on another basis ([EVALUATION §2](../EVALUATION.md#2-separation)); a retained result not checked for applicability and invalidators ([ACTIVATION §7](../ACTIVATION.md#7-closed-result-and-reuse)); a label or passing check offered as authority (Authority kinds).

## Capability Envelope

Size in UTF-8 bytes, each line counted once: 209517 for the routes, 0 for the read-first routes, and 39726 for the bound sections that no route carries.

The size aids selection; fit is tested under [ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope) step 3 on the whole acquired context, host-supplied context included, against the capacity the packet states ([ACTIVATION, Intake](../ACTIVATION.md#intake)).

Over capacity, the remedies of [RF-014](../REFERENCE_FRAME.md#rf-014-capability-fit) apply as ACTIVATION §2 step 3 states; silent omission is never one.

## Boundary And Exclusions

This frame decides entry only: it performs and accepts no task, and the frame chosen next decides the task's questions.

Stops: `out_of_frame` where the evaluation needs a relation or capability this frame does not declare, or decides a question another member owns, naming it ([FOUNDATIONS, Results](../FOUNDATIONS.md#results); [ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope), Standalone scope); `invalid_basis` where the subject or basis cannot support it ([RF-005](../REFERENCE_FRAME.md#rf-005-exact-basis-and-coordinates)).

## Optional Frame Relations

None declared.

## Invalidation And Recharting

Declaration: stale on a changed section digest in `frames/FRAME_INPUTS.json` or an unresolved route or bind, until regenerated or re-accepted; the owning sections decide meanwhile ([PRODUCT_DEFINITION §11](../PRODUCT_DEFINITION.md#11-one-constitutional-surface-and-version-boundary)).

Result: invalidated before reliance by a material input change, a changed basis or a declared revising observation, never by a role, conversation or resumption change alone ([ACTIVATION §7](../ACTIVATION.md#7-closed-result-and-reuse)), and for reuse by a material revision of this frame ([RF-011](../REFERENCE_FRAME.md#rf-011-topology-mutation-and-recharting)).

## Qualification

not qualified in this form
