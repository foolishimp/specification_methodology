# Frame: candidate-evaluate

Parts as in [REFERENCE_FRAME, Minimal frame declaration](../REFERENCE_FRAME.md#minimal-frame-declaration); each sentence selects or paraphrases its linked section, which decides.

## Evaluation Family

For one claim about one exact candidate: which core value each declared predicate of the claim takes at the candidate's identity; which findings, each with its evidence, its severity and the smallest bounded correction, support those values; and which planned predicates were not performed.

Result: one review result: a core value for each evaluated predicate, the findings ranked by consequence with their evidence and severity, each planned predicate not performed named without a value, the residuals and the invalidation conditions ([REFERENCE_FRAME, Minimal evaluation result](../REFERENCE_FRAME.md#minimal-evaluation-result); [EVALUATION §4 Review results](../EVALUATION.md#4-review-results)).

Core values: `satisfied`, `falsified`, `indeterminate`, `out_of_frame`, `invalid_basis`; their table opens [FOUNDATIONS, Results](../FOUNDATIONS.md#results).

## Subject And Basis

- the claim, with its declared predicates
- the exact candidate, by an immutable identity or an equivalent exact-subject relation
- the governing sources that define the claim's meaning
- the severity scale the adopting Product binds
- any retained result or summary, named as such

The packet names each input by identity ([ACTIVATION, Intake](../ACTIVATION.md#intake)). Before any dependent action, a missing input is returned, named; its absence is no licence to read elsewhere ([ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope), Acquisition and step 4).

## Material Manifold

The owning sections for the separation of roles, independent assessment, review results and triage, the minimal evaluation result, review stopping, disposition as the decision owner's, reuse, the provenance of an expected answer, a selectable severity convention, and the core result algebra.

Read first, acquire when material and named rows mean what the [README, Reference frames](../README.md#reference-frames) says.

Routes, in order, with sizes in bytes; each links its owning section, which decides:

1. [EVALUATION §2 Separation](../EVALUATION.md#2-separation): 2970.
2. [EVALUATION §3 Independent assessment](../EVALUATION.md#3-independent-assessment): 4472.
3. [EVALUATION §4 Review results](../EVALUATION.md#4-review-results): 5138.
4. [REFERENCE_FRAME, RF-007 Semantic, evidence and verdict separation](../REFERENCE_FRAME.md#rf-007-semantic-evidence-and-verdict-separation): 514.
5. [REFERENCE_FRAME, Minimal evaluation result](../REFERENCE_FRAME.md#minimal-evaluation-result): 686.
6. [SDLC_DEFAULTS, Verification and stopping](../SDLC_DEFAULTS.md#verification-and-stopping): 2722.
7. [ACTIVATION, Disposition](../ACTIVATION.md#disposition): 2291.
8. [ACTIVATION §7 Closed result and reuse](../ACTIVATION.md#7-closed-result-and-reuse): 5189.
9. [EXECUTIVE_BASELINE, Selected 1–5 severity convention](../EXECUTIVE_BASELINE.md#selected-15-severity-convention): 2148.
10. [FOUNDATIONS, Parallel derivation and mutual assurance](../FOUNDATIONS.md#parallel-derivation-and-mutual-assurance): 3281.
11. [FOUNDATIONS, Results](../FOUNDATIONS.md#results): 39786.
12. [FOUNDATIONS, Core values](../FOUNDATIONS.md#core-values): 3419, within route 11.
13. [ACTIVATION, Intake](../ACTIVATION.md#intake): 1967.
14. [ACTIVATION §2 Context construction under an envelope](../ACTIVATION.md#2-context-construction-under-an-envelope): 15715.
15. [ACTIVATION, Construction steps](../ACTIVATION.md#construction-steps): 5244, within route 14.
16. [ACTIVATION, Acquisition](../ACTIVATION.md#acquisition): 2814, within route 14.
17. [ACTIVATION, Standalone scope](../ACTIVATION.md#standalone-scope): 541, within route 14.
18. [REFERENCE_FRAME, RF-005 Exact basis and coordinates](../REFERENCE_FRAME.md#rf-005-exact-basis-and-coordinates): 833.
19. [PRODUCT_DEFINITION §2 Required definition relations](../PRODUCT_DEFINITION.md#2-required-definition-relations): 2044.
20. [FOUNDATIONS, Authority kinds](../FOUNDATIONS.md#authority-kinds): 3569.
21. [PRODUCT_DEFINITION §7 Collective reference-frame basis](../PRODUCT_DEFINITION.md#7-collective-reference-frame-basis): 5266.
22. [REFERENCE_FRAME, RF-014 Capability fit](../REFERENCE_FRAME.md#rf-014-capability-fit): 657.
23. [REFERENCE_FRAME, RF-017 Proportional compression](../REFERENCE_FRAME.md#rf-017-proportional-compression): 592.
24. [PRODUCT_DEFINITION §11 One constitutional surface and version boundary](../PRODUCT_DEFINITION.md#11-one-constitutional-surface-and-version-boundary): 3462.
25. [REFERENCE_FRAME, RF-011 Topology mutation and recharting](../REFERENCE_FRAME.md#rf-011-topology-mutation-and-recharting): 453.

Read first, on adopting this frame: routes 1, 2, 3, 4, 5 and 12. Acquire every other route when the task makes it material.

## Coordinates And Equality

The exact subject, basis and evidence scope a result binds; apparent equality is not declared equality ([RF-005](../REFERENCE_FRAME.md#rf-005-exact-basis-and-coordinates)).

## Invariants

- This task binds the construction relation: A is the exact subject and basis the activation binds, Z is the task's required outcome with the acceptance conditions the task states, and the actor's claims keep preservation, progress and outcome satisfaction distinct; a judgment its evidence cannot decide is `indeterminate`, and work it cannot finish is reported as unresolved work, not as a judgment ([ACTIVATION, Construction relation](../ACTIVATION.md#construction-relation); 9732 bytes).
- An evaluation this task returns binds the assurance relations: the source obligation, the claimed predicate and its scope, the observation basis, the exact subject and its material dependencies; a pass is an observation until the oracle's fidelity is established ([FOUNDATIONS, Assurance relations](../FOUNDATIONS.md#assurance-relations) through [FOUNDATIONS, Formal representation](../FOUNDATIONS.md#formal-representation); 31963 bytes).

## Authorities

- Semantic: each relation's owner of meaning; for the Product, its `what` bindings ([PRODUCT_DEFINITION §2](../PRODUCT_DEFINITION.md#2-required-definition-relations)).
- Evaluation: the activated actor; adopting a frame creates no authority ([FOUNDATIONS, Authority kinds](../FOUNDATIONS.md#authority-kinds)).
- Operation: none on the candidate; the assessor repairs nothing and directs no repair, and writes a findings carrier only where the activation grants it ([EVALUATION §4](../EVALUATION.md#4-review-results)).
- Decision: the decision owner, to whom the result returns, never the constructor; a recommended disposition is evidence for that owner and never a disposition ([ACTIVATION, Disposition](../ACTIVATION.md#disposition); [EVALUATION §4](../EVALUATION.md#4-review-results)).
- Frame set: the adopting Product's authority, owner of its frame basis and grants ([PRODUCT_DEFINITION §7](../PRODUCT_DEFINITION.md#7-collective-reference-frame-basis)).

## Evidence

- Admissible: the subject, the declared inputs and the owning sections of the exact basis, read-only ([ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope), Acquisition).
- Provenance: a pass is an observation until its oracle's fidelity is established ([Assertions and observation](../FOUNDATIONS.md#assertions-and-observation)); assertion and execution provenance stay apart ([Parallel derivation](../FOUNDATIONS.md#parallel-derivation-and-mutual-assurance)).
- Excluded: evidence on another basis ([EVALUATION §2](../EVALUATION.md#2-separation)); a retained result not checked for applicability and invalidators ([ACTIVATION §7](../ACTIVATION.md#7-closed-result-and-reuse)); a label or passing check offered as authority (Authority kinds).
- Expected answer: the assessor records its expectations from the governing source before opening the candidate, and reads the candidate at its identity, never a mutable working tree or the constructor's summary ([EVALUATION §3](../EVALUATION.md#3-independent-assessment)).
- Retained results: a reused or constructor judgment does not satisfy this independent judgment; shared mechanical evidence may be reused, judgment may not ([ACTIVATION §7](../ACTIVATION.md#7-closed-result-and-reuse)).
- Severity: the assessor's grade of consequence on the scale the adopting Product binds; priority, boundary effect and disposition stay the decision owner's ([EVALUATION §4](../EVALUATION.md#4-review-results), Result and triage projection; [EXECUTIVE_BASELINE, Selected 1–5 severity convention](../EXECUTIVE_BASELINE.md#selected-15-severity-convention) where selected).

## Capability Envelope

Size in UTF-8 bytes, each line counted once: 103755 for the routes, 17199 for the read-first routes, and 38414 for the bound sections that no route carries.

The size aids selection; fit is tested under [ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope) step 3 on the whole acquired context, host-supplied context included, against the capacity the packet states ([ACTIVATION, Intake](../ACTIVATION.md#intake)).

Over capacity, the actor may within its grant refine, sequence or compress, recording a compression with its preservation argument and keeping what stays undecided an explicit unknown; another actor or a larger envelope re-enters the grant's owner; `out_of_frame` stays open; silent omission is never a remedy ([ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope) step 3; [RF-014](../REFERENCE_FRAME.md#rf-014-capability-fit); [RF-017](../REFERENCE_FRAME.md#rf-017-proportional-compression)).

Independence: the assessor is not the candidate's author; a fresh context establishes none, and two activations of one model family are not independent for a semantic judgment unless the governing basis says so ([EVALUATION §3](../EVALUATION.md#3-independent-assessment)).

## Boundary And Exclusions

This frame repairs nothing, disposes nothing and does not widen the claim; an observation outside the claim is returned separately ([EVALUATION §4](../EVALUATION.md#4-review-results), Result and triage projection), and the review returns finite findings and residuals ([SDLC_DEFAULTS, Verification and stopping](../SDLC_DEFAULTS.md#verification-and-stopping)).

Stops: `out_of_frame` where the evaluation needs a relation or capability this frame does not declare, or decides a question another member owns, naming it ([FOUNDATIONS, Results](../FOUNDATIONS.md#results); [ACTIVATION §2](../ACTIVATION.md#2-context-construction-under-an-envelope), Standalone scope); `invalid_basis` where the subject or basis cannot support it ([RF-005](../REFERENCE_FRAME.md#rf-005-exact-basis-and-coordinates)).

## Optional Frame Relations

Input: an exact candidate, such as the work result of [ticket-build](ticket-build.md); its result is evidence for the decision owner, as in [acceptance-release](acceptance-release.md).

## Invalidation And Recharting

Declaration: stale on a changed section digest in `frames/FRAME_INPUTS.json` or an unresolved route or bind, until regenerated or re-accepted; the owning sections decide meanwhile ([PRODUCT_DEFINITION §11](../PRODUCT_DEFINITION.md#11-one-constitutional-surface-and-version-boundary)).

Result: invalidated before reliance by a material input change, a changed basis or a declared revising observation, never by a role, conversation or resumption change alone ([ACTIVATION §7](../ACTIVATION.md#7-closed-result-and-reuse)), and for reuse by a material revision of this frame ([RF-011](../REFERENCE_FRAME.md#rf-011-topology-mutation-and-recharting)).

## Qualification

not qualified in this form
