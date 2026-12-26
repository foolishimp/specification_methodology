# World Builder
<a id="world-model-manager"></a>

## REQ-MODEL-001 Discover and inspect

- **Status** Active
- **Category** Capability

For every selected or proposed model, follow [teleology, epistemology and ontology](../PRODUCT.md#teleology-epistemology-and-ontology). Show its intended purpose and proposed use side by side. From a decision, reach the material claims, the evidence and authority for each, then the identities, relationships and state changes those claims describe. Follow the path back from any entity to the decisions that depend on it. A material gap must identify the unsupported conclusion and the missing evidence. Retain a partial model for inspection without asserting fitness for the proposed use.

The modeller can locate a model by category, context, subject or operation, inspect its owner and available revisions, and open the evidence for any published object or algorithm. Show its stable source identity, validity interval, knowledge time, input and output meanings, units, preconditions, laws, declared effects, examples and unresolved facts. Mark absence explicitly. Distinguish observed evidence, supplied assumptions and derived values.

The modeller can recover requirements from existing applications, documents and human processes, including obligations that remain unrealised. Distinguish an explicit requirement from one inferred from behaviour. Preserve the source, scope, conflicting observations and gaps. An inference alone confers no authority.

For each requirement in each revision, show its [lineage, authority, realisation and verification](../PRODUCT.md#how-requirements-evolve) separately. Identify the owner and any proposal, adoption or supersession decision. Trace the fulfilled and unmet parts to evidence for the case or scope examined. Distinguish unrealised, partly realised and fully realised work from an unknown result. Identify the checks performed, their results and outstanding questions. Preserve earlier findings when adding observations or revising the model.

For a [combined operation](COMPOSITION.md#req-compose-003-define-and-reuse-a-combined-operation), show the exposed contract and each contributing operation that the viewer may inspect. Explain any restrictions on evidence without revealing the restricted facts. Return to the exact consumer and the path from which the viewer arrived.

## REQ-MODEL-002 Propose and compare revisions

- **Status** Active
- **Category** Capability

In World Builder a modeller can define a category or model directly, or use [induction](../PRODUCT.md#what-the-author-is-working-with). For induction, trace the proposed common structure to the observations and examples that support it. Preserve exceptions, conflicting evidence, assumptions and open questions. An inferred pattern remains a proposal until the responsible owner confirms it.

Defining a category states what its members have in common. Creating a model instance identifies the particular subject, purpose, evidence and revision. The modeller can maintain either without creating an application. Changing a category leaves existing model identities, algorithms and consumer selections intact.

A modeller can draft a model or derive a revision from an identified publication, change a contract, attach evidence, exercise an example and compare the proposed result with its predecessor. Show additions, removals, changed meanings and downstream consumers. The modeller can discard the draft or submit it to the configured model workflow. Show the submission and its checks separately from publication. If a workflow is unavailable, explain what is missing and retain the draft.

## REQ-MODEL-003 Respect model authority

- **Status** Active
- **Category** Governance

Only a confirmed publication from the owning workflow can be selected as published. A draft is usable in a labelled experiment. A shared name, identifier or shape never authorises a join. Keep each source's authority, evidence, validity and uncertainty visible through every mapping. Refuse use outside the declared scope. A user lacking write authority can still inspect what they can read.

## REQ-MODEL-004 Keep consumer choices explicit

- **Status** Active
- **Category** Constraint / Guarantee

A new publication leaves existing selections pinned. Show which applications and runs depend on each change and why. The author can keep an available pin, compare alternatives or migrate a copy. Migration invalidates affected results and their build review. Preserve demonstrably unaffected results. If impact cannot be established, label it unknown and require rechecking before use. Withdrawal blocks new use without rewriting prior evidence.

The [interface boundary](../PRODUCT.md#boundary) applies in both directions. A provider exposes its own typed relationships, part identities, operation boundaries, supported clocks and evidence. The consumer distinguishes description from an input binding and records how its choices connect those revisions. Allow an opaque part or an unknown mapping. Never invent a link from a display label.

**Check.** Inspect a provider with the consuming application absent. Add a second perspective using its existing interface. Verify unchanged provider dependencies, inputs, revision, results, costs and effects. Follow one shared performance through two parents and count it once. Remove a mapping and report the affected gap. Change a consumer weight without editing the provider or replaying work.

## REQ-MODEL-005 Keep domain measures in peer models

- **Status** Active
- **Category** Constraint / Guarantee

**Invariant.** Changing the domain requires only different model definitions. World Builder, App Builder and the runtime must use the same authoring, simulation, comparison and pinned replay behaviour. They must work with a model that has no price, currency, settlement calendar, risk assessment, approval or resource allocation. They must contain no domain-specific types, rules or formatting, including optional features and defaults.

For each measure, show its name, meaning, owning model and revision, unit or scale, evidence, algorithm and inputs, constraints, permitted effects and comparison rules. Follow references to other peer revisions explicitly. The application pins those revisions and mappings. A category, label or matching representation supplies no rule or conversion.

When a required measure, binding or comparison is missing or incompatible, identify the affected result, source and reason. Withhold the dependent calculation, comparison and effects. Keep independent results and prior evidence available. Require an explicit, authorised mapping for any conversion.

**Check.** Substitute the [three model definitions](USE_CASES.md#one-framework-three-measures) without changing either surface or the runtime. Verify each result, compare a changed revision and rerun the original pin. Remove a required input and try an incompatible replacement with the same name and category. Both must stop the affected operation without a fallback value.
