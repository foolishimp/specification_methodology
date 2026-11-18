/**
 * `applies`: a vector applies when it declares no condition, or its condition
 * holds on the workspace. A condition that could not be run gives cannot, so
 * that the run stops rather than guess.
 *
 * @uses C3
 * @is REQ-ALG-003
 */
import type { Tri } from "../kit/three_valued.js"
import type { Vector } from "../graph/terms.js"
import { factsOf, type Snapshot } from "./facts.js"

export function applies(vector: Vector, snapshot: Snapshot): Tri {
  if (vector.condition === undefined) return "yes"
  return factsOf(snapshot, vector.name).condition ?? "cannot"
}

/** The first vector for a ticket takes no part for the simplest ticket. */
export function takesPart(vector: Vector, snapshot: Snapshot): boolean {
  return !(vector.first === true && snapshot.ticket === "simplest")
}
