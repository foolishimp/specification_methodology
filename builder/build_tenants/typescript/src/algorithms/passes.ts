/**
 * `passes`: the vector's checks on the workspace, with what each found. Yes
 * only when every one passes. A verdict or an answer is read only under the
 * content identities it was given on; on changed content it counts as absent.
 * A verdict that says the evaluation cannot judge gives cannot (D90).
 *
 * @uses C3 C4
 * @is REQ-ALG-004
 */
import { memo } from "../kit/memo.js"
import { all, type Tri } from "../kit/three_valued.js"
import type { Vector } from "../graph/terms.js"
import { factsOf, TICKET, type CheckResult, type Given, type Snapshot } from "./facts.js"

export interface Outcome {
  /** A declared check, the evaluation's verdict, the user's answer, or the vector's condition. */
  readonly source: "check" | "verdict" | "answer" | "condition"
  readonly name: string
  readonly result: Tri
  readonly found?: string
}

export interface Passes {
  readonly result: Tri
  readonly outcomes: readonly Outcome[]
}

/** The vector is one the branch's ticket enters by: it produces the node the ticket names, or an asset made of it (REQ-ALG-004). */
export function isEntry(vector: Vector, snapshot: Snapshot): boolean {
  if (snapshot.ticket === "simplest" || snapshot.ticket.enters === undefined) return false
  return vector.produces === snapshot.ticket.enters || (vector.holds ?? []).includes(snapshot.ticket.enters)
}

/** The outcome the first vector has besides its declared checks: a ticket enters only by a vector that declares an evaluation or a decision (REQ-FLOW-004). */
export const ENTERS = "the ticket enters by a vector that declares an evaluation or a decision"

/** Whether the node a ticket names to enter at is produced by a vector that declares an evaluation or a decision, and if not, why. */
export function entryOf(vectors: readonly Vector[], enters: string | undefined): CheckResult {
  if (enters === undefined) return { result: "no", found: "the ticket names no node at which the work enters" }
  const by = vectors.find((v) => v.produces === enters)
  if (by === undefined) return { result: "no", found: `no vector of the graph produces ${enters}` }
  if (by.holds !== undefined) return { result: "no", found: `${enters} is made of parts; a ticket enters at one of them` }
  if (by.evaluation === undefined && by.decision === undefined) return { result: "no", found: `${by.name}, which produces ${enters}, declares neither an evaluation nor a decision` }
  return { result: "yes" }
}

/** The identity of an asset by node name, or of the branch's ticket under TICKET, now. */
export function identityNow(key: string, snapshot: Snapshot): string | undefined {
  if (key === TICKET) return snapshot.ticket === "simplest" ? undefined : snapshot.ticket.identity
  return snapshot.identities.get(key)
}

/** What a verdict or answer stands for: the vector's asset, every asset it needs and, at the entry vector, the ticket. */
export function standingKeys(vector: Vector, snapshot: Snapshot): readonly string[] {
  return [
    vector.first === true ? TICKET : (vector.produces ?? TICKET),
    ...vector.needs,
    ...(isEntry(vector, snapshot) ? [TICKET] : [])
  ]
}

const ABSENT = ""

function keyOf(keys: readonly string[], identityOf: (key: string) => string | undefined): readonly string[] {
  return keys.flatMap((key) => [key, identityOf(key) ?? ABSENT])
}

/** The verdict or answer, where it stands for the content as it is now; otherwise undefined. */
export function standing(given: Given | undefined, vector: Vector, snapshot: Snapshot): Given | undefined {
  if (given === undefined) return undefined
  const keys = standingKeys(vector, snapshot)
  const kept = memo<Given>()
  kept.keep(keyOf(keys, (key) => given.on.get(key)), given)
  return kept.lookup(keyOf(keys, (key) => identityNow(key, snapshot)))
}

function judged(source: "verdict" | "answer", given: Given | undefined, at: string | undefined): Outcome {
  if (given === undefined) return { source, name: source, result: "no", found: `no ${source} stands for the content as it is now` }
  return {
    source,
    name: source,
    result: given.says === "yes" ? "yes" : given.says === "cannot" ? "cannot" : "no",
    found: given.at ?? at ?? `the ${source} says ${given.says}`
  }
}

/** The user is asked on this vector: it declares a decision in force, no answer stands, and every other outcome passes (REQ-FLOW-006). */
export function asksUser(vector: Vector, snapshot: Snapshot): boolean {
  if (vector.decision === undefined) return false
  const outcomes = passes(vector, snapshot).outcomes
  const answer = outcomes.find((o) => o.source === "answer")
  return answer !== undefined && answer.result !== "cannot" && standing(factsOf(snapshot, vector.name).answer, vector, snapshot) === undefined &&
    outcomes.every((o) => o.source === "answer" || o.result === "yes")
}

export function passes(vector: Vector, snapshot: Snapshot): Passes {
  const facts = factsOf(snapshot, vector.name)
  const outcomes: Outcome[] = vector.checks.map((check): Outcome => {
    const got = facts.checks.get(check.name)
    if (got === undefined) return { source: "check", name: check.name, result: "cannot", found: "not run on the content as it is now" }
    return got.found === undefined
      ? { source: "check", name: check.name, result: got.result }
      : { source: "check", name: check.name, result: got.result, found: got.found }
  })
  if (vector.first === true && snapshot.ticket !== "simplest") {
    const got = facts.entry
    outcomes.push(
      got === undefined
        ? { source: "check", name: ENTERS, result: "cannot", found: "not run on the content as it is now" }
        : { source: "check", name: ENTERS, result: got.result, ...(got.found === undefined ? {} : { found: got.found }) }
    )
  }
  if (vector.evaluation !== undefined) {
    outcomes.push(judged("verdict", standing(facts.verdict, vector, snapshot), vector.evaluation.verdict))
  }
  if (vector.decision !== undefined) {
    const asked = vector.decision.when === undefined ? "yes" : (facts.asks ?? "cannot")
    if (asked === "cannot") {
      outcomes.push({ source: "answer", name: "answer", result: "cannot", found: "the condition of the decision could not be run" })
    } else if (asked === "yes") {
      outcomes.push(judged("answer", standing(facts.answer, vector, snapshot), undefined))
    }
  }
  return { result: all(outcomes.map((o) => o.result)), outcomes }
}
