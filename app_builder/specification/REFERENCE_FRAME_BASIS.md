# How work on this product is done and accepted

Work on this product is done by STDO Builder, under the governing graph at
`.stdo-builder/graph.json` and its registry at `.stdo-builder/registry.json`. The graph fixes
where the agent can be in the work and where it can go next. A vector is closed
when the checks of the assets it writes pass against the workspace as it is
now. Where the graph calls
for a decision, the user makes it with the product's command for an answer.

A session started with an activation packet takes its frame and its basis from
that packet, and reads of the method only the sections the packet names.

The framework's own record is its event log, at `.stdo-builder/local/events.log`, outside the
history. It records the framework's events and is never proof of the work.

## Multiverse scope
<a id="app-builder-scope"></a>

The [Product owner](PRODUCT.md#reference-frame-authority) selects the governing Method through the [Product Definition](../stdo_app_builder.json). Direct work on the proposed specification uses the installed bootstrap and the owner's grant. A managed run follows its activation packet. An independent evaluator judges a closed subject and records findings without repairing it. No role may answer an owner's decision on its own authority.

## Project configuration

For authoring, implementation and review, apply the [STDO 4.0 working contract](requirements/STDO_4.md) and [check its source pins](requirements/STDO_4.md#check-the-baseline) before relying on it. Record the applicable inputs, results and gaps with the work. The installed Method and existing grants still govern execution.

The main tenant holds the [working design](../build_tenants/main/design/DESIGN.md), [code](../build_tenants/main/code/README.md) and [tests](../build_tenants/main/tests/README.md). These are candidates for the declared checks. The [coverage map](../build_tenants/main/design/COVERAGE.md) identifies open obligations. The existing evaluation and decision steps still govern their use.

For authorised, bounded research, follow the [PoC sprint guide](../contracts/POC.md). The [Product Definition](../stdo_app_builder.json) locates the sprint records. SPEC_METHOD, Sprint execution boundary and TICKETS, Sprint rules govern the batch. Apply UX, UX sprint compliance escrow to UI work. A disposable variant cannot change the adopted design or supply a delivery decision.

The [work graph](../.stdo-builder/graph.json) and [registry](../.stdo-builder/registry.json) govern construction of Multiverse through the separate STDO Builder application. STDO Builder handles project induction, routes decisions to their owners and runs design, test, trace and final build checks. In World Builder, model induction means inferring a candidate category or model from evidence and examples. Each role receives the relevant Method sections in its frame. The project does not assume assessed context coverage.

- Use the Method's SPEC_METHOD for the constitutional chain, requirement classification, lifecycle and stable references.
- Use WORLD_MODEL for publication boundaries and composition. Each model retains its owner. Application interaction policy belongs to this Product.
- Apply DESIGN_MODULE and UX to World Builder and App Builder. The [interaction cases](../contracts/ux/REVIEW.md) are a declared input to design, tests and code. Changes to them require reassessment. Name the actual carrier and action in the packet before implementing an effect. No exemptions are proposed.
- Bind the UX profile in the design modules with all adoption evidence, including the chosen stack and rationale, ownership diagrams, type sharing, effect handling, replay and accessibility. Obtain the design evaluation before relying on these choices.

When a required authority, heading, input, action or result is unavailable, return the gap at its owning step. An example or a structurally valid graph cannot substitute for a decision. A separate working checkout keeps Builder branch operations away from other Products in the shared repository.
