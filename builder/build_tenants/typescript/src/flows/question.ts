/**
 * A question and its answer (REQ-FLOW-006). The framework asks the user where
 * a vector declares a decision, no answer stands and every other check
 * passes; the run then ends as waiting. The user answers with the product's
 * command, and the framework writes the answer in the ticket's checkout with
 * the content identities it was given on (C1), in its one written form (C14),
 * and commits it on the ticket's branch. The answer runs no check: it reads
 * the record of the last run's gathering and the identities now, and writes
 * the record again with the answer added, which `show` reads (D80).
 *
 * The command is the term `answer` of the calculus page (section 5): `open`,
 * main judged `well_formed`, a no with no reason refused, the ticket active
 * and its checkout there, and the answer written while the ticket is held.
 *
 * The answer is written at each node the vector writes that the user's yes
 * accepts, for that node, what it declares of itself and the nodes it depends
 * on, so it is read alike whoever wrote the node (D164, D168).
 *
 * @uses C1 C2 C3 C4 C14 C5 C6 C17 H5
 * @is REQ-FLOW-006 REQ-METHOD-006
 */
import { decide, each, end, held, sequence, using } from "../kit/calculus.js"
import { fieldsOf } from "../kit/field_lines.js"
import { difference, isEmpty } from "../kit/map_difference.js"
import { pathsOf, type Vector } from "../graph/terms.js"
import type { Given, Recorded, Snapshot } from "../algorithms/facts.js"
import { keptAt, listed } from "../algorithms/brief.js"
import { identityNow, recordsOf, shownTerm, standingKeys } from "../algorithms/passes.js"
import { asking } from "../algorithms/stands.js"
import { placedOf, type Reason, type WellFormed } from "../algorithms/well_formed.js"
import { Files } from "../services/files.js"
import { Hold } from "../services/hold.js"
import { Questions, type Answer } from "../services/questions.js"
import type { Flow } from "../services/services.js"
import { committed } from "./commit.js"
import { note } from "./events.js"
import { assetsNow, hereOf } from "./gather.js"
import { answerPath, at, boardOf, checkoutOf, holdOf, keep, nodes, open, openWorkspace, recordIn, seenFrom, type Fault, type Opened, type Workspace } from "./workspace.js"

/**
 * The question, in plain words: what is being decided, what it rests on and
 * what follows from each answer. The work on a ticket lies in its checkout,
 * so where `checkout` names the ticket each path is given from the
 * workspace's folder, as the user opens it. `overturned` is what the
 * induction's checks found where the user changed the ticket after confirming
 * it and it no longer passed them, so the induction ran again: the question
 * says so (REQ-FLOW-004).
 */
export function questionFor(ws: Workspace, v: Vector, s: Snapshot, ticketText: string, checkout?: string, overturned?: string): string {
  const places = new Map(nodes(ws).map((n) => [n.name, { ...n, place: pathsOf(n).map((p) => seenFrom(checkout, p)).join(", ") }]))
  const ticket = s.ticket === "simplest" ? undefined : s.ticket
  if (v.first === true) {
    const f = fieldsOf(ticketText)
    const term = shownTerm(ws.graph, f.get("term")) ?? []
    const stretch = ticket?.inducting
    return [
      `Is the ticket inducted as you want it? Its file is ${ticket === undefined ? "the ticket" : seenFrom(checkout, ticket.path)}.`,
      `It says it is of kind ${f.get("kind") ?? "not given"} and class ${f.get("class") ?? "not given"}, that the work enters at ${f.get("enters") ?? "no node"} and ends at ${f.get("ends") ?? "no node"}, and that it touches ${f.get("scope") ?? "what it does not say"}.`,
      ...(stretch === undefined ? [] : [`In the place of the induction entry over ${stretch.enters} to ${stretch.ends}, which you confirmed before, it names the work from ${stretch.enters} to ${stretch.ends}.`]),
      ...(overturned === undefined ? [] : [`The ticket changed after you confirmed it, and did not pass the induction's checks: ${overturned}. The induction ran again on the ticket as it now is.`]),
      `It is to be carried out by ${term.length === 0 ? "no graph function" : term.join(", then ")}, one step each.`,
      "It rests on your words in the ticket, which are kept as you wrote them.",
      `Yes: the work is built by ${term.length === 1 ? "that step" : "those steps"}, in that order, and by no other.`,
      "No: give your reason; the ticket is inducted again, and the session is told where your reason is kept."
    ].join("\n")
  }
  const { rests, writes } = placedOf(ws.graph, v)
  const one = writes.length === 1
  const seen = (n: string): string => `${n} at ${places.get(n)?.place ?? n}`
  // What must be true of each is its node's (D168).
  const results = writes.flatMap((n) => places.get(n)?.result ?? [])
  // Where the answer is kept at fewer nodes than are asked about, the question says at which (D164).
  const kept = keptAt(recordsOf(ws.graph, v, "decision"), writes)
  return [
    `Do you accept ${listed(writes.map(seen))}, as ${one ? "it now stands" : "they now stand"}?`,
    ...(kept === undefined ? [] : [`Your answer is ${kept}.`]),
    `${one ? "It is" : "They are"} to be what the graph says of ${one ? "it" : "them"}: ${results.join(" ")}`,
    `${one ? "It rests" : "They rest"} on ${rests.length === 0 ? "the ticket" : rests.map(seen).join(", ")}.`,
    "Yes: the run goes on from here when you start it again.",
    `No: give your reason; ${listed(writes)} ${one ? "is" : "are"} written again, and the session is told where your reason is kept.`
  ].join("\n")
}

/** The identities an answer recorded at `node` stands for (D164). */
const onOf = (graph: WellFormed, s: Snapshot, node: string): Readonly<Record<string, string>> =>
  Object.fromEntries(standingKeys(graph, node, s).flatMap((key) => {
    const id = identityNow(key, s)
    return id === undefined ? [] : [[key, id] as const]
  }))

export type Answered =
  | { readonly answered: string; readonly vector: string; readonly says: "yes" | "no"; readonly paths: readonly string[] }
  | { readonly refused: string }

/** What the command `answer` gives: why `open` refused it, the graph's reasons where it is not well formed, or the answer. */
export type AnswerGiven = Answered | Exclude<Opened, { readonly root: string }> | { readonly refused: readonly Reason[] }

/** The identities at the standing keys of each name the vector's answer is recorded under, in one snapshot, by key. */
const atKeys = (graph: WellFormed, v: Vector, keysFrom: Snapshot, s: Snapshot): ReadonlyMap<string, string> =>
  new Map(recordsOf(graph, v, "decision").flatMap((node) => standingKeys(graph, node, keysFrom)).flatMap((key) => {
    const id = identityNow(key, s)
    return id === undefined ? [] : [[key, id] as const]
  }))

/**
 * Writes the user's answer to the question the ticket waits on, in its
 * checkout, and commits it on its branch. It runs no check (D80): the question
 * is the one the record of the last run's gathering asks, and the answer is
 * written only where the identities now, at the standing keys of the vector,
 * are those the record holds (C2). It is written at each node the vector
 * writes that the user's yes accepts, for that node and the nodes it depends
 * on (D164). Otherwise it is refused,
 * since the workspace is right where the two disagree. After the commit the
 * record is written again with the answer added.
 */
const answerOn = (ws: Workspace, ticket: string, says: "yes" | "no", reason: string | undefined): Flow<Answered, Fault> => {
  const checkout = checkoutOf(ws.root, ticket)
  const notAsked: Answered = { refused: `Nothing is asked on the ticket ${ticket} as it now stands. Start a run, and you are asked again.` }
  // What the run last found, read from the workspace within this term (L4).
  const inHold: Flow<Answered, Fault> = decide(hereOf(ws, ticket), (here) =>
    decide(recordIn(here.folder), (reading): Flow<Answered, Fault> => {
      const record = reading?.snapshot
      const v = record === undefined ? undefined : asking(ws.graph, record)
      if (reading === undefined || record === undefined || v === undefined) return end(notAsked)
      return decide(assetsNow(ws, here), (read): Flow<Answered, Fault> => {
        const now: Snapshot = {
          ...record,
          identities: read.identities,
          ticket: record.ticket === "simplest" ? "simplest" : { ...record.ticket, identity: read.tree.identities.get(record.ticket.path) ?? "", ...(read.asked === undefined ? {} : { asked: read.asked }) }
        }
        if (!isEmpty(difference(atKeys(ws.graph, v, record, record), atKeys(ws.graph, v, record, now)))) return end(notAsked)
        const names = recordsOf(ws.graph, v, "decision")
        const paths = names.map(answerPath)
        const given = (node: string): Given => ({ says, on: new Map(Object.entries(onOf(ws.graph, now, node))), at: answerPath(node) })
        const records = new Map<string, Recorded>([...(record.records ?? []), ...names.map((node) => [node, { ...record.records?.get(node), answer: given(node) }] as const)])
        return using(Questions, (questions) =>
          decide(each(names, (node) => {
            const on = onOf(ws.graph, now, node)
            return sequence(
              questions.answer(at(checkout, answerPath(node)), { says, ...(reason === undefined ? {} : { reason }), on } satisfies Answer),
              note(ws.root, { event: "answer written", ticket, vector: v.name, result: says, path: answerPath(node) })
            )
          }), () =>
            sequence(
              decide(committed({ folder: checkout, line: here.line }, `answer: ${says} to ${v.name}`, paths), (commit) =>
                commit === undefined ? end(undefined) : note(ws.root, { event: "commit made", ticket, vector: v.name, commit, why: "the user's answer" })),
              // The record is written again with the answer added, so `show` reads it as standing (D80); the check results and the time of the reading stay those the run found (D170).
              keep(here.folder, { ...record, records }, reading.read),
              // The user is asked only when every other outcome passes, so an answer of yes closes the vector.
              says === "yes" ? note(ws.root, { event: "vector closed", ticket, vector: v.name, why: "the user accepted it, and its other checks pass" }) : end(undefined),
              end({ answered: ticket, vector: v.name, says, paths })
            )))
      })
    }))
  return using(Hold, (hold) =>
    decide(held(hold, holdOf(ws.root, ticket), inHold), (h) => end(h === "held" ? { refused: `A run is at work on the ticket ${ticket}. Answer when it has ended.` } : h.done)))
}

/** The command `answer` on the folder the library gives. */
export const answer = (folder: string, says: "yes" | "no", reason: string | undefined, named: string | undefined): Flow<AnswerGiven, Fault> =>
  decide(open(folder), (opened): Flow<AnswerGiven, Fault> =>
    "refused" in opened
      ? end(opened)
      : decide(openWorkspace(opened.root, opened.main), (ws): Flow<AnswerGiven, Fault> => {
        if ("refused" in ws) return end(ws)
        if (says === "no" && (reason === undefined || reason.trim() === "")) return end({ refused: "An answer of no comes with your reason. Give it with --reason." })
        return decide(boardOf(ws.root), (board): Flow<AnswerGiven, Fault> => {
          const ticket = board.active.filter((t) => named === undefined || t.name === named)[0]?.name
          if (ticket === undefined) return end({ refused: named === undefined ? "No ticket is active, so nothing is asked." : `The ticket ${named} is not active, so nothing is asked of it.` })
          return using(Files, (files) =>
            decide(files.exists(checkoutOf(ws.root, ticket)), (there) =>
              there ? answerOn(ws, ticket, says, reason) : end({ refused: `The ticket ${ticket} has no checkout yet: start a run first.` })))
        })
      }))
