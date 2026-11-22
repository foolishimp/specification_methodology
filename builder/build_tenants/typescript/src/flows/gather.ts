/**
 * Gathering the facts of one checkout as it is now, for the algorithms: the
 * content identity of each asset (C1, through the git service), the branch's
 * ticket, at each node, and under the first vector's name, the verdict and the
 * answer recorded there with the identities each was given on, and the
 * checks of the nodes and of the ticket, each where `counts` says, in the
 * order `checkOrder` gives (CALCULUS L3). The check of the ticket's term is
 * worked out last, on what was read (REQ-METHOD-006). The ticket's identity is
 * read whole, and without its term lines (D141).
 *
 * Where the ticket changed since the user confirmed its induction, the change
 * is the user's unless the session bound to a stretch of the confirmed term
 * made it (REQ-FLOW-004): the last reading of the checkout, its record, was
 * bound to a stretch, and the ticket is as that reading found it, or a session
 * bound to the stretch was started after it and has not been judged (D165).
 * Only then is the text then confirmed read by its identity (C1), with the
 * identity of that text without its term. Taking the user's edit in from main
 * keeps the record bound to none (D174). An answer on the first vector is read
 * only where it names the branch's ticket: one a merge carried in from another
 * ticket, or one that names none, is no confirmation of this ticket, so no
 * algorithm and no packet reads it as one (REQ-FLOW-004, D200). The flows decide nothing here; they hand the
 * snapshot to the algorithms. Nothing is taken from the event log (guard
 * rail 3).
 *
 * The snapshot of a ticket's checkout is kept there, each time it is gathered,
 * as the record `show` reads in place of gathering (D74).
 *
 * @uses C1 C4 C7 C14 C5 C6 C17 H5
 * @is REQ-FLOW-003 REQ-FLOW-005 REQ-ALG-001 REQ-ALG-012 REQ-FLOW-004
 */
import { decide, each, end, repeat, using, type Round } from "../kit/calculus.js"
import { fieldsOf, withoutField } from "../kit/field_lines.js"
import { read } from "../kit/lossless_encoding.js"
import type { Identities } from "../kit/content_addressing.js"
import { MINUTES, pathsOf } from "../graph/terms.js"
import type { Given, Recorded, Snapshot } from "../algorithms/facts.js"
import { identity } from "../algorithms/identity.js"
import { takesPart } from "../algorithms/next.js"
import { checkOrder, composes, confirmedOn, counts, inducting, recordsOf, termOf, type Confirmed } from "../algorithms/passes.js"
import { apart } from "../algorithms/trespass.js"
import { declaredAt, placedOf } from "../algorithms/well_formed.js"
import { Checks, type Ran, type Site } from "../services/checks.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Questions, type Answer } from "../services/questions.js"
import type { Flow, Services } from "../services/services.js"
import { answerPath, at, boardOf, checkoutOf, foundPath, frameworkPlaces, givenPath, GivenShape, keep, laneOfTicket, LOCAL, lineOf, nodes, PLACES, placesOf, recordIn, ticketPath, VerdictShape, vectors, type Fault, type Workspace } from "./workspace.js"

/** One checkout: main's, or a ticket's with its ticket. */
export interface Here {
  readonly folder: string
  /** The line its commits go on: main, or the ticket's branch. */
  readonly line: string
  /** The branch's ticket, by its path in the checkout. */
  readonly ticket?: string
  /** The branch's ticket, by its name, which an answer on the first vector names (D200). */
  readonly name?: string
  /** The ticket's path on main, where it lies in another lane there than on the branch. */
  readonly onMain?: string
}

/**
 * A ticket's checkout, with the ticket where it lies on the branch: in the
 * active lane, or in the done lane where a run moved it there and was stopped
 * before the merge, or main was returned to a commit before it. On main the
 * ticket lies in the active lane.
 */
export const hereOf = (ws: Workspace, ticket: string): Flow<Here> => {
  const folder = checkoutOf(ws.root, ticket, ws.within)
  return decide(boardOf(folder), (board): Flow<Here> => {
    const lane = laneOfTicket(board, ticket) ?? "active"
    return end({ folder, line: lineOf(ticket), ticket: ticketPath(lane, ticket), name: ticket, ...(lane === "active" ? {} : { onMain: ticketPath("active", ticket) }) })
  })
}

/**
 * The identities of a checkout as it is now, from git's index of identities
 * there, which follows the files that changed (C1): of the whole checkout, of
 * each file and folder at `places`, and of the checkout beside the places
 * `aside`. Files git ignores are no part of them (REQ-ALG-001).
 */
export const identitiesIn = (folder: string, places: readonly string[], aside?: readonly string[]): Flow<Identities, Fault> =>
  using(Files, (files) =>
    using(Git, (git) => {
      const index = at(folder, PLACES.index)
      return decide(files.exists(index), (there): Flow<Identities, Fault> =>
        decide(there ? end(undefined) : files.makeFolder(at(folder, LOCAL)), () => git.identities(folder, index, places, !there, aside)))
    }))

const givenOf = (answer: { readonly says: "yes" | "no"; readonly on: Readonly<Record<string, string>> }, where: string): Given => ({
  says: answer.says,
  on: new Map(Object.entries(answer.on)),
  at: where
})

/** The answer on the first vector, where it names the branch's ticket: one on another ticket, or one that names none, is none of this ticket's (D200). */
const ownAnswer = (here: Here, answer: Answer | undefined): Answer | undefined =>
  answer !== undefined && here.name !== undefined && answer.ticket === here.name ? answer : undefined

/** The assets of a checkout now: the identities of the checkout, of each asset by its node's name and of each node's declaration (D168), and the ticket's text with the identity of that text without its term (D141). */
export interface Now {
  readonly tree: Identities
  readonly identities: ReadonlyMap<string, string>
  readonly written?: string
  readonly asked?: string
}

/**
 * The identity of each asset of a checkout now, by its node's name, with the
 * identities of the whole checkout and of each asset's files and the ticket
 * (C1), and the ticket without its term lines (H5); with `aside`, of the
 * checkout beside those places. Reading them runs no check.
 */
const assetsNow = (ws: Workspace, here: Here, aside?: readonly string[]): Flow<Now, Fault> =>
  using(Files, (files) =>
    using(Git, (git) => {
      const assets = nodes(ws).flatMap(pathsOf)
      return decide(identitiesIn(here.folder, here.ticket === undefined ? assets : [...assets, here.ticket], aside), (tree) =>
        decide(here.ticket === undefined ? end(undefined) : files.read(at(here.folder, here.ticket)), (written) =>
          decide(written === undefined ? end(undefined) : git.identityOfText(here.folder, withoutField(written, "term")), (asked) =>
            end({
              tree,
              // Beside each asset's identity, that of what each node declares of itself, read once with the graph (D168).
              identities: new Map([...nodes(ws).flatMap((node) => {
                const id = identity(node, tree.identities)
                return id === undefined ? [] : [[node.name, id] as const]
              }), ...ws.declared]),
              ...(written === undefined ? {} : { written }),
              ...(asked === undefined ? {} : { asked })
            }))))
    }))

/** The branch's ticket as the snapshot holds it, from its fields, with the identity of its text without its term (`asked`); the simplest ticket, or none on main, is "simplest". Its term is what the term it carries denotes (REQ-METHOD-006). */
const ticketOf = (ws: Workspace, here: Here, tree: Identities, fields: ReadonlyMap<string, string>, asked: string | undefined): Snapshot["ticket"] => {
  if (here.ticket === undefined || fields.get("simplest") === "yes") return "simplest"
  const enters = fields.get("enters")
  const term = termOf(ws.graph, fields.get("term"))
  return {
    path: here.ticket,
    identity: tree.identities.get(here.ticket) ?? "",
    ...(enters === undefined ? {} : { enters }),
    ...(term === undefined ? {} : { term }),
    ...(asked === undefined ? {} : { asked })
  }
}


/**
 * The checkout's identities and its ticket, as `gather` reads them, with no
 * record read and no check run: what a verdict or an answer is given on (D80,
 * D164). It reads no check result, so it does no check (CALCULUS L3).
 */
export const givenOn = (ws: Workspace, here: Here): Flow<Snapshot, Fault> =>
  decide(assetsNow(ws, here), ({ tree, identities, written, asked }): Flow<Snapshot, Fault> =>
    end({ identities, ticket: ticketOf(ws, here, tree, fieldsOf(written ?? ""), asked), vectors: new Map() }))

/** The reading of a checkout, `snapshot` of CALCULUS section 5; with `stepping`, `snapshot(v)` for a step on that vector. Its checks are done where `counts` says (L3). */
export const gather = (ws: Workspace, here: Here, stepping?: string): Flow<Snapshot, Fault> =>
  using(Files, (files) =>
    using(Checks, (checks) =>
      using(Questions, (questions) =>
        using(Git, (git) =>
          decide(assetsNow(ws, here, apart(ws.graph, frameworkPlaces(ws))), ({ tree, identities, written, asked }): Flow<Snapshot, Fault> => {
            const fields = fieldsOf(written ?? "")
            const first = ws.graph.graph.vectors.find((v) => v.first === true)
            const ticket = ticketOf(ws, here, tree, fields, asked)
            const bare: Snapshot = { identities, ticket, vectors: new Map() }
            return decide(ticket === "simplest" || first === undefined ? end(undefined) : questions.answerAt(at(here.folder, answerPath(first.name))), (written) => {
              const answer = ownAnswer(here, written)
              const on = answer === undefined || first === undefined ? undefined : confirmedOn(ws.graph, { ...bare, records: new Map([[first.name, { answer: givenOf(answer, answerPath(first.name)) }]]) })
              // Who changed the ticket since the user confirmed it: the session bound to a stretch, where the last reading was so bound and found the ticket as it is, or a session bound to it was started after that reading and not judged; otherwise the user (REQ-FLOW-004).
              return decide(on === undefined ? end(undefined) : recordIn(here.folder), (reading): Flow<Snapshot, Fault> => {
                const last = reading?.snapshot
                const bound = ticket !== "simplest" && last !== undefined && last.ticket !== "simplest" && last.ticket.inducting !== undefined &&
                  (last.ticket.inducting.bound === true || last.ticket.identity === ticket.identity)
                // The ticket as the user last confirmed its induction, read by its identity (C1, REQ-METHOD-006).
                return decide(on === undefined || !bound ? end(undefined) : git.textOf(here.folder, on), (confirmedText): Flow<Snapshot, Fault> =>
                decide(confirmedText === undefined ? end(undefined) : git.identityOfText(here.folder, withoutField(confirmedText, "term")), (confirmedAsked): Flow<Snapshot, Fault> => {
                const confirmed: Confirmed | undefined = confirmedText === undefined || confirmedAsked === undefined ? undefined : { fields: fieldsOf(confirmedText), asked: confirmedAsked }
                const places = placesOf(ws)
                // A check of an asset may run as long as a session of a vector that writes it.
                const siteOf = (place: string): Site => ({
                  checkout: here.folder,
                  main: ws.root,
                  tree,
                  ...(here.ticket === undefined ? {} : { ticket: here.ticket }),
                  ...(here.onMain === undefined ? {} : { ticketOnMain: here.onMain }),
                  places,
                  apart: apart(ws.graph, frameworkPlaces(ws)),
                  minutes: Math.max(0, ...vectors(ws).filter((v) => v.name === place || placedOf(ws.graph, v).writes.includes(place)).map((v) => v.minutes ?? MINUTES)) || MINUTES
                })
                // What is recorded at each node, and under the first vector's name: the acceptance the algorithms read (D164).
                const recordOf = (name: string): Flow<readonly [string, Recorded]> =>
                  decide(verdictPlaces(ws, name).length === 0 ? end(undefined) : verdictOf(here.folder, name, verdictPlaces(ws, name)), (verdict) =>
                    // Under the first vector's name, the answer read above, which is this ticket's alone; at a node, the node's (D164, D200).
                    decide(name === first?.name ? end(answer) : questions.answerAt(at(here.folder, answerPath(name))), (given) =>
                      end([name, { ...(verdict === undefined ? {} : { verdict }), ...(given === undefined ? {} : { answer: givenOf(given, answerPath(name)) }) }] as const)))
                const top = new Set(ws.graph.graph.vectors)
                const taking = vectors(ws).filter((v) => takesPart(ws.graph, v, bare, top.has(v)))
                const step = vectors(ws).find((v) => v.name === stepping)
                return decide(each([...nodes(ws).map((n) => n.name), ...(first === undefined ? [] : [first.name])], recordOf), (recorded): Flow<Snapshot, Fault> => {
                  const records = new Map(recorded.filter(([, r]) => r.verdict !== undefined || r.answer !== undefined))
                  const accepted: Snapshot = { ...bare, records }
                  const order = checkOrder(ws.graph, taking)
                  // The checks of each place in the order of the edges, each where `counts` says on what was read before it (CALCULUS L3).
                  type Done = readonly (readonly [string, Ran])[]
                  const checked = repeat<{ readonly i: number; readonly ran: Done }, Done, never, Services>({ i: 0, ran: [] }, ({ i, ran }): Flow<Round<{ readonly i: number; readonly ran: Done }, Done>> => {
                    const place = order[i]
                    if (place === undefined) return end({ leave: ran })
                    const now = counts(ws.graph, place, { ...accepted, checks: new Map(ran) }, step) ? declaredAt(ws.graph, place) : []
                    return decide(each(now, (c) => decide(checks.run(c, siteOf(place)), (r) => end([c.name, r] as const))), (more) => end({ again: { i: i + 1, ran: [...ran, ...more] } }))
                  }, { rounds: order.length + 1, leave: (c) => c.ran })
                  return decide(checked, (ran) =>
                  decide(each(taking, (v) => decide(files.exists(at(here.folder, foundPath(v.name))), (there) => end([v.name, there ? { found: foundPath(v.name) } : {}] as const))), (found): Flow<Snapshot, Fault> => {
                  const facts: Snapshot = { ...accepted, checks: new Map(ran), vectors: new Map(found) }
                  // The stretch an induction is bound to, where the run has reached an induction entry (REQ-METHOD-006).
                  const stretch = ticket === "simplest" ? undefined : inducting(ws.graph, fields, facts, confirmed)
                  const read: Snapshot = ticket === "simplest" || stretch === undefined ? facts : { ...facts, ticket: { ...ticket, inducting: stretch } }
                  // The first vector's outcome beside the ticket's checks: the ticket's term is well formed on the checkout as read.
                  const snapshot: Snapshot = ticket === "simplest"
                    ? read
                    : { ...read, vectors: new Map([...read.vectors].map(([name, f]) => [name, name === first?.name ? { ...f, composes: composes(ws.graph, fields, read, confirmed) } : f])) }
                  return decide(here.ticket === undefined ? end(undefined) : keep(here.folder, snapshot), () =>
                    end(snapshot))
                  }))
                })
              }))
              })
            })
          })))))

/** The places a verdict recorded at `record` may be read from: the verdict of each vector that records one there (D164). */
const verdictPlaces = (ws: Workspace, record: string): readonly string[] =>
  vectors(ws).flatMap((w) => (w.evaluation !== undefined && recordsOf(ws.graph, w, "evaluation").includes(record) ? [w.evaluation.verdict] : []))

/** The verdict an evaluating session wrote, recorded at `record`, at the place the framework wrote it was given from, with the identities it was given on. */
const verdictOf = (folder: string, record: string, places: readonly string[]): Flow<Given | undefined> =>
  using(Files, (files) =>
    decide(files.read(at(folder, givenPath(record))), (givenText): Flow<Given | undefined> => {
      const given = givenText === undefined ? undefined : read(GivenShape, givenText)
      if (given === undefined || "refused" in given || !places.includes(given.value.verdict)) return end(undefined)
      const place = given.value.verdict
      return decide(files.read(at(folder, place)), (verdictText): Flow<Given | undefined> => {
        const verdict = verdictText === undefined ? undefined : read(VerdictShape, verdictText)
        if (verdict === undefined || "refused" in verdict) return end(undefined)
        return end({ says: verdict.value.verdict, on: new Map(Object.entries(given.value.on)), at: place })
      })
    }))
