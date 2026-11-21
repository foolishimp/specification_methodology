/**
 * `well_formed`: a governing graph and its registry, as written, are well
 * formed, or the reasons they are not. Only a well-formed graph is ever
 * traversed: the other algorithms take what this one gives.
 *
 * The nodes of a workflow are in one order, the order written; the nodes of
 * an inner workflow lie after the source of the vector it carries out, and
 * before the nodes that vector writes. A state of the work is the ticket,
 * which comes before every node, or a node, which stands for every node down
 * to it accepted. Every vector carries out a graph function of the registry,
 * whose two ends are states of its workflow: it writes the nodes after its
 * source down to its termination, and needs that its source holds. Terms
 * compose exactly where one's termination is the next one's source
 * (REQ-METHOD-006; CALCULUS.md section 10).
 *
 * @uses C5 C6 C14
 * @is REQ-ALG-002
 */
import type { Registry } from "../graph/registry.js"
import { nests, pathsOf, type Node, type Term, type Vector, type Workflow } from "../graph/terms.js"
import { carries, denoted, inPlace, resolution, stretched, workflows, type TermEntry } from "../graph/walk.js"
import { readGraph, readRegistry, type Fault } from "../graph/written.js"
import { TICKET } from "./facts.js"

/**
 * The conditions: `ends` every vector carries out a graph function of the registry whose two ends are states
 * of its workflow, it writes at least one node and no given one, what it is judged against is a node, and no
 * vector of an inner workflow that ends where the vector holding it ends declares an evaluation, or a
 * decision, where that vector declares one too; `places` no asset's place lies inside another's; `checks`
 * every check says what runs it; `registry` every graph function named is in the registry, each entry's ends
 * are the ticket or nodes of the graph, and the definition of each entry no vector carries out denotes vectors
 * of the graph that run between its ends (REQ-GRAPH-005); `terms` every term is one the language has, no two
 * nodes and no two vectors of the graph, inner workflows included, share a name, no reference in the graph or
 * the registry names a stretch, the registry's default term denotes vectors of the graph other than the first
 * and composes, and so do the vectors of each inner workflow; `first` at most one first vector for a ticket;
 * `cycle` no name leads back to itself.
 */
export type Rule = "ends" | "places" | "checks" | "registry" | "terms" | "first" | "cycle"

export interface Reason {
  readonly rule: Rule
  readonly where: string
  readonly says: string
}

/** Where a vector lies in the order of its workflow: its two ends, the nodes down to its source and the nodes it writes. */
export interface Placed {
  readonly source: string
  readonly termination: string
  /** The nodes down to its source, in order: what its source holds. */
  readonly rests: readonly string[]
  /** The nodes after its source down to its termination, in order. */
  readonly writes: readonly string[]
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
  /** Each vector of the graph's workflows, by name, with where it lies in the order of its workflow. */
  readonly placed: ReadonlyMap<string, Placed>
}

export type Verdict = { readonly yes: WellFormed } | { readonly no: readonly Reason[] }

/** Where the vector lies in the order of its workflow. */
export function placedOf(graph: WellFormed, v: Vector): Placed {
  return graph.placed.get(v.name) ?? { source: TICKET, termination: TICKET, rests: [], writes: [] }
}

/** A term's entry with its two ends: its name, the state it starts from and the state it ends at. */
export interface Arrow {
  readonly name: string
  readonly source: string
  readonly termination: string
}

/** The entry of a term that a vector of the graph carries out, with the vector's ends, by its graph function's name. */
export const arrowOf = (graph: WellFormed, v: Vector): Arrow => ({ name: carries(v) ?? v.name, source: placedOf(graph, v).source, termination: placedOf(graph, v).termination })

/** Every place where a list of arrows does not compose: one's termination is not the next one's source (CALCULUS.md section 10, T3). */
export function breaks(arrows: readonly Arrow[]): readonly string[] {
  return arrows.slice(1).flatMap((a, i) => {
    const before = arrows[i]
    return before === undefined || before.termination === a.source ? [] : [`${before.name} ends at ${before.termination}, and ${a.name} starts from ${a.source}`]
  })
}

const reasonOf = (fault: Fault): Reason => ({ rule: fault.fault, where: fault.where, says: fault.says })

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
  // A vector's name is its place in the order of its workflow, its records and its standing keys: one name, one vector in the whole graph (D10).
  const vectorNames = new Set<string>()
  for (const v of vectors) {
    if (vectorNames.has(v.name)) reasons.push({ rule: "terms", where: `vector '${v.name}'`, says: "is declared twice in the graph, inner workflows included" })
    else vectorNames.add(v.name)
  }

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]
      const b = nodes[j]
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
    for (const name of v.evaluation?.against ?? []) {
      if (!byName.has(name)) reasons.push({ rule: "ends", where: `vector '${v.name}'`, says: `is judged against '${name}', which no node declares` })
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

  // Each entry's ends are the ticket or nodes of the graph (REQ-GRAPH-005).
  const known = (end: string): boolean => end === TICKET || byName.has(end)
  for (const entry of reg.entries) {
    for (const end of [entry.source, entry.termination]) {
      if (!known(end)) {
        reasons.push({ rule: "registry", where: `registry entry '${entry.name}'`, says: `names '${end}', which is no node of the graph and not the ticket` })
      }
    }
  }

  // Where each vector lies in the order of its workflow: an inner workflow lies after the source of the vector it carries out, before what that vector writes.
  const entries = new Map(reg.entries.map((e) => [e.name, e]))
  const placed = new Map<string, Placed>()
  // `holding`: the vectors that hold this workflow, the nearest last, each with where it lies.
  const place = (w: Workflow, rests: readonly string[], writes: readonly string[], holding: readonly (readonly [Vector, Placed])[]): void => {
    const order = [...rests, ...w.nodes.map((n) => n.name), ...writes]
    const states = [rests[rests.length - 1] ?? TICKET, ...order.slice(rests.length)]
    for (const v of w.vectors) {
      const where = `vector '${v.name}'`
      const entry = v.function.term === "reference" ? entries.get(v.function.name) : undefined
      if (entry === undefined) {
        reasons.push({ rule: "ends", where, says: "carries out no graph function of the registry by its name, so it has no ends" })
        continue
      }
      const from = states.indexOf(entry.source)
      const to = states.indexOf(entry.termination)
      if (from < 0 || to < 0) {
        if (known(entry.source) && known(entry.termination)) reasons.push({ rule: "ends", where, says: `runs from ${entry.source} to ${entry.termination}, which are not both states of its workflow: ${states.join(", ")}` })
        continue
      }
      const p: Placed = { source: entry.source, termination: entry.termination, rests: order.slice(0, rests.length + from), writes: order.slice(rests.length + from, rests.length + to) }
      if ((v.first === true) !== (p.writes.length === 0) || (v.first === true && entry.source !== TICKET)) {
        reasons.push({ rule: "ends", where, says: v.first === true ? "is the first vector for a ticket, which runs from the ticket to the ticket" : `runs from ${entry.source} to ${entry.termination}, and so writes no node` })
      }
      for (const node of p.writes.filter((n) => byName.get(n)?.given === true)) reasons.push({ rule: "ends", where, says: `writes ${node}, which is given` })
      // An inner vector that ends where a vector holding it ends would record its verdict or answer where that vector reads its own, and close it (REQ-GRAPH-006).
      for (const [outer] of holding.filter(([, q]) => q.termination === p.termination)) {
        const both = [...(v.evaluation !== undefined && outer.evaluation !== undefined ? ["an evaluation"] : []), ...(v.decision !== undefined && outer.decision !== undefined ? ["a decision"] : [])]
        if (both.length > 0) reasons.push({ rule: "ends", where, says: `ends at ${p.termination}, as '${outer.name}', which holds it, does, and both declare ${both.join(" and ")}: its record there would close '${outer.name}'` })
      }
      placed.set(v.name, p)
      for (const inner of inPlace(v.function, reg)) {
        if (inner.term !== "workflow" || inner.vectors.length === 0) continue
        place(inner, p.rests, p.writes, [...holding, [v, p]])
        const arrows = inner.vectors.map((x) => ({ name: x.name, source: placed.get(x.name)?.source ?? "", termination: placed.get(x.name)?.termination ?? "" }))
        const [head] = arrows
        const last = arrows[arrows.length - 1]
        const off = [...breaks(arrows), ...(head?.source === p.source && last?.termination === p.termination ? [] : [`its vectors run from ${head?.source ?? ""} to ${last?.termination ?? ""}, where ${v.name} runs from ${p.source} to ${p.termination}`])]
        for (const says of off) reasons.push({ rule: "terms", where: `the inner workflow of ${where}`, says })
      }
    }
  }
  place(graph, [], [], [])
  const arrowIn = (e: TermEntry): Arrow => ({ name: carries(e.v) ?? e.v.name, source: placed.get(e.v.name)?.source ?? "", termination: placed.get(e.v.name)?.termination ?? "" })

  // A stretch is written only on an induction entry of a ticket's term (REQ-METHOD-006).
  const terms: readonly (readonly [string, Term])[] = [
    ["the graph", graph],
    ...reg.entries.map((e) => [`registry entry '${e.name}'`, e.definition] as const),
    ...(reg.default === undefined ? [] : [["the registry's default term", reg.default] as const])
  ]
  for (const [where, t] of terms) {
    for (const name of stretched(t)) reasons.push({ rule: "terms", where, says: `the reference to '${name}' names a stretch, which only an induction entry of a ticket's term names` })
  }

  // An entry no vector carries out means its definition: what that denotes runs between the entry's ends (T2).
  for (const entry of reg.entries) {
    if (vectors.some((v) => carries(v) === entry.name)) continue
    const where = `registry entry '${entry.name}'`
    const d = denoted(entry.definition, graph, reg)
    if ("why" in d) {
      reasons.push({ rule: "registry", where, says: `no vector carries it out, and its definition denotes nothing: ${d.why}` })
      continue
    }
    if (d.entries.length === 0) {
      reasons.push({ rule: "registry", where, says: `no vector carries it out, and its definition is empty, so it writes nothing from ${entry.source} to ${entry.termination}` })
      continue
    }
    const arrows = d.entries.map(arrowIn)
    const ends = arrows[0]?.source === entry.source && arrows[arrows.length - 1]?.termination === entry.termination ? [] : [`runs from ${entry.source} to ${entry.termination}, and its definition from ${arrows[0]?.source ?? ""} to ${arrows[arrows.length - 1]?.termination ?? ""}`]
    for (const says of [...breaks(arrows), ...ends]) reasons.push({ rule: "registry", where, says })
  }

  const byDefault = reg.default === undefined
    ? { entries: graph.vectors.filter((v) => v.first !== true).map((v) => ({ v })) }
    : denoted(reg.default, graph, reg)
  if ("why" in byDefault) reasons.push({ rule: "terms", where: "the registry's default term", says: byDefault.why })
  else if (byDefault.entries.some((e) => e.v.first === true)) {
    reasons.push({ rule: "terms", where: "the registry's default term", says: "names the first vector for a ticket, which a ticket that carries no term does not take" })
  } else {
    for (const says of breaks(byDefault.entries.map(arrowIn))) reasons.push({ rule: "terms", where: reg.default === undefined ? "the vectors of the graph, its default term" : "the registry's default term", says })
  }

  if (reasons.length > 0 || "why" in byDefault) return { no: reasons }
  return { yes: Object.freeze({ graph, registry: reg, byDefault: Object.freeze(byDefault.entries.map((e) => e.v.name)), placed }) as unknown as WellFormed }
}
