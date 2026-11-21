/**
 * `well_formed`: a governing graph and its registry, as written, are well
 * formed, or the reasons they are not. Only a well-formed graph is ever
 * traversed: the other algorithms take what this one gives.
 *
 * @uses C5 C6 C7 C14
 * @is REQ-ALG-002
 */
import { onCycles } from "../kit/dependency_order.js"
import type { Registry } from "../graph/registry.js"
import { nests, pathsOf, type Node, type Term, type Vector, type Workflow } from "../graph/terms.js"
import { denoted, resolution, stretched, workflows } from "../graph/walk.js"
import { readGraph, readRegistry, type Fault } from "../graph/written.js"
import { TICKET } from "./facts.js"

/**
 * The six conditions, and a seventh: `needs` every needed asset is produced by another vector or given;
 * `places` no asset's place lies inside another's; `checks` every check says what runs it; `registry` every
 * graph function named is in the registry, and what each entry needs and produces is a node of the graph or
 * the ticket (REQ-GRAPH-005); `terms` every term is one the language has, no reference in the graph or the
 * registry names a stretch, and the registry's default term denotes vectors of the graph other than the
 * first; `first` at most one first vector for a ticket; `cycle`
 * no need and no name leads back to itself.
 */
export type Rule = "needs" | "places" | "checks" | "registry" | "terms" | "first" | "cycle"

export interface Reason {
  readonly rule: Rule
  readonly where: string
  readonly says: string
}

declare const made: unique symbol
/** A graph and its registry that are well formed. Only `well_formed` makes one. */
export interface WellFormed {
  readonly [made]: true
  readonly graph: Workflow
  readonly registry: Registry
  /**
   * The vectors of the graph the registry's default term denotes, by name, in its order: what a ticket that
   * carries no term is built by (REQ-METHOD-006). Where the registry declares none, every vector of the
   * graph but the first, in the order the graph declares.
   */
  readonly byDefault: readonly string[]
}

export type Verdict = { readonly yes: WellFormed } | { readonly no: readonly Reason[] }

const reasonOf = (fault: Fault): Reason => ({ rule: fault.fault, where: fault.where, says: fault.says })

const producesOf = (v: Vector): readonly string[] => (v.produces === undefined ? [] : [v.produces])

/** `named`: the paths the definition file gives each name a place may be (REQ-GRAPH-003). */
export function well_formed(graphText: string, registryText: string, named?: ReadonlyMap<string, readonly string[]>): Verdict {
  const g = readGraph(graphText, named)
  const r = readRegistry(registryText, named)
  const read: Reason[] = []
  if ("faults" in g) read.push(...g.faults.map(reasonOf))
  if ("faults" in r) read.push(...r.faults.map(reasonOf))
  if ("faults" in g || "faults" in r) return { no: read }
  const graph = g.graph
  const reg = r.registry

  const resolved = resolution(graph, reg)
  const names: Reason[] = [
    ...resolved.unknown.map((name): Reason => ({
      rule: "registry",
      where: `reference '${name}'`,
      says: "names a graph function that is not in the registry"
    })),
    ...resolved.cyclic.map((name): Reason => ({
      rule: "cycle",
      where: `graph function '${name}'`,
      says: "leads back to itself"
    }))
  ]
  if (names.length > 0) return { no: names }

  const held = workflows(graph, reg)
  const nodes: Node[] = held.flatMap((w) => w.nodes)
  const vectors: Vector[] = held.flatMap((w) => w.vectors)
  const reasons: Reason[] = []

  const byName = new Map<string, Node>()
  for (const node of nodes) {
    if (byName.has(node.name)) reasons.push({ rule: "terms", where: `node '${node.name}'`, says: "is declared twice" })
    else byName.set(node.name, node)
  }

  // A node made of parts has its parts' places, so only nodes with a place of their own are compared (REQ-GRAPH-003).
  const placed = nodes.filter((n) => n.parts === undefined)
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i]
      const b = placed[j]
      if (a !== undefined && b !== undefined && a.name !== b.name && pathsOf(a).some((p) => pathsOf(b).some((q) => nests(p, q)))) {
        reasons.push({
          rule: "places",
          where: `nodes '${a.name}' and '${b.name}'`,
          says: `'${pathsOf(a).join(", ")}' and '${pathsOf(b).join(", ")}': one lies inside the other`
        })
      }
    }
  }

  for (const v of vectors) {
    for (const name of [...producesOf(v), ...(v.evaluation?.against ?? [])]) {
      if (!byName.has(name)) reasons.push({ rule: "needs", where: `vector '${v.name}'`, says: `names '${name}', which no node declares` })
    }
    for (const need of v.needs) {
      const node = byName.get(need)
      if (node === undefined) {
        reasons.push({ rule: "needs", where: `vector '${v.name}'`, says: `needs '${need}', which no node declares` })
      } else if (node.given !== true && !vectors.some((w) => w !== v && w.produces === need)) {
        reasons.push({
          rule: "needs",
          where: `vector '${v.name}'`,
          says: `needs '${need}', which no other vector produces and which is not declared given`
        })
      }
    }
  }

  const firsts = vectors.filter((v) => v.first === true)
  if (firsts.length > 1) {
    reasons.push({
      rule: "first",
      where: firsts.map((v) => `vector '${v.name}'`).join(", "),
      says: `${firsts.length} vectors are the first vector for a ticket; a graph has at most one`
    })
  }

  for (const v of onCycles(vectors, { needs: (v) => v.needs, produces: producesOf })) {
    reasons.push({ rule: "cycle", where: `vector '${v.name}'`, says: "lies on a cycle of needs" })
  }

  // What an entry needs and produces is what a ticket's term is held to (REQ-GRAPH-005, REQ-METHOD-006).
  for (const entry of reg.entries) {
    for (const name of [...entry.needs, ...entry.produces]) {
      if (name !== TICKET && !byName.has(name)) {
        reasons.push({ rule: "registry", where: `registry entry '${entry.name}'`, says: `names '${name}', which is no node of the graph and not the ticket` })
      }
    }
  }

  // A stretch is written only on an induction entry of a ticket's term (REQ-METHOD-006).
  const terms: readonly (readonly [string, Term])[] = [
    ["the graph", graph],
    ...reg.entries.map((e) => [`registry entry '${e.name}'`, e.definition] as const),
    ...(reg.default === undefined ? [] : [["the registry's default term", reg.default] as const])
  ]
  for (const [where, t] of terms) {
    for (const name of stretched(t)) reasons.push({ rule: "terms", where, says: `the reference to '${name}' names a stretch, which only an induction entry of a ticket's term names` })
  }

  const byDefault = reg.default === undefined
    ? { entries: graph.vectors.filter((v) => v.first !== true).map((v) => ({ v })) }
    : denoted(reg.default, graph, reg)
  if ("why" in byDefault) reasons.push({ rule: "terms", where: "the registry's default term", says: byDefault.why })
  else if (byDefault.entries.some((e) => e.v.first === true)) {
    reasons.push({ rule: "terms", where: "the registry's default term", says: "names the first vector for a ticket, which a ticket that carries no term does not take" })
  }

  if (reasons.length > 0 || "why" in byDefault) return { no: reasons }
  return { yes: Object.freeze({ graph, registry: reg, byDefault: Object.freeze(byDefault.entries.map((e) => e.v.name)) }) as unknown as WellFormed }
}
