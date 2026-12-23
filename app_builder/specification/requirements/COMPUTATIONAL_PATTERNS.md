# Manifest of computational patterns and algorithms

The [computational calculus world model](../PRODUCT.md#the-computational-calculus) owns this proposed manifest. An app build may use only the computational patterns and algorithms permitted by the selected revision. The author selects a named entry and supplies business functions, parameters or other permitted patterns as arguments.

[Observations from STDO Builder](../../BUILDER_CALCULUS.md) suggest candidates for review. Their use in Builder grants no standing in this manifest.

## When a composition is lawful

Each specialisation preserves inherited constraints and narrows the choice. The application must satisfy every applicable layer. Teams choose implementation details within the latitude those layers allow. A proposal outside those limits goes to the shared rule owner. [Drafts can expose conflicts and missing evidence](APPLICATION.md#req-compute-002-compare-realisations) while the affected build stays blocked.

**Principles** · [Typed composition](../../STDO_ANSWERS.md#when-can-peer-operations-compose) · AXIOMATIC_CALCULUS, AC-007 Constraint and refusal · AXIOMATIC_CALCULUS, AC-008 Explicit latitude · ACTIVATION, Refinement

For identity, associativity, effects and conservation of authority, see DESIGN_MODULE, Atomic functions and higher-order composition.

## Proposed entries

Higher-order patterns combine simpler entries. For example, a stream can apply `map` to incoming data. The UX Method supplies the foundational UI patterns. Tool and library examples leave the implementation open. Listing an entry grants no approval and establishes no runtime support.

| Family | Pattern or algorithm | Check for this use | Source |
|---|---|---|---|
| Application | Configuration | Resolve and validate settings through the same shared operation in every module. Each project chooses its keys and values. | [Multiverse example](#configuration-across-projects) |
| Function | `map` | Return one result per input in the original order. | [Standard Prelude](https://www.haskell.org/onlinereport/haskell2010/haskellch9.html) |
| Function | `filter` | Keep only items satisfying the predicate. Check that the application permits every omission. | [Standard Prelude](https://www.haskell.org/onlinereport/haskell2010/haskellch9.html) |
| Function | `fold` | Choose a starting value and traversal order. Check associativity before regrouping a reduction. | [Standard Prelude](https://www.haskell.org/onlinereport/haskell2010/haskellch9.html) |
| Data | Functional reactive stream | Compose functions over successive events. Distinguish an open stream, completion and error. | [ReactiveX contract](https://reactivex.io/documentation/contract.html) |
| Data | Batch processing | Here a batch specialises the functional reactive stream to finite input with an explicit end. A terminal stream error fails the batch. An open stream leaves it unfinished. | [Beam, Size and boundedness](https://beam.apache.org/documentation/programming-guide/) |
| Cache management | Cache-aside | Load a miss from the source. Reuse a hit only within the agreed freshness limit. | [Cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) |
| Cache management | Least recently used (LRU) eviction | When space runs out, evict the least recently used entry. A recent read proves nothing about freshness. | [LRU cache](https://docs.python.org/3/library/functools.html#functools.lru_cache) |
| Security | Single sign-on (SSO) | Each app verifies identity from a shared sign-in. Successful sign-in grants no business approval. | [OpenID Connect](https://openid.net/specs/openid-connect-core-1_0.html) |
| UI | Typed `Msg`, `Update` and `View` | A pure update takes a message and state and returns new state and commands. The view depends only on state. | UX, Process model |
| UI | Commands and subscriptions | The runtime interprets commands and subscriptions. Outcomes return as typed messages. | UX, Effect membrane |
| UI | Message replay | Replay the recorded messages from the initial state. Recover the same final state and ordered commands without repeating external actions. | UX, Msg-replay proof |

In the [G7 batch](TRADE.md#apply-a-computational-model), `map(calculatePayable)` keeps a result for each confirmation, including a missing price. Using `filter` to drop unpriced confirmations would break that obligation.

## UX interaction calculus

Multiverse proposes this specialisation of the shared calculus for [both workspaces](../PRODUCT.md#one-canvas-for-both-workspaces). The STDO UX Method supplies the UI patterns above. Each interaction names its typed context, the receiver that can handle it, the admissible action and its possible outcomes.

- **Sequence.** Continue when a typed result satisfies the next action’s input. Recheck access, target revision and premises. Stop if any are stale. Resolve an [unknown outcome](UX.md#req-ux-002-recover-interrupted-actions) against evidence for that request before retrying or continuing dependent work.
- **Choice.** Offer only permitted alternatives. If “open the delivery” has two matches, ask which one. Cancelling before dispatch leaves both unchanged.
- **Queue.** Show the receiver, target revision and order of each planned action. Moving focus leaves the target fixed. Holding Shift while selecting could append an action alongside a named, accessible control. Queuing grants no permission to execute.
- **Return.** Back restores a visit. Undo changes a draft. Reversing an external consequence requires a separate authorised action. Rewind changes playback time. Branch tries a different future and preserves the original.

**Check.** Select a [Multiverse upgrade or a disputed oil adjustment](../../examples/self-evolution/SOURCES.md#explore-the-proposal), inspect its evidence and compare alternatives. Expect the same alternatives across routes within each case and zero submissions. [Replay each route’s own typed messages](UX.md#req-ux-004-prove-interaction-behaviour) and check its exact final state and ordered commands. The view shows a proposed plan. An event records what was observed. Permission to execute still comes from the responsible owner.

The governing clauses are UX, Product truth and admitted carriers, State transitions, Effect membrane, Msg-replay proof and Accessibility minimum.

## From a proof of concept to a pattern

Use the [sidecar](../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md) as the first case. Record successful and interrupted runs against an exact revision. Compress repeated operations into a typed expression with explicit arguments. Keep the bindings that reconstruct each case, including equalities between identities, ordering, authority, effects, terminal outcomes and resource bounds. A shorter account that loses an observable difference fails.

Match each operation against the selected manifest first. Show which existing pattern, specialisation or composition accounts for it and which obligations remain with the application. Challenge the closest match with a counterexample. Replay each expansion against the original observations without repeating effects. Give any unexplained behaviour, its evidence and a distinguishing test to the pattern owner before proposing an extension. Frequency or a shared name alone proves no equivalence.

## Configuration across projects

In this example, a trade project sets a price source and an energy project sets a sampling interval. Modules in both projects use the same Configuration revision. A project value takes precedence over a default. The shared operation validates the chosen value. A module that uses its own lookup order to favour the default breaks the rule.

Suppose the pattern owner refactors validation into a separate function. [Trace all direct and indirect consumers](COMPOSITION.md#req-compose-006-govern-nested-changes) of the old revision through modules and compositions to affected applications, runs and reviews. Compare each application revision with a copy using the new pattern. Each author can [keep an available pin or migrate a copy](MODELS.md#req-model-004-keep-consumer-choices-explicit). Preserve the original pins and evidence, repeat affected checks and review the change before deployment.
