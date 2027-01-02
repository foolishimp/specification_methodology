# Peer models and whole-system decisions

These requirements expand [how peer models compose](../PRODUCT.md#how-peer-models-compose). The author must be able to explain why a result changed, why it stayed the same or why it cannot yet be determined. The [build register](DECISIONS.md) records each open choice with its consequence, proposed treatment and owner.

## REQ-COMPOSE-001 Select peers by behaviour

- **Status** Active
- **Category** Capability

Find an operation by the outcome it supplies, the model that owns it or a category under which it is listed. Show the selected publication and algorithm, its meaning, required evidence, preconditions, effects and missing inputs. A person can inspect a procedure and a machine calculation on the same terms while seeing who or what can perform each.

Changing a category label or adding another classification preserves all existing selections. Equal labels, matching data types or membership in one category establish neither substitutability nor authority. Replacing an operation calls for the same checks as connecting it afresh.

## REQ-COMPOSE-002 Apply a hierarchy

- **Status** Active
- **Category** Capability

Name a hierarchy, its purpose and the relationships it represents. Show the same revision by outcome and by responsibility. Expand a group, follow a shared operation from either parent to its source and return to the original path. Give a list equivalent for every path.

Grouping, ordering or collapsing a view must leave execution order, values, costs, authority, commands and review evidence unchanged. A saved view identifies the revision it describes. If a proposed edit changes membership in a calculation, a decision rule, a dependency or an effect, show that change explicitly and require a new application revision before relying on it. A visual move cannot do this silently.

## REQ-COMPOSE-003 Define and reuse a combined operation

- **Status** Active
- **Category** Capability

An author can give a composition a name, boundary, owner and result. Identify which inputs come from outside, which outputs are exposed, and the exact component revisions, mappings and rules used inside. Show the conditions for success, partial results, failures, stopping, required resources, permitted effects and evidence. A calculation across members must name its own algorithm and explain what is combined, excluded or lost.

Apply the [same three questions](../PRODUCT.md#teleology-epistemology-and-ontology) to the combined operation. Show the decision the whole serves, what the component evidence can establish together and which additional identities or relationships the whole needs. Demonstrate the effect of removing evidence of shared identity in the [competing claims case](USE_CASES.md#two-promises-one-lot). Preserve supported local results while withholding an unsupported total.

Let the modeller exercise the draft and compare its exposed result with the expanded steps on the same inputs. Report the first unexplained difference, including a changed failure, an omitted effect or an extra request. Retain an incomplete draft. Only an owning workflow can confirm a reusable publication under [model authority](MODELS.md#req-model-003-respect-model-authority). Another composition can then select the published operation as a peer and trace through it.

## REQ-COMPOSE-004 Preserve identity, quantity and effects

- **Status** Active
- **Category** Constraint / Guarantee

Distinguish the definition of an operation, one performance of it for a case, and a reference to that performance. Two paths to the same result create no extra work. Two legitimate invocations of the same algorithm can incur separate costs and effects. Equal arguments alone cannot decide which case applies. An unresolved identity prevents the affected total or action from being treated as established.

For each shared resource, identify the source, unit, usable amount, eligibility, time interval, existing commitments and whether use is exclusive, divisible or repeatable. Check concurrent claims together. Count one exclusive allocation once across all paths. A whole-system shortage may be established even when allocation to individuals is undecided. Require an authorised allocation rule before selecting a winner. Surface competing claims and any uncertainty.

A composition may expose only those effects permitted by its own contract, the affected components and the acting party's grant. A parent cannot acquire rights by nesting a step, hiding it, relabelling it or treating a simulated effect as real.

## REQ-COMPOSE-005 Bound repetition and preserve evidence

- **Status** Active
- **Category** Constraint / Guarantee

Distinguish another reference to an existing result from an instruction to repeat an operation. Detect a return to the same unresolved dependency through any number of compositions. A proposed loop identifies the state that changes, the stopping test, how effects are accounted for and the limit on work. Reject an unbounded execution. Reaching a limit without the required result leaves the affected claim open. A waiting participant alone does not establish a cycle.

Bind inputs to the case, the time they describe and when they became known. A higher level must declare the rule for combining observations made at different times. Preserve missing, stale, withheld and incompatible evidence as distinct from zero. A later correction may produce a comparison run. It cannot change the evidence available at the original decision.

## REQ-COMPOSE-006 Govern nested changes

- **Status** Active
- **Category** Governance

Show the chain of dependencies through every affected published composition, application, experiment and review. An unchanged outer name or input shape cannot conceal a changed component contract. Confirm the source owner's right to publish and the consumer's right to use the selected revisions for this purpose. Permit inspection only within the viewer's access. Withhold an unsupported conclusion without disclosing restricted details.

Offer migration in a copy. Show which dependencies would change and why a new review is needed. Preserve earlier selections and evidence within their access and retention rules. When an affected dependency is withdrawn, disallow new use through an older parent. If validity or impact cannot be established, identify the missing confirmation and withhold the affected action.

## REQ-RISK-001 Assess and reassess exposure

- **Status** Active
- **Category** Capability

Select a risk model as a peer. Identify the outcome at risk, exposure, cause, time horizon, affected party, evidence and assessment algorithm. Show each measure with its unit, assumptions, uncertainty, policy owner, limit and action on breach. Distinguish an estimate, a stress scenario and an observed obligation. Keep different measures visible unless an explicit conversion or aggregation is justified.

Assess the proposed commitment and reassess when a declared event changes exposure, available resources or controls. Compare the initial exposure, proposed response, evidence of its completion and residual exposure. Include other commitments affected by that response. Show who can investigate, decide, act and confirm the result. An alert cannot itself grant permission. An unconfirmed mitigation cannot reduce the reported exposure as though completed.

## REQ-COMPOSE-007 Demonstrate the distinctions

- **Status** Active
- **Category** Verification

For the [first demonstration](TRADE.md#inspect-the-same-work-twice), replay two hierarchies over one revision and then a changed revision. Compare ordered work, evidence, resource use and effects as well as final values. Test a repeated reference, a deliberate second invocation, a stale input and an unresolved dependency. Include a case in which a changed policy affects readiness while leaving the business result intact.

Before claiming reusable publication, demonstrate selection by a second consumer, transitive change impact and refusal after withdrawal. Before claiming whole-system risk assessment, demonstrate the [shared resource and separate exposures](USE_CASES.md#two-promises-one-lot) with conflicting and missing evidence. Record what each exercise establishes and which cases remain untested.
