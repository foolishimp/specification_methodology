# Risk and ambiguity register
<a id="assumptions-that-could-break-the-product"></a>

**Multiverse · First development build**

[Product](../PRODUCT.md) · [Build scope](../GOALS.md) · [Requirements](README.md) · [First demonstration](TRADE.md) · [Coverage](../../build_tenants/main/design/COVERAGE.md)

This is the single register for the current Multiverse build. Each entry keeps the question, consequence, decision, treatment and evidence together under one ID. Update that entry as understanding changes. A newly discovered consequence of the same issue belongs with it.

**20 treatments awaiting verification** · 11 proposed solutions · 9 proposed mitigations · 0 accepted · 0 verified closed

Start with [R16](#r16-what-counts-as-completion-of-the-first-build) for the build scope, [R01](#r01-what-does-a-successful-build-deliver) for what the owner receives and [R03](#r03-how-much-evidence-is-enough-to-commission-work) for the evidence needed at each stage. Check [R04](#r04-can-a-lost-reply-cause-a-second-request) and [R17](#r17-which-authority-did-the-target-act-on) together before enabling a real handoff.

## Reading an entry

- **Escalated** identifies a choice for the owner. **Blocked** withholds the stated claim or action. **Carried** permits limited work within the stated assumptions. **Resolved** records a settled interpretation. Its implementation can still fail.
- **Raised in review** marks an issue awaiting an owner decision. R16–R20 retain the additional findings on scope, authority, bounded work, containment and residual exposure.
- **Solve** proposes removing the failure path. **Mitigate** limits its impact. **Accept** requires an authorised decision about the remaining exposure, its scope and expiry. A decision about meaning does not accept residual risk.
- Owner roles and due points are proposed. All checks describe evidence to obtain. The [industry cases](USE_CASES.md) do not grant any authority to accept project risks.

## Decisions that change the first build

### R01 What does a successful Build deliver?
<a id="what-does-a-successful-build-deliver"></a>

**Escalated** · Target workflow owner · before accepting a mixed delivery request

The Product and workflow owners must decide whether one producer supplies the whole set or several producers work under one request. A receipt proves submission only. Review the [mixed deliverables](DELIVERY.md#req-build-001-review-the-exact-build) together.

- **Risk** — A software build succeeds while required procedures or recovery instructions are missing.
- **Solve** — For every required output identify a producer, route, evidence and acceptance check. Reject unsupported sets before submission. Keep a partial delivery incomplete and preserve completed parts for reconciliation.
- **Verify** — Remove the procedure route and observe zero requests. Then fail it after software completes. Show exactly which part failed and recover without repeating completed work. External producers can still fail.

### R02 When is a combined operation a reusable model?
<a id="when-is-a-combined-operation-a-reusable-model"></a>

**Escalated** · Composition publisher · before reuse outside the originating application

The Product owner and publisher must identify who can publish across independently owned sources and which uses they permit. A local group can be explored without becoming a published peer. Withhold unsupported [reuse through a parent](COMPOSITION.md#req-compose-006-govern-nested-changes).

[STDO's current rules](../../STDO_ANSWERS.md#when-can-peer-operations-compose) distinguish semantic publication from executable use. Method request T-021 asks where the shared contract ends. For any proposed use, identify the purpose, supporting evidence and required relationships before relying on the composition. A new purpose may require evidence the original model never collected.

- **Risk** — A local group is consumed as a published operation, bypassing a source owner or a withdrawal.
- **Solve** — Declare whether the target accepts a local flow of published steps. Withhold submission if that boundary is unclear. Require a confirmed contract, source permissions and exact dependencies to publish the flow for reuse.
- **Verify** — Try the same flow locally and as an external selection. Pin two consumers, migrate one, withdraw an old child and test both through a nested parent. An unreachable authority leaves new use unresolved.

### R03 How much evidence is enough to commission work?
<a id="how-much-evidence-is-enough-to-commission-work"></a>

**Escalated** · Build owner · at review and before accepting the output

The Product and policy owners must establish submission and acceptance evidence separately. Estimates count only when the rule permits them. Leave readiness unresolved if the rule or stage is unknown. See the [mandatory degraded case](TRADE.md#add-a-resilience-requirement).

- **Risk** — A successful run masks a failed mandatory scenario, or a later measurement is forgotten.
- **Solve** — Record which conditions apply, the evidence due at each stage and who owns later checks. Evaluate all mandatory conditions for the same revision. Withhold readiness when evidence timing is unknown.
- **Verify** — The normal estimate of 850 ms cannot clear a mandatory 1,102 ms degraded case under a 1,000 ms limit. Keep the later measurement open after submission. Changing the workload requires a new comparison.

## Claims to withhold pending evidence

### R04 Can a lost reply cause a second request?

**Blocked** · Builder integration owner · before enabling submission · [One request after interruption](DELIVERY.md#req-build-002-observe-and-resume-builder-work)

Withhold the consequential route until the target can identify prior work. Observation or escalation is safe after an uncertain response.

- **Risk** — A lost reply causes duplicate work or merges distinct but similar requests.
- **Solve** — Require target-backed correlation of a single authorised action across sessions. Recover a pending action before permitting another attempt. Keep an unknown outcome unresolved.
- **Verify** — Race two sessions, lose the reply and restart. Recover one target identity. Separately authorise identical wording and recover a distinct identity. Missing readback still prevents a safe retry.

**20 December 2026 · [Private G7 test target](#private-g7-test-target).** Repeat inspection recovered the same ticket after restart.

### R05 Who is eligible to approve this case?

**Blocked** · Identity policy owner · before relying on a human decision · [Independent human approval](APPLICATION.md#req-compute-003-combine-human-and-machine-work)

When identity cannot be resolved, leave the decision open. A role label cannot establish the person or a valid delegation.

- **Risk** — A second login or expired delegation defeats independent approval.
- **Mitigate** — Check the person, case, delegation and authority at decision time. Refuse known self-approval and escalate unresolved identity.
- **Verify** — Try an alias, an expired delegate and an eligible independent reviewer. Only the eligible decision completes. Test identities cannot establish live identity coverage.

### R06 Which rule governs recovery access?

**Blocked** · Policy owners for both rules · before the affected recovery action · [Conflicting controls](APPLICATION.md#req-overlay-001-apply-an-owned-rule)

Withhold the affected action when required evidence is inaccessible. Resolution needs the rule owners. Visual order confers no precedence.

- **Risk** — A recovery procedure requires access that another rule forbids.
- **Mitigate** — Expose the conflict to authorised parties. Withhold the action until they authorise a compatible route. Preserve the original restrictions through any hierarchy change.
- **Verify** — Moving the operator to another group must not enable access. Demonstrate a permitted alternative and re-evaluate both rules. An unresolved conflict can leave the case waiting.

### R07 What can still be proved after access changes?

**Escalated** · Data owner · before retaining or exporting sensitive inputs · [History after restricted access](DELIVERY.md#req-build-003-preserve-project-history)

Before retaining sensitive inputs, the data owner must decide which evidence may survive withdrawal and how long it may remain accessible.

- **Risk** — Replay discloses restricted material or silently substitutes current evidence.
- **Mitigate** — Define allowed evidence, retention and viewer rights. Preserve permitted references and flag claims that can no longer be verified.
- **Verify** — Withdraw access and expire a source record. Check views, traces and archived exports for leakage or substituted values. Exact replay may legitimately become impossible.

Apply this check to [personal and shared views](DELIVERY.md#who-remembers-what). After access changes, try a recent file, a private bookmark and a previously shared view. Keep restricted labels and evidence out of the result. Retain only references the person is still permitted to hold. Forgetting local state leaves the project's authorised decision history intact.

## Choices that can remain open for the first demonstration

### R09 Which commitment may use a shared resource?

**Carried** · Resource owner · before combined feasibility or allocation · [Allocation across commitments](COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects)

Priority, divisibility and reservation expiry remain with the resource and policy owners. A known shortage can be reported while the allocation remains undecided.

- **Risk** — Two commitments claim the same stock or the same person.
- **Mitigate** — Evaluate overlapping claims against distinct capacity. Require a separate allocation rule. If resource identity is unresolved, show the possible outcomes and the missing evidence.
- **Verify** — Reverse two 100-tonne claims on one 100-tonne lot. The shortage stays 100 tonnes and neither trade wins automatically. With uncertain identity, test both one-lot and two-lot interpretations. Reservations may change later.

### R10 What was known at the decision time?

**Carried** · Source owner · before combining dated evidence · [Calendar and evidence alignment](COMPOSITION.md#req-compose-005-bound-repetition-and-preserve-evidence)

Use the explicit cutoff in the exercise. Combining observations across sources requires declared freshness and time semantics. The reviewer is unavailable for 20 minutes and returns 10 minutes after the deadline.

- **Risk** — A later correction or mismatched clock changes an earlier decision.
- **Solve** — Bind event time, knowledge time, cutoff, calendar and source revision. Compare corrections in a new run. State the start and end of every elapsed interval.
- **Verify** — Reopen G7 at 16:10 with its 16:00 cutoff and recover USD 4,250. A revised cutoff yields USD 4,500. Verify the reviewer’s absence and deadline overrun as separate measures. Stale data may still require refusal.

### R11 Which trading obligation does this evidence satisfy?

**Escalated** · Trading strategy owner · before selecting a contract-specific use case · [Futures delivery or a separate hedge](USE_CASES.md#which-contract-is-being-fulfilled)

Keep delivery against futures and hedging a separate physical sale as distinct scenarios. The strategy owner selects the route. The instrument owner supplies admissible evidence, dates and units.

- **Risk** — One receipt incorrectly closes a physical sale, a futures obligation and an FX commitment.
- **Mitigate** — Identify the strategy, instrument, delivery terms and evidence for each obligation. Match a receipt only to obligations it actually satisfies.
- **Verify** — Apply a sale-only receipt. Show the other obligations still open. Check the separate USD 25,000 FX gap. Illustrative figures cannot establish actual contract rules.

### R12 What does a bounded experiment establish?

**Carried** · Operations owner · before making a service claim · [Bounded simulation](DELIVERY.md#req-run-003-explain-progress-and-interruption)

The demonstration can use supplied observations. A service claim needs measured workloads, staffing and agreed limits. Exhausting a bound establishes only where exploration stopped.

- **Risk** — One trace is treated as proof of capacity, staffing or deadlock.
- **Mitigate** — Declare workloads and bounds. Separate estimates from observations. Require a dependency cycle for a deadlock claim and retain untested conditions.
- **Verify** — Compare a delayed reviewer, a dependency cycle, exhausted exploration and reduced staffing. Each has a distinct result. Production performance remains unmeasured.

## Distinctions settled by the owner’s direction

### R08 Can categories determine compatibility?

**Resolved meaning · Verification open** · Model owner · before allowing substitution · [Measure invariant](MODELS.md#req-model-005-keep-domain-measures-in-peer-models) · [Categories and substitution](COMPOSITION.md#req-compose-001-select-peers-by-behaviour)

On 21 December 2026 the Product owner clarified that pricing is one possible feature of a world model. The framework must be independent of the chosen measure. A shared vocabulary remains optional.

- **Risk** — A category silently imports a pricing rule or lets a similarly named estimate replace a confirmed obligation.
- **Solve** — Use categories for discovery. Check meaning, units or scales, evidence, time, permitted effects and authority on every mapping or replacement.
- **Verify** — Rename a category and preserve the selection. Exercise [three model definitions](USE_CASES.md#one-framework-three-measures) and reject the incompatible input. On 21 December the [model checks](../../build_tenants/main/design/COVERAGE.md#measure-portability) exercised those three definitions on the same interfaces and runtime. Recheck any new or changed model contract before relying on substitution. Independent publication and wider equivalence remain open.

### R13 Does hierarchy confer authority?

**Resolved** · Application author · before saving a changed composition · [Applied hierarchy](COMPOSITION.md#req-compose-002-apply-a-hierarchy)

Models are peers and express behaviour through algorithms. An applied hierarchy has a purpose.

Use the [STDO distinction between projection, transformation and decision](../../STDO_ANSWERS.md#what-can-a-hierarchy-add). The interaction must reveal which one the author intends. If evidence of a shared resource is missing, keep the combined answer open.

- **Risk** — A hierarchy edit changes work, cost, policy or authority without review.
- **Solve** — Distinguish navigation from edits to membership, calculation or policy. Preserve identity across paths. Require a new revision for a semantic edit.
- **Verify** — Switch both G7 views and compare ordered work, cost, evidence and effects. An explicit second check must remain separate. A permission change requires a new authority check.

### R14 Does automation transfer decision rights?

**Resolved** · Process owner · before changing a human step to software · [Mixed work](APPLICATION.md#req-compute-003-combine-human-and-machine-work)

Human and machine models can realise different parts of the same process.

- **Risk** — Automation silently acquires a human decision right.
- **Solve** — Bind preparation, decision and commissioning to separate permissions. Preserve the required handover and evidence across alternative procedures.
- **Verify** — Replace manual preparation with a service. Its completion must neither approve the case nor issue Build. Delegation changes still require R05.

### R15 What risk remains after a response?

**Resolved** · Risk owner · before recognising a reduction in exposure · [Risk assessment](COMPOSITION.md#req-risk-001-assess-and-reassess-exposure)

Risk management applies through a world model. Security, governance, resilience and recovery can introduce further work.

- **Risk** — A proposed response or a completed delivery clears unrelated exposure.
- **Mitigate** — Require completion evidence and reassess each measure and any newly affected commitments. Separate capacity to perform from completed performance.
- **Verify** — Proposing a replacement lot changes nothing. Confirming it can close a 100-tonne gap while leaving USD 8,000 unfunded. Restoring cash does not prove payment. Other exposures may remain.

## Issues raised in review

### R16 What counts as completion of the first build?

**Raised in review** · Product owner · before fixing the first build scope · [Delivery scope](../GOALS.md#scope-limit)

The one-process demonstration is a proposed milestone. The owner must reconcile its scope with the active obligations before treating it as a completed Product build.

- **Risk** — One successful demonstration is counted as full coverage, or a narrow build unexpectedly inherits every later capability.
- **Solve** — Make the demonstration an explicit milestone. Map all active requirements and UX rows to evidence or an outstanding obligation. Change the governed scope explicitly if any requirement is to be deferred.
- **Verify** — Reconcile the 30 requirements and 15 UX rows against the [workflow](../../.stdo-builder/graph.json). A missing replay must remain visible even if the requirement name appears in code. Recheck on scope changes.

**20 December 2026 · Executive delivery scope.** For the two-surface demonstration at the [B-001 review](../../.ai-workspace/tickets/backlog/B-001-independent-qa-review-1.md#recheck-1--2026-12-20t1700061100), apply the owner’s review instruction to both the UX method and the resulting experience before formal design reliance. The owner’s intended reading remains open. Revisit on clarification or a change to the governing method, target or interactions. The [method assessment](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#independent-qa-intake) followed the first implementation. Keeping the working build in the main tenant defers no requirement. Verify the [coverage gaps](../../build_tenants/main/design/COVERAGE.md#requirements) before claiming completion.

### R17 Which authority did the target act on?

**Raised in review** · Builder integration owner · before enabling consequential actions · [Build authority](DELIVERY.md#req-build-001-review-the-exact-build)

A local check can precede a change of authority. Exercise revocation before acceptance and after a valid effect separately. Establish what the target accepted before classifying the outcome, including when a reply is lost.

- **Risk** — A reviewed revision, permission or target changes between the final check and receipt.
- **Solve** — Require the accepting workflow to check the reviewed subject and current authority when it accepts the action. Preserve evidence of the exact subject it received.
- **Verify** — Change a pin or revoke authority after local validation. Confirm refusal or receipt of the exact still-authorised subject. An ambiguous receipt follows R04. Check again if the target contract changes.

**20 December 2026 · [Private G7 test target](#private-g7-test-target).** The test ticket matched the reviewed request.

### R18 How far do additional obligations extend?

**Raised in review** · Model owner · before accepting a composed run · [Consequences of a rule](APPLICATION.md#req-overlay-002-account-for-consequences)

A limit on exploration leaves unresolved obligations visible. A repeated reference to existing evidence and a new obligation require different treatment.

- **Risk** — A recovery rule or nested composition repeatedly adds work, double counts it or stops with a false success.
- **Mitigate** — Distinguish an existing obligation from new work. Apply resource and iteration bounds. Expose cycles, outstanding branches and the reason for stopping.
- **Verify** — Generate a recovery task that itself requires recovery. Compare a shared record, two required attestations and a growing chain. A bound reached with required work open cannot demonstrate completion.

### R19 Can a simulated action reach a real destination?

**Raised in review** · Application owner · before connecting any effect-capable target · [Contained experiments](DELIVERY.md#req-run-002-contain-and-reproduce-experiments)

An experiment can exercise the proposed effect without permission to act. Check the receiving side separately from the displayed trace.

- **Risk** — An experiment invokes a live effect or a replay resends an earlier action.
- **Mitigate** — Confine toy runs to simulated responses. Keep real publication and submission behind distinct, authorised actions. Observe the destination independently of the UI.
- **Verify** — Replay, cancel, restart and inject a delayed reply while observing a controlled test destination. Confirm zero external writes from the experiment. Recheck every new integration.

**20 December 2026 · [Private G7 test target](#private-g7-test-target).** Only the separate confirmation could write to the private backlog.

### R20 Who may accept a residual exposure?

**Raised in review** · Risk decision owner · before allowing an exception in a modelled process · [Exposure and response](COMPOSITION.md#req-risk-001-assess-and-reassess-exposure)

If a modelled process permits exceptions, identify who can accept exposure and within which limits. Acknowledgement alone leaves the decision open.

- **Risk** — Acknowledging an alert is treated as accepting a residual risk, possibly forever.
- **Solve** — Distinguish acknowledgement, proposed treatment, verified treatment and authorised acceptance. Require scope, residual amount or limit, authority and a review trigger. Escalate when authority is absent.
- **Verify** — Acknowledge a breach without acceptance rights, exceed an accepted bound and let an exception expire. Each must leave or reopen the affected decision. Acceptance cannot override a mandatory restriction.

## Decision history

Record changes under the affected ID with the date, decision maker and authority, exact revision and target, decision or treatment, evidence, residual exposure and review trigger. Preserve earlier decisions. Close a solution only after verifying it on that subject. After mitigation, keep remaining exposure open until further treatment or explicit acceptance. Reopen the entry if its control fails, scope changes, an exception expires or a limit is exceeded.

On 20 December 2026 the Product owner directed that each Product build have one register. This build retains the original decisions for R01–R15 and the additional review findings R16–R20. The consolidation preserves all proposed treatments. No risk acceptance or closure was granted.

### Private G7 test target

**20 December 2026 · R04, R17 and R19.** Under the owner’s local preview grant, the Executive allowed one expressly confirmed backlog ticket for the reviewed, saved original G7 run in an empty private local test target. The [exact UI, bridge and combined revisions, receipt and restart evidence](../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#local-test-ticket) identify run 1, the isolated `steel/adapter/browser` target and ticket `261220-165328-e54a-implement-the-g7-gas`.

The default Multiverse build runs disconnected. [B-002](../../.ai-workspace/tickets/backlog/B-002-independent-qa-review-2.md) retains the ambiguous failure case. Concurrent requests, a reply lost in transit and the full grant and revocation lifecycle remain untested. Recheck before changing the target, authority, reviewed inputs or submission and recovery paths. All three entries remain open. This allowance grants no live commissioning, release, risk acceptance or owner decision.
