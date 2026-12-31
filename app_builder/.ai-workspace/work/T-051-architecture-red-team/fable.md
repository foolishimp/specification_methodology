# Architectural red team of the serving and transaction decomposition

## Decision

Not as written. Use `.ai-workspace/work/T-051/SERVICES.md` as the basis for the owner table and the commit rule, and do not yet formalise S2, S5 or S6 on it. Findings 1 to 4 must be settled before any reliance. I found one intrinsic contradiction, six missing contracts and one ordinary choice. Severity is high wherever a live binding or a second owner is involved, and low for single-owner local simulation, which is all the evidence covers.

## Assumptions and evidence gaps

I read only the packet and executed nothing. Linked tickets, requirement files, conformance cases and `STDO.Common` were not supplied, so nothing here relies on them. The files under `results/` record one local browser case with no second owner, and all three members share the revision label `mv.return.2`. SERVICES.md reports that the existing comparison breaks before the first authored copy, so its first acceptance test has not passed. No evidence exercises a live binding, a revocation or a restart across owners. `build_tenants/main/design/induction/Return.lean` is a partial example whose header leaves scope, completeness, current rights and snapshot fidelity to the host. My counterexamples are constructed, not observed.

## Findings, ranked by likely harm

### 1. Live authority can fork, and an unknown outcome has no contract at the provider

Missing contract. SERVICES.md, "Proposed transactions to challenge" (S5) and "Distinguish the owners within S5 and S6" (S5b), with `build_tenants/main/design/DESIGN.md`, "Event sourcing in Multiverse".

In the oil terminal, a live run requests release of a shipment at position 20. The provider accepts and the reply is lost. Nothing says whether a fork inherits the live binding. The operator forks at position 19 and retries under a new command identity, so the provider releases twice. In a variant the grant is withdrawn while the outcome is unknown. Reconciliation is a fresh request that needs current permission, so the run is stuck with no duty holder or deadline.

Repair. Derive effect identity from provider, external subject and intent, so it survives retries and forks. Let at most one branch hold live capability, with every fork simulated until authority transfers with no open outcome. Give the originator a narrow right to learn the fate of its own request, with a named duty holder and finite deadline.

Test. Lose the reply, fork, retry on both branches, then withdraw the grant. Expect one provider effect, one explicit refusal and one recovered receipt.

### 2. Current permission cannot govern what a consumer already holds and replays

Intrinsic contradiction, removable only by narrowing one rule. SERVICES.md S6 says current permission controls every disclosure. DESIGN.md rebuilds views from history and proposes that replay emits zero live requests. `specification/PRODUCT.md`, "Ownership and lifetime", keeps authored work readable.

Owner A revokes R's access to A@3. R's project pins A@3, R's run history holds values derived from it, and R's private trail, as in `results/before.json`, stores item identifiers and relationship labels. R replays offline and sees everything. If replay must instead ask A, reproducibility depends on A's availability and consent. R's own evidence can then vanish by another party's decision, against the duty in `specification/requirements/STDO_4.md` to preserve evidence and recourse.

Repair. Limit the rule to fresh disclosure by an owner. Add retention terms to each S3 pin stating what survives revocation, from nothing through digests and derived results to a full copy. Where nothing survives, private addresses must be opaque handles.

Test. Revoke, then replay offline, resume and export. Every visible field must trace to a retention term. The count of fields without one must be zero.

### 3. Identity lacks a real subject, an owner scope, an instance and an occurrence

Missing contract. SERVICES.md, "Smallest example to carry across the join". Return.lean, `Record.eventId` and `other_scope`.

In the second domain a shipment exists before any run. The deal model defines its test, a meter provider holds the real reading and a Play run simulates it. The "keep separate" table has no row for the shipment, and S6a addresses instance, branch and event under a pinned definition, none of which a meter has. Nobody owns the link saying a simulated event stands for the real reading.

In the Lean example `eventId` fixes the namespace `Multiverse.G7` and omits owner and run. Two equal-input runs collide, one local ID from two owners collides, and by `other_scope` nothing carries a subject across a revision. In before.json the item `binding` is visited twice with no occurrence identity.

Repair. Define six identity sorts with named owners, covering definition, subject, lineage across revisions, instance, placement and rendering. The composition owns each stands-for link.

Test. Use two owners with one local ID, two equal-input runs, one subject placed twice and one successor revision. All references stay distinct, and the subject crosses the revision only through a declared lineage link.

### 4. A reading across owners has no type, and corrections do not travel

Missing contract. SERVICES.md S2 and S6a. `build_tenants/main/studies/world-canvas/ARCHITECTURE.md`, "Execution and observation".

Run Y consumes run X's output at X position 10. X's owner appends a correction at position 15. X cannot know its consumers, and Y replays faithfully from the old value. A viewer shows both at confirmed positions and reports a first difference that is an artefact. A permission change between two S2 pages also yields a slice that never existed.

Repair. Every cross-owner answer carries a vector of owner, position, permission epoch and knowledge time. Each consumed input records its producer position and a correction watermark. A changed epoch ends the continuation explicitly. A common cut exists only where a model declares the clock relationship.

Test. Correct X after Y consumed it. Y's result must show a superseded basis until rechecked, and the torn page sequence must be refused.

### 5. The read-side join and three mesh-wide indexes have no owner

Missing contract hiding a central service. SERVICES.md, "Who does what?". `.ai-workspace/work/T-051/actions.txt` MV06, MV17 and MV20. PRODUCT.md, "Boundary". ARCHITECTURE.md, "Three independent decisions".

ARCHITECTURE.md named a reader and bounded projections. The proposal's table drops both. Affected consumers need a reverse index that the dependency rule forbids any model to hold. Discovery by behaviour needs a catalogue. A bounded spatial region, grouped under S2, needs project placement, so a publisher's read would depend on layout. If A retires A@3 while a consumer sits in a private project, any answer of "no affected consumers" is false.

Repair. Name each index owner with declared coverage and position. Treat anything outside coverage as unknown. Move spatial windows to a Multiverse projection read and keep S2 free of coordinates.

Test. Retire a revision with an unregistered consumer. The answer must state its coverage bound, and S2 must answer with no placement data.

### 6. Model, service and realisation collapse in the only formal artefact

Missing contract. Return.lean, header and `main`. SERVICES.md, opening claim. `.ai-workspace/work/T-051/RETURN.md`, "A concrete interface question".

The file is labelled model revision `mv.return.2`, yet it holds JSON decoding and an executable `main`, and `follow` writes the view name `systems` into the destination. Changing how the programme reads input changes the exact input an S1 receipt binds, so a change of host looks like a change of model, against RETURN.md. The publisher row also lets a service expose operations, yet no transaction covers evaluating one. Two implementations with different rounding could answer one "read" differently.

Repair. State which bytes a definition revision covers, excluding input, output and view names. Identify each realisation separately. Keep computed values out of S2, and route evaluation through S5a with its realisation named.

Test. Change `main` alone. The definition identity must not move, and an S2 answer must contain no computed value.

### 7. Self-application has no base case and mixes levels

Missing contract. RETURN.md, same heading. `specification/proposals/formal-induction/PRODUCT-addition.md`. STDO_4.md, "First use in Multiverse".

The construction "applies recursively" without the stopping rule that PRODUCT.md demands of repeated work. The S2 contract is itself a model, so resolving it through S2 is circular. When Multiverse is the subject, a pane that follows its own visit records changes what it observes, so the rule that inspecting cannot advance the run fails at that level. Generation n checks generation n+1, and a receipt bound to a tool digest regresses with no declared trusted base. The first example also rests on a disclosure the working contract says to withhold.

Repair. Publish a bootstrap contract resolvable from files by digest. Require a well-founded reliance order ending in named trusted components. Record observation one level above its subject.

Test. Cold start with no service and resolve the S2 contract. Follow your own visit stream without moving and count appended records. Expect zero.

### 8. S6 is not effect-free as grouped

Ordinary grouping choice with an isolation consequence. actions.txt MV03, MV04 and MV18. `results/shared.json` and before.json.

S6 may change only a visit or sharing record. The grouping places proxy proposals, feedback that drives revisions and retirement of a shared perspective there. The observed formats keep shared views and the private trail inside project documents with one identity. Focus addresses embed display labels, so renaming a relationship breaks Back.

Repair. Move proposals and feedback to S3 or S5 requests. Store private visits apart from the project and address them by occurrence.

Test. Rename a relationship and retire a shared view. Another observer's Back must still land exactly.

## Lean and host evidence

Lean can check reference injectivity, lineage laws, a single live capability across forks, zero live requests on every replay prefix, idempotent command handling, visit transitions that cannot emit commands, projection as a function of permitted rows alone and well-foundedness of a finite reliance graph. Host evidence is needed for authentication, current rights, completeness of disclosed rows, durable intent before dispatch, provider deduplication, clocks, deletion, timing leaks, the strength of 16-character stamps, human duties and deadlines, and agreement between compiled code and the definitions.

## What survives

The commit rule is sound and is the proposal's best idea. A transaction ends where a named owner can commit and answer for it. No single success indicator spans owners, compensation is a new authorised action, a saved reference conveys no permission, and S5 is split by who can confirm. The table presumes no topology. Transport, storage and code placement remain ordinary choices.

## Alternative

Decompose by owner record instead of service role. Each owner offers two operations, a request that returns a receipt or refusal and a bounded read at a position under presented authority. Traversal, projection and comparison become pure functions over vectors of positions. Under the same criteria it gives one identity scheme, one failure story and cleaner Lean targets, and it removes the S2 and S6a duplication in actions.txt. It is weaker for human procedures and for visits that should leave no trace, and it does not resolve finding 2. I would formalise this kernel first and keep S1 to S6 as profiles over it.

## Next experiment

Run the oil case with two owners holding separate records and grants, a simulated provider that loses replies and one revocation. Correct one upstream value, fork after the lost reply, replay offline and return from two observers. Count provider effects, stale results shown as confirmed, fields shown without a retention term and colliding references. One run discriminates findings 1 to 4.