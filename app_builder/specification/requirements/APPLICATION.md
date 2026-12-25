# Composition and computation

## REQ-FLOW-001 Define an application

- **Status** Active
- **Category** Capability

In App Builder the author can save an application in the Applications category with a single requirement, before choosing any model operations, flow or means of execution. The author can develop new requirements and retain or adapt [recovered requirements](MODELS.md#req-model-001-discover-and-inspect). Trace each to its purpose and origin, including the exact source revision where one exists. Show what changed and why. Preserve the source and its evidence. Reuse alone establishes neither adoption nor verification in the new application.

The author can state the outcome and intended users, select multiple model revisions, choose their algorithms, bind starting inputs and connect outputs to subsequent steps. Trace requirements to the steps intended to fulfil them and back. Keep requirements with no corresponding step visible. Show ordered steps, parallel branches, joins, conditions, terminal outcomes and declared effects. Let the author inspect a step from its source or its consumers, edit the flow and save, duplicate or reopen an incomplete revision. Removing a selection must identify broken connections.

Save a business flow with the machinery undecided. Reopen it and compare two ways of performing a step. Keep the original business functions, required outcomes and decision rights identifiable through both alternatives.

## REQ-FLOW-002 Validate the meaning of connections

- **Status** Active
- **Category** Constraint / Guarantee

Each connection names its source and target contracts, cardinality, units, temporal meaning and any authorised conversion or loss. Identify the first missing, ambiguous, incompatible or unauthorised input and its affected paths. Allow an explicit mapping supported by evidence or a return to the source owner. Reject unbounded cycles and unknown stopping rules. A blocked branch cannot contribute an invented result. Unaffected branches remain inspectable.

## REQ-COMPUTE-001 Overlay computational requirements

- **Status** Active
- **Category** Capability

The author can apply a named, revisioned set of computational requirements to a process and refine it per step. For every constraint, show its scope, origin, unit, workload, bound, assumptions and verification criterion. Distinguish hard limits from preferences. Preserve overrides and identify conflicts. Keep unknowns distinct from zero, unlimited and inapplicable.

Cover workload size and arrival rate, latency and deadlines, throughput, permitted concurrency and ordering, storage and peak working space, retention, availability, recovery, cost and permitted execution locations. Separate elapsed durations from effective dates, time of knowledge, cutoffs, time zones and business calendars. Changing the overlay alone must leave business meaning intact.

For a [stack comparison](../PRODUCT.md#simulate-an-application-on-alternative-stacks), let the application author weight preferences for the flow or a particular step. Record the owner, revision, scope, weight and how each measure is put on a common scale, including which direction is better. Show the original values and units alongside each contribution. Check mandatory rules first. Rank only comparable, eligible alternatives. Explain any tie, failure or missing evidence. A missing measure cannot earn a favourable score.

## REQ-COMPUTE-002 Compare realisations

- **Status** Active
- **Category** Capability

For each domain operation show the candidate computational algorithm, its laws and resource model, and the target environment that can execute it. Let the author select [permitted patterns and algorithms](COMPUTATIONAL_PATTERNS.md) at an exact revision of the [computational calculus](../PRODUCT.md#the-computational-calculus). Show each selected operation separately from the business functions or patterns it takes as arguments.

The author can bind a business function to a [machinery blueprint](../PRODUCT.md#layers-of-realisation) and refine any part through further blueprints. Allow branches of different depths. Trace each choice to its owner and revision, inherited obligations, local limits and remaining latitude. Show how the parts together meet the original obligation and where proof runs out.

**Check.** Compare an existing cloud service with a library running in native code for the same function. Check meaning, failure behaviour, effects, location and resource limits for each stack. If both return the expected value but the service processes data outside a permitted location, identify the violated rule and reject that binding. Keep the alternative subject to its own checks.

Check the composition against every applicable layer and show which choices remain open. An author can explore an alternative in a draft. Refer any proposed exception to the owner of the shared rule. Show the reason and block [Build](DELIVERY.md#req-build-001-review-the-exact-build) for the affected revision if a choice falls outside the manifest, conflicts with a rule or lacks evidence required at submission.

Let the author compare alternatives on the same process and workload. Show dependencies, scheduling assumptions, time along each path, peak concurrent space, cost, bottlenecks and the margin against each bound. Do not assume parallel steps are independent or that parallelism is free.

Instantiate a hypothetical blueprint or a model of a specific existing stack at the application layer. Pin each configuration and its evidence. [Run the same bounded scenario](DELIVERY.md#req-run-001-exercise-a-process) on each. Trace a difference from the event through the affected step, requirement and binding to the contributing world model revision. Changing weights alone can reorder the comparison while preserving the recorded events. If the author selects a different binding or execution policy, recompute the affected work in a branch.

Distinguish estimates, measurements and unverified assumptions. Surface an infeasible or undetermined binding with the specific constraint and responsible step. An author may explore it. A mandatory constraint without the evidence required at submission blocks Build. A runtime target requiring measurement in the built system must travel as an explicit outstanding acceptance check.

## REQ-COMPUTE-003 Combine human and machine work

- **Status** Active
- **Category** Capability

The author can realise different parts of one process with different computational world models. For each part, show the business obligation, the chosen procedure or algorithm and its execution environment separately. A human procedure identifies the role, competence, decision authority, availability, records and escalation path. A machine step identifies the service, resources and effects it requires.

The author can keep the flow fixed while comparing human, programmatic and mixed ways of enacting its steps. Show proposed assignments separately from the work observed. Compare later evidence of actual performance with the requirements of the exact application revision. The author can use the findings to develop a successor while preserving the earlier comparison.

At each handover show the case and revision, information exchanged, responsible participants, completion evidence and behaviour on delay, refusal or loss of contact. Comparing an alternative must reveal any change in authority, workload or outcome. The [approval example](TRADE.md#handover-and-recovery) retains a human decision even when software can calculate the entire amount.

## Concern overlays

### REQ-OVERLAY-001 Apply an owned rule

- **Status** Active
- **Category** Governance

The author can apply several overlays to the same revision. Each rule identifies its owner, source revision, scope, effective conditions, obligation or preference and evidence needed to judge it. Show why it applies, does not apply or remains undecided. Distinguish a supplied policy from an experimental assumption. Include security, regulatory and organisational governance, operational recovery, resilience, observability and cost where applicable.

Follow each applicable rule through its explicit mappings to the affected parts at every layer. In the [delivery exercise](USE_CASES.md#when-was-the-oil-delivered), trace a physical event to the deal’s cutoff. Changing which event counts must leave the physical record, the reviewer’s authority and unrelated constraints intact.

A conflict between mandatory rules, unknown material applicability or a missing required authority blocks the affected build request. Identify the conflicting sources, affected work and decision owner. A change of plan cannot silently waive a rule.

Identify any authorised rule for resolving competing instructions, its effective scope and why it applies. Display order, seniority in a view and the last edit supply no precedence. A risk measure, the limit imposed on it and permission to respond are separate inputs to [reassessment](COMPOSITION.md#req-risk-001-assess-and-reassess-exposure).

### REQ-OVERLAY-002 Account for consequences

- **Status** Active
- **Category** Constraint / Guarantee

Trace a rule to each added operation, control, resource, handover and evidence obligation. Apply relevant rules to the additions too. Count the work they introduce in the affected workload and show shared work once with all its reasons. A change to a rule identifies affected procedures, runs and reviews without changing the prior revision.

The author can follow an approval requirement into a queue, access check and recovery procedure and trace each back to its source. Distinguish a resolved dependency from a cycle, an unexamined consequence or a limit reached. Material gaps stay visible and block readiness until resolved.

For example, two rules may require the same evidence record. Show both reasons and the cost of one record only if both rules accept its scope, owner and retention. Two independent attestations remain two actions even if their content matches. If the same obligation returns unchanged, identify the existing work. If it generates ever more work, stop at the declared bound and report what remains unchecked.
