/**
 * Three-way merge from a common ancestor: git's merge of two lines of work.
 * This is the one module that asks git to keep lines of work: to make a
 * repository, a branch and its checkout, to commit on a line, to merge one
 * line into another, and to say what a line changed. It decides nothing about
 * which side of a merge is right. It starts git through the supervised child
 * (C12).
 *
 * A commit is made of a tree content addressing (C1) wrote from the files as
 * the framework read them, never from git's staging list (D54). After it, the
 * checkout's own index is made to agree with the commit, so that git and later
 * merges see what was committed. Git works on the folder it is given, whatever
 * its settings name, and with no monitor of files, cache or sparse checkout of
 * a session's.
 *
 * What git writes into a folder is the content its commits hold (D61): no
 * system or global settings, no hook, no replaced object, no commit graph or
 * index of packs, no conversion of line endings by a setting, and no
 * `.gitattributes` file of the work; git reads its attributes from the empty
 * tree. The repository's own settings and its info files are protected as
 * the framework's own, so a session's change to them is a trespass.
 *
 * @carries C13
 */
import * as Effect from "effect/Effect"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { byName } from "./order_by_name.js"
import { covers } from "./place_containment.js"
import { supervise, type Outcome } from "./supervised_child.js"

type Spawner = ChildProcessSpawner.ChildProcessSpawner

/** Git could not do what it was asked, and why. */
export class LineRefused {
  readonly _tag = "LineRefused"
  constructor(readonly folder: string, readonly asked: string, readonly why: string) {}
}

const MINUTE = 60_000
/** Git's own variables that would point it at another repository, index, object store, settings or attributes; a child is started without them. */
const clean = {
  GIT_DIR: undefined,
  GIT_WORK_TREE: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_COMMON_DIR: undefined,
  GIT_OBJECT_DIRECTORY: undefined,
  GIT_ALTERNATE_OBJECT_DIRECTORIES: undefined,
  GIT_NAMESPACE: undefined,
  GIT_CONFIG_PARAMETERS: undefined,
  GIT_CONFIG_COUNT: undefined,
  GIT_ATTR_SOURCE: undefined
}
/**
 * The commits are the framework's: made under its name, with no hook or
 * signing of the user's in the way. Git reads no system or global settings or
 * attributes, which lie outside the workspace, and no object as another
 * replaces it.
 */
const env = {
  ...clean,
  GIT_AUTHOR_NAME: "STDO Builder",
  GIT_AUTHOR_EMAIL: "stdo-builder@localhost",
  GIT_COMMITTER_NAME: "STDO Builder",
  GIT_COMMITTER_EMAIL: "stdo-builder@localhost",
  GIT_TERMINAL_PROMPT: "0",
  GIT_EDITOR: "true",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_ATTR_NOSYSTEM: "1",
  GIT_NO_REPLACE_OBJECTS: "1"
}
/**
 * No hook, signing, monitor of files, cache of untracked files, sparse
 * checkout, attributes file, conversion of line endings, commit graph, index
 * of packs or upkeep run behind a command, which a session's settings could
 * name, comes into the framework's own work with git.
 */
const settings = [
  "-c", "commit.gpgsign=false",
  "-c", "core.hooksPath=/dev/null",
  "-c", "core.fsmonitor=false",
  "-c", "core.untrackedCache=false",
  "-c", "core.sparseCheckout=false",
  "-c", "core.attributesFile=/dev/null",
  "-c", "core.autocrlf=false",
  "-c", "core.commitGraph=false",
  "-c", "core.multiPackIndex=false",
  "-c", "maintenance.auto=false",
  "-c", "gc.auto=0"
]

type Returned = Extract<Outcome, { outcome: "returned" }>
type Env = Readonly<Record<string, string>>

/** Git in `folder`. Unless it makes a repository or a checkout, it works on that folder, whatever its settings name as the folder it works on. */
const git = (folder: string, args: readonly string[], onFolder = true, extra: Env = {}): Effect.Effect<Returned, LineRefused, Spawner> =>
  supervise({ command: "git", args: [...settings, ...args], cwd: folder, deadline: 10 * MINUTE, env: { ...env, ...(onFolder ? { GIT_WORK_TREE: folder } : {}), ...extra } }).pipe(
    Effect.flatMap((o) =>
      o.outcome === "returned"
        ? Effect.succeed(o)
        : Effect.fail(new LineRefused(folder, args.join(" "), o.outcome === "ran over" ? "git ran over" : o.why))
    )
  )

/** Git, which must exit with zero; its output. */
const must = (folder: string, args: readonly string[], onFolder = true, extra: Env = {}): Effect.Effect<string, LineRefused, Spawner> =>
  git(folder, args, onFolder, extra).pipe(
    Effect.flatMap((o) => (o.code === 0 ? Effect.succeed(o.output) : Effect.fail(new LineRefused(folder, args.join(" "), o.errors.trim() || o.output.trim()))))
  )

/**
 * Where git is to read attributes from: the empty tree of the folder's
 * repository, in the form its identities take, so that no `.gitattributes`
 * file of the work converts, filters or merges what git writes or reads
 * (D61). The repository's own attributes file is protected instead.
 */
const noAttributes = (folder: string, onFolder = true): Effect.Effect<Env, LineRefused, Spawner> =>
  must(folder, ["hash-object", "-t", "tree", "/dev/null"], onFolder).pipe(Effect.map((tree) => ({ GIT_ATTR_SOURCE: tree.trim() })))

const parts = (output: string): readonly string[] => output.split("\0").filter((p) => p !== "")

/** The folder is the top of a repository of its own. */
export const isRepository = (folder: string): Effect.Effect<boolean, LineRefused, Spawner> =>
  git(folder, ["rev-parse", "--show-prefix"], false).pipe(Effect.map((o) => o.code === 0 && o.output.trim() === ""))

/** Makes the folder a repository whose first line of work is `line`. */
export const makeRepository = (folder: string, line: string): Effect.Effect<void, LineRefused, Spawner> =>
  must(folder, ["init", "-q", "-b", line], false).pipe(Effect.asVoid)

/** The line of work the folder has checked out. */
export const currentLine = (folder: string): Effect.Effect<string, LineRefused, Spawner> =>
  must(folder, ["symbolic-ref", "--short", "HEAD"]).pipe(Effect.map((out) => out.trim()))

/** The commit a line or other name stands for, or undefined. */
export const tipOf = (folder: string, name: string): Effect.Effect<string | undefined, LineRefused, Spawner> =>
  git(folder, ["rev-parse", "--verify", "--quiet", `${name}^{commit}`]).pipe(Effect.map((o) => (o.code === 0 ? o.output.trim() : undefined)))

/** A line git writes to mark where it could not merge, at the start of a line: `<<<<<<<` or `>>>>>>>`. */
const MARKER = "^(<<<<<<<|>>>>>>>)( |$)"

/** What a commit gave: the new commit, or none where the line holds the tree already; or, where git could not merge them, the files, and no commit. */
export type Committed = { readonly commit: string | undefined } | { readonly unresolved: readonly string[] }

/**
 * Commits `tree`, which content addressing (C1) wrote from the files as they
 * were read, in the checkout's line, with `message`. Where `paths` are named,
 * the tree differs from the last commit at them alone. Gives the new commit,
 * or none when the tree is the one the line holds. Nothing git's index holds
 * enters the commit.
 *
 * A merge git could not make is never committed. Where git left a file of the
 * commit unmerged, or a file the tree changes holds a line marking a conflict,
 * read from the tree itself, nothing is committed and the files are given. A
 * merge in progress whose files are resolved is committed with both its
 * parents, even where they were resolved to what the line already held.
 *
 * After it, the checkout's own index holds what the line holds, with no flag a
 * session set; unless git holds there a merge it could not make, which is the
 * user's to resolve.
 */
export const commit = (folder: string, tree: string, message: string, paths?: readonly string[]): Effect.Effect<Committed, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const only = paths === undefined ? [] : ["--", ...paths]
    const head = yield* tipOf(folder, "HEAD")
    const unmerged = parts(yield* must(folder, ["ls-files", "-u", "-z"])).map((e) => e.slice(e.indexOf("\t") + 1))
    const changed = parts(yield* must(folder, head === undefined
      ? ["--literal-pathspecs", "ls-tree", "-r", "-z", "--name-only", tree, ...only]
      : ["--literal-pathspecs", "diff-tree", "-r", "-z", "--name-only", "--no-renames", head, tree, ...only]))
    const marked = changed.length === 0
      ? []
      : parts((yield* git(folder, ["--literal-pathspecs", "grep", "-l", "-z", "-I", "--no-textconv", "-E", MARKER, tree, "--", ...changed], true, yield* noAttributes(folder))).output).map((p) => p.slice(tree.length + 1))
    const within = (path: string) => paths === undefined || paths.some((p) => covers(p, path))
    const left = byName(new Set([...unmerged.filter(within), ...marked]))
    if (left.length > 0) return { unresolved: left }
    const merging = paths === undefined ? yield* tipOf(folder, "MERGE_HEAD") : undefined
    const agree = (to: string | undefined) => (to === undefined || unmerged.length > 0 ? Effect.void : must(folder, ["read-tree", to]).pipe(Effect.asVoid))
    if (changed.length === 0 && merging === undefined) {
      yield* agree(head)
      return { commit: undefined }
    }
    const parents = [...(head === undefined ? [] : ["-p", head]), ...(merging === undefined ? [] : ["-p", merging])]
    const made = (yield* must(folder, ["commit-tree", tree, ...parents, "-m", message])).trim()
    yield* must(folder, ["update-ref", "-m", `commit: ${message}`, "HEAD", made, head ?? ""])
    if (merging !== undefined) yield* must(folder, ["merge", "--quit"])
    yield* agree(made)
    return { commit: made }
  })

/**
 * The checkout of `line` at `checkout`, made by git. Where the line does not
 * yet exist it is made from `from`; where its checkout is there, it is taken up.
 */
export const checkoutOf = (repository: string, line: string, from: string, checkout: string): Effect.Effect<void, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const listed = yield* must(repository, ["worktree", "list", "--porcelain", "-z"], false)
    if (parts(listed).includes(`worktree ${checkout}`)) return
    yield* must(repository, ["worktree", "prune"], false)
    const exists = (yield* tipOf(repository, `refs/heads/${line}`)) !== undefined
    yield* must(repository, exists ? ["worktree", "add", "-q", checkout, line] : ["worktree", "add", "-q", "-b", line, checkout, from], false, yield* noAttributes(repository, false))
  })

export type Merged =
  | { readonly merged: "yes"; readonly changed: boolean }
  | { readonly merged: "conflict"; readonly files: readonly string[] }
  | { readonly merged: "refused"; readonly why: string }

/**
 * Merges the line `from` into the line checked out in `folder`. A merge git
 * cannot make by itself is left as git leaves it, with the files it could not
 * merge named.
 */
export const merge = (folder: string, from: string, message: string, fastForward: boolean): Effect.Effect<Merged, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const before = yield* tipOf(folder, "HEAD")
    const o = yield* git(folder, ["merge", "--no-edit", fastForward ? "--ff" : "--no-ff", "-m", message, from], true, yield* noAttributes(folder))
    if (o.code === 0) return { merged: "yes", changed: (yield* tipOf(folder, "HEAD")) !== before } as const
    const files = parts(yield* must(folder, ["diff", "--name-only", "--diff-filter=U", "-z"]))
    return files.length > 0 ? ({ merged: "conflict", files } as const) : ({ merged: "refused", why: (o.errors || o.output).trim() } as const)
  })

/** The file at `path` as the commit `from` has it, put in the checkout and in git's index by git. */
export const takeFrom = (folder: string, from: string, path: string): Effect.Effect<void, LineRefused, Spawner> =>
  noAttributes(folder).pipe(Effect.flatMap((none) => must(folder, ["checkout", from, "--", path], true, none)), Effect.asVoid)

/** The line checked out in `folder` holds every commit of `name`. */
export const holdsAll = (folder: string, name: string): Effect.Effect<boolean, LineRefused, Spawner> =>
  git(folder, ["merge-base", "--is-ancestor", name, "HEAD"]).pipe(Effect.map((o) => o.code === 0))

/** The files that differ between two commits, or over a range such as `a...b`, with how many lines of each were added or taken out. */
export const changedLines = (folder: string, from: string, to?: string): Effect.Effect<readonly { readonly path: string; readonly lines: number }[], LineRefused, Spawner> =>
  noAttributes(folder).pipe(
    Effect.flatMap((none) => must(folder, ["diff", "--numstat", "--no-renames", "--no-textconv", "--no-ext-diff", "-z", from, ...(to === undefined ? [] : [to])], true, none)),
    Effect.map((out) =>
      parts(out).map((entry) => {
        const [added = "0", removed = "0", ...path] = entry.split("\t")
        const count = (n: string): number => (n === "-" ? 0 : Number(n))
        return { path: path.join("\t"), lines: count(added) + count(removed) }
      })
    )
  )

/** The lines of work whose names start with `prefix`. */
export const linesNamed = (folder: string, prefix: string): Effect.Effect<readonly string[], LineRefused, Spawner> =>
  must(folder, ["for-each-ref", "--format=%(refname:short)", `refs/heads/${prefix}`]).pipe(
    Effect.map((out) => out.split("\n").filter((l) => l !== ""))
  )

/** The merge commits on `line`, newest first, each with its parents. */
export const mergesOn = (folder: string, line: string): Effect.Effect<readonly { readonly commit: string; readonly parents: readonly string[] }[], LineRefused, Spawner> =>
  must(folder, ["rev-list", "--merges", "--parents", line]).pipe(
    Effect.map((out) =>
      out.split("\n").filter((l) => l !== "").map((l) => {
        const [commit = "", ...parents] = l.split(" ")
        return { commit, parents }
      })
    )
  )
