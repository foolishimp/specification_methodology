/**
 * `next`: of the vectors that take part, the first that applies and is open,
 * in the order of the term in force (`inForce`), the ticket's or the default,
 * or in an inner workflow in the order its edges give (`well_formed`, C7). Either order
 * respects the edges: each vector comes after those that write what it rests
 * on, so what it rests on is accepted once every vector before it is closed or
 * does not apply; one whose condition cannot be run holds up those after it
 * (REQ-METHOD-006). While the first vector for a ticket is open, it is next
 * before any other.
 *
 * @uses C3 C4
 * @is REQ-ALG-006
 */
import type { Vector, Workflow } from "../graph/terms.js"
import type { Snapshot } from "./facts.js"
import { applies, inForce, takesPart } from "./applies.js"
import { open } from "./open.js"
import type { WellFormed } from "./well_formed.js"

/**
 * The next vector of the well-formed graph, or of one of its inner workflows
 * (`within`), or undefined when none may run.
 */
export function next(graph: WellFormed, snapshot: Snapshot, within: Workflow = graph.graph): Vector | undefined {
  const top = within === graph.graph
  const taking = within.vectors.filter((v) => takesPart(graph, v, snapshot, top))
  const first = taking.find((v) => v.first === true)
  if (first !== undefined && open(graph, first, snapshot)) return first
  const order = top ? inForce(graph, snapshot) : (graph.orders.get(within) ?? [])
  const ordered = order.flatMap((name) => taking.filter((v) => v.name === name))
  const at = ordered.find((v) => applies(v, snapshot) === "cannot" || open(graph, v, snapshot))
  return at === undefined || applies(at, snapshot) !== "yes" ? undefined : at
}
