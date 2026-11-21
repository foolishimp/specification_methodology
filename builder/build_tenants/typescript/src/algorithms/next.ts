/**
 * `next`: of the vectors that take part, apply and are open, those whose
 * needed assets are each given or produced by closed vectors that take part
 * may run, and the first of them is next: in the governing graph, in the order
 * of the term in force (`inForce`), the ticket's or the default; in an inner
 * workflow, in the order it declares. A need no vector that takes part
 * produces counts as given. While the first vector for a ticket is open, it is
 * next before any other.
 *
 * @uses C7 C3 C4
 * @is REQ-ALG-006
 */
import { firstReady } from "../kit/dependency_order.js"
import type { Vector, Workflow } from "../graph/terms.js"
import type { Snapshot } from "./facts.js"
import { inForce, takesPart } from "./applies.js"
import { closed, open } from "./open.js"
import type { WellFormed } from "./well_formed.js"

/**
 * The next vector of the well-formed graph, or of one of its inner workflows
 * (`within`), or undefined when none may run.
 */
export function next(graph: WellFormed, snapshot: Snapshot, within: Workflow = graph.graph): Vector | undefined {
  const top = within === graph.graph
  const taking = within.vectors.filter((v) => takesPart(graph, v, snapshot, top))
  const first = taking.find((v) => v.first === true)
  if (first !== undefined && open(first, snapshot)) return first
  // The governing graph is stepped on in the order of the term in force (REQ-METHOD-006).
  return firstReady(
    top ? inForce(graph, snapshot).flatMap((name) => taking.filter((v) => v.name === name)) : taking,
    { needs: (v) => v.needs, produces: (v) => (v.produces === undefined ? [] : [v.produces]) },
    (v) => open(v, snapshot),
    (v) => closed(v, snapshot)
  )
}
