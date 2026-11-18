/**
 * Three-way merge from a common ancestor: git's merge of two lines of work.
 * This is the one module that asks git to keep lines of work: to make a
 * repository, a branch and its checkout, to commit on a line, to merge one
 * line into another, and to say what a line changed. It decides nothing about
 * which side of a merge is right. It starts git through the supervised child
 * (C12).
 *
 * @carries C13
 */
import * as Effect from "effect/Effect"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { supervise, type Outcome } from "./supervised_child.js"

type Spawner = ChildProcessSpawner.ChildProcessSpawner

/** Git could not do what it was asked, and why. */
export class LineRefused {
  readonly _tag = "LineRefused"
  constructor(readonly folder: string, readonly asked: string, readonly why: string) {}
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
/** The commits are the framework's: made under its name, with no hook or signing of the user's in the way. */
const env = {
  ...clean,
  GIT_AUTHOR_NAME: "STDO Builder",
  GIT_AUTHOR_EMAIL: "stdo-builder@localhost",
  GIT_COMMITTER_NAME: "STDO Builder",
  GIT_COMMITTER_EMAIL: "stdo-builder@localhost",
  GIT_TERMINAL_PROMPT: "0",
  GIT_EDITOR: "true"
}
const settings = ["-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null"]

type Returned = Extract<Outcome, { outcome: "returned" }>

const git = (folder: string, args: readonly string[]): Effect.Effect<Returned, LineRefused, Spawner> =>
  supervise({ command: "git", args: [...settings, ...args], cwd: folder, deadline: 10 * MINUTE, env }).pipe(
    Effect.flatMap((o) =>
      o.outcome === "returned"
        ? Effect.succeed(o)
        : Effect.fail(new LineRefused(folder, args.join(" "), o.outcome === "ran over" ? "git ran over" : o.why))
    )
  )

/** Git, which must exit with zero; its output. */
const must = (folder: string, args: readonly string[]): Effect.Effect<string, LineRefused, Spawner> =>
  git(folder, args).pipe(
    Effect.flatMap((o) => (o.code === 0 ? Effect.succeed(o.output) : Effect.fail(new LineRefused(folder, args.join(" "), o.errors.trim() || o.output.trim()))))
  )

const parts = (output: string): readonly string[] => output.split("\0").filter((p) => p !== "")

/** The folder is the top of a repository of its own. */
export const isRepository = (folder: string): Effect.Effect<boolean, LineRefused, Spawner> =>
  git(folder, ["rev-parse", "--show-prefix"]).pipe(Effect.map((o) => o.code === 0 && o.output.trim() === ""))

/** Makes the folder a repository whose first line of work is `line`. */
export const makeRepository = (folder: string, line: string): Effect.Effect<void, LineRefused, Spawner> =>
  must(folder, ["init", "-q", "-b", line]).pipe(Effect.asVoid)

/** The line of work the folder has checked out. */
export const currentLine = (folder: string): Effect.Effect<string, LineRefused, Spawner> =>
  must(folder, ["symbolic-ref", "--short", "HEAD"]).pipe(Effect.map((out) => out.trim()))

/** The commit a line or other name stands for, or undefined. */
export const tipOf = (folder: string, name: string): Effect.Effect<string | undefined, LineRefused, Spawner> =>
  git(folder, ["rev-parse", "--verify", "--quiet", `${name}^{commit}`]).pipe(Effect.map((o) => (o.code === 0 ? o.output.trim() : undefined)))

/** A line git writes to mark where it could not merge, at the start of a line: `<<<<<<<` or `>>>>>>>`. */
const MARKER = "^(<<<<<<<|>>>>>>>)( |$)"

/**
 * The files a commit in `folder`, or only at `paths`, would take with a merge
 * git could not make: those git left unmerged, and the changed files that hold
 * a line marking a conflict. A merge in progress whose files are all resolved
 * is not among them; a commit completes it.
 */
export const unresolved = (folder: string, paths?: readonly string[]): Effect.Effect<readonly string[], LineRefused, Spawner> =>
  Effect.gen(function*() {
    const only = paths === undefined ? [] : ["--", ...paths]
    const unmerged = parts(yield* must(folder, ["diff", "--name-only", "--diff-filter=U", "-z", ...only]))
    const head = yield* tipOf(folder, "HEAD")
    const changed = [
      ...parts(yield* must(folder, head === undefined ? ["ls-files", "-z", ...only] : ["diff", "--name-only", "-z", "HEAD", ...only])),
      ...parts(yield* must(folder, ["ls-files", "-z", "--others", "--exclude-standard", ...only]))
    ]
    const marked = changed.length === 0 ? [] : parts((yield* git(folder, ["grep", "-l", "-z", "-I", "--untracked", "-E", MARKER, "--", ...changed])).output)
    return [...new Set([...unmerged, ...marked])].sort()
  })

/**
 * Commits what changed in the checkout, or only at `paths`, with `message`.
 * Gives the new commit, or undefined when nothing changed. A merge git could
 * not make is never committed: where `unresolved` names a file, nothing is.
 * A merge in progress whose files are resolved is committed, even where they
 * were resolved to what the line already held.
 */
export const commit = (folder: string, message: string, paths?: readonly string[]): Effect.Effect<string | undefined, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const only = paths === undefined ? [] : ["--", ...paths]
    const left = yield* unresolved(folder, paths)
    if (left.length > 0) return yield* Effect.fail(new LineRefused(folder, "commit", `git could not merge ${left.join(", ")}, and the merge is not resolved`))
    yield* must(folder, ["add", "-A", ...only])
    const staged = yield* git(folder, ["diff", "--cached", "--quiet", ...only])
    const merging = paths === undefined && (yield* tipOf(folder, "MERGE_HEAD")) !== undefined
    if (staged.code === 0 && !merging) return undefined
    yield* must(folder, ["commit", "-q", "--no-verify", "-m", message, ...only])
    return (yield* must(folder, ["rev-parse", "HEAD"])).trim()
  })

/**
 * The checkout of `line` at `checkout`, made by git. Where the line does not
 * yet exist it is made from `from`; where its checkout is there, it is taken up.
 */
export const checkoutOf = (repository: string, line: string, from: string, checkout: string): Effect.Effect<void, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const listed = yield* must(repository, ["worktree", "list", "--porcelain", "-z"])
    if (parts(listed).includes(`worktree ${checkout}`)) return
    yield* must(repository, ["worktree", "prune"])
    const exists = (yield* tipOf(repository, `refs/heads/${line}`)) !== undefined
    yield* must(repository, exists ? ["worktree", "add", "-q", checkout, line] : ["worktree", "add", "-q", "-b", line, checkout, from])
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
    const o = yield* git(folder, ["merge", "--no-edit", fastForward ? "--ff" : "--no-ff", "-m", message, from])
    if (o.code === 0) return { merged: "yes", changed: (yield* tipOf(folder, "HEAD")) !== before } as const
    const files = parts(yield* must(folder, ["diff", "--name-only", "--diff-filter=U", "-z"]))
    return files.length > 0 ? ({ merged: "conflict", files } as const) : ({ merged: "refused", why: (o.errors || o.output).trim() } as const)
  })

/** The file at `path` as the commit `from` has it, put in the checkout and in git's index by git. */
export const takeFrom = (folder: string, from: string, path: string): Effect.Effect<void, LineRefused, Spawner> =>
  must(folder, ["checkout", from, "--", path]).pipe(Effect.asVoid)

/** The line checked out in `folder` holds every commit of `name`. */
export const holdsAll = (folder: string, name: string): Effect.Effect<boolean, LineRefused, Spawner> =>
  git(folder, ["merge-base", "--is-ancestor", name, "HEAD"]).pipe(Effect.map((o) => o.code === 0))

/** The files that differ between two commits, or over a range such as `a...b`, with how many lines of each were added or taken out. */
export const changedLines = (folder: string, from: string, to?: string): Effect.Effect<readonly { readonly path: string; readonly lines: number }[], LineRefused, Spawner> =>
  must(folder, ["diff", "--numstat", "--no-renames", "-z", from, ...(to === undefined ? [] : [to])]).pipe(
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
