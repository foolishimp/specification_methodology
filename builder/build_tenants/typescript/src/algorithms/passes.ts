/**
 * `passes`: the vector's checks on the workspace, with what each found. Yes
 * only when every one passes. A verdict or an answer is read only under the
 * content identities it was given on; on changed content it counts as absent.
 * A verdict that says the evaluation cannot judge gives cannot (D90).
 *
 * The first vector for a ticket has one outcome besides its declared checks:
 * the ticket's term is well formed (`composes`, REQ-METHOD-006). It reads
 * `passes` of the vectors of the needs the term does not produce, and of the
 * entries before an induction entry of the term.
 *
 * @uses C3 C4 C5 C6 C14
 * @is REQ-ALG-004 REQ-METHOD-006 REQ-FLOW-004
 */
import { memo } from "../kit/memo.js"
import { all, type Tri } from "../kit/three_valued.js"
import type { Stretch, Vector } from "../graph/terms.js"
import { carries, denoted, type Denoted, type TermEntry } from "../graph/walk.js"
import { readTerm } from "../graph/written.js"
import { ASKED, factsOf, TICKET, type CheckResult, type Given, type Snapshot } from "./facts.js"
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
function termIn(graph: WellFormed, written: string | undefined): Denoted {
  if (written === undefined || written.trim() === "") return { why: "the ticket gives no term" }
  const read = readTerm(written)
  if ("faults" in read) return { why: `the ticket's term does not read: ${read.faults.map((f) => `${f.where}: ${f.says}`).join("; ")}` }
  return denoted(read.term, graph.graph, graph.registry)
}

/** The vectors the ticket's term names, by name, in its order; none where it does not read or denotes nothing. */
export function termOf(graph: WellFormed, written: string | undefined): readonly string[] | undefined {
  const d = termIn(graph, written)
  return "why" in d ? undefined : d.entries.map((e) => e.v.name)
}

/** The ticket's term as the user reads it: each entry's graph function, an induction entry with its stretch; none where it does not read. */
export function shownTerm(graph: WellFormed, written: string | undefined): readonly string[] | undefined {
  const d = termIn(graph, written)
  return "why" in d ? undefined : d.entries.map((e) => `${carries(e.v) ?? e.v.name}${e.stretch === undefined ? "" : ` over ${e.stretch.enters} to ${e.stretch.ends}`}`)
}

/**
 * The nodes a term over the governing graph produces, in the graph's order:
 * the nodes of its own workflow that have a place and are not given, in the
 * order written (REQ-GRAPH-001, REQ-GRAPH-003).
 */
export function chain(graph: WellFormed): readonly string[] {
  return graph.graph.nodes.filter((n) => n.parts === undefined && n.given !== true).map((n) => n.name)
}

/** The nodes of the chain from one node to another, both in it and in that order; none where they are not. */
const spanOf = (order: readonly string[], from: string | undefined, to: string | undefined): readonly string[] | undefined => {
  const a = from === undefined ? -1 : order.indexOf(from)
  const b = to === undefined ? -1 : order.indexOf(to)
  return a < 0 || b < 0 || a > b ? undefined : order.slice(a, b + 1)
}

/**
 * One entry of a term: the vector that carries it out, and what it needs and
 * produces for the law. An induction entry produces every node of its stretch
 * and needs nothing; any other entry what the registry lists, a node made of
 * parts counted as its parts.
 */
interface Step {
  readonly v: Vector
  readonly name: string
  readonly stretch?: Stretch
  readonly needs: readonly string[]
  readonly makes: readonly string[]
}

function stepsOf(graph: WellFormed, entries: readonly TermEntry[]): readonly Step[] {
  const registered = new Map(graph.registry.entries.map((e) => [e.name, e]))
  const parts = new Map(graph.graph.nodes.map((n) => [n.name, n.parts ?? [n.name]]))
  const order = chain(graph)
  return entries.map(({ v, stretch }) => {
    const name = carries(v) ?? v.name
    if (v.first === true) return { v, name, ...(stretch === undefined ? {} : { stretch }), needs: [], makes: stretch === undefined ? [] : (spanOf(order, stretch.enters, stretch.ends) ?? []) }
    const entry = registered.get(name)
    return { v, name, ...(stretch === undefined ? {} : { stretch }), needs: entry?.needs ?? [], makes: (entry?.produces ?? []).flatMap((p) => parts.get(p) ?? [p]) }
  })
}

/** The needs of any of the term's entries that the term does not produce, but the ticket, each once, with the earliest entry that needs it: each must stand on the workspace as it is. */
function unmet(graph: WellFormed, steps: readonly Step[]): readonly { readonly need: string; readonly by: string }[] {
  const made = new Set(steps.flatMap((s) => s.makes))
  const parts = new Map(graph.graph.nodes.map((n) => [n.name, n.parts ?? [n.name]]))
  const needs = steps.flatMap((s) => s.needs.map((need) => ({ need, by: s.name })))
  return needs.filter((n, i) => n.need !== TICKET && needs.findIndex((o) => o.need === n.need) === i && !(parts.get(n.need) ?? [n.need]).every((p) => made.has(p)))
}

/** The vector of the governing graph that produces a node, which says whether its asset stands. */
const ownVector = (graph: WellFormed, node: string): Vector | undefined => graph.graph.vectors.find((v) => v.produces === node)

/**
 * The vectors whose outcomes `composes` reads beside the ticket's: the one
 * that produces each need of any of the term's entries that the term does not
 * produce; and, where the ticket changed since the user confirmed its
 * induction, each vector of the term then confirmed (`confirmed`).
 */
export function readsFor(graph: WellFormed, written: string | undefined, confirmed?: string): readonly Vector[] {
  const d = termIn(graph, written)
  const before = termIn(graph, confirmed)
  return [
    ...("why" in d ? [] : unmet(graph, stepsOf(graph, d.entries)).flatMap(({ need }) => {
      const v = ownVector(graph, need)
      return v === undefined ? [] : [v]
    })),
    ...("why" in before ? [] : before.entries.map((e) => e.v))
  ]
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
 * The law of a term over the work it fills, from `enters` to `ends`, and every
 * finding where it does not hold (REQ-METHOD-006; CALCULUS.md section 10, T3):
 * the ticket's term over the triage's stretch, or a term in an induction
 * entry's place over that entry's. Each entry is carried out by one vector of
 * the graph; one of the first vector's is an induction entry, which names its
 * stretch, and no other entry names one. Then:
 *
 * (a) the nodes its entries produce, a node made of parts counted as its
 *     parts and an induction entry as every node of its stretch, taken in the
 *     term's order, are the nodes of `chain` from `enters` to `ends`, each
 *     once, in that order, with none missing and none outside. There is no
 *     clipping: an entry produces all the parts of what it produces.
 * (b) every need of any of its entries that the term does not produce, but
 *     the ticket, is an asset whose own vector passes on the workspace as it
 *     is: it is there and its acceptance stands. A finding names the earliest
 *     entry that needs it, and the node to enter at.
 *
 * The vector of its first entry also declares an evaluation or a decision
 * (REQ-FLOW-004), and an induction entry's stretch is less than the whole work
 * it lies in, so the induction it stands for ends. An entry's needs and
 * produces are those the registry lists, which its packet shows;
 * `well_formed` holds them to the graph's nodes.
 */
function law(graph: WellFormed, steps: readonly Step[], enters: string | undefined, ends: string | undefined, snapshot: Snapshot): readonly string[] {
  const head = steps[0]
  const order = chain(graph)
  const nodes = new Map(graph.graph.nodes.map((n) => [n.name, n]))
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
  const span = spanOf(order, enters, ends)
  const made = steps.flatMap((s) => s.makes.map((node) => ({ node, by: s.name })))
  const inside = made.filter((m) => span?.includes(m.node) === true)
  const firsts = inside.filter((m, i) => inside.findIndex((o) => o.node === m.node) === i)
  const inversion = firsts.findIndex((m, i) => i > 0 && order.indexOf(m.node) < order.indexOf(firsts[i - 1]?.node ?? ""))
  const outside = [...new Set(made.filter((m) => span !== undefined && !span.includes(m.node)).map((m) => m.by))]
  const missing = span?.filter((node) => !made.some((m) => m.node === node)) ?? []
  const twice = span?.filter((node) => made.filter((m) => m.node === node).length > 1) ?? []
  const over = (s: Stretch): string => `the induction entry over ${s.enters} to ${s.ends}`
  const failing = unmet(graph, steps)
    .map(({ need, by }) => ({ need, by, why: notStanding(graph, need, snapshot) }))
    .filter((f) => f.why !== undefined)
    .sort((a, b) => order.indexOf(a.need) - order.indexOf(b.need))
  return [
    ...(head === undefined ? ["the term names no graph function"] : []),
    ...steps.filter((s) => s.v.first === true && s.stretch === undefined).map((s) => `the term names ${s.name}, the graph function of the first vector for a ticket, with no stretch: an induction entry names the node it enters at and the node it ends at`),
    ...steps.filter((s) => s.v.first !== true && s.stretch !== undefined).map((s) => `${s.name} names a stretch, and only an induction entry names one`),
    ...steps.flatMap((s) => (s.v.first !== true || s.stretch === undefined ? [] : spanOf(order, s.stretch.enters, s.stretch.ends) === undefined
      ? [`${over(s.stretch)} names no stretch of the graph's nodes ${order.join(", ")}, from one to the same or a later one`]
      : s.stretch.enters === enters && s.stretch.ends === ends
      ? [`${over(s.stretch)} is the whole of the work from ${enters} to ${ends}; a term for it is chosen now`]
      : [])),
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
}

/** The first vector for a ticket, and the user's confirmation of the induction where one is written. */
const confirmation = (graph: WellFormed, snapshot: Snapshot): { readonly first: Vector; readonly given: Given } | undefined => {
  const first = graph.graph.vectors.find((v) => v.first === true)
  const given = first === undefined ? undefined : factsOf(snapshot, first.name).answer
  return first === undefined || given?.says !== "yes" ? undefined : { first, given }
}

/**
 * The identity of the ticket as the user last confirmed its induction, where
 * the ticket has changed since: the term then confirmed is what a term in the
 * place of an induction entry is held to (REQ-METHOD-006). `gather` reads that
 * ticket's text by it (C1).
 */
export function confirmedOn(graph: WellFormed, snapshot: Snapshot): string | undefined {
  const c = confirmation(graph, snapshot)
  if (c === undefined || snapshot.ticket === "simplest") return undefined
  const on = c.given.on.get(TICKET)
  return on === undefined || on === snapshot.ticket.identity ? undefined : on
}

/**
 * The ticket as the user last confirmed its induction, where it has changed
 * since: its fields, and the identity of its text without its term (D141),
 * which `gather` reads by the identity the confirmation holds (C1).
 */
export interface Confirmed {
  readonly fields: ReadonlyMap<string, string>
  readonly asked: string
}

/** The entries of a term before its first induction entry each pass on the workspace as it is: the run has reached that entry (REQ-METHOD-006). */
function reachedIn(steps: readonly Step[], snapshot: Snapshot): number | undefined {
  const at = steps.findIndex((s) => s.stretch !== undefined)
  return at >= 0 && steps.slice(0, at).every((s) => passes(s.v, snapshot).result === "yes") ? at : undefined
}

/** Where the induction of a stretch is under way: the entry the run has reached, at `at` in the confirmed term `steps`; `changed` where the ticket has changed since that confirmation. */
interface Inducting {
  readonly stretch: Stretch
  readonly at: number
  readonly steps: readonly Step[]
  readonly changed: boolean
}

function inductingIn(graph: WellFormed, fields: ReadonlyMap<string, string>, snapshot: Snapshot, confirmed: Confirmed | undefined): Inducting | undefined {
  const c = confirmation(graph, snapshot)
  if (c === undefined) return undefined
  const changed = standing(c.given, c.first, snapshot) === undefined
  const d = termIn(graph, (changed ? confirmed?.fields : fields)?.get("term"))
  if ("why" in d) return undefined
  const steps = stepsOf(graph, d.entries)
  // Where the ticket changed since, the entries before are judged on the ticket as confirmed, so a change to another line is the substitution's to refuse.
  const as: Snapshot = !changed || confirmed === undefined || snapshot.ticket === "simplest" ? snapshot : { ...snapshot, ticket: { ...snapshot.ticket, asked: confirmed.asked } }
  const at = reachedIn(steps, as)
  const stretch = at === undefined ? undefined : steps[at]?.stretch
  return at === undefined || stretch === undefined ? undefined : { stretch, at, steps, changed }
}

/**
 * The stretch of the induction entry of the confirmed term that the run has
 * reached, or whose place a new term is taking; `confirmed` the ticket as the
 * user last confirmed it, where it has changed since. The
 * induction's packet is bound to it (REQ-ALG-007).
 */
export function inducting(graph: WellFormed, fields: ReadonlyMap<string, string>, snapshot: Snapshot, confirmed?: Confirmed): Stretch | undefined {
  return inductingIn(graph, fields, snapshot, confirmed)?.stretch
}

/**
 * Whether the term a ticket carries is well formed, and every reason it is
 * not (REQ-METHOD-006; CALCULUS.md section 10, T3 and T5). `confirmed` is
 * the ticket as the user last confirmed its induction, where it has changed
 * since.
 *
 * Where the confirmation stands and the run has reached an induction entry of
 * the term, it says no, so that the induction runs again, bound to that
 * entry's stretch. Where the ticket changed since a confirmation whose term
 * the run had so reached, the new term is the confirmed one with exactly that
 * entry replaced, every other field of the ticket is as it was, and the term
 * in the entry's place obeys the law on the entry's stretch. By T5 the whole
 * term then obeys it on the triage's. Otherwise the term obeys the law on the
 * work from the triage's `enters` to its `ends`.
 */
export function composes(graph: WellFormed, fields: ReadonlyMap<string, string>, snapshot: Snapshot, confirmed?: Confirmed): CheckResult {
  const d = termIn(graph, fields.get("term"))
  if ("why" in d) return { result: "no", found: d.why }
  const steps = stepsOf(graph, d.entries)
  const at = inductingIn(graph, fields, snapshot, confirmed)
  const over = at === undefined ? "" : `the induction entry over ${at.stretch.enters} to ${at.stretch.ends}`
  const why: readonly string[] = at === undefined
    ? law(graph, steps, fields.get("enters"), fields.get("ends"), snapshot)
    : !at.changed
    ? [`the run has reached ${over}: a term for that stretch is to take its place`]
    : substituted(graph, at, steps, fields, confirmed?.fields ?? new Map(), snapshot, over)
  return why.length === 0 ? { result: "yes" } : { result: "no", found: why.join("; ") }
}

/** The findings on a term written in the place of the induction entry `at` of the confirmed term (REQ-METHOD-006, T5). */
function substituted(graph: WellFormed, at: Inducting, steps: readonly Step[], fields: ReadonlyMap<string, string>, confirmed: ReadonlyMap<string, string>, snapshot: Snapshot, over: string): readonly string[] {
  const before = at.steps.slice(0, at.at)
  const after = at.steps.slice(at.at + 1)
  const same = (a: Step | undefined, b: Step | undefined): boolean =>
    a !== undefined && b !== undefined && a.v === b.v && a.stretch?.enters === b.stretch?.enters && a.stretch?.ends === b.stretch?.ends
  const kept = steps.length >= before.length + after.length &&
    before.every((s, i) => same(s, steps[i])) && after.every((s, i) => same(s, steps[steps.length - after.length + i]))
  const fieldNames = [...new Set([...fields.keys(), ...confirmed.keys()])].filter((f) => f !== "term" && fields.get(f) !== confirmed.get(f))
  return [
    ...(kept ? [] : [`the term is not the one the user confirmed with ${over} alone replaced`]),
    ...(fieldNames.length === 0 ? [] : [`the ticket's ${listed(fieldNames)} changed since the user confirmed its induction; at an induction entry only the term changes`]),
    ...(kept ? law(graph, steps.slice(before.length, steps.length - after.length), at.stretch.enters, at.stretch.ends, snapshot) : [])
  ]
}

/** The identity of an asset by node name, of the branch's ticket under TICKET, or of that ticket without its term under ASKED, now. */
export function identityNow(key: string, snapshot: Snapshot): string | undefined {
  if (key === TICKET) return snapshot.ticket === "simplest" ? undefined : snapshot.ticket.identity
  if (key === ASKED) return snapshot.ticket === "simplest" ? undefined : snapshot.ticket.asked
  return snapshot.identities.get(key)
}

/** What a verdict or answer stands for: the vector's asset, every asset it needs and, at the entry vector, the ticket without its term (D141). */
export function standingKeys(vector: Vector, snapshot: Snapshot): readonly string[] {
  return [
    vector.first === true ? TICKET : (vector.produces ?? TICKET),
    ...vector.needs,
    ...(isEntry(vector, snapshot) ? [ASKED] : [])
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
