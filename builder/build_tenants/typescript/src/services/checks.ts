/**
 * The checks service: the framework runs a vector's checks, its condition and
 * the condition of its decision against a checkout as it is now (REQ-FLOW-001,
 * and the term "Check": no language model, the same result on the same
 * workspace). A command is started through the supervised child (C12); a
 * result is kept under the content identities it was given on and used again
 * only for exactly that content (C4). A check that cannot be run says so.
 *
 * Finding the names a `traced` check follows is a pattern search in text,
 * which is not in the prescribed set (DECISIONS.md, N4).
 *
 * @uses C1 C2 C3 C4 C5 C12 C14
 * @is REQ-FLOW-001 REQ-FLOW-005 REQ-ALG-004 REQ-METHOD-005
 */
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import type { Identities } from "../kit/content_addressing.js"
import { fieldsOf } from "../kit/lossless_encoding.js"
import { difference } from "../kit/map_difference.js"
import { memo } from "../kit/memo.js"
import { supervise } from "../kit/supervised_child.js"
import type { Tri } from "../kit/three_valued.js"
import { covers, type Check } from "../graph/terms.js"
import { Files } from "./files.js"

/** Where a check is run: a checkout as it is now. */
export interface Site {
  /** The checkout, by its absolute path. */
  readonly checkout: string
  /** The checkout of main, by its absolute path: where main's copy of the ticket is read. */
  readonly main: string
  /** The identities of the assets and the ticket, by content (C1). */
  readonly tree: Identities
  /** The root of the whole checkout from git's index of identities, a key of the memo alone; where there is none, nothing is kept (D53). */
  readonly workspace?: string
  /** The place of the asset the vector produces; for the first vector, the ticket's path. */
  readonly asset?: string
  /** The path of the branch's ticket, where there is one. */
  readonly ticket?: string
  /** The ticket's path on main, where main has it in another lane than the branch. */
  readonly ticketOnMain?: string
  /** The place of each node, by name. */
  readonly places: ReadonlyMap<string, string>
  /** How long a command may run. */
  readonly minutes: number
}

export interface Ran {
  readonly result: Tri
  /** A short statement of what it found. */
  readonly found: string
  /** What the command printed, its last lines, where there was a command. */
  readonly detail?: string
}

export class Checks extends Context.Service<Checks, {
  readonly run: (check: Check, site: Site) => Effect.Effect<Ran>
}>()("stdo-builder/Checks") {}

const tail = (text: string): string => text.split("\n").slice(-40).join("\n")

/**
 * The names `pattern` finds in the texts, each with the part that states it:
 * the section, from one heading to the next, whose heading names it, or else
 * the first section that names it.
 */
function stated(texts: readonly string[], pattern: RegExp): Map<string, string> {
  const byHeading = new Map<string, string>()
  const anywhere = new Map<string, string>()
  for (const text of texts) {
    for (const section of text.split(/\n(?=#)/)) {
      const heading = section.split("\n")[0] ?? ""
      if (heading.startsWith("#")) for (const m of heading.matchAll(pattern)) if (!byHeading.has(m[0])) byHeading.set(m[0], section)
      for (const m of section.matchAll(pattern)) if (!anywhere.has(m[0])) anywhere.set(m[0], section)
    }
  }
  return new Map([...anywhere].map(([name, section]) => [name, byHeading.get(name) ?? section]))
}

export const checksLive: Layer.Layer<Checks, never, Files | ChildProcessSpawner.ChildProcessSpawner> = Layer.effect(
  Checks,
  Effect.gen(function*() {
    const files = yield* Files
    const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>()
    const kept = memo<Ran>()

    const textsUnder = (site: Site, place: string) =>
      Effect.forEach(site.tree.files.filter((f) => covers(place, f)), (f) => files.read(`${site.checkout}/${f}`)).pipe(
        Effect.map((texts) => texts.map((t) => t ?? ""))
      )

    const fresh = (check: Check, site: Site): Effect.Effect<Ran> => {
      const run = check.run
      switch (run.kind) {
        case "exists":
          return Effect.succeed(
            site.asset !== undefined && site.tree.identities.has(site.asset)
              ? { result: "yes", found: `${site.asset} is there` }
              : { result: "no", found: `nothing is at ${site.asset ?? "the asset's place"}` }
          )
        case "command": {
          const [command = "", ...args] = run.argv
          return supervise({ command, args, cwd: site.checkout, deadline: site.minutes * 60_000, merged: true }).pipe(
            Effect.provideContext(context),
            Effect.map((o): Ran => {
              if (o.outcome === "returned") {
                return o.code === 0
                  ? { result: "yes", found: `${run.argv.join(" ")} exited with 0`, detail: tail(o.output) }
                  : { result: "no", found: `${run.argv.join(" ")} exited with ${o.code}`, detail: tail(o.output) }
              }
              return { result: "cannot", found: `${run.argv.join(" ")} ${o.outcome}${o.outcome === "ran over" ? "" : `: ${o.why}`}` }
            })
          )
        }
        case "ticket_field":
          return Effect.gen(function*() {
            const written = site.ticket === undefined ? "" : yield* files.read(`${site.checkout}/${site.ticket}`)
            if (written === undefined) return { result: "cannot", found: `no ticket at ${site.ticket}` } satisfies Ran
            const value = fieldsOf(written).get(run.field)
            const holds = run.is !== undefined ? value === run.is : run.is_not !== undefined ? value !== run.is_not : value !== undefined
            return { result: holds ? "yes" : "no", found: `the ticket's ${run.field} is ${value ?? "not given"}` } satisfies Ran
          })
        case "ticket_kept":
          return Effect.gen(function*() {
            if (site.ticket === undefined) return { result: "cannot", found: "there is no ticket of the branch" } satisfies Ran
            const onMain = yield* files.read(`${site.main}/${site.ticketOnMain ?? site.ticket}`)
            const here = yield* files.read(`${site.checkout}/${site.ticket}`)
            if (onMain === undefined || here === undefined) return { result: "cannot", found: `main holds no ticket at ${site.ticketOnMain ?? site.ticket}, or the branch none at ${site.ticket}` } satisfies Ran
            // The user's lines are the keys of one map, the branch's of another: those only on main are lost (C2).
            const linesOf = (text: string, all: boolean) => new Map(text.split("\n").filter((l) => all || l.trim() !== "").map((l) => [l, l]))
            const lost = difference(linesOf(onMain, false), linesOf(here, true)).removed
            return lost.length === 0
              ? ({ result: "yes", found: "every line the user wrote is in the ticket" } satisfies Ran)
              : ({ result: "no", found: `${lost.length} line(s) the user wrote are no longer in the ticket` } satisfies Ran)
          })
        case "traced":
          return Effect.gen(function*() {
            let pattern: RegExp
            try {
              pattern = new RegExp(run.pattern, "g")
            } catch {
              return { result: "cannot", found: `'${run.pattern}' is not a pattern` } satisfies Ran
            }
            const from = site.places.get(run.from)
            const into = site.places.get(run.into)
            if (from === undefined || into === undefined) return { result: "cannot", found: "the graph names no such asset" } satisfies Ran
            const statedIn = stated(yield* textsUnder(site, from), pattern)
            const named = new Set((yield* textsUnder(site, into)).flatMap((t) => [...t.matchAll(pattern)].map((m) => m[0])))
            const missing = [...statedIn].filter(([name, part]) => !part.includes(run.deferred) && !named.has(name)).map(([name]) => name)
            const extra = [...named].filter((name) => !statedIn.has(name))
            if (missing.length === 0 && extra.length === 0) {
              return { result: "yes", found: `${into} names each of the ${statedIn.size} names ${from} states, and no other` } satisfies Ran
            }
            const says = [
              ...(missing.length === 0 ? [] : [`${into} does not name ${missing.join(", ")}`]),
              ...(extra.length === 0 ? [] : [`${into} names ${extra.join(", ")}, which ${from} does not state`])
            ]
            return { result: "no", found: says.join("; ") } satisfies Ran
          })
      }
    }

    const keyOf = (check: Check, site: Site): readonly string[] => {
      const run = check.run
      const parts = run.kind === "command" ? run.argv
        : run.kind === "ticket_field" ? [run.field, run.is ?? "", run.is_not ?? ""]
        : run.kind === "traced" ? [run.pattern, run.from, run.into, run.deferred]
        : []
      return [site.workspace ?? "", site.tree.root, site.asset ?? "", site.ticket ?? "", check.name, run.kind, ...parts]
    }

    return Checks.of({
      run: (check, site) => {
        // What main holds of the ticket lies outside the checkout's identities, so that check is never kept.
        if (check.run.kind === "ticket_kept") return fresh(check, site)
        // Without the whole checkout's root, a file outside the assets that a command reads could have changed unseen.
        if (site.workspace === undefined) return fresh(check, site)
        const key = keyOf(check, site)
        const got = kept.lookup(key)
        if (got !== undefined) return Effect.succeed(got)
        return fresh(check, site).pipe(Effect.tap((ran) => Effect.sync(() => kept.keep(key, ran))))
      }
    })
  })
)
