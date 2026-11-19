/**
 * Gathering the facts of one checkout as it is now, for the algorithms: the
 * content identity of each asset (C1, through the git service), the branch's
 * ticket, and for each vector its checks, its condition, the condition of its
 * decision, its verdict and its answer with the identities each was given on.
 * The flows decide nothing here; they hand the snapshot to the algorithms.
 * Nothing is taken from the event log (guard rail 3).
 *
 * The snapshot of a ticket's checkout is kept there, each time it is gathered,
 * as the record `show` reads in place of gathering (D74).
 *
 * @uses C1 C3 C4 C14 C5 C6 H5
 * @is REQ-FLOW-003 REQ-FLOW-005 REQ-ALG-001 REQ-ALG-012
 */
import * as Effect from "effect/Effect"
import { fieldsOf } from "../kit/field_lines.js"
import { read } from "../kit/lossless_encoding.js"
import type { Identities } from "../kit/content_addressing.js"
import { pathsOf, type Vector } from "../graph/terms.js"
import { takesPart } from "../algorithms/applies.js"
import type { Given, Snapshot, VectorFacts } from "../algorithms/facts.js"
import { identity } from "../algorithms/identity.js"
import { entryOf } from "../algorithms/passes.js"
import { Checks, type Ran, type Site } from "../services/checks.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Questions } from "../services/questions.js"
import type { Flow } from "../services/services.js"
import { answerPath, at, boardOf, checkoutOf, foundPath, givenPath, GivenShape, keep, laneOfTicket, LOCAL, lineOf, nodes, PLACES, placesOf, ticketPath, VerdictShape, vectors, type Fault, type Workspace } from "./workspace.js"

/** One checkout: main's, or a ticket's with its ticket. */
export interface Here {
  readonly folder: string
  /** The line its commits go on: main, or the ticket's branch. */
  readonly line: string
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
    return { folder, line: lineOf(ticket), ticket: ticketPath(lane, ticket), ...(lane === "active" ? {} : { onMain: ticketPath("active", ticket) }) }
  })

export interface Gathered {
  readonly snapshot: Snapshot
  readonly tree: Identities
  /** What each check of each vector found, by vector. */
  readonly ran: ReadonlyMap<string, readonly (readonly [string, Ran])[]>
}

/**
 * The identities of a checkout as it is now, from git's index of identities
 * there, which follows the files that changed (C1): of the whole checkout, and
 * of each file and folder at `places`. Files git ignores are no part of them
 * (REQ-ALG-001).
 */
export const identitiesIn = (folder: string, places: readonly string[]): Flow<Identities, Fault> =>
  Effect.gen(function*() {
    const files = yield* Files
    const index = at(folder, PLACES.index)
    const fresh = !(yield* files.exists(index))
    if (fresh) yield* files.makeFolder(at(folder, LOCAL))
    return yield* (yield* Git).identities(folder, index, places, fresh)
  })

const givenOf = (answer: { readonly says: "yes" | "no"; readonly on: Readonly<Record<string, string>> }, where: string): Given => ({
  says: answer.says,
  on: new Map(Object.entries(answer.on)),
  at: where
})

/**
 * The identity of each asset of a checkout now, by its node's name, with the
 * identities of the whole checkout and of each asset's files and the ticket
 * (C1). Reading them runs no check: `gather` reads them so, and the answer
 * reads them alone (D80).
 */
export const assetsNow = (ws: Workspace, here: Here): Flow<{ readonly tree: Identities; readonly identities: ReadonlyMap<string, string> }, Fault> =>
  Effect.gen(function*() {
    const assets = nodes(ws).flatMap(pathsOf)
    const tree = yield* identitiesIn(here.folder, here.ticket === undefined ? assets : [...assets, here.ticket])
    const identities = new Map<string, string>()
    for (const node of nodes(ws)) {
      const id = identity(node, tree.identities)
      if (id !== undefined) identities.set(node.name, id)
    }
    return { tree, identities }
  })

export const gather = (ws: Workspace, here: Here): Flow<Gathered, Fault> =>
  Effect.gen(function*() {
    const files = yield* Files
    const checks = yield* Checks
    const questions = yield* Questions
    const { tree, identities } = yield* assetsNow(ws, here)

    let ticket: Snapshot["ticket"] = "simplest"
    if (here.ticket !== undefined) {
      const written = (yield* files.read(at(here.folder, here.ticket))) ?? ""
      const fields = fieldsOf(written)
      if (fields.get("simplest") !== "yes") {
        const enters = fields.get("enters")
        ticket = {
          path: here.ticket,
          identity: tree.identities.get(here.ticket) ?? "",
          ...(enters === undefined ? {} : { enters }),
          ...(fields.get("small") === "yes" ? { small: true as const } : {})
        }
      }
    }

    const places = placesOf(ws)
    const facts = new Map<string, VectorFacts>()
    const ran = new Map<string, readonly (readonly [string, Ran])[]>()
    const bare: Snapshot = { identities, ticket, vectors: new Map() }
    for (const v of vectors(ws)) {
      if (!takesPart(v, bare)) continue
      const asset = v.first === true ? (here.ticket === undefined ? undefined : [here.ticket]) : v.produces === undefined ? undefined : places.get(v.produces)
      const site: Site = {
        checkout: here.folder,
        main: ws.root,
        tree,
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
    const snapshot: Snapshot = { identities, ticket, vectors: facts }
    if (here.ticket !== undefined) yield* keep(here.folder, snapshot)
    return { snapshot, tree, ran }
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
