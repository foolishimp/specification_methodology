/**
 * Content addressing: the identity of a file is a hash of its content, and the
 * identity of a folder a hash of the names and identities in it. Git computes
 * both; this is the one module that asks git for identities. It starts git
 * through the supervised child (C12).
 *
 * No content is kept to compute an identity. Git is told to record the
 * identities of the files alone (`update-index --info-only`), in an index of
 * its own that the caller names, so the work of the next call follows the
 * files that changed. The folders' identities are written as trees, which hold
 * names and identities and no content of a file.
 *
 * @carries C1
 */
import * as Effect from "effect/Effect"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { supervise } from "./supervised_child.js"

/** Content identities by path. */
export type IdentityMap = ReadonlyMap<string, string>

/** The identity of every file and folder of a folder, files git ignores left out. */
export interface Identities {
  /** The identity of the folder itself. */
  readonly root: string
  /** By path relative to the folder: each file and each folder below it. */
  readonly identities: IdentityMap
  /** The paths of the files alone, in git's order. */
  readonly files: readonly string[]
}

/** Git could not give the identities, and why. */
export class IdentityRefused {
  readonly _tag = "IdentityRefused"
  constructor(readonly folder: string, readonly why: string) {}
}

const MINUTE = 60_000
/** Git's own variables that would point it at another repository, index or object store; a child is started without them. */
const clean = {
  GIT_DIR: undefined,
  GIT_WORK_TREE: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_COMMON_DIR: undefined,
  GIT_OBJECT_DIRECTORY: undefined,
  GIT_ALTERNATE_OBJECT_DIRECTORIES: undefined,
  GIT_NAMESPACE: undefined
}

const asks = (folder: string, args: readonly string[], extra?: { input?: string | Uint8Array; index?: string }) =>
  supervise({
    command: "git",
    args,
    cwd: folder,
    deadline: 10 * MINUTE,
    ...(extra?.input === undefined ? {} : { input: extra.input }),
    env: extra?.index === undefined ? clean : { ...clean, GIT_INDEX_FILE: extra.index }
  }).pipe(
    Effect.flatMap((o) =>
      o.outcome === "returned" && o.code === 0
        ? Effect.succeed(o.output)
        : Effect.fail(new IdentityRefused(folder, o.outcome === "returned" ? o.errors.trim() : o.outcome === "ran over" ? "git ran over" : o.why))
    )
  )

const parts = (output: string): readonly string[] => output.split("\0").filter((p) => p !== "")

/**
 * The identities of a folder as it is now. `index` is the path of the index
 * git keeps for these identities; it should lie in a place git ignores.
 */
export const identitiesOf = (folder: string, index: string): Effect.Effect<Identities, IdentityRefused, ChildProcessSpawner.ChildProcessSpawner> =>
  Effect.gen(function*() {
    const listed = parts(yield* asks(folder, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { index }))
    // A path that ends in "/" is a repository of its own inside the folder; it is no file of this one.
    const paths = listed.filter((p) => !p.endsWith("/"))
    yield* asks(folder, ["update-index", "-z", "--add", "--remove", "--info-only", "--stdin"], { input: paths.map((p) => `${p}\0`).join(""), index })
    const root = (yield* asks(folder, ["write-tree", "--missing-ok"], { index })).trim()
    const identities = new Map<string, string>()
    const files: string[] = []
    for (const line of parts(yield* asks(folder, ["ls-tree", "-r", "-t", "-z", "--full-tree", root]))) {
      const tab = line.indexOf("\t")
      const [, type, identity] = line.slice(0, tab).split(" ")
      const path = line.slice(tab + 1)
      if (identity === undefined) continue
      identities.set(path, identity)
      if (type === "blob") files.push(path)
    }
    return { root, identities, files }
  })

/** The identity git gives to a text, or to bytes, as it would to a file holding them. Nothing is stored. */
export const identityOfText = (folder: string, text: string | Uint8Array): Effect.Effect<string, IdentityRefused, ChildProcessSpawner.ChildProcessSpawner> =>
  asks(folder, ["hash-object", "--stdin"], { input: text }).pipe(Effect.map((out) => out.trim()))

/**
 * The identity of every file git ignores below the places named, by path
 * relative to the folder. Git reads each file by its path and stores nothing.
 */
export const identitiesOfIgnored = (folder: string, places: readonly string[]): Effect.Effect<IdentityMap, IdentityRefused, ChildProcessSpawner.ChildProcessSpawner> =>
  Effect.gen(function*() {
    if (places.length === 0) return new Map<string, string>()
    const listed = parts(yield* asks(folder, ["ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--", ...places]))
    const paths = listed.filter((p) => !p.endsWith("/") && !p.includes("\n"))
    if (paths.length === 0) return new Map<string, string>()
    const out = (yield* asks(folder, ["hash-object", "--no-filters", "--stdin-paths"], { input: paths.map((p) => `${p}\n`).join("") })).split("\n")
    return new Map(paths.map((p, i) => [p, out[i] ?? ""]))
  })
