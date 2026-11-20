/**
 * The facts of the workspace that the algorithms read, given to them as plain
 * data: a snapshot of one checkout, the board, and the event log's entries.
 * The flows gather these facts; the algorithms only read them.
 *
 * @uses C3
 * @is REQ-ALG-003 REQ-ALG-004 REQ-ALG-005 REQ-ALG-006 REQ-ALG-010 REQ-ALG-012
 */
import type { Tri } from "../kit/three_valued.js"

/** The key under which the branch's ticket's identity is kept. It has a space, so it is never a node's name. */
export const TICKET = "the ticket"

export interface CheckResult {
  readonly result: Tri
  /** Where what the check found is kept, or a short statement of it. */
  readonly found?: string
}

/** A verdict or an answer, as written, with the content identities it was given on. A verdict may say that the evaluation cannot judge (D90); an answer says yes or no. */
export interface Given {
  readonly says: "yes" | "no" | "cannot"
  /** By node name, and the ticket under TICKET. */
  readonly on: ReadonlyMap<string, string>
  /** Where it is written. */
  readonly at?: string
}

export interface VectorFacts {
  /** Each declared check's result on the workspace as it is now, by name. A check missing here was not run on it. */
  readonly checks: ReadonlyMap<string, CheckResult>
  /** The result of the vector's condition, where it declares one. */
  readonly condition?: Tri
  /** The result of the condition of its decision, where it declares one. */
  readonly asks?: Tri
  readonly verdict?: Given
  readonly answer?: Given
  /** Where what the checks last found is kept. */
  readonly found?: string
  /** For the first vector: whether the ticket enters by a vector that declares an evaluation or a decision (`entryOf`). */
  readonly entry?: CheckResult
}

export interface BranchTicket {
  readonly path: string
  readonly identity: string
  /** The node at which the work enters, once the ticket is placed. */
  readonly enters?: string
  /** The ticket is placed as small work, whose whole specification the user can accept in one decision. */
  readonly small?: true
}

/** One checkout as it is now. */
export interface Snapshot {
  /** The content identity of each asset, by node name. An asset that is not there has none. */
  readonly identities: ReadonlyMap<string, string>
  /** The branch's ticket. On main, and for the simplest ticket, "simplest". */
  readonly ticket: "simplest" | BranchTicket
  readonly vectors: ReadonlyMap<string, VectorFacts>
}

export const noFacts: VectorFacts = { checks: new Map() }

export function factsOf(snapshot: Snapshot, vector: string): VectorFacts {
  return snapshot.vectors.get(vector) ?? noFacts
}

export interface TicketOnBoard {
  readonly name: string
  /** The simplest ticket: build the workspace to the specification as it stands. */
  readonly simplest?: true
}

/** The three ticket lanes as main has them. */
export interface Board {
  readonly backlog: readonly TicketOnBoard[]
  readonly active: readonly TicketOnBoard[]
  readonly done: readonly TicketOnBoard[]
}

/** One entry of the event log, with the fields `stands` reads. Other events and fields are passed over. */
export interface LogEntry {
  readonly event: string
  readonly ticket?: string
  readonly vector?: string
  readonly kind?: string
  readonly agent?: string
  readonly seconds?: number
  readonly cost?: string
  readonly unit?: string
  readonly calls?: number
  readonly ending?: string
  readonly why?: string
}
