/**
 * The sessions service: the framework starts a session with its brief, in the
 * ticket's checkout, and ends one that runs longer than allowed (REQ-FLOW-001,
 * "Start and end a session" and "Fail"). The session is given the path of its
 * brief and nothing else (REQ-ALG-007).
 *
 * This module holds the command binding: the settings file names a command for
 * each agent, and the framework starts it through the supervised child (C12)
 * in the checkout, with the path of the brief. The stand-in agent of the
 * scenarios is a second layer of the same service (`stand_in.ts`).
 *
 * @uses C12 C14
 * @is REQ-FLOW-001 REQ-FLOW-005 REQ-ALG-007
 */
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import { fieldsOf } from "../kit/lossless_encoding.js"
import { supervise } from "../kit/supervised_child.js"
import type { Brief } from "../algorithms/brief.js"

export interface Call {
  readonly vector: string
  readonly kind: "work" | "evaluation"
  /** The ticket's checkout, by its absolute path. */
  readonly checkout: string
  readonly brief: Brief
  /** Where the brief is written, by its absolute path. */
  readonly briefPath: string
  /** The agent the settings file names, and its command. */
  readonly agent: { readonly name: string; readonly command: readonly string[] }
  /** How long the session may run. */
  readonly minutes: number
}

export type End =
  | { readonly ended: "returned"; readonly seconds: number; readonly cost?: string }
  | { readonly ended: "failed"; readonly seconds: number; readonly why: string }

export class Sessions extends Context.Service<Sessions, {
  /** The name the log gives the agent the settings file names. */
  readonly agentOf: (named: string) => string
  /** Starts a new session and waits for its end. */
  readonly start: (call: Call) => Effect.Effect<End>
}>()("stdo-builder/Sessions") {}

/** The place in a command where the path of the brief goes; without one it goes last. */
export const BRIEF = "{brief}"

export const commandSessions: Layer.Layer<Sessions, never, ChildProcessSpawner.ChildProcessSpawner> = Layer.effect(
  Sessions,
  Effect.gen(function*() {
    const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>()
    return Sessions.of({
      agentOf: (named) => named,
      start: (call) =>
        Effect.gen(function*() {
          const words = call.agent.command.some((w) => w.includes(BRIEF))
            ? call.agent.command.map((w) => w.split(BRIEF).join(call.briefPath))
            : [...call.agent.command, call.briefPath]
          const [command = "", ...args] = words
          const began = Date.now()
          const o = yield* supervise({ command, args, cwd: call.checkout, deadline: call.minutes * 60_000, merged: true }).pipe(
            Effect.provideContext(context)
          )
          const seconds = (Date.now() - began) / 1000
          if (o.outcome !== "returned") return { ended: "failed", seconds, why: o.outcome === "ran over" ? "it ran longer than allowed and was ended" : `it ${o.outcome}: ${o.why}` } satisfies End
          if (o.code !== 0) return { ended: "failed", seconds, why: `it exited with ${o.code}` } satisfies End
          // An agent reports its cost on a line of its own, "cost: ...".
          const cost = fieldsOf(o.output).get("cost")
          return cost === undefined ? ({ ended: "returned", seconds } satisfies End) : ({ ended: "returned", seconds, cost } satisfies End)
        })
    })
  })
)
