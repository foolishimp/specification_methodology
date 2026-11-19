/**
 * A commit (REQ-FLOW-001, "Commit"). Every commit the framework makes, a
 * step's result, an answer, what the user left on main, a move on the board
 * and set-up, is made here: git commits what the folder holds, files git
 * ignores left out, or only the paths named, on the folder's line by its name
 * (C13).
 *
 * @uses C13
 * @is REQ-FLOW-001 REQ-FLOW-005
 */
import * as Effect from "effect/Effect"
import { Git, GitRefused, type Committed } from "../services/git.js"
import type { Flow } from "../services/services.js"
import type { Fault } from "./workspace.js"

/** A folder and the line its commits go on: main's own folder and main, or a ticket's checkout and the ticket's branch. */
export interface OnLine {
  readonly folder: string
  readonly line: string
}

/** Commits the folder on its line with `message`, the whole of it or only `paths`. Gives the new commit, none where nothing changed, or the files git could not merge, and then commits nothing. */
export const commitOf = (at: OnLine, message: string, paths?: readonly string[]): Flow<Committed, Fault> =>
  Effect.gen(function*() {
    return yield* (yield* Git).commit(at.folder, at.line, message, paths)
  })

/** As `commitOf`, where git leaving a merge it could not make is no ending of the flow's own: it is refused. */
export const committed = (at: OnLine, message: string, paths?: readonly string[]): Flow<string | undefined, Fault> =>
  commitOf(at, message, paths).pipe(
    Effect.flatMap((c) =>
      "unresolved" in c
        ? Effect.fail(new GitRefused(at.folder, `git could not merge ${c.unresolved.join(", ")}, and the merge is not resolved`))
        : Effect.succeed(c.commit)
    )
  )
