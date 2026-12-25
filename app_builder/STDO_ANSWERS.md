# What STDO already answers for Multiverse
<a id="what-stdo-already-answers-for-app-builder"></a>

[Product boundary](specification/PRODUCT.md#boundary) · [Demonstration](specification/requirements/TRADE.md) · [Build register](specification/requirements/DECISIONS.md)

**The design can proceed from published STDO rules.** STDO defines how meaning is established, how operations can compose, what a transformation must preserve and how a realisation is justified. A model owner supplies a particular operation. A policy owner decides who may use it and under what conditions. In World Builder a modeller can describe a model directly or infer its structure from evidence. App Builder draws on those models to assemble an application.

This is a reading of the [selected Method](stdo_app_builder.json) for the [Multiverse project frame](specification/REFERENCE_FRAME_BASIS.md#project-configuration). The source links resolve to the same sections in the newly selected release. The examples are proposed consumer checks. They confer no decision, publication or execution authority.

## Teleology → epistemology → ontology

Jim proposes that every world model answer three connected questions in this order. STDO grounds each question. I found no requirement in the selected release to use these three labels in this order for every model. The sequence describes how an author investigates a model. An answer can send the author back to an earlier question.

| Dimension | What the modeller must be able to explain | What would expose a gap |
|---|---|---|
| **Teleology** · Why? | Whose decision or outcome does the model serve? What counts as adequate, under what conditions, and for which uses would it be inadequate? | A price that explains today's valuation is used to reconstruct what a buyer knew yesterday. |
| **Epistemology** · How do we know? | What supports each claim, who can attest to it, when was it knowable, how was it derived and what could disprove it? | A price is effective on Friday. There is no evidence it was available by Friday's cutoff. |
| **Ontology** · What exists and how does it relate? | Which entities, events, participants, states, identities, relationships and changes must the model distinguish to answer that question? | A revision overwrites its predecessor, or two references to the same resource become two resources. |

The order matters in G7. If the purpose is to reconstruct the decision at 16:00, evidence must distinguish when a price applies from when it became known. The model therefore needs an identifiable price publication, a publication time and a relationship to the delivery it prices. A single mutable price field cannot answer that question. If a source records only the current price, drawing a more detailed ontology cannot restore the missing history. Keep the historical answer unknown.

Apply all three questions again at the level of a composition. Each of two local models may answer whether one promise can be met in isolation. To answer whether **both** can be met together, the higher level needs evidence that the resource is shared, claims overlap and no other stock is available. Its ontology now has to represent the lot, competing claims, time windows and any allocations. The individual shortage numbers alone lose the very relationship the higher-level decision needs.

**How this fits STDO.** P2 makes adequacy relative to a purpose. The world-model flow qualifies observations before publishing bounded entities. Constitutional-set sufficiency explicitly includes epistemology and ontology alongside axioms, taxonomy and semantics. That rule applies to the complete governing set. The three questions do not replace it. The design profile's ontology-first rule uses the accepted ontology to govern design after the intended outcome and supporting claims have been established.

**Sources** · [Purpose and justification](stdo://releases/v3.3.5/standards/FOUNDATIONS.md#commitments) · [Constitutional-set sufficiency](stdo://releases/v3.3.5/standards/PRODUCT_DEFINITION.md#constitutional-set-sufficiency) · [Evidence hierarchy](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#evidence-hierarchy) · [Observation through publication](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#flow) · [Entity admissibility](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#admissibility) · [Ontology-first design](stdo://releases/v3.3.5/standards/DESIGN_MODULE.md#ontology-first-design)

## What is a world model and when is an operation executable?

A world model records what a bounded part of the world means, which sources support that account and how it can change. The main published unit, an **entity cut**, identifies an entity at a particular revision with its boundary, authority, state, evidence, treatment, relationships and uncertainty. Rules, mappings and time references can also be published. An entity cut does not require a stronger statistical claim about its state.

Keep three questions separate when inspecting an operation.

| Account | Question | Example for confirmation G7 |
|---|---|---|
| Informational | What do the facts mean and who supports them? | The confirmed delivery is 1,250 MMBtu. Only a price known by the agreed cutoff is eligible. |
| Algorithmic | What steps transform those facts? | Match the delivery, select the eligible price, compute the amount, determine the next open day and join the two results. |
| Computational | What can actually perform those steps? | A trained preparer can follow a procedure. An authorised service can calculate. A separately authorised person decides on approval. |

A published description can support inspection. To perform it, identify an operation with inputs, outcomes, effects, failure conditions, resource assumptions and a binding to a capable person, machine or combination. Actual execution also needs authority for that subject and action. A missing executor leaves a meaningful description. A missing grant leaves an unavailable action.

STDO explicitly treats universal algorithmic capture of meaning as a hypothesis. A useful description of behaviour through algorithms does not establish that the steps alone exhaust the model's meaning.

**Sources** · [World models](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#what-a-world-model-is) · [Published units](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#units) · [Three accounts](stdo://releases/v3.3.5/standards/FOUNDATIONS.md#accounts-of-a-construction) · [Hypotheses](stdo://releases/v3.3.5/standards/FOUNDATIONS.md#hypotheses) · [Admission](stdo://releases/v3.3.5/standards/ACTIVATION.md#admission)

## When can peer operations compose?

STDO provides two connected tests.

1. **Meaning across models.** Refer to identified published fragments. Preserve their owners, local meanings, time coordinates, mappings, losses and uncertainties. A higher-order model may combine those fragments and remain available for further composition. The source owners remain identifiable.
2. **Behaviour across operations.** The producer's result type **and judgement** must satisfy the consumer's declared input domain and preconditions. Preserve the identities, intermediate results, evidence, authority and stopping points needed to explain or resume the work. A transformation must say what it preserves, changes or loses. Where an approximation is allowed, justify its adequacy across the whole path.

In G7 a USD price per barrel is still a number, but it cannot price MMBtu without an authorised interpretation. A correctly denominated price published after the cutoff is also ineligible. In either case the amount can be unknown while the calendar branch still supplies a date.

STDO requires explicit laws where behaviour is combined. The relevant model or design must state which operations allow reordering, parallel execution, retries or repetition, how many results are expected, and what happens to effects. Composing two steps does not prove that exchanging their order or executing either one twice is safe.

**Sources** · [Composition law](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#composition-law) · [P1, P4a, P4b and P6](stdo://releases/v3.3.5/standards/FOUNDATIONS.md#commitments) · [Typed composition](stdo://releases/v3.3.5/standards/AXIOMATIC_CALCULUS.md#ac-016-typed-composition) · [Refinement](stdo://releases/v3.3.5/standards/ACTIVATION.md#refinement) · [Higher-order design](stdo://releases/v3.3.5/standards/DESIGN_MODULE.md#atomic-functions-and-higher-order-composition)

## What can a hierarchy add?

A hierarchy needs a declared purpose. Three operations that look similar on a screen can have different consequences.

| Action | What it does | What the user should observe |
|---|---|---|
| Project a view | Select and arrange existing meaning, retaining material boundaries and gaps. | View G7 by outcome or responsibility. Its amount, evidence and work are unchanged. No second approval is issued. |
| Compute a new result | Use an explicit operation over the members, with its own assumptions and evidence. | For [two claims on one lot](specification/requirements/USE_CASES.md#two-promises-one-lot), compare simultaneous demand of 200 tonnes with 100 tonnes of distinct eligible stock. The shortage is 100 tonnes. |
| Decide or act | Apply an authorised rule to a particular subject. | The shortage calculation cannot select a winner. An allocation requires the relevant authority. A second display of a lot cannot create stock. |

If the stock records could describe either one lot or two, both zero and 100 tonnes of shortage remain possible. The next useful action is to establish identity. An overlay can identify the rule to apply without altering the source. An authority relation has to be justified separately from grouping or computation.

STDO's reference-frame rule also separates decomposition, communication, evaluation and authority. Its direct subject is evaluation frames. The world-model and transformation rules supply the basis for the business example.

**Sources** · [Projection law](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#projection-law) · [Projection](stdo://releases/v3.3.5/standards/AXIOMATIC_CALCULUS.md#ac-011-projection) · [Overlay](stdo://releases/v3.3.5/standards/AXIOMATIC_CALCULUS.md#ac-012-overlay) · [Transformation](stdo://releases/v3.3.5/standards/AXIOMATIC_CALCULUS.md#ac-013-transformation) · [Authority conservation](stdo://releases/v3.3.5/standards/AXIOMATIC_CALCULUS.md#ac-005-authority-conservation) · [No assumed hierarchy](stdo://releases/v3.3.5/standards/REFERENCE_FRAME.md#rf-009-no-assumed-hierarchy)

## How does a specification become an executable system?

The direct answer is STDO's [Build-tenant binding](stdo://releases/v3.3.5/standards/SPEC_METHOD.md#build-tenant-binding). A build tenant is a particular realisation of a Product. It makes two mappings explicit.

**Requirements calculus → computational calculus → execution environment**

- The **requirements calculus** states the obligations, permitted outcomes and rules for refining and combining work.
- The **computational calculus** identifies executable operations, composition laws, allowed transformations, effects and resource behaviour that can meet those obligations.
- The **execution environment** binds those operations to actual people, procedures, records, communication channels, software and infrastructure.

The first mapping must preserve the required outcome and constraints. The second must establish that the chosen environment can perform the operations under those constraints. Changing from a person to a service may change only the execution binding. If the service also eliminates a required independent decision, the change violates the requirement even when the calculated amount is identical.

### Follow one case through both mappings

| Stage | What G7 establishes | What is still outstanding |
|---|---|---|
| Define | The buyer owes a proposed amount based on the price known at 16:00 UTC and a specified calendar. A different person must approve. | Exact publications, mapping, applicable policy and target roles. |
| Compose | At USD 3.40 per MMBtu the amount is USD 4,250. Calendar A gives Tuesday 10 March 2026. Changing the cutoff in a copy makes USD 4,500 eligible. | Prove the selected procedure or service preserves both the cutoff and the human decision. |
| Exercise | Replay the supplied facts and responses. Make the reviewer unavailable, then compare a permitted substitute. Test the one-second calculation limit with four workers and three. | Estimates of 850 ms and 1,102 ms distinguish two plans. They do not measure an actual installation, prove staffing or grant permission. |
| Commission | Present the exact revision, target, requested software, procedures, controls and evidence. Refuse stale or unsupported work. Submit only on the owner's authorised action. | A received request proves receipt. A lost response needs target evidence before another consequential action. |
| Verify | Observe the resulting people, procedures and software against the same obligations. Check refusal, failure, recovery, timings and decision rights. | The designated owner still decides acceptance. Release and operation require their own authority. |

The bounded simulation is App Builder's proposed way to exercise a scenario. I found no general rule in these sources that turns a successful simulation into a build grant or mandates one simulation engine. A realisation may also use the world-model profile's optional compilation route for suitable operations.

**Which evidence carries over?** STDO already gives a test. Retain a result for the same claim only when its scope, assertions, observations and relevant dependencies still apply or a demonstrated preservation relation covers the change. The original evidence stays attached to its original subject. In G7, the calculation can supply a test expectation for the same published facts. A scripted reviewer response cannot establish actual staffing, and an estimated runtime cannot establish measured performance. Reassess the parts affected by changes. Leave unknown impact visible.

**Sources** · [World-model flow](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#flow) · [Application design boundary](stdo://releases/v3.3.5/standards/WORLD_MODEL.md#world-model-driven-development) · [Scenario evidence](stdo://releases/v3.3.5/standards/ASSURANCE.md#scenario-bundle) · [Effects](stdo://releases/v3.3.5/standards/ACTIVATION.md#effects) · [Conformance](stdo://releases/v3.3.5/standards/EVALUATION.md#conformance-of-realisations) · [Acceptance](stdo://releases/v3.3.5/standards/EVALUATION.md#acceptance) · [Checks J42–J45](stdo://releases/v3.3.5/standards/CONFORMANCE.md#discriminator-coverage)

**Evidence reuse** · [Change impact and evidence reuse](stdo://releases/v3.3.5/standards/FOUNDATIONS.md#change-impact-and-evidence-reuse) · [Closed result and reuse](stdo://releases/v3.3.5/standards/ACTIVATION.md#closed-result-and-reuse)

## What remains for each owner

- **STDO Method.** T-021 asks the owner to check this reading, including how the three questions apply to each model and composition. The remaining question is whether the profiles prescribe a common contract connecting a publication to an executable operation and its evidence, or whether particular bindings supply that detail.
- **Model, policy and target owners.** Supply the particular operations, admissible mappings, allocation rules, limits, decision rights, supported actions and proof of completion. See [R02](specification/requirements/DECISIONS.md#r02-when-is-a-combined-operation-a-reusable-model), [R03](specification/requirements/DECISIONS.md#r03-how-much-evidence-is-enough-to-commission-work) and [R04](specification/requirements/DECISIONS.md#r04-can-a-lost-reply-cause-a-second-request).
- **Multiverse.** Show the source, operation, mappings, evidence and missing authority in both workspaces. Exercise the [two views of G7](specification/requirements/TRADE.md#inspect-the-same-work-twice) and show exactly what a proposed Build would request. Its UX must distinguish inspecting an operation, trying it with simulated responses and asking the target to act.

The source links are pinned to the release selected for this consumer. Use the verified installation in the [project guide](README.md#working-in-a-checkout) to resolve the member before the section fragment. Recheck these answers on a change of Method, adopted profile or material model contract.
