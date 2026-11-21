/**
 * `open` and `changed`: a vector that applies is open when `passes` does not
 * say yes for it on the workspace as it is now, and closed when it does.
 * `changed` names the nodes it rests on, and the ticket without its term at
 * the node the ticket enters at, whose identity differs from the one its
 * verdict (or, with no evaluation, its answer) was given on, at any node it is
 * recorded at. An outer vector is open or closed by its own checks and the
 * records at the nodes it writes, whichever vector gave them.
 *
 * @uses C2 C3 C4
 * @is REQ-ALG-005 REQ-GRAPH-006
 */
import { difference, paths } from "../kit/map_difference.js"
import type { Vector } from "../graph/terms.js"
import { applies } from "./applies.js"
import { ASKED, type Snapshot } from "./facts.js"
import { identityNow, passes, recordAt, recordsOf, standingKeys } from "./passes.js"
import { placedOf, type WellFormed } from "./well_formed.js"

export function open(graph: WellFormed, vector: Vector, snapshot: Snapshot): boolean {
  return applies(vector, snapshot) === "yes" && passes(graph, vector, snapshot).result !== "yes"
}

/** The nodes it rests on, and the ticket without its term under ASKED, whose content changed since its verdict or answer was given, each compared on what that record stands for. */
export function changed(graph: WellFormed, vector: Vector, snapshot: Snapshot): readonly string[] {
  const kind = vector.evaluation !== undefined ? "evaluation" : "decision"
  const keys = [...placedOf(graph, vector).rests, ASKED]
  const differs = new Set<string>()
  for (const at of recordsOf(graph, vector, kind)) {
    const record = recordAt(at, kind, snapshot)
    if (record === undefined) continue
    const then = new Map<string, string>()
    const now = new Map<string, string>()
    for (const key of standingKeys(graph, at, snapshot).filter((k) => keys.includes(k))) {
      const before = record.on.get(key)
      const after = identityNow(key, snapshot)
      if (before !== undefined) then.set(key, before)
      if (after !== undefined) now.set(key, after)
    }
    for (const key of paths(difference(then, now))) differs.add(key)
  }
  return keys.filter((key) => differs.has(key))
}
