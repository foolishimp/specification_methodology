# REVIEW — Can the ambiguity register guide the first App Builder build?

- **Author** Codex, specification author
- **Date** 2026-12-20T15:28:59+11:00
- **Addresses** [First demonstration](../../../specification/GOALS.md) and the original 15 entries reviewed at the checkpoint identified below
- **Status** Open for owner disposition
- **Current record** [Risk and ambiguity register](../../../specification/requirements/DECISIONS.md)
- **Updated** 2026-12-20T15:38:10+11:00 for navigation after consolidation. The findings describe the original checkpoint.

## Summary

The register identifies useful failure cases. It does not yet define a single completion decision for the first build. An owner could reasonably expect a demonstration of one process while the construction workflow still asks for evidence across the entire active requirement set. I recommend treating the demonstration as an intermediate milestone and preserving the full Product obligations.

I examined the 15 entries without changing them. Three conclusions concern the meaning of the Product. They settle no operational risks. Five additional risks arise when different entries interact or when the demonstration reaches the real Builder boundary.

## Analysis

### What changes the first build

**R16 · The demonstration and the full build have different coverage.** [Goals](../../../specification/GOALS.md#scope-limit) describes one private process. The [requirement guide](../../../specification/requirements/README.md) permits later demonstration of a required behaviour. All 29 requirements are active. The [workflow](../../../.stdo-builder/graph.json) traces requirements into design, tests and code with a deferral rule. The [UX input](../../../contracts/ux/REVIEW.md#required-design-evidence) calls for executable replay of each of its 15 rows. A successful G7 run cannot establish nested reuse by a second consumer. Conversely a requirement name in each output cannot establish a working replay. Record exactly which evidence the milestone supplies. Only an owner decision to change the governed scope could remove an obligation.

**R01 and R03 · Submission, completion and acceptance need different evidence.** [Build review](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) already requires supported routes. The implementation choice of one producer or several can remain open if the target accounts for every output under one reviewed request. The missing case is a partial success after submission. Let software complete and a required procedure fail. The owner must still see an incomplete set and the evidence for each part. Preserve the failed result and require proof of recovery without duplicating the completed work. Separate the later runtime measurement from the decision to submit.

**R04 and R17 · Request identity and authority can fail independently.** A unique request may still carry stale authority. Start two sessions, revoke permission after local validation and delay the reply. Recovering the same ticket twice proves correlation only. The target also needs evidence of which revision and authority it accepted at the point of effect. Test revocation before acceptance separately from revocation after an already valid effect. Preserve the actual outcome in both cases. The [current handoff contract](../../../specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) leaves the target's capability unproved.

### Findings on each recorded ambiguity

The states here are the original states. Recommendations do not change them. The IDs refer to entries in the [same build register](../../../specification/requirements/DECISIONS.md).

| Entry and recorded state | Assessment and discriminating check |
|---|---|
| R01 · Deliverables · Escalated | Decide the minimum complete set before promising mixed delivery. The number of producers is secondary. Test a late partial failure as well as an absent route. |
| R02 · Publication · Escalated | A local experiment can proceed. Clarify whether a local composition of published steps can be submitted as an application without publishing that composition for reuse. Test the same definition as a local flow and as an externally selected operation under [model authority](../../../specification/requirements/MODELS.md#req-model-003-respect-model-authority). |
| R03 · Evidence timing · Escalated | The original plan can meet its normal target. The copy requiring both conditions fails despite the successful normal trace. Preserve that distinction through review, submission and later measurement. |
| R04 · Lost reply · Blocked | Keep the unsupported route unavailable. A pre-existing request with identical wording makes description matching unsafe. Verify correlation under overlap and restart. |
| R05 · Independent approval · Blocked | Identity must be valid at the decision instant. A supplied identity can demonstrate refusal on paper without establishing a real person's authority. |
| R06 · Conflicting controls · Blocked | Withhold the conflicting action. Check that telling the operator why it failed does not disclose the very record the policy protects. |
| R07 · Restricted history · Escalated | Split proof of a past decision from permission to reproduce its inputs today. An archive with a valid reference but missing data may support the former and fail the latter. |
| R08 · Categories · Carried | A common taxonomy can wait. Contract compatibility cannot. Replace a confirmed amount with a same-shaped estimate and require refusal even in the first application. |
| R09 · Allocation · Carried | Priority can wait if the shortage remains visible. Reverse row order. With one known lot both orders leave 100 tonnes uncovered. If identity is unclear, zero and 100 tonnes are both possible. |
| R10 · Time · Carried | A universal calendar policy can wait. The G7 cutoff and clock meanings must be explicit now. In the [reviewer exercise](../../../specification/requirements/TRADE.md#handover-and-recovery), 16:20 to 16:40 is 20 minutes of absence. The return is 10 minutes after the deadline. Neither interval is the time required to finish the review. |
| R11 · Trading strategy · Escalated | The instrument-specific decision can wait for that use case. Keep separate evidence for the [two possible strategies](../../../specification/requirements/USE_CASES.md#which-contract-is-being-fulfilled). A simulated receipt must only clear its own obligation. |
| R12 · Simulation · Carried | Calibration can wait for a service claim. The first run must already distinguish a timeout from a cycle, and estimated calculation time from total elapsed time. |
| R13 · Peer hierarchy · Resolved | The principle holds. Moving a node between views must preserve work. Changing the membership of a calculation changes its meaning and needs a revision. Compare ordered actions as well as totals. |
| R14 · Mixed work · Resolved | The principle holds. Automating preparation must leave both independent review and the owner's Build action intact. Test that the service cannot perform either action by finishing its calculation. |
| R15 · Compounding concerns · Resolved | The principle holds. The [delivery and cash exercise](../../../specification/requirements/USE_CASES.md#delivery-and-liquidity-move-separately) shows why one completed response cannot clear the whole risk assessment. A confirmed lot leaves USD 8,000 unfunded. |

### Additional risks exposed by composition

R16 and R17 concern scope and authority at submission. Three more risks arise even if every individual operation behaves as intended.

- **R18 · Expanding controls.** The [overlay requirements](../../../specification/requirements/APPLICATION.md#req-overlay-002-account-for-consequences) address recurrence, but the register leaves the consequence of abandoned branches implicit. One recovery rule can create another recovery obligation. Demonstrate a bounded stop with outstanding work still visible beside the original result.
- **R19 · Effect isolation.** A [toy run](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) and a genuine build can share a user journey. A trace saying “simulated” cannot prove that no request escaped. Observe a controlled destination during replay, cancellation and restart.
- **R20 · Residual risk acceptance.** [Risk reassessment](../../../specification/requirements/COMPOSITION.md#req-risk-001-assess-and-reassess-exposure) covers a response and its remaining exposure. If an application permits acceptance of that exposure, who can accept what, for how long and with what evidence? Without that policy, record the acknowledgement and leave the exception unresolved. The same distinction applies to this project's risk register.

### Evidence and limits

I reviewed the proposed decision register at isolated checkpoint `011e45013eb8a3513a4e48205367f6ca50bc1201` against the selected [Product](../../../specification/PRODUCT.md), its goals, intent, classified requirements, examples, UX input and graph. The [definition](../../../stdo_app_builder.json) selects installed STDO Method `stdo://releases/v3.3.2/` with manifest `bf6c91bb603918f138e7cea170a1d8d94999f81ea65d8c8d38f25ff930e8d226`. Current source matched the checkpoint. Author checks reproduced the counts, timing, stock and funding examples. Local evidence is in the adjacent `specification_methodology-3.3-candidates/app-builder-bootstrap/ambiguity-review.r48xJ1WY` directory. Purpose Context did not supply assessed coverage. The installed owning sections were used directly.

I wrote the reviewed material. Under STDO's separation of authorship and verification, this is author feedback for the Product owner. Independent evaluation, live target behaviour, implementation and acceptance remain unassessed. No Product-specific severity scale was assumed. Revisit affected conclusions when scope, authority, the target contract, the Method or the supporting examples change.

## Recommended Action

Keep the single-process milestone. Make the evidence it supplies explicit against the active set. Require a complete delivery list and a test of partial failure, lost replies and a change of authority before relying on a real handoff. Leave cross-application publication and real trading rules with their respective owners. Use the [build register](../../../specification/requirements/DECISIONS.md) to track treatment evidence and any explicit acceptance.
