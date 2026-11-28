/**
 * `open`: a vector is open when `passes` does not say yes for it on the
 * workspace as it is now, and closed when it does. An outer vector is open or
 * closed by its own checks and the records at the nodes it writes, whichever
 * vector gave them.
 *
 * @uses C3
 * @is REQ-ALG-005 REQ-GRAPH-006
 */
import type { Vector } from "../graph/terms.js"
import type { Snapshot } from "./facts.js"
import { passes } from "./passes.js"
import type { WellFormed } from "./well_formed.js"

export function open(graph: WellFormed, vector: Vector, snapshot: Snapshot): boolean {
  return passes(graph, vector, snapshot).result !== "yes"
}
