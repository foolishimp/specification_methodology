/**
 * The library's public surface (REQ-INTERFACE-001): plain functions that
 * return promises, with nothing of Effect in their types. Each one names the
 * workspace, runs one flow on the services carried by the Node platform, and
 * gives back the flow's result together with the same result in plain words,
 * saying what the user can do next. Every program passes a command to one of
 * these and gives back what it returns.
 *
 * The workspace is named by a path or a `file:` URI on a mounted file system
 * (REQ-INTERFACE-002). Sessions are started by the command the settings give;
 * with `standIn`, by the stand-in agent of the scenarios, a second layer for
 * sessions (REQ-VERIFY-002).
 *
 * @uses C1 C3 C4 C10 C11 C12 C13 C14 C15
 * @is REQ-INTERFACE-001 REQ-INTERFACE-002 REQ-FLOW-002 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-006 REQ-ALG-012
 */
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as Path from "effect/Path"
import type { Entry } from "../graph/registry.js"
import type { Standing, TicketStands } from "../algorithms/stands.js"
import type { Reason } from "../algorithms/well_formed.js"
import { checksLive } from "../services/checks.js"
import { Files, filesLive } from "../services/files.js"
import { Git, gitLive } from "../services/git.js"
import { holdLive } from "../services/hold.js"
import { eventLogLive } from "../services/log.js"
import { questionsLive } from "../services/questions.js"
import { commandSessions } from "../services/sessions.js"
import type { Services } from "../services/services.js"
import { standInSessions } from "../services/stand_in.js"
import { answer as answerFlow, type Answered } from "../flows/question.js"
import { run as runFlow, type Ending, type Ran } from "../flows/run.js"
import { setUp, type Release, type SetUp } from "../flows/setup.js"
import { accept, returnedOf, type Accepted, type Returned } from "../flows/returned.js"
import { registryOf, show as showFlow } from "../flows/show.js"
import { writeTicket, type Written } from "../flows/ticket.js"
import { openWorkspace, PLACES, seenFrom, type Fault } from "../flows/workspace.js"

/** What every command gives back: its result, the same in plain words, and the exit code a program gives. */
export interface Said<A> {
  readonly exitCode: number
  readonly words: string
  readonly result?: A
}

/** The method release set-up names where the user names none: the release this build was tested on. */
export const RELEASE: Release = {
  uri: "stdo://releases/v3.1.0-rc.2/",
  manifest: "b691b0249c82ff39033ae636c4eaa0ab44bafee3732c79a227eb9409d53776c4"
}

export interface Options {
  /** A folder of the stand-in agent's fixtures; sessions are then started by the stand-in. */
  readonly standIn?: string
}

const layerOf = (options: Options): Layer.Layer<Services> => {
  const base = NodeServices.layer
  const files = filesLive.pipe(Layer.provide(base))
  const sessions = options.standIn === undefined ? commandSessions : standInSessions(options.standIn)
  const own = Layer.mergeAll(gitLive, eventLogLive, holdLive, sessions).pipe(Layer.provide(base))
  const onFiles = Layer.mergeAll(questionsLive, checksLive).pipe(Layer.provide(Layer.merge(files, base)))
  return Layer.mergeAll(files, own, onFiles)
}

const faultWords = (e: Fault): string =>
  e._tag === "FileRefused" ? `The file ${e.path} could not be read or written: ${e.why}` : e._tag === "GitRefused" ? `git refused in ${e.folder}: ${e.why}` : `The event log could not be added to: ${e.why}`

type Program<A> = Effect.Effect<Said<A>, Fault, Services | Path.Path>

const perform = <A>(program: Program<A>, options: Options = {}): Promise<Said<A>> =>
  Effect.runPromise(
    program.pipe(
      Effect.catch((e: Fault) => Effect.succeed<Said<A>>({ exitCode: 4, words: faultWords(e) })),
      Effect.provide(Layer.merge(layerOf(options), NodeServices.layer))
    )
  )

/** The folder a workspace URI names. */
const folderOf = (workspace: string) =>
  Effect.gen(function*() {
    const path = yield* Path.Path
    if (!workspace.startsWith("file:")) return path.resolve(workspace)
    return yield* path.fromFileUrl(new URL(workspace)).pipe(Effect.orElseSucceed(() => path.resolve(workspace)))
  })

/** The workspace's folder with every link followed, and the name of its main line; or why it is not set up. */
const opened = (workspace: string) =>
  Effect.gen(function*() {
    const files = yield* Files
    const git = yield* Git
    const folder = yield* folderOf(workspace)
    if (!(yield* files.exists(folder))) return { refused: `There is no workspace at ${folder}.` } as const
    const root = yield* files.real(folder)
    if (!(yield* git.isRepository(root)) || !(yield* files.exists(`${root}/${PLACES.settings}`))) {
      return { refused: `${root} is not set up. Set it up first: stdo-builder setup ${workspace} --name "<a name for the product>"` } as const
    }
    const main = yield* git.currentLine(root)
    if (main === undefined) return { refused: `The workspace's own folder, ${root}, is on no line of work: its HEAD names a commit alone. Check out main there, then try again.` } as const
    return { root, main } as const
  })

const reasonsWords = (reasons: readonly Reason[]): string => reasons.map((r) => `- ${r.where}: ${r.says}`).join("\n")

// ---- Set up

export interface SetupOptions {
  readonly name: string
  readonly release?: Release
}

export const setup = (workspace: string, options: SetupOptions): Promise<Said<SetUp>> =>
  perform(Effect.gen(function*() {
    const files = yield* Files
    const path = yield* Path.Path
    const folder = yield* folderOf(workspace)
    yield* files.makeFolder(folder)
    const root = yield* files.real(folder)
    const method = path.fromFileUrl(new URL("../method/", import.meta.url))
    const dir = yield* method.pipe(Effect.orElseSucceed(() => ""))
    const graph = yield* files.read(path.join(dir, "graph.json"))
    const registry = yield* files.read(path.join(dir, "registry.json"))
    if (graph === undefined || registry === undefined) return { exitCode: 4, words: `The method's graph is not where the library keeps it, in ${dir}.` }
    const release = options.release ?? RELEASE
    const done = yield* setUp(root, options.name, release, graph, registry)
    const lines = [
      `Set up ${options.name} in ${root}.`,
      done.wrote.length === 0 ? "It wrote nothing: the workspace was already set up." : `It wrote: ${done.wrote.join(", ")}.`,
      ...(done.there.length === 0 ? [] : [`These were there already and were left as they are: ${done.there.join(", ")}.`]),
      "installed" in done.method
        ? `The method release ${release.uri} is installed and verified.`
        : `The method release ${release.uri} could not be installed or verified: ${done.method.refused}`,
      ...(done.ticket === undefined ? [] : [`A first ticket is written: ${done.ticket}, to write the intent and the product definition of what is here.`]),
      `Next: write a ticket, stdo-builder ticket ${workspace} "<what the product is to do>", then start a run, stdo-builder run ${workspace}.`
    ]
    return { exitCode: "installed" in done.method ? 0 : 1, words: lines.join("\n"), result: done }
  }))

// ---- A ticket

export const ticket = (workspace: string, words: string): Promise<Said<Written>> =>
  perform<Written>(Effect.gen(function*() {
    const at = yield* opened(workspace)
    if ("refused" in at) return { exitCode: 2, words: at.refused }
    if (words.trim() === "") return { exitCode: 2, words: "A ticket says, in your words, what you want. Give the words." }
    const got = yield* writeTicket(at.root, words)
    if ("there" in got) return { exitCode: 2, words: `The ticket ${got.there} is there already, with these words.`, result: got }
    return {
      exitCode: 0,
      words: `The ticket ${got.written} is written in the backlog, at ${PLACES.lanes.backlog}/${got.written}.md.\nNext: start a run, stdo-builder run ${workspace}.`,
      result: got
    }
  }))

// ---- A run

const endingWords = (workspace: string, e: Ending): { readonly exitCode: number; readonly words: string } => {
  switch (e.ending) {
    case "done":
      return { exitCode: 0, words: `The work on the ticket ${e.ticket} is done. It lies in the done lane and its branch is merged into main, at ${e.merged}.` }
    case "waiting":
      return {
        exitCode: 0,
        words: [
          `The run waits for your answer on ${e.vector}, for the ticket ${e.ticket}. The question is also at ${PLACES.question}:`,
          "",
          e.question,
          "",
          `Answer: stdo-builder answer ${workspace} yes, or stdo-builder answer ${workspace} no --reason "<why>". Then start a run again.`
        ].join("\n")
      }
    case "stopped":
      return {
        exitCode: 1,
        words: [
          `The run stopped on the ticket ${e.ticket}${e.vector === undefined ? "" : `, at ${e.vector}`}: ${e.why}.`,
          ...(e.checks === undefined || e.checks.length === 0 ? [] : [`What did not pass: ${e.checks.join(", ")}.`]),
          ...(e.files === undefined || e.files.length === 0 ? [] : [`The files: ${e.files.join(", ")}.`]),
          ...(e.found === undefined ? [] : [`What the checks found is at ${e.found}.`]),
          `Next: see where the work stands, stdo-builder show ${workspace}; change what needs changing; then start a run again.`
        ].join("\n")
      }
    case "refused": {
      const why = {
        "not well formed": `the governing graph is not well formed:\n${reasonsWords(e.reasons ?? [])}\nPut a graph that is well formed in place, then start a run again.`,
        "not set up": `the workspace is not set up. Set it up first: stdo-builder setup ${workspace} --name "<a name>".`,
        held: "a run already works on every active ticket. Wait for it to end, then start a run again.",
        limit: "the limit on active tickets is reached. Finish an active ticket first.",
        nothing: `there is nothing to build. Write a ticket to change something: stdo-builder ticket ${workspace} "<what you want>".`,
        unresolved: `git could not merge ${(e.files ?? []).join(", ")} on main, and the merge is not resolved. Resolve it in the workspace's own folder and commit there, then start a run again.`,
        returned: `a session changed files it may not, and you have not accepted them: ${(e.files ?? []).join(", ")}. Put any of them right first if you want, then accept them as they now stand: stdo-builder answer ${workspace} yes. Then start a run again.`,
        branch: `a branch named ${e.branch ?? ""} is there already, and the ticket lies in the backlog. No run of the ticket made it, so it is not taken up. Remove it or rename it, git -C ${workspace} branch -m ${e.branch ?? ""} <another name>, then start a run again.`
      }[e.why]
      return { exitCode: 2, words: `The run is refused before any step: ${why}` }
    }
  }
}

export interface RunOptions extends Options {
  /** The ticket to work on, by name. */
  readonly ticket?: string
}

export const run = (workspace: string, options: RunOptions = {}): Promise<Said<Ran>> =>
  perform(Effect.gen(function*() {
    const at = yield* opened(workspace)
    if ("refused" in at) return { exitCode: 2, words: at.refused }
    const ran = yield* runFlow(at.root, at.main, options.ticket)
    const said = endingWords(workspace, ran.ending)
    const words = ran.logStarted ? `The event log was not found; this run starts a new one, at ${PLACES.log}.\n${said.words}` : said.words
    return { exitCode: said.exitCode, words, result: ran }
  }), options)

// ---- An answer

export interface AnswerOptions {
  readonly reason?: string
  readonly ticket?: string
}

export const answer = (workspace: string, says: "yes" | "no", options: AnswerOptions = {}): Promise<Said<Answered | Accepted>> =>
  perform<Answered | Accepted>(Effect.gen(function*() {
    const at = yield* opened(workspace)
    if ("refused" in at) return { exitCode: 2, words: at.refused }
    // While files a session returned are not accepted, the answer is on them (REQ-FLOW-005 step 3).
    if ((yield* returnedOf(at.root)) !== undefined) {
      const got = yield* accept(at.root, at.main, says, workspace)
      if ("refused" in got) return { exitCode: 2, words: got.refused, result: got }
      return {
        exitCode: 0,
        words: `You accepted, as they now stand, the files the session changed: ${got.files.join(", ")}. Your answer is written at ${got.path} and committed with them.\nNext: start a run again, stdo-builder run ${workspace}.`,
        result: got
      }
    }
    const ws = yield* openWorkspace(at.root, at.main)
    if ("refused" in ws) return { exitCode: 2, words: `The governing graph is not well formed:\n${reasonsWords(ws.refused)}` }
    const got = yield* answerFlow(ws, says, options.reason, options.ticket)
    if ("refused" in got) return { exitCode: 2, words: got.refused, result: got }
    return {
      exitCode: 0,
      words: `Your answer, ${got.says}, to ${got.vector} is written at ${got.paths.join(", ")} and committed on the ticket's branch.\nNext: start a run again, stdo-builder run ${workspace}.`,
      result: got
    }
  }))

// ---- Where the work stands

const ticketWords = (t: TicketStands): string => {
  const waits = t.waits === undefined
    ? ""
    : t.waits.on === "answer"
    ? `, waits for your answer on ${t.waits.vector}`
    : t.waits.on === "held up"
    ? `, held up at ${t.waits.vector}: ${t.waits.checks.join(", ")} did not pass${t.waits.found === undefined ? "" : `; what was found is at ${seenFrom(t.lane === "active" ? t.name : undefined, t.waits.found)}`}`
    : t.waits.on === "build"
    ? `, to be built at ${t.waits.vector}`
    : t.waits.on === "placing"
    ? ", to be placed"
    : ", ready to merge"
  const changed = t.changed.length === 0 ? "" : `\n  changed: ${t.changed.map((c) => `${c.asset} (${c.lines} lines)`).join(", ")}`
  const last = t.runs?.last === undefined ? "" : `\n  last run: ${t.runs.last.ending}, ${t.runs.last.why}`
  const sessions = t.runs === undefined || t.runs.sessions.length === 0
    ? ""
    : `\n  sessions: ${t.runs.sessions.map((s) => `${s.vector} ${s.kind} ${s.ended}${s.seconds === undefined ? "" : ` ${s.seconds}s`}`).join("; ")}`
  return `- ${t.name}: ${t.lane}${waits}${changed}${last}${sessions}`
}

export const show = (workspace: string): Promise<Said<Standing & { readonly returned?: Returned }>> =>
  perform(Effect.gen(function*() {
    const at = yield* opened(workspace)
    if ("refused" in at) return { exitCode: 2, words: at.refused }
    const returned = yield* returnedOf(at.root)
    const returnedWords = returned === undefined
      ? []
      : [`A session changed files it may not, on the ticket ${returned.ticket}: ${returned.files.join(", ")}. No run starts until you accept them as they now stand: stdo-builder answer ${workspace} yes.`]
    const got = yield* showFlow(at.root, at.main)
    if ("refused" in got) return { exitCode: 2, words: [...returnedWords, `The governing graph is not well formed:\n${reasonsWords(got.refused)}`].join("\n") }
    const lines = [
      ...returnedWords,
      got.tickets.length === 0 ? "No ticket is on the board." : "The tickets:",
      ...got.tickets.map(ticketWords),
      ...(got.withdrawn.length === 0 ? [] : [`Withdrawn: ${got.withdrawn.join(", ")}.`]),
      got.log === "found" ? `The event log is at ${PLACES.log}.` : "The event log was not found."
    ]
    return { exitCode: 0, words: lines.join("\n"), result: { ...got, ...(returned === undefined ? {} : { returned }) } }
  }))

// ---- The registry

export const registry = (workspace: string): Promise<Said<readonly Entry[]>> =>
  perform(Effect.gen(function*() {
    const at = yield* opened(workspace)
    if ("refused" in at) return { exitCode: 2, words: at.refused }
    const got = yield* registryOf(at.root, at.main)
    if ("refused" in got) return { exitCode: 2, words: `The governing graph is not well formed:\n${reasonsWords(got.refused)}` }
    const lines = got.map((e) => `- ${e.name}: ${e.purpose}\n  needs ${e.needs.length === 0 ? "nothing" : e.needs.join(", ")}; produces ${e.produces.length === 0 ? "nothing" : e.produces.join(", ")}`)
    return { exitCode: 0, words: [`The registry holds ${got.length} graph function${got.length === 1 ? "" : "s"}:`, ...lines].join("\n"), result: got }
  }))
