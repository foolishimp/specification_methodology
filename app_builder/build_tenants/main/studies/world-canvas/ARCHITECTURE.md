# One canvas over independent simulations

**Proposed architecture for [T-037](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#experience-baseline).** A project can grow beyond the memory of its viewer. Each viewport asks for a bounded observation. Panning a building out of sight or closing the last viewport leaves the run policy unchanged. An independently hosted run can continue with zero viewers.

In Harbour Works, frame the oil terminal so the wind farm is off screen. The meter still supplies power cost. Zoom out to see the site, zoom in to inspect the charge or pin an earlier run beside the current one. Each action changes the question being asked. Only an explicit edit and a new run can test a different meter value.

## Three independent decisions

| Decision | Owner | What can change independently |
|---|---|---|
| What exists and what executes? | Project and application runtime | Model revisions, instances, bindings, inputs, branches, clocks and run policy |
| What am I observing? | Each viewport and its authorised reader | Subject, perspective, refinement, position in history, extent, resolution and refresh rate |
| Where does the work happen? | Deployment of each capability | In-process adapter, local worker or service, remote service or a mix |

The [world model interface](../../../../specification/PRODUCT.md#boundary) supplies operations, relationships, time and evidence. The application binds those capabilities. Keep cameras, tiles, subscriptions, cloud providers and rendering code outside the models. A [simulated EC2 stack](../../../../specification/PRODUCT.md#simulate-an-application-on-alternative-stacks) can run on a laptop. A simulation of a laptop can run in the cloud.

```mermaid
flowchart TB
  subgraph Client["Canvas or sidecar"]
    Controls["Author and run controls"]
    Views["World · Systems · Timeline"]
  end
  subgraph Backend["Capabilities placed locally or remotely"]
    Project["Project revisions and layout"]
    Run["Run owner and execution workers"]
    History["Committed events and checkpoints"]
    Reader["Authorised reads and indexes"]
    Projection["Bounded projections"]
  end
  Controls -->|edit or connect| Project
  Controls -->|explicit run command| Run
  Project -->|pinned composition| Run
  Run -->|commit| History
  Project -->|structure and placement| Reader
  History -->|confirmed position| Reader
  Views -->|window and budget| Reader
  Reader -->|permitted slice| Projection
  Projection -->|snapshot or changes| Views
```

### Execution and observation

**Commands.** Give each run and branch one logical owner for ordering and committing changes. Accept a command with a unique identity, the expected revision or position and appropriate authority. A retry returns the recorded outcome or a conflict. Scale independent runs separately. Split work within a run only when the computation preserves dependencies, clocks, ordering, cost and effect identity. Two references to one operation still count once. Two independent instances still have distinct identities. A tile boundary has no meaning for execution.

**Observation.** Derive rebuildable indexes from [project revisions and committed history](../../design/DESIGN.md#event-sourcing-in-multiverse). Accept a read before the first run using the structure alone. For a running application, resolve “latest” to a confirmed branch position. Preserve the effective time, knowledge time and standpoint separately. A historical pane can stay pinned while a linked pane follows updates. Separate applications can have different clocks. Show the confirmed position for each unless the composition defines a common cut.

**Placement.** Give commands, reads and projections separate versioned interfaces. A local worker can handle the first read adapter. A separate local process can keep a run alive after the browser closes. A cloud deployment can place execution and indexes near the data and send only authorised results. Keep transport interchangeable, require an explicit choice before sending project data off the machine and never switch run owners on a network timeout. A local in-page demo lives only as long as its page. [MCP interchange](../../design/MCP.md#workspace-interchange) and the standalone browser are clients of these capabilities. Neither host owns simulation time.

## What a viewport requests

| Perspective | Bounded query | When detail exceeds the budget |
|---|---|---|
| World | Intersect the visible area and a small margin with indexed tiles at the requested scale | Return site summaries and boundary connections. Fit all uses authorised bounds and summaries. |
| Systems | Expand a selected subject along named relationships with limits on depth, nodes and edges | Collapse remaining groups and offer a continuation. Show a permitted off-screen dependency as a reference. |
| Timeline | Read a lane range and a time or step interval at the displayed resolution | Return indexed time buckets. Preserve selectable decision and closure markers or indicate where to drill in. |
| Inspector | Resolve a selected identity at the same position | Page evidence and inputs. Preserve selection even if its tile is evicted. |

Treat a viewport as a bounded question, including when all the machines occupy one pixel. Apply access and knowledge rules **before** counting, summarising or exposing connections. Distinguish a summary from an exact result. Missing evidence stays unknown. Panning through history moves the visible interval independently of the selected event.

1. **Subscribe.** Send a request identity, generation, subject and revision, optional run and branch, position, perspective, window and limits. Keep private focus and navigation trails local. Bind the caller’s current grant at the reader. Use coarse tile addresses where exact camera coordinates are unnecessary.
2. **Return a snapshot.** Identify the answered question, confirmed position and coverage. Limit bytes, visible items, links, work and update frequency. Use indexed summaries or an explicit partial answer when a limit is reached. Never send the whole project for the browser to filter.
3. **Follow changes.** Send bounded changes tied to a known base and next position. Cancel superseded requests. Reject wrong generations, stale grants and crossed answers before display. On a gap, refetch a snapshot. Mark lag visibly while the last answer remains permitted. Clear withdrawn data. An overloaded reader can skip presentation frames and resynchronise without dropping simulation events.
4. **Bound the whole client.** Share a finite memory, bandwidth and rendering budget across panes, pending replies, cached tiles and prefetch. Evict unused detail and reduce background refresh first. Share cached answers only for matching questions, positions and access. Bound search, project lists, save and reopen too. A full export is an explicit separate operation.

The scaling target is a fixed client working set for a fixed display budget as the project grows. Execution cost follows actual work. Storage and indexing follow retained history. A dense graph or high update rate can require coarser answers. More backend capacity cannot guarantee unlimited exact detail at interactive latency.

## Existing tools to reuse

**Start with the existing React controls and Node.js evaluator.** Run the evaluator in a separately hosted [Node process](https://nodejs.org/api/child_process.html) with [workers](https://nodejs.org/api/worker_threads.html) for CPU work as needed. Put the first spatial index beside it. Test the same request and reply contract locally and across a network boundary. Keep the self-contained offline preview for small examples.

| Capability | First candidate | Integration boundary |
|---|---|---|
| Find visible objects | [SQLite R*Tree](https://sqlite.org/rtree.html) locally, [PostgreSQL with PostGIS](https://postgis.net/documentation/faq/spatial-indexes/) for a shared database if needed | Query authorised rectangles at a layout revision. Index crossing wires as well as buildings. Precompute summaries at several scales. |
| Render the world | [deck.gl TileLayer](https://deck.gl/docs/api-reference/geo-layers/tile-layer) and [multiple views](https://deck.gl/docs/developer-guide/views) | Supports arbitrary Cartesian coordinates. Test top-down and an [orthographic orbit camera](https://deck.gl/docs/api-reference/core/orbit-view) for isometric views. Cap request concurrency and cache bytes. Return tile byte lengths. Keep accessible controls and inspectors in React. |
| Edit a mechanism | [React Flow](https://reactflow.dev/api-reference/react-flow) | Supply only a bounded subgraph. Route connection gestures to the application’s binding checks. Visible-element rendering alone still needs a bounded input. |
| Scroll through time | [TanStack Virtual](https://tanstack.com/virtual/latest/docs/introduction) | Virtualise the visible lanes and columns. Query only their interval. Multiverse determines calendar boundaries and preserves the selected event. |
| Distribute changes | Start with the local reader. Consider [NATS JetStream](https://docs.nats.io/concepts/jetstream) when independent services need durable delivery. | Consumers can replay from a position and receive duplicates. Deduplicate by event identity. Keep branch history and knowledge time under the run owner. |

These are replaceable implementations behind capability interfaces. The only new tool exercised here is SQLite. Introduce a renderer when a measured scene needs it. Keep one run owner even when the reader, projection and renderer use different hosts.

**Game servers worth comparing.** [Colyseus](https://docs.colyseus.io/scalability) distributes rooms across processes, with each room on one process. Its [StateView guidance](https://docs.colyseus.io/state/view) cautions against relying on that filter for large datasets. [SpacetimeDB views](https://spacetimedb.com/docs/functions/views/) support server-side subscriptions. For multiple subscriptions to the same view with different arguments, the client cache combines rows and callbacks do not identify the originating arguments. Test pinned and live panes for isolation before considering either as the reader.

### Local index check

The installed Node.js 24.7.0 runtime supplied SQLite 3.50.4 with R*Tree enabled. The Node binding emitted an experimental warning. Using the four Harbour Works building rectangles and the initial camera, the query returned the same four identities after adding 100,000 off-screen rectangles. Placing another 100,000 inside the window yielded 100,004 matches. A budget of 32 plus one extra row signalled the need for a summary. The extra row is a test choice. Never display an arbitrary truncated set as the whole answer.

<details>
<summary>Reproduce the in-memory index check from this study directory</summary>

The columns give indexed rectangles, independently counted matches, rows returned by the capped query and the requested level of detail. The full count is a test oracle only. This measures result sizes on synthetic placements. It does not measure latency, build summaries, enforce grants or integrate the index into the renderer.

```sh
node --input-type=module <<'JS'
import {DatabaseSync} from 'node:sqlite'
import {harbour} from './workspace.mjs'
import assert from 'node:assert/strict'
const db = new DatabaseSync(':memory:')
db.exec('CREATE VIRTUAL TABLE bounds USING rtree(id, x0, x1, y0, y1)')
const put = db.prepare('INSERT INTO bounds VALUES (?, ?, ?, ?, ?)')
const units = harbour().apps.flatMap(a => a.units)
let count = 0
function add({x, y}, dx) {
  put.run(++count, x+dx-130, x+dx+130, y-144, y+89)
}
const sql = 'SELECT id FROM bounds WHERE x0 <= ? AND x1 >= ? AND y0 <= ? AND y1 >= ?'
const window = [430, -430, 290, -290]
const read = db.prepare(sql+' LIMIT 33')
const exact = db.prepare('SELECT count(*) AS n FROM ('+sql+')')
function check(expected) {
  const ids = read.all(...window).map(row => row.id)
  assert.equal(exact.get(...window).n, expected)
  assert.equal(ids.length, Math.min(33, expected))
  if (expected === 4) assert.deepEqual(ids.sort(), [1, 2, 3, 4])
  console.log(count, expected, ids.length, ids.length > 32 ? 'summary needed' : 'detail')
}
for (const u of units) add(u, 0)
check(4)
for (const gap of [10000, 0]) {
  db.exec('BEGIN')
  for (let i = 1; i <= 50000; i++) for (const u of units.slice(0, 2)) add(u, i*gap)
  db.exec('COMMIT')
  check(gap ? 4 : 100004)
}
db.close()
JS
```

</details>

## Evidence and next proof

The [current workspace](workspace.mjs) holds the project and calls [the evaluator](candidate/machine.ts) directly. [Board and Timeline](board.jsx) enumerate all buildings and all lane-by-step cells respectively. The camera has no map edges, but the renderer still processes distant buildings.

With the initial Harbour Works camera held fixed, adding 0, 10 and 100 distant two-building copies produced **4, 24 and 204 building controls**. Stacking all 100 copies directly on the terminal also produced 204 controls. All four cases produced 36 timeline cells and the same 18-step trace. This measures initial static markup only. Browser timings, memory and remote capacity remain unmeasured.

<details>
<summary>Reproduce the counts from this study directory</summary>

Use the main tenant’s installed dependencies. This probe uses the default 860 × 580 view before layout effects. The columns give copy count, horizontal spacing, building controls, timeline cells, runs and steps.

```sh
../../node_modules/.bin/esbuild --bundle --platform=node --format=esm --packages=external '--external:*.ts' --jsx=automatic --loader=jsx <<'JS' | NODE_ENV=production node --input-type=module
import {renderToStaticMarkup as render} from 'react-dom/server'
import {Board, Timeline} from './board.jsx'
import {fresh, harbour, step} from './workspace.mjs'
import {duplicate} from './candidate/machine.ts'
import {deepStrictEqual} from 'node:assert'
const reference = step(fresh(harbour()), {type:'run'}).project.runs[0].trace
for (const [n, spacing] of [[0, 0], [10, 10000], [100, 10000], [100, 0]]) {
  const p = harbour()
  for (let i = 1; i <= n; i++)
    p.apps.push(duplicate(p.apps[0], 'remote'+i, 'Remote '+i, spacing*i, 0))
  const s = step(fresh(p), {type:'run'})
  const board = render(<Board s={s} tools={{}}/>)
  const time = render(<Timeline s={s}/>)
  deepStrictEqual(s.project.runs[0].trace, reference)
  console.log(n, spacing, board.match(/data-unit=/g)?.length, time.match(/class="cell/g)?.length,
    s.project.runs.length, s.project.runs[0].trace.steps.length)
}
JS
```

</details>

The [earlier reader and worker checks](../one-world-play/process.test.mjs) exercise isolated reads, lost authority and late replies in the trade study. The canvas still needs its own integration. Its ordered trace and 64-operation application limit remain in place.

**First implementation slice.** Keep the existing evaluator as a reference. Put one Harbour Works run behind a local process and serve two windows from indexed, authorised observations. Compare by [the same replay rules](../../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) before trying a remote adapter.

- Repeat the distant-copy test. Require the four visible controls to stay fixed. Check transferred bytes, resident records, render work and reader visits so a full scan hidden behind clipping fails. Repeat with all copies at the same location and demand a bounded summary.
- Move the wind farm out of view. Keep one pane pinned, pan the other and close both. With identical commands and inputs, compare committed history, result and simulated cost against a run with zero readers. Reconnect to the same run without issuing Run again.
- Flood, delay, reorder and interrupt updates. Change grants mid-request. Verify bounded queues, explicit lag, safe resynchronisation and no disclosure. Run the same contract checks over a process boundary before any cloud trial.
