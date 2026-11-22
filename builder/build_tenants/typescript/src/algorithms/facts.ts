/**
 * The facts of the workspace that the algorithms read, given to them as plain
 * data: a snapshot of one checkout, the board, and the event log's entries.
 * The flows gather these facts; the algorithms only read them.
 *
 * @uses C3
 * @is REQ-ALG-004 REQ-ALG-005 REQ-ALG-006 REQ-ALG-010 REQ-ALG-012
 */
import type { Tri } from "../kit/three_valued.js"

/** The key under which the branch's ticket's identity is kept. It has a space, so it is never a node's name. */
export const TICKET = "the ticket"

/**
 * The key under which the identity of the branch's ticket without its term is
 * kept: what an answer or verdict at the vector the ticket enters by stands
 * for, so a term that changes at an induction entry opens none of them (D141).
 */
export const ASKED = "the ticket but its term"

/**
 * The key under which the identity of what a node declares of itself is kept:
 * what must be true of it, what accepts it and what it depends on (C14, C1); or
 * of what the first vector declares of the ticket, under its name. A verdict
 * or an answer kept there stands on it too, so a change to what acceptance
 * there means reopens it (D168, D175). It has a space, so it is never a node's
 * name.
 */
export const declaration = (node: string): string => `the declaration of ${node}`

export interface CheckResult {
  readonly result: Tri
  /** Where what the check found is kept, or a short statement of it. */
  readonly found?: string
  /** What its command printed, its last lines, as the reading ran it; no record keeps it. */
  readonly detail?: string
}

/** A verdict or an answer, as written, with the content identities it was given on. A verdict may say that the evaluation cannot judge (D90); an answer says yes or no. */
export interface Given {
  readonly says: "yes" | "no" | "cannot"
  /** By node name, the ticket under TICKET or ASKED, and a node's declaration under `declaration`. */
  readonly on: ReadonlyMap<string, string>
  /** Where it is written. */
  readonly at?: string
}

/** What is recorded at a node, or under the first vector's name: the verdict of an evaluation and the user's answer, each where one is written. */
export interface Recorded {
  readonly verdict?: Given
  readonly answer?: Given
}

export interface VectorFacts {
  /** Where what the checks last found is kept. */
  readonly found?: string
  /** For the first vector: whether the ticket's term composes (`composes`). */
  readonly composes?: CheckResult
}

export interface BranchTicket {
  readonly path: string
  readonly identity: string
  /** The node at which the work enters, once the ticket is inducted. */
  readonly enters?: string
  /** The vectors of the governing graph the ticket's term names, by name, in its order, where the term reads (REQ-METHOD-006). */
  readonly term?: readonly string[]
  /** The identity of the ticket without its term lines (ASKED). */
  readonly asked?: string
  /**
   * The stretch of the induction entry of the term the run has reached, or whose place the session bound to
   * it is filling (REQ-METHOD-006). Kept in the record of the reading, it says the next reading that a change
   * to the ticket it finds is that session's, where the ticket is as this reading found it, or where `bound`
   * says that a session bound to the stretch was started after this reading and has not been judged
   * (REQ-FLOW-004).
   */
  readonly inducting?: { readonly enters: string; readonly ends: string; readonly bound?: true }
}

/** One checkout as it is now. */
export interface Snapshot {
  /** The content identity of each asset, by node name, and of what each node that declares what accepts it declares of itself, and the first vector of the ticket, under `declaration`. An asset that is not there has none. */
  readonly identities: ReadonlyMap<string, string>
  /** The branch's ticket. On main, and for the simplest ticket, "simplest". */
  readonly ticket: "simplest" | BranchTicket
  /** Each check's result on the workspace as it is now, by name, where the reading did it (CALCULUS L3). A check missing here was not done. */
  readonly checks?: ReadonlyMap<string, CheckResult>
  readonly vectors: ReadonlyMap<string, VectorFacts>
  /** What is recorded at each node, and under the first vector's name; none where nothing is. */
  readonly records?: ReadonlyMap<string, Recorded>
}

const noFacts: VectorFacts = {}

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
