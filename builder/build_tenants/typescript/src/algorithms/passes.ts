/**
 * `passes`: the vector's checks on the workspace, with what each found. Yes
 * only when every one passes. A verdict or an answer is read only under the
 * content identities it was given on; on changed content it counts as absent.
 * A verdict that says the evaluation cannot judge gives cannot (D90).
 *
 * A verdict and an answer are recorded at each node the vector writes, each
 * for every node down to it, and a vector reads its own at its termination:
 * so the acceptance of a node is read alike whoever wrote it (D147).
 *
 * The first vector for a ticket has one outcome besides its declared checks:
 * the ticket's term composes (`composes`, REQ-METHOD-006). It reads `passes`
 * of the vectors that end at or before the state the work starts from, and of
 * the entries before an induction entry of the term. A change to the ticket
 * since the user confirmed it is the user's, and the whole ticket is held to
 * the law, unless the session bound to a stretch of the confirmed term made
 * it; that session may change nothing but the entry's place (REQ-FLOW-004).
 *
 * @uses C3 C4 C5 C6 C14
 * @is REQ-ALG-004 REQ-METHOD-006 REQ-FLOW-004
 */
import { memo } from "../kit/memo.js"
import { all, type Tri } from "../kit/three_valued.js"
import type { Stretch, Vector } from "../graph/terms.js"
import { carries, denoted, type Denoted, type TermEntry } from "../graph/walk.js"
import { readTerm } from "../graph/written.js"
import { applies, takesPart } from "./applies.js"
import { ASKED, factsOf, TICKET, type CheckResult, type Given, type Snapshot } from "./facts.js"
import { arrowOf, breaks, placedOf, type Arrow, type WellFormed } from "./well_formed.js"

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

/** The vector is one the branch's ticket enters by: of the term in force, it writes the node the ticket enters at (REQ-ALG-004). */
export function isEntry(graph: WellFormed, vector: Vector, snapshot: Snapshot): boolean {
  if (snapshot.ticket === "simplest" || snapshot.ticket.enters === undefined) return false
  return takesPart(graph, vector, snapshot) && placedOf(graph, vector).writes.includes(snapshot.ticket.enters)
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

/** The nodes of the governing graph, in its order. */
export const orderOf = (graph: WellFormed): readonly string[] => graph.graph.nodes.map((n) => n.name)

/** The state just above a node of the governing graph, from which work that enters at it starts: the node before it, or the ticket before the first. */
export function above(graph: WellFormed, node: string): string {
  const order = orderOf(graph)
  return order[order.indexOf(node) - 1] ?? TICKET
}

/** One entry of a term with its two ends: a vector's; for an induction entry, the state above the node its stretch enters at and the node it ends at. */
interface Step extends Arrow {
  readonly v: Vector
  readonly stretch?: Stretch
}

function stepsOf(graph: WellFormed, entries: readonly TermEntry[]): readonly Step[] {
  return entries.map(({ v, stretch }) =>
    stretch === undefined ? { ...arrowOf(graph, v), v } : { name: carries(v) ?? v.name, v, stretch, source: above(graph, stretch.enters), termination: stretch.ends })
}

/** The vectors whose acceptance makes a state hold: every vector of the governing graph but the first that ends at or before it, the earliest first. */
function upTo(graph: WellFormed, state: string): readonly Vector[] {
  const order = orderOf(graph)
  const at = (v: Vector): number => order.indexOf(placedOf(graph, v).termination)
  const limit = state === TICKET ? -1 : order.indexOf(state)
  return graph.graph.vectors.filter((v) => v.first !== true && at(v) >= 0 && at(v) <= limit).toSorted((a, b) => at(a) - at(b))
}

/**
 * Why a state does not hold on the workspace as it is, and the node to enter
 * at; none where it holds: every node down to it is there, and every vector
 * that ends at it or before it, and applies, passes.
 */
function notHolding(graph: WellFormed, state: string, snapshot: Snapshot): { readonly why: string; readonly at: string } | undefined {
  const order = orderOf(graph)
  const absent = order.slice(0, order.indexOf(state) + 1).find((n) => !snapshot.identities.has(n))
  if (absent !== undefined) return { why: `${absent} is not in the workspace`, at: absent }
  for (const v of upTo(graph, state)) {
    if (applies(v, snapshot) === "no") continue
    const failed = passes(graph, v, snapshot).outcomes.find((o) => o.result !== "yes")
    const at = placedOf(graph, v).termination
    if (failed?.source === "answer") return { why: `the user has not accepted ${at} as it now stands`, at }
    if (failed?.source === "verdict") return { why: `no verdict of yes stands for ${at} as it now is`, at }
    if (failed !== undefined) return { why: `the check "${failed.name}" of ${v.name} says ${failed.result}`, at }
  }
  return undefined
}

/**
 * The vectors whose outcomes `composes` reads beside the ticket's: those that
 * end at or before the state the work starts from, or the work of an
 * induction entry of the term; and, where the ticket changed since the user
 * confirmed its induction, each vector of the term then confirmed.
 */
export function readsFor(graph: WellFormed, fields: ReadonlyMap<string, string>, confirmed?: ReadonlyMap<string, string>): readonly Vector[] {
  const order = orderOf(graph)
  const d = termIn(graph, fields.get("term"))
  const before = termIn(graph, confirmed?.get("term"))
  const enters = [fields.get("enters"), ...[d, before].flatMap((t) => ("why" in t ? [] : t.entries.flatMap((e) => (e.stretch === undefined ? [] : [e.stretch.enters]))))]
  const latest = Math.max(-1, ...enters.map((n) => (n === undefined ? -1 : order.indexOf(n))))
  return [...(latest <= 0 ? [] : upTo(graph, order[latest - 1] ?? TICKET)), ...("why" in before ? [] : before.entries.map((e) => e.v))]
}

/**
 * The law of a term over the work it fills, from `enters` to `ends`, and every
 * finding where it does not hold (REQ-METHOD-006; CALCULUS.md section 10, T3):
 * the ticket's term over the triage's work, or a term in an induction entry's
 * place over that entry's stretch. Each entry is carried out by one vector of
 * the graph and has its two ends; one of the first vector's is an induction
 * entry, which names its stretch, less than the work it lies in, and no other
 * entry names one. The term composes: each entry's termination is the next
 * one's source. It starts from the state above `enters`, ends at `ends`, and
 * that source holds on the workspace as it is. The vector of its first entry
 * declares an evaluation or a decision (REQ-FLOW-004).
 */
function law(graph: WellFormed, steps: readonly Step[], enters: string | undefined, ends: string | undefined, snapshot: Snapshot): readonly string[] {
  const order = orderOf(graph)
  const nodes = new Map(graph.graph.nodes.map((n) => [n.name, n]))
  const named = (field: string, node: string | undefined): readonly string[] =>
    node === undefined
      ? [`the ticket names no node at which the work ${field}`]
      : nodes.get(node) === undefined
      ? [`no node of the graph is ${node}`]
      : nodes.get(node)?.given === true
      ? [`${node} is given, and no graph function writes it`]
      : []
  const faults = [...named("enters", enters), ...named("ends", ends)]
  const from = order.indexOf(enters ?? "")
  const to = order.indexOf(ends ?? "")
  const work = faults.length === 0 && from <= to
  const source = work && enters !== undefined ? above(graph, enters) : undefined
  const head = steps[0]
  const last = steps[steps.length - 1]
  const over = (s: Stretch): string => `the induction entry over ${s.enters} to ${s.ends}`
  const held = source === undefined ? undefined : notHolding(graph, source, snapshot)
  return [
    ...(head === undefined ? ["the term names no graph function"] : []),
    ...steps.filter((s) => s.v.first === true && s.stretch === undefined).map((s) => `the term names ${s.name}, the graph function of the first vector for a ticket, with no stretch: an induction entry names the node it enters at and the node it ends at`),
    ...steps.filter((s) => s.v.first !== true && s.stretch !== undefined).map((s) => `${s.name} names a stretch, and only an induction entry names one`),
    ...steps.flatMap((s) => (s.v.first !== true || s.stretch === undefined ? [] : order.indexOf(s.stretch.enters) < 0 || order.indexOf(s.stretch.enters) > order.indexOf(s.stretch.ends)
      ? [`${over(s.stretch)} names no stretch of the graph's nodes ${order.join(", ")}, from one to the same or a later one`]
      : s.stretch.enters === enters && s.stretch.ends === ends
      ? [`${over(s.stretch)} is the whole of the work from ${enters} to ${ends}; a term for it is chosen now`]
      : [])),
    ...faults,
    ...(faults.length === 0 && !work ? [`the work enters at ${enters ?? ""}, which comes after ${ends ?? ""}, where it ends`] : []),
    ...breaks(steps),
    ...(head !== undefined && source !== undefined && head.source !== source ? [`the work enters at ${enters ?? ""}, so it starts from ${source}, and ${head.name} starts from ${head.source}`] : []),
    ...(last !== undefined && work && last.termination !== ends ? [`the work ends at ${ends ?? ""}, and ${last.name} ends at ${last.termination}`] : []),
    ...(head?.stretch === undefined ? [] : [`the term begins with ${over(head.stretch)}: an induction entry fits only a later stretch, once the entries before it are accepted`]),
    ...(head !== undefined && head.v.evaluation === undefined && head.v.decision === undefined
      ? [`${head.v.name}, by which the ticket enters, declares neither an evaluation nor a decision`]
      : []),
    ...(held === undefined ? [] : [`the work starts from ${source ?? ""}, which does not hold: ${held.why}`, `enter at ${held.at}`])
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
 * the ticket has changed since: git holds that ticket's text under it (C1),
 * and a term in the place of an induction entry is held to the term then
 * confirmed (REQ-METHOD-006).
 */
export function confirmedOn(graph: WellFormed, snapshot: Snapshot): string | undefined {
  const c = confirmation(graph, snapshot)
  if (c === undefined || snapshot.ticket === "simplest") return undefined
  const on = c.given.on.get(TICKET)
  return on === undefined || on === snapshot.ticket.identity ? undefined : on
}

/**
 * The ticket as the user last confirmed its induction, where the session
 * bound to a stretch of its term has changed it since: its fields, and the
 * identity of its text without its term (D141), which `gather` reads by the
 * identity the confirmation holds (C1). A change no such session made is the
 * user's, and is given no `Confirmed` (REQ-FLOW-004).
 */
export interface Confirmed {
  readonly fields: ReadonlyMap<string, string>
  readonly asked: string
}

/** Where the induction of a stretch is under way: the entry the run has reached, at `at` in the confirmed term `steps`; `changed` where the session bound to it has changed the ticket since that confirmation, which git holds as `confirmed`. */
interface Inducting {
  readonly stretch: Stretch
  readonly at: number
  readonly steps: readonly Step[]
  readonly changed: boolean
  readonly confirmed: string
}

/**
 * The induction entry of the confirmed term the run has reached: the entries
 * before it each pass on the workspace as it is. Once the session bound to its
 * stretch has changed the ticket, the stretch stays under way, whatever that
 * change reopened. Where the ticket has changed since the confirmation and no
 * such session made the change, the change is the user's, and none is under
 * way: the whole ticket is held to the law and confirmed again (REQ-FLOW-004).
 */
function inductingIn(graph: WellFormed, fields: ReadonlyMap<string, string>, snapshot: Snapshot, confirmed: Confirmed | undefined): Inducting | undefined {
  const c = confirmation(graph, snapshot)
  const on = c?.given.on.get(TICKET)
  if (c === undefined || on === undefined || snapshot.ticket === "simplest") return undefined
  const changed = standing(graph, c.given, c.first, snapshot) === undefined
  if (changed && confirmed === undefined) return undefined
  const d = termIn(graph, (changed ? confirmed?.fields : fields)?.get("term"))
  if ("why" in d) return undefined
  const steps = stepsOf(graph, d.entries)
  const at = steps.findIndex((s) => s.stretch !== undefined)
  const stretch = steps[at]?.stretch
  const reached = changed || steps.slice(0, at).every((s) => passes(graph, s.v, snapshot).result === "yes")
  // An induction entry is never a term's first, so one at the head is no stretch to reach: the term's law refuses it.
  return stretch === undefined || at === 0 || !reached ? undefined : { stretch, at, steps, changed, confirmed: on }
}

/**
 * The stretch of the induction entry of the confirmed term that the run has
 * reached, or whose place the session bound to it is filling; `confirmed` the
 * ticket as the user last confirmed it, where that session has changed it
 * since. The induction's packet is bound to it (REQ-ALG-007).
 */
export function inducting(graph: WellFormed, fields: ReadonlyMap<string, string>, snapshot: Snapshot, confirmed?: Confirmed): Stretch | undefined {
  return inductingIn(graph, fields, snapshot, confirmed)?.stretch
}

/**
 * What the induction's checks found where the ticket had changed since the
 * user confirmed its induction, no session bound to a stretch made the
 * change, and a check of the first vector, its term's among them, said no:
 * the induction then runs again on the whole ticket, and the question says so
 * (REQ-FLOW-004). None otherwise.
 */
export function overturned(graph: WellFormed, snapshot: Snapshot): string | undefined {
  const c = confirmation(graph, snapshot)
  if (c === undefined || snapshot.ticket === "simplest" || snapshot.ticket.inducting !== undefined) return undefined
  if (standing(graph, c.given, c.first, snapshot) !== undefined) return undefined
  const failed = passes(graph, c.first, snapshot).outcomes.filter((o) => o.source === "check" && o.result === "no")
  return failed.length === 0 ? undefined : failed.map((o) => (o.found === undefined ? o.name : `${o.name} (${o.found})`)).join("; ")
}

/**
 * Whether the term a ticket carries is well formed, and every reason it is
 * not (REQ-METHOD-006; CALCULUS.md section 10, T3 and T5). `confirmed` is
 * the ticket as the user last confirmed its induction, where the session
 * bound to a stretch has changed it since (REQ-FLOW-004).
 *
 * Where the confirmation stands and the run has reached an induction entry of
 * the term, it says no, so that the induction runs again, bound to that
 * entry's stretch. Where the session so bound has changed the ticket since,
 * the new term is the confirmed one with exactly that entry replaced, by a
 * term with the entry's two ends that obeys the law on its stretch (T5), and
 * every other line of the ticket is as the user confirmed it. Otherwise the
 * term obeys the law on the work from the triage's `enters` to its `ends`.
 */
export function composes(graph: WellFormed, fields: ReadonlyMap<string, string>, snapshot: Snapshot, confirmed?: Confirmed): CheckResult {
  const d = termIn(graph, fields.get("term"))
  if ("why" in d) return { result: "no", found: d.why }
  const steps = stepsOf(graph, d.entries)
  const at = inductingIn(graph, fields, snapshot, confirmed)
  const why: readonly string[] = at === undefined
    ? law(graph, steps, fields.get("enters"), fields.get("ends"), snapshot)
    : !at.changed
    ? [`the run has reached the induction entry over ${at.stretch.enters} to ${at.stretch.ends}: a term for that stretch is to take its place`]
    : substituted(graph, at, steps, snapshot, confirmed)
  return why.length === 0 ? { result: "yes" } : { result: "no", found: why.join("; ") }
}

/**
 * The findings on what the session bound to the induction entry `at` of the
 * confirmed term wrote in the ticket (REQ-METHOD-006, T5): the term is the
 * confirmed one with that entry alone replaced, the term in its place obeys
 * the law on the stretch, and no other line changed. Each finding names the
 * ticket the user confirmed by the identity git holds it under.
 */
function substituted(graph: WellFormed, at: Inducting, steps: readonly Step[], snapshot: Snapshot, confirmed: Confirmed | undefined): readonly string[] {
  const before = at.steps.slice(0, at.at)
  const after = at.steps.slice(at.at + 1)
  const same = (a: Step | undefined, b: Step | undefined): boolean =>
    a !== undefined && b !== undefined && a.v === b.v && a.stretch?.enters === b.stretch?.enters && a.stretch?.ends === b.stretch?.ends
  const kept = steps.length >= before.length + after.length &&
    before.every((s, i) => same(s, steps[i])) && after.every((s, i) => same(s, steps[steps.length - after.length + i]))
  const blob = `the ticket the user confirmed is the blob ${at.confirmed} in git`
  const lines = snapshot.ticket !== "simplest" && confirmed !== undefined && confirmed.asked !== snapshot.ticket.asked
    ? [`a line of the ticket other than its term is not as the user confirmed it, and the session writes only the term in the entry's place; ${blob}`]
    : []
  return [
    ...(kept
      ? law(graph, steps.slice(before.length, steps.length - after.length), at.stretch.enters, at.stretch.ends, snapshot)
      : [`the term is not the one the user confirmed with the induction entry over ${at.stretch.enters} to ${at.stretch.ends} alone replaced; ${blob}`]),
    ...lines
  ]
}

/** The identity of an asset by node name, of the branch's ticket under TICKET, or of that ticket without its term under ASKED, now. */
export function identityNow(key: string, snapshot: Snapshot): string | undefined {
  if (key === TICKET) return snapshot.ticket === "simplest" ? undefined : snapshot.ticket.identity
  if (key === ASKED) return snapshot.ticket === "simplest" ? undefined : snapshot.ticket.asked
  return snapshot.identities.get(key)
}

/**
 * The names a vector's verdict and answer are recorded under: each node it
 * writes, or for the first vector its own name (D147).
 */
export const recordsOf = (graph: WellFormed, v: Vector): readonly string[] => (v.first === true ? [v.name] : placedOf(graph, v).writes)

/** The name a vector reads its verdict and answer under: its termination, or the first vector's own name. */
export const recordOf = (graph: WellFormed, v: Vector): string => recordsOf(graph, v).at(-1) ?? v.name

/**
 * What a verdict or answer of the vector stands for, where it is recorded at
 * `node`, by default its termination: every node down to that node and, at the
 * entry vector, the ticket without its term (D141); for the first vector, the
 * ticket.
 */
export function standingKeys(graph: WellFormed, vector: Vector, snapshot: Snapshot, node?: string): readonly string[] {
  if (vector.first === true) return [TICKET]
  const { rests, writes } = placedOf(graph, vector)
  return [...rests, ...writes.slice(0, node === undefined ? writes.length : writes.indexOf(node) + 1), ...(isEntry(graph, vector, snapshot) ? [ASKED] : [])]
}

const ABSENT = ""

function keyOf(keys: readonly string[], identityOf: (key: string) => string | undefined): readonly string[] {
  return keys.flatMap((key) => [key, identityOf(key) ?? ABSENT])
}

/** The verdict or answer, where it stands for the content as it is now; otherwise undefined. */
export function standing(graph: WellFormed, given: Given | undefined, vector: Vector, snapshot: Snapshot): Given | undefined {
  if (given === undefined) return undefined
  const keys = standingKeys(graph, vector, snapshot)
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
export function asksUser(graph: WellFormed, vector: Vector, snapshot: Snapshot): boolean {
  if (vector.decision === undefined) return false
  const outcomes = passes(graph, vector, snapshot).outcomes
  const answer = outcomes.find((o) => o.source === "answer")
  return answer !== undefined && answer.result !== "cannot" && standing(graph, factsOf(snapshot, vector.name).answer, vector, snapshot) === undefined &&
    outcomes.every((o) => o.source === "answer" || o.result === "yes")
}

export function passes(graph: WellFormed, vector: Vector, snapshot: Snapshot): Passes {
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
    outcomes.push(judged("verdict", standing(graph, facts.verdict, vector, snapshot), vector.evaluation.verdict))
  }
  if (vector.decision !== undefined) {
    const asked = vector.decision.when === undefined ? "yes" : (facts.asks ?? "cannot")
    if (asked === "cannot") {
      outcomes.push({ source: "answer", name: "answer", result: "cannot", found: "the condition of the decision could not be run" })
    } else if (asked === "yes") {
      outcomes.push(judged("answer", standing(graph, facts.answer, vector, snapshot), undefined))
    }
  }
  return { result: all(outcomes.map((o) => o.result)), outcomes }
}
