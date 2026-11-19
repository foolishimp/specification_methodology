/**
 * The workspace as the flows see it: where the framework keeps its files, the
 * written forms of those files, the governing graph as it stands on main, the
 * settings, and the board. Every place is a path relative to a checkout.
 *
 * Under git, travelling with a branch: the definition file, the settings, the
 * graph and its registry, the answers and the identities each verdict and
 * answer was given on. In the workspace and outside the history, under
 * `.stdo-builder/local/`: the event log, what the checks found and the record
 * of the snapshot the last run gathered, the briefs, what the sessions
 * printed, the holds, git's index of identities and the tickets' checkouts.
 *
 * @uses C14 C5 C6 C7 C3 C4 C13 H5
 * @is REQ-FLOW-001 REQ-FLOW-002 REQ-FLOW-004 REQ-INTERFACE-002 REQ-ALG-012
 */
import * as Effect from "effect/Effect"
import { fieldsOf } from "../kit/field_lines.js"
import { anything, count, list, literal, names, oneOf, optional, read, record, text, write } from "../kit/lossless_encoding.js"
import { namedPlaces, pathsOf, type Node, type Vector } from "../graph/terms.js"
import { nodesOf, vectorsOf } from "../graph/walk.js"
import type { Board, CheckResult, Given, Snapshot, TicketOnBoard, VectorFacts } from "../algorithms/facts.js"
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
  ignore: `${OWN}/.gitignore`,
  frame: "specification/REFERENCE_FRAME_BASIS.md",
  log: `${LOCAL}/events.log`,
  question: `${LOCAL}/question.md`,
  found: `${LOCAL}/found`,
  /** The snapshot a run last gathered of a ticket's checkout, in that checkout, which `show` reads (D74). */
  snapshot: `${LOCAL}/found/snapshot.json`,
  briefs: `${LOCAL}/briefs`,
  /** What the last session of each vector and kind printed, in the ticket's checkout (D81). */
  printed: `${LOCAL}/printed`,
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

/** The framework's prefix: every ticket's branch lies below it. */
export const LINES = "stdo"
/** A ticket's branch, and where its checkout is. */
export const lineOf = (ticket: string): string => `${LINES}/${ticket}`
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
export const printedPath = (vector: string, kind: "work" | "evaluation"): string => `${PLACES.printed}/${vector}.${kind}.txt`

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
  /** Limits on one run, none where it says none (REQ-PARAM-003): how many sessions it may start, and for how many minutes it may start them. */
  readonly limits?: { readonly sessions?: number; readonly minutes?: number }
}

export const SettingsShape = record({
  definition: text,
  agents: names(list(text)),
  work: text,
  evaluation: text,
  vectors: optional(names(record({ work: optional(text), evaluation: optional(text) }))),
  limits: optional(record({ sessions: optional(count), minutes: optional(count) }))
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

// ---- The definition file

const Ref = record({ basis: text, uri: text })
/** The definition file the method requires, in the one form set-up writes it. */
export const DefinitionShape = record({
  $schema: text,
  kind: literal("stdo.product-definition"),
  product: record({ definition_id: text, name: text, source_project: text, bounded_context: record({ id: text, definition: text }) }),
  constitution: record({
    stdo: record({ source: record({ repository: text }), selector: text, basis: record({ uri: text, manifest_sha256: text }) }),
    additional_authorities: list(text),
    entrypoints: list(Ref),
    agent_bootstrap: record({ entrypoint: text, targets: list(text) })
  }),
  local_constitution: record({ axioms: list(text), overrides: list(text), disambiguations: list(text) }),
  reference_frame_bases: list(record({ uri: text, authority: list(text), applies_to: list(text) })),
  what: record({ intent: text, product: text, specification: list(text) }),
  how: record({ common: list(text), build_tenants: list(record({ id: text, root: text, design: list(text), implementation: list(text) })) }),
  ticketing: record({
    goals: text,
    tickets: record({ root: text, lanes: record({ backlog: text, active: text, completed: text }) }),
    comments: record({ root: text }),
    sprints: optional(record({ root: text }))
  }),
  composition: list(text)
})

// ---- Verdicts and the identities they were given on

export const VerdictShape = record({ verdict: oneOf([literal("yes"), literal("no")]) })
export const GivenShape = record({ verdict: text, on: names(text) })

// ---- The record of a snapshot (D74)

const TriShape = oneOf([literal("yes"), literal("no"), literal("cannot")])
const CheckShape = record({ result: TriShape, found: optional(text) })
const GivenOnShape = record({ says: oneOf([literal("yes"), literal("no")]), on: names(text), at: optional(text) })
const SnapshotShape = record({
  identities: names(text),
  ticket: oneOf([literal("simplest"), record({ path: text, identity: text, enters: optional(text), small: optional(literal(true)) })]),
  vectors: names(record({
    checks: names(CheckShape),
    condition: optional(TriShape),
    asks: optional(TriShape),
    verdict: optional(GivenOnShape),
    answer: optional(GivenOnShape),
    found: optional(text),
    entry: optional(CheckShape)
  }))
})
type Written = typeof SnapshotShape.Type
type WrittenGiven = typeof GivenOnShape.Type

const checkWritten = (c: CheckResult) => ({ result: c.result, ...(c.found === undefined ? {} : { found: c.found }) })
const givenWritten = (g: Given): WrittenGiven => ({ says: g.says, on: Object.fromEntries(g.on), ...(g.at === undefined ? {} : { at: g.at }) })
const givenOf = (g: WrittenGiven): Given => ({ says: g.says, on: new Map(Object.entries(g.on)), ...(g.at === undefined ? {} : { at: g.at }) })

/** The one written form of a snapshot of a checkout. */
export const snapshotText = (s: Snapshot): string =>
  write(SnapshotShape, {
    identities: Object.fromEntries(s.identities),
    ticket: s.ticket === "simplest"
      ? "simplest"
      : { path: s.ticket.path, identity: s.ticket.identity, ...(s.ticket.enters === undefined ? {} : { enters: s.ticket.enters }), ...(s.ticket.small === undefined ? {} : { small: s.ticket.small }) },
    vectors: Object.fromEntries([...s.vectors].map(([name, f]) => [name, {
      checks: Object.fromEntries([...f.checks].map(([check, c]) => [check, checkWritten(c)])),
      ...(f.condition === undefined ? {} : { condition: f.condition }),
      ...(f.asks === undefined ? {} : { asks: f.asks }),
      ...(f.verdict === undefined ? {} : { verdict: givenWritten(f.verdict) }),
      ...(f.answer === undefined ? {} : { answer: givenWritten(f.answer) }),
      ...(f.found === undefined ? {} : { found: f.found }),
      ...(f.entry === undefined ? {} : { entry: checkWritten(f.entry) })
    }]))
  } satisfies Written)

/** The snapshot a record holds, or undefined where reading refuses it. */
export const snapshotOf = (written: string): Snapshot | undefined => {
  const got = read(SnapshotShape, written)
  if ("refused" in got) return undefined
  const w = got.value
  return {
    identities: new Map(Object.entries(w.identities)),
    ticket: w.ticket,
    vectors: new Map(Object.entries(w.vectors).map(([name, f]): [string, VectorFacts] => [name, {
      checks: new Map(Object.entries(f.checks)),
      ...(f.condition === undefined ? {} : { condition: f.condition }),
      ...(f.asks === undefined ? {} : { asks: f.asks }),
      ...(f.verdict === undefined ? {} : { verdict: givenOf(f.verdict) }),
      ...(f.answer === undefined ? {} : { answer: givenOf(f.answer) }),
      ...(f.found === undefined ? {} : { found: f.found }),
      ...(f.entry === undefined ? {} : { entry: f.entry })
    }]))
  }
}

/** The snapshot the last run gathered of a checkout, as its record holds it; none where there is no record, or reading refuses it (D74). */
export const recordIn = (checkout: string): Flow<Snapshot | undefined> =>
  Effect.gen(function*() {
    const written = yield* (yield* Files).read(at(checkout, PLACES.snapshot))
    return written === undefined ? undefined : snapshotOf(written)
  })

/** Keeps a ticket's checkout's snapshot there: written beside its place and renamed onto it, so a reader finds the old record or the new one, whole. */
export const keep = (folder: string, snapshot: Snapshot): Flow<void, Fault> =>
  Effect.gen(function*() {
    const files = yield* Files
    const place = at(folder, PLACES.snapshot)
    yield* files.write(`${place}.new`, snapshotText(snapshot))
    yield* files.move(`${place}.new`, place)
  })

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
    const verdict = well_formed(graphText, registryText, placesNamedIn((yield* files.read(at(root, settings.value.definition))) ?? ""))
    if ("no" in verdict) return { refused: verdict.no }
    return { root, main, settings: settings.value, graph: verdict.yes }
  })

export const nodes = (ws: Workspace): readonly Node[] => nodesOf(ws.graph.graph, ws.graph.registry)
export const vectors = (ws: Workspace): readonly Vector[] => vectorsOf(ws.graph.graph, ws.graph.registry)
/** The paths of each node's asset, by the node's name. */
export const placesOf = (ws: Workspace): ReadonlyMap<string, readonly string[]> => new Map(nodes(ws).map((n) => [n.name, pathsOf(n)]))

/**
 * The paths the definition file gives each name a place may be (REQ-GRAPH-003); none where it cannot be read.
 * The file is the method's, and the method's own tool checks its form: any definition it accepts is read here (D73).
 */
export const placesNamedIn = (definition: string): ReadonlyMap<string, readonly string[]> => {
  const got = read(anything, definition)
  return "value" in got ? namedPlaces(got.value) : new Map()
}

/** The places `trespass` protects that are the framework's and the method's, not the graph's: those of its own files that git holds. */
export const frameworkPlaces = (ws: Workspace): FrameworkPlaces => ({
  definition: ws.settings.definition,
  settings: PLACES.settings,
  graph: PLACES.graph,
  registry: PLACES.registry,
  answers: PLACES.answers,
  own: [PLACES.given, PLACES.ignore, PLACES.frame],
  lanes: Object.values(PLACES.lanes)
})

/** Every place `trespass` can protect, which the graph or the definition file names: the places whose files a trespass snapshot holds. */
export const watchedPlaces = (ws: Workspace): readonly string[] => {
  const p = frameworkPlaces(ws)
  return [
    p.definition, p.settings, p.graph, p.registry, p.answers, ...p.own, ...p.lanes,
    ...nodes(ws).flatMap(pathsOf),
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
