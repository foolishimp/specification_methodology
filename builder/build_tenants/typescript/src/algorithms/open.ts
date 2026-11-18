/**
 * `open` and `changed`: a vector that applies is open when `passes` does not
 * say yes for it on the workspace as it is now, and closed when it does.
 * `changed` names the needed assets, and the ticket at the entry vector, whose
 * identity differs from the one its verdict (or, with no evaluation, its
 * answer) was given on. An outer vector is open or closed by its own checks
 * alone, whatever its inner vectors did.
 *
 * @uses C2 C3 C4
 * @is REQ-ALG-005 REQ-GRAPH-006
 */
import { difference, paths } from "../kit/map_difference.js"
import type { Vector } from "../graph/terms.js"
import { applies, takesPart } from "./applies.js"
import { factsOf, TICKET, type Snapshot } from "./facts.js"
import { identityNow, isEntry, passes } from "./passes.js"

export function open(vector: Vector, snapshot: Snapshot): boolean {
  return takesPart(vector, snapshot) && applies(vector, snapshot) === "yes" && passes(vector, snapshot).result !== "yes"
}

export function closed(vector: Vector, snapshot: Snapshot): boolean {
  return takesPart(vector, snapshot) && applies(vector, snapshot) === "yes" && passes(vector, snapshot).result === "yes"
}

/** The needed assets, and the ticket under TICKET at the entry vector, whose content changed since the verdict or answer. */
export function changed(vector: Vector, snapshot: Snapshot): readonly string[] {
  const facts = factsOf(snapshot, vector.name)
  const given = vector.evaluation !== undefined ? facts.verdict : facts.answer
  if (given === undefined) return []
  const keys = [...vector.needs, ...(isEntry(vector, snapshot) ? [TICKET] : [])]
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
