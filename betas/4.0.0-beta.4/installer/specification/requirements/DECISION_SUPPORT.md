# Decision support

**STDO 4.0 · Owner decision and exact placement (source context) · 28 December 2026.**
The selected construction Method remains 3.3.6 (source context).

| Layer | Recommendation to Jim |
|---|---|
| Constitutional core | Risk, ambiguity, proportionality, authority, independence and non-waivable constraints. |
| Adoptable profiles | Executive, Assurance and Review configurations, severity and priority scales, risk policies. |
| Tooling | Automated assessment, evidence collection, impact analysis, decision support and path optimisation. |

## Constitutional core

Apply these definitions to a material construction (source context)
question, including an omission or delay. With no profile and no tool,
an actor can test a single proposed action against the governing rules,
available evidence and current authority. Unsupported premises remain
unsupported. The core introduces no requirement to choose a route,
create a decision record, collect evidence, trace models, compute
impact or run a reassessment process. The following sections describe
what must be supported for each judgment. Any existing obligations
under the adopted basis still apply. Preserve the [separate standing
of the constitutional draft](MORAL_CALCULUS.md).

For routine reversible work a short entry on the existing record linking
the mandate, current state, evidence, choice and recheck trigger can
suffice. A direct Writer and mechanical check suffice where the basis
permits. Expand the account for material differences or required checks.

### Decision frame

Fix a frame Γ for the question. Identify the exact subject, starting
history, required outcome, governing sources, authority, evidence
available then, affected parties and interests, population, horizon
and material distinctions. Identify who selected the bounds, under which
mandate, what was excluded and why. Identify who may challenge them,
where to submit contrary evidence and how the competent owner will
hear the challenge and address a decision it undermines.
Account for credible alternatives, contrary observations, absent evidence
and effects beyond the initiating party. State the limits of coverage.
Keep the evidence for the frame distinct from the conclusions drawn in it.

### Risk and appetite

For a strategy π including its controls, let HΓ(π) contain the histories
still possible under that intervention, including histories where
constraints are violated, controls fail or a timely remedy is omitted.
Each coordinate j of L names a party, an interest or obligation, a
time interval and units. Represent the consequences together for each
history so that common causes and aggregate exposure remain visible.
Keep each coordinate visible. A gain elsewhere or later cannot erase
another party's loss or an earlier breach.

```text
L(π,h)       = (Lⱼ(π,h))ⱼ
RΓ(π)        = { (h, L(π,h)) | h ∈ HΓ(π) }
Exposed(π,B) ⇔ ∃ (h,v) ∈ RΓ(π) with v ∈ B
```

B identifies an adverse event in the joint consequences. The risk
profile pairs this relation with the supported likelihood model or
explicitly unknown likelihood. For a supported nonempty family of
probability laws on these histories, the bounds for B are the infimum
and supremum of its probability across that family. Apply the
[dependence and calibration requirements](ASSURANCE.md#assurance-within-a-risk-model).
Do not infer independence, a probability of zero or adequate coverage
from absent evidence. An empty history set supplies no safety argument.

Risk assessment distinguishes support, uncertainty and omissions for
each profile. Compare acting, delay and inaction on the same interests
and horizon. For each mitigation distinguish a proposal, implementation
and demonstrated effectiveness. Residual risk concerns the controlled
strategy, including costs, reversibility, detection time,
failure modes and harm introduced or transferred by the control.

Risk appetite is the set of residual profiles a competent authority
permits for an outcome, operation, scope and time under a mandate m.

```text
WithinAppetite(m,t,π) ⇔ ProfileΓ(π) ∈ ToleratedProfiles(m,t)
```

Bind each applicable limit to its authority, unit, population, time
window, aggregation, uncertainty, required evidence and expiry. Apply
compatible restrictions together. Check combined effects at commitment,
including concurrent requests and uncertain prior effects. A joint act
requires a grant for that combination. Incompatible mandates require
resolution by the competent owners. Never select the more permissive
one or extend either mandate to outsiders. A conflict, missing required
policy or unproved prerequisite withholds the dependent discretion.
A wider appetite creates no authority over another party, removes no
hard stop and cannot supply a missing mandatory judgment. A policy
may explicitly permit identified uncertainty within its scope. Retain
that uncertainty, the warrant for carrying it and the review trigger.

Acceptance identifies the actual decider, mandate, profile, policy
revision, reasons, obligations, review conditions and expiry. A live
standing mandate can cover repeated decisions within its bounds.
A material change suspends reliance until fresh support is established.

### Ambiguity

Fix the evidence. Let IΓ contain the interpretations consistent with the
governing material. Project each reading i onto its material answer
d(q,i) for question q. Differences can affect required meaning, authority,
outcomes, evidence or acceptance.

```text
DΓ(q)        = { d(q,i) | i ∈ IΓ }
Ambiguous(q) ⇔ ∃ x,y ∈ DΓ(q) with x ≠ y
```

Two distinct answers witness ambiguity. Establish uniqueness only with
a supported account of coverage. Diagnose an empty set. Multiple names
for one answer, several implementations allowed by one rule and missing
observations about a clear rule do not by themselves establish ambiguity.

Identify major ambiguity under [SPEC_METHOD](stdo://releases/v3.3.6/standards/SPEC_METHOD.md#ambiguity-governance-and-lifecycle).
Preserve the exact [ambiguity outcomes](stdo://releases/v3.3.6/standards/ACTIVATION.md#ambiguity-outcome).
A permitted carry leaves the question open. Its recorded residual under
the applicable basis identifies the decision or evidence that would
settle it. A probabilistic proposal cannot supply
an explicit human decision where one is reserved. Neither kind of
decision establishes an empirical fact.

### Proportionality

Apply the [existing relation](stdo://releases/v3.3.6/standards/ACTIVATION.md#proportionality-relation)
to an additional method obligation c or coherent family. Fix the question,
population and material distinctions. D₀ and D₁ are the distinct answers
before and after c. Let Kₖ be the additional reasoning burden on dimension
k and bₖ the allowance for removing the particular alternatives in Δ.

```text
Δ = D₀ ∖ D₁
ProportionateΓ(c) ⇔
    authorisedΓ(c) ∧ ∅ ≠ D₁ ⊊ D₀
    ∧ (∀ x ∈ Δ, warrantedΓ(c,x))
    ∧ (∀ k, Kₖ(c) ≤ bₖ(Δ))
```

A warrant identifies the governing evidence or legitimate ruling that
excludes that answer. Omission of a person, suppression of dissent or
changing the question cannot count as a gain. Count each distinct
answer once and combine related burdens across steps. Include material
concepts, authority lookups, joins, branches and reconciliation.

The competent owner must bind each allowance value and unit in
advance for the scope, removed differences, use and actor capability.
Verify that mandate and binding before applying the inequality.
Proposal alone confers no authority to set a budget. Where a local
policy recognises representatives, require the owner's explicit
mandate covering this act. This rule grants no delegation and selects
no local policy. Missing, unauthorised, late or mismatched support leaves
the cost judgment open. An explicit zero binds. An established overrun
falsifies the claim. Keep any other established failure visible.
No universal numbers follow.

Discovery may reveal additional readings. Preserve the discovery and
rebase the comparison. A mandatory safeguard continues to apply.
Assess a control's operational effectiveness through residual risk.
When comparing lawful alternatives, use actual protection, outcome and
burden for each party. Choosing the cheaper route cannot justify its absolute
burden. Refer incomparable trade-offs to their competent owner.

### Authority and independence

Respect [independent assessment](stdo://releases/v3.3.6/standards/EVALUATION.md#independent-assessment).
Where independence is required, establish authorship, separate judgment,
evidence access, conflicts and the ability to deliver adverse findings
intact to the decision owner. Preserve dissent. A new session or a shared
generated account supplies no such proof. Keep execution and decision
grants separate. A reviewer cannot independently assess their own
contribution. Only the competent owner can accept a permitted residual.
Apply the result algebra (source context) per predicate.
An unperformed evaluation supplies no result. A planned review can
constrain a future promotion without blocking unrelated work.
A prior receipt cannot authorise a new act. Use the existing access
rules to decide whether the actor may read it. A standing grant can
cover both reading and acting within its stated limits.

## Adoptable profiles

Select and record the applicable configuration, scope, authority and
revision. A Product may retain existing roles, choose parts of the
following offer or adopt a separate stream for each responsibility.
The applicable basis still governs required assessments. A selected
risk policy identifies who can bind appetite, aggregate limits and
allowances, how to prove control effectiveness and where to escalate.
Selection alone supplies none of those mandates.

### Responsibilities and findings

| Responsibility | Account when selected |
|---|---|
| Executive | Alternatives, dependencies, strategy, priorities, trade-offs and authorised next work. |
| Assurance | Obligations derived from governing sources, falsifiers, observations, coverage, effectiveness of controls and shared causes of error. |
| Review | Independent expectations for an exact subject, challenge to either account, counterexamples, findings and assessment limits. |

Preserve [technical triage](stdo://releases/v3.3.6/standards/EXECUTIVE_BASELINE.md#technical-triage-severity-priority-and-boundary-effect).
Keep evaluation, severity where applicable, priority,
[promotion effect](stdo://releases/v3.3.6/standards/EVALUATION.md#when-a-finding-blocks-promotion)
and actual disposition separate. The Reviewer grades consequence. The owner or delegated Executive assigns
priority. Where selected, use the [severity convention](stdo://releases/v3.3.6/standards/EXECUTIVE_BASELINE.md#selected-15-severity-convention)
and offer the following independent priority scale.

| Priority | Response |
|---|---|
| P1 | Immediate action |
| P2 | Urgent, before the next named commitment |
| P3 | Planned in a named delivery |
| P4 | Deferred to a recorded trigger or date |
| P5 | Discretionary within remaining capacity |

Each Product binds its scales, cutoffs and evidence criteria. Preserve
historical scales, including P0 where defined. Neither ordinal grade
supplies a probability. Their product has no defined risk meaning.

## Tooling

Each obligation here applies only when the corresponding capability
is claimed. No capability entails adoption of the others. A tool
exposes its inputs, limits and unresolved conditions to the next
authorised actor. Its output supplies no new execution grant.

| Capability claimed | Required demonstration |
|---|---|
| Automated assessment | Apply the governing predicate and preserve every result, missing evaluation and limit on the evidence. |
| Evidence collection | Trace material observations through model revisions, meanings, mappings and losses. Preserve provenance, access rights and time. Models and source systems can retain their own data. |
| Impact analysis | Identify decisions affected by a changed source. Apply [change impact](ASSURANCE.md#change-impact-and-targeted-reassessment) to reopen dependent claims and compare targeted reassessment with full recomputation. |
| Decision support | Recover the original decision and its grounds from the existing record. Distinguish evidence known then, later corrections and observed effects. Preserve dissent, duties, expiry, the right to challenge and what would change the answer. |
| Path optimisation | Compare eligible alternatives against the owner's objectives, time, resources, delay risk, reversibility and value of information. Preserve reasons for exclusions. |

### Strategy and reconstruction

For decision support, demonstrate that a successor can recover and
contest the decision without the first actor's private context. A tool
may refer to existing authorised records. No extra register follows.

For path optimisation, test current grants, capabilities, mandatory
conditions, appetite and reserved judgments before selecting a step or
joint act. If no route qualifies, consider separately authorised
investigation, recovery or referral. A failed search establishes no
impossibility. Keep deadlines and missed performance visible. Derive
orchestration from the objective, eligible steps, dependencies and
evidence. Where ODD applies, keep [runtime control](stdo://releases/v3.3.6/standards/ODD.md#the-runtime-owns-continuation-and-re-entry)
with its declared owner.

Verify each claim across supported actors and installations using the
[decision cases](../conformance/README.md#decision-support-discriminators)
and first-use requirements (source context)
where applicable. Compare matched grants, obligations, outcomes,
unnecessary refusals, usage, delay and recovery.
