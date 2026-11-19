/**
 * A step (REQ-FLOW-005): one attempt at one vector, in the ticket's checkout.
 *
 * Where the vector's asset is there, `passes` is asked first, and a working
 * session follows only where a check says no, a verdict or the user's answer
 * says no, the ticket is `changed`, or an asset is `changed` and the vector
 * declares no evaluation. A session is started with its `brief`, which holds
 * references only; on its return `trespass` is asked against the identities of
 * the files at its start (C1, C2). Files it returns stop the run, and the
 * framework writes which they were; no run starts until the user has accepted
 * them as they stand. Git's pointers are among them: main and the other
 * tickets' branches may not move, and the ticket's checkout stays on its
 * branch (D62). Where the vector declares an evaluation
 * whose verdict does not stand, a new session makes it, and the framework
 * writes the identities the verdict was given on. Then `passes` is asked and
 * what the checks found is written; where a decision is declared and no answer
 * stands, the user is asked. The result is committed whether or not the
 * vector closed (C13), and the event log is added to.
 *
 * Where the vector's graph function is not a single session, its inner terms
 * are run in its place, in the order written (C5): a session is a working
 * session on the vector, and a workflow's vectors are stepped on as `next`
 * gives them among them, until none may run (REQ-GRAPH-006). The vector is
 * then judged by its own evaluation and checks, whatever its inner vectors
 * did.
 *
 * `steps` makes the steps on one workflow, the governing graph or an inner
 * one: again on a vector while `progress` says yes within the attempts the
 * graph allows (C9), until none may run or the run ends.
 *
 * No session is started past a limit the settings set on the run, of sessions
 * or of minutes (C9, C16); the run then ends as stopped.
 *
 * @uses C1 C2 C3 C4 C5 C6 C7 C9 C12 C13 C14 C16 H1
 * @is REQ-FLOW-005 REQ-FLOW-006 REQ-ALG-007 REQ-ALG-008 REQ-GRAPH-006 REQ-PARAM-003
 */
import * as Effect from "effect/Effect"
import type { Vector, Workflow } from "../graph/terms.js"
import { inPlace } from "../graph/walk.js"
import { brief, lines } from "../algorithms/brief.js"
import { factsOf, TICKET, type Snapshot } from "../algorithms/facts.js"
import { changed } from "../algorithms/open.js"
import { next } from "../algorithms/next.js"
import { asksUser, identityNow, passes, standing, standingKeys, type Outcome } from "../algorithms/passes.js"
import { again } from "../algorithms/progress.js"
import { trespass } from "../algorithms/trespass.js"
import type { Reason } from "../algorithms/well_formed.js"
import { within } from "../kit/bounded_loop.js"
import { now as clock } from "../kit/clock.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Questions } from "../services/questions.js"
import { Sessions } from "../services/sessions.js"
import type { Flow } from "../services/services.js"
import { write } from "../kit/lossless_encoding.js"
import { covers } from "../kit/place_containment.js"
import { committed, committedPlaces, foundIn } from "./commit.js"
import { note } from "./events.js"
import { gather, type Gathered, type Here } from "./gather.js"
import { questionFor } from "./question.js"
import { writeReturned } from "./returned.js"
import { agentFor, at, CHECKED_OUT, checkoutPlace, foundPath, frameworkPlaces, GIT_CHECKOUTS, givenPath, GivenShape, lineOf, PLACES, pointersOf, POINTERS, seenFrom, watchedPlaces, type Fault, type Workspace } from "./workspace.js"

/** Attempts at one vector where the graph declares none (REQ-PARAM-003). */
const ATTEMPTS = 3

/** How a run ends: in exactly one of four ways (REQ-FLOW-003). */
export type Ending =
  | { readonly ending: "done"; readonly ticket: string; readonly merged: string }
  | { readonly ending: "waiting"; readonly ticket: string; readonly vector: string; readonly question: string }
  | {
    readonly ending: "stopped"
    readonly ticket: string
    readonly vector?: string
    readonly why: string
    readonly files?: readonly string[]
    readonly checks?: readonly string[]
    readonly found?: string
  }
  | {
    readonly ending: "refused"
    readonly why: "not well formed" | "held" | "limit" | "nothing" | "not set up" | "unresolved" | "returned" | "branch"
    readonly reasons?: readonly Reason[]
    /** For "unresolved": the files on main git could not merge; for "returned": the files a session changed that the user has not accepted. */
    readonly files?: readonly string[]
    /** For "branch": the branch of the ticket's name that was there before the ticket was pulled. */
    readonly branch?: string
  }

/**
 * What a run keeps while it goes on and nowhere else: the attempts made at
 * each vector, by the workflow the vector is in; when it began, and how many
 * sessions it has started, for the limits the settings set (REQ-PARAM-003).
 */
export interface RunState {
  readonly attempts: Map<Workflow, Map<string, { readonly used: number; readonly before?: readonly Outcome[] }>>
  readonly began: number
  sessions: number
}

/** The limit the settings set on a run that a new session would pass, in words; or undefined where it may start (C9). */
const limitReached = (ws: Workspace, run: RunState): string | undefined => {
  const limits = ws.settings.limits
  if (limits?.sessions !== undefined && !within(run.sessions, limits.sessions)) return `the run reached the limit the settings set, ${limits.sessions} session${limits.sessions === 1 ? "" : "s"}`
  if (limits?.minutes !== undefined && !within(clock().millis - run.began, limits.minutes * 60_000)) return `the run reached the limit the settings set, ${limits.minutes} minute${limits.minutes === 1 ? "" : "s"}`
  return undefined
}

export type StepEnd =
  | { readonly step: "closed" }
  /** Inner terms run in the vector's place ended the run. */
  | { readonly step: "ended"; readonly ending: Ending }
  /** The checks or the verdict said no. */
  | { readonly step: "open"; readonly failing: readonly Outcome[]; readonly found: string }
  | { readonly step: "failed"; readonly why: string }
  | { readonly step: "asks"; readonly question: string }
  | { readonly step: "stopped"; readonly why: string; readonly files?: readonly string[] }

/** The identities `trespass` compares, in the ticket's checkout and in main's own folder, at a session's start or at its return. */
interface Held {
  readonly checkout: ReadonlyMap<string, string>
  readonly main: ReadonlyMap<string, string>
  /** How many bytes the event log held at the session's start. */
  readonly logBytes?: number
}

/**
 * The identity of every file in the places `trespass` can protect, in both
 * folders, by content alone (C1, D53): the files are found on the disk, those
 * git ignores too, and nothing git keeps or is told enters an identity. Git's
 * control files are among them, those of every ticket's checkout git keeps a
 * folder for now (D61). The event log is only added to, by this run and by
 * any other (REQ-FLOW-007), so at the return it is judged by what it held at
 * the start: those bytes must still be its first. Git's pointers are among
 * them too, as git reads them: where main and every branch but the ticket's
 * own point, and the line the ticket's checkout is on (D62).
 */
const heldNow = (ws: Workspace, here: Here, ticket: string, start?: Held): Flow<Held, Fault> =>
  Effect.gen(function*() {
    const git = yield* Git
    const files = yield* Files
    const watched = watchedPlaces(ws, yield* files.list(at(ws.root, GIT_CHECKOUTS)))
    // Each folder is read from the workspace's own folder down: a link on the way to the checkout, or to a place in it, is found as a link.
    const identitiesIn = (folder: string) => foundIn({ root: ws.root, folder }, watched).pipe(Effect.flatMap((found) => git.fileIdentities(folder, found)), Effect.map((m) => new Map(m)))
    const checkout = yield* identitiesIn(here.folder)
    const main = here.folder === ws.root ? checkout : yield* identitiesIn(ws.root)
    const pointers = yield* pointersOf(ws.root, ws.main, here.folder === ws.root ? undefined : ticket)
    for (const [place, points] of pointers.main) main.set(place, points)
    for (const [place, points] of pointers.checkout) checkout.set(place, points)
    const log = yield* files.readBytes(at(ws.root, PLACES.log))
    const bytes = start === undefined ? log?.length : start.logBytes
    if (log !== undefined && bytes !== undefined && log.length >= bytes) main.set(PLACES.log, yield* git.identityOfText(ws.root, log.subarray(0, bytes)))
    return { checkout, main: here.folder === ws.root ? new Map() : main, ...(bytes === undefined ? {} : { logBytes: bytes }) }
  })

/** The protected files a session changed: in the ticket's checkout, and in main's own folder. */
interface Trespassed {
  readonly checkout: readonly string[]
  readonly main: readonly string[]
}

/**
 * The files a session changed that it may not, named where the user finds
 * them: the paths from the workspace's own folder. Git's pointers are said in
 * plain words: the checkout put on another line, and each branch moved, made
 * or removed (D62).
 */
export const trespassWords = (ticket: string, t: Trespassed): { readonly says: string; readonly files: readonly string[] } => {
  const offLine = t.checkout.includes(CHECKED_OUT)
  const inCheckout = t.checkout.filter((f) => f !== CHECKED_OUT)
  const branches = t.main.filter((f) => covers(POINTERS, f)).map((f) => f.slice(POINTERS.length + 1))
  const inMain = t.main.filter((f) => !covers(POINTERS, f))
  return {
    says: [
      ...(offLine ? [`the ticket's checkout, ${checkoutPlace(ticket)}, is not on its branch ${lineOf(ticket)}`] : []),
      ...(inCheckout.length === 0 ? [] : [`${inCheckout.join(", ")} in the ticket's checkout, ${checkoutPlace(ticket)}`]),
      ...(inMain.length === 0 ? [] : [`${inMain.join(", ")} in the workspace's own folder`]),
      ...(branches.length === 0 ? [] : [`the branch${branches.length === 1 ? "" : "es"} ${branches.join(", ")} ${branches.length === 1 ? "was" : "were"} moved, made or removed`])
    ].join("; and "),
    files: [...t.checkout.map((f) => `${checkoutPlace(ticket)}/${f}`), ...t.main]
  }
}

/** Starts one session of a kind on the vector, where no limit of the run is reached, and waits for its return; then asks `trespass` of both folders. */
const session = (ws: Workspace, here: Here, ticket: string, v: Vector, kind: "work" | "evaluation", s: Snapshot, run: RunState) =>
  Effect.gen(function*() {
    const b = brief(ws.graph, v, kind, s)
    if (b === undefined) return { failed: "the vector declares no evaluation" } as const
    const limit = limitReached(ws, run)
    if (limit !== undefined) return { limit } as const
    run.sessions += 1
    const briefFile = `${PLACES.briefs}/${v.name}.${kind}.md`
    yield* (yield* Files).write(at(here.folder, briefFile), `${lines(b).join("\n")}\n`)
    const agent = agentFor(ws.settings, v.name, kind)
    const sessions = yield* Sessions
    const named = sessions.agentOf(agent.name)
    yield* note(ws.root, { event: "session started", ticket, vector: v.name, kind, agent: named, path: briefFile })
    const files = yield* Files
    const verdict = kind === "evaluation" && v.evaluation !== undefined ? at(here.folder, v.evaluation.verdict) : undefined
    const before = yield* heldNow(ws, here, ticket)
    const stampBefore = verdict === undefined ? undefined : yield* files.stamp(verdict)
    const end = yield* sessions.start({ vector: v.name, kind, checkout: here.folder, brief: b, briefPath: at(here.folder, briefFile), agent, minutes: v.minutes ?? 60 })
    const stampAfter = verdict === undefined ? undefined : yield* files.stamp(verdict)
    const after = yield* heldNow(ws, here, ticket, before)
    if (end.ended === "failed") {
      yield* note(ws.root, { event: "session failed", ticket, vector: v.name, kind, agent: named, seconds: end.seconds, why: end.why })
    } else {
      yield* note(ws.root, { event: "session returned", ticket, vector: v.name, kind, agent: named, seconds: end.seconds, ...(end.cost === undefined ? {} : { cost: end.cost }) })
    }
    const asked = { graph: ws.graph, vector: v, kind, places: frameworkPlaces(ws), ...(here.ticket === undefined ? {} : { ticket: here.ticket }) }
    const trespassed: Trespassed = {
      checkout: trespass({ ...asked, start: before.checkout, end: after.checkout }),
      main: trespass({ ...asked, side: "main", start: before.main, end: after.main })
    }
    if (trespassed.checkout.length > 0 || trespassed.main.length > 0) return { trespassed } as const
    if (end.ended === "failed") return { failed: end.why } as const
    // The session wrote its verdict where the file is there now and is not the one that was there at its start, by content or by its writing (N7).
    const place = v.evaluation?.verdict
    const wrote = place !== undefined && stampAfter !== undefined &&
      (stampBefore === undefined || after.checkout.get(place) !== before.checkout.get(place) || stampAfter.written !== stampBefore.written || stampAfter.node !== stampBefore.node)
    return { returned: true, wroteVerdict: wrote } as const
  })

const commitStep = (ws: Workspace, here: Here, ticket: string, v: Vector, how: string): Flow<void, Fault> =>
  Effect.gen(function*() {
    const commit = yield* committed({ root: ws.root, folder: here.folder, line: here.line }, `step ${v.name}: ${how}`, { always: committedPlaces(ws) })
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
export const step = (ws: Workspace, here: Here, ticket: string, v: Vector, run: RunState): Flow<StepEnd, Fault> =>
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
      // The graph function's terms, in the order written: a session works on this vector; a workflow's vectors are stepped on in its place.
      for (const [i, part] of inPlace(v.function, ws.graph.registry).entries()) {
        if (part.term === "workflow") {
          const inner = yield* steps(ws, here, ticket, part, run)
          if ("ended" in inner) return { step: "ended", ending: inner.ended } satisfies StepEnd
          continue
        }
        const ran = yield* session(ws, here, ticket, v, "work", i === 0 ? s : (yield* gather(ws, here)).snapshot, run)
        if ("limit" in ran) {
          if (i > 0) yield* commitStep(ws, here, ticket, v, "a limit of the run was reached")
          return { step: "stopped", why: ran.limit } satisfies StepEnd
        }
        if ("failed" in ran) {
          yield* commitStep(ws, here, ticket, v, "the session failed")
          return { step: "failed", why: ran.failed } satisfies StepEnd
        }
        if ("trespassed" in ran) {
          const said = trespassWords(ticket, ran.trespassed)
          yield* writeReturned(ws.root, { ticket, files: said.files })
          yield* commitStep(ws, here, ticket, v, "the session changed files it may not")
          return { step: "stopped", why: `the working session of ${v.name} changed protected files: ${said.says}`, files: said.files } satisfies StepEnd
        }
      }
      wrote = true
    }

    if (v.evaluation !== undefined && (wrote || standing(facts.verdict, v, s) === undefined)) {
      const now = wrote ? yield* gather(ws, here) : first
      const ran = yield* session(ws, here, ticket, v, "evaluation", now.snapshot, run)
      if ("limit" in ran) {
        yield* commitStep(ws, here, ticket, v, "a limit of the run was reached")
        return { step: "stopped", why: ran.limit } satisfies StepEnd
      }
      if ("failed" in ran) {
        yield* commitStep(ws, here, ticket, v, "the evaluation failed")
        return { step: "failed", why: ran.failed } satisfies StepEnd
      }
      if ("trespassed" in ran) {
        const said = trespassWords(ticket, ran.trespassed)
        yield* writeReturned(ws.root, { ticket, files: said.files })
        yield* commitStep(ws, here, ticket, v, "the evaluation changed files it may not")
        return { step: "stopped", why: `the evaluating session of ${v.name} changed protected files: ${said.says}`, files: said.files } satisfies StepEnd
      }
      // A verdict stands only for content this session judged: where it wrote none, the one that was there keeps the identities it was given on.
      if (ran.wroteVerdict) {
        const judged = yield* gather(ws, here)
        const on: Record<string, string> = {}
        for (const key of standingKeys(v, judged.snapshot)) {
          const id = identityNow(key, judged.snapshot)
          if (id !== undefined) on[key] = id
        }
        yield* (yield* Files).write(at(here.folder, givenPath(v.name)), write(GivenShape, { verdict: v.evaluation.verdict, on }))
      } else {
        yield* note(ws.root, { event: "verdict not written", ticket, vector: v.name, path: v.evaluation.verdict, why: "the evaluating session wrote no verdict, so none stands for the content as it is now" })
      }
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
      return { step: "stopped", why: `a check of ${v.name} could not be run; what it found is kept at ${seenFrom(here.folder === ws.root ? undefined : ticket, foundPath(v.name))}` } satisfies StepEnd
    }
    if (result.result === "yes") {
      yield* commitStep(ws, here, ticket, v, "closed")
      yield* note(ws.root, { event: "vector closed", ticket, vector: v.name, why: "its checks pass on the checkout as it is" })
      return { step: "closed" } satisfies StepEnd
    }
    if (asksUser(v, last.snapshot)) {
      const ticketText = here.ticket === undefined ? "" : ((yield* (yield* Files).read(at(here.folder, here.ticket))) ?? "")
      const question = questionFor(ws, v, last.snapshot, ticketText, here.folder === ws.root ? undefined : ticket)
      yield* (yield* Questions).ask(at(ws.root, PLACES.question), `${question}\n`)
      yield* commitStep(ws, here, ticket, v, "the user is asked")
      yield* note(ws.root, { event: "user asked", ticket, vector: v.name, path: PLACES.question })
      return { step: "asks", question } satisfies StepEnd
    }
    const failing = result.outcomes.filter((o) => o.source !== "answer" && o.result !== "yes")
    yield* commitStep(ws, here, ticket, v, "left open")
    yield* note(ws.root, { event: "vector left open", ticket, vector: v.name, why: failing.map((o) => o.name).join(", ") })
    return { step: "open", failing, found: seenFrom(here.folder === ws.root ? undefined : ticket, foundPath(v.name)) } satisfies StepEnd
  })

/** How the steps on one workflow ended: the run ended, or no vector of it may run, on the checkout as it then is. */
export type Traversed = { readonly ended: Ending } | { readonly none: Snapshot }

/**
 * The steps on one workflow, the governing graph or one inside a vector's
 * graph function: `next` gives the vector among its vectors, in the ticket's
 * checkout, and a step is made on it (C7); again while `progress` says yes
 * within the attempts the graph allows (C9), until none may run or the run
 * ends. A step on a vector of an inner workflow appears in the event log as
 * any other (REQ-GRAPH-006).
 */
export const steps = (ws: Workspace, here: Here, ticket: string, workflow: Workflow, run: RunState): Flow<Traversed, Fault> =>
  Effect.gen(function*() {
    const tried = run.attempts.get(workflow) ?? new Map<string, { readonly used: number; readonly before?: readonly Outcome[] }>()
    run.attempts.set(workflow, tried)
    while (true) {
      const s = (yield* gather(ws, here)).snapshot
      const v = next(ws.graph, s, workflow)
      if (v === undefined) return { none: s }
      const end = yield* step(ws, here, ticket, v, run)
      if (end.step === "closed") continue
      if (end.step === "ended") return { ended: end.ending }
      if (end.step === "asks") return { ended: { ending: "waiting", ticket, vector: v.name, question: end.question } }
      if (end.step === "stopped") return { ended: { ending: "stopped", ticket, vector: v.name, why: end.why, ...(end.files === undefined ? {} : { files: end.files }) } }
      const so = tried.get(v.name) ?? { used: 0 }
      const used = so.used + 1
      const bound = v.attempts ?? ATTEMPTS
      if (end.step === "failed") {
        tried.set(v.name, { ...so, used })
        if (within(used, bound)) continue
        return { ended: { ending: "stopped", ticket, vector: v.name, why: `the session failed ${used} times, the attempts allowed: ${end.why}` } }
      }
      const more = again(so.before, end.failing, used, bound)
      tried.set(v.name, { used, before: end.failing })
      if (more) continue
      return {
        ended: {
          ending: "stopped",
          ticket,
          vector: v.name,
          why: `${v.name} could not close after ${used} attempt${used === 1 ? "" : "s"}`,
          checks: end.failing.map((o) => o.name),
          found: end.found
        }
      }
    }
  })
