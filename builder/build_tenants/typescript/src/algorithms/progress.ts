/**
 * `progress`: yes when fewer checks fail now than failed at the last attempt.
 * The first attempt in a run counts as progress. A check that could not be run
 * counts as failing.
 *
 * @uses C9 C3
 * @is REQ-ALG-009
 */
import { falls } from "../kit/bounded_loop.js"
import type { Outcome } from "./passes.js"

const failing = (outcomes: readonly Outcome[]): number => outcomes.filter((o) => o.result !== "yes").length

/** `before` is undefined at the first attempt in a run. */
export function progress(before: readonly Outcome[] | undefined, now: readonly Outcome[]): boolean {
  return falls(before === undefined ? undefined : failing(before), failing(now))
}
