/**
 * A run (REQ-FLOW-003): it works on one ticket and goes on without the user
 * until it ends, in exactly one of four ways, which are its typed results:
 * the work is done, it waits for the user, it has stopped, or it was refused
 * before any step.
 *
 * A graph that is not `well_formed` is refused, and what is not yet committed
 * on main is committed. `take_up` gives the ticket; the run holds it (C11),
 * pulls it if it lies in the backlog, and takes main into its branch (C13).
 * Then, in the ticket's checkout, the steps are made on the governing graph
 * (`steps`: C7, under C9). When no vector may run, `done` is asked; yes merges
 * the ticket. The run
 * reads the workspace and never the event log; where the log is missing it
 * says so and starts one.
 *
 * At its outermost bound a run turns every fault it meets into an ending, so
 * its type fails with nothing (D75): refused where no step has started, and
 * stopped, naming the step's vector, where one has. The why says what failed
 * and what the user does next, and the ending is logged as every other is;
 * where the fault is in writing the log, the log holds nothing of it.
 *
 * Every ending of a run in which a session failed names where what that
 * session printed is kept (D81).
 *
 * @uses C3 C4 C5 C6 C7 C8 C9 C11 C13 C14 C16
 * @is REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005 REQ-FLOW-008
 */
import * as Effect from "effect/Effect"
import { done, type SaysNo } from "../algorithms/done.js"
import type { Board } from "../algorithms/facts.js"
import { now } from "../kit/clock.js"
import { take_up } from "../algorithms/take_up.js"
import { Git } from "../services/git.js"
import { Hold } from "../services/hold.js"
import type { Flow } from "../services/services.js"
import { commitOf, committed } from "./commit.js"
import { logFound, logOf, note } from "./events.js"
import { gather, hereOf } from "./gather.js"
import { mergeIntoMain, takeMainIn } from "./merge.js"
import { steps, type Ending, type RunState } from "./step.js"
import { move, writeSimplest } from "./ticket.js"
import { boardOf, checkoutOf, checkoutPlace, holdOf, laneOfTicket, lineOf, openWorkspace, ticketPath, type Fault, type Workspace } from "./workspace.js"

/** The limit on active tickets while REQ-FLOW-009 is not in force (REQ-PARAM-001). */
const LIMIT = 1

export type { Ending }

export interface Ran {
  readonly ending: Ending
  /** Said when the event log was not found and a new one was started. */
  readonly logStarted: boolean
  /** Where what each session that failed in this run printed is kept, from the workspace's folder, once each; its ending names them (D81). */
  readonly printed: readonly string[]
}

const saysNoText = (saysNo: readonly SaysNo[]): readonly string[] =>
  saysNo.flatMap((s) => s.outcomes.map((o) => `${s.vector}: ${o.name}`))

/** Where a run is: the ticket it took up, and the vector of the step under way or of the last step made. */
interface At {
  ticket?: string
  vector?: string
}

/** What a fault says in plain words: what failed, then what the user does next. */
const faultWhy = (root: string, fault: Fault): string => {
  const first = fault._tag === "GitRefused" ? (fault.why.split("\n")[0] ?? "") : ""
  const what = fault._tag === "GitRefused"
    ? `git refused: ${first.endsWith(".") ? first.slice(0, -1) : first}`
    : `the workspace cannot be read or written at ${fault._tag === "FileRefused" ? fault.path : logOf(root)}`
  return `${what}. Put right what it names, then start a run again`
}

/** The ending a fault gives: refused where no step has started, and stopped, naming the step's vector, where one has. */
const faultEnding = (root: string, fault: Fault, at: At): Ending => {
  const why = faultWhy(root, fault)
  return at.ticket !== undefined && at.vector !== undefined
    ? { ending: "stopped", ticket: at.ticket, vector: at.vector, why }
    : { ending: "refused", why: "fault", fault: why }
}

/** Works on the ticket in its checkout until the run ends. */
const work = (ws: Workspace, ticket: string, run: string, at: At, failed: string[]): Flow<Ending, Fault> =>
  Effect.gen(function*() {
    const checkout = checkoutOf(ws.root, ticket)
    const git = yield* Git
    yield* git.checkoutOf(ws.root, lineOf(ticket), ws.main, checkout)
    // What an interrupted step left in the checkout is the result of that step: it is committed, not changed.
    // A merge git could not make is the user's to resolve: the run stays stopped, and commits nothing, until they have.
    const left = yield* commitOf({ folder: checkout, line: lineOf(ticket) }, "the result of an interrupted step")
    if ("unresolved" in left) {
      const { unresolved } = left
      return {
        ending: "stopped",
        ticket,
        why: `git could not merge ${unresolved.join(", ")}, and the merge is not resolved. Resolve ${unresolved.length === 1 ? "it" : "them"} in the ticket's checkout, ${checkoutPlace(ticket)}, and commit there`,
        files: unresolved.map((f) => `${checkoutPlace(ticket)}/${f}`)
      } satisfies Ending
    }
    if (left.commit !== undefined) yield* note(ws.root, { event: "commit made", run, ticket, commit: left.commit, why: "what an interrupted step left" })
    const taken = yield* takeMainIn(ws, checkout, ticket)
    if ("stopped" in taken) return { ending: "stopped", ticket, why: taken.stopped, ...(taken.files === undefined ? {} : { files: taken.files }) } satisfies Ending
    if (laneOfTicket(yield* boardOf(ws.root), ticket) !== "active") {
      return { ending: "stopped", ticket, why: `the ticket ${ticket} no longer lies in the active lane on main` } satisfies Ending
    }
    const here = yield* hereOf(ws, ticket)

    const state: RunState = { attempts: new Map(), began: now().millis, sessions: 0, at, failed }
    while (true) {
      const traversed = yield* steps(ws, here, ticket, ws.graph.graph, state)
      if ("ended" in traversed) return traversed.ended
      const d = done(ws.graph, traversed.none)
      if (d.done === "no") {
        return { ending: "stopped", ticket, why: "no vector may run next, and done says no", checks: saysNoText(d.saysNo) } satisfies Ending
      }
      if (!(yield* git.holdsAll(checkout, ws.main))) {
        const again = yield* takeMainIn(ws, checkout, ticket)
        if ("stopped" in again) return { ending: "stopped", ticket, why: again.stopped, ...(again.files === undefined ? {} : { files: again.files }) } satisfies Ending
        if (laneOfTicket(yield* boardOf(ws.root), ticket) !== "active") {
          return { ending: "stopped", ticket, why: `the ticket ${ticket} no longer lies in the active lane on main` } satisfies Ending
        }
        continue
      }
      const merged = yield* mergeIntoMain(ws, checkout, ticket)
      if ("stopped" in merged) return { ending: "stopped", ticket, why: merged.stopped, ...(merged.files === undefined ? {} : { files: merged.files }) } satisfies Ending
      return { ending: "done", ticket, merged: merged.merged } satisfies Ending
    }
  })

/** A run on the workspace at `root`, whose main line is `main`, on the ticket the user names or the one `take_up` gives. */
export const run = (root: string, main: string, named: string | undefined): Flow<Ran> =>
  Effect.gen(function*() {
    const runId = now().written
    const logStarted = !(yield* logFound(root))
    // The places go into the ending's words alone, and into no decision (D81).
    const failed: string[] = []
    const ended = (ending: Ending): Flow<Ran, Fault> =>
      note(root, {
        event: "run ended",
        run: runId,
        ending: ending.ending,
        ...("ticket" in ending ? { ticket: ending.ticket } : {}),
        ...("vector" in ending && ending.vector !== undefined ? { vector: ending.vector } : {}),
        why: ending.ending === "refused" ? (ending.fault ?? ending.why) : ending.ending === "stopped" ? ending.why : ending.ending === "waiting" ? "the user is asked" : "the ticket is merged"
      }).pipe(Effect.as({ ending, logStarted, printed: failed }))
    const at: At = {}
    return yield* runTo(root, main, named, runId, logStarted, ended, at, failed).pipe(
      Effect.catch((fault: Fault): Flow<Ran> => {
        const ending = faultEnding(root, fault, at)
        if (fault._tag === "LogRefused") return Effect.succeed({ ending, logStarted, printed: failed })
        return ended(ending).pipe(Effect.orElseSucceed(() => ({ ending, logStarted, printed: failed })))
      })
    )
  })

/** The run up to its ending, failing where it meets a fault. */
const runTo = (
  root: string,
  main: string,
  named: string | undefined,
  runId: string,
  logStarted: boolean,
  ended: (ending: Ending) => Flow<Ran, Fault>,
  at: At,
  failed: string[]
): Flow<Ran, Fault> =>
  Effect.gen(function*() {
    yield* note(root, { event: "run started", run: runId, ...(named === undefined ? {} : { ticket: named }), ...(logStarted ? { why: "the event log was not found; this run starts a new one" } : {}) })
    const opened = yield* openWorkspace(root, main)
    if ("refused" in opened) {
      const why = opened.refused.some((r) => r.where === ".stdo-builder") ? "not set up" : "not well formed"
      return yield* ended({ ending: "refused", why, reasons: opened.refused })
    }
    const ws = opened
    const hold = yield* Hold
    const heldNow = (board: Board) =>
      hold.held(board.active.map((t) => holdOf(root, t.name))).pipe(Effect.map((files) => board.active.filter((t) => files.includes(holdOf(root, t.name))).map((t) => t.name)))
    // While another run holds a ticket, its session may be at work, and what lies in main's folder is judged at its return: nothing of main's is committed until then.
    if ((yield* heldNow(yield* boardOf(root))).length === 0) {
      const onMain = yield* commitOf({ folder: root, line: main }, "what the user changed by hand on main")
      if ("unresolved" in onMain) return yield* ended({ ending: "refused", why: "unresolved", files: onMain.unresolved })
      if (onMain.commit !== undefined) yield* note(root, { event: "commit made", run: runId, commit: onMain.commit, why: "what the user left uncommitted on main" })
    }

    const board = yield* boardOf(root)
    const held = yield* heldNow(board)
    const input = { board, held, graph: ws.graph, limit: LIMIT, ...(named === undefined ? {} : { named }) }
    let taken = take_up({ ...input, mainDone: true })
    if (taken.take === "none" && board.active.length === 0 && named === undefined) {
      // Only now does the third rule of take_up turn on what done says on main.
      const mainDone = done(ws.graph, (yield* gather(ws, { folder: root, line: main })).snapshot).done === "yes"
      taken = take_up({ ...input, mainDone })
    }
    if (taken.take === "none") return yield* ended({ ending: "refused", why: taken.why })

    let ticket: string
    let lane: "active" | "backlog"
    if (taken.take === "simplest") {
      ticket = yield* writeSimplest(root)
      lane = "backlog"
      const commit = yield* committed({ folder: root, line: main }, `board: the simplest ticket ${ticket}`, [ticketPath("backlog", ticket)])
      if (commit !== undefined) yield* note(root, { event: "commit made", run: runId, ticket, commit, why: "the simplest ticket written" })
    } else {
      ticket = taken.name
      lane = taken.lane
    }

    at.ticket = ticket
    const result = yield* hold.holding(holdOf(root, ticket), Effect.gen(function*() {
      if (lane === "backlog") {
        yield* move(ws, root, ticket, "backlog", "active")
        yield* note(root, { event: "ticket pulled", run: runId, ticket })
      }
      return yield* work(ws, ticket, runId, at, failed)
    }))
    if (result === "held") return yield* ended({ ending: "refused", why: "held" })
    return yield* ended(result.done)
  })

