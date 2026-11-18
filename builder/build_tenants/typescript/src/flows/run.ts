/**
 * A run (REQ-FLOW-003): it works on one ticket and goes on without the user
 * until it ends, in exactly one of four ways, which are its typed results:
 * the work is done, it waits for the user, it has stopped, or it was refused
 * before any step.
 *
 * A run is refused while files a session returned are not accepted. A graph
 * that is not `well_formed` is refused, and what is not yet committed on main
 * is committed. `take_up` gives the ticket; the run holds it (C11),
 * pulls it if it lies in the backlog, and takes main into its branch (C13).
 * A branch of the ticket's name that is there before the ticket is pulled was
 * made by no run of it, and is not taken up: the run is refused. A run works
 * on a ticket only while its checkout is on the ticket's branch (D62).
 * Then, in the ticket's checkout, `next` gives the vector and a step is made on
 * it (C7), again while `progress` says yes within the attempts the graph allows
 * (C9). When `next` gives none, `done` is asked; yes merges the ticket. The run
 * reads the workspace and never the event log; where the log is missing it
 * says so and starts one.
 *
 * @uses C3 C4 C5 C6 C7 C8 C9 C11 C13 C14 C16
 * @is REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005 REQ-FLOW-008
 */
import * as Effect from "effect/Effect"
import type { Vector } from "../graph/terms.js"
import type { Reason } from "../algorithms/well_formed.js"
import { done, type SaysNo } from "../algorithms/done.js"
import { next } from "../algorithms/next.js"
import type { Board } from "../algorithms/facts.js"
import type { Outcome } from "../algorithms/passes.js"
import { again } from "../algorithms/progress.js"
import { within } from "../kit/bounded_loop.js"
import { now } from "../kit/clock.js"
import { take_up } from "../algorithms/take_up.js"
import { Git } from "../services/git.js"
import { Hold } from "../services/hold.js"
import type { Flow } from "../services/services.js"
import { commitOf, committed, committedPlaces } from "./commit.js"
import { logFound, note } from "./events.js"
import { gather, hereOf } from "./gather.js"
import { mergeIntoMain, takeMainIn } from "./merge.js"
import { returnedOf } from "./returned.js"
import { step } from "./step.js"
import { move, writeSimplest } from "./ticket.js"
import { boardOf, checkoutOf, checkoutPlace, holdOf, laneOfTicket, lineOf, openWorkspace, ticketPath, type Fault, type Workspace } from "./workspace.js"

/** The limit on active tickets while REQ-FLOW-009 is not in force (REQ-PARAM-001). */
const LIMIT = 1
/** Attempts at one vector where the graph declares none (REQ-PARAM-003). */
const ATTEMPTS = 3

export type Ending =
  | { readonly ending: "done"; readonly ticket: string; readonly merged: string }
  | { readonly ending: "waiting"; readonly ticket: string; readonly vector: string; readonly question: string }
  | {
    readonly ending: "stopped"
    readonly ticket: string
    readonly vector?: string
    readonly why: string
    readonly files?: readonly string[]
    readonly checks?: readonly string[]
    readonly found?: string
  }
  | {
    readonly ending: "refused"
    readonly why: "not well formed" | "held" | "limit" | "nothing" | "not set up" | "unresolved" | "returned" | "branch"
    readonly reasons?: readonly Reason[]
    /** For "unresolved": the files on main git could not merge; for "returned": the files a session changed that the user has not accepted. */
    readonly files?: readonly string[]
    /** For "branch": the branch of the ticket's name that was there before the ticket was pulled. */
    readonly branch?: string
  }

export interface Ran {
  readonly ending: Ending
  /** Said when the event log was not found and a new one was started. */
  readonly logStarted: boolean
}

const saysNoText = (saysNo: readonly SaysNo[]): readonly string[] =>
  saysNo.flatMap((s) => s.outcomes.map((o) => `${s.vector}: ${o.name}`))

/** Works on the ticket in its checkout until the run ends. */
const work = (ws: Workspace, ticket: string, run: string): Flow<Ending, Fault> =>
  Effect.gen(function*() {
    const checkout = checkoutOf(ws.root, ticket)
    const git = yield* Git
    yield* git.checkoutOf(ws.root, lineOf(ticket), ws.main, checkout)
    // Nothing is committed or merged in a checkout that is not on the ticket's branch (D62).
    const on = yield* git.currentLine(checkout)
    if (on !== lineOf(ticket)) {
      return {
        ending: "stopped",
        ticket,
        why: `the ticket's checkout, ${checkoutPlace(ticket)}, is not on its branch ${lineOf(ticket)}: it is ${on === undefined ? "on no line of work" : `on ${on}`}. Put it back on its branch, git -C ${checkoutPlace(ticket)} switch ${lineOf(ticket)}`
      } satisfies Ending
    }
    // What an interrupted step left in the checkout is the result of that step: it is committed, not changed.
    // A merge git could not make is the user's to resolve: the run stays stopped, and commits nothing, until they have.
    const left = yield* commitOf({ root: ws.root, folder: checkout, line: lineOf(ticket) }, "the result of an interrupted step", { always: committedPlaces(ws) })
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

    const attempts = new Map<string, { used: number; before?: readonly Outcome[] }>()
    while (true) {
      const s = (yield* gather(ws, here)).snapshot
      const v: Vector | undefined = next(ws.graph, s)
      if (v === undefined) {
        const d = done(ws.graph, s)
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

      const end = yield* step(ws, here, ticket, v)
      if (end.step === "closed") continue
      if (end.step === "asks") return { ending: "waiting", ticket, vector: v.name, question: end.question } satisfies Ending
      if (end.step === "stopped") return { ending: "stopped", ticket, vector: v.name, why: end.why, ...(end.files === undefined ? {} : { files: end.files }) } satisfies Ending
      const so = attempts.get(v.name) ?? { used: 0 }
      const used = so.used + 1
      const bound = v.attempts ?? ATTEMPTS
      if (end.step === "failed") {
        attempts.set(v.name, { ...so, used })
        if (within(used, bound)) continue
        return { ending: "stopped", ticket, vector: v.name, why: `the session failed ${used} times, the attempts allowed: ${end.why}` } satisfies Ending
      }
      const more = again(so.before, end.failing, used, bound)
      attempts.set(v.name, { used, before: end.failing })
      if (more) continue
      return {
        ending: "stopped",
        ticket,
        vector: v.name,
        why: `${v.name} could not close after ${used} attempt${used === 1 ? "" : "s"}`,
        checks: end.failing.map((o) => o.name),
        found: end.found
      } satisfies Ending
    }
  })

/** A run on the workspace at `root`, whose main line is `main`, on the ticket the user names or the one `take_up` gives. */
export const run = (root: string, main: string, named: string | undefined): Flow<Ran, Fault> =>
  Effect.gen(function*() {
    const runId = now().written
    const logStarted = !(yield* logFound(root))
    yield* note(root, { event: "run started", run: runId, ...(named === undefined ? {} : { ticket: named }), ...(logStarted ? { why: "the event log was not found; this run starts a new one" } : {}) })
    const ended = (ending: Ending): Flow<Ran, Fault> =>
      note(root, {
        event: "run ended",
        run: runId,
        ending: ending.ending,
        ...("ticket" in ending ? { ticket: ending.ticket } : {}),
        ...("vector" in ending && ending.vector !== undefined ? { vector: ending.vector } : {}),
        why: ending.ending === "refused" ? ending.why : ending.ending === "stopped" ? ending.why : ending.ending === "waiting" ? "the user is asked" : "the ticket is merged"
      }).pipe(Effect.as({ ending, logStarted }))

    // After a trespass no run starts until the user has accepted the files returned as they now stand (REQ-FLOW-005 step 3).
    const returned = yield* returnedOf(root)
    if (returned !== undefined) return yield* ended({ ending: "refused", why: "returned", files: returned.files })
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
      const onMain = yield* commitOf({ root, folder: root, line: main }, "what the user changed by hand on main", { always: committedPlaces(ws) })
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
      const commit = yield* committed({ root, folder: root, line: main }, `board: the simplest ticket ${ticket}`, { paths: [ticketPath("backlog", ticket)] })
      if (commit !== undefined) yield* note(root, { event: "commit made", run: runId, ticket, commit, why: "the simplest ticket written" })
    } else {
      ticket = taken.name
      lane = taken.lane
    }

    const git = yield* Git
    const result = yield* hold.holding(holdOf(root, ticket), Effect.gen(function*() {
      if (lane === "backlog") {
        // A branch of the ticket's name made before it is pulled is no branch of the framework's: it is not taken up (D62).
        if ((yield* git.linesNamed(root, [lineOf(ticket)])).has(lineOf(ticket))) return { ending: "refused", why: "branch", branch: lineOf(ticket) } satisfies Ending
        yield* move(ws, root, ticket, "backlog", "active")
        yield* note(root, { event: "ticket pulled", run: runId, ticket })
      }
      return yield* work(ws, ticket, runId)
    }))
    if (result === "held") return yield* ended({ ending: "refused", why: "held" })
    return yield* ended(result.done)
  })

