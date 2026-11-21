/**
 * `next`: of the vectors that take part, apply and are open, those whose
 * needed assets are each given or produced by closed vectors that take part
 * may run, and the first of them is next: in the order of the ticket's term,
 * or for the simplest ticket in the order the graph declares. A need no vector
 * that takes part produces counts as given. While the first vector for a
 * ticket is open, it is next before any other.
 *
 * @uses C7 C3 C4
 * @is REQ-ALG-006
 */
import { firstReady } from "../kit/dependency_order.js"
import type { Vector, Workflow } from "../graph/terms.js"
import type { Snapshot } from "./facts.js"
import { takesPart } from "./applies.js"
import { closed, open } from "./open.js"
import type { WellFormed } from "./well_formed.js"

/**
 * The next vector of the well-formed graph, or of one of its inner workflows
 * (`within`), or undefined when none may run.
 */
export function next(graph: WellFormed, snapshot: Snapshot, within: Workflow = graph.graph): Vector | undefined {
  const top = within === graph.graph
  const taking = within.vectors.filter((v) => takesPart(v, snapshot, top))
  const first = taking.find((v) => v.first === true)
  if (first !== undefined && open(first, snapshot)) return first
  // The governing graph is stepped on in the order of the ticket's term (REQ-METHOD-006).
  const term = top && snapshot.ticket !== "simplest" ? snapshot.ticket.term : undefined
  return firstReady(
    term === undefined ? taking : term.flatMap((name) => taking.filter((v) => v.name === name)),
    { needs: (v) => v.needs, produces: (v) => (v.produces === undefined ? [] : [v.produces]) },
    (v) => open(v, snapshot),
    (v) => closed(v, snapshot)
  )
}
