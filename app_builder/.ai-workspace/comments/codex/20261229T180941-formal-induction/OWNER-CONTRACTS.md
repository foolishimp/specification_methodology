# Multiverse · From a finding to its source and back

**30 December 2026 · Jim approved the direction for formalisation.** [Architecture review](../../../work/T-051-architecture-red-team/README.md) · [Active T-039](../../../tickets/active/T-039-multiverse-defines-multiverse.md) · [Backlog](../../../../BACKLOG.md)

A transaction ends with the owner able to commit and account for it. Define **Observe, Request and Reconcile** for each participating owner. Exercise those contracts through [S1–S6](../../../work/T-051/SERVICES.md). The exact interfaces, [Phase 0 Product wording](../../../../specification/proposals/formal-induction/PRODUCT-addition.md) and any live integration remain separate decisions.

## First deliverable · Observe

A modeller investigating why Multiverse lost their place can open the exact source of a finding, inspect the original evidence in two independent views, and return by the route each view took. The same answer must be available to a text client. A missing or forbidden source must leave a safe explanation and a usable return path.

[T-051](../../../tickets/backlog/T-051-investigation-continuity.md) owns the journey. [T-042](../../../tickets/backlog/T-042-project-exchange.md) owns the check that identity and meaning survive exchange. Use the current [model requirements](../../../../specification/requirements/MODELS.md), [access and history rules](../../../../specification/requirements/DELIVERY.md) and [trace to the seed](../../../../build_tenants/main/design/induction/requirements.md).

| Participant | Proposed obligation | First check |
|---|---|---|
| Model publisher and evidence owner | Resolve the exact finding through an explicit, versioned relationship to the owner of the observation. | `mv.record / mv.return.2 / corrected` identifies a finding. The [shared view](../../../work/T-051/results/shared.json) alone must leave the source unresolved. |
| Run owner | For the named occurrence, disclose only permitted evidence, provenance, position, times and limits. | With a verified relationship, inspect `G7.trade@2`, trial `run-51/hard@1`, branch `main`, position `1352`, event `P.in`. No producer is disclosed for that receipt. Reject the earlier jump via `start` to `R@3`. Retain `start` as a separate positive control. |
| Multiverse composition | Explain why this evidence answers this finding. A simulation and an observed event each keep their own identity. | Substitute a publisher or trial, remove the relationship, or add a correction. Withhold only the conclusions that lose support. |
| Private observer | Preserve each occurrence, incoming link, camera, focus and Back history separately. Resolve current rights on return. | Match the framing of the two [recorded visits](../../../work/T-051-architecture-red-team/EVIDENCE.md). Back must reach `wrong` in one and `binding` in the other. A recipient uses their own history. |

**First formal question.** Can two admissible histories produce the same visible record but require different answers? STDO's [L2 sufficiency result](../../../../../specification_methodology/v3/.ai-workspace/work/T-053/sufficiency/RETURN.md) gives this test for a fixed question and domain. The two visits already disprove recovery of private Back from the shared view. Keep the extra information private. Apply the same test to identifying the source observation. L2 is a private development result under review.

**Evidence to return.** Map each obligation to its owning world model, pinned Lean declaration and assumptions, or record the missing definition. Check the declared distinctions in Lean and the actual exchange, authorisation, restart and keyboard behaviour in the host. The pass condition is one supported source or an explicit gap, correct private returns, zero extra runs, zero source mutations and zero leaked fields. Use a local reversible fixture first. T-042 requires a checked upstream exchange before claiming interoperability.

## Then challenge one proposed successor

1. **Request.** Bind a proposed correction to one exact application revision and one chosen computation. Check a simulation against [T-043](../../../tickets/backlog/T-043-second-calculus-consumer.md). A fork, a second observer and an old grant cannot initiate work.
2. **Reconcile.** With a controlled receiver, compare a crash before sending with acceptance followed by a lost reply. Fork, revoke and restart. Only the receiver's evidence can distinguish the outcomes. Recover by permitted inspection or retain an unresolved duty and recourse under [T-050](../../../tickets/backlog/T-050-cross-owner-recourse.md). Never redispatch during replay.
3. **Challenge the generalisation.** Repeat with a meter reading and shipment that existed before any application run. Reject an invented run identity. Keep the predecessor available to challenge a successor that treats a request as acceptance. [T-049](../../../tickets/backlog/T-049-successor-intake.md) retains the separate governed intake decision.

Return the comparison for independent challenge before relying on the proposed contracts. This planning decision leaves all ticket lanes and reviewed inputs intact.
