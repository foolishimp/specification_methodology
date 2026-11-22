/**
 * `progress`: yes when fewer checks fail now than failed at the last attempt.
 * The first attempt in a run counts as progress. A check done that could not
 * be run counts as failing; one not done is neither, and is not given here
 * (`isDone`, CALCULUS L3).
 *
 * @uses C9 C3
 * @is REQ-ALG-009
 */
import { falls, goesOn } from "../kit/bounded_loop.js"
import type { Outcome } from "./passes.js"

const failing = (outcomes: readonly Outcome[]): number => outcomes.filter((o) => o.result !== "yes").length

const measure = (outcomes: readonly Outcome[] | undefined): number | undefined => (outcomes === undefined ? undefined : failing(outcomes))

/** `before` is undefined at the first attempt in a run. */
export function progress(before: readonly Outcome[] | undefined, now: readonly Outcome[]): boolean {
  return falls(measure(before), failing(now))
}

/** Another attempt follows the `used` ones: `progress` says yes and the bound is not reached (C9). */
export function again(before: readonly Outcome[] | undefined, now: readonly Outcome[], used: number, bound: number): boolean {
  return goesOn(measure(before), failing(now), used, bound)
}
