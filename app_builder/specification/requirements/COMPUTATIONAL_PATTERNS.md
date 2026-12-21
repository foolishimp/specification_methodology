# Manifest of computational patterns and algorithms

The [computational calculus world model](../PRODUCT.md#the-computational-calculus) owns this proposed manifest. An app author selects a named entry at an exact model revision and supplies business functions or other patterns as arguments.

## When a composition is lawful

Check the terms inherited from every selected entry and the conditions for this use. Apply [typed composition and refinement](../../STDO_ANSWERS.md#when-can-peer-operations-compose). For identity, associativity, effects and conservation of authority, apply the relevant laws in DESIGN_MODULE, Atomic functions and higher-order composition. A failed condition rules out that choice. Missing evidence leaves the choice open with the gap visible.

## Proposed entries

Higher-order patterns combine simpler entries. For example, a stream can apply `map` to incoming data. The UX Method supplies the foundational UI patterns. Tool and library examples leave the implementation open. Listing an entry grants no approval and establishes no runtime support.

| Family | Pattern or algorithm | Check for this use | Source |
|---|---|---|---|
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
