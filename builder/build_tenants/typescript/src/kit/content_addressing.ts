/**
 * Content addressing: the identity of a file is a hash of its content, and the
 * identity of a folder a hash of the names and identities in it. Git computes
 * both; this is the one module that asks git for identities. It starts git
 * through the supervised child (C12).
 *
 * An identity is a function of the content alone (D53). The caller names the
 * files, as it found them on the disk. Git hashes each by its bytes with no
 * repository, index, filter or configuration of the workspace's: none of them
 * is read (`GIT_DIR=/dev/null`, `hash-object --no-filters`), so no stat cache,
 * index flag, ignore file or setting a session can make enters an identity. The
 * folders are written as trees from those identities (`mktree`), which hold
 * names and identities and no content of a file. No content is kept.
 *
 * An asset's identity leaves out the files git is set to ignore (REQ-ALG-001).
 * Apart from the identities: a folder's root from an index git keeps for it,
 * which follows the files that changed and serves the checks' memo alone.
 *
 * @carries C1
 */
import * as Effect from "effect/Effect"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { supervise } from "./supervised_child.js"

/** Content identities by path. */
export type IdentityMap = ReadonlyMap<string, string>

/** The identity of every file and folder named, and of the folder they lie in. */
export interface Identities {
  /** The identity of the folder, of what was named in it. */
  readonly root: string
  /** By path relative to the folder: each file named and each folder above one. */
  readonly identities: IdentityMap
  /** The paths of the files and links alone, in git's order. */
  readonly files: readonly string[]
}

/**
 * A path the disk holds below a place, relative to the folder: a file, with
 * whether it may be run; a link, with what it names; anything else; or one
 * that could not be read.
 */
export interface Found {
  readonly path: string
  readonly kind: "file" | "link" | "other" | "unreadable"
  readonly executable?: boolean
  readonly target?: string
}

/** Git could not give the identities, and why. */
export class IdentityRefused {
  readonly _tag = "IdentityRefused"
  constructor(readonly folder: string, readonly why: string) {}
}

const MINUTE = 60_000
/** Git's own variables that would point it at another repository, index, object store or settings; a child is started without them. */
const clean = {
  GIT_DIR: undefined,
  GIT_WORK_TREE: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_COMMON_DIR: undefined,
  GIT_OBJECT_DIRECTORY: undefined,
  GIT_ALTERNATE_OBJECT_DIRECTORIES: undefined,
  GIT_NAMESPACE: undefined,
  GIT_CONFIG_PARAMETERS: undefined,
  GIT_CONFIG_COUNT: undefined
}
/** Git with no repository and no settings: what it gives depends on the bytes it is handed alone. */
const bare = { ...clean, GIT_DIR: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" }

type Env = Readonly<Record<string, string | undefined>>

const child = (folder: string, args: readonly string[], env: Env, input?: string | Uint8Array) =>
  supervise({ command: "git", args, cwd: folder, deadline: 10 * MINUTE, env, ...(input === undefined ? {} : { input }) }).pipe(
    Effect.flatMap((o) => (o.outcome === "returned" ? Effect.succeed(o) : Effect.fail(new IdentityRefused(folder, o.outcome === "ran over" ? "git ran over" : o.why))))
  )

const asks = (folder: string, args: readonly string[], extra?: { input?: string | Uint8Array; index?: string; env?: Env }) =>
  child(folder, args, extra?.env ?? (extra?.index === undefined ? clean : { ...clean, GIT_INDEX_FILE: extra.index }), extra?.input).pipe(
    Effect.flatMap((o) => (o.code === 0 ? Effect.succeed(o.output) : Effect.fail(new IdentityRefused(folder, o.errors.trim()))))
  )

const parts = (output: string): readonly string[] => output.split("\0").filter((p) => p !== "")
const lines = (output: string): readonly string[] => output.split("\n").filter((l) => l !== "")

const UNREADABLE = "unreadable"

/** The identity git gives the bytes of each file, by its absolute path; undefined where it cannot be read. */
const blobsOf = (folder: string, paths: readonly string[]) =>
  Effect.gen(function*() {
    const got = new Map<string, string | undefined>()
    // `--stdin-paths` takes a line for each path; a path git would read otherwise is named alone.
    const alone = paths.filter((p) => p.includes("\n") || p.endsWith("\r"))
    let rest = paths.filter((p) => !p.includes("\n") && !p.endsWith("\r"))
    while (rest.length > 0) {
      const o = yield* child(folder, ["hash-object", "--no-filters", "--stdin-paths"], bare, rest.map((p) => `${p}\n`).join(""))
      const out = lines(o.output)
      out.forEach((h, i) => got.set(rest[i] ?? "", h))
      if (o.code === 0) break
      // Git stops at the first path it cannot read; the paths before it are done.
      got.set(rest[out.length] ?? "", undefined)
      rest = rest.slice(out.length + 1)
    }
    for (const p of alone) {
      const o = yield* child(folder, ["hash-object", "--no-filters", "--", p], bare)
      got.set(p, o.code === 0 ? o.output.trim() : undefined)
    }
    return got
  })

/** A file's entry in its folder's tree: its mode and its identity. */
interface Entry {
  readonly mode: string
  readonly identity: string
}

const entriesOf = (folder: string, found: readonly Found[]) =>
  Effect.gen(function*() {
    const files = found.filter((f) => f.kind === "file")
    const blobs = yield* blobsOf(folder, files.map((f) => `${folder}/${f.path}`))
    const identities = new Map<string, string>()
    const entries = new Map<string, Entry>()
    for (const f of found) {
      if (f.kind === "file") {
        const blob = blobs.get(`${folder}/${f.path}`)
        identities.set(f.path, blob ?? UNREADABLE)
        if (blob !== undefined) entries.set(f.path, { mode: f.executable === true ? "100755" : "100644", identity: blob })
      } else if (f.kind === "link") {
        // A link's content is what it names; it is told apart from a file that holds those words.
        const blob = (yield* asks(folder, ["hash-object", "--stdin"], { input: f.target ?? "", env: bare })).trim()
        identities.set(f.path, `link ${blob}`)
        entries.set(f.path, { mode: "120000", identity: blob })
      } else {
        identities.set(f.path, f.kind)
      }
    }
    return { identities, entries }
  })

/** The identity of each file named, by content alone; a link and anything not a file are told apart from every file. No folder is hashed. */
export const identitiesOfFiles = (folder: string, found: readonly Found[]): Effect.Effect<IdentityMap, IdentityRefused, ChildProcessSpawner.ChildProcessSpawner> =>
  entriesOf(folder, found).pipe(Effect.map((e) => e.identities))

const parentOf = (path: string): string => (path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "")
const nameOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1)
const depthOf = (path: string): number => (path === "" ? 0 : path.split("/").length)

/**
 * The identities of the files named, by content alone, and of each folder above
 * one: the tree of the names and identities in it. Git writes the trees, one
 * call for each depth of folders, the deepest first.
 */
const identitiesOf = (folder: string, found: readonly Found[]): Effect.Effect<Identities, IdentityRefused, ChildProcessSpawner.ChildProcessSpawner> =>
  Effect.gen(function*() {
    const { identities, entries } = yield* entriesOf(folder, found)
    const within = new Map<string, Map<string, Entry>>([["", new Map()]])
    const into = (path: string, entry: Entry | undefined) => {
      const parent = parentOf(path)
      const fresh = !within.has(parent)
      if (fresh) within.set(parent, new Map())
      if (entry !== undefined) within.get(parent)?.set(nameOf(path), entry)
      if (fresh && parent !== "") into(parent, undefined)
    }
    for (const [path, entry] of entries) into(path, entry)
    const folders = [...within.keys()].sort((a, b) => depthOf(b) - depthOf(a))
    let root = ""
    for (let depth = depthOf(folders[0] ?? ""); depth >= 0; depth--) {
      const level = folders.filter((f) => depthOf(f) === depth)
      // A folder below holds a tree; each folder at this depth is written once its folders below are.
      for (const f of level) if (f !== "") within.get(parentOf(f))?.set(nameOf(f), { mode: "040000", identity: "" })
      const input = level.map((f) =>
        [...(within.get(f) ?? new Map<string, Entry>())].map(([name, e]) => `${e.mode} ${e.mode === "040000" ? "tree" : "blob"} ${e.mode === "040000" ? identities.get(f === "" ? name : `${f}/${name}`) : e.identity}\t${name}\0`).join("")
      )
      const out = level.length === 1 && input[0] === ""
        ? [(yield* asks(folder, ["mktree", "-z", "--missing"], { input: "" })).trim()]
        : lines(yield* asks(folder, ["mktree", "-z", "--missing", "--batch"], { input: input.join("\0") }))
      level.forEach((f, i) => {
        if (f === "") root = out[i] ?? ""
        else identities.set(f, out[i] ?? "")
      })
    }
    const files = [...entries.keys()].sort()
    return { root, identities, files }
  })

/** The identity git gives to a text, or to bytes, as it would to a file holding them. Nothing is stored. */
export const identityOfText = (folder: string, text: string | Uint8Array): Effect.Effect<string, IdentityRefused, ChildProcessSpawner.ChildProcessSpawner> =>
  asks(folder, ["hash-object", "--stdin"], { input: text, env: bare }).pipe(Effect.map((out) => out.trim()))

/** The paths below the places that git is set to ignore and the repository does not hold; a folder git ignores whole ends in "/". */
const ignoredBelow = (folder: string, places: readonly string[]) =>
  places.length === 0
    ? Effect.succeed<readonly string[]>([])
    : asks(folder, ["--literal-pathspecs", "ls-files", "-z", "--others", "--ignored", "--exclude-standard", "--directory", "--", ...places]).pipe(Effect.map(parts))

/**
 * The identities of assets, as `identitiesOf` gives them: of the files found
 * except those below the assets' places that git is set to ignore, which are no
 * part of an asset (REQ-ALG-001), and those in a folder named .git, which git
 * never holds. A file found elsewhere, such as a ticket, is kept. Leaving a
 * file out only changes an identity; it never keeps one for other content.
 */
export const identitiesOfAssets = (folder: string, found: readonly Found[], places: readonly string[]): Effect.Effect<Identities, IdentityRefused, ChildProcessSpawner.ChildProcessSpawner> =>
  Effect.gen(function*() {
    const ignored = new Set(yield* ignoredBelow(folder, places))
    const below = (path: string) => places.some((place) => path === place || path.startsWith(`${place}/`))
    const leftOut = (path: string): boolean => {
      const steps = path.split("/")
      if (steps.includes(".git") || ignored.has(path)) return true
      for (let i = 1; i < steps.length; i++) if (ignored.has(`${steps.slice(0, i).join("/")}/`)) return true
      return false
    }
    return yield* identitiesOf(folder, found.filter((f) => !below(f.path) || !leftOut(f.path)))
  })

/**
 * The identity of a whole folder, files git ignores left out, from an index
 * git keeps at `index`, so the work follows the files that changed. It is no
 * identity of content: a stat cache and the index's flags enter it, so it keys
 * the checks' memo beside identities read by content and decides nothing else.
 * An index git cannot read is made again, empty; where git still cannot give
 * the root, there is none.
 */
export const rootOf = (folder: string, index: string): Effect.Effect<string | undefined, never, ChildProcessSpawner.ChildProcessSpawner> => {
  const attempt = Effect.gen(function*() {
    const listed = parts(yield* asks(folder, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { index }))
    // A path that ends in "/" is a repository of its own inside the folder; it is no file of this one.
    const paths = listed.filter((p) => !p.endsWith("/"))
    yield* asks(folder, ["update-index", "-z", "--add", "--remove", "--info-only", "--stdin"], { input: paths.map((p) => `${p}\0`).join(""), index })
    return (yield* asks(folder, ["write-tree", "--missing-ok"], { index })).trim()
  })
  return attempt.pipe(
    Effect.catch(() => asks(folder, ["read-tree", "--empty"], { index }).pipe(Effect.andThen(attempt))),
    Effect.map((root): string | undefined => root),
    Effect.orElseSucceed(() => undefined)
  )
}
