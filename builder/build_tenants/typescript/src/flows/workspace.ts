/**
 * The workspace as the flows see it: where the framework keeps its files, the
 * written forms of those files, the governing graph as it stands on main, the
 * settings, and the board. Every place is a path relative to a checkout.
 *
 * Under git, travelling with a branch: the definition file, the settings, the
 * graph and its registry, the answers, the user's acceptance of files a session
 * returned and the identities each verdict and answer was given on. In the
 * workspace and outside the history, under `.stdo-builder/local/`: the event
 * log, what the checks found, the briefs, the record of files returned, the
 * holds, git's index of identities and the tickets' checkouts.
 *
 * @uses C14 C5 C6 C7 C3 C4 H5
 * @is REQ-FLOW-001 REQ-FLOW-002 REQ-FLOW-004 REQ-INTERFACE-002
 */
import * as Effect from "effect/Effect"
import { fieldsOf } from "../kit/field_lines.js"
import { list, literal, names, oneOf, optional, read, record, text } from "../kit/lossless_encoding.js"
import type { Node, Vector } from "../graph/terms.js"
import { nodesOf, vectorsOf } from "../graph/walk.js"
import type { Board, TicketOnBoard } from "../algorithms/facts.js"
import type { FrameworkPlaces } from "../algorithms/trespass.js"
import { well_formed, type Reason, type WellFormed } from "../algorithms/well_formed.js"
import { Files, type FileRefused } from "../services/files.js"
import type { GitRefused } from "../services/git.js"
import type { LogRefused } from "../services/log.js"
import type { Flow } from "../services/services.js"

export const OWN = ".stdo-builder"
export const LOCAL = `${OWN}/local`

export const PLACES = {
  settings: `${OWN}/settings.json`,
  graph: `${OWN}/graph.json`,
  registry: `${OWN}/registry.json`,
  answers: `${OWN}/answers`,
  given: `${OWN}/given`,
  /** The user's answer that the files a session returned are accepted as they stand, in the ticket's checkout. */
  accepted: `${OWN}/accepted.json`,
  ignore: `${OWN}/.gitignore`,
  frame: "specification/REFERENCE_FRAME_BASIS.md",
  log: `${LOCAL}/events.log`,
  question: `${LOCAL}/question.md`,
  /** Which files a session returned, in main's folder, until the user accepts them. */
  returned: `${LOCAL}/returned.json`,
  found: `${LOCAL}/found`,
  briefs: `${LOCAL}/briefs`,
  holds: `${LOCAL}/holds`,
  index: `${LOCAL}/identity.index`,
  checkouts: `${LOCAL}/checkouts`,
  agentFiles: ["AGENTS.md", "CLAUDE.md"],
  lanes: {
    backlog: ".ai-workspace/tickets/backlog",
    active: ".ai-workspace/tickets/active",
    done: ".ai-workspace/tickets/completed"
  }
} as const

export type Lane = keyof typeof PLACES.lanes

/** What git keeps out of the history: the framework's local folder. */
export const IGNORE = "local/\n"

/** Every error a flow can meet that is no ending of its own: the workspace could not be read or written. */
export type Fault = FileRefused | GitRefused | LogRefused

export const at = (folder: string, path: string): string => `${folder}/${path}`

/** A ticket's branch, and where its checkout is. */
export const lineOf = (ticket: string): string => `stdo/${ticket}`
/** Where a ticket's checkout lies in the workspace's own folder: the path the user opens it by. */
export const checkoutPlace = (ticket: string): string => `${PLACES.checkouts}/${ticket}`
export const checkoutOf = (root: string, ticket: string): string => at(root, checkoutPlace(ticket))
/** A path of a ticket's checkout as the user opens it from the workspace's folder; a path of main's, where there is no ticket, as it is. */
export const seenFrom = (ticket: string | undefined, path: string): string => (ticket === undefined ? path : `${checkoutPlace(ticket)}/${path}`)
export const ticketPath = (lane: Lane, ticket: string): string => `${PLACES.lanes[lane]}/${ticket}.md`
export const holdOf = (root: string, ticket: string): string => at(root, `${PLACES.holds}/${ticket}`)
export const answerPath = (vector: string): string => `${PLACES.answers}/${vector}.json`
export const givenPath = (vector: string): string => `${PLACES.given}/${vector}.json`
export const foundPath = (vector: string): string => `${PLACES.found}/${vector}.md`

// ---- The settings

export interface Settings {
  /** The definition file the method requires. */
  readonly definition: string
  /** Each agent by name, with the command that starts it; `{brief}` is the path of the brief. */
  readonly agents: Readonly<Record<string, readonly string[]>>
  /** The agent for each vector's work and for each evaluation, unless a vector names its own. */
  readonly work: string
  readonly evaluation: string
  readonly vectors?: Readonly<Record<string, { readonly work?: string; readonly evaluation?: string }>>
}

export const SettingsShape = record({
  definition: text,
  agents: names(list(text)),
  work: text,
  evaluation: text,
  vectors: optional(names(record({ work: optional(text), evaluation: optional(text) })))
})

export const defaultSettings = (definition: string): Settings => ({
  definition,
  agents: {
    claude: [
      "claude",
      "-p",
      "Read the brief at {brief}. It names what you need, what you are to produce and the checks that will be run; for an evaluation, the findings to write and the verdict file, which holds {\"verdict\": \"yes\"} or {\"verdict\": \"no\"}. Do that work in this folder.",
      "--permission-mode",
      "acceptEdits",
      "--allowedTools",
      "Bash,Read,Write,Edit,Glob,Grep"
    ]
  },
  work: "claude",
  evaluation: "claude"
})

/** The agent the settings give a vector's session of this kind. */
export function agentFor(settings: Settings, vector: string, kind: "work" | "evaluation"): { readonly name: string; readonly command: readonly string[] } {
  const name = settings.vectors?.[vector]?.[kind] ?? settings[kind]
  return { name, command: settings.agents[name] ?? [name] }
}

// ---- Verdicts and the identities they were given on

export const VerdictShape = record({ verdict: oneOf([literal("yes"), literal("no")]) })
export const GivenShape = record({ verdict: text, on: names(text) })

// ---- The workspace opened for a flow

export interface Workspace {
  /** The checkout of main: the workspace's own folder, by its absolute path. */
  readonly root: string
  /** The name of main's line of work. */
  readonly main: string
  readonly settings: Settings
  readonly graph: WellFormed
}

/** The settings and the governing graph as main has them, or why they cannot be used. */
export const openWorkspace = (root: string, main: string): Flow<Workspace | { readonly refused: readonly Reason[] }> =>
  Effect.gen(function*() {
    const files = yield* Files
    const settingsText = yield* files.read(at(root, PLACES.settings))
    const graphText = yield* files.read(at(root, PLACES.graph))
    const registryText = yield* files.read(at(root, PLACES.registry))
    if (settingsText === undefined || graphText === undefined || registryText === undefined) {
      return { refused: [{ rule: "terms", where: OWN, says: "the workspace is not set up: the settings, the graph or the registry is missing" }] }
    }
    const settings = read(SettingsShape, settingsText)
    if ("refused" in settings) {
      return { refused: settings.refused.map((r) => ({ rule: "terms", where: `${PLACES.settings} ${r.at.join(".")}`, says: r.says }) satisfies Reason) }
    }
    const verdict = well_formed(graphText, registryText)
    if ("no" in verdict) return { refused: verdict.no }
    return { root, main, settings: settings.value, graph: verdict.yes }
  })

export const nodes = (ws: Workspace): readonly Node[] => nodesOf(ws.graph.graph, ws.graph.registry)
export const vectors = (ws: Workspace): readonly Vector[] => vectorsOf(ws.graph.graph, ws.graph.registry)
export const placesOf = (ws: Workspace): ReadonlyMap<string, string> => new Map(nodes(ws).map((n) => [n.name, n.place]))

/**
 * The framework's own files that git ignores, in a checkout and in main's
 * folder, as `trespass` protects them: what the checks found, the briefs, the
 * question, the record of the files returned and the holds. The event log is protected
 * as only added to (D44). Git's index of identities and the checkouts are left
 * out: the first is rewritten by every reading of the checks' memo key and
 * decides nothing else (D53); the second are other branches' folders.
 */
export const LOCAL_OWN = [PLACES.found, PLACES.briefs, PLACES.question, PLACES.returned, PLACES.holds] as const

/** The places `trespass` protects that are the framework's and the method's, not the graph's. */
export const frameworkPlaces = (ws: Workspace): FrameworkPlaces => ({
  definition: ws.settings.definition,
  settings: PLACES.settings,
  graph: PLACES.graph,
  registry: PLACES.registry,
  answers: PLACES.answers,
  own: [PLACES.given, PLACES.accepted, PLACES.ignore, PLACES.frame, PLACES.log, ...LOCAL_OWN],
  lanes: Object.values(PLACES.lanes)
})

/**
 * The places whose files a trespass snapshot holds, found on the disk: every
 * place `trespass` can protect, which the graph or the definition file names.
 * The event log is left out; it is judged by the bytes it held at the start.
 */
export const watchedPlaces = (ws: Workspace): readonly string[] => {
  const p = frameworkPlaces(ws)
  return [
    p.definition, p.settings, p.graph, p.registry, p.answers,
    ...p.own.filter((place) => place !== PLACES.log),
    ...p.lanes,
    ...nodes(ws).map((n) => n.place),
    ...vectors(ws).flatMap((v) => (v.evaluation === undefined ? [] : [v.evaluation.verdict]))
  ]
}

// ---- The board

/** The tickets of one lane of a checkout, by name, each read for whether it is the simplest ticket. */
const laneOf = (folder: string, lane: Lane) =>
  Effect.gen(function*() {
    const files = yield* Files
    const out: TicketOnBoard[] = []
    for (const file of yield* files.list(at(folder, PLACES.lanes[lane]))) {
      if (!file.endsWith(".md")) continue
      const name = file.slice(0, -".md".length)
      const written = (yield* files.read(at(folder, ticketPath(lane, name)))) ?? ""
      out.push(fieldsOf(written).get("simplest") === "yes" ? { name, simplest: true } : { name })
    }
    return out
  })

/** The three ticket lanes as a checkout has them; for the board, main's. */
export const boardOf = (folder: string): Flow<Board> =>
  Effect.gen(function*() {
    return { backlog: yield* laneOf(folder, "backlog"), active: yield* laneOf(folder, "active"), done: yield* laneOf(folder, "done") }
  })

/** The lane a ticket lies in, in a checkout, or undefined. */
export const laneOfTicket = (board: Board, ticket: string): Lane | undefined =>
  board.active.some((t) => t.name === ticket) ? "active" : board.backlog.some((t) => t.name === ticket) ? "backlog" : board.done.some((t) => t.name === ticket) ? "done" : undefined
