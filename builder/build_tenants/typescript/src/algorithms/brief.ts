/**
 * `brief`: what a session is given for a step, by name and by path only. A
 * working session is told what the vector needs and must produce, what must be
 * true of the result, the checks, which needed assets changed, where what the
 * checks last found is kept, and the branch's ticket. An evaluating session is
 * told what to judge, against what, and where to write. Both are told whether
 * the ticket was confirmed as small work: placed as small, with the user's
 * answer of yes on the placing standing (REQ-FLOW-004). For small work they
 * are told that the asset is to cover what the ticket asks and no more, and
 * that it is judged on that alone.
 *
 * @uses C2 C4 C5 C6
 * @is REQ-ALG-007
 */
import { pathsOf, type Vector } from "../graph/terms.js"
import { nodesOf, vectorsOf } from "../graph/walk.js"
import { factsOf, TICKET, type Snapshot } from "./facts.js"
import { changed } from "./open.js"
import { standing } from "./passes.js"
import type { WellFormed } from "./well_formed.js"

export interface Asset {
  readonly name: string
  readonly place: string
  readonly changed?: true
}

export interface WorkBrief {
  readonly kind: "work"
  readonly vector: string
  /** The ticket was confirmed as small work. */
  readonly small: boolean
  readonly produce: Asset
  readonly needs: readonly Asset[]
  readonly result: readonly string[]
  readonly checks: readonly string[]
  /** Where what the checks last found is kept. */
  readonly found?: string
  /** The branch's ticket, the only ticket a brief names. */
  readonly ticket?: Asset
  /** Where the user's answer of no, with its reason, is kept. */
  readonly answer?: string
}

export interface EvaluationBrief {
  readonly kind: "evaluation"
  readonly vector: string
  /** The ticket was confirmed as small work. */
  readonly small: boolean
  readonly judge: Asset
  readonly against: readonly Asset[]
  readonly findings: string
  readonly verdict: string
}

export type Brief = WorkBrief | EvaluationBrief

/** The brief, or undefined for an evaluating session on a vector that declares no evaluation. */
export function brief(graph: WellFormed, vector: Vector, kind: "work" | "evaluation", snapshot: Snapshot): Brief | undefined {
  const places = new Map(nodesOf(graph.graph, graph.registry).map((n) => [n.name, pathsOf(n).join(", ")]))
  const ticket = snapshot.ticket === "simplest" ? undefined : snapshot.ticket
  const assetOf = (name: string, isChanged = false): Asset => {
    const place = name === TICKET ? (ticket?.path ?? "") : (places.get(name) ?? "")
    return isChanged ? { name, place, changed: true } : { name, place }
  }
  const produced = vector.first === true ? TICKET : (vector.produces ?? TICKET)
  // Confirmed as small work: placed as small, and the user's answer of yes on the placing stands.
  const placing = vectorsOf(graph.graph, graph.registry).find((v) => v.first === true)
  const small = ticket?.small === true && placing !== undefined && standing(factsOf(snapshot, placing.name).answer, placing, snapshot)?.says === "yes"
  if (kind === "evaluation") {
    const evaluation = vector.evaluation
    if (evaluation === undefined) return undefined
    return {
      kind,
      vector: vector.name,
      small,
      judge: assetOf(produced),
      against: evaluation.against.map((name) => assetOf(name)),
      findings: evaluation.findings,
      verdict: evaluation.verdict
    }
  }
  const differs = new Set(changed(vector, snapshot))
  const facts = factsOf(snapshot, vector.name)
  const work: WorkBrief = {
    kind,
    vector: vector.name,
    small,
    produce: assetOf(produced),
    needs: vector.needs.map((name) => assetOf(name, differs.has(name))),
    result: vector.result,
    checks: vector.checks.map((c) => c.name),
    ...(facts.found === undefined ? {} : { found: facts.found }),
    ...(ticket === undefined ? {} : { ticket: assetOf(TICKET, differs.has(TICKET)) }),
    ...(facts.answer?.says === "no" && facts.answer.at !== undefined ? { answer: facts.answer.at } : {})
  }
  return work
}

/** What a brief says of small work: whether the ticket was confirmed as such, and for small work what the asset is to cover. */
export const SMALL = "work: confirmed as small work. The asset is to cover what the ticket asks and no more, and it is judged on that alone."
export const NOT_SMALL = "work: not confirmed as small work."

/** The brief as the lines a session reads. */
export function lines(b: Brief): readonly string[] {
  const asset = (a: Asset): string => `${a.name} at ${a.place}${a.changed === true ? " (changed)" : ""}`
  const small = b.small ? SMALL : NOT_SMALL
  if (b.kind === "evaluation") {
    return [
      `vector: ${b.vector}`,
      small,
      `judge: ${asset(b.judge)}`,
      ...b.against.map((a) => `against: ${asset(a)}`),
      `findings: ${b.findings}`,
      `verdict: ${b.verdict}`
    ]
  }
  return [
    `vector: ${b.vector}`,
    small,
    `produce: ${asset(b.produce)}`,
    ...b.needs.map((a) => `need: ${asset(a)}`),
    ...b.result.map((r) => `result: ${r}`),
    ...b.checks.map((c) => `check: ${c}`),
    ...(b.found === undefined ? [] : [`found: ${b.found}`]),
    ...(b.ticket === undefined ? [] : [`ticket: ${b.ticket.place}${b.ticket.changed === true ? " (changed)" : ""}`]),
    ...(b.answer === undefined ? [] : [`answer: ${b.answer}`])
  ]
}
