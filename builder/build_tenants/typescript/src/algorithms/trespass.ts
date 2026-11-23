/**
 * `trespass`: what changed while a session worked, outside what its step
 * writes (D226). The identities of every file git does not ignore are taken
 * at the session's start, in the ticket's checkout and in the workspace's own
 * folder, and again when it is over; each file whose identity differs, but
 * those the step writes, is returned with its folder and whether it was
 * added, changed or removed. Of the branch's ticket each part is compared
 * apart: the user's words, the triage and the term, and the framework's part.
 * What the framework itself wrote in that time is not returned, a ticket the
 * user writes with the product's command among it; nor a file the user said
 * yes to, where its identity is the one it had at the yes. Where the
 * identities from the start are missing, it says so and returns nothing.
 *
 * @uses C2 C1 C5 C6 H1
 * @is REQ-ALG-008
 */
import type { IdentityMap } from "../kit/content_addressing.js"
import { difference } from "../kit/map_difference.js"
import { covers } from "../kit/place_containment.js"
import { pathsOf, type Vector } from "../graph/terms.js"
import { nodesOf, vectorsOf } from "../graph/walk.js"
import { placedOf, type WellFormed } from "./well_formed.js"

/** The places the definition file names for the framework's files and the ticket lanes. */
export interface FrameworkPlaces {
  /** The framework's own folder. */
  readonly folder: string
  readonly definition: string
  readonly settings: string
  readonly graph: string
  readonly registry: string
  /** The framework's own files that git holds: its ignore file and the reference-frame basis. */
  readonly own: readonly string[]
  /** The three ticket lanes. */
  readonly lanes: readonly string[]
}

/** The folder a file lies in: the ticket's checkout, where the session works, or the workspace's own folder. */
export type Folder = "checkout" | "main"

/** One file that changed while a session worked. */
export interface Changed {
  readonly path: string
  readonly folder: Folder
  readonly how: "added" | "changed" | "removed"
}

export interface Session {
  readonly graph: WellFormed
  readonly vector: Vector
  readonly kind: "work" | "evaluation"
  readonly places: FrameworkPlaces
  /** The path of the branch's ticket, where there is one. */
  readonly ticket?: string
  /**
   * The identity at the session's start and now of each file that differs in
   * the ticket's checkout, by path (C1); the parts of the branch's ticket under
   * `<ticket>#words`, `<ticket>#triage` and `<ticket>#framework`. None where
   * the identities from the start are missing.
   */
  readonly start?: IdentityMap
  readonly end?: IdentityMap
  /** The same, in the workspace's own folder, where it is not the checkout. */
  readonly mainStart?: IdentityMap
  readonly mainEnd?: IdentityMap
  /** Files the framework itself wrote in that time, by `<folder>:<path>`, with the identity it left (D227). */
  readonly framework?: IdentityMap
  /** Files the user said yes to, by `<folder>:<path>`, with the identity each had at the yes (REQ-FLOW-006). */
  readonly yes?: IdentityMap
}

/** The file at the top of the checkout where what a build leaves is listed for git to ignore. A working session may write it (D99). */
const TOP_IGNORE = ".gitignore"

/** The keys of the parts of the branch's ticket, beside its path (D202, D226). */
export const PART = "#framework"
export const WORDS = "#words"
export const TRIAGE = "#triage"

/**
 * What a step writes, in the ticket's checkout (REQ-ALG-008): for a working
 * session the nodes its vector writes and the top `.gitignore`, and for the
 * first vector's session the triage and the term of the branch's ticket; for
 * an evaluating session its findings and its verdict, and nothing else.
 * `brief` names the same places, so a session that keeps to its packet
 * changes nothing that is named to the user (D88, D99).
 */
export function writes(graph: WellFormed, vector: Vector, kind: "work" | "evaluation", ticket?: string): readonly string[] {
  if (kind === "evaluation") return vector.evaluation === undefined ? [] : [vector.evaluation.findings, vector.evaluation.verdict]
  const own = new Set(placedOf(graph, vector).writes)
  const assets = nodesOf(graph.graph, graph.registry).filter((n) => own.has(n.name)).flatMap(pathsOf)
  return [...assets, TOP_IGNORE, ...(vector.first === true && ticket !== undefined ? [`${ticket}${TRIAGE}`] : [])]
}

/** What the framework and an evaluating session write between two readings: its own folder, and the findings and verdict of each evaluation (CALCULUS L2). */
export function apart(graph: WellFormed, places: FrameworkPlaces): readonly string[] {
  return [places.folder, ...vectorsOf(graph.graph, graph.registry).flatMap((v) => (v.evaluation === undefined ? [] : [v.evaluation.findings, v.evaluation.verdict]))]
}

/** The files of one folder whose identity differs, as added, changed or removed (C2). */
const differing = (start: IdentityMap, end: IdentityMap, folder: Folder): readonly Changed[] => {
  const d = difference(start, end)
  return [
    ...d.added.map((path) => ({ path, folder, how: "added" as const })),
    ...d.changed.map((path) => ({ path, folder, how: "changed" as const })),
    ...d.removed.map((path) => ({ path, folder, how: "removed" as const }))
  ]
}

/**
 * Each file that changed while the session worked, outside what its step
 * writes; or `missing` where the identities from its start are not there.
 * The branch's ticket is returned once, by its path, where a part of it the
 * step does not write differs.
 */
export function trespass(s: Session): readonly Changed[] | "missing" {
  if (s.start === undefined || s.end === undefined) return "missing"
  const free = writes(s.graph, s.vector, s.kind, s.ticket)
  const left = (folder: Folder, path: string, now: string | undefined): boolean => {
    const key = `${folder}:${path}`
    return (now !== undefined && s.framework?.get(key) === now) || s.yes?.get(key) === (now ?? "")
  }
  const inCheckout = differing(s.start, s.end, "checkout").filter((c) => {
    // The ticket's whole file is compared by its parts (D202, D226).
    if (s.ticket !== undefined && c.path === s.ticket && s.start?.has(`${s.ticket}${PART}`) === true) return false
    if (free.some((place) => covers(place, c.path) || place === c.path)) return false
    return !left("checkout", c.path, s.end?.get(c.path))
  })
  const ticketPart = s.ticket === undefined ? [] : inCheckout.filter((c) => c.path.startsWith(`${s.ticket}#`))
  const files = inCheckout.filter((c) => s.ticket === undefined || !c.path.startsWith(`${s.ticket}#`))
  const ticket: readonly Changed[] = ticketPart.length === 0 || s.ticket === undefined ? [] : [{ path: s.ticket, folder: "checkout", how: "changed" }]
  const onMain = differing(s.mainStart ?? new Map(), s.mainEnd ?? new Map(), "main").filter((c) => !left("main", c.path, s.mainEnd?.get(c.path)))
  return [...ticket, ...files, ...onMain]
}
