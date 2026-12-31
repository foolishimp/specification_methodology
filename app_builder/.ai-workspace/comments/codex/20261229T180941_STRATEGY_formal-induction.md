# STRATEGY · Formal induction into Multiverse

**Author** Codex for Jim  
**Date** 2026-12-29T18:09:41Z  
**Updated** 2026-12-30, Adelaide  
**Status** Open · Proposed Product wording and first application  
**Addresses** [Product](../../../specification/PRODUCT.md), [working contract](../../../specification/requirements/STDO_4.md) and [the phased backlog](../../../BACKLOG.md)

## Summary

Jim selected phased construction. Keep the PoCs as evidence and as places to challenge a decision. The practical first product remains [Multiverse building its own successor](../../../specification/GOALS.md#current-decision). The first formal step is to define the outcome each subsequent choice must preserve.

### Proposed Product wording

> An author can start at an intended outcome and discover the requirements, model revisions, calculations, design decisions and implementations that realise it. From a displayed result or failed attempt the author can travel back to its supporting observations, the assumptions under which the result holds and the owner of each decision. Any missing connection is visible.
>
> Every world model requires a Lean definition. The obligation starts with the first draft. An author may explore an incomplete draft with the gap visible. Before publishing a revision or relying on it as a formal dependency, identify and check its exact Lean declarations, imports and assumptions. Lean specifies structure and laws. Record evidence that those declarations capture the owner’s intended meaning separately, along with which claims have been proved and which remain open.
>
> An example may use many world models, and each model may be reused in many examples. An application is itself a compound world model. Its own Lean definition identifies the participating revisions, mappings and obligations introduced by their composition. A new appearance or run of an unchanged model retains the same definition. Each use preserves its own context, inputs, authority and evidence.
>
> An author can challenge a proposed change, compare the original and successor on the same question, see which consumers are affected and select or reverse a revision without erasing earlier evidence or outstanding duties. An observation, a proof and an authorised action have distinct meanings.

## Analysis

**Forward trace**  
Goals → Intent → Product → Requirements → Design → Code or procedure → Observed results

**Return trace**  
Retained events → Reconstructed state → Difference from the promised outcome → Discriminating scenario → Supported cause → First inadequate decision and affected consumers

These are paths through a mesh. A ticket records the change at its point of entry. Model revisions, their Lean definitions and proofs accompany the steps that use them. Even a correct formalisation leaves the actual execution to be checked.

[The Product Definition](../../../stdo_app_builder.json) binds the Product meaning in [PRODUCT.md](../../../specification/PRODUCT.md), the requirements, the main build tenant and separate work records. [The existing account](../../../specification/PRODUCT.md#how-requirements-evolve) already separates origin, decision, realisation and verification. The new rule is universal Lean coverage for Multiverse world models. It is Jim’s direction for this Product. No general STDO mandate is inferred.

| Question | Record to follow |
|---|---|
| What are we trying to achieve? | Goals select this phase. Intent sets direction. Product defines the promised capability, vocabulary and boundary. |
| What must hold even if we change the design? | Requirements state observable obligations, including failure, uncertainty and who may act. Identify the relevant models and relationships at each boundary. |
| What work remains? | Triage a request or observation against existing obligations, actual behaviour and combinations. Reuse an existing ticket where possible. A ticket identifies the change, its entry point, dependencies and evidence. Many tickets can serve the same requirement and one ticket can touch several. |
| What is true in the model? | Name the revision and Lean declarations that represent it. State the laws, premises and open claims. Distinguish definition, checked proof and evidence that the formalisation means what the owner intended. |
| How will it work? | Design binds the domain operations to permitted [computational patterns](../../../specification/PRODUCT.md#the-computational-calculus), performers, resources, order, failure and recovery. The shared computational calculus is itself a world model with a Lean definition. Check an existing declaration at the required type before introducing another one. Use Lean again for composition and refinement claims. |
| What actually happened? | Bind code or a human procedure to the design. Retain the actual run and observations. Compare its result, effects and costs against the requirement in a scenario that can disprove the claim. |

The trace relates named revisions of decisions. One file can contain many definitions and one model can span several declarations. Sharing a formal type does not merge two model owners. A case that merely instantiates existing models supplies inputs and observations. When it defines a new world model, including a new application, that model needs its own formal definition.

### One case with several models

In [the Harbour comparison](../../../build_tenants/main/studies/observer-calculus/README.md), an observer asks why a charge was held. Keep the original finding at close separate from a later assessment about that close. A private comparison must leave the machine unchanged.

| Proposed model boundary | What a definition must distinguish |
|---|---|
| Energy delivery | Which receipt concerns which delivery and when it took effect |
| Charging | Which receipt or coverage supports the decision at the cutoff |
| Knowledge | When evidence became available, what the question concerns and when it is assessed |
| Authority | Who may receive the answer at delivery and what must be withheld |
| Workspace | Which occurrence, visit, observation and layout belong to each reader |
| Compound application | Which outputs supply which inputs and how the combined answer preserves time, permission and identity |

This is a proposed decomposition. The [existing Lean consumer](../../../build_tenants/main/studies/observer-calculus/Observer.lean) checks supplied paths. Its late-link theorem and refusal result do not prove that every required source was supplied, that an external clock is truthful or that the browser enforces a real grant.

**Course correction.** Suppose evidence known at 420 changes the displayed original finding at 300. First recover the exact question, reader, branch, model versions and observation. If the evidence is missing, keep the cause open. If the recorded answer was correct but the view changed it, investigate the view. If a required dependency was dropped, inspect the application mapping. If the formal rule permits hindsight despite the requirement, correct the model and revisit its proofs. If the requirement never distinguishes the two questions, return to Requirements. If the product promise itself is inadequate, take the decision back to Product. Preserve the earlier judgement and reassess affected consumers in both directions.

## Recommended action

1. At Product review, compare the wording above to the earlier promise, especially [one world, many views](../../../specification/PRODUCT.md#one-world-many-views). An accepted change in the intended end state would re-enter at Product with the existing purpose. Retain the predecessor and derive only affected requirements.
2. Use [T-051](../../tickets/backlog/T-051-investigation-continuity.md) to challenge the outward and return journey. Use [T-042](../../tickets/backlog/T-042-project-exchange.md) for identity and loss, [T-043](../../tickets/backlog/T-043-second-calculus-consumer.md) for calculation reuse and [T-045](../../tickets/backlog/T-045-branching-observations.md) for the omitted prerequisite. Reconcile the distinct per-model formalisation work before assigning it.
3. At each phase and when STDO delivers a stable version, verify the producer’s exact version, manifest, dependency revisions and compatibility claims. Retain an immutable candidate pin separately. Compare affected model definitions, rebuild the relevant Lean imports, replay application and negative cases, obtain independent challenge and record the adoption decision. Pin the Method, model schemas, shared calculus, Lean toolchain and libraries used by each phase at their own exact revisions. Distinguish release availability, local compatibility and adoption. Preserve the previous basis for replay and rollback. Keep unresolved uses on their previous supported basis. A version change does not rewrite the basis of an earlier decision.

[Current basis and independent challenge](20261229T180941-formal-induction/RECORD.md)
