/**
 * `trespass`: the protected files whose identity differs between a session's
 * start and its return. A file in a place that neither the graph nor the
 * definition file names is never returned.
 *
 * @uses C2 C1 C5 C6
 * @is REQ-ALG-008
 */
import type { IdentityMap } from "../kit/content_addressing.js"
import { difference, paths } from "../kit/map_difference.js"
import { covers, type Vector } from "../graph/terms.js"
import { nodesOf, vectorsOf } from "../graph/walk.js"
import type { WellFormed } from "./well_formed.js"

/** The places the definition file names for the framework's files and the ticket lanes. */
export interface FrameworkPlaces {
  readonly definition: string
  readonly settings: string
  readonly graph: string
  readonly registry: string
  /** Where the user's answers are kept. */
  readonly answers: string
  /** The framework's own files: what the checks found, the identities each verdict and answer was given on, the event log. */
  readonly own: readonly string[]
  /** The three ticket lanes. */
  readonly lanes: readonly string[]
}

export interface Session {
  readonly graph: WellFormed
  readonly vector: Vector
  readonly kind: "work" | "evaluation"
  readonly places: FrameworkPlaces
  /** The path of the branch's ticket, where there is one. */
  readonly ticket?: string
  /** The identity of each file at the session's start and at its return, by path (C1). */
  readonly start: IdentityMap
  readonly end: IdentityMap
}

export function trespass(s: Session): readonly string[] {
  const { graph, vector, kind, places } = s
  const assets = nodesOf(graph.graph, graph.registry)
    .filter((n) => kind === "evaluation" || n.name !== vector.produces)
    .map((n) => n.place)
  const verdicts = vectorsOf(graph.graph, graph.registry).flatMap((v) => (v.evaluation === undefined ? [] : [v.evaluation.verdict]))
  const fixed = [places.definition, places.settings, places.graph, places.registry, places.answers, ...places.own, ...assets, ...verdicts]
  const free = kind === "evaluation" && vector.evaluation !== undefined ? [vector.evaluation.findings, vector.evaluation.verdict] : []
  const ownTicket = kind === "work" && vector.first === true ? s.ticket : undefined
  const tickets = new Set(
    [...s.start.keys()].filter((path) => path !== ownTicket && places.lanes.some((lane) => covers(lane, path)))
  )
  const isProtected = (path: string): boolean =>
    !free.some((place) => covers(place, path)) && (tickets.has(path) || fixed.some((place) => covers(place, path)))
  const only = (m: ReadonlyMap<string, string>): ReadonlyMap<string, string> =>
    new Map([...m].filter(([path]) => isProtected(path)))
  return paths(difference(only(s.start), only(s.end)))
}
