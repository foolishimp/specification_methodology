/**
 * `stands`: where the work stands, in the graph's own names. For each ticket
 * on the board its lane and, if active, what it waits on, as the last reading
 * a run made of its checkout found it, with when that was (D170); the tickets
 * withdrawn; the assets each ticket changed; and, from one fold of the event
 * log, how each ticket's last run ended and its sessions, with the cost and
 * the calls each reported and their sums. A cost is given with its unit, and
 * costs are summed only where they share one (D102). A cost that is a number,
 * and the sum, are given to the cent; the sum is of the costs as reported
 * (D195). Nothing is kept.
 *
 * @uses C8 C10 C3 C5 C6 H1
 * @is REQ-ALG-012
 */
import type { Step } from "../kit/append_only_log.js"
import { firstMatch, type Rule } from "../kit/first_match.js"
import { covered, pathsOf, type Vector, type Workflow } from "../graph/terms.js"
import { inPlace, nodesOf } from "../graph/walk.js"
import { done } from "./done.js"
import { factsOf, TICKET, type Board, type Given, type LogEntry, type Snapshot } from "./facts.js"
import { next } from "./next.js"
import { asksUser, isDone, passes, recordsOf, standsFor } from "./passes.js"
import type { WellFormed } from "./well_formed.js"

export type Waits =
  | { readonly on: "answer"; readonly vector: string; readonly asset: string }
  | { readonly on: "induction" }
  | { readonly on: "held up"; readonly vector: string; readonly checks: readonly string[]; readonly found?: string }
  | { readonly on: "work"; readonly vector: string }
  | { readonly on: "merge" }

export interface SessionSeen {
  readonly vector: string
  readonly kind: string
  readonly agent?: string
  readonly ended: "returned" | "failed" | "under way"
  readonly seconds?: number
  /** What the agent reported the session cost (D91), and its unit as the settings name it (D102). The fold keeps it as reported; `stands` gives one that is a number to the cent, and any other as reported (D195). */
  readonly cost?: string
  readonly unit?: string
  /** How many calls the agent reported the session made. */
  readonly calls?: number
}

export interface TicketRuns {
  readonly last?: { readonly ending: string; readonly why: string }
  readonly sessions: readonly SessionSeen[]
  /** Working sessions started, by vector. */
  readonly attempts: Readonly<Record<string, number>>
  /** The sum of the costs its sessions reported that are plain numbers, where one did and all of them have the same unit, or none, given to the cent (D195); and that unit. */
  readonly cost?: string
  readonly unit?: string
  /** The sum of the calls its sessions reported, where one did. */
  readonly calls?: number
}

/** The running result of one fold of the log. The pass over the log is the event log's reader (C10). */
export type LogFold = Map<string, { last?: { ending: string; why: string }; sessions: SessionSeen[]; attempts: Record<string, number> }>

export function startOfLog(): LogFold {
  return new Map()
}

/** One step of the fold. An entry it does not know is passed over and left as it is. */
export const logStep: Step<LogFold, LogEntry> = (fold, entry) => {
  const ticket = entry.ticket
  if (ticket === undefined) return fold
  const runs = fold.get(ticket) ?? { sessions: [], attempts: {} }
  fold.set(ticket, runs)
  if (entry.event === "run ended" && entry.ending !== undefined) {
    runs.last = { ending: entry.ending, why: entry.why ?? "" }
  } else if (entry.event === "session started" && entry.vector !== undefined && entry.kind !== undefined) {
    runs.sessions.push({ vector: entry.vector, kind: entry.kind, ended: "under way", ...(entry.agent === undefined ? {} : { agent: entry.agent }) })
    if (entry.kind === "work") runs.attempts[entry.vector] = (runs.attempts[entry.vector] ?? 0) + 1
  } else if ((entry.event === "session returned" || entry.event === "session failed") && entry.vector !== undefined) {
    const at = runs.sessions.findLastIndex((s) => s.vector === entry.vector && s.kind === entry.kind && s.ended === "under way")
    const seen = runs.sessions[at]
    if (seen !== undefined) {
      runs.sessions[at] = {
        ...seen,
        ended: entry.event === "session returned" ? "returned" : "failed",
        ...(entry.seconds === undefined ? {} : { seconds: entry.seconds }),
        ...(entry.cost === undefined ? {} : { cost: entry.cost }),
        ...(entry.unit === undefined ? {} : { unit: entry.unit }),
        ...(entry.calls === undefined ? {} : { calls: entry.calls })
      }
    }
  }
  return fold
}

export interface TicketView {
  /** For an active ticket, its checkout as the last reading a run made found it. */
  readonly snapshot?: Snapshot
  /** When that reading was made (D170). */
  readonly read?: string
  /** The files the ticket changed and how many lines of each: main against its branch, or what its merge brought. */
  readonly changes: readonly { readonly path: string; readonly lines: number }[]
}

export interface StandsInput {
  readonly graph: WellFormed
  readonly board: Board
  /** The names of the tickets that have a branch. */
  readonly branches: readonly string[]
  readonly views: ReadonlyMap<string, TicketView>
  /** One fold of the event log, or undefined when the log was not found. */
  readonly log?: LogFold
}

export interface TicketStands {
  readonly name: string
  readonly lane: "backlog" | "active" | "done"
  /** For an active ticket, what it waits on, as the last reading a run made of its checkout found it. */
  readonly waits?: Waits
  /** When that reading was made: a run reads the checkout again (D170). */
  readonly read?: string
  readonly changed: readonly { readonly asset: string; readonly lines: number }[]
  readonly runs?: TicketRuns
}

export interface Standing {
  readonly tickets: readonly TicketStands[]
  /** The workspace's folder from the top of its repository, which `show` adds, so a path in a ticket's checkout is named where it is (D201). */
  readonly within?: string
  readonly withdrawn: readonly string[]
  readonly log: "found" | "not found"
}

interface Here {
  readonly graph: WellFormed
  readonly snapshot: Snapshot
  readonly vector: Vector | undefined
  /** The vector the user is asked on, if any. */
  readonly asked: Vector | undefined
}

/**
 * The vector the user is asked on: the one `next` gives, where it asks; or,
 * where its graph function runs inner workflows in its place, the one asked on
 * within them, in the order a run steps on them (REQ-FLOW-005 step 2).
 */
export function asking(graph: WellFormed, snapshot: Snapshot, within: Workflow = graph.graph): Vector | undefined {
  const v = next(graph, snapshot, within)
  if (v === undefined) return undefined
  if (asksUser(graph, v, snapshot)) return v
  for (const part of inPlace(v.function, graph.registry)) {
    if (part.term !== "workflow") continue
    const inner = asking(graph, snapshot, part)
    if (inner !== undefined) return inner
  }
  return undefined
}

/** The checks of the vector the reading did that do not say yes (`isDone`). */
const saidNo = (graph: WellFormed, vector: Vector, snapshot: Snapshot): readonly string[] =>
  passes(graph, vector, snapshot).outcomes.flatMap((o) => (o.source === "check" && isDone(o) && o.result !== "yes" ? [o.name] : []))

/** A verdict holds the ticket up where it says no, or that the evaluation cannot judge (D90). */
const heldBy = (verdict: Given | undefined): boolean => verdict?.says === "no" || verdict?.says === "cannot"

/** A cost as reported, where it is a plain number: text that reads as a finite number (D91). An older cost such as `0.40 USD` is none. */
function plainNumber(cost: string | undefined): number | undefined {
  if (cost === undefined || cost.trim() === "") return undefined
  const n = Number(cost)
  return Number.isFinite(n) ? n : undefined
}

/** A cost as given: two places after the decimal point, rounded to the nearest (D195). */
const toCent = (n: number): string => n.toFixed(2)

/** A session as `stands` gives it: a cost that is a plain number to the cent, any other as reported (D195). */
function given(session: SessionSeen): SessionSeen {
  const n = plainNumber(session.cost)
  return n === undefined ? session : { ...session, cost: toCent(n) }
}

/** The sums of what a ticket's sessions reported: the costs that are plain numbers, where they share one unit or none (D102), summed as reported and the sum given to the cent (D195); and the calls (D91). Neither enters a decision. */
function spent(sessions: readonly SessionSeen[]): { readonly cost?: string; readonly unit?: string; readonly calls?: number } {
  const priced = sessions.flatMap((s) => {
    const n = plainNumber(s.cost)
    return n === undefined ? [] : [{ n, unit: s.unit }]
  })
  const units = new Set(priced.map((p) => p.unit))
  const [unit] = units
  const calls = sessions.flatMap((s) => (s.calls === undefined ? [] : [s.calls]))
  return {
    ...(priced.length === 0 || units.size > 1 ? {} : { cost: toCent(priced.reduce((sum, p) => sum + p.n, 0)), ...(unit === undefined ? {} : { unit }) }),
    ...(calls.length === 0 ? {} : { calls: calls.reduce((sum, c) => sum + c, 0) })
  }
}

const waitRules: readonly Rule<Here, Waits>[] = [
  {
    holds: ({ asked }) => asked !== undefined,
    gives: ({ graph, asked }) => ({ on: "answer", vector: asked?.name ?? "", asset: asked === undefined ? "" : asked.first === true ? TICKET : recordsOf(graph, asked, "decision").join(", ") })
  },
  { holds: ({ vector }) => vector?.first === true, gives: () => ({ on: "induction" }) },
  {
    holds: ({ graph, vector, snapshot }) => {
      if (vector === undefined) return false
      return saidNo(graph, vector, snapshot).length > 0 || heldBy(standsFor(graph, vector, "evaluation", snapshot))
    },
    gives: ({ graph, vector, snapshot }): Waits => {
      const facts = factsOf(snapshot, vector?.name ?? "")
      const checks = vector === undefined ? [] : [...saidNo(graph, vector, snapshot)]
      if (vector !== undefined && heldBy(standsFor(graph, vector, "evaluation", snapshot))) checks.push("verdict")
      const held = { on: "held up", vector: vector?.name ?? "", checks } as const
      return facts.found === undefined ? held : { ...held, found: facts.found }
    }
  },
  { holds: ({ vector }) => vector !== undefined, gives: ({ vector }) => ({ on: "work", vector: vector?.name ?? "" }) },
  { holds: ({ graph, snapshot }) => done(graph, snapshot).done === "yes", gives: () => ({ on: "merge" }) }
]

function waitsOf(graph: WellFormed, snapshot: Snapshot): Waits {
  return firstMatch(waitRules, { graph, snapshot, vector: next(graph, snapshot), asked: asking(graph, snapshot) }, ({ graph, snapshot }): Waits => {
    const d = done(graph, snapshot)
    const first = d.done === "no" ? d.saysNo[0] : undefined
    return { on: "held up", vector: first?.vector ?? "", checks: first?.outcomes.map((o) => o.name) ?? [] }
  })
}

export function stands(input: StandsInput): Standing {
  const nodes = nodesOf(input.graph.graph, input.graph.registry)
  const lanes = [["backlog", input.board.backlog], ["active", input.board.active], ["done", input.board.done]] as const
  const onBoard = new Set<string>()
  const tickets: TicketStands[] = []
  for (const [lane, list] of lanes) {
    for (const t of list) {
      onBoard.add(t.name)
      const view = input.views.get(t.name)
      const changed = nodes.flatMap((node) => {
        const touched = covered(pathsOf(node), (view?.changes ?? []).map((c) => c.path))
        return touched.length === 0 ? [] : [{ asset: node.name, lines: (view?.changes ?? []).filter((c) => touched.includes(c.path)).reduce((sum, c) => sum + c.lines, 0) }]
      })
      const runs = input.log?.get(t.name)
      tickets.push({
        name: t.name,
        lane,
        ...(lane === "active" && view?.snapshot !== undefined ? { waits: waitsOf(input.graph, view.snapshot), ...(view.read === undefined ? {} : { read: view.read }) } : {}),
        changed,
        ...(runs === undefined ? {} : { runs: { ...(runs.last === undefined ? {} : { last: runs.last }), sessions: runs.sessions.map(given), attempts: runs.attempts, ...spent(runs.sessions) } })
      })
    }
  }
  return {
    tickets,
    withdrawn: input.branches.filter((b) => !onBoard.has(b)),
    log: input.log === undefined ? "not found" : "found"
  }
}
