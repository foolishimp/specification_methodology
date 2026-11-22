/**
 * Where the work stands, and the registry (REQ-ALG-012, REQ-GRAPH-005). The
 * flow gathers the board on main, the tickets' branches, for each active
 * ticket the record of the last reading a run made of its checkout, with when
 * it was made (C14; D74, D170), the files each ticket changed (C13: main
 * against its branch, or what its merge brought) and one fold of the event log
 * (C10), and hands them to `stands`. So what an active ticket waits on is as
 * that reading found it, and says so. It gathers no checkout, so it runs no
 * check and makes no identity of a file; the identities of the graph's
 * declarations, made with the graph from their text (D168), touch no index,
 * and its git calls read lines and commits alone, so it writes no index of
 * git's (D76). It writes nothing. Each command begins with `open` and refuses
 * a graph that is not `well_formed` (design, CALCULUS.md section 5).
 *
 * @uses C3 C4 C8 C10 C13 C14 C17
 * @is REQ-FLOW-001 REQ-ALG-012 REQ-GRAPH-005
 */
import { listing, type Listed } from "../graph/registry.js"
import { logStep, startOfLog, stands, type Standing, type TicketView } from "../algorithms/stands.js"
import type { Reason } from "../algorithms/well_formed.js"
import { decide, each, end, using } from "../kit/calculus.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { EventLog } from "../services/log.js"
import type { Flow } from "../services/services.js"
import { logOf } from "./events.js"
import { boardOf, checkoutOf, lineOf, LINES, nodes, open, openWorkspace, recordIn, type Fault, type Opened, type Workspace } from "./workspace.js"

const PREFIX = lineOf("")

type OpenRefused = Exclude<Opened, { readonly root: string }>
type View = readonly [string, TicketView]

/** `open`, then main judged `well_formed`, then `then` on the workspace. */
const opening = <A>(folder: string, then: (ws: Workspace) => Flow<A, Fault>): Flow<A | OpenRefused | { readonly refused: readonly Reason[] }, Fault> =>
  decide(open(folder), (opened): Flow<A | OpenRefused | { readonly refused: readonly Reason[] }, Fault> =>
    "refused" in opened ? end(opened) : decide(openWorkspace(opened.root, opened.main, opened.within), (ws): Flow<A | { readonly refused: readonly Reason[] }, Fault> => ("refused" in ws ? end(ws) : then(ws))))

export const show = (folder: string): Flow<Standing | OpenRefused | { readonly refused: readonly Reason[] }, Fault> =>
  opening(folder, (ws): Flow<Standing, Fault> => {
    const { root, main } = ws
    return using(Git, (git) =>
      using(Files, (files) =>
        using(EventLog, (log) =>
          decide(boardOf(root), (board) =>
            decide(git.linesNamed(root, [LINES]), (lines) => {
              const branches = lines.filter((b) => b.startsWith(PREFIX)).map((b) => b.slice(PREFIX.length))
              const active = each(board.active, (t): Flow<View, Fault> => {
                const checkout = checkoutOf(root, t.name, ws.within)
                return decide(branches.includes(t.name) ? files.exists(checkout) : end(false), (has) =>
                  decide(has ? recordIn(checkout) : end(undefined), (reading) =>
                    decide(has ? git.changedLines(root, `${main}...${lineOf(t.name)}`) : end([]), (changes) =>
                      end<View>([t.name, { ...(reading === undefined ? {} : { snapshot: reading.snapshot, read: reading.read }), changes }]))))
              })
              return decide(git.mergesOn(root, main), (merges) =>
                decide(active, (activeViews) =>
                  decide(each(board.done, (t): Flow<View, Fault> =>
                    decide(branches.includes(t.name) ? git.tipOf(root, lineOf(t.name)) : end(undefined), (tip) => {
                      const merge = tip === undefined ? undefined : merges.find((m) => m.parents[1] === tip)
                      const first = merge?.parents[0]
                      return decide(merge === undefined || first === undefined ? end([]) : git.changedLines(root, first, merge.commit), (changes) => end<View>([t.name, { changes }]))
                    })), (doneViews) =>
                    decide(log.fold(logOf(root), startOfLog(), logStep), (logged) =>
                      end({ ...stands({ graph: ws.graph, board, branches, views: new Map<string, TicketView>([...activeViews, ...doneViews]), ...(logged === undefined ? {} : { log: logged }) }), within: ws.within })))))
            })))))
  })

/** The registry of the governing graph: each graph function by name, with the nodes it writes, what it rests on and what it is for. */
export const registryOf = (folder: string): Flow<readonly Listed[] | OpenRefused | { readonly refused: readonly Reason[] }, Fault> =>
  opening(folder, (ws) => end(listing(ws.graph.registry, nodes(ws))))
