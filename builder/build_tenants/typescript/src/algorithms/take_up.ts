/**
 * `take_up`: the ticket a run works on, by rules in a fixed order: the ticket
 * whose ruling on what changed is owed, where no run holds it, whatever its
 * lane on main; else an active ticket no run holds; else, under the limit, the
 * first in the backlog; else, where nothing is active and main is not done,
 * the simplest ticket; else none, with which of these held. The ticket whose
 * ruling is owed counts among the active tickets, wherever main holds its
 * file (D258). Names are taken in the order of their characters.
 *
 * @uses C8 C5 C6 H2
 * @is REQ-ALG-010
 */
import { firstMatch, type Rule } from "../kit/first_match.js"
import { firstByName } from "../kit/order_by_name.js"
import { vectorsOf } from "../graph/walk.js"
import type { Board, TicketOnBoard } from "./facts.js"
import type { WellFormed } from "./well_formed.js"

export interface TakeUpInput {
  readonly board: Board
  /** The names of the tickets a run holds. */
  readonly held: readonly string[]
  /** The ticket the user names, where they name one. */
  readonly named?: string
  /** The ticket whose ruling on what changed is owed, where one is (REQ-FLOW-001): it lies in any lane on main, or in none. */
  readonly owed?: string
  readonly graph: WellFormed
  /** What `done` says on main. */
  readonly mainDone: boolean
  /** The limit on active tickets the user set (REQ-PARAM-001). */
  readonly limit: number
}

/** An ordinary ticket cannot be inducted without its first vector (REQ-FLOW-004). */
export const ONLY_SIMPLEST = "only the simplest ticket is taken up: the graph declares no first vector for a ticket"
export const declaresFirst = (graph: WellFormed): boolean => vectorsOf(graph.graph, graph.registry).some((v) => v.first === true)

export type TakeUp =
  | { readonly take: "ticket"; readonly name: string; readonly lane: "active" | "backlog" }
  | { readonly take: "simplest" }
  | {
    readonly take: "none"
    /** A run already works on every active ticket; the limit is reached; or there is nothing to build. */
    readonly why: "held" | "limit" | "nothing"
    /** Said when the graph declares no first vector for a ticket and a ticket other than the simplest waits. */
    readonly note?: typeof ONLY_SIMPLEST
  }

export function take_up(input: TakeUpInput): TakeUp {
  const { limit, mainDone, named, owed } = input
  // The ticket whose ruling is owed counts among the active tickets, and is taken out of the lane main holds it in.
  const others = (ts: readonly TicketOnBoard[]): readonly TicketOnBoard[] => ts.filter((t) => t.name !== owed)
  const owedOne: TicketOnBoard | undefined = owed === undefined ? undefined : [...input.board.active, ...input.board.backlog, ...input.board.done].find((t) => t.name === owed) ?? { name: owed }
  const board = owedOne === undefined ? input.board : { backlog: others(input.board.backlog), active: [...others(input.board.active), owedOne], done: others(input.board.done) }
  const hasFirst = declaresFirst(input.graph)
  const eligible = (t: TicketOnBoard): boolean => (hasFirst || t.simplest === true) && (named === undefined || t.name === named)
  const free = board.active.filter((t) => eligible(t) && !input.held.includes(t.name))
  const waiting = board.backlog.filter(eligible)
  const underLimit = board.active.length < limit
  const owedFree = owedOne !== undefined && eligible(owedOne) && !input.held.includes(owedOne.name)

  const rules: readonly Rule<null, TakeUp>[] = [
    { holds: () => owedFree, gives: () => ({ take: "ticket", name: owed ?? "", lane: "active" }) },
    { holds: () => free.length > 0, gives: () => ({ take: "ticket", name: firstByName(free, (t) => t.name)?.name ?? "", lane: "active" }) },
    { holds: () => underLimit && waiting.length > 0, gives: () => ({ take: "ticket", name: firstByName(waiting, (t) => t.name)?.name ?? "", lane: "backlog" }) },
    { holds: () => named === undefined && board.active.length === 0 && !mainDone, gives: () => ({ take: "simplest" }) }
  ]
  return firstMatch(rules, null, (): TakeUp => {
    const why = board.active.some(eligible) ? "held" : waiting.length > 0 ? "limit" : "nothing"
    const passedOver = !hasFirst && [...board.active, ...board.backlog].some((t) => t.simplest !== true)
    return passedOver
      ? { take: "none", why, note: ONLY_SIMPLEST }
      : { take: "none", why }
  })
}
