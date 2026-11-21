/**
 * `passes`: the vector's checks on the workspace, with what each found. Yes
 * only when every one passes. A verdict or an answer is read only under the
 * content identities it was given on; on changed content it counts as absent.
 * A verdict that says the evaluation cannot judge gives cannot (D90).
 *
 * The first vector for a ticket has one outcome besides its declared checks:
 * the ticket's term is well formed (`composes`, REQ-METHOD-006). It reads
 * `passes` of the vectors of the needs the term does not produce.
 *
 * @uses C3 C4 C5 C6 C14
 * @is REQ-ALG-004 REQ-METHOD-006 REQ-FLOW-004
 */
import { memo } from "../kit/memo.js"
import { all, type Tri } from "../kit/three_valued.js"
import type { Vector } from "../graph/terms.js"
import { carries, denoted } from "../graph/walk.js"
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
 * The nodes a term over the governing graph produces, in the graph's order:
 * the nodes of its own workflow that have a place and are not given, in the
 * order written (REQ-GRAPH-001, REQ-GRAPH-003).
 */
export function chain(graph: WellFormed): readonly string[] {
  return graph.graph.nodes.filter((n) => n.parts === undefined && n.given !== true).map((n) => n.name)
}

/** One entry of a term: the vector that carries it out, and what the registry says it needs and produces, a node made of parts counted as its parts. */
interface Step {
  readonly v: Vector
  readonly name: string
  readonly needs: readonly string[]
  readonly makes: readonly string[]
}

function stepsOf(graph: WellFormed, vectors: readonly Vector[]): readonly Step[] {
  const entries = new Map(graph.registry.entries.map((e) => [e.name, e]))
  const parts = new Map(graph.graph.nodes.map((n) => [n.name, n.parts ?? [n.name]]))
  return vectors.map((v) => {
    const entry = entries.get(carries(v) ?? "")
    return { v, name: carries(v) ?? v.name, needs: entry?.needs ?? [], makes: (entry?.produces ?? []).flatMap((p) => parts.get(p) ?? [p]) }
  })
}

/** The needs of any of the term's entries that the term does not produce, but the ticket, each once, with the earliest entry that needs it: each must stand on the workspace as it is. */
function unmet(graph: WellFormed, steps: readonly Step[]): readonly { readonly need: string; readonly by: string }[] {
  const work = steps.filter((s) => s.v.first !== true)
  const made = new Set(work.flatMap((s) => s.makes))
  const parts = new Map(graph.graph.nodes.map((n) => [n.name, n.parts ?? [n.name]]))
  const needs = work.flatMap((s) => s.needs.map((need) => ({ need, by: s.name })))
  return needs.filter((n, i) => n.need !== TICKET && needs.findIndex((o) => o.need === n.need) === i && !(parts.get(n.need) ?? [n.need]).every((p) => made.has(p)))
}

/** The vector of the governing graph that produces a node, which says whether its asset stands. */
const ownVector = (graph: WellFormed, node: string): Vector | undefined => graph.graph.vectors.find((v) => v.produces === node)

/** The vectors whose outcomes `composes` reads beside the ticket's: the one that produces each need of any of the term's entries that the term does not produce. */
export function readsFor(graph: WellFormed, written: string | undefined): readonly Vector[] {
  const d = termIn(graph, written)
  if ("why" in d) return []
  return unmet(graph, stepsOf(graph, d.vectors)).flatMap(({ need }) => {
    const v = ownVector(graph, need)
    return v === undefined ? [] : [v]
  })
}

/** Why a needed asset does not stand on the workspace as it is: absent, or its own vector does not pass; undefined where it stands. */
function notStanding(graph: WellFormed, need: string, snapshot: Snapshot): string | undefined {
  if (!snapshot.identities.has(need)) return "which is not in the workspace"
  const own = ownVector(graph, need)
  if (own === undefined) return undefined
  const failed = passes(own, snapshot).outcomes.find((o) => o.result !== "yes")
  if (failed === undefined) return undefined
  if (failed.source === "answer") return "which the user has not accepted as it now stands"
  if (failed.source === "verdict") return "for which no verdict of yes stands as it now is"
  return `on which the check "${failed.name}" of ${own.name} says ${failed.result}`
}

/** Names joined as a person writes a list: "a, b and c". */
const listed = (names: readonly string[]): string =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1] ?? ""}`

/**
 * Whether the term a ticket carries is well formed, and every reason it is
 * not (REQ-METHOD-006; CALCULUS.md section 10, T3). It reads as references to
 * the registry, alone or in sequence, each carried out by one vector of the
 * graph (`denoted`), and does not name the first vector for a ticket, since a
 * ticket is inducted once. Then two rules:
 *
 * (a) the nodes its entries produce, a node made of parts counted as its
 *     parts, taken in the term's order, are the nodes of `chain` from the
 *     triage's `enters` to its `ends`, each once, in that order, with none
 *     missing and none outside. There is no clipping: an entry produces all
 *     the parts of what it produces.
 * (b) every need of any of its entries that the term does not produce, but
 *     the ticket, is an asset whose own vector passes on the workspace as it
 *     is: it is there and its acceptance stands. A finding names the earliest
 *     entry that needs it, and the node to enter at.
 *
 * The vector of its first entry also declares an evaluation or a decision
 * (REQ-FLOW-004). An entry's needs and produces are those the registry lists,
 * which its packet shows; `well_formed` holds them to the graph's nodes.
 */
export function composes(graph: WellFormed, fields: ReadonlyMap<string, string>, snapshot: Snapshot): CheckResult {
  const d = termIn(graph, fields.get("term"))
  if ("why" in d) return { result: "no", found: d.why }
  const steps = stepsOf(graph, d.vectors)
  const work = steps.filter((s) => s.v.first !== true)
  const head = work[0]
  const order = chain(graph)
  const nodes = new Map(graph.graph.nodes.map((n) => [n.name, n]))
  const enters = fields.get("enters")
  const ends = fields.get("ends")
  const placed = (field: string, node: string | undefined): readonly string[] =>
    node === undefined
      ? [`the ticket names no node at which the work ${field}`]
      : order.includes(node)
      ? []
      : nodes.get(node)?.parts !== undefined
      ? [`${node} is made of parts; the work ${field} at one of them`]
      : nodes.get(node)?.given === true
      ? [`${node} is given, and no graph function produces it`]
      : [`no node of the graph is ${node}`]
  const from = enters === undefined ? -1 : order.indexOf(enters)
  const to = ends === undefined ? -1 : order.indexOf(ends)
  const span = from < 0 || to < 0 || from > to ? undefined : order.slice(from, to + 1)
  const made = work.flatMap((s) => s.makes.map((node) => ({ node, by: s.name })))
  const inside = made.filter((m) => span?.includes(m.node) === true)
  const firsts = inside.filter((m, i) => inside.findIndex((o) => o.node === m.node) === i)
  const inversion = firsts.findIndex((m, i) => i > 0 && order.indexOf(m.node) < order.indexOf(firsts[i - 1]?.node ?? ""))
  const outside = [...new Set(made.filter((m) => span !== undefined && !span.includes(m.node)).map((m) => m.by))]
  const missing = span?.filter((node) => !made.some((m) => m.node === node)) ?? []
  const twice = span?.filter((node) => made.filter((m) => m.node === node).length > 1) ?? []
  const failing = unmet(graph, steps)
    .map(({ need, by }) => ({ need, by, why: notStanding(graph, need, snapshot) }))
    .filter((f) => f.why !== undefined)
    .sort((a, b) => order.indexOf(a.need) - order.indexOf(b.need))
  const why: readonly string[] = [
    ...(head === undefined ? ["the term names no graph function"] : []),
    ...steps.filter((s) => s.v.first === true).map((s) => `the term names ${s.name}, the graph function of the first vector for a ticket, and a ticket is inducted once`),
    ...placed("enters", enters),
    ...placed("ends", ends),
    ...(from >= 0 && to >= 0 && from > to ? [`the work enters at ${enters ?? ""}, which comes after ${ends ?? ""}, where it ends`] : []),
    ...outside.map((by) => `${by} produces ${listed(made.filter((m) => m.by === by && span?.includes(m.node) !== true).map((m) => m.node))}, outside the work from ${enters ?? ""} to ${ends ?? ""}`),
    ...(missing.length === 0 ? [] : [`the work runs from ${enters ?? ""} to ${ends ?? ""}, and no entry of the term produces ${listed(missing)}`]),
    ...twice.map((node) => `${node} is produced more than once, by ${listed(made.filter((m) => m.node === node).map((m) => m.by))}`),
    ...(inversion < 0 ? [] : [`the term takes ${firsts[inversion - 1]?.by ?? ""} before ${firsts[inversion]?.by ?? ""}, but the graph has ${firsts[inversion]?.node ?? ""} before ${firsts[inversion - 1]?.node ?? ""}`]),
    ...(head !== undefined && head.v.evaluation === undefined && head.v.decision === undefined
      ? [`${head.v.name}, by which the ticket enters, declares neither an evaluation nor a decision`]
      : []),
    ...failing.map((f) => `${f.by} needs ${f.need}, ${f.why ?? ""}`),
    ...(failing[0] === undefined ? [] : [`enter at ${failing[0].need}`])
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
