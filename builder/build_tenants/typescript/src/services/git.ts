/**
 * The git service: content identities (C1), and the lines of work: a
 * repository, a ticket's branch and its checkout, commits, merges and what a
 * line changed (C13). REQ-FLOW-001: "Open a branch", "Commit", "Merge". A
 * branch and its checkout are made by git and by nothing else; nothing here
 * copies the workspace, reverts, resets or deletes a branch.
 *
 * @uses C1 C13 C12
 * @is REQ-FLOW-001 REQ-FLOW-008 REQ-ALG-001
 */
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { identitiesOfAssets, identitiesOfFiles, identityOfText, listedOf, rootOf, storedOf, type Found, type Held, type Identities, type IdentityMap, type Listed } from "../kit/content_addressing.js"
import * as Lines from "../kit/three_way_merge.js"

/** Git could not do what the framework asked, and why. */
export class GitRefused {
  readonly _tag = "GitRefused"
  constructor(readonly folder: string, readonly why: string) {}
}

export type { Found, Held, Identities, Listed }
export type Merged = Lines.Merged
export type Committed = Lines.Committed

export class Git extends Context.Service<Git, {
  /** The identity of each file found and of each folder above one, by content alone, files git is set to ignore below the assets' places left out (D53). */
  readonly assetIdentities: (folder: string, found: readonly Found[], places: readonly string[]) => Effect.Effect<Identities, GitRefused>
  /** The identity of each file found, by content alone; no folder's. */
  readonly fileIdentities: (folder: string, found: readonly Found[]) => Effect.Effect<IdentityMap, GitRefused>
  readonly identityOfText: (folder: string, text: string | Uint8Array) => Effect.Effect<string, GitRefused>
  /** The root of a whole checkout, files git ignores left out, from git's index at `index`: a key of the checks' memo, and nothing else; none where git cannot give it. */
  readonly rootOf: (folder: string, index: string) => Effect.Effect<string | undefined>
  readonly isRepository: (folder: string) => Effect.Effect<boolean, GitRefused>
  readonly makeRepository: (folder: string, line: string) => Effect.Effect<void, GitRefused>
  /** The line the folder has checked out; none where its HEAD names no line. */
  readonly currentLine: (folder: string) => Effect.Effect<string | undefined, GitRefused>
  readonly tipOf: (folder: string, name: string) => Effect.Effect<string | undefined, GitRefused>
  /** The files a commit of the folder on `line`, or of `paths` in it, is read from, and the entries it keeps as the line's last commit holds them (D54, D62). */
  readonly listed: (folder: string, line: string, paths?: readonly string[]) => Effect.Effect<Listed, GitRefused>
  /** The tree of exactly the files found, as they were read, and the entries kept; their content is written to the folder's repository (C1). */
  readonly stored: (folder: string, found: readonly Found[], kept: readonly Held[]) => Effect.Effect<Identities, GitRefused>
  /** Commits a tree `stored` gave on the line named `line`, whatever the folder's HEAD names; none where the line holds it already, and the files where git could not merge them. Nothing git's index holds enters it. */
  readonly commit: (folder: string, line: string, tree: string, message: string, paths?: readonly string[]) => Effect.Effect<Committed, GitRefused>
  /** Puts the file at `path` as the line `from` has it in the checkout, by git. */
  readonly takeFrom: (folder: string, from: string, path: string) => Effect.Effect<void, GitRefused>
  readonly checkoutOf: (repository: string, line: string, from: string, checkout: string) => Effect.Effect<void, GitRefused>
  /** Merges the line `from` into `line`; refused where the folder is not on `line`. */
  readonly merge: (folder: string, line: string, from: string, message: string, fastForward: boolean) => Effect.Effect<Merged, GitRefused>
  readonly holdsAll: (folder: string, name: string) => Effect.Effect<boolean, GitRefused>
  readonly changedLines: (folder: string, from: string, to?: string) => Effect.Effect<readonly { readonly path: string; readonly lines: number }[], GitRefused>
  /** The lines named one of `names`, or below one, each with where it points. */
  readonly linesNamed: (folder: string, names: readonly string[]) => Effect.Effect<ReadonlyMap<string, string>, GitRefused>
  readonly mergesOn: (folder: string, line: string) => Effect.Effect<readonly { readonly commit: string; readonly parents: readonly string[] }[], GitRefused>
}>()("stdo-builder/Git") {}

export const gitLive: Layer.Layer<Git, never, ChildProcessSpawner.ChildProcessSpawner> = Layer.effect(
  Git,
  Effect.gen(function*() {
    const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>()
    const lift = <A>(e: Effect.Effect<A, { readonly folder: string; readonly why: string }, ChildProcessSpawner.ChildProcessSpawner>) =>
      e.pipe(Effect.mapError((r) => new GitRefused(r.folder, r.why)), Effect.provideContext(context))
    return Git.of({
      assetIdentities: (folder, found, places) => lift(identitiesOfAssets(folder, found, places)),
      fileIdentities: (folder, found) => lift(identitiesOfFiles(folder, found)),
      identityOfText: (folder, text) => lift(identityOfText(folder, text)),
      rootOf: (folder, index) => rootOf(folder, index).pipe(Effect.provideContext(context)),
      isRepository: (folder) => lift(Lines.isRepository(folder)),
      makeRepository: (folder, line) => lift(Lines.makeRepository(folder, line)),
      currentLine: (folder) => lift(Lines.currentLine(folder)),
      tipOf: (folder, name) => lift(Lines.tipOf(folder, name)),
      listed: (folder, line, paths) => lift(listedOf(folder, line, paths)),
      stored: (folder, found, kept) => lift(storedOf(folder, found, kept)),
      commit: (folder, line, tree, message, paths) => lift(Lines.commit(folder, line, tree, message, paths)),
      takeFrom: (folder, from, path) => lift(Lines.takeFrom(folder, from, path)),
      checkoutOf: (repository, line, from, checkout) => lift(Lines.checkoutOf(repository, line, from, checkout)),
      merge: (folder, line, from, message, fastForward) => lift(Lines.merge(folder, line, from, message, fastForward)),
      holdsAll: (folder, name) => lift(Lines.holdsAll(folder, name)),
      changedLines: (folder, from, to) => lift(Lines.changedLines(folder, from, to)),
      linesNamed: (folder, names) => lift(Lines.linesNamed(folder, names)),
      mergesOn: (folder, line) => lift(Lines.mergesOn(folder, line))
    })
  })
)
