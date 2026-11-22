/**
 * A step (REQ-FLOW-005): one attempt at one vector, in the ticket's checkout.
 *
 * Each reading the step decides on is `snapshot(v)`, and the one a verdict's
 * identities are taken from runs no check (CALCULUS L3, section 5).
 *
 * Where the vector's asset is there, `passes` is asked first, and a working
 * session follows only where a check says no, a verdict or the user's answer
 * says no, the ticket without its term is `changed`, or an asset is `changed` and the vector
 * declares no evaluation. A session is started with its `brief`, the
 * activation packet of its frame, which holds references only (D88); on its
 * return `trespass` is asked against the identities of the files at its start
 * (C1, C2). What the agent printed is read for the cost and the calls it
 * reported, which go into the log and into no decision (D91). Files it
 * returns stop the run; the framework puts nothing back. What a session printed is kept in the ticket's
 * checkout when it returns or fails, and the run keeps where it is for each
 * session that failed (D81). Where the vector declares an evaluation, its
 * asset is there (D97) and each of its checks says yes (D173), and its verdict
 * does not stand, or says that it cannot judge, a new session makes it, and
 * the framework writes the identities the verdict was given on, at each node
 * the vector writes that an evaluation accepts, for that node, what it
 * declares and the nodes it depends on (D164, D168).
 * A verdict that says it cannot judge stops the run, which names where the
 * findings are (D90). Then `passes` is asked and
 * what the checks found is written; where a decision is declared and no answer
 * stands, the user is asked. The result is committed whether or not the
 * vector closed (C13), and the event log is added to.
 *
 * The record of the reading is kept bound to a stretch when the packet of a
 * session bound to it is written, so the next reading holds what that session
 * left as its own, whether it returned, failed or was killed (D165).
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
 * graph allows (C9), until none may run or the run ends, and within the bound
 * `rounds` of the workflow.
 *
 * No session is started past a limit the settings set on the run, of sessions
 * or of minutes (C9, C16); the run then ends as stopped.
 *
 * The state of a run passes into a step and into the `steps` of an inner
 * workflow, and comes back out with their ending (design, CALCULUS.md section
 * 5). Each repeat decides on the outcome of its body: a fault met inside it
 * ends the run as stopped, naming the vector of the state it carries, or
 * refused where that state names none. Every entry names the run.
 *
 * @uses C1 C2 C3 C4 C5 C6 C9 C12 C13 C14 C16 C17 H1
 * @is REQ-FLOW-001 REQ-FLOW-005 REQ-FLOW-006 REQ-FLOW-007 REQ-ALG-007 REQ-ALG-008 REQ-GRAPH-006 REQ-PARAM-003 REQ-METHOD-006
 */
import { ATTEMPTS, MINUTES, type Vector, type Workflow } from "../graph/terms.js"
import { inPlace } from "../graph/walk.js"
import { brief, lines, type Basis, type Release } from "../algorithms/brief.js"
import { ASKED, type Snapshot } from "../algorithms/facts.js"
import { changed } from "../algorithms/open.js"
import { next } from "../algorithms/next.js"
import { asksUser, identityNow, overturned, passes, recordsOf, standingKeys, standsFor, type Outcome } from "../algorithms/passes.js"
import { again } from "../algorithms/progress.js"
import { trespass } from "../algorithms/trespass.js"
import { placedOf, type Reason } from "../algorithms/well_formed.js"
import { within } from "../kit/bounded_loop.js"
import { decide, each, end, outcome, repeat, sequence, using, type Round } from "../kit/calculus.js"
import { now as clock } from "../kit/clock.js"
import { Files } from "../services/files.js"
import { Questions } from "../services/questions.js"
import { Sessions } from "../services/sessions.js"
import type { Flow, Services } from "../services/services.js"
import { write } from "../kit/lossless_encoding.js"
import { committed } from "./commit.js"
import { logOf, note } from "./events.js"
import { gather, givenOn, identitiesIn, type Gathered, type Here } from "./gather.js"
import { questionFor } from "./question.js"
import { agentFor, at, checkoutPlace, foundPath, frameworkPlaces, givenPath, GivenShape, keep, PLACES, printedPath, reported, seenFrom, watchedPlaces, type Fault, type Workspace } from "./workspace.js"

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
    /** Where what the last working session of the vector printed is kept, for a vector that could not close (D97). */
    readonly printed?: string
  }
  | {
    readonly ending: "refused"
    readonly why: "not well formed" | "held" | "limit" | "nothing" | "not set up" | "unresolved" | "fault"
    readonly reasons?: readonly Reason[]
    /** For "unresolved": the files on main git could not merge. */
    readonly files?: readonly string[]
    /** For "fault": what failed and what the user does next, in plain words (D75). */
    readonly fault?: string
  }

/** The attempts made at one vector, and what its last attempt left failing. */
export interface Tried {
  readonly used: number
  readonly before?: readonly Outcome[]
}

/**
 * What a run carries from one step to the next and nowhere else (L4): the
 * attempts made at each vector, by the workflow the vector is in; when it
 * began, and how many sessions it has started, for the limits the settings
 * set (REQ-PARAM-003); and, for the ending's words, the vector of the step
 * under way or of the last step made (D75) and where what each session that
 * failed in this run printed is kept, from the workspace's folder, once each
 * (D81).
 */
export interface RunState {
  readonly attempts: ReadonlyMap<Workflow, ReadonlyMap<string, Tried>>
  readonly began: number
  readonly sessions: number
  readonly vector?: string
  readonly failed: readonly string[]
}

/** What the steps are on, read in the terms that enclose them: the workspace, the checkout, the ticket, the run's id and the method release, with where it is installed where the run found it (D89). */
export interface On {
  readonly ws: Workspace
  readonly here: Here
  readonly ticket: string
  readonly run: string
  readonly release?: Release
}

/** What a fault says in plain words: what failed, then what the user does next. */
const faultWhy = (root: string, f: Fault): string => {
  const first = f._tag === "GitRefused" ? (f.why.split("\n")[0] ?? "") : ""
  const what = f._tag === "GitRefused"
    ? `git refused: ${first.endsWith(".") ? first.slice(0, -1) : first}`
    : `the workspace cannot be read or written at ${f._tag === "FileRefused" ? f.path : logOf(root)}`
  return `${what}. Put right what it names, then start a run again`
}

/** The ending a fault gives: stopped, naming the vector, where the state names one; refused where it names none (D75). */
export const faultEnding = (root: string, f: Fault, ticket: string | undefined, vector: string | undefined): Ending => {
  const why = faultWhy(root, f)
  return ticket !== undefined && vector !== undefined ? { ending: "stopped", ticket, vector, why } : { ending: "refused", why: "fault", fault: why }
}

/** The limit the settings set on a run that a new session would pass, in words; or undefined where it may start (C9). */
const limitReached = (ws: Workspace, run: RunState): string | undefined => {
  const limits = ws.settings.limits
  if (limits?.sessions !== undefined && !within(run.sessions, limits.sessions)) return `the run reached the limit the settings set, ${limits.sessions} session${limits.sessions === 1 ? "" : "s"}`
  return minutesReached(ws, run)
}

/** The limit of minutes the settings set on a run, in words, where the run has reached it (C9, C16). */
export const minutesReached = (ws: Workspace, run: RunState): string | undefined => {
  const minutes = ws.settings.limits?.minutes
  if (minutes !== undefined && !within(clock().millis - run.began, minutes * 60_000)) return `the run reached the limit the settings set, ${minutes} minute${minutes === 1 ? "" : "s"}`
  return undefined
}

export type StepEnd =
  | { readonly step: "closed" }
  /** Inner terms run in the vector's place ended the run. */
  | { readonly step: "ended"; readonly ending: Ending }
  /** The checks or the verdict said no; where a working session worked in the step, where what it printed is kept (D97). */
  | { readonly step: "open"; readonly failing: readonly Outcome[]; readonly found: string; readonly printed?: string }
  | { readonly step: "failed"; readonly why: string }
  | { readonly step: "asks"; readonly question: string }
  | { readonly step: "stopped"; readonly why: string; readonly files?: readonly string[] }
  /** A fault met after a session of the step, which keeps the places of what the step's sessions printed. */
  | { readonly step: "fault"; readonly fault: Fault }

/** How a step ended, and the run's state after it. */
export interface Stepped {
  readonly end: StepEnd
  readonly state: RunState
}

const stepped = (e: StepEnd, state: RunState): Stepped => ({ end: e, state })

/** `rest`, where a fault it meets is the step's ending, with the state as the session before it left it (D81). */
const keeping = (state: RunState, rest: Flow<Stepped, Fault>): Flow<Stepped, Fault> =>
  decide(outcome(rest), (o) => end("fault" in o ? { end: { step: "fault", fault: o.fault }, state } : o.value))

/** The identities `trespass` compares, in the ticket's checkout and in main's own folder, at a session's start or at its return. */
interface Held {
  readonly checkout: ReadonlyMap<string, string>
  readonly main: ReadonlyMap<string, string>
}

/**
 * The identity of every file in the places `trespass` can protect, in both
 * folders, from git's index of identities, which follows the files that
 * changed (C1). Files git ignores are no part of them.
 */
const heldNow = (ws: Workspace, here: Here): Flow<Held, Fault> => {
  const watched = watchedPlaces(ws)
  const filesIn = (folder: string): Flow<ReadonlyMap<string, string>, Fault> =>
    decide(identitiesIn(folder, watched), (t) => end(new Map(t.files.map((f) => [f, t.identities.get(f) ?? ""]))))
  return decide(filesIn(here.folder), (checkout) =>
    decide(here.folder === ws.root ? end(new Map<string, string>()) : filesIn(ws.root), (main) => end({ checkout, main })))
}

/** The protected files a session changed: in the ticket's checkout, and in main's own folder. */
interface Trespassed {
  readonly checkout: readonly string[]
  readonly main: readonly string[]
}

/** The files a session changed that it may not, named where the user finds them: the paths from the workspace's own folder. */
export const trespassWords = (ticket: string, t: Trespassed): { readonly says: string; readonly files: readonly string[] } => ({
  says: [
    ...(t.checkout.length === 0 ? [] : [`${t.checkout.join(", ")} in the ticket's checkout, ${checkoutPlace(ticket)}`]),
    ...(t.main.length === 0 ? [] : [`${t.main.join(", ")} in the workspace's own folder`])
  ].join("; and "),
  files: [...t.checkout.map((f) => `${checkoutPlace(ticket)}/${f}`), ...t.main]
})

/** What one session gave the step. */
type Ran =
  | { readonly limit: string }
  | { readonly failed: string }
  | { readonly trespassed: Trespassed }
  | { readonly returned: true; readonly wroteVerdict: boolean }
  | { readonly faulted: Fault }

/** Starts one session of a kind on the vector, where no limit of the run is reached, and waits for its return; then asks `trespass` of both folders. */
const session = (on: On, v: Vector, kind: "work" | "evaluation", s: Snapshot, state: RunState): Flow<{ readonly ran: Ran; readonly state: RunState }, Fault> => {
  const { ws, here, ticket, run } = on
  const limits = ws.settings.limits
  const basis: Basis = { places: frameworkPlaces(ws), ...(on.release === undefined ? {} : { release: on.release }), ...(limits === undefined ? {} : { limits }) }
  const b = brief(ws.graph, v, kind, s, basis)
  if (b === undefined) return end({ ran: { failed: "the vector declares no evaluation" }, state })
  const limit = limitReached(ws, state)
  if (limit !== undefined) return end({ ran: { limit }, state })
  const counted: RunState = { ...state, sessions: state.sessions + 1 }
  const briefFile = `${PLACES.briefs}/${v.name}.${kind}.md`
  const agent = agentFor(ws.settings, v.name, kind)
  const verdict = kind === "evaluation" && v.evaluation !== undefined ? at(here.folder, v.evaluation.verdict) : undefined
  const printed = printedPath(v.name, kind)
  const kept = seenFrom(here.folder === ws.root ? undefined : ticket, printed)
  // A working session on a stretch holds the binding until a reading judges what it left (D165).
  const stretch = kind === "work" && v.first === true && s.ticket !== "simplest" ? s.ticket.inducting : undefined
  const binding: Flow<void, Fault> = stretch === undefined || s.ticket === "simplest" || here.ticket === undefined
    ? end(undefined)
    : keep(here.folder, { ...s, ticket: { ...s.ticket, inducting: { enters: stretch.enters, ends: stretch.ends, bound: true } } })
  return using(Files, (files) =>
    using(Sessions, (sessions) => {
      const named = sessions.agentOf(agent.name)
      const stamp = verdict === undefined ? end(undefined) : files.stamp(verdict)
      return sequence(
        files.write(at(here.folder, briefFile), `${lines(b).join("\n")}\n`),
        binding,
        note(ws.root, { event: "session started", run, ticket, vector: v.name, kind, agent: named, path: briefFile }),
        decide(heldNow(ws, here), (before) =>
          decide(stamp, (stampBefore) =>
            decide(sessions.start({ vector: v.name, kind, checkout: here.folder, brief: b, briefPath: at(here.folder, briefFile), agent, minutes: v.minutes ?? MINUTES }), (ended) => {
              // What the agent reported of its cost and its calls, read from what it printed by the fields the settings name (D91); it enters no decision (L5, L9).
              const spent = reported(agent.reports, ended.printed)
              // What it printed is kept, whether it returned or failed; each session replaces the last of its vector and kind (D81).
              const placed: RunState = ended.ended === "failed" && !counted.failed.includes(kept) ? { ...counted, failed: [...counted.failed, kept] } : counted
              const rest: Flow<Ran, Fault> = decide(stamp, (stampAfter) =>
                decide(heldNow(ws, here), (after) => {
                  const said = ended.ended === "failed"
                    ? note(ws.root, { event: "session failed", run, ticket, vector: v.name, kind, agent: named, seconds: ended.seconds, why: ended.why, ...spent })
                    : note(ws.root, { event: "session returned", run, ticket, vector: v.name, kind, agent: named, seconds: ended.seconds, ...spent })
                  const asked = { graph: ws.graph, vector: v, kind, places: frameworkPlaces(ws), ...(here.ticket === undefined ? {} : { ticket: here.ticket }) }
                  const trespassed: Trespassed = {
                    checkout: trespass({ ...asked, start: before.checkout, end: after.checkout }),
                    main: trespass({ ...asked, side: "main", start: before.main, end: after.main })
                  }
                  // The session wrote its verdict where the file is there now and is not the one that was there at its start, by content or by its writing (N7).
                  const place = v.evaluation?.verdict
                  const wrote = place !== undefined && stampAfter !== undefined &&
                    (stampBefore === undefined || after.checkout.get(place) !== before.checkout.get(place) || stampAfter.written !== stampBefore.written || stampAfter.node !== stampBefore.node)
                  const ran: Ran = trespassed.checkout.length > 0 || trespassed.main.length > 0
                    ? { trespassed }
                    : ended.ended === "failed"
                    ? { failed: ended.why }
                    : { returned: true, wroteVerdict: wrote }
                  return sequence(said, end(ran))
                }))
              return sequence(
                files.write(at(here.folder, printed), ended.printed),
                decide(outcome(rest), (o) => end({ ran: "fault" in o ? { faulted: o.fault } : o.value, state: placed }))
              )
            })))
      )
    }))
}

const commitStep = (on: On, v: Vector, how: string): Flow<void, Fault> =>
  decide(committed({ folder: on.here.folder, line: on.here.line }, `step ${v.name}: ${how}`), (commit) =>
    commit === undefined ? end(undefined) : note(on.ws.root, { event: "commit made", run: on.run, ticket: on.ticket, vector: v.name, commit, why: `the result of the step: ${how}` }))

/** The step's end after a session that did not return as it should: what it did is committed, and the step ends. */
const leftBy = (on: On, v: Vector, ran: Ran, state: RunState, session: "working session" | "evaluating session"): Flow<Stepped, Fault> | undefined => {
  const how = session === "working session" ? "the session" : "the evaluation"
  if ("faulted" in ran) return end({ end: { step: "fault", fault: ran.faulted }, state })
  if ("limit" in ran) return keeping(state, sequence(commitStep(on, v, "a limit of the run was reached"), end(stepped({ step: "stopped", why: ran.limit }, state))))
  if ("failed" in ran) return keeping(state, sequence(commitStep(on, v, `${how} failed`), end(stepped({ step: "failed", why: ran.failed }, state))))
  if ("trespassed" in ran) {
    const said = trespassWords(on.ticket, ran.trespassed)
    return keeping(state, sequence(
      commitStep(on, v, `${how} changed files it may not`),
      end(stepped({ step: "stopped", why: `the ${session} of ${v.name} changed protected files: ${said.says}`, files: said.files }, state))
    ))
  }
  return undefined
}

/** What the checks found, written for the user and the next session to read. */
function foundText(v: Vector, g: Gathered, outcomes: readonly Outcome[]): string {
  const ran = new Map(g.ran.get(v.name) ?? [])
  const parts = outcomes.map((o) => {
    const detail = o.source === "check" ? ran.get(o.name)?.detail : undefined
    return `## ${o.name}: ${o.result}\n\n${o.found ?? ""}\n${detail === undefined || detail.trim() === "" ? "" : `\n\`\`\`\n${detail}\n\`\`\`\n`}`
  })
  return `# What the checks of ${v.name} found\n\n${parts.join("\n")}`
}

/** Where the working sessions are: the next part of the vector's graph function, and the run's state. */
interface Parts {
  readonly i: number
  readonly state: RunState
}

/** The working part of a step: each part of the vector's graph function, in the order written (C5, C6). A session works on this vector; a workflow's vectors are stepped on in its place. */
const working = (on: On, v: Vector, s: Snapshot, state: RunState): Flow<Stepped | { readonly worked: RunState }, Fault> => {
  const parts = inPlace(v.function, on.ws.graph.registry)
  return repeat<Parts, Stepped | { readonly worked: RunState }, Fault, Services>(
    { i: 0, state },
    ({ i, state: st }): Flow<Round<Parts, Stepped | { readonly worked: RunState }>, Fault> => {
      const part = parts[i]
      if (part === undefined) return end({ leave: { worked: st } })
      if (part.term === "workflow") {
        return decide(steps(on, part, st), (inner) =>
          end("ended" in inner.traversed ? { leave: { end: { step: "ended", ending: inner.traversed.ended }, state: inner.state } } : { again: { i: i + 1, state: { ...inner.state, vector: v.name } } }))
      }
      // Between parts, the checkout is read again; a change to the ticket stays that session's while the reading is bound (D165).
      return decide(i === 0 ? end(s) : decide(gather(on.ws, on.here), (g) => end(g.snapshot)), (now) =>
        decide(session(on, v, "work", now, st), ({ ran, state: after }): Flow<Round<Parts, Stepped | { readonly worked: RunState }>, Fault> => {
          const left = "limit" in ran && i === 0 ? end(stepped({ step: "stopped", why: ran.limit }, after)) : leftBy(on, v, ran, after, "working session")
          return left === undefined ? end({ again: { i: i + 1, state: after } }) : decide(left, (stepped) => end({ leave: stepped }))
        }))
    },
    { rounds: parts.length + 1, leave: (p) => ({ worked: p.state }) }
  )
}

/**
 * The judging part of a step: what the checks found is written and logged, and the step ends by what `passes` says. `worked` says a working session
 * worked in the step; `before` is the step's first reading.
 */
const judging = (on: On, v: Vector, state: RunState, worked: boolean, before: Snapshot): Flow<Stepped, Fault> => {
  const { ws, here, ticket, run } = on
  return decide(gather(ws, here, v.name), (last): Flow<Stepped, Fault> => {
    const result = passes(ws.graph, v, last.snapshot)
    const found = seenFrom(here.folder === ws.root ? undefined : ticket, foundPath(v.name))
    const printed = seenFrom(here.folder === ws.root ? undefined : ticket, printedPath(v.name, "work"))
    const closing = (how: string, event: "vector closed" | "vector left open", why: string, stepEnd: StepEnd): Flow<Stepped, Fault> =>
      sequence(commitStep(on, v, how), note(ws.root, { event, run, ticket, vector: v.name, why }), end({ end: stepEnd, state }))
    const failing = result.outcomes.filter((o) => o.source !== "answer" && o.result !== "yes")
    const findings = seenFrom(here.folder === ws.root ? undefined : ticket, v.evaluation?.findings ?? "")
    const judged: Flow<Stepped, Fault> = result.outcomes.some((o) => o.source !== "verdict" && o.result === "cannot")
      ? closing("a check could not be run", "vector left open", "a check could not be run", { step: "stopped", why: `a check of ${v.name} could not be run; what it found is kept at ${found}` })
      : result.outcomes.some((o) => o.source === "verdict" && o.result === "cannot")
      // The evaluator's words stay in its findings: the ending names where they are, and the log holds none of them (D90).
      ? closing("the evaluation cannot judge", "vector left open", "the evaluation cannot judge", { step: "stopped", why: `the evaluation of ${v.name} cannot judge; why is in its findings at ${findings}` })
      : result.result === "yes"
      ? closing("closed", "vector closed", "its checks pass on the checkout as it is", { step: "closed" })
      : asksUser(ws.graph, v, last.snapshot)
      ? using(Files, (files) =>
        using(Questions, (questions) =>
          decide(here.ticket === undefined ? end(undefined) : files.read(at(here.folder, here.ticket)), (text) => {
            // Where the user's change left a ticket the induction's checks did not pass, the induction ran again, and the question says so (REQ-FLOW-004).
            const told = worked && v.first === true ? overturned(ws.graph, before) : undefined
            const question = questionFor(ws, v, last.snapshot, text ?? "", here.folder === ws.root ? undefined : ticket, told)
            return sequence(
              questions.ask(at(ws.root, PLACES.question), `${question}\n`),
              commitStep(on, v, "the user is asked"),
              note(ws.root, { event: "user asked", run, ticket, vector: v.name, path: PLACES.question }),
              end({ end: { step: "asks" as const, question }, state })
            )
          })))
      : closing("left open", "vector left open", failing.map((o) => o.name).join(", "), { step: "open", failing, found, ...(worked ? { printed } : {}) })
    return sequence(
      using(Files, (files) => files.write(at(here.folder, foundPath(v.name)), foundText(v, last, result.outcomes))),
      each(result.outcomes.filter((o) => o.source === "check"), (o) =>
        note(ws.root, { event: o.result === "yes" ? "check passed" : "check did not pass", run, ticket, vector: v.name, check: o.name, result: o.result })),
      judged
    )
  })
}

/**
 * The evaluating part of a step, where the vector declares an evaluation and a session worked, or no verdict stands, or the one that stands says it
 * cannot judge (D90), its asset is there (D97) and each of its checks says yes; then the judging part. Where a check says no, the step is left open
 * with what the checks found, for the next working session, so no verdict is given over a check that fails (D173).
 */
const evaluating = (on: On, v: Vector, first: Gathered, wrote: boolean, state: RunState): Flow<Stepped, Fault> => {
  const { ws, here, ticket, run } = on
  const evaluation = v.evaluation
  const stands = standsFor(ws.graph, v, "evaluation", first.snapshot)
  if (evaluation === undefined || !(wrote || stands === undefined || stands.says === "cannot")) return judging(on, v, state, wrote, first.snapshot)
  const checked = (s: Snapshot): boolean => passes(ws.graph, v, s).outcomes.every((o) => o.source !== "check" || o.result === "yes")
  return decide(wrote ? gather(ws, here, v.name) : end(first), (now) =>
    // An asset that is not there is not judged: the checks say what is missing (D97); nor is one a check says no of (D173).
    !assetThere(ws, v, now.snapshot) || !checked(now.snapshot) ? judging(on, v, state, wrote, first.snapshot) : decide(session(on, v, "evaluation", now.snapshot, state), ({ ran, state: after }): Flow<Stepped, Fault> => {
      const left = leftBy(on, v, ran, after, "evaluating session")
      if (left !== undefined) return left
      // A verdict stands only for content this session judged: where it wrote none, the one that was there keeps the identities it was given on.
      // It is given at each node the vector writes that an evaluation accepts, for that node, what it declares and the nodes it depends on, so that it is read alike whoever wrote the node (D164, D168).
      const given: Flow<unknown, Fault> = "returned" in ran && ran.wroteVerdict
        ? decide(givenOn(ws, here), (judged) =>
          using(Files, (files) =>
            each(recordsOf(ws.graph, v, "evaluation"), (node) => {
              const identities = Object.fromEntries(standingKeys(ws.graph, node, judged).flatMap((key) => {
                const id = identityNow(key, judged)
                return id === undefined ? [] : [[key, id] as const]
              }))
              return files.write(at(here.folder, givenPath(node)), write(GivenShape, { verdict: evaluation.verdict, on: identities }))
            })))
        : note(ws.root, { event: "verdict not written", run, ticket, vector: v.name, path: evaluation.verdict, why: "the evaluating session wrote no verdict, so none stands for the content as it is now" })
      return keeping(after, sequence(given, judging(on, v, after, wrote, first.snapshot)))
    }))
}

/** The vector's asset is there: the branch's ticket for the first vector, otherwise each node it writes has an identity. */
const assetThere = (ws: Workspace, v: Vector, s: Snapshot): boolean => v.first === true || placedOf(ws.graph, v).writes.every((n) => s.identities.has(n))

/** One attempt at one vector. */
export const step = (on: On, v: Vector, state: RunState): Flow<Stepped, Fault> =>
  decide(gather(on.ws, on.here, v.name), (first): Flow<Stepped, Fault> => {
    const s = first.snapshot
    const p = passes(on.ws.graph, v, s)
    const there = assetThere(on.ws, v, s)
    const checkSays = (r: "no" | "cannot") => p.outcomes.some((o) => o.source === "check" && o.result === r)
    // A check that cannot be run stops the run (REQ-FLOW-005). A verdict that says it cannot judge is made again (D90).
    const cannot = p.outcomes.filter((o) => o.source !== "verdict" && o.result === "cannot")
    if (there && cannot.length > 0) {
      return end({ end: { step: "stopped", why: `a check of ${v.name} could not be run: ${cannot.map((o) => `${o.name} (${o.found ?? ""})`).join("; ")}` }, state })
    }
    const differs = changed(on.ws.graph, v, s)
    const work = !there || checkSays("no") ||
      standsFor(on.ws.graph, v, "evaluation", s)?.says === "no" ||
      standsFor(on.ws.graph, v, "decision", s)?.says === "no" ||
      differs.includes(ASKED) ||
      (v.evaluation === undefined && differs.some((k) => k !== ASKED))
    const worked: Flow<Stepped | { readonly worked: RunState | undefined }, Fault> = work ? working(on, v, s, state) : end({ worked: undefined })
    return decide(worked, (w): Flow<Stepped, Fault> =>
      "end" in w ? end(w) : evaluating(on, v, first, w.worked !== undefined, w.worked ?? state))
  })

/** How the steps on one workflow ended: the run ended, or no vector of it may run, on the checkout as it then is. */
export type Traversed = { readonly ended: Ending } | { readonly none: Snapshot }

/** The attempts at each vector with those at `name`, in `workflow`, replaced. */
const withTried = (state: RunState, workflow: Workflow, name: string, tried: Tried): RunState => ({
  ...state,
  attempts: new Map([...state.attempts, [workflow, new Map([...(state.attempts.get(workflow) ?? []), [name, tried]])]])
})

/** What one step on `v` gives the steps on its workflow: again, or the end of the steps. */
const afterStep = (on: On, workflow: Workflow, v: Vector, stepped: Stepped): Round<RunState, { readonly traversed: Traversed; readonly state: RunState }> => {
  const { ticket } = on
  const { end: e, state } = stepped
  const ended = (ending: Ending) => ({ leave: { traversed: { ended: ending }, state } })
  if (e.step === "closed") return { again: state }
  if (e.step === "ended") return ended(e.ending)
  if (e.step === "fault") return ended(faultEnding(on.ws.root, e.fault, ticket, state.vector))
  if (e.step === "asks") return ended({ ending: "waiting", ticket, vector: v.name, question: e.question })
  if (e.step === "stopped") return ended({ ending: "stopped", ticket, vector: v.name, why: e.why, ...(e.files === undefined ? {} : { files: e.files }) })
  const so = state.attempts.get(workflow)?.get(v.name) ?? { used: 0 }
  const used = so.used + 1
  const bound = v.attempts ?? ATTEMPTS
  if (e.step === "failed") {
    const tried = withTried(state, workflow, v.name, { ...so, used })
    return within(used, bound)
      ? { again: tried }
      : { leave: { traversed: { ended: { ending: "stopped", ticket, vector: v.name, why: `the session failed ${used} times, the attempts allowed: ${e.why}` } }, state: tried } }
  }
  const tried = withTried(state, workflow, v.name, { used, before: e.failing })
  return again(so.before, e.failing, used, bound)
    ? { again: tried }
    : {
      leave: {
        traversed: {
          ended: {
            ending: "stopped",
            ticket,
            vector: v.name,
            why: `${v.name} could not close after ${used} attempt${used === 1 ? "" : "s"}`,
            checks: e.failing.map((o) => o.name),
            found: e.found,
            ...(e.printed === undefined ? {} : { printed: e.printed })
          }
        },
        state: tried
      }
    }
}

/**
 * `rounds(w)`, the bound of the steps on `w` (design, CALCULUS.md section 5):
 * over the vectors of `w`, each one's attempts and one more, and one round
 * more for the reading that finds none.
 */
const rounds = (workflow: Workflow): number => workflow.vectors.reduce((sum, v) => sum + (v.attempts ?? ATTEMPTS) + 1, 1)

/**
 * The steps on one workflow, the governing graph or one inside a vector's
 * graph function: `next` gives the vector among its vectors, in the ticket's
 * checkout, and a step is made on it; again while `progress` says yes
 * within the attempts the graph allows (C9), until none may run or the run
 * ends. The `repeat` is bounded by `rounds(w)` and has no measure: which
 * vectors are open is read in each round. Where the bound is reached, the run
 * stops, naming the vector of the state (L6). A step on a vector of an inner
 * workflow appears in the event log as any other (REQ-GRAPH-006). A fault met
 * in a round ends the steps, naming the vector of the state the round carries.
 */
export const steps = (on: On, workflow: Workflow, state: RunState): Flow<{ readonly traversed: Traversed; readonly state: RunState }> => {
  type Left = { readonly traversed: Traversed; readonly state: RunState }
  const faulted = (f: Fault, st: RunState): Round<RunState, Left> => ({ leave: { traversed: { ended: faultEnding(on.ws.root, f, on.ticket, st.vector) }, state: st } })
  return repeat<RunState, Left, never, Services>(
    state,
    (st) =>
      decide(outcome(gather(on.ws, on.here)), (g): Flow<Round<RunState, Left>> => {
        if ("fault" in g) return end(faulted(g.fault, st))
        const v = next(on.ws.graph, g.value.snapshot, workflow)
        if (v === undefined) return end({ leave: { traversed: { none: g.value.snapshot }, state: st } })
        const stepping: RunState = { ...st, vector: v.name }
        return decide(outcome(step(on, v, stepping)), (o) => end("fault" in o ? faulted(o.fault, stepping) : afterStep(on, workflow, v, o.value)))
      }),
    {
      rounds: rounds(workflow),
      leave: (st) => ({ traversed: { ended: { ending: "stopped", ticket: on.ticket, ...(st.vector === undefined ? {} : { vector: st.vector }), why: "the steps reached their bound" } }, state: st })
    }
  )
}
