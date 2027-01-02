# What STDO Builder contributes to the computational calculus

**One traversal can express three distinct decisions.** Builder also shows where sharing would change behaviour. A fold can process log entries. Appending each entry whole remains a separate obligation. These [World Builder observations](specification/requirements/MODELS.md#req-model-001-discover-and-inspect) suggest candidates for the [Multiverse manifest](specification/requirements/COMPUTATIONAL_PATTERNS.md). They grant no permission to build with a new pattern.

## What we examined

Builder governs work on a mutable workspace under its own [intent](../builder/specification/INTENT.md#guard-rails). These findings apply only to the repository source under `builder/build_tenants/typescript/` at Git tree `bcff72dde511e641189af6f246a837516039bc5e`.

Run `node app_builder/scripts/inspect_builder_calculus.mjs` from the repository root with Node 24 and the tenant’s existing dependencies. The [script](scripts/inspect_builder_calculus.mjs) checks both the TypeScript and enclosing Builder trees, reads declarations and calls five pure kit modules. It starts no Builder work.

Builder’s [prescribed set](../builder/build_tenants/typescript/design/COMPUTATIONAL_ALGORITHMS.md#1-the-prescribed-set) and [bind](../builder/build_tenants/typescript/design/COMPUTATIONAL_ALGORITHMS.md#2-the-bind) name 17 algorithms and six helpers. Across 65 TypeScript modules under `src/`, each entry has one `@carries` declaration. Forty-four modules declare 204 distinct module and entry pairs through `@uses`. The script lists each path. Declarations alone establish neither runtime frequency nor unique implementation.

## Three decisions from one fold

Walk the inputs in order. Give each item and the current state to a step that either continues with new state or stops with a result. Only exhaustion calls the finish function.

| Builder operation under `src/kit/` | State and step | Stop or finish |
|---|---|---|
| C3 · [`all`](../builder/build_tenants/typescript/src/kit/three_valued.ts) | Start at yes. Remember any no. | Stop on cannot, even after a no. Otherwise return the state. |
| C8 · [`firstMatch`](../builder/build_tenants/typescript/src/kit/first_match.ts) | Carry the input through rules in priority order. | Stop with the first matching rule’s result. Call the fallback only if none matches. |
| H2 · [`firstByName`](../builder/build_tenants/typescript/src/kit/order_by_name.ts) | Start empty. Keep the earliest name, replacing it only when a name comes before it. | Keep the first item on a tie. An empty input yields no item. `byName` still needs a full sort. |

The script compared lists of length zero through six. All 1,093 three-valued cases matched results and visits, 127 Boolean rule lists matched calls and fallback, and 1,093 name lists over a, b and c matched item identity. These finite checks assume pure decisions. Reordering rules or returning early on no would change answers.

In [`take_up`](../builder/build_tenants/typescript/src/algorithms/take_up.ts), C8 chooses between eligible ticket pools and H2 selects within the chosen pool. Builder owns the [ticket priorities in REQ-ALG-010](../builder/specification/requirements/ALGORITHMS.md) and [active limit](../builder/specification/requirements/PARAMETERS.md#req-param-001-the-scale-the-product-is-built-for). A global minimum could put a backlog ticket ahead of an active one.

## What else can be shared

The [combinators](../builder/build_tenants/typescript/design/CALCULUS.md#2-the-combinators) overlap the prescribed set. K1 composes pure functions. K2 wraps a computation with C4, K3 uses C3 and K4 uses C8. [C17](../builder/build_tenants/typescript/src/kit/calculus.ts) supplies K5 ordered effects (`sequence`, `each`), K6 branching (`decide`, `outcome`), K7 repetition and K8 a held action.

| Source entries | Reusable work and limits |
|---|---|
| [C1](../builder/build_tenants/typescript/src/kit/content_addressing.ts), [C2](../builder/build_tenants/typescript/src/kit/map_difference.ts), [C4](../builder/build_tenants/typescript/src/kit/memo.ts) | Feed C1 content identities to C2’s two ordered map scans or C4’s memo key. Reuse a result only when the key covers every input and the computation is stable. Reading files remains an effect. |
| [C5](../builder/build_tenants/typescript/src/kit/term_recursion.ts), [C6](../builder/build_tenants/typescript/src/kit/name_resolution.ts), [C7](../builder/build_tenants/typescript/src/kit/dependency_order.ts) | C5 folds a tree from its leaves and preserves nesting until a lawful rewrite. C6 follows named references and detects cycles. C7 chooses ready items in declared order. An unknown name and a blocked dependency need different explanations. |
| [C9](../builder/build_tenants/typescript/src/kit/bounded_loop.ts), [C11](../builder/build_tenants/typescript/src/kit/exclusive_hold.ts), C17 | K7 `repeat` uses C9’s bound and optional falling measure. K8 `held` uses C11’s exclusive hold during the action. The hold must end if its process dies. |
| [C10](../builder/build_tenants/typescript/src/kit/append_only_log.ts), [C12](../builder/build_tenants/typescript/src/kit/supervised_child.ts), [C13](../builder/build_tenants/typescript/src/kit/three_way_merge.ts), [C15](../builder/build_tenants/typescript/src/kit/create_if_absent.ts), [C16](../builder/build_tenants/typescript/src/kit/clock.ts) | C10 folds complete entries in order. Keep append, process supervision, three-way merge, creation only when absent and clock reads as distinct external operations. Each needs its own failure and recovery rules. |
| [C14](../builder/build_tenants/typescript/src/kit/lossless_encoding.ts), [H1](../builder/build_tenants/typescript/src/kit/place_containment.ts), [H3](../builder/build_tenants/typescript/src/kit/white_space.ts), [H4](../builder/build_tenants/typescript/src/kit/pattern_search.ts) | C14 binds a schema to reading and writing. H1 tests path boundaries and H3 tests whitespace. H4 searches for all matches in order. Retain the path and text rules as parameters. |
| [H5](../builder/build_tenants/typescript/src/kit/field_lines.ts), [H6](../builder/build_tenants/typescript/src/kit/path_in_command.ts) | Fold field lines to keep the last value or collect all occurrences. Map command arguments to substitute a path, or expand one argument to several. Builder supplies the field grammar and placeholders. |

## Findings and checks

Paths below start at [`src/`](../builder/build_tenants/typescript/src/) with `.ts` omitted.

| Observation | What to check before sharing |
|---|---|
| Five copies of `folderOf` in `kit/append_only_log`, `kit/create_if_absent`, `kit/exclusive_hold`, `services/files` and `services/stand_in` return an empty string for `/x`. `flows/context.folderOf` and `flows/setup.parentOf` return `/`. | Specify the permitted paths and compare `/x`, `x` and `a/x` before sharing a parent operation. Whether a caller receives `/x` is unknown. |
| `kit/content_addressing` and `kit/three_way_merge` repeat the same seven Git settings in `clean` and the same NUL splitter `parts`. | Share the base [configuration](specification/requirements/COMPUTATIONAL_PATTERNS.md#configuration-across-projects). Compare the resulting environments, including index overrides and the merge module’s own author and editor settings. |
| `flows/question` repeats `names` with `flows/show` and `pathsAt` with `flows/step`. `flows/gather`, `flows/merge` and `algorithms/trespass` retest equality already covered by H1 `covers`. | Resolve known and missing names on the same graph. Test equality, a child path and a sibling with a common prefix. |
| `flows/run` reads settings for `run` and `releaseRefused`. | Change the recorded release between reads. A fresh read can be essential when the workspace changes. |

**C14 · Equality and configuration.** In [`lossless_encoding.ts`](../builder/build_tenants/typescript/src/kit/lossless_encoding.ts), reversing insertion order for keys a and b preserves the bytes from `write` for `record`, as in the [fixed-field test](../builder/build_tenants/typescript/tests/kit.test.ts). Both `names(text)` and `names(list(text))` yield different bytes despite deeply equal decoded values. The latter is the shape of `agents` in [`SettingsShape`](../builder/build_tenants/typescript/src/flows/workspace.ts), where `agentFor` looks up a command by name. Decide whether key order carries meaning. Under unordered map equality, the single written form promised by C14 fails this example. Production impact remains unknown.

**C7 · Cost and coverage.** [`ordered`](../builder/build_tenants/typescript/src/kit/dependency_order.ts) scans the remaining producers inside its search for a ready item. In a reversed chain each item produces its own number. All except zero need their predecessor. The order was correct. With `k` items left, the blocked items alone make `1 + … + (k − 1)` producer calls. This exceeds the [declared single pass per selection](../builder/build_tenants/typescript/design/COMPUTATIONAL_ALGORITHMS.md#5-how-the-parameters-are-met).

| Items | Calls to `needs` | Calls to `produces` |
|---|---|---|
| 32 | 528 | 5,921 |
| 64 | 2,080 | 45,633 |
| 200 | 20,100 | 1,353,001 |

These counts measure calls only. Compare an index of remaining producers against the original order, including ties, cycles and items waiting on cycles. The [Two kinds of term](../builder/build_tenants/typescript/design/CALCULUS.md#1-two-kinds-of-term) table omits C7 although [the flows](../builder/build_tenants/typescript/design/CALCULUS.md#5-the-flows-as-effect-terms) use it. Reconcile the table with the prescribed set before relying on it as a complete classification.
