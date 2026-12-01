# Frame: bootstrap

Form: [REFERENCE_FRAME, Minimal frame declaration](../REFERENCE_FRAME.md#minimal-frame-declaration). Each linked section decides. Terms and common parts: [README, Common parts of every shipped declaration](../README.md#common-parts-of-every-shipped-declaration).

Orientation:

The method defines the process constitution of a product, and the product's intent, product definition and requirements define its project constitution ([SPEC_METHOD, Canonical statement](../SPEC_METHOD.md#canonical-statement)). Specification is constitutional source: it defines WHAT, design and realisation define HOW, and each product publishes one product definition, a routing overlay that locates its constitution, its WHAT, its build tenants, its work surfaces and its composition with other products ([SPEC_METHOD, Canonical statement](../SPEC_METHOD.md#canonical-statement)). Work proceeds in steps, each the activation of one reference frame, or one declared configuration of frames, on an exact subject ([ACTIVATION, The step](../ACTIVATION.md#the-step)). A reference frame is the finite attention scope that one evaluation family requires: its basis, material relations, authority, admissible evidence, exclusions, result algebra and the capability envelope of the actor that performs it ([FOUNDATIONS, The frame tuple](../FOUNDATIONS.md#the-frame-tuple)).

First resolve the product definition: product definitions are the `stdo_*.json` files found recursively within the workspace boundary; for the requested product scope exactly one applicable definition is selected, zero or several unresolved definitions fail closed, and a symlinked definition is refused ([PRODUCT_DEFINITION, Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#recursive-discovery-and-explicit-composition)). Its `constitution.stdo` names the exact installed release basis with its manifest digest, beside a mutable version-line selector that serves discovery and is not an exact basis ([PRODUCT_DEFINITION, Required definition relations](../PRODUCT_DEFINITION.md#required-definition-relations); [FOUNDATIONS, Product lineage objects](../FOUNDATIONS.md#product-lineage-objects)). Only that released basis governs: mutable method source may author a future cut and never silently governs a consumer, and a derived surface whose source digests no longer match is stale until it is regenerated or re-accepted ([PRODUCT_DEFINITION, One constitutional surface and version boundary](../PRODUCT_DEFINITION.md#one-constitutional-surface-and-version-boundary)). The definition's `what` binds the product's current Intent, Product and specification, and its `reference_frame_bases` locate the accepted frame bases for the governed scope ([PRODUCT_DEFINITION, Required definition relations](../PRODUCT_DEFINITION.md#required-definition-relations)).

An actor adopts the frames its capacity fits ([REFERENCE_FRAME, RF-002 Finite attention](../REFERENCE_FRAME.md#rf-002-finite-attention)): it reads first the routes each declaration marks and acquires the other routes when the task makes them material, in the senses that the standards' [README, Common parts of every shipped declaration](../README.md#common-parts-of-every-shipped-declaration) gives these terms; the actor or its assigning authority, such as an Executive activating a Worker ([EXECUTIVE_BASELINE, Executive activates Worker](../EXECUTIVE_BASELINE.md#executive-activates-worker)), selects one frame or a declared configuration of several ([ACTIVATION, Configuration](../ACTIVATION.md#configuration); [ACTIVATION, Context construction under an envelope](../ACTIVATION.md#context-construction-under-an-envelope), Activation).

Choose the next frame from the accepted frame basis that the product definition locates ([PRODUCT_DEFINITION, Collective reference-frame basis](../PRODUCT_DEFINITION.md#collective-reference-frame-basis)). The frames shipped with the method are listed with their tasks, sizes and qualification standing in the standards' [README, Frame index](../README.md#frame-index). Where no available frame declares what the evaluation needs, activation returns `out_of_frame` ([ACTIVATION, Context construction under an envelope](../ACTIVATION.md#context-construction-under-an-envelope), Activation). Acquisition is read-only observation within the inputs the intake permits, and grants no operation ([ACTIVATION, Context construction under an envelope](../ACTIVATION.md#context-construction-under-an-envelope), Acquisition).

Where the packet names no product scope, the actor returns that missing input before any dependent action instead of choosing a definition ([ACTIVATION, Context construction under an envelope](../ACTIVATION.md#context-construction-under-an-envelope), Acquisition; [PRODUCT_DEFINITION, Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#recursive-discovery-and-explicit-composition)). Entry is itself a step, the activation of this frame on the task ([ACTIVATION, The step](../ACTIVATION.md#the-step)), so only an admitted contract activates it; where the packet gives none, it executes nothing and returns the missing work authority as `admission_refused` with its cause ([ACTIVATION, Admission](../ACTIVATION.md#admission)).

## Evaluation Family

For an actor entering this method on a task not yet specified: which exact basis and which one product definition govern the next step; which smallest lawful carrier holds the work once it enters execution; whether an admitted contract activates entry; and which owning sections decide the task and any resumption.

Result: the exact basis and the one applicable product definition bound for the next step, or the refusal that stops entry; the carrier that holds the work; whether entry is activated under an admitted contract, or `admission_refused` with its cause; and the owning sections to acquire for the task and any resumption ([PRODUCT_DEFINITION, Required definition relations](../PRODUCT_DEFINITION.md#required-definition-relations); [PRODUCT_DEFINITION, Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#recursive-discovery-and-explicit-composition); [TICKETS, Carrier selection](../TICKETS.md#carrier-selection); [ACTIVATION, Admission](../ACTIVATION.md#admission); [ACTIVATION, Acquisition](../ACTIVATION.md#acquisition)).

[Common lines](../README.md#evaluation-family).

## Subject And Basis

- the task or work reference the packet states
- the requested product scope, and the workspace boundary in which product definitions are discovered
- for resumption, the existing work carrier and the current workspace state

[Common lines](../README.md#subject-and-basis).

## Material Manifold

The owning sections for the method's canonical statement; the product lineage objects; the product definition's required relations, recursive discovery and the one constitutional surface with its staleness binding; the authority kinds, frame tuple and activation packet; ticket records and carrier selection; the step's intake and admission; context construction with size measurement, acquisition, activation and evaluation; and the core result algebra. Resumption and continuity bind their owners below for acquisition when material.

Routes, in bytes:

1. [SPEC_METHOD, Canonical statement](../SPEC_METHOD.md#canonical-statement): 3360.
2. [FOUNDATIONS, Product lineage objects](../FOUNDATIONS.md#product-lineage-objects): 4196.
3. [PRODUCT_DEFINITION, Recursive discovery and explicit composition](../PRODUCT_DEFINITION.md#recursive-discovery-and-explicit-composition): 12811.
4. [FOUNDATIONS, Authority kinds](../FOUNDATIONS.md#authority-kinds): 3611.
5. [FOUNDATIONS, The frame tuple](../FOUNDATIONS.md#the-frame-tuple): 1316.
6. [REFERENCE_FRAME, The activation packet](../REFERENCE_FRAME.md#the-activation-packet): 3235.
7. [ACTIVATION, The step](../ACTIVATION.md#the-step): 58555.
8. [TICKETS, Ticket records](../TICKETS.md#ticket-records): 383.
9. [TICKETS, Carrier selection](../TICKETS.md#carrier-selection): 5348.
10. [ACTIVATION, Configuration](../ACTIVATION.md#configuration): 7646, within route 7.
11. [EXECUTIVE_BASELINE, Executive activates Worker](../EXECUTIVE_BASELINE.md#executive-activates-worker): 1863.
12. [ACTIVATION, Frame activation](../ACTIVATION.md#frame-activation): 936, within common route 3.
13. [FOUNDATIONS, Results](../FOUNDATIONS.md#results): 42071.
14. [FOUNDATIONS, Core values](../FOUNDATIONS.md#core-values): 3509, within route 13.
15. [PRODUCT_DEFINITION, Foundation to law: binding a project to the method](../PRODUCT_DEFINITION.md#foundation-to-law-binding-a-project-to-the-method): 22246; family-table rows F12-R1, F12-R2, F12-R4, F12-R7 and F12-R9 of 10.
16. [REFERENCE_FRAME, Foundation to law](../REFERENCE_FRAME.md#foundation-to-law): 54128; family-table rows F1-R5, F1-R7, F1-R8, F1-R9, F1-R10, F1-R11, F1-R12, F1-R18, F1-R19, F1-R20, F1-R21, F1-R24, F1-R33, F1-R34, F1-R35 and F1-R36 of 36.
17. [SPEC_METHOD, Foundation to law: chain, outcome and build-tenant binding](../SPEC_METHOD.md#foundation-to-law-chain-outcome-and-build-tenant-binding): 23468; family-table rows F10-R4, F10-R7 and F10-R8 of 13.
18. [FOUNDATIONS, Assertions and observation](../FOUNDATIONS.md#assertions-and-observation): 5995.
19. [FOUNDATIONS, Parallel derivation and mutual assurance](../FOUNDATIONS.md#parallel-derivation-and-mutual-assurance): 3375.
20. [EVALUATION, Separation](../EVALUATION.md#separation): 3006.
21. [REFERENCE_FRAME, RF-002 Finite attention](../REFERENCE_FRAME.md#rf-002-finite-attention): 737.
22. [REFERENCE_FRAME, RF-014 Capability fit](../REFERENCE_FRAME.md#rf-014-capability-fit): 790.
23. [SPEC_METHOD, Reference binding](../SPEC_METHOD.md#reference-binding): 3855.

Read first: the orientation above and the [common parts](../README.md#common-parts-of-every-shipped-declaration) (15790 bytes), and no route. Acquire each route when material.

[Common lines](../README.md#material-manifold).

## Coordinates And Equality

[Common lines](../README.md#coordinates-and-equality).

## Invariants

- Construction relation ([ACTIVATION, Construction relation](../ACTIVATION.md#construction-relation); 10736 bytes).
- When entry resumes work, acquire current material state and reconcile uncertain effects before a repetition or dependent action; the disposable actor account cannot override current evidence ([ACTIVATION, Work state and restart](../ACTIVATION.md#work-state-and-restart); 20366 bytes).
- Before relying on a retained result, check its exact applicability and invalidators; a new session alone invalidates nothing and reuse does not supply a required independent judgment ([ACTIVATION, Closed result and reuse](../ACTIVATION.md#closed-result-and-reuse); 5614 bytes).
- Preserve reusable judgments and original owner rulings with their owning work through the existing named result and evidence surface under the applicable effect grant ([TICKETS, Recorded judgment and owner-ruling continuity](../TICKETS.md#recorded-judgment-and-owner-ruling-continuity); 5923 bytes).

[Common lines](../README.md#invariants).

## Authorities

[Common lines](../README.md#authorities).

## Evidence

[Common lines](../README.md#evidence).

## Capability Envelope

Bytes: routes 292339; read first 0; bound outside the routes 31903.

[Common lines](../README.md#capability-envelope).

## Boundary And Exclusions

This frame decides entry only: it performs and accepts no task, and the frame chosen next decides the task's questions.

[Common lines](../README.md#boundary-and-exclusions).

## Optional Frame Relations

None declared.

## Invalidation And Recharting

[Common lines](../README.md#invalidation-and-recharting).

## Qualification

not qualified in this form

[Common lines](../README.md#qualification).
