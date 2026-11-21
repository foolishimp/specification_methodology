/**
 * `applies`: a vector applies when it declares no condition, or its condition
 * holds on the workspace. A condition that could not be run gives cannot, so
 * that the run stops rather than guess.
 *
 * Which vectors take part in the work on a ticket is read here too: those the
 * term in force denotes, beside the first vector for a ticket. The term in
 * force is the ticket's own where it carries one that reads; for the simplest
 * ticket, on main and for a ticket with none, the registry's default term
 * (REQ-ALG-006, REQ-METHOD-006).
 *
 * @uses C3
 * @is REQ-ALG-003 REQ-ALG-006
 */
import type { Tri } from "../kit/three_valued.js"
import type { Vector } from "../graph/terms.js"
import { factsOf, type Snapshot } from "./facts.js"
import type { WellFormed } from "./well_formed.js"

export function applies(vector: Vector, snapshot: Snapshot): Tri {
  if (vector.condition === undefined) return "yes"
  return factsOf(snapshot, vector.name).condition ?? "cannot"
}

/**
 * The term in force on the snapshot's ticket: the vectors of the governing
 * graph it denotes, by name, in its order. The ticket's own term where it
 * carries one that reads; otherwise, for the simplest ticket, on main and for
 * a ticket not yet inducted, the registry's default term (REQ-METHOD-006).
 */
export function inForce(graph: WellFormed, snapshot: Snapshot): readonly string[] {
  return (snapshot.ticket === "simplest" ? undefined : snapshot.ticket.term) ?? graph.byDefault
}

/**
 * Whether a vector takes part in the work on the snapshot's ticket
 * (REQ-ALG-006). The first vector for a ticket takes part for every ticket but
 * the simplest. A vector of an inner workflow (`top` false) takes part
 * wherever the vector that holds it is stepped on. Of the governing graph's
 * other vectors, those the term in force names take part, and no other.
 */
export function takesPart(graph: WellFormed, vector: Vector, snapshot: Snapshot, top = true): boolean {
  if (vector.first === true) return snapshot.ticket !== "simplest"
  if (!top) return true
  return inForce(graph, snapshot).includes(vector.name)
}
