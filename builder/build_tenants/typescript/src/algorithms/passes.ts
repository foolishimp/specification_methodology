/**
 * `passes`: the vector's checks on the workspace, with what each found. Yes
 * only when every one passes. A verdict or an answer is read only under the
 * content identities it was given on; on changed content it counts as absent.
 * A verdict that says the evaluation cannot judge gives cannot (D90).
 *
 * The first vector for a ticket has one outcome besides its declared checks:
 * the ticket's term composes (`composes`, REQ-METHOD-006).
 *
 * @uses C3 C4 C5 C6 C14
 * @is REQ-ALG-004 REQ-METHOD-006 REQ-FLOW-004
 */
import { memo } from "../kit/memo.js"
import { all, type Tri } from "../kit/three_valued.js"
import type { Vector } from "../graph/terms.js"
import { carries, denoted, nodesOf } from "../graph/walk.js"
import { readTerm } from "../graph/written.js"
import { factsOf, TICKET, type CheckResult, type Given, type Snapshot } from "./facts.js"
import type { WellFormed } from "./well_formed.js"

export interface Outcome {
  /** A declared check, the evaluation's verdict, the user's answer, or the vector's condition. */
  readonly source: "check" | "verdict" | "answer" | "condition"
  readonly name: string
  readonly result: Tri
  readonly found?: string
}

export interface Passes {
  readonly result: Tri
  readonly outcomes: readonly Outcome[]
}

/** The vector is one the branch's ticket enters by: it produces the node the ticket names, or an asset made of it (REQ-ALG-004). */
export function isEntry(vector: Vector, snapshot: Snapshot): boolean {
  if (snapshot.ticket === "simplest" || snapshot.ticket.enters === undefined) return false
  return vector.produces === snapshot.ticket.enters || (vector.holds ?? []).includes(snapshot.ticket.enters)
}

/** The outcome the first vector for a ticket has besides its declared checks (REQ-METHOD-006). */
export const TERM = "the ticket's term composes"

/** The ticket's term, read through the constructors (C14, C5), and what it denotes in the governing graph; or why it denotes nothing. */
function termIn(graph: WellFormed, written: string | undefined): { readonly vectors: readonly Vector[] } | { readonly why: string } {
  if (written === undefined || written.trim() === "") return { why: "the ticket gives no term" }
  const read = readTerm(written)
  if ("faults" in read) return { why: `the ticket's term does not read: ${read.faults.map((f) => `${f.where}: ${f.says}`).join("; ")}` }
  return denoted(read.term, graph.graph, graph.registry)
}

/** The vectors the ticket's term names, by name, in its order; none where it does not read or denotes nothing. */
export function termOf(graph: WellFormed, written: string | undefined): readonly string[] | undefined {
  const d = termIn(graph, written)
  return "why" in d ? undefined : d.vectors.map((v) => v.name)
}

/**
 * Whether the term a ticket carries composes, and every reason it does not:
 * it reads as references to the registry, alone or in sequence, each carried
 * out by one vector of the graph (`denoted`); it does not name the first
 * vector for a ticket, since a ticket is inducted once; its first entry
 * produces the node the ticket enters at, or an asset made of it, and the
 * vector of that entry declares an evaluation or a decision (REQ-FLOW-004);
 * each entry's needs are the ticket, an asset in the workspace (`there`, by
 * node name) or what an entry before it produces; and its last entry produces
 * the node the ticket ends at, or an asset made of it. An entry's needs and
 * produces are those the registry lists, which its packet shows.
 */
export function composes(graph: WellFormed, fields: ReadonlyMap<string, string>, there: ReadonlySet<string>): CheckResult {
  const d = termIn(graph, fields.get("term"))
  if ("why" in d) return { result: "no", found: d.why }
  const nodes = new Map(nodesOf(graph.graph, graph.registry).map((n) => [n.name, n]))
  const entries = new Map(graph.registry.entries.map((e) => [e.name, e]))
  const steps = d.vectors.map((v) => ({ v, name: carries(v) ?? v.name, needs: entries.get(carries(v) ?? "")?.needs ?? [], produces: entries.get(carries(v) ?? "")?.produces ?? [] }))
  // An entry makes a node where it produces it, or an asset made of it (REQ-GRAPH-003).
  const makes = (produces: readonly string[], node: string): boolean => produces.some((p) => p === node || (nodes.get(p)?.parts ?? []).includes(node))
  const enters = fields.get("enters")
  const ends = fields.get("ends")
  const head = steps[0]
  const last = steps[steps.length - 1]
  const why: readonly string[] = [
    ...(head === undefined ? ["the term names no graph function"] : []),
    ...steps.filter((s) => s.v.first === true).map((s) => `the term names ${s.name}, the graph function of the first vector for a ticket, and a ticket is inducted once`),
    ...(enters === undefined
      ? ["the ticket names no node at which the work enters"]
      : !nodes.has(enters)
      ? [`no node of the graph is ${enters}`]
      : nodes.get(enters)?.parts !== undefined
      ? [`${enters} is made of parts; a ticket enters at one of them`]
      : head !== undefined && !makes(head.produces, enters)
      ? [`the term begins at ${head.name}, which does not produce ${enters}, the node the ticket enters at`]
      : []),
    ...(head !== undefined && head.v.evaluation === undefined && head.v.decision === undefined
      ? [`${head.v.name}, by which the ticket enters, declares neither an evaluation nor a decision`]
      : []),
    ...steps.flatMap((s, i) =>
      s.needs.filter((need) => need !== TICKET && !there.has(need) && !steps.slice(0, i).some((b) => makes(b.produces, need)))
        .map((need) => `${s.name} needs ${need}, which is not in the workspace and no entry before it produces`)),
    ...(ends === undefined
      ? ["the ticket names no node at which the work ends"]
      : last !== undefined && !makes(last.produces, ends)
      ? [`the term ends at ${last.name}, which does not produce ${ends}, the node the ticket ends at`]
      : [])
  ]
  return why.length === 0 ? { result: "yes" } : { result: "no", found: why.join("; ") }
}

/** The identity of an asset by node name, or of the branch's ticket under TICKET, now. */
export function identityNow(key: string, snapshot: Snapshot): string | undefined {
  if (key === TICKET) return snapshot.ticket === "simplest" ? undefined : snapshot.ticket.identity
  return snapshot.identities.get(key)
}

/** What a verdict or answer stands for: the vector's asset, every asset it needs and, at the entry vector, the ticket. */
export function standingKeys(vector: Vector, snapshot: Snapshot): readonly string[] {
  return [
    vector.first === true ? TICKET : (vector.produces ?? TICKET),
    ...vector.needs,
    ...(isEntry(vector, snapshot) ? [TICKET] : [])
  ]
}

const ABSENT = ""

function keyOf(keys: readonly string[], identityOf: (key: string) => string | undefined): readonly string[] {
  return keys.flatMap((key) => [key, identityOf(key) ?? ABSENT])
}

/** The verdict or answer, where it stands for the content as it is now; otherwise undefined. */
export function standing(given: Given | undefined, vector: Vector, snapshot: Snapshot): Given | undefined {
  if (given === undefined) return undefined
  const keys = standingKeys(vector, snapshot)
  const kept = memo<Given>()
  kept.keep(keyOf(keys, (key) => given.on.get(key)), given)
  return kept.lookup(keyOf(keys, (key) => identityNow(key, snapshot)))
}

function judged(source: "verdict" | "answer", given: Given | undefined, at: string | undefined): Outcome {
  if (given === undefined) return { source, name: source, result: "no", found: `no ${source} stands for the content as it is now` }
  return {
    source,
    name: source,
    result: given.says === "yes" ? "yes" : given.says === "cannot" ? "cannot" : "no",
    found: given.at ?? at ?? `the ${source} says ${given.says}`
  }
}

/** The user is asked on this vector: it declares a decision in force, no answer stands, and every other outcome passes (REQ-FLOW-006). */
export function asksUser(vector: Vector, snapshot: Snapshot): boolean {
  if (vector.decision === undefined) return false
  const outcomes = passes(vector, snapshot).outcomes
  const answer = outcomes.find((o) => o.source === "answer")
  return answer !== undefined && answer.result !== "cannot" && standing(factsOf(snapshot, vector.name).answer, vector, snapshot) === undefined &&
    outcomes.every((o) => o.source === "answer" || o.result === "yes")
}

export function passes(vector: Vector, snapshot: Snapshot): Passes {
  const facts = factsOf(snapshot, vector.name)
  const outcomes: Outcome[] = vector.checks.map((check): Outcome => {
    const got = facts.checks.get(check.name)
    if (got === undefined) return { source: "check", name: check.name, result: "cannot", found: "not run on the content as it is now" }
    return got.found === undefined
      ? { source: "check", name: check.name, result: got.result }
      : { source: "check", name: check.name, result: got.result, found: got.found }
  })
  if (vector.first === true && snapshot.ticket !== "simplest") {
    const got = facts.composes
    outcomes.push(
      got === undefined
        ? { source: "check", name: TERM, result: "cannot", found: "not run on the content as it is now" }
        : { source: "check", name: TERM, result: got.result, ...(got.found === undefined ? {} : { found: got.found }) }
    )
  }
  if (vector.evaluation !== undefined) {
    outcomes.push(judged("verdict", standing(facts.verdict, vector, snapshot), vector.evaluation.verdict))
  }
  if (vector.decision !== undefined) {
    const asked = vector.decision.when === undefined ? "yes" : (facts.asks ?? "cannot")
    if (asked === "cannot") {
      outcomes.push({ source: "answer", name: "answer", result: "cannot", found: "the condition of the decision could not be run" })
    } else if (asked === "yes") {
      outcomes.push(judged("answer", standing(facts.answer, vector, snapshot), undefined))
    }
  }
  return { result: all(outcomes.map((o) => o.result)), outcomes }
}
