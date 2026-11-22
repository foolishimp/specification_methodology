/**
 * `open` and `changed`: a vector is open when `passes` does not say yes for
 * it on the workspace as it is now, and closed when it does.
 * `changed` names the nodes it rests on, and the ticket without its term at
 * the node the ticket enters at, whose identity differs from the one its
 * verdict (or, with no evaluation, its answer) was given on, at any node it is
 * recorded at. An outer vector is open or closed by its own checks and the
 * records at the nodes it writes, whichever vector gave them.
 *
 * `since` is the one difference both read: what a record stands on whose
 * identity differs now from the one it was given on (C2). The packet names it
 * for each node a session writes or judges (REQ-ALG-007).
 *
 * @uses C2 C3 C4
 * @is REQ-ALG-005 REQ-GRAPH-006 REQ-ALG-007
 */
import { difference, paths } from "../kit/map_difference.js"
import type { Vector } from "../graph/terms.js"
import { ASKED, type Given, type Snapshot } from "./facts.js"
import { identityNow, passes, recordAt, recordsOf, standingKeys } from "./passes.js"
import { placedOf, type WellFormed } from "./well_formed.js"

export function open(graph: WellFormed, vector: Vector, snapshot: Snapshot): boolean {
  return passes(graph, vector, snapshot).result !== "yes"
}

/** What the record `given`, kept under `at`, stands on whose identity now differs from the one it was given on: added, removed or changed, in the order of its standing keys. */
export function since(graph: WellFormed, at: string, given: Given, snapshot: Snapshot): readonly string[] {
  const keys = standingKeys(graph, at, snapshot)
  const known = (identityOf: (key: string) => string | undefined): ReadonlyMap<string, string> =>
    new Map(keys.flatMap((key) => {
      const id = identityOf(key)
      return id === undefined ? [] : [[key, id] as const]
    }))
  const differs = new Set(paths(difference(known((key) => given.on.get(key)), known((key) => identityNow(key, snapshot)))))
  return keys.filter((key) => differs.has(key))
}

/** The nodes it rests on, and the ticket without its term under ASKED, whose content changed since its verdict or answer was given, each compared on what that record stands for. */
export function changed(graph: WellFormed, vector: Vector, snapshot: Snapshot): readonly string[] {
  const kind = vector.evaluation !== undefined ? "evaluation" : "decision"
  const keys = [...placedOf(graph, vector).rests, ASKED]
  const differs = new Set(recordsOf(graph, vector, kind).flatMap((at) => {
    const record = recordAt(at, kind, snapshot)
    return record === undefined ? [] : since(graph, at, record, snapshot)
  }))
  return keys.filter((key) => differs.has(key))
}
