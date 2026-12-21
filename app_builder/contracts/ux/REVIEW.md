# Inputs to the UX design and its evaluation

Use the [requirements](../../specification/requirements/README.md) as the source of obligations. These review cases cover the World Builder and App Builder workspaces in Multiverse. The cases supply no live action, grants or acceptance. STDO Builder is the separate application that carries out authorised delivery work. Design must identify an actual typed carrier, action and response contract for each row. A missing route leaves the change unavailable.

In World Builder, test the [model revision path](../../specification/requirements/MODELS.md#req-model-002-propose-and-compare-revisions) with a directly defined category and an inferred one. Trace a proposed pattern to examples including an exception. Create and inspect a particular model without assembling an application. Check that changing its classification preserves its identity and existing pins.

Apply the [measure invariant](../../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) across both surfaces. Repeat publication inspection, application revision and scenario replay with [each model definition](../../specification/requirements/USE_CASES.md#one-framework-three-measures). Trace the displayed names, units, evidence, operations and effects to the selected revision. Confirm that omitting pricing leaves the other models usable. An incompatible measure must explain the blocked result without changing an existing pin.

| Surface | Subject the user reads | Requested action path | Expected evidence |
|---|---|---|---|
| World Builder | Publication and evidence | Choose a purpose → inspect the claims and supporting evidence → trace entities and relationships → compare → propose revision → configured model workflow | Show the source owner, limits, loss and affected consumers. Distinguish submission from publication. Show why a current quote alone cannot answer a historical question |
| World Builder | Consumer pins | Inspect impact → keep pin or migrate an application copy | Old run retained. Changed paths identified. No silent migration |
| World Builder | Composed operation | Inspect the purpose of the whole → check evidence across peers → identify shared entities → expand nested inputs → compare → seek publication | Show the extra relationship needed by the whole, exact versions, declared losses, authority and effects. Draft, submission and confirmed publication remain distinct. Withdrawal reaches nested consumers |
| App Builder | Application revision | Select publication → bind operation inputs → validate → save revision | Explicit mapping or a named unresolved input |
| App Builder | Hierarchies | Switch from outcome to responsibility → follow the shared input → return → propose a changed rule | Same revision, results and work for navigation. Focus returns to the path used. A semantic edit identifies the affected revision and reviews |
| App Builder | Competing claims | Inspect local results → evaluate shared resources → inspect policy → compare a permitted allocation | One inventory or time slot counted once. Claims and shortage visible. No implicit winner, even after sorting |
| App Builder | Risk and response | Assess → change availability → propose a response → confirm or withhold evidence → reassess | Distinct initial and remaining exposures. Proposed actions confer no authority. Unknown evidence is visible |
| App Builder | Computation and target | Set bounds → compare realisations → select plan | Separate costs, units, assumptions, binding and obligations outstanding |
| App Builder | People, machines and handovers | Select a procedure and service → assign roles → inspect the handover | Same case and revision, distinct responsibilities, visible waits, refusal and escalation |
| App Builder | Applicable rules | Apply an approval rule → inspect added work → trace recovery access to its source | Rule owners, new obligations, shared costs and unresolved conflicts remain visible |
| App Builder | Operating system model | Compare normal and degraded runs → inspect a circular wait → revise the handover | Trace identifies what holds the resource, what waits, and which change restores progress |
| App Builder | Interrupted approval in a toy run | Lose the response → inspect simulated evidence → recover or escalate | One decision or an explicit unknown. No payment, publication or STDO Builder request |
| App Builder | Scenario and run | Set inputs → step or run → pause, reset or compare | Ordered values and commands. Simulated effects confined to the run |
| App Builder | Reviewed build request | Review → cancel or submit once to STDO Builder → observe | Exact revision and target, authority, request identity and owner readback |
| Both | Existing STDO Builder work | Observe → respond to a named decision or recover | Correlated result, distinct refusal and unknown outcomes, no duplicate effect |

Use [purpose, evidence and entities](../../specification/requirements/TRADE.md#from-purpose-to-evidence-to-entities), [the two views of G7](../../specification/requirements/TRADE.md#inspect-the-same-work-twice) and the reviewer availability exercise for the first demonstration. The [industry cases](../../specification/requirements/USE_CASES.md) challenge the broader design. Record which interactions are exercised in each delivery and which are outstanding. A paper exercise cannot establish executable coverage.

## Required design evidence

The [working design](../../build_tenants/main/design/DESIGN.md) and [coverage map](../../build_tenants/main/design/COVERAGE.md) identify the current candidate and its limits. For a bounded UI experiment, the [PoC sprint guide](../POC.md) describes when proof can wait until close. A trial leaves these obligations in force.

Name the adopted UX scope, stack choice and rationale, irreducible carriers and ownership. Supply the structural class diagram, interaction sequences and lifecycle state diagrams with consistent identities. Name the State, Msg, Update, Cmd, Sub and View shapes for both surfaces. Specify shared types and runtime validation. Only the reducer chooses commands. Only the effect membrane interprets a command and returns its typed outcome. Identify any exemptions explicitly.

For each row provide executable replay from the declared initial state with injected time, identity, randomness and responses. Assert final state and ordered commands. Exercise completed, not_effected and completion_unknown where material, including restart and observation before any dependent command. Demonstrate keyboard navigation, focus return and WCAG AA contrast. Test the [trade walkthrough](../../specification/requirements/TRADE.md) and refusals against the actual contracts. A written example cannot discharge an executable proof.
