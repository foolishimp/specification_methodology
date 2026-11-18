/**
 * `done`: yes when `passes` says yes for every vector that applies, on the
 * workspace as it is; otherwise the vectors and the checks that say no. A
 * vector whose condition could not be run is among them.
 *
 * @uses C3 C4
 * @is REQ-ALG-011
 */
import { all, type Tri } from "../kit/three_valued.js"
import type { Workflow } from "../graph/terms.js"
import { applies, takesPart } from "./applies.js"
import type { Snapshot } from "./facts.js"
import { passes, type Outcome } from "./passes.js"
import type { WellFormed } from "./well_formed.js"

export interface SaysNo {
  readonly vector: string
  readonly outcomes: readonly Outcome[]
}

export type Done = { readonly done: "yes" } | { readonly done: "no"; readonly saysNo: readonly SaysNo[] }

export function done(graph: WellFormed, snapshot: Snapshot, within: Workflow = graph.graph): Done {
  const saysNo: SaysNo[] = []
  const results: Tri[] = []
  for (const v of within.vectors) {
    if (!takesPart(v, snapshot)) continue
    const a = applies(v, snapshot)
    if (a === "no") continue
    if (a === "cannot") {
      results.push("cannot")
      saysNo.push({ vector: v.name, outcomes: [{ source: "condition", name: "condition", result: "cannot", found: "the condition could not be run" }] })
      continue
    }
    const p = passes(v, snapshot)
    results.push(p.result)
    if (p.result !== "yes") saysNo.push({ vector: v.name, outcomes: p.outcomes.filter((o) => o.result !== "yes") })
  }
  return all(results) === "yes" ? { done: "yes" } : { done: "no", saysNo }
}
