/**
 * Where the work stands, and the registry (REQ-ALG-012, REQ-GRAPH-005). The
 * flow gathers the board on main, the tickets' branches, for each active
 * ticket the record of the snapshot the last run gathered of its checkout
 * (C14; D74), the files each ticket changed (C13: main against its branch, or
 * what its merge brought) and one fold of the event log (C10), and hands them
 * to `stands`. It gathers no checkout, so it runs no check and makes no
 * identity, and its git calls read lines and commits alone, so it writes no
 * index of git's (D76). It writes nothing.
 *
 * @uses C3 C4 C8 C10 C13 C14
 * @is REQ-FLOW-001 REQ-ALG-012 REQ-GRAPH-005
 */
import * as Effect from "effect/Effect"
import type { Entry } from "../graph/registry.js"
import type { Snapshot } from "../algorithms/facts.js"
import { logStep, startOfLog, stands, type Standing, type TicketView } from "../algorithms/stands.js"
import type { Reason } from "../algorithms/well_formed.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { EventLog } from "../services/log.js"
import type { Flow } from "../services/services.js"
import { logOf } from "./events.js"
import { at, boardOf, checkoutOf, lineOf, LINES, openWorkspace, PLACES, snapshotOf, type Fault } from "./workspace.js"

const PREFIX = lineOf("")

/** The snapshot the last run gathered of a checkout; none where there is no record, or reading refuses it. */
const recordIn = (checkout: string): Flow<Snapshot | undefined> =>
  Effect.gen(function*() {
    const written = yield* (yield* Files).read(at(checkout, PLACES.snapshot))
    return written === undefined ? undefined : snapshotOf(written)
  })

export const show = (root: string, main: string): Flow<Standing | { readonly refused: readonly Reason[] }, Fault> =>
  Effect.gen(function*() {
    const opened = yield* openWorkspace(root, main)
    if ("refused" in opened) return opened
    const ws = opened
    const git = yield* Git
    const files = yield* Files
    const board = yield* boardOf(root)
    const branches = (yield* git.linesNamed(root, [LINES])).filter((b) => b.startsWith(PREFIX)).map((b) => b.slice(PREFIX.length))
    const merges = yield* git.mergesOn(root, main)
    const views = new Map<string, TicketView>()
    for (const t of board.active) {
      const checkout = checkoutOf(root, t.name)
      const has = branches.includes(t.name) && (yield* files.exists(checkout))
      const snapshot = has ? yield* recordIn(checkout) : undefined
      const changes = has ? yield* git.changedLines(root, `${main}...${lineOf(t.name)}`) : []
      views.set(t.name, { ...(snapshot === undefined ? {} : { snapshot }), changes })
    }
    for (const t of board.done) {
      const tip = branches.includes(t.name) ? yield* git.tipOf(root, lineOf(t.name)) : undefined
      const merge = tip === undefined ? undefined : merges.find((m) => m.parents[1] === tip)
      const first = merge?.parents[0]
      const changes = merge === undefined || first === undefined ? [] : yield* git.changedLines(root, first, merge.commit)
      views.set(t.name, { changes })
    }
    const log = yield* (yield* EventLog).fold(logOf(root), startOfLog(), logStep)
    return stands({ graph: ws.graph, board, branches, views, ...(log === undefined ? {} : { log }) })
  })

/** The registry of the governing graph: each graph function by name, with what it needs, produces and is for. */
export const registryOf = (root: string, main: string): Flow<readonly Entry[] | { readonly refused: readonly Reason[] }, Fault> =>
  Effect.gen(function*() {
    const opened = yield* openWorkspace(root, main)
    return "refused" in opened ? opened : opened.graph.registry.entries
  })
