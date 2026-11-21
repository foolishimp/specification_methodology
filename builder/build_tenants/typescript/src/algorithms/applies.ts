/**
 * `applies`: a vector applies when it declares no condition, or its condition
 * holds on the workspace. A condition that could not be run gives cannot, so
 * that the run stops rather than guess.
 *
 * Which vectors take part in the work on a ticket is read here too: those its
 * term names, beside the first vector for a ticket; for the simplest ticket,
 * the method's default (REQ-ALG-006).
 *
 * @uses C3
 * @is REQ-ALG-003 REQ-ALG-006
 */
import type { Tri } from "../kit/three_valued.js"
import type { Vector } from "../graph/terms.js"
import { factsOf, type Snapshot } from "./facts.js"

export function applies(vector: Vector, snapshot: Snapshot): Tri {
  if (vector.condition === undefined) return "yes"
  return factsOf(snapshot, vector.name).condition ?? "cannot"
}

/**
 * Whether a vector takes part in the work on the snapshot's ticket
 * (REQ-ALG-006). The first vector for a ticket takes part for every ticket but
 * the simplest. Of the others, a vector of an inner workflow (`top` false)
 * takes part wherever the vector that holds it is stepped on. Where the ticket
 * carries a term, the vectors of the governing graph it names take part, and
 * no other. Otherwise, for the simplest ticket, on main, and for a ticket not
 * yet inducted or in a graph with no first vector, the method's default does:
 * every vector but those that produce an asset made of parts, which take part
 * only where a term names them.
 */
export function takesPart(vector: Vector, snapshot: Snapshot, top = true): boolean {
  if (vector.first === true) return snapshot.ticket !== "simplest"
  if (!top) return true
  const term = snapshot.ticket === "simplest" ? undefined : snapshot.ticket.term
  return term === undefined ? vector.holds === undefined : term.includes(vector.name)
}
