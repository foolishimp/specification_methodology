/**
 * A run (REQ-FLOW-003): it works on one ticket and goes on without the user
 * until it ends, in exactly one of four ways, which are its typed results:
 * the work is done, it waits for the user, it has stopped, or it was refused
 * before any step.
 *
 * Where the settings record no release of this product, or one that is not
 * what is running, the run is refused first, and commits nothing
 * (REQ-FLOW-010). Then a graph that is not `well_formed` is refused. Then,
 * for each active ticket no live run holds: where a cut-off run left its hold,
 * or a process the framework knows to be of a session on it is alive, every
 * process it knows to be of that session is ended, and the log holds how many;
 * where one is still alive after that, or, where a cut-off run left its hold,
 * a process it cannot place started after that run did, the run is refused,
 * naming each; where it cannot read the process table, it ends nothing and the
 * run is refused (D215, D223). Then what is not yet committed on main is
 * committed. `take_up` gives the ticket; the run holds it (C11),
 * pulls it if it lies in the backlog, and takes main into its branch (C13).
 * It asks the method's manager, once, where the method release the
 * definition file selects is installed, for the sessions' packets (D89).
 * Then, in the ticket's checkout, the steps are made on the governing graph
 * (`steps`, under C9). When no vector may run, `done` holds, for `next` and
 * `done` read one snapshot over the vectors that take part, and the ticket is
 * merged (CALCULUS section 5, round). The run
 * reads the workspace and never the event log; where the log is missing it
 * says so and starts one.
 *
 * At its outermost bound a run turns every fault it meets into an ending, so
 * its type fails with nothing (D75): refused where no step has started, and
 * stopped, naming the step's vector, where one has. The why says what failed
 * and what the user does next, and the ending is logged as every other is;
 * where the fault is in writing the log, the log holds nothing of it. Where
 * the fault is in writing `run ended`, the run keeps the ending it reached,
 * since the log changes no decision, and says the log could not be written.
 *
 * Every ending of a run in which a session failed names where what that
 * session printed is kept (D81).
 *
 * The run is the terms `run` and `closing` of the calculus page (section 5):
 * `open`, the log read and `run started`, decided on by their outcome; then
 * `run'`, decided on by its outcome; then `run ended`, decided on by its
 * outcome. The round of `build` is a `repeat` bounded by the run's limit of
 * minutes, read before it goes again. Every entry the run adds names it by its
 * id.
 *
 * @uses C3 C4 C5 C6 C8 C9 C11 C13 C14 C16 C17
 * @is REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005 REQ-FLOW-008 REQ-FLOW-010
 */
import type { Release } from "../algorithms/brief.js"
import { done } from "../algorithms/done.js"
import type { Board } from "../algorithms/facts.js"
import { take_up, type TakeUp } from "../algorithms/take_up.js"
import { decide, each, end, held, outcome, repeat, sequence, using, type Round } from "../kit/calculus.js"
import { now } from "../kit/clock.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Hold, type Sought } from "../services/hold.js"
import type { Flow, Services } from "../services/services.js"
import { commitOf, committed } from "./commit.js"
import { logFound, note } from "./events.js"
import { gather, hereOf } from "./gather.js"
import { cannotTell, changedQuestion, compare, keptFor, settle } from "./changed.js"
import { mergeIntoMain, takeMainIn } from "./merge.js"
import { faultEnding, minutesReached, steps, type Ending, type RunState } from "./step.js"
import { move, writeSimplest } from "./ticket.js"
import { at, boardOf, builds, checkoutOf, checkoutPlace, checkoutTop, holdOf, laneOfTicket, lineOf, markOf, open, openWorkspace, PLACES, recordedIn, releaseWords, running, seenFrom, ticketPath, type Fault, type Opened, type Workspace } from "./workspace.js"

/** The limit on active tickets while REQ-FLOW-009 is not in force (REQ-PARAM-001). */
const LIMIT = 1

export type { Ending }

export interface Ran {
  readonly ending: Ending
  /** Said when the event log was not found and a new one was started. */
  readonly logStarted: boolean
  /** Said when the run's `run ended` could not be written to the event log; the run keeps the ending it reached (D75). */
  readonly logUnwritten?: true
  /** Where what each session that failed in this run printed is kept, from the workspace's folder, once each; its ending names them (D81). */
  readonly printed: readonly string[]
  /** What changed among the branches, tags and stash, and outside the workspace's folder, while a session worked, or that the run cannot tell, in its words (D228). */
  readonly noted?: readonly string[]
}

/** What the command `run` gives: why `open` refused it, or how the run ended. */
export type RunGiven = Ran | Exclude<Opened, { readonly root: string }>

/** How `run'` ended, with the places of what failed sessions printed. */
interface Built {
  readonly ending: Ending
  readonly printed: readonly string[]
  readonly noted?: readonly string[]
}

const built = (ending: Ending, printed?: readonly string[], noted?: readonly string[]): Built => ({ ending, printed: printed ?? [], ...(noted === undefined || noted.length === 0 ? {} : { noted }) })

/** The run's words on what it cannot tell, before those of its ending (D228). */
const withSaid = (said: readonly string[], f: Flow<Built, Fault>): Flow<Built, Fault> =>
  said.length === 0 ? f : decide(f, (b) => end({ ...b, noted: [...said, ...(b.noted ?? [])] }))

/** What the ticket and the run are, read in the terms that enclose `build`, with the method release once the run has found where it is installed (D89). */
interface Building {
  readonly ws: Workspace
  readonly ticket: string
  readonly run: string
  readonly checkout: string
  readonly release?: Release
}

/** The method release the definition file selects, with where its manager keeps it, where it says (D89). Where it cannot say, the release is named by its identity alone. */
const releaseOf = (ws: Workspace): Flow<Release | undefined> => {
  const release = ws.release
  if (release === undefined) return end(undefined)
  return using(Files, (files) => decide(files.methodAt(release.uri, ws.root), (path) => end(path === undefined ? release : { ...release, path })))
}

/** `take-in`: main taken into the ticket's branch, and the ticket read in the active lane on main; the ending where either stops the run. */
const takeIn = (b: Building): Flow<Ending | undefined, Fault> =>
  decide(takeMainIn(b.ws, b.checkout, b.ticket, b.run), (taken): Flow<Ending | undefined, Fault> =>
    "stopped" in taken
      ? end({ ending: "stopped", ticket: b.ticket, why: taken.stopped, ...(taken.files === undefined ? {} : { files: taken.files }) })
      : decide(boardOf(b.ws.root), (board) =>
        end(laneOfTicket(board, b.ticket) !== "active" ? { ending: "stopped", ticket: b.ticket, why: `the ticket ${b.ticket} no longer lies in the active lane on main` } : undefined)))

/** One round of `build`: the steps on the governing graph, until none may run, where `done` holds; main taken in again where it moved, or the ticket merged. */
const round = (b: Building, here: Parameters<typeof steps>[0]["here"]) => (state: RunState): Flow<Round<RunState, Built>> =>
  decide(steps({ ws: b.ws, here, ticket: b.ticket, run: b.run, ...(b.release === undefined ? {} : { release: b.release }) }, b.ws.graph.graph, state), ({ traversed, state: after }): Flow<Round<RunState, Built>> => {
    if ("ended" in traversed) return end({ leave: built(traversed.ended, after.failed, after.noted) })
    const merging: Flow<Round<RunState, Built>, Fault> = using(Git, (git) =>
      decide(git.holdsAll(b.checkout, b.ws.main), (holds): Flow<Round<RunState, Built>, Fault> =>
        !holds
          ? decide(takeIn(b), (stopped) => end(stopped === undefined ? { again: after } : { leave: built(stopped, after.failed, after.noted) }))
          : decide(mergeIntoMain(b.ws, b.checkout, b.ticket, b.run), (m) =>
            end({
              leave: built(
                "stopped" in m ? { ending: "stopped", ticket: b.ticket, why: m.stopped, ...(m.files === undefined ? {} : { files: m.files }) } : { ending: "done", ticket: b.ticket, merged: m.merged },
                after.failed,
                after.noted
              )
            }))))
    return decide(outcome(merging), (o) => end("fault" in o ? { leave: built(faultEnding(b.ws.root, o.fault, b.ticket, after.vector), after.failed) } : o.value))
  })

/** `build(t)`: the ticket held, pulled where it lies in the backlog, its checkout made, what an interrupted step left committed, main taken in, and the rounds. */
const build = (ws: Workspace, ticket: string, lane: "active" | "backlog", run: string): Flow<Built, Fault> => {
  const checkout = checkoutOf(ws.root, ticket, ws.within)
  const b: Building = { ws, ticket, run, checkout }
  const inHold: Flow<Built, Fault> = using(Git, (git) =>
    sequence(
      lane === "backlog" ? sequence(move(ws, ws.root, ticket, "backlog", "active", run), note(ws.root, { event: "ticket pulled", run, ticket })) : end(undefined),
      git.checkoutOf(ws.root, lineOf(ticket), ws.main, at(ws.root, checkoutTop(ticket))),
      // What an interrupted step left in the checkout is the result of that step: it is committed, not changed.
      // A merge git could not make is the user's to resolve: the run stays stopped, and commits nothing, until they have.
      decide(commitOf({ folder: checkout, line: lineOf(ticket) }, "the result of an interrupted step"), (left): Flow<Built, Fault> => {
        if ("unresolved" in left) {
          const { unresolved } = left
          return end(built({
            ending: "stopped",
            ticket,
            why: `git could not merge ${unresolved.join(", ")}, and the merge is not resolved. Resolve ${unresolved.length === 1 ? "it" : "them"} in the ticket's checkout, ${checkoutPlace(ticket, ws.within)}, and commit there`,
            files: unresolved.map((f) => `${checkoutPlace(ticket, ws.within)}/${f}`)
          }))
        }
        return sequence(
          left.commit === undefined ? end(undefined) : note(ws.root, { event: "commit made", run, ticket, commit: left.commit, why: "what an interrupted step left" }),
          decide(takeIn(b), (stopped): Flow<Built, Fault> =>
            stopped !== undefined
              ? end(built(stopped))
              : decide(hereOf(ws, ticket), (here) => decide(releaseOf(ws), (release) => {
                const state: RunState = { attempts: new Map(), began: now().millis, sessions: 0, failed: [] }
                return repeat<RunState, Built, never, Services>(state, round({ ...b, ...(release === undefined ? {} : { release }) }, here), {
                  reached: (st) => minutesReached(ws, st) !== undefined,
                  leave: (st) => built({ ending: "stopped", ticket, ...(st.vector === undefined ? {} : { vector: st.vector }), why: minutesReached(ws, st) ?? "" }, st.failed)
                })
              })))
        )
      })
    ))
  // A hold left by a run whose process ended says that run was cut off, with any session it started that neither returned nor failed (REQ-FLOW-007). On an active ticket, `run'` has noted it and taken that hold already (D232); so this finds one the start of the run did not see.
  return using(Hold, (hold) =>
    decide(hold.left(holdOf(ws.root, ticket)), (left) =>
      sequence(
        left !== undefined ? note(ws.root, { event: "run cut off", run: b.run, ticket, why: "this run found the hold the cut-off run left; a session it started that neither returned nor failed was cut off with it" }) : end(undefined),
        decide(held(hold, holdOf(ws.root, ticket), inHold), (h) => end("done" in h ? h.done : built({ ending: "refused", why: "held", holds: [{ file: holdOf(ws.root, ticket), ...(h.heldBy === undefined ? {} : { by: h.heldBy }) }] }))))))
}

/**
 * The release check of `run'` (REQ-FLOW-010): the record the settings on main
 * hold, as it stands, and what is running, from the manifest at the place the
 * library gives. The ending where the record is not there or is not what is
 * running; nothing where it is.
 */
const releaseRefused = (root: string, manifest: string): Flow<Ending | undefined> =>
  using(Files, (files) =>
    decide(files.read(at(root, PLACES.settings)), (settings) =>
      decide(running(manifest), (now) => {
        const recorded = recordedIn(settings ?? "")
        return end(builds(recorded, now) ? undefined : { ending: "refused", why: "release", release: { recorded, running: now } })
      })))

/** `run'`: refused where the release recorded is not what is running; then main read and judged, what the user left on main committed where no run holds a ticket, the ticket taken up, and built. */
const runOn = (root: string, main: string, within: string, named: string | undefined, run: string, manifest: string): Flow<Built, Fault> =>
  decide(releaseRefused(root, manifest), (refused): Flow<Built, Fault> => refused !== undefined ? end(built(refused)) : runOnMain(root, main, within, named, run))

/** `run'` past the release check: main read and judged, what the user left on main committed where no run holds a ticket, the ticket taken up, and built. */
const runOnMain = (root: string, main: string, within: string, named: string | undefined, run: string): Flow<Built, Fault> =>
  decide(openWorkspace(root, main, within), (opened): Flow<Built, Fault> => {
    if ("refused" in opened) {
      return end(built({ ending: "refused", why: opened.refused.some((r) => r.where === ".stdo-builder") ? "not set up" : "not well formed", reasons: opened.refused }))
    }
    const ws = opened
    return using(Hold, (hold) => {
      const holdsNow = (board: Board) => hold.held(board.active.map((t) => holdOf(root, t.name)))
      const heldNow = (board: Board): Flow<readonly string[]> =>
        decide(holdsNow(board), (files) => end(board.active.filter((t) => files.some((f) => f.file === holdOf(root, t.name))).map((t) => t.name)))
      // Before anything else on an active ticket no live run holds: where a run cut off on it left its hold, or a process the framework knows to be of a session on it is alive, every process it knows to be of that session is ended, and the log holds how many; where one is still alive after that, or, where a run was cut off, a process it cannot place started after that run did, nothing is started; where it cannot read the process table, it ends nothing and starts nothing. Each refuses the run, naming what it found (REQ-FLOW-003 step 1, REQ-FLOW-005, D215, D223).
      type Found = { readonly cannot: string } | { readonly alive: string } | undefined
      const seen = (t: string): string => seenFrom(undefined, holdOf(root, t).slice(root.length + 1), "")
      const leftOver: Flow<Ending | undefined, Fault> = decide(boardOf(root), (board) =>
        decide(each(board.active.map((t) => t.name), (t): Flow<Found, Fault> =>
          decide(hold.held([holdOf(root, t)]), (holders): Flow<Found, Fault> =>
            holders.length > 0 ? end(undefined) : decide(hold.left(holdOf(root, t)), (left): Flow<Found, Fault> => {
              // The session's folder, and, where a run was cut off on the ticket, when it started: a process the framework cannot place started no earlier (D223).
              const sought: Sought = { mark: markOf(root, t), folder: checkoutOf(root, t, within), ...(left?.since === undefined ? {} : { since: left.since }) }
              const where = left === undefined ? `its hold, ${seen(t)}, is free` : `the run cut off on it left its hold at ${seen(t)}`
              return decide(hold.alive(sought), (found): Flow<Found, Fault> => {
                if ("cannot" in found) return end({ cannot: `the framework cannot tell whether a process of a session on the ticket ${t} is alive, where ${where}: ${found.cannot}` })
                if (left === undefined && found.alive.length === 0) return end(undefined)
                return decide(hold.end(sought), (e): Flow<Found, Fault> =>
                  sequence(
                    e.ended === 0 ? end(undefined) : note(root, { event: "session processes ended", run, ticket: t, processes: e.ended, why: `${where}, and these processes of a session on the ticket were alive${e.unended === undefined ? "" : `; the session is not over: ${e.unended}`}` }),
                    end(e.unended === undefined ? undefined : { alive: `a session on the ticket ${t} is not over, where ${where}: ${e.unended}` })
                  ))
              })
            }))), (found) => {
          const cannot = found.flatMap((f) => (f !== undefined && "cannot" in f ? [f.cannot] : []))
          const alive = found.flatMap((f) => (f !== undefined && "alive" in f ? [f.alive] : []))
          return end(cannot.length > 0 ? { ending: "refused", why: "cannot tell", fault: [...cannot, ...alive].join("; ") } satisfies Ending : alive.length > 0 ? { ending: "refused", why: "alive", fault: alive.join("; ") } satisfies Ending : undefined)
        }))
      // Then, before anything is committed in either folder, for each active ticket no run holds: its checkout found on a branch that is not the ticket's refuses the run, naming it; and where the identities from a session's start are kept, the run compares, and asks the user where a file differs on which no yes was given (REQ-FLOW-003 step 1, D227).
      // Where a run was cut off while its session worked, the next run cannot tell what changed among the branches, tags and stash, nor outside the workspace's folder: the note was held by that run alone (REQ-FLOW-003 step 1, D228).
      const cutOff: Flow<readonly string[], Fault> = decide(boardOf(root), (board) =>
        decide(each(board.active.map((t) => t.name), (t) =>
          decide(hold.left(holdOf(root, t)), (left) => decide(left === undefined ? end(undefined) : keptFor(ws, t), (kept): Flow<readonly string[], Fault> =>
            end(left === undefined || kept === undefined ? [] : [`A run was cut off on the ticket ${t} while its session on ${kept.vector} worked: the framework cannot tell what changed then among the repository's branches, tags and stash${within === "" ? "" : ", nor outside the workspace's folder"}.`])))), (lines) => end(lines.flat())))
      // Then, where a run cut off on an active ticket left its hold, the run notes that it was cut off, before it compares, whether it then waits, is refused or goes on; it takes the hold and lets it go, so the cut-off is noted once, and neither `build` nor a later run finds that hold left (REQ-FLOW-007, D232).
      const cutOffNoted: Flow<void, Fault> = decide(boardOf(root), (board) =>
        decide(each(board.active.map((t) => t.name), (t): Flow<void, Fault> =>
          decide(hold.left(holdOf(root, t)), (left): Flow<void, Fault> =>
            left === undefined ? end(undefined) : sequence(
              note(root, { event: "run cut off", run, ticket: t, why: "this run found the hold the cut-off run left; a session it started that neither returned nor failed was cut off with it" }),
              decide(held(hold, holdOf(root, t), end(undefined)), () => end(undefined))
            ))), () => end(undefined)))
      // Where the identities kept from a session's start are missing, the run says that it cannot tell what that session changed, settles the record and goes on (REQ-ALG-008, D227).
      type Compared = { readonly ending?: Ending; readonly said: readonly string[] }
      const compared: Flow<Compared, Fault> = decide(boardOf(root), (board) =>
        decide(heldNow(board), (heldBy) =>
          decide(each(board.active.map((t) => t.name).filter((t) => !heldBy.includes(t)), (t): Flow<Compared, Fault> =>
            using(Files, (files) => decide(files.exists(checkoutOf(root, t, within)), (there): Flow<Compared, Fault> => !there ? end({ said: [] }) :
              using(Git, (git) => decide(git.currentLine(checkoutOf(root, t, within)), (branch): Flow<Compared, Fault> =>
                branch !== lineOf(t)
                  ? end({ ending: { ending: "refused", why: "branch", fault: `the checkout of the ticket ${t}, ${checkoutPlace(t, within)}, is on the branch ${branch ?? "none"}, which is not the ticket's, ${lineOf(t)}. Put it back on ${lineOf(t)}; nothing is committed, judged or started on the ticket until then` }, said: [] })
                  : decide(keptFor(ws, t), (kept): Flow<Compared, Fault> => kept === undefined ? end({ said: [] }) :
                    decide(hereOf(ws, t), (here) => decide(compare(ws, here, kept), (c): Flow<Compared, Fault> => {
                      if ("missing" in c) return sequence(settle(ws, t, kept), end({ said: [cannotTell(t, kept.vector)] }))
                      if (c.changed.length === 0) return sequence(settle(ws, t, kept), end({ said: [] }))
                      return sequence(
                        // Asked at the start of the run, before any step, the entry names no vector (CALCULUS section 8, D227).
                        note(root, { event: "user asked", run, ticket: t, why: `what changed while the session on ${kept.vector} worked`, named: c.changed.length }),
                        end({ ending: { ending: "waiting", ticket: t, vector: kept.vector, question: changedQuestion(t, within, kept.vector, c.changed), ruling: c.changed.length } satisfies Ending, said: [] })
                      )
                    })))))))), (found) => end({ ...(found.find((f) => f.ending !== undefined)?.ending === undefined ? {} : { ending: found.find((f) => f.ending !== undefined)?.ending as Ending }), said: found.flatMap((f) => f.said) }))))
      // While another run holds a ticket, its session may be at work, and what lies in main's folder is judged at its return: nothing of main's is committed until then.
      const commitMain: Flow<Ending | undefined, Fault> = decide(decide(boardOf(root), heldNow), (heldAtStart): Flow<Ending | undefined, Fault> =>
        heldAtStart.length > 0
          ? end(undefined)
          : decide(commitOf({ folder: root, line: main }, "what the user changed by hand on main"), (onMain): Flow<Ending | undefined, Fault> =>
            "unresolved" in onMain
              ? end({ ending: "refused", why: "unresolved", files: onMain.unresolved })
              : onMain.commit === undefined
              ? end(undefined)
              : sequence(note(root, { event: "commit made", run, commit: onMain.commit, why: "what the user left uncommitted on main" }), end(undefined))))
      return decide(leftOver, (cannot): Flow<Built, Fault> => cannot !== undefined ? end(built(cannot)) : decide(cutOff, (cut): Flow<Built, Fault> => decide(sequence(cutOffNoted, compared), (cmp): Flow<Built, Fault> => withSaid([...cut, ...cmp.said], cmp.ending !== undefined ? end(built(cmp.ending)) : decide(commitMain, (refused): Flow<Built, Fault> =>
        refused !== undefined ? end(built(refused)) : decide(boardOf(root), (board) =>
          decide(holdsNow(board), (holds): Flow<Built, Fault> => {
            const heldBy = board.active.filter((t) => holds.some((f) => f.file === holdOf(root, t.name))).map((t) => t.name)
            const input = { board, held: heldBy, graph: ws.graph, limit: LIMIT, ...(named === undefined ? {} : { named }) }
            const first = take_up({ ...input, mainDone: true })
            // Only where the first two rules give nothing does the third rule of take_up turn on what done says on main.
            const taken: Flow<TakeUp, Fault> = first.take === "none" && board.active.length === 0 && named === undefined
              ? decide(gather(ws, { folder: root, line: main }), (g) => end(take_up({ ...input, mainDone: done(ws.graph, g).done === "yes" })))
              : end(first)
            return decide(taken, (t): Flow<Built, Fault> => {
              if (t.take === "none") return end(built({ ending: "refused", why: t.why, ...(t.why === "held" ? { holds } : {}) }))
              if (t.take !== "simplest") return build(ws, t.name, t.lane, run)
              return decide(writeSimplest(root), (ticket) =>
                sequence(
                  decide(committed({ folder: root, line: main }, `board: the simplest ticket ${ticket}`, [ticketPath("backlog", ticket)]), (commit) =>
                    commit === undefined ? end(undefined) : note(root, { event: "commit made", run, ticket, commit, why: "the simplest ticket written" })),
                  build(ws, ticket, "backlog", run)
                ))
            })
          })))))))
    })
  })

/** The entry of the run's ending, as every ending is logged. */
const ended = (root: string, run: string, ending: Ending): Flow<void, Fault> =>
  note(root, {
    event: "run ended",
    run,
    ending: ending.ending,
    ...("ticket" in ending ? { ticket: ending.ticket } : {}),
    ...("vector" in ending && ending.vector !== undefined ? { vector: ending.vector } : {}),
    why: ending.ending === "refused" ? (ending.fault ?? ending.why) : ending.ending === "stopped" ? ending.why : ending.ending === "waiting" ? "the user is asked" : "the ticket is merged"
  })

/**
 * `closing(x)`: `run ended` written, and the run ends as it reached. Where it
 * cannot be written, the run keeps that ending, since the log changes no
 * decision (L5), and says the log could not be written (D75).
 */
const closing = (root: string, run: string, ran: Ran): Flow<Ran> =>
  decide(outcome(ended(root, run, ran.ending)), (o) => end("fault" in o ? { ...ran, logUnwritten: true as const } : ran))

/** The run refused for a fault met outside every repeat (D75). */
const refusedFor = (root: string, f: Fault, logStarted: boolean): Ran => ({ ending: faultEnding(root, f, undefined, undefined), logStarted, printed: [] })

/**
 * A run on the workspace in `folder`, on the ticket the user names or the one
 * `take_up` gives, by the release whose manifest would be at `manifest`. It
 * fails with nothing (D75).
 */
export const run = (folder: string, named: string | undefined, manifest: string): Flow<RunGiven> =>
  decide(outcome(open(folder)), (o): Flow<RunGiven> => {
    // `open` writes nothing to the log, so its fault names its own path, and the folder named stands for the root.
    if ("fault" in o) return end(refusedFor(folder, o.fault, false))
    const opened = o.value
    if ("refused" in opened) return end(opened)
    const { root, main, within } = opened
    const runId = now().written
    const started: Flow<boolean, Fault> = decide(logFound(root), (found) =>
      using(Files, (files) =>
        decide(files.read(at(root, PLACES.settings)), (settings) =>
          sequence(
            note(root, { event: "run started", run: runId, release: releaseWords(recordedIn(settings ?? "")), ...(named === undefined ? {} : { ticket: named }), ...(found ? {} : { why: "the event log was not found; this run starts a new one" }) }),
            end(!found)
          ))))
    return decide(outcome(started), (s): Flow<RunGiven> => {
      // A fault before `run started` is written ends the run as refused, and the log holds nothing of it.
      if ("fault" in s) return end(refusedFor(root, s.fault, false))
      const logStarted = s.value
      return decide(outcome(runOn(root, main, within, named, runId, manifest)), (r): Flow<RunGiven> =>
        "fault" in r
          // A fault met outside every repeat ends the run as refused; where it is in writing the log, the log holds nothing of it.
          ? r.fault._tag === "LogRefused" ? end(refusedFor(root, r.fault, logStarted)) : closing(root, runId, refusedFor(root, r.fault, logStarted))
          : closing(root, runId, { ending: r.value.ending, logStarted, printed: r.value.printed, ...(r.value.noted === undefined ? {} : { noted: r.value.noted }) }))
    })
  })
