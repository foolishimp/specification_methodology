/**
 * A commit (REQ-FLOW-001, "Commit"): the framework commits exactly the content
 * it judged (D54). Every commit the framework makes, a step's result, an
 * answer, what the user left on main, a move on the board, is built here from
 * the files as the framework reads them from the disk: their identities by
 * content (C1) and a tree of those identities, committed by C13. Git's staging
 * list, its index's flags, the exclude file, the attributes and filters and any
 * setting a session can make play no part in what is committed. The checkout's
 * own index is made to agree with the commit after it.
 *
 * Which files are read: those the last commit holds, and those the
 * workspace's own `.gitignore` files do not ignore (REQ-ALG-001); and every
 * file the disk holds in a place of the framework's, whatever an ignore file
 * says, so that no protected file is left out. The framework's local folder
 * and git's own folders are never committed.
 *
 * Each folder is read from the workspace's own folder down, so a link on the
 * way to a checkout or a place is found as a link, never followed (C1).
 *
 * @uses C1 C13 H1
 * @is REQ-FLOW-001 REQ-FLOW-005 REQ-ALG-001
 */
import * as Effect from "effect/Effect"
import type { Found } from "../kit/content_addressing.js"
import { covers } from "../kit/place_containment.js"
import { Files } from "../services/files.js"
import { Git, GitRefused, type Committed } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { frameworkPlaces, GIT, LOCAL, vectors, type Fault, type Workspace } from "./workspace.js"

/** A folder of the workspace: main's own, at the root, or a ticket's checkout below it. */
export interface Folder {
  /** The workspace's own folder, from which every path is read. */
  readonly root: string
  /** The folder itself: the root, or a folder below it. */
  readonly folder: string
}

/**
 * What the disk holds below each place of the folder, relative to the folder,
 * read from the workspace's own folder down: no link on the way, from the
 * workspace's folder to the folder and on to each file, is followed.
 */
export const foundIn = (at: Folder, places: readonly string[]): Flow<readonly Found[]> =>
  Effect.gen(function*() {
    const files = yield* Files
    if (at.folder === at.root) return yield* files.found(at.root, places)
    const prefix = at.folder.slice(at.root.length + 1)
    const found = yield* files.found(at.root, places.map((p) => `${prefix}/${p}`))
    // A link on the way to the folder itself leaves nothing found in it.
    return found.filter((f) => f.path !== prefix && covers(prefix, f.path)).map((f) => ({ ...f, path: f.path.slice(prefix.length + 1) }))
  })

/**
 * The places of the framework's, which hold the files no ignore file leaves
 * out of a commit: the definition file, the settings, the graph, the registry,
 * the answers and the identities given, the framework's own files under git,
 * the lanes of the board and every verdict.
 */
export const committedPlaces = (ws: Workspace): readonly string[] => {
  const p = frameworkPlaces(ws)
  return [
    p.definition, p.settings, p.graph, p.registry, p.answers,
    ...p.own.filter((place) => !covers(LOCAL, place) && place !== GIT),
    ...p.lanes,
    ...vectors(ws).flatMap((v) => (v.evaluation === undefined ? [] : [v.evaluation.verdict]))
  ]
}

/**
 * A folder and the line its commits go on, by name: main's own folder and
 * main, or a ticket's checkout and the ticket's branch. A commit goes on that
 * line whatever the folder's HEAD names (D62).
 */
export interface OnLine extends Folder {
  readonly line: string
}

/** Never committed: the framework's local folder, and git's own folder at any depth. */
const neverCommitted = (path: string): boolean => covers(LOCAL, path) || path.split("/").includes(GIT)

/**
 * Commits the folder on its line with `message`: the whole of it, with every
 * file in the `always` places read whatever an ignore file says; or only the
 * files at `paths`, each read whatever an ignore file says, the rest as the
 * line's last commit holds them. Gives the new commit, none where nothing
 * changed, or the files git could not merge, and then commits nothing.
 */
export const commitOf = (at: OnLine, message: string, scope: { readonly always: readonly string[] } | { readonly paths: readonly string[] }): Flow<Committed, Fault> =>
  Effect.gen(function*() {
    const git = yield* Git
    const paths = "paths" in scope ? scope.paths : undefined
    const always = "paths" in scope ? scope.paths : scope.always
    const listed = yield* git.listed(at.folder, at.line, paths)
    const read = new Set(listed.read)
    const found = (yield* foundIn(at, [...new Set([...listed.read, ...always])]))
      .filter((f) => !neverCommitted(f.path) && (read.has(f.path) || always.some((place) => covers(place, f.path))))
    const tree = yield* git.stored(at.folder, found, listed.kept)
    return yield* git.commit(at.folder, at.line, tree.root, message, paths)
  })

/** As `commitOf`, where git leaving a merge it could not make is no ending of the flow's own: it is refused. */
export const committed = (at: OnLine, message: string, scope: { readonly always: readonly string[] } | { readonly paths: readonly string[] }): Flow<string | undefined, Fault> =>
  commitOf(at, message, scope).pipe(
    Effect.flatMap((c) =>
      "unresolved" in c
        ? Effect.fail(new GitRefused(at.folder, `git could not merge ${c.unresolved.join(", ")}, and the merge is not resolved`))
        : Effect.succeed(c.commit)
    )
  )
