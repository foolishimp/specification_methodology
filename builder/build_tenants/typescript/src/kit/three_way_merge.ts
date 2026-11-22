/**
 * Three-way merge from a common ancestor: git's merge of two lines of work.
 * This is the one module that asks git to keep lines of work: to make a
 * repository and to say the top of the one a folder lies in, a branch and its
 * checkout, to commit on a line, to merge one
 * line into another, and to say what a line changed. It decides nothing about
 * which side of a merge is right. It starts git through the supervised child
 * (C12).
 *
 * A commit is made the way git makes one, from the files of the folder, and
 * goes on the line it names.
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
/**
 * Git starts no upkeep of its own after a merge, either: that runs detached,
 * past the child's return and its deadline (C12), and at 100,000 files
 * (REQ-PARAM-001) it is still writing in the workspace when the command has
 * ended. The user's own git commands keep the repository as its settings say.
 */
const settings = ["-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", "-c", "gc.auto=0", "-c", "maintenance.auto=false"]

type Returned = Extract<Outcome, { outcome: "returned" }>
type Env = Readonly<Record<string, string>>

const git = (folder: string, args: readonly string[], extra: Env = {}): Effect.Effect<Returned, LineRefused, Spawner> =>
  supervise({ command: "git", args: [...settings, ...args], cwd: folder, deadline: 10 * MINUTE, env: { ...env, ...extra } }).pipe(
    Effect.flatMap((o) =>
      o.outcome === "returned"
        ? Effect.succeed(o)
        : Effect.fail(new LineRefused(folder, args.join(" "), o.outcome === "ran over" ? "git ran over" : o.why))
    )
  )

/** Git, which must exit with zero; its output. */
const must = (folder: string, args: readonly string[], extra: Env = {}): Effect.Effect<string, LineRefused, Spawner> =>
  git(folder, args, extra).pipe(
    Effect.flatMap((o) => (o.code === 0 ? Effect.succeed(o.output) : Effect.fail(new LineRefused(folder, args.join(" "), o.errors.trim() || o.output.trim()))))
  )

const parts = (output: string): readonly string[] => output.split("\0").filter((p) => p !== "")

/** The most bytes of paths one call of git is given, well within what a system lets one command line hold. */
const PATH_BYTES = 64 * 1024

/** The paths in groups, each within PATH_BYTES, in their order: a commit may change every file of a workspace of 100,000 (REQ-PARAM-001). */
const inGroups = (paths: readonly string[]): readonly (readonly string[])[] => {
  const groups: string[][] = []
  let bytes = PATH_BYTES
  for (const path of paths) {
    // A UTF-16 unit of a path is at most three bytes on the command line.
    const size = 3 * path.length + 1
    if (bytes + size > PATH_BYTES) {
      groups.push([])
      bytes = 0
    }
    groups[groups.length - 1]?.push(path)
    bytes += size
  }
  return groups
}

/**
 * The top folder of the repository the folder lies in, as git gives it; none
 * only where git says the folder is in no repository. Git's words are read in
 * English, so this one call sets `LC_ALL=C`. Any other refusal is refused.
 */
export const topOf = (folder: string): Effect.Effect<string | undefined, LineRefused, Spawner> =>
  git(folder, ["rev-parse", "--show-toplevel"], { LC_ALL: "C" }).pipe(
    Effect.flatMap((o) =>
      o.code === 0
        ? Effect.succeed(o.output.trim())
        : o.errors.includes("not a git repository")
        ? Effect.succeed(undefined)
        : Effect.fail(new LineRefused(folder, "rev-parse --show-toplevel", o.errors.trim() || o.output.trim()))
    )
  )

/** Makes the folder a repository whose first line of work is `line`. */
export const makeRepository = (folder: string, line: string): Effect.Effect<void, LineRefused, Spawner> =>
  must(folder, ["init", "-q", "-b", line]).pipe(Effect.asVoid)

/** Where git keeps the tips of the lines of work. A line is named to git in full, so a tag of the same name does not stand for it. */
const HEADS = "refs/heads"
const refOf = (line: string): string => `${HEADS}/${line}`
/** The line a full name of git's names, or none where it names no line. */
const lineNamed = (ref: string): string | undefined => (ref !== HEADS && covers(HEADS, ref) ? ref.slice(HEADS.length + 1) : undefined)

/** The line of work the folder has checked out, by its name; none where its HEAD names a commit alone or anything but a line. */
export const currentLine = (folder: string): Effect.Effect<string | undefined, LineRefused, Spawner> =>
  git(folder, ["symbolic-ref", "-q", "HEAD"]).pipe(
    Effect.map((o) => (o.code === 0 ? lineNamed(o.output.trim()) : undefined))
  )

/** The commit a line or other name stands for, or undefined. */
export const tipOf = (folder: string, name: string): Effect.Effect<string | undefined, LineRefused, Spawner> =>
  git(folder, ["rev-parse", "--verify", "--quiet", `${name}^{commit}`]).pipe(Effect.map((o) => (o.code === 0 ? o.output.trim() : undefined)))

/** A line git writes to mark where it could not merge, at the start of a line: `<<<<<<<` or `>>>>>>>`. */
const MARKER = "^(<<<<<<<|>>>>>>>)( |$)"

/** What a commit gave: the new commit, or none where nothing changed; or, where git could not merge them, the files, and no commit. */
export type Committed = { readonly commit: string | undefined } | { readonly unresolved: readonly string[] }

/**
 * Commits what the folder holds, or what it holds at `paths`, on the line
 * named `line`, with `message`: its parent is that line's tip and that line is
 * moved, whatever the folder's HEAD names. Git stages the files from the
 * folder (`add -A`) in the folder's own index; for `paths`, first in an index
 * read from the line's tip, so the commit differs from it at the paths alone,
 * and then in the folder's own. Gives the new commit, or none when nothing
 * changed.
 *
 * A merge git could not make is never committed. Where git left a file of the
 * commit unmerged, or a file the commit changes holds a line marking a
 * conflict, nothing is committed and the files are given. A merge in progress
 * whose files are resolved is committed with both its parents, even where they
 * were resolved to what the line already held.
 */
export const commit = (folder: string, line: string, message: string, paths?: readonly string[]): Effect.Effect<Committed, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const only = paths === undefined ? [] : ["--", ...paths]
    const head = yield* tipOf(folder, refOf(line))
    const within = (path: string) => paths === undefined || paths.some((p) => covers(p, path))
    // Staging would take a file git left unmerged as resolved, so those are found first.
    const unmerged = parts(yield* must(folder, ["ls-files", "-u", "-z"])).map((e) => e.slice(e.indexOf("\t") + 1)).filter(within)
    if (unmerged.length > 0) return { unresolved: byName(new Set(unmerged)) }
    const named = paths === undefined ? undefined : (yield* must(folder, ["rev-parse", "--git-path", "stdo-builder-commit.index"])).trim()
    const index = named === undefined ? {} : { GIT_INDEX_FILE: named.startsWith("/") ? named : `${folder}/${named}` }
    if (named !== undefined) yield* must(folder, head === undefined ? ["read-tree", "--empty"] : ["read-tree", head], index)
    yield* must(folder, ["add", "-A", ...only], index)
    const tree = (yield* must(folder, ["write-tree"], index)).trim()
    const changed = parts(yield* must(folder, head === undefined ? ["ls-tree", "-r", "-z", "--name-only", tree] : ["diff-tree", "-r", "-z", "--name-only", "--no-renames", head, tree]))
    const found = yield* Effect.forEach(inGroups(changed), (group) => git(folder, ["grep", "-l", "-z", "-I", "-E", MARKER, tree, "--", ...group]))
    const marked = found.flatMap((o) => parts(o.output)).map((p) => p.slice(tree.length + 1))
    if (marked.length > 0) return { unresolved: byName(new Set(marked)) }
    const merging = paths === undefined ? yield* tipOf(folder, "MERGE_HEAD") : undefined
    if (changed.length === 0 && merging === undefined) return { commit: undefined }
    const parents = [...(head === undefined ? [] : ["-p", head]), ...(merging === undefined ? [] : ["-p", merging])]
    const made = (yield* must(folder, ["commit-tree", tree, ...parents, "-m", message])).trim()
    yield* must(folder, ["update-ref", "-m", `commit: ${message}`, refOf(line), made, head ?? ""])
    if (merging !== undefined) yield* must(folder, ["merge", "--quit"])
    if (named !== undefined) yield* must(folder, ["add", "-A", ...only])
    return { commit: made }
  })

/**
 * The checkout of `line` at `checkout`, made by git. Where the line does not
 * yet exist it is made from the line `from`; where its checkout is there, it
 * is taken up.
 */
export const checkoutOf = (repository: string, line: string, from: string, checkout: string): Effect.Effect<void, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const listed = yield* must(repository, ["worktree", "list", "--porcelain", "-z"])
    if (parts(listed).includes(`worktree ${checkout}`)) return
    yield* must(repository, ["worktree", "prune"])
    const exists = (yield* tipOf(repository, refOf(line))) !== undefined
    yield* must(repository, exists ? ["worktree", "add", "-q", checkout, line] : ["worktree", "add", "-q", "-b", line, checkout, refOf(from)])
  })

export type Merged =
  | { readonly merged: "yes"; readonly changed: boolean }
  | { readonly merged: "conflict"; readonly files: readonly string[] }
  | { readonly merged: "refused"; readonly why: string }

/**
 * Merges the line `from` into the line `line`, which `folder` has checked
 * out. Git merges into what the folder's HEAD names, so where the folder is
 * not on `line` the merge is refused, and nothing is merged. A merge git
 * cannot make by itself is left as git leaves it, with the files it could not
 * merge named.
 */
export const merge = (folder: string, line: string, from: string, message: string, fastForward: boolean): Effect.Effect<Merged, LineRefused, Spawner> =>
  Effect.gen(function*() {
    const on = yield* currentLine(folder)
    if (on !== line) return { merged: "refused", why: `${folder} is ${on === undefined ? "on no line of work" : `on ${on}`}, not on ${line}` } as const
    const before = yield* tipOf(folder, "HEAD")
    const o = yield* git(folder, ["merge", "--no-edit", fastForward ? "--ff" : "--no-ff", "-m", message, refOf(from)])
    if (o.code === 0) return { merged: "yes", changed: (yield* tipOf(folder, "HEAD")) !== before } as const
    const files = parts(yield* must(folder, ["diff", "--name-only", "--diff-filter=U", "-z"]))
    return files.length > 0 ? ({ merged: "conflict", files } as const) : ({ merged: "refused", why: (o.errors || o.output).trim() } as const)
  })

/** The file at `path` as the line `from` has it, put in the checkout and in git's index by git. */
export const takeFrom = (folder: string, from: string, path: string): Effect.Effect<void, LineRefused, Spawner> =>
  must(folder, ["checkout", refOf(from), "--", path]).pipe(Effect.asVoid)

/** The line checked out in `folder` holds every commit of the line `name`. */
export const holdsAll = (folder: string, name: string): Effect.Effect<boolean, LineRefused, Spawner> =>
  git(folder, ["merge-base", "--is-ancestor", refOf(name), "HEAD"]).pipe(Effect.map((o) => o.code === 0))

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

/** The lines of work named one of `names`, or below one of them as `stdo/x` is below `stdo`, by name. */
export const linesNamed = (folder: string, names: readonly string[]): Effect.Effect<readonly string[], LineRefused, Spawner> =>
  must(folder, ["for-each-ref", "--format=%(refname)", ...names.map(refOf)]).pipe(
    Effect.map((out) => out.split("\n").flatMap((ref) => {
      const line = lineNamed(ref)
      return line === undefined ? [] : [line]
    }))
  )

/** The merge commits on `line`, newest first, each with its parents. */
export const mergesOn = (folder: string, line: string): Effect.Effect<readonly { readonly commit: string; readonly parents: readonly string[] }[], LineRefused, Spawner> =>
  must(folder, ["rev-list", "--merges", "--parents", refOf(line)]).pipe(
    Effect.map((out) =>
      out.split("\n").filter((l) => l !== "").map((l) => {
        const [commit = "", ...parents] = l.split(" ")
        return { commit, parents }
      })
    )
  )
