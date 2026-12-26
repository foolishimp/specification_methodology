# T-030 ordered simulation proposal

The exact coordinator Writer grant admits this bounded design-to-tested-code proposal on baseline 9bcbc0579c1a6df4e4d5a002d3801530eeedce70e9cab8cbb9fb7a1af9a18204. The shared T-030 ticket owns scope; this copy's RETURN.md carries results. Product urn:stdo:product-definition:stdo-app-builder, installed stdo://releases/v3.3.5/, manifest 7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4 verified. Re-entry is design_reframe under existing event sourcing and PLAY. No change to Goals, Intent, Product or requirements is proposed. Independent QA and adoption remain pending.

## Obligations and domain

REQ-FLOW-002 and REQ-RUN-001/002, T-030, CONTRACT.md and TIME.md require one ordered owner history, explicit clock mapping, cause-closed prefixes, evidence-based decisions, immutable corrections and independent forks. The module consumes declared plan, owner commands or actual history; it reads no files, peers, fixture names, oracle or services. Existing time.ts supplies verified calendar conversion. Existing schedule/resource modules have unrelated queue semantics and dependencies; queue assumptions remain descriptive milliseconds, with no conversion into valuation minutes.

Plan contains pinned protocol, calls, policy, channels, clocks and durations. History contains pinned inputs, owner commands and ordered events. Events cite inputs or earlier events. Required, available, admitted and consumed are independent flags. The owner-only command API is a local capability; it is not authentication for remote clients. Replay exposes simulated knowledge and is not a permission grant: platform must authorize real callers separately.

## Sequence and state

createRun -> immutable RunState -> stepRun (one next minute, complete causal phase order) -> done. simulate repeatedly invokes the same step. A transition discovers enabled work from actual prior events; no future event is installed as evidence. At a minute: work/recording/desk, supplied then derived receipts and admissions, seal, decision, packet, correction. Receipt pairs are listed in receipt order, supplied first on ties. A ready decision cites actual consumption. Seal is a real event, never inferred from a timeout. Waiting first decides at the cutoff and can become ready only when required admissions exist. Hard close never reopens.

restorePrefix validates then copies actual records through a position, marks incomplete coverage and removes later commands/inputs; it neither runs nor repairs history. replay uses only those records and the explicit role knowledge rule. Missing evidence holds outcomes; invalid causes reject import. Observed histories share this validator and knowledge projection without executable domain-specific rules. Corrections append against an existing event, preserving its effective time and the original decision. forkRun accepts only a changed delivery before any delivery fact, carries the actual prefix into a new branch and derives only the affected future using the same transition. Other interventions need an owning design extension.

## Design evaluation before implementation

The smallest carrier set is Plan, RunState and History; no parallel simulator, global cache or clock subscription is necessary. Pure functions return copies; no environmental effects exist. One transition owns event generation, one validator owns history invariants and one knowledge predicate serves replay and decision evidence. Step state can be JSON-round-tripped, dropping every derived index. Bounded single-call inbox/1 and immutable observed/1 are explicit limits. Reject unsupported clock maps, mismatched declarations, unknown commands and missing causes rather than guessing. Current costMinutes is the declared once-per-call workload cost, not incremental billing; readers do not allocate work.

The preimplementation test specification covers hard/wait/withheld, exact cutoff ordering, 16:59 late delivery, custom obligations/owners, stepped restart, actual prefix replay, missing seal/cause refusals, correction, fork, three readers, invalid mapping/binding/version and the five observed oil clock stops. The guide's real adapter checker separately varies declared inputs under isolated loading. Tests precede code; their initial failure is retained in evidence. This is Writer design evaluation for a local proposal, not independent assessment or Product acceptance.

## Boundary ontology and three views

The ontology slice derives from the assigned CONTRACT.md History and decisions and T-030, preserving the parent Product's event-sourcing ownership. It is a proposed implementation of that assigned boundary, not a new policy authority. Ontology and design acceptance at Product promotion remain reserved; this return supplies a provisional local candidate and Writer evaluation.

| Entity / relationship | Cardinality and invariant | Lifecycle / authority |
|---|---|---|
| Plan → Protocol | One executable inbox/1 protocol; operation, required roles, channels and pins agree with the plan | Declared by model/application producer; simulation validates, never substitutes |
| Plan → Call | Exactly one scheduled call; references do not multiply cost | Owner starts once; cost equals declared compute workload |
| RunState → History | One history per state; every step returns a new state | Owner command capability only; done is bounded coverage, not acceptance |
| History → Input, Event | Distinct IDs, contiguous order, nondecreasing occurrence; each cause resolves to input or earlier event | Events append; correction is a new event, never replacement |
| Receipt → Admission → Consumption | Actual mapped receipt; selected policy; all required admissions before consumption | Simulated inbox owner; optional receipt can remain unused |
| Seal → Decision | Seal follows cutoff receipts; a partial assertion without seal cannot establish exclusion | Sealing policy only; blocked never reopens |
| Prefix → Projection | Source records through a known position; participant facts require known time | Read-only caller, with actual grant enforcement delegated to platform |
| Prefix → Fork | New branch with the same retained events and changed future delivery | Explicit owner intervention, strictly after retained position |

```mermaid
classDiagram
 class Plan {
  <<authoritative>>
  +trial
  +branch
  +declaredDurations
 }
 class Protocol {
  <<subordinate>>
  +policy
  +channels
  +pinnedInputs
 }
 class RunState {
  +stepRun()
  +done
 }
 class History {
  <<authoritative>>
  +restorePrefix()
  +appendCorrection()
  +forkRun()
 }
 class Input {
  <<subordinate>>
  +id
  +source
 }
 class Event {
  <<subordinate>>
  +id
  +order
  +clock
  +causes
 }
 class Projection {
  <<downstream>>
  +replay()
  +supportedDecision
 }
 Plan "1" *-- "1" Protocol
 RunState "1" --> "1" Plan
 RunState "1" *-- "1" History
 History "1" *-- "0..*" Input
 History "1" *-- "0..*" Event
 Event --> Input : cause
 Event --> Event : earlier cause
 History --> Projection : permitted knowledge
 History --> History : prefix or explicit delivery fork
```

```mermaid
sequenceDiagram
 actor Owner
 participant Plan
 participant RunState
 participant History
 actor Reader
 participant Projection
 Owner->>Plan: bind protocol, command and bounded horizon
 Plan->>RunState: createRun after declaration validation
 loop next timestamp until horizon
  Owner->>RunState: stepRun (or simulate's same fold)
  RunState->>History: append work and mapped receipts
  RunState->>History: admit, seal if selected, decide from evidence
  History-->>RunState: ordered facts, blocked/waiting/ready
 end
 Reader->>History: restorePrefix(position), actual records only
 History->>Projection: replay(role, position, known)
 Projection-->>Reader: supported facts or unresolved assertion
 opt amendment
  Owner->>History: appendCorrection against existing target
 end
 opt alternate delivery
  Owner->>History: forkRun with retained prefix and new branch
  History-->>RunState: retained events, future derived by same step
 end
```

```mermaid
stateDiagram-v2
 [*] --> Validating: owner createRun or history import
 Validating --> Refused: missing binding, invalid clock, cause or order
 Validating --> Running: valid owner run
 Validating --> Readable: valid observed history or prefix
 Running --> Running: owner stepRun at next timestamp
 Running --> Blocked: hard seal with missing required admission
 Running --> Waiting: cutoff under waiting rule
 Running --> Ready: all required admissions at cutoff
 Waiting --> Ready: later required admission
 Blocked --> Complete: owner reaches covered horizon
 Waiting --> Complete: owner reaches covered horizon, still waiting
 Ready --> Complete: append packet then finish coverage
 Complete --> Corrected: owner appendCorrection
 Readable --> Readable: reader restorePrefix or replay, no effects
 Readable --> Unresolved: missing seal supports only a recorded assertion
 Complete --> Readable: replay
 Corrected --> Readable: replay original or corrected position
 Readable --> Running: owner delivery fork before delivery
 Refused --> [*]
```

| Function family | Derivation and admitted domain | Realisation / composition |
|---|---|---|
| Event production | inbox/1 transition, one call, fixed phase order | createRun, stepRun; simulate is only a fold of stepRun |
| Cause and identity validation | Actual branch records, no prediction evidence | validateHistory, typed inbox validation, observed/1 structural validation |
| Knowledge | event occurrence, explicit known time, selected role | knownAt/visibleAt shared by inbox evidence and replay |
| Prefix and amendment | Preserve original events and append-only correction | restorePrefix and appendCorrection return copies |
| Scenario intervention | Delivery change after recorded position only | forkRun binds retained timing to original plan and reuses stepRun |
| Clock arithmetic | Declared UTC minute mapping and dated cutoff | Consume existing time.ts; no local/queue/UTC guess |
| General authoring, authorization, services | Outside assigned boundary | Deferred to model/platform owners or excluded live effects |

The effect algebra is empty: all functions transform supplied JSON into fresh JSON or throw. Temporary maps and arrays establish no additional authority and do not survive a call. The sequence's owner denotes an already authorized local capability; this module deliberately supplies no authentication. All participant projection results require the platform's real-caller grant check before disclosure.

| Axiom | Ontology evidence | Authority | Domain evidence | Sequence evidence | State evidence | Native enforcement | Admission/compiler enforcement | Writer verdict | Gap owner |
|---|---|---|---|---|---|---|---|---|---|
| Ordered, cause-closed immutable history | Input/Event invariants | T-030, REQ-RUN-002 | History composition | append phases | append-only lifecycle | types plus copies | validateHistory, negative controls | pass in bounded tests | Independent QA |
| No guessed clock mapping | Protocol clocks | REQ-FLOW-002 | Event.clock | binding validation | refusal | integer coordinates | UTC/calendar round trip; observed cross-clock refusal | pass in tested coordinates | New mappings deferred |
| Requirement differs from evidence and use | Receipt/admission/consumption | selected policy | Protocol policy | receipt before seal and decision | blocked/waiting/ready | distinct InputState fields | typed cause/policy checks | pass in bounded tests | Models integration |
| Replay cannot execute or allocate | Prefix/projection | REQ-RUN-001/002 | downstream projection | replay only | Readable self-transition | no I/O dependencies | immutable input comparison, three readers | pass in tests | Platform grants |
| Correction differs from another rule | Amendment and fork | T-030 | new event/new branch | separate commands | corrected/readable | fixed rule, append-only | source/target and prefix binding | pass in tests | Other interventions deferred |
| Product acceptance independent of proposal | All local outputs | exact Writer grant | no acceptance entity | local return only | no release state | no service/Git imports | helper scope check | pass for local return | Coordinator/Jim |
| UI, probabilistic/live execution | Outside ontology slice | assignment exclusions | absent | absent | absent | no such dependencies | not applicable | not_applicable | Separate tickets |

Computational projection: IDs key temporary maps; source order is an immutable array. Inbox state is a fold over its actual earlier events. The supported inbox workload has one call, two input roles and at most 13 events including one correction. A step's bounded causal phase loop permits at most 32 iterations; this is an implementation guard above that workload, not a new domain permission. Prefix validation and evidence scans are quadratic in event count; repeated validated stepping can be cubic over a whole run, with no large-history performance claim. Observed histories are read-only and have no execution schedule. Existing time conversion is consumed; unrelated resource scheduling remains separate because it has different units and lifecycle. There is no duplicate case-specific simulator.

Self-review expanded the evidence after implementation: missing-seal partial assertions now retain recorded state with unresolved support; restart/fork bind timings and input sources to the supplied plan; distinct local clocks cannot be silently joined. The failing and repaired tests are in evidence/hardening-before.log and evidence/hardening-after.log. These are Writer checks, not independent QA or design-gate acceptance.
