# Multiverse · Who can answer for a change?

**30 December 2026 · Independent architecture review of [T-051](../T-051/SERVICES.md) · Both reviewers advise against adopting the proposed interfaces as written.**

[Codex report](codex.md) · [Fable 5.2 report](fable.md) · [Checks and evidence](EVIDENCE.md) · [Common assignment](ASSIGNMENT.md)

## Recommendation to Jim

Keep the division of responsibility. **A transaction ends where one owner can commit a result and answer for it.** Start formalisation with what each owner can tell us, what change it can accept, and how we find out what happened after an interruption. Use S1–S6 as journeys through those contracts. One journey may cross several owners. Nothing here selects a deployment topology or a Product to ship the reusable serving code.

Consider a meter reading taken before either a trading application or Multiverse existed. The meter owner can identify the reading. A world model defines its meaning. The application owner explains why this reading bears on this shipment. A simulation can explore a different reading. Two observers can inspect the original from different paths. Neither the existence of the shipment nor the identity of the measurement depends on creating a Multiverse run.

This distinction preserves the [Product boundary](../../../specification/PRODUCT.md#boundary). STDO owns the common rules, builder and verification tools. Each peer owns the meaning and publication of its model. A service declares which observations and changes its owner will answer for. A computational realisation implements a declared operation, including serving a model. Multiverse owns the project, selected composition, experiments and personal viewing experience. An operating provider answers for its own effects.

## What to define first

| Question addressed to one owner | Minimum answer to test |
|---|---|
| What can I rely on? | An owner-qualified subject, exact contract revision, source occurrence, meaning, evidence and limits. Include the source position, effective and knowledge times, permitted fields and retention terms. Use the native observation identity. Add invocation, plan, run and branch where they actually exist. |
| What may I change? | A conditional request naming the exact revision, operation, intended effect, prior state and caller. The accepting owner checks current authority. Separate legitimate requests can have identical content. A retry must retain the original request identity. |
| What happened to that request? | Recover the owner's receipt, refusal or explicit uncertainty by inspection. State how long recovery is supported. Keep unresolved duties, deadlines and recourse even after a grant expires. Recovery cannot silently dispatch the request again. |

The composition owner must also say **why the answers fit together**. Record the mapping, source positions, correction dependencies and conditions supporting each combined conclusion. If B confirms a receipt that depends on A's event 8 while A's supplied history stops at 7, display the two available records with a gap. Withhold the combined conclusion. Preserve the earlier historical reading when a later correction requires a new assessment.

## How the challenges change the decision

Both reports contain eight findings. C and F refer to their numbered sections. These are the Executive's dispositions after checking the wider workspace.

| Findings | Disposition |
|---|---|
| **C1–2, F1** · External action and lost reply | **Block reliance.** Even a fully authorised trader cannot turn Multiverse Play into a sender of financial instructions under [the current scope](../../../specification/PRODUCT.md#ownership-and-lifetime). S5b can describe a separate operating application. S5c is a governed Builder handoff. Neither a fork nor a saved grant can create authority. Keep the request distinct from target acceptance. [R04](../../../specification/requirements/DECISIONS.md#r04-can-a-lost-reply-cause-a-second-request) already holds unsafe retries. Require an independently authorised recovery route under [R06](../../../specification/requirements/DECISIONS.md#r06-which-rule-governs-recovery-access). Fable's proposed universal right for the originator to enquire would need its own justification. |
| **C3, F2 and F8** · Revocation and private return | **Block disclosure without terms.** Fable identifies a contradiction if offline replay always reveals every field and revocation immediately withdraws them. [R07](../../../specification/requirements/DECISIONS.md#r07-what-can-still-be-proved-after-access-changes) expressly allows incomplete replay. Preserve only permitted evidence. Withhold restricted fields if present access cannot be established. Keep the person's route, focus and notes private. Sharing, retiring a view, feedback and proxy work have their own authorised effects. |
| **C4 and C6, F3 and F6** · Identity and realisation | **Require explicit identities.** Distinguish the subject, definition, lineage, occurrence, placement, invocation and private visit. A repeated placement can show one occurrence. Equal inputs can create two invocations. Declare the evidence that connects a simulation to an actual observation. Specify what defines semantic identity and what identifies a concrete implementation. Separate the two even when they share one Lean file. A pure projection of disclosed evidence need not start a simulation. |
| **C5** · Racing changes | **Pin one coherent application revision.** Race a project pin change against a binding checked on the old revision. Allow the intact old plan or a newly checked successor. Reject any unreviewed mixture. Publication, project adoption and start are separate decisions. |
| **C7, F4–5** · Mesh reads | **Name the owner of each answer.** A peer can bound its own reading. Multiverse combines permitted evidence with placements and camera bounds. Discovery and reverse dependency searches must state coverage. An unregistered private consumer defeats a global claim that nobody is affected. No global registry is implied. |
| **C8, F7** · Multiverse building Multiverse | **Require a finite starting point.** A service contract must be identifiable before relying on that service. Keep a trusted starting definition, interpreter and predecessor. A successor that changes “requested” to mean “accepted” cannot certify its own commissioning. Inspect an earlier position of the visit stream without recursively appending to the stream under inspection. |

## What the checks actually showed

The [additional controls](EVIDENCE.md) were separate from both reviews. Three qualifications matter.

- The existing host supplies the trial through `Scope.revision`. A different disclosed trial was rejected. A synthetic producer falsely labelled with the same scope was accepted. The host still owes provenance. Neither report establishes a wrong-run incident in the current example.
- Two recorded visits, once framed identically, produced one identical shared view. Back led to `wrong` from one and `binding` from the other. A changed relationship label altered the focus key, yet Back restored the stored visit and the reader flagged conflicting source content. Browser focus after a real migration remains untested.
- Six intake tests passed using stand-ins. All 72 existing Lean decisions and five scope probes matched under Common L1 and the private F1 development kit. These results leave cross-owner delivery, recourse and revocation open. The [original investigation](../T-051/README.md#finding) still stops before authoring a copy.

## One experiment to discriminate the designs

Codex proposed the two indistinguishable Builder histories. Fable proposed two owners, a lost reply, a fork and offline revocation. Combine them in **Multiverse preparing its own successor**, using a controlled receiving system. Repeat the same owner contracts against the meter and shipment case.

1. Resolve one original observation through a text client and two independent HUDs. Use different permissions and incoming paths. Place the same event twice and start two equal-input simulated runs. Expect one source occurrence and two distinct runs.
2. Make the sender's durable record identical in two histories. In A stop before transmission. In B let the receiving owner accept once and drop the reply. Fork, revoke the original authority and restart offline. Neither local record can establish acceptance.
3. Reconnect through permitted inspection. Recover B's exact receipt once. For A require evidence of non-acceptance or keep the result unresolved. If inspection is unavailable preserve uncertainty and a named route to recourse. Supply a late correction, a changed payload under the same identity and a successor that misreads the old receipt.
4. Require **zero** replay dispatches, duplicate effects, unpermitted fields, false combined conclusions and changes to the original. Check both private routes. A separately authorised positive control must still work once.

Lean can check typed references, dependency conditions, allowed transitions, preservation under replay and the finite basis for reliance. The host must demonstrate actual permissions, persistence, independent readback, correction handling, disclosure limits and effect counts at the receiver.

Keep [T-051](../../tickets/backlog/T-051-investigation-continuity.md) first. Start with the missing typed relationship into the original observation under [T-042](../../tickets/backlog/T-042-project-exchange.md). Reuse [T-043](../../tickets/backlog/T-043-second-calculus-consumer.md) for computation and [T-050](../../tickets/backlog/T-050-cross-owner-recourse.md) for recourse. The controlled test supplies no approval for [T-049 governed intake](../../tickets/backlog/T-049-successor-intake.md). No ticket, Product decision or implementation changed.

## Review record

[Codex](codex.json) and [Fable 5.2](fable.json) ran independently at `max` on the same [frozen material](SUBJECT.json). Fable completed after two automatic output-limit continuations in the same session. Neither reviewer saw the other's work or ran the checks. The installed Method remains 3.3.6. This is a recommendation for formal design review.
