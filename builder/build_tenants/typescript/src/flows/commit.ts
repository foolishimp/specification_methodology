/**
 * A commit (REQ-FLOW-001, "Commit"). Every commit the framework makes, a
 * step's result, an answer, what the user left on main, a move on the board
 * and set-up, is made here: git commits what the folder holds, files git
 * ignores left out, or only the paths named, on the folder's line by its name
 * (C13). Where git stages in an index of the commit's own, it keeps that index
 * in the folder's local place, beside C1's index of identities, so nothing is
 * kept outside the workspace (REQ-FLOW-001, D201).
 *
 * The commit of the user's change by hand gives each file it holds, so the
 * run's first words name them, also where git refuses what follows once the
 * branch is moved (REQ-FLOW-003 step 1, D259).
 *
 * @uses C13 C14 C17 H1
 * @is REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005
 */
import { decide, end, fault, sequence, using } from "../kit/calculus.js"
import { read } from "../kit/lossless_encoding.js"
import { covers } from "../kit/place_containment.js"
import { Files } from "../services/files.js"
import { Git, GitRefused, type Committed, type Happened } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { at, LOCAL, PLACES, SettingsShape, type Fault } from "./workspace.js"

// An automatic commit is not a user resolution. Preserve every request
// covered by a contrary decision, even when the edit drops the review,
// changes the subject, or substitutes a decision on unrelated words.
const intake = {
  path: PLACES.settings,
  protect: (recorded: string) => {
    const before = read(SettingsShape, recorded)
    if (!("value" in before) || !before.value.intake) return undefined
    const prior = before.value.intake.review
    return (candidate: string) => {
      const after = read(SettingsShape, candidate)
      if (!("value" in after) || !after.value.intake) return false
      if (!prior || prior.decision === "create") return true
      const next = after.value.intake.review
      return next !== undefined && next.subject === prior.subject && next.decision !== "create" &&
        prior.requests.every(id => next.requests.includes(id))
    }
  }
}

/** The message of the commit that holds what the user left uncommitted in the folder, the user's change by hand, and nothing else; an evaluating packet finds those commits by it (REQ-FLOW-003 step 1, REQ-ALG-007, D244). */
export const BY_HAND = "what the user changed by hand"

/**
 * What a run committed as the user's change by hand: the commit, the branch it
 * is on, each file that differs between the commit the folder was on and it,
 * by its name in the run's words, and whether it completes a merge in progress
 * (REQ-FLOW-003 step 1, D259).
 */
export interface ByHand {
  readonly commit: string
  readonly line: string
  readonly files: readonly string[]
  readonly merged?: true
}

/** Each file a commit holds, by its path in the workspace with what happened to it; one outside the folder at `within`, by its path from the repository's top, and said so (D240, D259). */
export const heldFrom = (within: string, files: readonly (readonly [string, Happened])[]): readonly string[] =>
  files.map(([f, how]) => (within === "" ? `${f} (${how})` : covers(within, f) ? `${f.slice(within.length + 1)} (${how})` : `${f} (${how}; from the repository's top, outside the workspace's folder)`))

/** The workspace's folder and the line its commits go on: main, or the ticket's branch, the branch the folder is on. */
export interface OnLine {
  readonly folder: string
  readonly line: string
}

/**
 * Commits the folder on its line with `message`, the whole of it or only
 * `paths`. Gives the new commit, none where nothing changed, or the files git
 * could not merge, and then commits nothing. Below the top of a larger
 * repository, a merge in progress is completed only where it takes in what
 * the line `taken` holds: main, taken into the ticket's branch (D240); any
 * other is the user's, and is left as it is (D201).
 */
export const commitOf = (on: OnLine, message: string, paths?: readonly string[], taken?: string): Flow<Committed, Fault> =>
  using(Files, (files) =>
    using(Git, (git) =>
      sequence(files.makeFolder(at(on.folder, LOCAL)), git.commit(on.folder, at(on.folder, PLACES.commitIndex), on.line, message, paths, taken, intake))))

/** Files git names from the repository's top, each by its path in the workspace where it lies in the folder at `within`; else from the repository's top, and said so (D49, D240). */
export const namedFrom = (within: string, files: readonly string[]): readonly string[] =>
  files.map((f) => (within === "" ? f : covers(within, f) ? f.slice(within.length + 1) : `${f} (from the repository's top, outside the workspace's folder)`))

/** Commits on the folder's line the file at `path` as `text` gives it, and nothing else the folder holds (REQ-FLOW-006 step 3, D227). Gives the new commit, none where the line holds that text there already. */
export const committedText = (on: OnLine, message: string, path: string, text: string): Flow<string | undefined, Fault> =>
  using(Files, (files) =>
    using(Git, (git) =>
      sequence(files.makeFolder(at(on.folder, LOCAL)), git.commitText(on.folder, at(on.folder, PLACES.commitIndex), on.line, message, path, text))))

/** As `commitOf`, where git leaving a merge it could not make is no ending of the flow's own: it is refused; and so is git's refusal of what follows once the line is moved, as where no commit came with it (D259). */
export const committed = (on: OnLine, message: string, paths?: readonly string[]): Flow<string | undefined, Fault> =>
  decide(commitOf(on, message, paths), (c) =>
    "unresolved" in c
      ? fault(new GitRefused(on.folder, `git could not merge ${namedFrom(c.within, c.unresolved).join(", ")}, and the merge is not resolved`))
      : c.refused !== undefined
      ? fault(new GitRefused(on.folder, c.refused))
      : end(c.commit))
