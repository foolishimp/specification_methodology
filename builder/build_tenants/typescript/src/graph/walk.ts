/**
 * Walking a graph: the names of graph functions it uses, how they resolve in
 * the registry, every workflow it holds, following each reference to its
 * definition, and what is run in a vector's place.
 *
 * @uses C5 C6
 * @is REQ-GRAPH-001 REQ-GRAPH-005 REQ-GRAPH-006
 */
import { definitionOf, resolve, type Resolution } from "../kit/name_resolution.js"
import { fold, type Shape } from "../kit/term_recursion.js"
import { definitions, type Registry } from "./registry.js"
import { termShape, type Node, type Session, type Term, type Vector, type Workflow } from "./terms.js"

/** The names of graph functions a term refers to, without following them. */
export function namesUsed(term: Term): readonly string[] {
  return fold<Term, readonly string[]>(termShape, term, (t, inner) =>
    t.term === "reference" ? [t.name] : inner.flat()
  )
}

/** Each name used, followed through the registry: the names it lacks and the names that lead back to themselves. */
export function resolution(graph: Term, r: Registry): Resolution {
  return resolve(namesUsed(graph), definitions(r), namesUsed)
}

/** The term that carries a vector's function out: a reference followed through the registry to its definition (C6). */
export function carriedOut(term: Term, r: Registry): Term {
  if (term.term !== "reference") return term
  return definitionOf(term.name, definitions(r), (d) => (d.term === "reference" ? d.name : undefined)) ?? term
}

/**
 * Every workflow the graph holds, the graph first, each once, following
 * references. Only for a graph whose resolution has no unknown or cyclic name.
 */
export function workflows(graph: Term, r: Registry): readonly Workflow[] {
  const defs = definitions(r)
  const following: Shape<Term> = {
    ...termShape,
    parts: (t) => {
      if (t.term !== "reference") return termShape.parts(t)
      const definition = defs.get(t.name)
      return definition === undefined ? [] : [definition]
    }
  }
  const all = fold<Term, readonly Workflow[]>(following, graph, (t, inner) =>
    t.term === "workflow" ? [t, ...inner.flat()] : inner.flat()
  )
  return [...new Set(all)]
}

/** Every node declared in the graph's workflows, in the order met. */
export function nodesOf(graph: Term, r: Registry): readonly Node[] {
  return workflows(graph, r).flatMap((w) => w.nodes)
}

/** Every vector of the graph's workflows, inner vectors included, in the order met. */
export function vectorsOf(graph: Term, r: Registry): readonly Vector[] {
  return workflows(graph, r).flatMap((w) => w.vectors)
}

/**
 * What is run in a vector's place, in the order written (REQ-FLOW-005 step
 * 2): each session and each workflow its graph function holds, sequences
 * flattened and each reference carried out by its definition (C6). A
 * workflow's own vectors are run by `next`, each by its own graph function,
 * so nothing inside a workflow is listed. Only for a graph whose resolution
 * has no unknown or cyclic name.
 */
export function inPlace(term: Term, r: Registry): readonly (Session | Workflow)[] {
  const outer: Shape<Term> = {
    ...termShape,
    parts: (t) => {
      if (t.term === "workflow") return []
      if (t.term !== "reference") return termShape.parts(t)
      const definition = carriedOut(t, r)
      return definition.term === "reference" ? [] : [definition]
    }
  }
  return fold<Term, readonly (Session | Workflow)[]>(outer, term, (t, inner) =>
    t.term === "session" || t.term === "workflow" ? [t] : inner.flat()
  )
}
