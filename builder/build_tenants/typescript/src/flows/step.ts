/**
 * A step (REQ-FLOW-005): one attempt at one vector, in the ticket's checkout.
 *
 * Where the vector's asset is there, `passes` is asked first, and a working
 * session follows only where a check says no, a verdict or the user's answer
 * says no, the ticket is `changed`, or an asset is `changed` and the vector
 * declares no evaluation. A session is started with its `brief`, which holds
 * references only; on its return `trespass` is asked against the identities of
 * the files at its start (C1, C2). Where the vector declares an evaluation
 * whose verdict does not stand, a new session makes it, and the framework
 * writes the identities the verdict was given on. Then `passes` is asked and
 * what the checks found is written; where a decision is declared and no answer
 * stands, the user is asked. The result is committed whether or not the
 * vector closed (C13), and the event log is added to.
 *
 * Whether to try again is the run's: it asks `progress` within the attempts
 * the graph allows (C9).
 *
 * @uses C1 C2 C3 C4 C5 C6 C7 C12 C13 C14
 * @is REQ-FLOW-005 REQ-FLOW-006 REQ-ALG-007 REQ-ALG-008
 */
import * as Effect from "effect/Effect"
import { definitions } from "../graph/registry.js"
import type { Term, Vector } from "../graph/terms.js"
import { brief, lines } from "../algorithms/brief.js"
import { factsOf, TICKET, type Snapshot } from "../algorithms/facts.js"
import { changed } from "../algorithms/open.js"
import { asksUser, identityNow, passes, standing, standingKeys, type Outcome } from "../algorithms/passes.js"
import { trespass } from "../algorithms/trespass.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Questions } from "../services/questions.js"
import { Sessions } from "../services/sessions.js"
import type { Flow } from "../services/services.js"
import { write } from "../kit/lossless_encoding.js"
import { note } from "./events.js"
import { gather, treeOf, type Gathered, type Here } from "./gather.js"
import { questionFor } from "./question.js"
import { agentFor, at, foundPath, frameworkPlaces, givenPath, GivenShape, PLACES, type Fault, type Workspace } from "./workspace.js"

export type StepEnd =
  | { readonly step: "closed" }
  /** The checks or the verdict said no. */
  | { readonly step: "open"; readonly failing: readonly Outcome[]; readonly found: string }
  | { readonly step: "failed"; readonly why: string }
  | { readonly step: "asks"; readonly question: string }
  | { readonly step: "stopped"; readonly why: string; readonly files?: readonly string[] }

/** The term that carries the vector out, references followed. */
function carried(ws: Workspace, term: Term): Term {
  const defs = definitions(ws.graph.registry)
  let t = term
  for (let i = 0; t.term === "reference" && i < 100; i++) t = defs.get(t.name) ?? t
  return t
}

/** The files of a checkout and their identities, folders left out. */
const filesOf = (g: { readonly tree: Gathered["tree"] }): ReadonlyMap<string, string> =>
  new Map(g.tree.files.map((f) => [f, g.tree.identities.get(f) ?? ""]))

/** Starts one session of a kind on the vector and waits for its return; then asks `trespass`. */
const session = (ws: Workspace, here: Here, ticket: string, v: Vector, kind: "work" | "evaluation", s: Snapshot, before: Gathered) =>
  Effect.gen(function*() {
    const b = brief(ws.graph, v, kind, s)
    if (b === undefined) return { failed: "the vector declares no evaluation" } as const
    const briefFile = `${PLACES.briefs}/${v.name}.${kind}.md`
    yield* (yield* Files).write(at(here.folder, briefFile), `${lines(b).join("\n")}\n`)
    const agent = agentFor(ws.settings, v.name, kind)
    const sessions = yield* Sessions
    const named = sessions.agentOf(agent.name)
    yield* note(ws.root, { event: "session started", ticket, vector: v.name, kind, agent: named, path: briefFile })
    const end = yield* sessions.start({ vector: v.name, kind, checkout: here.folder, brief: b, briefPath: at(here.folder, briefFile), agent, minutes: v.minutes ?? 60 })
    if (end.ended === "failed") {
      yield* note(ws.root, { event: "session failed", ticket, vector: v.name, kind, agent: named, seconds: end.seconds, why: end.why })
      return { failed: end.why } as const
    }
    yield* note(ws.root, { event: "session returned", ticket, vector: v.name, kind, agent: named, seconds: end.seconds, ...(end.cost === undefined ? {} : { cost: end.cost }) })
    const after = yield* treeOf(here.folder)
    const files = trespass({
      graph: ws.graph,
      vector: v,
      kind,
      places: frameworkPlaces(ws),
      ...(here.ticket === undefined ? {} : { ticket: here.ticket }),
      start: filesOf(before),
      end: filesOf({ tree: after })
    })
    return files.length === 0 ? ({ returned: true } as const) : ({ trespassed: files } as const)
  })

const commitStep = (ws: Workspace, here: Here, ticket: string, v: Vector, how: string): Flow<void, Fault> =>
  Effect.gen(function*() {
    const commit = yield* (yield* Git).commit(here.folder, `step ${v.name}: ${how}`)
    if (commit !== undefined) yield* note(ws.root, { event: "commit made", ticket, vector: v.name, commit, why: `the result of the step: ${how}` })
  })

/** What the checks found, written for the user and the next session to read. */
function foundText(v: Vector, g: Gathered, outcomes: readonly Outcome[]): string {
  const ran = new Map(g.ran.get(v.name) ?? [])
  const parts = outcomes.map((o) => {
    const detail = o.source === "check" ? ran.get(o.name)?.detail : undefined
    return `## ${o.name}: ${o.result}\n\n${o.found ?? ""}\n${detail === undefined || detail.trim() === "" ? "" : `\n\`\`\`\n${detail}\n\`\`\`\n`}`
  })
  return `# What the checks of ${v.name} found\n\n${parts.join("\n")}`
}

/** One attempt at one vector. */
export const step = (ws: Workspace, here: Here, ticket: string, v: Vector): Flow<StepEnd, Fault> =>
  Effect.gen(function*() {
    const first = yield* gather(ws, here)
    const s = first.snapshot
    const p = passes(v, s)
    const facts = factsOf(s, v.name)
    const there = v.first === true || (v.produces !== undefined && s.identities.has(v.produces))

    const checkSays = (r: "no" | "cannot") => p.outcomes.some((o) => o.source === "check" && o.result === r)
    // A check, or the condition of a decision, that cannot be run stops the run (REQ-FLOW-005).
    if (there && p.outcomes.some((o) => o.result === "cannot")) {
      return { step: "stopped", why: `a check of ${v.name} could not be run: ${p.outcomes.filter((o) => o.result === "cannot").map((o) => `${o.name} (${o.found ?? ""})`).join("; ")}` } satisfies StepEnd
    }
    const differs = changed(v, s)
    const work = !there || checkSays("no") ||
      standing(facts.verdict, v, s)?.says === "no" ||
      standing(facts.answer, v, s)?.says === "no" ||
      differs.includes(TICKET) ||
      (v.evaluation === undefined && differs.some((k) => k !== TICKET))

    let wrote = false
    if (work) {
      const term = carried(ws, v.function)
      if (term.term !== "session") {
        return { step: "stopped", why: `the graph function of ${v.name} is a ${term.term}; running inner terms in its place is not built yet (REQ-FLOW-005 step 2, REQ-GRAPH-006)` } satisfies StepEnd
      }
      const ran = yield* session(ws, here, ticket, v, "work", s, first)
      if ("failed" in ran) {
        yield* commitStep(ws, here, ticket, v, "the session failed")
        return { step: "failed", why: ran.failed } satisfies StepEnd
      }
      if ("trespassed" in ran) {
        yield* commitStep(ws, here, ticket, v, "the session changed files it may not")
        return { step: "stopped", why: `the working session of ${v.name} changed protected files: ${ran.trespassed.join(", ")}`, files: ran.trespassed } satisfies StepEnd
      }
      wrote = true
    }

    if (v.evaluation !== undefined && (wrote || standing(facts.verdict, v, s) === undefined)) {
      const now = wrote ? yield* gather(ws, here) : first
      const ran = yield* session(ws, here, ticket, v, "evaluation", now.snapshot, now)
      if ("failed" in ran) {
        yield* commitStep(ws, here, ticket, v, "the evaluation failed")
        return { step: "failed", why: ran.failed } satisfies StepEnd
      }
      if ("trespassed" in ran) {
        yield* commitStep(ws, here, ticket, v, "the evaluation changed files it may not")
        return { step: "stopped", why: `the evaluating session of ${v.name} changed protected files: ${ran.trespassed.join(", ")}`, files: ran.trespassed } satisfies StepEnd
      }
      const judged = yield* gather(ws, here)
      const on: Record<string, string> = {}
      for (const key of standingKeys(v, judged.snapshot)) {
        const id = identityNow(key, judged.snapshot)
        if (id !== undefined) on[key] = id
      }
      yield* (yield* Files).write(at(here.folder, givenPath(v.name)), write(GivenShape, { verdict: v.evaluation.verdict, on }))
    }

    const last = yield* gather(ws, here)
    const result = passes(v, last.snapshot)
    yield* (yield* Files).write(at(here.folder, foundPath(v.name)), foundText(v, last, result.outcomes))
    for (const o of result.outcomes) {
      if (o.source === "check") yield* note(ws.root, { event: o.result === "yes" ? "check passed" : "check did not pass", ticket, vector: v.name, check: o.name, result: o.result })
    }
    if (result.outcomes.some((o) => o.result === "cannot")) {
      yield* commitStep(ws, here, ticket, v, "a check could not be run")
      yield* note(ws.root, { event: "vector left open", ticket, vector: v.name, why: "a check could not be run" })
      return { step: "stopped", why: `a check of ${v.name} could not be run; what it found is kept at ${foundPath(v.name)}` } satisfies StepEnd
    }
    if (result.result === "yes") {
      yield* commitStep(ws, here, ticket, v, "closed")
      yield* note(ws.root, { event: "vector closed", ticket, vector: v.name, why: "its checks pass on the checkout as it is" })
      return { step: "closed" } satisfies StepEnd
    }
    if (asksUser(v, last.snapshot)) {
      const ticketText = here.ticket === undefined ? "" : ((yield* (yield* Files).read(at(here.folder, here.ticket))) ?? "")
      const question = questionFor(ws, v, last.snapshot, ticketText)
      yield* (yield* Questions).ask(at(ws.root, PLACES.question), `${question}\n`)
      yield* commitStep(ws, here, ticket, v, "the user is asked")
      yield* note(ws.root, { event: "user asked", ticket, vector: v.name, path: PLACES.question })
      return { step: "asks", question } satisfies StepEnd
    }
    const failing = result.outcomes.filter((o) => o.source !== "answer" && o.result !== "yes")
    yield* commitStep(ws, here, ticket, v, "left open")
    yield* note(ws.root, { event: "vector left open", ticket, vector: v.name, why: failing.map((o) => o.name).join(", ") })
    return { step: "open", failing, found: foundPath(v.name) } satisfies StepEnd
  })
