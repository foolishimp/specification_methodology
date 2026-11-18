/**
 * Gathering the facts of one checkout as it is now, for the algorithms: the
 * content identity of each asset (C1, through the git service), read from the
 * files the disk holds at its place and from nothing git keeps (D53), the
 * branch's ticket, and for each vector its checks, its condition, the condition of its
 * decision, its verdict and its answer with the identities each was given on.
 * The flows decide nothing here; they hand the snapshot to the algorithms.
 * Nothing is taken from the event log (guard rail 3).
 *
 * @uses C1 C3 C4 C14 C5 C6
 * @is REQ-FLOW-003 REQ-FLOW-005 REQ-ALG-001
 */
import * as Effect from "effect/Effect"
import { fieldsOf, read } from "../kit/lossless_encoding.js"
import type { Identities } from "../kit/content_addressing.js"
import type { Vector } from "../graph/terms.js"
import { takesPart } from "../algorithms/applies.js"
import type { Given, Snapshot, VectorFacts } from "../algorithms/facts.js"
import { identity } from "../algorithms/identity.js"
import { entryOf } from "../algorithms/passes.js"
import { Checks, type Ran, type Site } from "../services/checks.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Questions } from "../services/questions.js"
import type { Flow } from "../services/services.js"
import { answerPath, at, boardOf, checkoutOf, foundPath, givenPath, GivenShape, laneOfTicket, nodes, PLACES, placesOf, ticketPath, VerdictShape, vectors, type Fault, type Workspace } from "./workspace.js"

/** One checkout: main's, or a ticket's with its ticket. */
export interface Here {
  readonly folder: string
  /** The branch's ticket, by its path in the checkout. */
  readonly ticket?: string
  /** The ticket's path on main, where it lies in another lane there than on the branch. */
  readonly onMain?: string
}

/**
 * A ticket's checkout, with the ticket where it lies on the branch: in the
 * active lane, or in the done lane where a run moved it there and was stopped
 * before the merge, or main was returned to a commit before it. On main the
 * ticket lies in the active lane.
 */
export const hereOf = (ws: Workspace, ticket: string): Flow<Here> =>
  Effect.gen(function*() {
    const folder = checkoutOf(ws.root, ticket)
    const lane = laneOfTicket(yield* boardOf(folder), ticket) ?? "active"
    return { folder, ticket: ticketPath(lane, ticket), ...(lane === "active" ? {} : { onMain: ticketPath("active", ticket) }) }
  })

export interface Gathered {
  readonly snapshot: Snapshot
  readonly tree: Identities
  /** What each check of each vector found, by vector. */
  readonly ran: ReadonlyMap<string, readonly (readonly [string, Ran])[]>
}

/**
 * The identities of the assets and of the branch's ticket, by content alone
 * (C1, D53): of every file the disk holds at an asset's place, except a file
 * git is set to ignore, which is no part of an asset (REQ-ALG-001), and a
 * folder named .git, which git never holds; and of each folder above one.
 */
export const assetsOf = (ws: Workspace, here: Here): Flow<Identities, Fault> =>
  Effect.gen(function*() {
    const git = yield* Git
    const places = nodes(ws).map((n) => n.place)
    const ignored = new Set(yield* git.ignored(here.folder, places))
    const leftOut = (path: string): boolean => {
      const steps = path.split("/")
      if (steps.includes(".git") || ignored.has(path)) return true
      for (let i = 1; i < steps.length; i++) if (ignored.has(`${steps.slice(0, i).join("/")}/`)) return true
      return false
    }
    const found = yield* (yield* Files).found(here.folder, here.ticket === undefined ? places : [...places, here.ticket])
    return yield* git.identities(here.folder, found.filter((f) => f.path === here.ticket || !leftOut(f.path)))
  })

/** The root of the whole checkout from git's index of identities, which follows what changed: a key of the checks' memo, and nothing else (D53). */
const memoRootOf = (folder: string): Flow<string | undefined> =>
  Effect.gen(function*() {
    const made = yield* (yield* Files).makeFolder(at(folder, PLACES.index.slice(0, PLACES.index.lastIndexOf("/")))).pipe(Effect.as(true), Effect.orElseSucceed(() => false))
    return made ? yield* (yield* Git).rootOf(folder, at(folder, PLACES.index)) : undefined
  })

const givenOf = (answer: { readonly says: "yes" | "no"; readonly on: Readonly<Record<string, string>> }, where: string): Given => ({
  says: answer.says,
  on: new Map(Object.entries(answer.on)),
  at: where
})

export const gather = (ws: Workspace, here: Here): Flow<Gathered, Fault> =>
  Effect.gen(function*() {
    const files = yield* Files
    const checks = yield* Checks
    const questions = yield* Questions
    const tree = yield* assetsOf(ws, here)
    const memoRoot = yield* memoRootOf(here.folder)
    const identities = new Map<string, string>()
    for (const node of nodes(ws)) {
      const id = identity(node, tree.identities)
      if (id !== undefined) identities.set(node.name, id)
    }

    let ticket: Snapshot["ticket"] = "simplest"
    if (here.ticket !== undefined) {
      const written = (yield* files.read(at(here.folder, here.ticket))) ?? ""
      const fields = fieldsOf(written)
      if (fields.get("simplest") !== "yes") {
        const enters = fields.get("enters")
        ticket = { path: here.ticket, identity: tree.identities.get(here.ticket) ?? "", ...(enters === undefined ? {} : { enters }) }
      }
    }

    const places = placesOf(ws)
    const facts = new Map<string, VectorFacts>()
    const ran = new Map<string, readonly (readonly [string, Ran])[]>()
    const bare: Snapshot = { identities, ticket, vectors: new Map() }
    for (const v of vectors(ws)) {
      if (!takesPart(v, bare)) continue
      const asset = v.first === true ? here.ticket : v.produces === undefined ? undefined : places.get(v.produces)
      const site: Site = {
        checkout: here.folder,
        main: ws.root,
        tree,
        ...(memoRoot === undefined ? {} : { workspace: memoRoot }),
        ...(asset === undefined ? {} : { asset }),
        ...(here.ticket === undefined ? {} : { ticket: here.ticket }),
        ...(here.onMain === undefined ? {} : { ticketOnMain: here.onMain }),
        places,
        minutes: v.minutes ?? 60
      }
      const condition = v.condition === undefined ? undefined : (yield* checks.run(v.condition, site)).result
      const asks = v.decision?.when === undefined ? undefined : (yield* checks.run(v.decision.when, site)).result
      const results: (readonly [string, Ran])[] = []
      if (condition === undefined || condition === "yes") for (const c of v.checks) results.push([c.name, yield* checks.run(c, site)])
      ran.set(v.name, results)
      const verdict = v.evaluation === undefined ? undefined : yield* verdictOf(here.folder, v)
      const answer = yield* questions.answerAt(at(here.folder, answerPath(v.name)))
      const found = (yield* files.exists(at(here.folder, foundPath(v.name)))) ? foundPath(v.name) : undefined
      facts.set(v.name, {
        checks: new Map(results.map(([name, r]) => [name, { result: r.result, found: r.found }])),
        ...(condition === undefined ? {} : { condition }),
        ...(asks === undefined ? {} : { asks }),
        ...(verdict === undefined ? {} : { verdict }),
        ...(answer === undefined ? {} : { answer: givenOf(answer, answerPath(v.name)) }),
        ...(found === undefined ? {} : { found }),
        ...(v.first === true && ticket !== "simplest" ? { entry: entryOf(vectors(ws), ticket.enters) } : {})
      })
    }
    return { snapshot: { identities, ticket, vectors: facts }, tree, ran }
  })

/** The verdict the evaluating session wrote, with the identities the framework wrote it was given on. */
const verdictOf = (folder: string, v: Vector): Flow<Given | undefined> =>
  Effect.gen(function*() {
    if (v.evaluation === undefined) return undefined
    const files = yield* Files
    const verdictText = yield* files.read(at(folder, v.evaluation.verdict))
    const givenText = yield* files.read(at(folder, givenPath(v.name)))
    if (verdictText === undefined || givenText === undefined) return undefined
    const verdict = read(VerdictShape, verdictText)
    const given = read(GivenShape, givenText)
    if ("refused" in verdict || "refused" in given || given.value.verdict !== v.evaluation.verdict) return undefined
    return { says: verdict.value.verdict, on: new Map(Object.entries(given.value.on)), at: v.evaluation.verdict }
  })
