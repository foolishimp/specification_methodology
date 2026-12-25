# Multiverse simulation capabilities

This local example separates the Builder experiment into six importable JavaScript modules. It runs without a host, desktop, network or installed package dependencies. The game and MCP workspace are separate consumers.

## Run a check

Use Node 24 in a trusted export. Run `shasum -a 256 -c SHA256SUMS` against the supplied checksums. An archive owner can change its contents and checksums together. Obtain the expected digest separately before relying on another person's export.

- **Replay only.** Run `node check.mjs --example`. Replay gets a small table of expected events from `example.json`. This exercises storage, branching and reconstruction independently of scheduling.
- **Complete set.** Run `node check.mjs`. The same check uses both queue runners and both displays. The original withholds an answer. The branch accepts at tick 3, and B becomes eligible at tick 6. The check reopens the runs after each rollback. No ticket starts.
- **One selected module.** Import the named file from your own local test. Only a selection containing replay includes the example checker. Each selected module can be copied without its siblings.

## Choose a capability

| Module | Public operation | Boundary |
|---|---|---|
| `compose.mjs` | `setupPlan({slots:1,bound:24})` | Returns a `queue/1` plan for the retained Builder revision. Accepts one or two slots and 1 to 64 events. |
| `replay.mjs` | `create(plan,runner)`, `append(run,choice,[runner])`, `fork(run,tick)`, `difference(left,right)`, `restore(data,plan,[runner])` | Owns immutable `simulation/1` prefixes. Restore checks imported data against an independently supplied plan and exact runner. |
| `queue-1.mjs` | `implementation`, `next(run,choice)` | Returns one event or refuses a disabled choice. A trusted caller supplies the runner to replay. |
| `queue-2.mjs` | Same, plus `diagnose(run)` | Adds a remaining event budget. Domain events stay unchanged. |
| `view-1.mjs` | `view(run,tick)` | Read a verified event prefix without invoking a runner. |
| `view-2.mjs` | Same | Adds spare slots. Both views accept either runner's verified output. |

For example, save this alongside a complete export as a new `.mjs` file and run it with Node.

```js
import {setupPlan} from './compose.mjs'
import * as runner from './queue-1.mjs'
import {create,append} from './replay.mjs'
import {view} from './view-2.mjs'

const plan=setupPlan({slots:2,bound:24})
const run=append(create(plan,runner),'step',[runner])
console.log(view(run).eligible) // true
```

## Check a change

Read `modules.json` for the public exports, contributing source hashes and built module digests. A queue implementation identity in a saved run covers its rule sources. The separate module digest covers the bundled JavaScript. Preserve the earlier module and its matching record. Test a proposed replacement in a copy. Keep the other modules fixed. Check the comparison again after rolling back.

These examples cover compatible changes to diagnostics and spare capacity. A rate such as starts per hour needs different rules. Never substitute a new meaning under an existing plan or runner identity. The data files and checks confer no approval or publication authority.
