# What crosses the boundary between a world model and Multiverse?

**Multiverse working proposal · 30 December 2026 · Service contracts open**

[Feature register](../../../FEATURES.md) · [Observed handoff](README.md) · [Current Product boundary](../../../specification/PRODUCT.md#boundary) · [STDO working agreement](../../../specification/requirements/STDO_4.md)

A person selects a receipt in one view, tries a different process in another and asks where the difference came from. A rich viewer can draw all three states. It needs a way to name the same subject in each system, to ask what was visible, and to find out which system has actually recorded a change.

**The world model describes what a result means. Its service gives a consumer access to it. A computational realisation describes how an operation produces that result.** The same operation can have a simulation, a local calculation, a human procedure and a binding to an operating system. Each has its own evidence, cost, permitted effects and failure modes.

## Who does what?

| Responsibility | What it supplies | What stays with its owner |
|---|---|---|
| STDO world model builder and tools | Constitution, general model construction, verification, composition, evolution, computational calculus and Moral Calculus | Reusable rules, declarations and checks. A successful check by itself cannot publish a revision or commission work. |
| World model publisher and service | A named model, exact revisions, relationships, operations, evidence, policy and supported reads. A publisher can expose authorised operations through one or more implementations. | Model meaning, disclosure, publication and the decision to accept a change. Each mesh peer retains these rights. |
| Computational realisations | Bind a declared operation to a procedure, algorithm, engine or live provider, with explicit inputs, outputs, effects and limits. | The selected performer and its actual authority. A relationship to another model does not select an implementation. |
| Multiverse service | Workspaces, selected model revisions, explicit cross-model mappings, placements, proposed applications and the references needed to resume an investigation | Project revisions and application choices. The composition owner answers for a mapping across peers. |
| Multiverse simulation engines and authorised bindings | Separate instances of a pinned App Definition. Record commands, observations, costs, branches and outcomes. | A simulation owns its simulated effects. An external provider confirms its own effects. Each run has an ordering authority. |
| Multiverse viewer, HUDs and personal history | Multiple observers, panels and renderers over the mesh. Personal overlays, selections, focus, camera and return paths. A proxy requests an action through the person's current authority. | Local navigation and preferences. Rendering, asking for another projection or recovering a place cannot start work. |

These are responsibilities. They can share a process. We have not chosen a deployment topology, transport or a Product to ship the reusable serving implementation. STDO Builder executes governed software work. The world model construction tools have a different job. The existing World Builder and App Builder experiences can both call those tools.

## How the parts compose

```mermaid
flowchart LR
  T[STDO builder and verification tools] -->|construct and check| W[World model revisions]
  W --> S[World model services]
  S <-->|declared peer relationships| P[Other model services]
  S -->|permitted revisions and contracts| M[Multiverse service]
  C[Computational realisations] -->|explicit bindings| A[App Definition]
  M -->|composition and selected revisions| A
  A --> E[Simulation instance]
  A --> L[Authorised live binding]
  S -->|formal| V[Independent viewers and HUDs]
  M -->|placements and mappings| V
  E -->|simulated| V
  L -->|observed| V
```

An operation may be visible from two places. The placements can have separate zoom levels, paths and HUDs. They can refer to one execution. Two independently started instances must remain distinguishable even if every input is equal. A route to a peer never imports its authority.

## Proposed transactions to challenge

The names describe behaviour. Wire formats and ownership of the shared implementation are open. Bind each request to the owning context, subject and intended revision. On a write also identify the operation, caller, authority, expected prior state and retry identity. A saved reference conveys no permission.

| Boundary | Ask and receive | What may change together | Decisive challenge |
|---|---|---|---|
| S1 · Publish a model | Check a candidate against its base, named peers, declarations, assumptions and unresolved obligations. Request publication from its owner. | The owner records a new immutable revision and its publication outcome. Bind the check receipt to the exact input, tool digest, dependency revisions, assumptions and result. Existing consumer selections stay pinned. | Race two changes against the same base. Show the conflict or an explicitly reconciled revision. A draft with a missing Lean definition remains visible as incomplete. |
| S2 · Serve a mesh | Resolve a definition revision, read its declared relationships or supporting evidence and ask for a bounded slice. Return exact source coordinates, interpretation, permission-safe gaps and a continuation bound to that reading. | A read changes no model, application or run. Retain a position for each peer unless an explicit composition establishes a common reading. | Hide a peer, change permissions between pages, revisit a cycle and present the same local ID from two owners. Never silently advance a pinned reader. |
| S3 · Change a project | Select, advance or roll back a project pin, place a reference, author a copy or bind a connection. Return the project revision, provenance and unchanged source pins. | The Multiverse project owner records one project change. A change to a source model requires a separate request to its owner. | Place one object twice, edit an independent copy and compare all three after reconnect. A source must remain unchanged on refusal. |
| S4 · Bind computation | Select a realisation by its input and result contract, mode, ordering, clock, cost, requirements and allowed effects. Return a checked plan with its unresolved choices. | The application owner records the selected bindings at a named revision. Choosing a plan cannot start an instance. | Substitute a live sender for a simulator of the same type. A matching type alone cannot admit it. Change a provider and recheck affected consumers. |
| S5 · Execute and reconcile | Start from an accepted plan or request a change at a branch position. Recover the outcome by command identity if a reply is lost. | A run owner commits its ordered events and command outcome locally. An external commitment has a separate receipt from its owner. | Repeat an identical request, reuse its ID with different inputs, interrupt after external acceptance and remove a grant. An unknown outcome requires reconciliation before another effect. |
| S6 · Observe and return | Ask for the evidence behind a finding or for changes after a position. Resume through a private address or explicitly shared perspective. | Only the observer's visit or explicit sharing record changes. Current permission controls every disclosure. | Switch projects, restart, remove one revision or revoke one observer. Restore the exact supported place or explain the unresolved address within permitted disclosure. Never re-execute. |

### Distinguish the owners within S5 and S6

| Request | Who can confirm it? | What comes back? |
|---|---|---|
| S5a · Simulate | The selected engine's run owner | Instance, branch, event position and simulated outcome. It cannot confirm a real effect. |
| S5b · Act on a real system | The authorised operating provider | Its acceptance, refusal or unresolved outcome for the exact effect. The Multiverse service retains its request independently. |
| S5c · Commission software work | The authorised STDO Builder workflow | A work identity and recorded disposition. Multiverse can request and inspect delivery. Only the Builder workflow can advance its own work. |
| S6a · Read an instance's history | The run owner or its authorised reader, including the actual telemetry provider for a bound system | Resolve the finding to the instance, branch and event under the pinned definition. Return the permitted observation, effective and knowledge times, support, confirmed position and next cursor, or an explicit unresolved result. Refuse a cursor from another branch or revoked scope. |
| S6b · Return to a visit | The viewer's private history owner | Occurrence, incoming edge, Back stack, keyboard focus and framing. Returning can request a new S6a read. It cannot revive authority or issue an S5 command. |

S2 traverses published definitions and evidence about the model. S6a traverses observations of an instance. Each can refer to the other by an explicit relationship. A reader that has only a reference to a definition must leave the observation unresolved. A camera movement, opening a local HUD or switching a skin is normally local to S6b. The feature index groups these actions with observation for review and does not require an RPC for navigation. Selecting or adopting a different source revision is a consumer decision under S3. S1 publishes a revision for consideration.

A transaction ends where the named owner can commit and answer for its result. Across owners retain the request, each receipt, correlation and any outstanding obligation. One participant may finish while another is waiting or has refused. A single success indicator requires an explicit agreement covering every required result. Compensation is a new authorised action. Rewinding a simulation or a camera is no remedy for a real commitment.

## Smallest example to carry across the join

The [two visits](results/before.json) select `mv.record / mv.return.2 / corrected`. The [named view](results/shared.json) carries that selection and a chosen list perspective at 150%. Neither field identifies a G7 execution. A person can read `P.in` in the [evidence](../../../specification/proposals/formal-induction/evidence/cases.json). A service needs a typed relationship from the finding to the exact observation. It should not guess that link from text.

| Keep separate | Example from the investigation |
|---|---|
| Definition | The publisher, model and immutable definition revision. `mv.return.2` identifies a review projection. The G7 model revision must be resolved independently of its run. |
| Computation | The application revision, selected algorithm or rule, binding, plan, and simulation or live mode. Reject an absent binding instead of selecting a convenient engine. |
| Observation | `G7.trade@2`, run `run-51/hard@1`, branch `main`, selected event `P.in` at the record inspector's 17:32 New York reading. Record effective time, knowledge time, provenance and the result or absence separately. |
| Visit | Project revision, occurrence, incoming link, private Back stack, kept items, camera and focus. A named view can explicitly include framing. It excludes the private trail and note. |
| Authority | Resolve afresh at the provider. A saved role is historical context. An identity in a file cannot authenticate the next reader. |

**First acceptance test.** From the selected finding resolve a permitted observation without running anything. Create a project-local copy, bind a simulated alternative, issue one run command and record its receipt. After restart compare the two branches from two viewpoints. Back must restore the original finding and incoming connection. With access removed, keep only permitted recovery information. Count original mutations, duplicate effects and leaked private fields. All three counts must be zero. The existing [T-051](../../tickets/backlog/T-051-investigation-continuity.md) comparison reaches a break before the first authored copy for this subject.

## Existing work and the remaining decision

[The Product](../../../specification/PRODUCT.md#boundary) already separates model contracts from implementations. [Event sourcing](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse) covers Multiverse histories. [World Canvas](../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#execution-and-observation) describes ordered commands, retries and bounded observations. [T-042](../../tickets/backlog/T-042-project-exchange.md) examines preserved meaning, [T-043](../../tickets/backlog/T-043-second-calculus-consumer.md) the computational binding and [T-038](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) the authoring reader.

What remains is to agree the observable interface and commit owner at each crossing, beginning with S2 and S6. The open choice is where reusable serving code should live. Keep the contract usable without a Multiverse renderer. A new host, storage technology, transport or service deployment is outside this comparison.
