# Construct and challenge a world model

**4.0 candidate · open for review.** T-046 (source context)
proposes these refinements for a Product claiming world-model construction
or use. The [installed profile](stdo://releases/v3.3.6/standards/WORLD_MODEL.md#flow)
already covers observation, tracing, extraction, assurance, the attribute
ledger, publication, composition and projection. The
[mesh proposal](WORLD_MODEL_MESH.md) adds candidate adequacy, relationship,
history, impact and memory rules. Neither proposal changes the installed
Method or requires every Product to build an application.

## Outcome

A person or agent can start with a permitted body of evidence and a
question, construct a bounded account, find where it could be wrong
and leave another authorised reader able to investigate it. The reader
can recover the question, the answer or gap, its sources, who could
settle it and what would change it. Preserve dissent and useful partial
results. Success on one question establishes only that scope.

For an existing codebase, start from a material behaviour, obligation or
decision. If the caller gives only a repository, identify its declared
purpose and entry points, inventory the relevant boundaries and propose
a representative question with a reason. Proceed with a labelled,
revisable working scope where permitted. Escalate a missing grant or a
material choice that cannot be resolved within it. A useful first result
can be a well-supported reason why the decision cannot yet be explained.

## Recover from evidence

1. **Define the question.** Identify the beneficiary, affected parties,
   outcome, constraints, cost limit and a possible disproof. State what
   evidence would distinguish plausible explanations. Define the objects,
   states, events, units and times that evidence must distinguish.
   Apply this [order of justification](WORLD_MODEL_MESH.md#purpose-knowledge-and-identity)
   at each peer and the composition. A new use reopens adequacy.
2. **Establish scope and coverage.** Bind source revisions, inputs, access,
   exclusions, generated material and external dependencies. Separate
   inspected, uninspected, unavailable, conflicting and inapplicable items.
   Trace at least one material path through the applicable requirements,
   implementation, configuration, interfaces, checks, observed effects
   and responsible humans. End each branch at evidence or an explicit
   boundary. Preserve rival paths and unsupported obligations.
3. **Recover meaning.** Distinguish stated intent, observed behaviour,
   inferred requirements, unmet requirements and proposed changes.
   Extracting a class, table or function supplies a candidate. Show why the
   proposed identity survives relevant changes and differs from a plausible
   alternative. A repeated pattern suggests a category. Retain its exceptions.
   An implementation cannot confer normative authority on its own behaviour.
4. **Qualify and retain.** Give each material assertion a stable identity,
   owner, revision, source locator, status, uncertainty, counterevidence
   and dependencies. Separate evidence of an event from a claim about it.
   Record who can attest, interpret, decide, inspect, challenge or act,
   under which grant. Publish accepted claims only through their owner.
   Keep proposals and contradictory observations available for review
   within their disclosure and retention limits.
5. **Test and hand over.** Challenge the account with a discriminating
   change, a withheld source and an independent fresh read. Preserve
   revisions and record which conclusions survive. Continue until the
   question meets the [saturation test](stdo://releases/v3.3.6/standards/WORLD_MODEL.md#saturation-law)
   or a stated limit is reached. Report any remaining scope and the next
   observation that would reduce uncertainty.

Use the [evidence hierarchy](stdo://releases/v3.3.6/standards/WORLD_MODEL.md#evidence-hierarchy)
for empirical behaviour. A source path shows a possible computation.
An executed test witnesses that run under its conditions. A production
claim needs appropriate operational evidence. A proof establishes a
consequence of its premises. Link formal claims to the [proof dependencies](ASSURANCE.md#formal-representation-and-demonstration)
and separately identify how each premise is warranted in the world.

## Compose across layers

Keep a domain account of what an operation means and a computational
account of how it may be performed. A composed application can itself
serve as a model for another question. Apply the same obligations inside
an operation, down to a person, queue, service, component or further
composition. Stop at the declared boundary or at unsupported dependencies.
A cycle in the description gives no warrant for unbounded execution.

| Relation | What the consumer must preserve |
|---|---|
| Part of a whole | Identity of the whole and part, membership, shared use, and any behaviour introduced by the whole |
| Realises an obligation | Requirement, rule, procedure, performer, evidence of actual execution and remaining gaps, separately |
| Supplies an input | Direction, meaning, units, admissible range, time, order, losses, missing and conflicting values, and the actual selection where known |
| Reuses or instantiates | Distinct identity of definition, revision, instance, invocation, result, appearance and reader. Identify shared work and each separately consumed resource. |
| Applies a policy | Source, scope, authority, obligations, effects, refusals and review conditions added by the policy |

A reference alone supplies no input. A grouping alone creates no new
behaviour. A summary must identify the population, grain, contribution
identity, units, allocation, coverage and treatment of missing values.
Two paths to one contribution do not double it. Independent contributions
of equal value remain distinct. Uncertain overlap withholds a definitive
total. Reconcile shared limits before claiming joint feasibility.

For an executable interpretation, identify the bound algorithm, preconditions,
environment, performer, resource limits, order, failure and recovery behaviour,
and authorised effects. Require the [execution correspondence](ASSURANCE.md#execution-correspondence)
appropriate to that interpretation. Preserve the distinction between an
inspectable definition, a selected plan, a simulated run, an authorised
binding and a verified effect. Each needs its own evidence.

## Distinguish knowledge from events

Answer three independent questions about the same subject where applicable.

| Reading | Required basis |
|---|---|
| Formal | The particular rule, definition or plan and its applicability |
| Instantiated | The case, actual observations, observer, provenance and limits. Identify simulations as simulations even when the run itself was observed. |
| Hypothetical | The baseline, assumptions, changed inputs, branch and consequences. A counterfactual preserves the original case. |

Track occurrence, observation, receipt, recording, effective time, decision
and correction separately when material. Bind the participant, clock,
precision, mapping, ordering and inclusion at a boundary. An absence claim
needs covering evidence from the responsible source for the relevant interval.
Preserve unknowns when coverage or clock correspondence is missing. A late
observation can change today's knowledge without changing an earlier decision.

Distinguish the state of the subject, what a participant could know, what
they intended or valued, and changes in their environment. A signal internal
to one boundary can be external evidence to another. Keep the claim's
origin when presenting a derived answer with gaps.

## Inspect without acting

Inspection can compare, follow or project permitted evidence. It confers
no new relationship, choice of governing rule, invocation or authority.
Separate a change of detail, entry into a component, traversal of a named
relation, application of a rule and change of subject. Preserve the question,
identity, route, observer, time, branch and evidence needed to explain
a conclusion. Multiple routes to the same subject can carry different
meanings. Returning to a question, restoring a snapshot, branching a case
and undoing a change have different effects.

A computation may proceed with zero or many readers. Reading or replaying
its history must not repeat its effects. Bound query work, history and
response size. A partial projection must expose missing scope, freshness
and loss. Reject stale replies for a different request, position or grant.
The same evidence must remain attributable across representations.

For handover, distinguish a reproducible observation with pinned inputs
from a reference evaluated at the recipient's current state. Transfer the
minimum authorised question, model references, evidence and route. Keep
private history separate. Resolve exact revisions, identify collisions,
recheck access at delivery and disclose missing evidence. Never substitute
a namesake or later revision silently. A shared reference conveys no
delegation. A revoked grant cannot be recovered from saved state.

## Learn and revise

An investigation may have a learning outcome before any change is chosen.
Separate explanation, prediction and recommendation. Test predictions
against independent outcomes, including adverse cases. Simulation under
supplied timings alone cannot establish a real cause or forecast accuracy.

When evidence changes, first locate the discrepancy in observation, model,
realisation, requirement or purpose. A correction can end the investigation.
A different goal reopens affected parties, success criteria, authority and
evidence needs. Compare alternatives within the [decision constraints](DECISION_SUPPORT.md#constitutional-core).
Changing knowledge gives no authority to change operations. A successor
retains its lineage, outstanding duties and prior decisions. Verify effects
separately and [reassess dependent conclusions](ASSURANCE.md#change-impact-and-targeted-reassessment).

Keep separately owned domain knowledge, process instances and operational
records at their appropriate grains. Reference large evidence sets with
scope, partition coverage, provenance and access conditions. State which
conclusions survive a missing partition. Record dependency reach, evidence
strength, assurance and normative authority independently. Size, reuse
frequency and number of dependants establish none of the others.

## Construction tooling

A tool or agent integration claiming this outcome must give a fresh actor
a discoverable route from the supplied sources to a durable, inspectable
model and a coverage report. It must support resumption and the
[transfer cases](../conformance/README.md#world-model-construction-cases).
Evidence preparation belongs in the demonstration. A curated input model
demonstrates consumption only.

Report separately whether the declared path resolves, whether the exact
supporting evidence is available to this reader, and whether that evidence
warrants the claim for this use. Test the source locator as well as the
reference to the containing file. A complete graph can have missing
support. A matching file can contain a counterexample. Even a warranted
conclusion leaves the decision and the right to act with their owners.

Make mechanically decidable work repeatable, including inventory checks,
source resolution, revision conflicts, typed links, missing evidence,
aggregation, access checks where enforceable, and the scope of impact.
Expose semantic judgments, rival interpretations and decisions reserved
to people. Products choose their agent, interface, repository layout,
storage and domain vocabulary. The
[constitutional proposal](MORAL_CALCULUS.md#world-model-and-proof-obligations)
remains separately open.

### Guided world model builder

T-049 (source context)
makes `stdo.builder.worldmodel` a required 4.0 deliverable under World Models.
The following design and [acceptance cases](../conformance/README.md#guided-builder-cases)
remain open for review.

| Responsibility | What it supplies |
|---|---|
| `stdo` | The Method, constitution, [world model flow](stdo://releases/v3.3.6/standards/WORLD_MODEL.md#flow) and limits on evidence, authority and action. |
| `stdo.builder` | Reusable control of prerequisites, bounded assignments, permitted outputs, checks, returns, revision and resumption. |
| `stdo.builder.worldmodel` | The modelling procedure, [required model structure](#required-model-structure), evidence to seek, alternatives to test and criteria for revisiting or completing each step. |

These names describe responsibilities. Software delivery
(`stdo.builder.sdlc`) is a peer use of Builder. A modelling question can
end in an explanation or a gap without raising a software change. The
route must work without a particular client, renderer or Multiverse
installation. Each consuming Product keeps its own adoption decision.

Start from authorised sources and the [question or repository](#outcome).
At each return show the actor the current question, relevant Method
sections, evidence and gaps, what to do next, an example of what would
disprove the answer, the expected result and where to return it. Offer a
way to challenge the proposed step, report inability or request a reserved
decision. Preserve the basis and reason for any step skipped or reopened.

| Work to guide | What the next actor needs |
|---|---|
| Discover | Whose decision matters, the boundary, permitted evidence and a possible disproof. |
| Observe | A trace from the applicable rule to an observed effect or explicit gap, with revisions, locators and coverage. |
| Interpret | Candidate identities, obligations and explanations, at least one plausible challenge and evidence that would distinguish them. |
| Construct | A bounded model connecting claims, evidence and dependencies across the relevant layers. |
| Challenge | Results of varying an assumption, withholding support or trying a competing account. |
| Assure and hand over | An independent assessment against the stated question, remaining uncertainty and a reproducible route for the next authorised reader. |
| Maintain | The change, affected conclusions, evidence still usable and the first question that needs reconsideration. |

Apply these prompts to the [construction work](#recover-from-evidence)
and [revision](#learn-and-revise) as needed. Reuse justified work.
Keep the next step small enough for a less experienced actor to follow.

Respect the [functor boundaries](stdo://releases/v3.3.6/standards/AXIOMATIC_CALCULUS.md#traversals-and-functor-kinds).
`F_D` may re-read an explicitly bound typed observation, compare it to
the recorded value, flag dependent claims for reassessment and route the
next question. It must expose missing coverage and unresolved links.
`F_P` proposes and contests what the observation means for this question,
including rival explanations. Preserve the reasons and evidence for that
judgement. Route reserved decisions to `F_H` with the relevant authority,
options and consequences. A decision cannot rewrite an observation.
Acting on the model requires its own applicable grant.

### Required model structure

`stdo.builder.worldmodel` prescribes both the process and the shape of
its result. Ship a versioned, machine-readable schema, an initial model
with explicit gaps, a worked example and a structural checker. The
builder supplies these before the actor begins. The actor discovers
the domain concepts and justifies their boundaries from evidence.

Every handover has one entry point. A reader must be able to follow
these records and typed references without the author's explanation or
a project-specific parser. A record may refer to separately held material
under its owner's access conditions.

| Record | Required content and connections |
|---|---|
| Model | Schema version, model identity, revision, predecessor where applicable, owner, bounded context, standing, declared scope and roots. |
| Purpose | Question, beneficiary, affected parties, intended outcome, limits and a condition that would defeat this use. |
| Knowledge | For that purpose, the claims needed, admissible evidence, source authority, relevant times, assumptions, uncertainty and possible disproof. |
| Identity and behaviour | For those distinctions, the objects, boundaries, states, events, operations and transitions. Explain what preserves identity and what separates a plausible rival. |
| Evidence and claims | Distinct observations with source revisions and locators. Each claim identifies its subject, kind, support, dependencies, counterevidence, qualification and who has standing to decide it. Preserve proposals separately from accepted ledger entries. |
| Relationships and composition | Typed, directed links with identity, scope, endpoints and grounds. Identify the domain obligation, its realisation and any actual invocation separately. Pin the participating revisions and record what changes or is lost across boundaries. |
| Assessment and change | Coverage, open questions, conflicting accounts, decisions and their authority, affected claims, corrections and supersession. Preserve the earlier reading. |

Apply [purpose, knowledge and identity](WORLD_MODEL_MESH.md#purpose-knowledge-and-identity)
recursively to each model and composition. Record which purpose selected
the evidence test and which test required each distinction. Changing
purpose reopens both. Keep authority explicit at every level. A model
owner, witness, interpreter and person empowered to act can differ.

For a published entity, follow the [materialisation law](stdo://releases/v3.3.6/standards/WORLD_MODEL.md#materialisation-law).
A reader must be able to traverse from the immutable entity cut to the
qualified attribute ledger entries, their assurance and the traced
observations. Expose all eight [cut surfaces](stdo://releases/v3.3.6/standards/WORLD_MODEL.md#publishing-a-cut) —
**identity, boundary, authority, state, evidence, treatment, covariance
and ambiguity**. Each records a value, a supported absence or reasoned
non-applicability. Preserve the discrimination from rival identities.
A draft can record an unresolved question. Missing evidence cannot be
converted to an assertion of absence to complete the structure.

Use the same structure for a peer, an application composed of peers
and the software that realises it. Keep [formal, instantiated and
hypothetical readings](#distinguish-knowledge-from-events) distinguishable.
Local representations may extend the common records. The exchange must
preserve their identities, meanings and evidence, or expose loss and
hold affected uses. A projection traces back to its governing model.

Report structural validity, evidence availability, semantic assessment
and permission separately. A structurally valid draft may have no
settled answer. Exercise the [structure cases](../conformance/README.md#model-structure-cases)
on the shipped builder.
