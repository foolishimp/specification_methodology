/**
 * Merging a ticket's work (REQ-FLOW-008), by git's three-way merge (C13).
 * Main is taken into the ticket's branch at the start of each run on it, and
 * again where main has moved by the time `done` says yes. When `done` says yes
 * on a branch that holds all of main, the ticket moves to the done lane on the
 * branch and the branch is merged into main. Where git cannot merge a file by
 * itself, the merge is left as git leaves it and the run stops, naming the
 * file. Nothing is reverted and no branch is deleted.
 *
 * @uses C13 C15
 * @is REQ-FLOW-008
 */
import * as Effect from "effect/Effect"
import { Git } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { committed } from "./commit.js"
import { note } from "./events.js"
import { move } from "./ticket.js"
import { boardOf, checkoutPlace, laneOfTicket, lineOf, ticketPath, type Fault, type Workspace } from "./workspace.js"

export type Taken = { readonly taken: "yes" } | { readonly stopped: string; readonly files?: readonly string[] }

/**
 * Takes main into the ticket's branch, in its checkout. Where the user edited
 * the active ticket on main since the branch last took main in, the branch
 * first takes the ticket as main has it, by git, and commits it: the placing
 * the branch added is no longer on it, so the ticket is placed and confirmed
 * again (REQ-FLOW-004), and the user's edit never meets the placing in a
 * conflict.
 */
export const takeMainIn = (ws: Workspace, checkout: string, ticket: string): Flow<Taken, Fault> =>
  Effect.gen(function*() {
    const git = yield* Git
    const path = ticketPath("active", ticket)
    const edited = (yield* git.changedLines(checkout, `HEAD...${ws.main}`)).some((c) => c.path === path)
    if (edited && laneOfTicket(yield* boardOf(ws.root), ticket) === "active" && laneOfTicket(yield* boardOf(checkout), ticket) === "active") {
      yield* git.takeFrom(checkout, ws.main, path)
      const commit = yield* committed({ root: ws.root, folder: checkout, line: lineOf(ticket) }, `board: ${ticket} as the user edited it on ${ws.main}; it is placed again`, { paths: [path] })
      if (commit !== undefined) yield* note(ws.root, { event: "commit made", ticket, commit, why: "the user edited the active ticket on main" })
    }
    const m = yield* git.merge(checkout, lineOf(ticket), ws.main, `merge ${ws.main} into ${lineOf(ticket)}`, true)
    if (m.merged === "conflict") {
      yield* note(ws.root, { event: "main taken in", ticket, result: "conflict", files: m.files })
      return {
        stopped: `git could not merge ${m.files.join(", ")} by itself when main was taken into the ticket's branch. Resolve ${m.files.length === 1 ? "it" : "them"} in the ticket's checkout, ${checkoutPlace(ticket)}, and commit there`,
        files: m.files.map((f) => `${checkoutPlace(ticket)}/${f}`)
      }
    }
    if (m.merged === "refused") return { stopped: `git would not take main into the ticket's branch: ${m.why}` }
    yield* note(ws.root, { event: "main taken in", ticket, result: m.changed ? "merged" : "already held", files: [] })
    return { taken: "yes" }
  })

export type Merged = { readonly merged: string } | { readonly stopped: string; readonly files?: readonly string[] }

/** Moves the ticket to the done lane on its branch and merges the branch into main. */
export const mergeIntoMain = (ws: Workspace, checkout: string, ticket: string): Flow<Merged, Fault> =>
  Effect.gen(function*() {
    const git = yield* Git
    // A run stopped after this move, or main returned to a commit before the merge, leaves the ticket done on the branch already.
    if (laneOfTicket(yield* boardOf(checkout), ticket) === "active") yield* move(ws, checkout, ticket, "active", "done")
    const m = yield* git.merge(ws.root, ws.main, lineOf(ticket), `merge ${lineOf(ticket)}: ${ticket} is done`, false)
    if (m.merged === "conflict") return { stopped: `git could not merge ${m.files.join(", ")} by itself into main`, files: m.files }
    if (m.merged === "refused") return { stopped: `git would not merge the ticket's branch into main: ${m.why}` }
    const commit = (yield* git.tipOf(ws.root, "HEAD")) ?? ""
    yield* note(ws.root, { event: "ticket merged", ticket, commit })
    return { merged: commit }
  })
