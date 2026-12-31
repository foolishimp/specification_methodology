## Decision

**No. Retain S1–S6 as scenarios for challenging a design. Do not adopt them as the decomposition of the serving and transaction interfaces.** The risk is critical for external effects and disclosure, and high for the correctness of composed answers and successor generations.

The fundamental obligations are to identify whose assertion is being relied on, which subject and occurrence it concerns, what was knowable, who may disclose or change it, and what remains owed after interruption. These questions must have answers without a renderer. Adding an observer must preserve the work performed. Starting another instance must preserve its independence. A successor must remain open to challenge from its predecessor.

I assume owners can differ, identifiers can recur, messages can arrive late and authority can expire. I assume no common clock, registry, transaction manager or deployment arrangement.

The responsibilities are broadly compatible. One interpretation contradicts Product scope. The other findings are missing contracts that must be settled before reliance. Transport, storage and where reusable serving code ships remain implementation choices.

The following findings are ranked by likely harm. References to `SERVICES.md`, `RETURN.md` and `results/` are relative to `.ai-workspace/work/T-051/`.

## 1. Critical — The live action boundary can exceed Product authority

`SERVICES.md`, *Distinguish the owners within S5 and S6*, and `specification/PRODUCT.md`, *Ownership and lifetime*.

Suppose a fully authorised trader uses S5b through Multiverse to issue a financial instruction. The provider checks every condition and confirms acceptance. Multiverse has still issued an instruction that Product places outside its scope. Perfect provider authorisation cannot cure this conflict.

S5b is defensible as a description of an independently operating application's interface. Make that distinction explicit. Multiverse can model the operation, simulate it and inspect permitted evidence. Its own commissioning capability is the separately authorised Builder handoff.

Give the test principal a valid operational grant and a correctly typed live binding. No Multiverse authoring, Play or observation operation should issue the instruction. A separately approved Build request must still reach Builder. If S5b already belongs exclusively to the external application, the contradiction disappears.

## 2. Critical — Local command recovery cannot settle an external commitment

`SERVICES.md`, *Proposed transactions to challenge*, and `build_tenants/main/design/DESIGN.md`, *Event sourcing in Multiverse*.

Multiverse records a Build request. In one history it crashes before transmission. In another Builder accepts and the reply disappears before the crash. The surviving local histories are identical. The grant then expires. Replay cannot distinguish the histories. A new command identity can commission the work twice.

S5 recognises uncertainty but leaves the decisive agreement open. Bind each intended external effect to a durable identity, exact payload and receiving owner before transmission. Specify the receiver's duplicate handling, outcome enquiry and retention guarantees. Where these are unavailable, preserve an unresolved obligation with an accountable person, deadline and escalation route. A late receipt can establish an earlier effect without renewing permission.

Inject both failures, revoke permission and restart through a different branch. Every replay prefix must issue zero live requests. Recover the existing acceptance where supported, reject changed payloads under the same identity and leave unsupported outcomes unresolved. A fresh authorised control must commission work once.

## 3. Critical — Disclosure and private return have different owners

`SERVICES.md`, *Distinguish the owners within S5 and S6*, `specification/requirements/STDO_4.md`, *Moral Calculus* and *First use in Multiverse*, and `build_tenants/main/design/induction/Return.lean`, `Visits` and `Inspection`.

A reviewer reaches the same receipt through two incoming links, shares its named perspective and loses access while a response is outstanding. The response still matches the pane, generation and event. Redisplaying it can disclose withdrawn material. Recovering either visit by selection alone loses the other path.

Keep a private occurrence address with its incoming relationship, history and focus, independently of the renderer's control identifiers. The evidence owner must control each disclosure, including cached responses. The composition owner must justify combined disclosures. Sharing a perspective requires an explicit selection of permitted fields. The working agreement also records missing independent examination, remedy and deadline arrangements for the visit-history example. Withhold the dependent disclosure.

Reverse response order across revocation and restart. An authorised reader must recover both distinct paths in text and canvas. The recipient must acquire neither private trail nor note. The revoked reader must receive only permitted recovery information. Run history must remain unchanged.

## 4. High — A service is a role that can itself be realised

`RETURN.md`, *A concrete interface question*, and `specification/PRODUCT.md`, *Boundary*.

An oil terminal records a meter reading before either of two consuming applications exists. The meter operator owns the observation. Another owner publishes the physical model. The proposed finding-resolution result asks for application, plan, run and branch coordinates. Making those universal forces somebody to invent a run or duplicate the reading under each application.

Give evidence an owner-native identity and interpretation. A model defines meaning. A service contract defines operations, commitments and disclosure rights. A computational realisation implements those operations or performs the underlying work. An application owns its mapping from the reading to its own case. These roles can overlap without acquiring each other's authority.

Have two applications resolve the original reading through different authorised implementations without creating a Multiverse run. Both must cite the same source occurrence. A simulation of that reading must remain distinguishable. Replacing the serving host must leave the model revision intact where its meaning is unchanged.

## 5. High — S1, S3 and S4 leave competing authorities over an application revision

`SERVICES.md`, *Who does what?* and *Proposed transactions to challenge*, and `specification/PRODUCT.md`, *How requirements evolve*.

A project author changes a source pin while an application author binds a calculation checked against the old pin. Both owners successfully check their own prior state. A subsequent request for the current application could combine the new source with the old calculation. Neither local check establishes that combination.

An application is itself a compound world model. Give its owner one authoritative revision containing the selected dependencies, mappings, rules and binding choices. A project can reference it and hold proposed changes. Checking a plan produces evidence against exact inputs. Publication and project adoption remain separate decisions.

Race those changes with a start request. Accept an intact previous revision, an explicitly checked successor or distinct drafts. Reject every unreviewed combination. Rolling back the project must leave application history and outstanding obligations intact.

## 6. High — Exact references do not establish semantic continuity

`SERVICES.md`, *Smallest example to carry across the join*, and `build_tenants/main/design/induction/Return.lean`, `Record` and `Inspection`.

Two runs have the same project, revision, branch name, role, position and event label `P.in`. Their producers differ. The supplied `Scope` cannot distinguish the runs. A row from the wrong run can satisfy the local witness theorem. Separately, a successor can reuse an item identifier after splitting the original subject into two.

Require distinct identities for source revision, semantic subject, invocation, recorded occurrence and placement. Cross-revision continuity, splits and aliases need supported relationships with stated limits. The composition must say which references share work and which represent independent invocations.

Place one occurrence twice, start two identical instances, then introduce the split. Count the shared occurrence once, preserve both independent executions and refuse automatic migration to either successor. Substitute the wrong run's rows and require rejection. The exported selection in `results/shared.json` supplies no evidence for choosing a G7 run.

## 7. High — Confirmed peer positions can describe an impossible combined history

`SERVICES.md`, *Proposed transactions to challenge*, and `build_tenants/main/studies/world-canvas/ARCHITECTURE.md`, *Execution and observation*.

Read the meter at position 7. The meter then records transfer at 8. A second owner records acceptance at position 4 citing transfer 8. Read that acceptance. Both answers are individually confirmed. The pair cannot support a complete account of acceptance and its prerequisites.

Per-peer positions are valuable. The consuming composition must define the dependency, clock, knowledge and coverage conditions for each combined conclusion. A reader may display inconsistent positions with an explicit gap. It must distinguish missing support from evidence of absence and historical knowledge from present permission. Bound traversal through cycles and bind continuations to the reading.

Supply positions 7 and 4, then 8 and 4. The first must withhold the dependent conclusion. The second may support it given sufficient authority and knowledge evidence. Withdraw access between pages and require a safe unresolved result without silently advancing either pin.

## 8. High — Recursive modelling needs a finite basis for reliance

`specification/GOALS.md`, *Epic · Bootstrap Multiverse*, and `specification/proposals/formal-induction/PRODUCT-addition.md`, *Explain and correct Multiverse through itself*.

Generation one changes its receipt interpreter so a recorded request counts as acceptance. It reads generation zero's history and uses that interpretation to establish its own successful commissioning. Pinning the new interpreter's digest preserves the mistake. Requiring another verified model of every verifier indefinitely offers no independent starting point.

Separate relationships describing a system from dependencies used to justify a claim. Name a finite trusted starting point, preserve the original interpretation of events and require explicit evidence for migrations. Permit recursive descriptions while requiring bounded execution and independently grounded assurance. Keep incomplete drafts inspectable.

Have generation zero challenge generation one and generation one prepare generation two. Introduce the altered interpreter and a circular justification. Both must fail to establish acceptance. Earlier evidence, unresolved duties and the working predecessor must remain available.

## What can be established formally

Lean can check reference distinctions, admissible transitions, composition obligations, authority predicates under stated premises, consistency of declared dependencies, replay isolation and bounded recursion. Each formally relied-on model needs its exact declarations, imports and assumptions, including the compound application and applicable computational models.

Host evidence must establish authentic inputs, faithful compilation and adapters, actual permission enforcement, history protection, provider behaviour, private storage isolation and independent remedies. The supplied Lean example explicitly assumes several of these. `results/handoff.json` records a break before the proposed cross-system journey. Its separate canvas control cannot establish that journey.

The pinned RCx agreement supplies working constraints. Installed Method 3.3.6 still governs. Nothing here establishes release, qualification or approval (`specification/requirements/STDO_4.md`, *Check the baseline*).

## What survives and the stronger alternative

Keep independent ownership, immutable selections, local ordering, separate external receipts, bounded observations and private visits.

I would formalise **owner-defined observations and conditional transitions** first. Each owner specifies what it can attest, what it can change, how decisions are recovered and which obligations survive failure. A composition defines the interpretations and conditions for a joint answer. Projects, publications, simulations, Builder work and personal histories specialise those contracts. S1–S6 then describe journeys across them.

This alternative accommodates evidence predating an application, avoids a privileged mesh-wide service and gives recursive modelling a uniform subject. Its cost is more explicit mapping and assurance work. It still cannot manufacture common knowledge or guaranteed recovery from an uncooperative provider.

## The most informative next experiment

Run the two indistinguishable Builder failure histories from finding 2 against a proposed successor of Multiverse, using a controlled Builder substitute. Recover each history through the predecessor and candidate reader, first without a canvas and then through two differently authorised observers.

Require both decompositions to identify every fact used to distinguish the histories, its owner and the authority supporting recovery. Compare external dispatches, unresolved duties, private disclosures and interpretations of prior events. Any dependence on an unstated registry, renderer state or the successor's own assertion of success would be decisive evidence against that decomposition.