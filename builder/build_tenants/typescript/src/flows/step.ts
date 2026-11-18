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
 * Whether to try again is the run's: it asks `progress` within the attempts
 * the graph allows (C9).
 *
 * @uses C1 C2 C3 C4 C5 C6 C7 C12 C13 C14 H1
 * @is REQ-FLOW-005 REQ-FLOW-006 REQ-ALG-007 REQ-ALG-008
 */
import * as Effect from "effect/Effect"
import type { Vector } from "../graph/terms.js"
import { carriedOut } from "../graph/walk.js"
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
import { covers } from "../kit/place_containment.js"
import { committed, committedPlaces, foundIn } from "./commit.js"
import { note } from "./events.js"
import { gather, type Gathered, type Here } from "./gather.js"
import { questionFor } from "./question.js"
import { writeReturned } from "./returned.js"
import { agentFor, at, CHECKED_OUT, checkoutPlace, foundPath, frameworkPlaces, GIT_CHECKOUTS, givenPath, GivenShape, lineOf, PLACES, pointersOf, POINTERS, seenFrom, watchedPlaces, type Fault, type Workspace } from "./workspace.js"

export type StepEnd =
  | { readonly step: "closed" }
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

/** Starts one session of a kind on the vector and waits for its return; then asks `trespass` of both folders. */
const session = (ws: Workspace, here: Here, ticket: string, v: Vector, kind: "work" | "evaluation", s: Snapshot) =>
  Effect.gen(function*() {
    const b = brief(ws.graph, v, kind, s)
    if (b === undefined) return { failed: "the vector declares no evaluation" } as const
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
      const term = carriedOut(v.function, ws.graph.registry)
      if (term.term !== "session") {
        return { step: "stopped", why: `the graph function of ${v.name} is a ${term.term}; running inner terms in its place is not built yet (REQ-FLOW-005 step 2, REQ-GRAPH-006)` } satisfies StepEnd
      }
      const ran = yield* session(ws, here, ticket, v, "work", s)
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
      wrote = true
    }

    if (v.evaluation !== undefined && (wrote || standing(facts.verdict, v, s) === undefined)) {
      const now = wrote ? yield* gather(ws, here) : first
      const ran = yield* session(ws, here, ticket, v, "evaluation", now.snapshot)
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
