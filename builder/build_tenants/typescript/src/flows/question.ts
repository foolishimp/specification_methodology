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
 * For small work the answer on the requirements is also written as the answer
 * of each needed vector whose decision was not asked (REQ-METHOD-003; D28).
 *
 * @uses C1 C2 C3 C4 C14 C5 C6 C7 H5
 * @is REQ-FLOW-006 REQ-METHOD-003
 */
import * as Effect from "effect/Effect"
import { fieldsOf } from "../kit/field_lines.js"
import { difference, isEmpty } from "../kit/map_difference.js"
import { pathsOf, type Vector } from "../graph/terms.js"
import { factsOf, type Given, type Snapshot } from "../algorithms/facts.js"
import { identityNow, standingKeys } from "../algorithms/passes.js"
import { asking } from "../algorithms/stands.js"
import { Files } from "../services/files.js"
import { Hold } from "../services/hold.js"
import { Questions, type Answer } from "../services/questions.js"
import type { Flow } from "../services/services.js"
import { committed } from "./commit.js"
import { note } from "./events.js"
import { assetsNow, hereOf } from "./gather.js"
import { answerPath, at, boardOf, checkoutOf, holdOf, keep, nodes, recordIn, seenFrom, vectors, type Fault, type Workspace } from "./workspace.js"

/**
 * The question, in plain words: what is being decided, what it rests on and
 * what follows from each answer. The work on a ticket lies in its checkout,
 * so where `checkout` names the ticket each path is given from the
 * workspace's folder, as the user opens it.
 */
export function questionFor(ws: Workspace, v: Vector, s: Snapshot, ticketText: string, checkout?: string): string {
  const places = new Map(nodes(ws).map((n) => [n.name, { ...n, place: pathsOf(n).map((p) => seenFrom(checkout, p)).join(", ") }]))
  const ticket = s.ticket === "simplest" ? undefined : s.ticket
  if (v.first === true) {
    const f = fieldsOf(ticketText)
    return [
      `Is the ticket placed as you want it? Its file is ${ticket === undefined ? "the ticket" : seenFrom(checkout, ticket.path)}.`,
      `It says it is of kind ${f.get("kind") ?? "not given"} and class ${f.get("class") ?? "not given"}, that the work enters at ${f.get("enters") ?? "no node"}, and that it is ${f.get("small") === "yes" ? "small work, whose whole specification you accept in one decision" : "not small work"}.`,
      "It rests on your words in the ticket, which are kept as you wrote them.",
      `Yes: the work enters the graph at ${f.get("enters") ?? "that node"} and is built from there.`,
      "No: give your reason; the ticket is placed again, and the session is told where your reason is kept."
    ].join("\n")
  }
  const node = v.produces === undefined ? undefined : places.get(v.produces)
  const rests = v.needs.map((n) => `${n} at ${places.get(n)?.place ?? n}`)
  return [
    `Do you accept ${node?.name ?? v.name} at ${node?.place ?? "its place"}, as it now stands?`,
    `It is to be what the graph says of it: it ${node?.state ?? "is as the vector declares"}.`,
    rests.length === 0 ? "It rests on the ticket." : `It rests on ${rests.join(", ")}.`,
    "Yes: the run goes on from here when you start it again.",
    `No: give your reason; ${node?.name ?? "the asset"} is written again, and the session is told where your reason is kept.`
  ].join("\n")
}

/** The vectors whose answer this answer is also written as: the producers of what it needs, whose decision was not asked. */
function alsoGivenOn(ws: Workspace, v: Vector, s: Snapshot): readonly Vector[] {
  return vectors(ws).filter((w) =>
    w.produces !== undefined && v.needs.includes(w.produces) && w.decision?.when !== undefined && factsOf(s, w.name).asks === "no"
  )
}

const onOf = (v: Vector, s: Snapshot): Record<string, string> => {
  const on: Record<string, string> = {}
  for (const key of standingKeys(v, s)) {
    const id = identityNow(key, s)
    if (id !== undefined) on[key] = id
  }
  return on
}

export type Answered =
  | { readonly answered: string; readonly vector: string; readonly says: "yes" | "no"; readonly paths: readonly string[] }
  | { readonly refused: string }

/** The identities at the standing keys of each of the vectors, in one snapshot, by key. */
const atKeys = (vs: readonly Vector[], keysFrom: Snapshot, s: Snapshot): ReadonlyMap<string, string> =>
  new Map(vs.flatMap((w) => standingKeys(w, keysFrom)).flatMap((key) => {
    const id = identityNow(key, s)
    return id === undefined ? [] : [[key, id] as const]
  }))

/**
 * Writes the user's answer to the question the ticket waits on, in its
 * checkout, and commits it on its branch. It runs no check (D80): the question
 * is the one the record of the last run's gathering asks, and the answer is
 * written only where the identities now, at the standing keys of each vector
 * it is written for, are those the record holds (C2). Otherwise it is refused,
 * since the workspace is right where the two disagree. After the commit the
 * record is written again with the answer added.
 */
export const answer = (ws: Workspace, says: "yes" | "no", reason: string | undefined, named: string | undefined): Flow<Answered, Fault> =>
  Effect.gen(function*() {
    const files = yield* Files
    if (says === "no" && (reason === undefined || reason.trim() === "")) return { refused: "An answer of no comes with your reason. Give it with --reason." }
    const board = yield* boardOf(ws.root)
    const active = board.active.filter((t) => named === undefined || t.name === named)
    const ticket = active[0]?.name
    if (ticket === undefined) return { refused: named === undefined ? "No ticket is active, so nothing is asked." : `The ticket ${named} is not active, so nothing is asked of it.` }
    const checkout = checkoutOf(ws.root, ticket)
    if (!(yield* files.exists(checkout))) return { refused: `The ticket ${ticket} has no checkout yet: start a run first.` }
    const held = yield* (yield* Hold).holding(holdOf(ws.root, ticket), Effect.gen(function*() {
      const notAsked = { refused: `Nothing is asked on the ticket ${ticket} as it now stands. Start a run, and you are asked again.` } satisfies Answered
      const here = yield* hereOf(ws, ticket)
      // What the run last found, read from the workspace within this term (L4).
      const record = yield* recordIn(here.folder)
      const v = record === undefined ? undefined : asking(ws.graph, record)
      if (record === undefined || v === undefined) return notAsked
      const all = [v, ...alsoGivenOn(ws, v, record)]
      const read = yield* assetsNow(ws, here)
      const now: Snapshot = {
        ...record,
        identities: read.identities,
        ticket: record.ticket === "simplest" ? "simplest" : { ...record.ticket, identity: read.tree.identities.get(record.ticket.path) ?? "" }
      }
      if (!isEmpty(difference(atKeys(all, record, record), atKeys(all, record, now)))) return notAsked

      const questions = yield* Questions
      const paths: string[] = []
      const given = new Map<string, Given>()
      for (const w of all) {
        const on = onOf(w, now)
        yield* questions.answer(at(checkout, answerPath(w.name)), { says, ...(reason === undefined ? {} : { reason }), on } satisfies Answer)
        paths.push(answerPath(w.name))
        given.set(w.name, { says, on: new Map(Object.entries(on)), at: answerPath(w.name) })
        yield* note(ws.root, { event: "answer written", ticket, vector: w.name, result: says, path: answerPath(w.name) })
      }
      const commit = yield* committed({ folder: checkout, line: here.line }, `answer: ${says} to ${v.name}`, paths)
      if (commit !== undefined) yield* note(ws.root, { event: "commit made", ticket, vector: v.name, commit, why: "the user's answer" })
      // The record is written again with the answer added, so `show` reads it as standing (D80); the check results stay those the run found.
      const vectorsNow = new Map(record.vectors)
      for (const [name, g] of given) vectorsNow.set(name, { ...factsOf(record, name), answer: g })
      yield* keep(here.folder, { ...record, vectors: vectorsNow })
      // The user is asked only when every other outcome passes, so an answer of yes closes the vector.
      if (says === "yes") yield* note(ws.root, { event: "vector closed", ticket, vector: v.name, why: "the user accepted it, and its other checks pass" })
      return { answered: ticket, vector: v.name, says, paths } satisfies Answered
    }))
    return held === "held" ? { refused: `A run is at work on the ticket ${ticket}. Answer when it has ended.` } : held.done
  })
