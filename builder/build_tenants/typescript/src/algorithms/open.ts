/**
 * `open` and `changed`: a vector that applies is open when `passes` does not
 * say yes for it on the workspace as it is now, and closed when it does.
 * `changed` names the nodes its source holds, and the ticket without its term
 * at the entry vector, whose identity differs from the one its verdict (or,
 * with no evaluation, its answer) was given on. An outer vector is open or closed by its own checks
 * alone, whatever its inner vectors did.
 *
 * @uses C2 C3 C4
 * @is REQ-ALG-005 REQ-GRAPH-006
 */
import { difference, paths } from "../kit/map_difference.js"
import type { Vector } from "../graph/terms.js"
import { applies } from "./applies.js"
import { ASKED, factsOf, type Snapshot } from "./facts.js"
import { identityNow, isEntry, passes } from "./passes.js"
import { placedOf, type WellFormed } from "./well_formed.js"

export function open(graph: WellFormed, vector: Vector, snapshot: Snapshot): boolean {
  return applies(vector, snapshot) === "yes" && passes(graph, vector, snapshot).result !== "yes"
}

/** The nodes its source holds, and the ticket without its term under ASKED at the entry vector, whose content changed since the verdict or answer. */
export function changed(graph: WellFormed, vector: Vector, snapshot: Snapshot): readonly string[] {
  const facts = factsOf(snapshot, vector.name)
  const given = vector.evaluation !== undefined ? facts.verdict : facts.answer
  if (given === undefined) return []
  const keys = [...placedOf(graph, vector).rests, ...(isEntry(graph, vector, snapshot) ? [ASKED] : [])]
  const then = new Map<string, string>()
  const now = new Map<string, string>()
  for (const key of keys) {
    const before = given.on.get(key)
    const after = identityNow(key, snapshot)
    if (before !== undefined) then.set(key, before)
    if (after !== undefined) now.set(key, after)
  }
  const differs = new Set(paths(difference(then, now)))
  return keys.filter((key) => differs.has(key))
}
