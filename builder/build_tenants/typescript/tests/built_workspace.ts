/**
 * A snapshot of a workspace the method's graph has built and the user has
 * accepted, as the algorithms read it: every asset there, every check of every
 * vector but the first saying yes, and each verdict and answer recorded at each
 * node its writer writes, for that node and the nodes it depends on, and read
 * by each vector at the node it ends at, as `step`, `answer` and `gather`
 * record and read them (REQ-ALG-004, D159). `changes` gives an asset other content after they were
 * given, or takes it away (null), so that what stood for it no longer does.
 * The first vector's facts are added by `inducted`, with the outcome of the
 * term's check worked out on the snapshot as `gather` works it out.
 *
 * @uses C3 C4 C5 C6 C14
 * @is REQ-METHOD-006 REQ-ALG-004 REQ-VERIFY-004
 */
import { ASKED, TICKET, type BranchTicket, type Given, type Snapshot, type VectorFacts } from "../src/algorithms/facts.js"
import { composes, isEntry, recordOf, recordsOf, standingKeys } from "../src/algorithms/passes.js"
import { placedOf, type WellFormed } from "../src/algorithms/well_formed.js"
import { reference, sequence } from "../src/graph/terms.js"
import { writeTerm } from "../src/graph/written.js"

/** The identity of each asset, by node name: `<node>-1`, but where `changes` says otherwise. */
function identitiesOf(graph: WellFormed, changes: Readonly<Record<string, string | null>>): Map<string, string> {
  const ids = new Map<string, string>()
  for (const n of graph.graph.nodes) {
    const id = n.name in changes ? changes[n.name] : `${n.name}-1`
    if (id !== null && id !== undefined) ids.set(n.name, id)
  }
  return ids
}

/**
 * The workspace once built by the vectors `by`, in order, by default every
 * vector of the graph but the first, and accepted; then changed by `changes`,
 * with the ticket given.
 */
export function built(graph: WellFormed, ticket: Snapshot["ticket"], changes: Readonly<Record<string, string | null>> = {}, by?: readonly string[]): Snapshot {
  const then = identitiesOf(graph, {})
  const now = identitiesOf(graph, changes)
  const was: Snapshot = { identities: then, ticket: "simplest", vectors: new Map() }
  const verdicts = new Map<string, Given>()
  const answers = new Map<string, Given>()
  for (const v of graph.graph.vectors.filter((x) => x.first !== true && (by === undefined || by.includes(x.name)))) {
    for (const node of recordsOf(graph, v)) {
      const given: Given = { says: "yes", on: new Map(standingKeys(graph, v, was, node).map((key) => [key, then.get(key) ?? ""])) }
      if (v.evaluation !== undefined) verdicts.set(node, given)
      if (v.decision !== undefined) answers.set(node, given)
    }
  }
  const vectors = new Map<string, VectorFacts>(graph.graph.vectors.filter((v) => v.first !== true).map((v) => {
    const there = placedOf(graph, v).writes.every((n) => now.has(n))
    const verdict = v.evaluation === undefined ? undefined : verdicts.get(recordOf(graph, v))
    const answer = v.decision === undefined ? undefined : answers.get(recordOf(graph, v))
    return [v.name, {
      checks: new Map(v.checks.map((c) => [c.name, { result: c.run.kind === "exists" && !there ? "no" : "yes" }])),
      ...(verdict === undefined ? {} : { verdict }),
      ...(answer === undefined ? {} : { answer })
    } satisfies VectorFacts]
  }))
  return { identities: now, ticket, vectors }
}

/**
 * The snapshot with each acceptance at the vector the ticket enters by given
 * also on the ticket without its term as it is (D141): what the user accepted
 * there after the ticket was inducted.
 */
export function acceptedOn(graph: WellFormed, s: Snapshot): Snapshot {
  if (s.ticket === "simplest") return s
  const asked = s.ticket.asked ?? ""
  const give = (g: Given): Given => ({ ...g, on: new Map([...g.on, [ASKED, asked]]) })
  return {
    ...s,
    vectors: new Map([...s.vectors].map(([name, f]) => {
      const v = graph.graph.vectors.find((x) => x.name === name)
      if (v === undefined || !isEntry(graph, v, s)) return [name, f]
      return [name, { ...f, ...(f.answer === undefined ? {} : { answer: give(f.answer) }), ...(f.verdict === undefined ? {} : { verdict: give(f.verdict) }) }]
    }))
  }
}

/** The written form of a term of the entries named, in order, as a ticket's field holds it. */
export const termText = (names: readonly string[]): string => writeTerm(sequence(names.map((n) => reference(n))))

/** The fields the induction writes that the term's check reads. */
export const fieldsOf = (names: readonly string[], enters: string, ends: string): ReadonlyMap<string, string> =>
  new Map([["term", termText(names)], ["enters", enters], ["ends", ends]])

/**
 * The snapshot with a ticket inducted on it: the ticket carries the term
 * named, entering and ending where given; the first vector's checks say yes,
 * the user's answer stands for the ticket, and the term's check is worked out
 * on the snapshot.
 */
export function inducted(graph: WellFormed, s: Snapshot, names: readonly string[], enters: string, ends: string): Snapshot {
  const ticket: BranchTicket = { path: ".ai-workspace/tickets/active/261121-a.md", identity: "t1", asked: "a1", enters, term: names }
  const at: Snapshot = { ...s, ticket }
  const first = graph.graph.vectors.find((v) => v.first === true)
  if (first === undefined) return at
  const facts: VectorFacts = {
    checks: new Map(first.checks.map((c) => [c.name, { result: "yes" }])),
    composes: composes(graph, fieldsOf(names, enters, ends), at),
    answer: { says: "yes", on: new Map([[TICKET, "t1"]]) }
  }
  return { ...at, vectors: new Map([...at.vectors, [first.name, facts]]) }
}
