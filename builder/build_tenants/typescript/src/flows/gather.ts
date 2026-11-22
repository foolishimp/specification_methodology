/**
 * Gathering the facts of one checkout as it is now, for the algorithms: the
 * content identity of each asset (C1, through the git service), the branch's
 * ticket, at each node, and under the first vector's name, the verdict and the
 * answer recorded there with the identities each was given on, and for each
 * vector that takes part its checks, as CALCULUS L3 lets. The check of the ticket's term is worked out last, on what was read
 * (REQ-METHOD-006). The ticket's identity is read whole, and without its term
 * lines (D141).
 *
 * Where the ticket changed since the user confirmed its induction, the change
 * is the user's unless the session bound to a stretch of the confirmed term
 * made it (REQ-FLOW-004): the last reading of the checkout, its record, was
 * bound to a stretch, and the ticket is as that reading found it, or a session
 * bound to the stretch was started after it and has not been judged (D165).
 * Only then is the text then confirmed read by its identity (C1), with the
 * identity of that text without its term. Taking the user's edit in from main
 * keeps the record bound to none (D174). The flows decide nothing here; they hand the
 * snapshot to the algorithms. Nothing is taken from the event log (guard
 * rail 3).
 *
 * The snapshot of a ticket's checkout is kept there, each time it is gathered,
 * as the record `show` reads in place of gathering (D74).
 *
 * @uses C1 C3 C4 C14 C5 C6 C17 H5
 * @is REQ-FLOW-003 REQ-FLOW-005 REQ-ALG-001 REQ-ALG-012
 */
import { decide, each, end, using } from "../kit/calculus.js"
import { fieldsOf, withoutField } from "../kit/field_lines.js"
import { all } from "../kit/three_valued.js"
import { read } from "../kit/lossless_encoding.js"
import type { Identities } from "../kit/content_addressing.js"
import { MINUTES, pathsOf, type Vector } from "../graph/terms.js"
import type { Given, Recorded, Snapshot, VectorFacts } from "../algorithms/facts.js"
import { identity } from "../algorithms/identity.js"
import { takesPart } from "../algorithms/next.js"
import { composes, confirmedOn, inducting, recordsOf, restsUnaccepted, termOf, type Confirmed } from "../algorithms/passes.js"
import { placedOf } from "../algorithms/well_formed.js"
import { Checks, type Ran, type Site } from "../services/checks.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Questions } from "../services/questions.js"
import type { Flow } from "../services/services.js"
import { answerPath, at, boardOf, checkoutOf, foundPath, givenPath, GivenShape, keep, laneOfTicket, LOCAL, lineOf, nodes, PLACES, placesOf, recordIn, ticketPath, VerdictShape, vectors, type Fault, type Workspace } from "./workspace.js"

/** One checkout: main's, or a ticket's with its ticket. */
export interface Here {
  readonly folder: string
  /** The line its commits go on: main, or the ticket's branch. */
  readonly line: string
  /** The branch's ticket, by its path in the checkout. */
  readonly ticket?: string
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
  const folder = checkoutOf(ws.root, ticket)
  return decide(boardOf(folder), (board): Flow<Here> => {
    const lane = laneOfTicket(board, ticket) ?? "active"
    return end({ folder, line: lineOf(ticket), ticket: ticketPath(lane, ticket), ...(lane === "active" ? {} : { onMain: ticketPath("active", ticket) }) })
  })
}

export interface Gathered {
  readonly snapshot: Snapshot
  readonly tree: Identities
  /** What each check of each vector found, by vector. */
  readonly ran: ReadonlyMap<string, readonly (readonly [string, Ran])[]>
}

/**
 * The identities of a checkout as it is now, from git's index of identities
 * there, which follows the files that changed (C1): of the whole checkout, and
 * of each file and folder at `places`. Files git ignores are no part of them
 * (REQ-ALG-001).
 */
export const identitiesIn = (folder: string, places: readonly string[]): Flow<Identities, Fault> =>
  using(Files, (files) =>
    using(Git, (git) => {
      const index = at(folder, PLACES.index)
      return decide(files.exists(index), (there): Flow<Identities, Fault> =>
        decide(there ? end(undefined) : files.makeFolder(at(folder, LOCAL)), () => git.identities(folder, index, places, !there)))
    }))

const givenOf = (answer: { readonly says: "yes" | "no"; readonly on: Readonly<Record<string, string>> }, where: string): Given => ({
  says: answer.says,
  on: new Map(Object.entries(answer.on)),
  at: where
})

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
 * (C1), and the ticket without its term lines (H5). Reading them runs no
 * check: `gather` reads them so, and the answer reads them alone (D80).
 */
export const assetsNow = (ws: Workspace, here: Here): Flow<Now, Fault> =>
  using(Files, (files) =>
    using(Git, (git) => {
      const assets = nodes(ws).flatMap(pathsOf)
      return decide(identitiesIn(here.folder, here.ticket === undefined ? assets : [...assets, here.ticket]), (tree) =>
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

/** One vector's facts, as `gather` reads them, and what each of its checks found. */
interface Read {
  readonly name: string
  readonly facts: VectorFacts
  readonly results: readonly (readonly [string, Ran])[]
}

/**
 * The checkout's identities and its ticket, as `gather` reads them, with no
 * record read and no check run: what a verdict is given on (D164). It reads
 * no check result, so it does no check (CALCULUS L3).
 */
export const givenOn = (ws: Workspace, here: Here): Flow<Snapshot, Fault> =>
  decide(assetsNow(ws, here), ({ tree, identities, written, asked }): Flow<Snapshot, Fault> =>
    end({ identities, ticket: ticketOf(ws, here, tree, fieldsOf(written ?? ""), asked), vectors: new Map() }))

/** The reading of a checkout, `snapshot` of CALCULUS section 5; with `stepping`, `snapshot(v)` for a step on that vector. Its checks are done as L3 lets. */
export const gather = (ws: Workspace, here: Here, stepping?: string): Flow<Gathered, Fault> =>
  using(Files, (files) =>
    using(Checks, (checks) =>
      using(Questions, (questions) =>
        using(Git, (git) =>
          decide(assetsNow(ws, here), ({ tree, identities, written, asked }): Flow<Gathered, Fault> => {
            const fields = fieldsOf(written ?? "")
            const first = ws.graph.graph.vectors.find((v) => v.first === true)
            const ticket = ticketOf(ws, here, tree, fields, asked)
            const bare: Snapshot = { identities, ticket, vectors: new Map() }
            return decide(ticket === "simplest" || first === undefined ? end(undefined) : questions.answerAt(at(here.folder, answerPath(first.name))), (answer) => {
              const on = answer === undefined || first === undefined ? undefined : confirmedOn(ws.graph, { ...bare, records: new Map([[first.name, { answer: givenOf(answer, answerPath(first.name)) }]]) })
              // Who changed the ticket since the user confirmed it: the session bound to a stretch, where the last reading was so bound and found the ticket as it is, or a session bound to it was started after that reading and not judged; otherwise the user (REQ-FLOW-004).
              return decide(on === undefined ? end(undefined) : recordIn(here.folder), (reading): Flow<Gathered, Fault> => {
                const last = reading?.snapshot
                const bound = ticket !== "simplest" && last !== undefined && last.ticket !== "simplest" && last.ticket.inducting !== undefined &&
                  (last.ticket.inducting.bound === true || last.ticket.identity === ticket.identity)
                // The ticket as the user last confirmed its induction, read by its identity (C1, REQ-METHOD-006).
                return decide(on === undefined || !bound ? end(undefined) : git.textOf(here.folder, on), (confirmedText): Flow<Gathered, Fault> =>
                decide(confirmedText === undefined ? end(undefined) : git.identityOfText(here.folder, withoutField(confirmedText, "term")), (confirmedAsked): Flow<Gathered, Fault> => {
                const confirmed: Confirmed | undefined = confirmedText === undefined || confirmedAsked === undefined ? undefined : { fields: fieldsOf(confirmedText), asked: confirmedAsked }
                const places = placesOf(ws)
                const factsOf = (v: Vector, run: boolean): Flow<Read> => {
                  const site: Site = {
                    checkout: here.folder,
                    main: ws.root,
                    tree,
                    asset: v.first === true ? (here.ticket === undefined ? [] : [[here.ticket]]) : placedOf(ws.graph, v).writes.map((n) => places.get(n) ?? []),
                    ...(here.ticket === undefined ? {} : { ticket: here.ticket }),
                    ...(here.onMain === undefined ? {} : { ticketOnMain: here.onMain }),
                    places,
                    minutes: v.minutes ?? MINUTES
                  }
                  return decide(each(run ? v.checks : [], (c) => decide(checks.run(c, site), (r) => end([c.name, r] as const))), (results) =>
                    decide(files.exists(at(here.folder, foundPath(v.name))), (foundThere) =>
                      end({
                        name: v.name,
                        results,
                        facts: {
                          checks: new Map(results.map(([name, r]) => [name, { result: r.result, found: r.found }])),
                          ...(foundThere ? { found: foundPath(v.name) } : {})
                        }
                      })))
                }
                // What is recorded at each node, and under the first vector's name: the acceptance the algorithms read (D164).
                const recordOf = (name: string): Flow<readonly [string, Recorded]> =>
                  decide(verdictPlaces(ws, name).length === 0 ? end(undefined) : verdictOf(here.folder, name, verdictPlaces(ws, name)), (verdict) =>
                    decide(questions.answerAt(at(here.folder, answerPath(name))), (given) =>
                      end([name, { ...(verdict === undefined ? {} : { verdict }), ...(given === undefined ? {} : { answer: givenOf(given, answerPath(name)) }) }] as const)))
                const top = new Set(ws.graph.graph.vectors)
                return decide(each([...nodes(ws).map((n) => n.name), ...(first === undefined ? [] : [first.name])], recordOf), (recorded): Flow<Gathered, Fault> => {
                  const records = new Map(recorded.filter(([, r]) => r.verdict !== undefined || r.answer !== undefined))
                  // The term of `passes` that reads records alone is read first; a vector's checks are done where it says yes, or for its own step (CALCULUS L3, section 5).
                  const accepted: Snapshot = { ...bare, records }
                  const runs = (v: Vector): boolean => v.name === stepping || all(restsUnaccepted(ws.graph, v, accepted).map((o) => o.result)) === "yes"
                  return decide(each(vectors(ws).filter((v) => takesPart(ws.graph, v, bare, top.has(v))), (v) => factsOf(v, runs(v))), (gathered): Flow<Gathered, Fault> => {
                  const facts: Snapshot = { ...accepted, vectors: new Map(gathered.map((g) => [g.name, g.facts])) }
                  // The stretch an induction is bound to, where the run has reached an induction entry (REQ-METHOD-006).
                  const stretch = ticket === "simplest" ? undefined : inducting(ws.graph, fields, facts, confirmed)
                  const read: Snapshot = ticket === "simplest" || stretch === undefined ? facts : { ...facts, ticket: { ...ticket, inducting: stretch } }
                  // The first vector's outcome beside its declared checks: the ticket's term is well formed on the checkout as read.
                  const snapshot: Snapshot = ticket === "simplest"
                    ? read
                    : { ...read, vectors: new Map([...read.vectors].map(([name, f]) => [name, name === first?.name ? { ...f, composes: composes(ws.graph, fields, read, confirmed) } : f])) }
                  return decide(here.ticket === undefined ? end(undefined) : keep(here.folder, snapshot), () =>
                    end({ snapshot, tree, ran: new Map(gathered.map((g) => [g.name, g.results])) }))
                  })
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
