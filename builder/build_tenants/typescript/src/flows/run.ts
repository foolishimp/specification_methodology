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
 * run is refused (D215, D223). Then the branch the folder is on is looked at,
 * and taken up where the run can (D239). Then, in the one folder, what a
 * session left is told from what the user left by the identities kept from
 * its start, among the workspace's notes under git's own directory (D245),
 * the step's result committed first and the user's change by hand after it
 * (D241); where those identities cannot serve, the commit's stand in, and the
 * user is asked on every file that differs from it (D246, D255). While they
 * are kept, the ruling on what changed is owed on their ticket, which the run
 * takes as the active one wherever main holds its file; once it is settled,
 * where main does not hold that file in its active lane, the run takes
 * nothing of main in, puts the folder on main and is refused before any step
 * (D258). `take_up` gives the ticket, read from main by git; the run
 * holds it (C11), pulls it if it lies in the backlog, and takes main into its
 * branch (C13). It asks the method's manager, once, where the method release
 * the definition file selects is installed, for the sessions' packets (D89).
 * Then, in the workspace's folder, the steps are made on the governing graph
 * (`steps`, under C9). When no vector may run, `done` holds, for `next` and
 * `done` read one snapshot over the vectors that take part, and the ticket is
 * merged (CALCULUS, "The flows as effect terms", round). The run
 * reads the workspace and never the event log; where the log is missing it
 * says so and starts one, and so it does, once, where the log it was adding
 * to is gone when it next adds to it (D247).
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
 * Where the run commits what lies uncommitted as the user's change by hand,
 * the entry of that commit holds how many files it holds, and the run's result
 * keeps the commit, its branch and its files, also where a fault ends the run
 * after it, git's refusal of what follows within the commit once the branch is
 * moved among them, so the run's first words say so; and where the run goes no
 * further, cut off by a signal or with its session not over, those words are
 * the first it says, before why (D259).
 *
 * The run is the terms `run` and `closing` of the calculus page ("The flows as effect terms"):
 * `open`, the log read and `run started`, decided on by their outcome; then
 * `run'`, decided on by its outcome; then `run ended`, decided on by its
 * outcome. The round of `build` is a `repeat` bounded by the run's limit of
 * minutes, read before it goes again. Every entry the run adds names it by its
 * id.
 *
 * @uses C3 C4 C5 C6 C8 C9 C11 C13 C14 C16 C17 H2 H5
 * @is REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005 REQ-FLOW-008 REQ-FLOW-010 REQ-METHOD-007
 */
import type { Release } from "../algorithms/brief.js"
import { done } from "../algorithms/done.js"
import type { Board } from "../algorithms/facts.js"
import { take_up, type TakeUp } from "../algorithms/take_up.js"
import { bindingOf, readLine } from "../algorithms/facts.js"
import { termOf } from "../algorithms/passes.js"
import { fieldsOf } from "../kit/field_lines.js"
import { AS_IT_WAS } from "../algorithms/stands.js"
import type { Changed } from "../algorithms/trespass.js"
import { decide, each, end, fault, held, outcome, repeat, sequence, using, type Round } from "../kit/calculus.js"
import { now } from "../kit/clock.js"
import { byName } from "../kit/order_by_name.js"
import { declares, unable, without } from "../algorithms/well_formed.js"
import { Checks } from "../services/checks.js"
import { Files } from "../services/files.js"
import { Git, GitRefused } from "../services/git.js"
import { Hold, type Sought } from "../services/hold.js"
import type { Flow, Services } from "../services/services.js"
import { Sessions } from "../services/sessions.js"
import { BY_HAND, commitOf, committed, heldFrom, type ByHand } from "./commit.js"
import { logFound, logsStarted, note } from "./events.js"
import { gather, hereOf } from "./gather.js"
import { leave, pull, placedOf, takeUp } from "./branch.js"
import { atMost, changedQuestion, recordOf, resultPaths, settle, standing, stoodIn, type Started } from "./changed.js"
import { fromTop, mergeIntoMain, resolveWhere, takeMainIn } from "./merge.js"
import { faultEnding, heldCommitted, minutesReached, namesCommitted, steps, wroteCommitted, type Ending, type RunState } from "./step.js"
import { writeSimplest } from "./ticket.js"
import { at, boardAt, boardOf, builds, frameworkPart, holdOf, MANAGER, markOf, open, openWorkspace, PLACES, recordedIn, REFERENCE_BINDING, releaseWords, running, ticketPath, vectors, type Fault, type Opened, type Workspace } from "./workspace.js"

/** The limit on active tickets while REQ-FLOW-009 is not in force (REQ-PARAM-001). */
const LIMIT = 1

export type { Ending }

export interface Ran {
  readonly ending: Ending
  /** Said when the event log was not found and a new one was started. */
  readonly logStarted: boolean
  /** Said when the run's `run ended` could not be written to the event log; the run keeps the ending it reached (D75). */
  readonly logUnwritten?: true
  /** Said, once, when the log the run was adding to was gone when it next added to it, and the run started a new one (D247). */
  readonly logRestarted?: true
  /** Where what each session that failed in this run printed is kept, from the workspace's folder, once each; its ending names them (D81). */
  readonly printed: readonly string[]
  /** What changed among the branches, tags and stash, and outside the workspace's folder, while a session worked, or that the run cannot tell, in its words (D228). */
  readonly noted?: readonly string[]
  /** What the run committed as the user's change by hand, which its first words name (REQ-FLOW-003-S1, D259). */
  readonly byHand?: ByHand
}

/** What the command `run` gives: why `open` refused it, or how the run ended. */
export type RunGiven = Ran | Exclude<Opened, { readonly root: string }>

/** How `run'` ended, with the places of what failed sessions printed. */
interface Built {
  readonly ending: Ending
  readonly printed: readonly string[]
  readonly noted?: readonly string[]
  readonly byHand?: ByHand
  /** The fault that ended the run after it committed the user's change by hand; the run ends on it as on any fault outside every repeat (D75, D259). */
  readonly fault?: Fault
}

const built = (ending: Ending, printed?: readonly string[], noted?: readonly string[]): Built => ({ ending, printed: printed ?? [], ...(noted === undefined || noted.length === 0 ? {} : { noted }) })

/** The run's words on what it cannot tell, before those of its ending (D228). */
const withSaid = (said: readonly string[], f: Flow<Built, Fault>): Flow<Built, Fault> =>
  said.length === 0 ? f : decide(f, (b) => end({ ...b, noted: [...said, ...(b.noted ?? [])] }))

/**
 * What the run committed as the user's change by hand, in the words it says
 * first: the branch, how many files the commit holds and each by its path in
 * the workspace's folder, as added, changed or removed, at most as many as a
 * run names, with how many there are; and where it completes a merge in
 * progress, that it does (REQ-FLOW-003-S1, REQ-PARAM-001, D259).
 */
export const byHandWords = (h: ByHand): string => {
  const n = h.files.length
  const files = n === 0 ? "no file differs from the commit the folder was on" : `${n} ${n === 1 ? "file" : "files"}, ${atMost(h.files)}`
  return `This run first committed what lay uncommitted in the workspace's folder, as your change by hand, on the branch ${h.line}${h.merged === true ? ", completing the merge that was in progress" : ""}: ${files}.`
}

/**
 * The commit of the user's change by hand, noted with how many files it holds
 * and the name and content of none, then the rest of the run; the commit is
 * kept with how the run ends, and with the fault where one ends it. From the
 * commit on, its words are what the run says first wherever it goes no
 * further, cut off by a signal or with its session not over, and until it
 * ends (REQ-FLOW-003-S1, REQ-FLOW-007, D259).
 */
const withByHand = (root: string, run: string, h: ByHand | undefined, f: Flow<Built, Fault>): Flow<Built, Fault> =>
  h === undefined
    ? f
    : using(Sessions, (sessions) => sequence(sessions.sayFirst(byHandWords(h)),
      decide(outcome(sequence(note(root, { event: "commit made", run, commit: h.commit, why: "what the user left uncommitted", held: h.files.length }), f)), (o) =>
        end("fault" in o ? { ...built(faultEnding(root, o.fault, undefined, undefined)), byHand: h, fault: o.fault } : { ...o.value, byHand: h }))))

/** What the ticket and the run are, read in the terms that enclose `build`, with the method release once the run has found where it is installed (D89). */
interface Building {
  readonly ws: Workspace
  readonly ticket: string
  readonly run: string
  readonly release?: Release
}

/** The run's words where the method release the definition file names was not verified in this run (D89, D270). */
const unverified = (release: Release): string =>
  `The method release ${release.uri} was not verified in this run, so each session's packet says so and names none of its sections. ${MANAGER}`

/** Where the method keeps its reader of one section of a verified basis, in a release as it is installed (ACTIVATION, "Acquisition"; D269). */
const READER = "plugins/spec/scripts/read_basis.py"

/**
 * The method release the definition file selects, with where its manager keeps it, where it says (D89), and there, where a file is at the
 * reader's place in it, where its reader is (D269). Where it cannot say, the release is named by its identity alone. No version is read.
 */
const releaseOf = (ws: Workspace): Flow<Release | undefined> => {
  const release = ws.release
  if (release === undefined) return end(undefined)
  return using(Files, (files) =>
    decide(files.methodAt(release.uri, release.manifest, ws.root), (path): Flow<Release> =>
      path === undefined
        ? end(release)
        : decide(files.exists(`${path}/${READER}`), (there) => end({ ...release, path, ...(there ? { reader: `${path}/${READER}` } : {}) }))))
}

/**
 * Git's refusal to take main in or to merge, as an ending: the run is refused where it has made no step, and stops otherwise; a step is made
 * where a session of the run started (REQ-FLOW-008, REQ-FLOW-003, D240).
 */
const refusedOrStopped = (b: Building, stepped: boolean, why: string, files: readonly string[] | undefined): Ending =>
  stepped
    ? { ending: "stopped", ticket: b.ticket, why, ...(files === undefined ? {} : { files }) }
    : { ending: "refused", why: "main", fault: why, ...(files === undefined ? {} : { files }) }

/** `take-in`: main taken into the ticket's branch, and the ticket read in the active lane on main, by git; the ending where either ends the run, `stepped` where a step of the run was made. */
const takeIn = (b: Building, stepped: boolean): Flow<Ending | undefined, Fault> =>
  decide(takeMainIn(b.ws, b.ticket, b.run), (taken): Flow<Ending | undefined, Fault> =>
    "stopped" in taken
      ? end(taken.refused === true ? refusedOrStopped(b, stepped, taken.stopped, taken.files) : { ending: "stopped", ticket: b.ticket, why: taken.stopped, ...(taken.files === undefined ? {} : { files: taken.files }) })
      : using(Git, (git) => decide(git.textAt(b.ws.root, b.ws.main, ticketPath("active", b.ticket)), (onMain) =>
        end(onMain === undefined ? { ending: "stopped", ticket: b.ticket, why: `the ticket ${b.ticket} no longer lies in the active lane on ${b.ws.main}, the branch it left` } : undefined))))

/** One round of `build`: the steps on the governing graph, until none may run, where `done` holds; main taken in again where it moved, or the ticket merged. */
const round = (b: Building, here: Parameters<typeof steps>[0]["here"]) => (state: RunState): Flow<Round<RunState, Built>> =>
  decide(steps({ ws: b.ws, here, ticket: b.ticket, run: b.run, ...(b.release === undefined ? {} : { release: b.release }) }, b.ws.graph.graph, state), ({ traversed, state: after }): Flow<Round<RunState, Built>> => {
    // A note of the names record the checks service still holds for the run is committed alone where the steps end; where git refuses
    // that commit, the run ends on the refusal (D286).
    if ("ended" in traversed) {
      return decide(outcome(heldCommitted(b.ws, here.folder, here.line, b.run, b.ticket)), (o) =>
        end({ leave: "fault" in o ? built(faultEnding(b.ws.root, o.fault, b.ticket, after.vector), after.failed) : built(traversed.ended, after.failed, after.noted) }))
    }
    // The method's names record the last reading had the manager write is committed alone before main is taken in or the ticket merged (D283, D284).
    const merging: Flow<Round<RunState, Built>, Fault> = using(Git, (git) => sequence(namesCommitted(b.ws, here.folder, here.line, b.run, b.ticket),
      decide(git.holdsAll(b.ws.root, b.ws.main), (holds): Flow<Round<RunState, Built>, Fault> =>
        !holds
          ? decide(takeIn(b, after.sessions > 0), (stopped) => end(stopped === undefined ? { again: after } : { leave: built(stopped, after.failed, after.noted) }))
          : decide(mergeIntoMain(b.ws, b.ticket, b.run), (m) =>
            end({
              leave: built(
                "stopped" in m
                  ? m.refused === true ? refusedOrStopped(b, after.sessions > 0, m.stopped, m.files) : { ending: "stopped", ticket: b.ticket, why: m.stopped, ...(m.files === undefined ? {} : { files: m.files }) }
                  : { ending: "done", ticket: b.ticket, merged: m.merged, into: m.into, ...(m.outside === undefined ? {} : { outside: m.outside }), ...(m.unchanged === true ? { unchanged: true as const } : {}) },
                after.failed,
                after.noted
              )
            })))))
    return decide(outcome(merging), (o) => end("fault" in o ? { leave: built(faultEnding(b.ws.root, o.fault, b.ticket, after.vector), after.failed) } : o.value))
  })

/** `build(t)`: the ticket held, pulled where it lies in the backlog, with the folder put on its branch, main taken in, and the rounds. */
const build = (ws: Workspace, ticket: string, lane: "active" | "backlog", run: string): Flow<Built, Fault> => {
  const b: Building = { ws, ticket, run }
  const rounds: Flow<Built, Fault> = decide(takeIn(b, false), (stopped): Flow<Built, Fault> =>
    stopped !== undefined
      ? end(built(stopped))
      : decide(hereOf(ws, ticket), (here) => decide(releaseOf(ws), (release) => {
        const state: RunState = { attempts: new Map(), began: now().millis, sessions: 0, failed: [] }
        // Where the definition file names a release and the run's one verification of it did not hold, the run says so once, after its
        // ending, and goes on as D89 gives it (D270).
        return withSaid(release !== undefined && release.path === undefined ? [unverified(release)] : [], repeat<RunState, Built, never, Services>(state, round({ ...b, ...(release === undefined ? {} : { release }) }, here), {
          reached: (st) => minutesReached(ws, st) !== undefined,
          leave: (st) => built({ ending: "stopped", ticket, ...(st.vector === undefined ? {} : { vector: st.vector }), why: minutesReached(ws, st) ?? "" }, st.failed)
        }))
      })))
  const inHold: Flow<Built, Fault> = lane === "backlog"
    ? decide(pull(ws, ticket, run), (refused): Flow<Built, Fault> => (refused !== undefined ? end(built({ ending: "refused", why: "branch", fault: refused })) : rounds))
    : rounds
  // A hold left by a run whose process ended says that run was cut off, with any session it started that neither returned nor failed (REQ-FLOW-007). On an active ticket, `run'` has noted it and taken that hold already (D232); so this finds one the start of the run did not see.
  return using(Hold, (hold) =>
    decide(hold.left(holdOf(ws.notes, ticket)), (left) =>
      sequence(
        left !== undefined ? note(ws.root, { event: "run cut off", run: b.run, ticket, why: "this run found the hold the cut-off run left; a session it started that neither returned nor failed was cut off with it" }) : end(undefined),
        decide(held(hold, holdOf(ws.notes, ticket), inHold), (h) => end("done" in h ? h.done : built({ ending: "refused", why: "held", holds: [{ file: holdOf(ws.notes, ticket), ...(h.heldBy === undefined ? {} : { by: h.heldBy }) }] }))))))
}

/**
 * The vector of a session whose record of its start cannot serve and gives no step the graph holds (D241, D246, D263): the one a binding of
 * the ticket's checklist that has not ended names; else, of the first vector for a ticket and then the vectors of the ticket's term in its
 * order, the first the checklist shows not delivered; else the last a delivery names; else the first.
 */
const lastNamed = (ws: Workspace, written: string | undefined): string => {
  const lines = frameworkPart(written ?? "").split("\n").flatMap((l) => {
    const line = readLine(l)
    return line === undefined ? [] : [line]
  })
  const known = (name: string): boolean => vectors(ws).some((w) => w.name === name)
  const b = bindingOf(lines)
  const delivered = lines.flatMap((l) => (l.line === "delivered" && known(l.vector) ? [l.vector] : []))
  const first = vectors(ws).find((v) => v.first === true)?.name
  const simplest = fieldsOf(written ?? "").get("simplest") === "yes"
  const order = [...(first === undefined || simplest ? [] : [first]), ...((simplest ? undefined : termOf(ws.graph, fieldsOf(written ?? "").get("term"))) ?? ws.graph.byDefault)]
  return (b !== undefined && b.ended === undefined && known(b.bound.vector) ? b.bound.vector : undefined) ??
    order.find((n) => known(n) && !delivered.includes(n)) ?? delivered.at(-1) ?? first ?? vectors(ws)[0]?.name ?? ""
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

/** `run'`: refused where the release recorded is not what is running; then the branch looked at, what is not committed told apart and committed where no run holds a ticket, the ticket taken up, and built. */
const runOn = (root: string, on: string | undefined, within: string, named: string | undefined, run: string, manifest: string): Flow<Built, Fault> =>
  decide(releaseRefused(root, manifest), (refused): Flow<Built, Fault> => refused !== undefined ? end(built(refused)) : runOnMain(root, on, within, named, run))

/** The run's words where its graph declares a reference check and the method's manager has none (REQ-METHOD-007, D272). */
const NO_REFERENCES = `The method's manager has no reference check, so this run checked no page for how it cites what it names. ${MANAGER}`

/** What a reference check finds where the manager has none and the definition file records the product's adoption of the rule: what to install (REQ-METHOD-007, D274). */
const toInstall = (definition: string): string =>
  `the definition file ${definition} records adoption of the method's rule of reference binding, and the method's manager first on your PATH has no reference check: install the manager of the method release the definition file names, which has stdo check-references, first on your PATH, and start a run again. ${MANAGER}`

/**
 * The workspace as the run sees it: where its graph declares a reference check, the method's manager is asked once, before any check of the
 * run, whether it has one. Where it has none and the definition file records the product's adoption of the rule, each such check stays and
 * cannot be run, saying what to install; where it has none and the definition records no adoption, the checks of that kind are left out,
 * with the run's words on it (REQ-METHOD-007, D272, D274).
 */
const checkable = (ws: Workspace): Flow<{ readonly ws: Workspace; readonly said: readonly string[] }> =>
  !declares(ws.graph, "references")
    ? end({ ws, said: [] })
    : using(Checks, (checks) => decide(checks.runs("references", ws.root), (has) =>
      end(has
        ? { ws, said: [] }
        : (ws.adopted ?? []).includes(REFERENCE_BINDING)
        ? { ws: { ...ws, graph: unable(ws.graph, "references", toInstall(ws.settings.definition)) }, said: [] }
        : { ws: { ...ws, graph: without(ws.graph, "references") }, said: [NO_REFERENCES] })))

/** The run's words where a reference check of the run measured the product's pages: once, with how many lines the measures found, and how many notes apart where they listed any (REQ-METHOD-007, D274, D283). */
export const measuredWords = (definition: string, lines: number, notes: number): string =>
  `The method's reference check measured this product's pages and judged none, since the definition file ${definition} records no adoption of its rule: it found ${lines} ${lines === 1 ? "line that cites" : "lines that cite"} by a copied value or a position${notes === 0 ? "" : `, and ${notes} ${notes === 1 ? "note" : "notes"}, read once and never a failure`}; stdo check-references --definition ${definition} lists them.`

/** The run's words where a reference check of the run listed places of the product it did not read: once, each place with the method's reason (REQ-METHOD-007, D279). */
export const unreadWords = (unread: readonly string[]): string =>
  `The method's reference check did not read ${unread.length === 1 ? "this place" : "these places"} of the product, for the reason it gives: ${unread.join("; ")}.`

/** The run's words once it has ended, with the line on what its reference checks measured where any measured (D274), and the line on what they did not read where they listed any (D279). */
const withMeasured = (definition: string, f: Flow<Built, Fault>): Flow<Built, Fault> =>
  decide(f, (b) => using(Checks, (checks) => decide(checks.measured(), (m) => decide(checks.unread(), (u) => {
    const lines = [...m.values()].reduce((a, n) => a + n.lines, 0)
    const notes = [...m.values()].reduce((a, n) => a + n.notes, 0)
    const unread = byName(new Set([...u.values()].flat()))
    return end({
      ...b,
      ...(m.size === 0 && unread.length === 0 ? {} : {
        noted: [...(b.noted ?? []), ...(m.size === 0 ? [] : [measuredWords(definition, lines, notes)]), ...(unread.length === 0 ? [] : [unreadWords(unread)])]
      })
    })
  }))))

/** `run'` past the release check. */
const runOnMain = (root: string, on: string | undefined, within: string, named: string | undefined, run: string): Flow<Built, Fault> =>
  decide(openWorkspace(root, on ?? "", within, on), (opened): Flow<Built, Fault> => {
    if ("refused" in opened) {
      return end(built({ ending: "refused", why: opened.refused.some((r) => r.where === ".stdo-builder") ? "not set up" : "not well formed", reasons: opened.refused }))
    }
    return decide(checkable(opened), (c) => withSaid(c.said, withMeasured(c.ws.settings.definition, runOpened(root, on, within, named, run, c.ws))))
  })

/** `run'` on the workspace opened, as the run sees it. */
const runOpened = (root: string, on: string | undefined, within: string, named: string | undefined, run: string, found: Workspace): Flow<Built, Fault> => {
    // The hold's file lies among the workspace's notes, under git's own directory, and is named by its path (D245).
    const notes = found.notes
    return using(Hold, (hold) => {
      const holdsNow = (board: Board) => hold.held(board.active.map((t) => holdOf(notes, t.name)))
      const heldNow = (board: Board): Flow<readonly string[]> =>
        decide(holdsNow(board), (files) => end(board.active.filter((t) => files.some((f) => f.file === holdOf(notes, t.name))).map((t) => t.name)))
      const seen = (t: string): string => holdOf(notes, t)
      // Before anything else on an active ticket no live run holds: where a run cut off on it left its hold, or a process the framework knows to be of a session on it is alive, every process it knows to be of that session is ended, and the log holds how many; where one is still alive after that, or, where a run was cut off, a process it cannot place started after that run did, nothing is started; where it cannot read the process table, it ends nothing and starts nothing. Each refuses the run, naming what it found (REQ-FLOW-003-S1, REQ-FLOW-005, D215, D223).
      type Found = { readonly cannot: string; readonly table?: boolean } | { readonly alive: string } | undefined
      const leftOver: Flow<Ending | undefined, Fault> = decide(boardOf(root), (board) =>
        decide(each(board.active.map((t) => t.name), (t): Flow<Found, Fault> =>
          decide(hold.held([holdOf(notes, t)]), (holders): Flow<Found, Fault> =>
            holders.length > 0 ? end(undefined) : decide(hold.left(holdOf(notes, t)), (left): Flow<Found, Fault> => {
              // The session's folder is the workspace's own, and, where a run was cut off on the ticket, when it started: a process the framework cannot place started no earlier (D223).
              const sought: Sought = { mark: markOf(root, t), folder: root, ...(left?.since === undefined ? {} : { since: left.since }) }
              const where = left === undefined ? `its hold, ${seen(t)}, is free` : `the run cut off on it left its hold at ${seen(t)}`
              return decide(hold.alive(sought), (alive): Flow<Found, Fault> => {
                // Where the table cannot be read, the words are the one sentence of D249, and name no process.
                if ("cannot" in alive) return end(alive.table !== undefined ? { cannot: alive.cannot, table: true } : { cannot: `the framework cannot tell whether a process of a session on the ticket ${t} is alive, where ${where}: ${alive.cannot}` })
                if (left === undefined && alive.alive.length === 0) return end(undefined)
                return decide(hold.end(sought), (e): Flow<Found, Fault> =>
                  sequence(
                    e.ended === 0 ? end(undefined) : note(root, { event: "session processes ended", run, ticket: t, processes: e.ended, why: `${where}, and these processes of a session on the ticket were alive${e.unended === undefined ? "" : `; the session is not over: ${e.unended}`}` }),
                    end(e.unended === undefined ? undefined : { alive: `a session on the ticket ${t} is not over, where ${where}: ${e.unended}` })
                  ))
              })
            }))), (all): Flow<Ending | undefined, Fault> => {
          const table = all.find((f) => f !== undefined && "cannot" in f && f.table === true)
          if (table !== undefined && "cannot" in table) return end({ ending: "refused", why: "ps", fault: table.cannot } satisfies Ending)
          const cannot = all.flatMap((f) => (f !== undefined && "cannot" in f ? [f.cannot] : []))
          const alive = all.flatMap((f) => (f !== undefined && "alive" in f ? [f.alive] : []))
          return end(cannot.length > 0 ? { ending: "refused", why: "cannot tell", fault: [...cannot, ...alive].join("; ") } satisfies Ending : alive.length > 0 ? { ending: "refused", why: "alive", fault: alive.join("; ") } satisfies Ending : undefined)
        }))
      // Where a run was cut off while its session worked, the next run cannot tell what changed among the branches, tags and stash, nor outside the workspace's folder: the note was held by that run alone (REQ-FLOW-003-S1, D228). The tickets a run was cut off on are kept for the comparison.
      type Cut = { readonly said: readonly string[]; readonly cut: readonly string[] }
      const cutOff: Flow<Cut, Fault> = decide(boardOf(root), (board) =>
        decide(each(board.active.map((t) => t.name), (t) =>
          decide(hold.left(holdOf(notes, t)), (left) => decide(left === undefined ? end(undefined) : recordOf(found, t), (r): Flow<Cut, Fault> =>
            end(left === undefined ? { said: [], cut: [] } : {
              // A record its session's comparison marked `returned` says the run was cut off after that session was over (D288).
              said: r !== undefined && "kept" in r && r.kept.returned !== "yes" ? [`A run was cut off on the ticket ${t} while its session on ${r.kept.vector} worked: the framework cannot tell what changed then among the repository's branches, tags and stash${within === "" ? "" : ", nor outside the workspace's folder"}.`] : [],
              cut: r !== undefined && "settled" in r ? [] : [t]
            })))), (all) => end({ said: all.flatMap((c) => c.said), cut: all.flatMap((c) => c.cut) })))
      // Then, where a run cut off on an active ticket left its hold, the run notes that it was cut off, before it compares, whether it then waits, is refused or goes on; it takes the hold and lets it go, so the cut-off is noted once, and neither `build` nor a later run finds that hold left (REQ-FLOW-007, D232).
      const cutOffNoted: Flow<void, Fault> = decide(boardOf(root), (board) =>
        decide(each(board.active.map((t) => t.name), (t): Flow<void, Fault> =>
          decide(hold.left(holdOf(notes, t)), (left): Flow<void, Fault> =>
            left === undefined ? end(undefined) : sequence(
              note(root, { event: "run cut off", run, ticket: t, why: "this run found the hold the cut-off run left; a session it started that neither returned nor failed was cut off with it" }),
              decide(held(hold, holdOf(notes, t), end(undefined)), () => end(undefined))
            ))), () => end(undefined)))
      // The table of processes is read once before anything else on a ticket and before any session is started; where it cannot be read, the run starts nothing and is refused, in the one sentence of D249 (REQ-FLOW-003-S1).
      const tableRead: Flow<Ending | undefined, Fault> = decide(hold.table(), (t) => end(t === undefined ? undefined : { ending: "refused", why: "ps", fault: t.cannot } satisfies Ending))
      return decide(decide(tableRead, (t): Flow<Ending | undefined, Fault> => t !== undefined ? end(t) : leftOver), (cannot): Flow<Built, Fault> => cannot !== undefined ? end(built(cannot)) : decide(cutOff, (cut): Flow<Built, Fault> => decide(sequence(cutOffNoted, placedOf(root, on, within)), (placed): Flow<Built, Fault> =>
        // Then, before anything is committed, the branch the folder is on is looked at, and taken up where the run can (REQ-FLOW-003-S1, D239). The ticket whose ruling is owed is the active one, wherever main holds its file (D258).
        decide(takeUp(root, placed, run), (up): Flow<Built, Fault> => {
          if ("refused" in up) return withSaid(cut.said, end(built({ ending: "refused", why: "branch", fault: up.refused })))
          const ws: Workspace = { ...found, main: up.main, on: up.on }
          const a = placed.active[0]
          return decide(told(ws, a?.name, cut.cut, run, heldNow), (t0): Flow<Built, Fault> => withByHand(root, run, t0.byHand, withSaid([...cut.said, ...t0.said],
            t0.refused !== undefined ? fault(t0.refused) : t0.ending !== undefined ? end(built(t0.ending)) : decide(a?.owed === true ? recordOf(ws, a.name) : end(undefined), (r): Flow<Built, Fault> => {
            // Still owed where another run holds the ticket, so nothing was compared or committed.
            const owed = a !== undefined && r !== undefined && ("kept" in r || "unreadable" in r) ? a.name : undefined
            // Once the ruling on a ticket whose file has left main's active lane is settled, and the step's result committed on its branch, nothing of main is taken in and nothing is judged on it: the folder is put on main, and the run is refused before any step (REQ-FLOW-003-S1, REQ-FLOW-004, REQ-FLOW-008-S1, D258).
            if (a !== undefined && a.off !== undefined && owed === undefined) return decide(leave(root, a), (words) => end(built({ ending: "refused", why: "left", fault: words })))
            return decide(boardAt(root, ws.main), (board) =>
              // The hold of the ticket whose ruling is owed is read too, wherever main holds its file.
              decide(holdsNow(owed === undefined || board.active.some((t) => t.name === owed) ? board : { ...board, active: [...board.active, { name: owed }] }), (holds): Flow<Built, Fault> => {
                const heldBy = [...board.active.map((t) => t.name), ...(owed === undefined || board.active.some((t) => t.name === owed) ? [] : [owed])].filter((t) => holds.some((f) => f.file === holdOf(notes, t)))
                const input = { board, held: heldBy, graph: ws.graph, limit: LIMIT, ...(named === undefined ? {} : { named }), ...(owed === undefined ? {} : { owed }) }
                const first = take_up({ ...input, mainDone: true })
                // Only where the first two rules give nothing does the third rule of take_up turn on what done says on main.
                const taken: Flow<TakeUp, Fault> = first.take === "none" && board.active.length === 0 && named === undefined
                  ? decide(gather(ws, { folder: root, line: ws.main }), (g) => end(take_up({ ...input, mainDone: done(ws.graph, g).done === "yes" })))
                  : end(first)
                return decide(taken, (t): Flow<Built, Fault> => {
                  if (t.take === "none") return end(built({ ending: "refused", why: t.why, ...(t.why === "held" ? { holds } : {}) }))
                  if (t.take !== "simplest") return build(ws, t.name, t.lane, run)
                  return decide(writeSimplest(root), (ticket) =>
                    sequence(
                      decide(committed({ folder: root, line: ws.main }, `board: the simplest ticket ${ticket}`, [ticketPath("backlog", ticket)]), (commit) =>
                        commit === undefined ? end(undefined) : note(root, { event: "commit made", run, ticket, commit, why: "the simplest ticket written" })),
                      build(ws, ticket, "backlog", run)
                    ))
                })
              }))
            }))))
        }))))
    })
}

/**
 * In the one folder, what a session left told from what the user left, by the
 * identities kept from the session's start and what its step writes, and by
 * nothing else (REQ-FLOW-003-S1, REQ-ALG-008, D227, D241). Where those
 * identities cannot be read, name a step the graph does not hold or name what
 * git no longer holds, or where a run was cut off on the ticket while its
 * session worked and they are missing, the tree of the commit the session
 * started from stands in, as the record names it where it reads and git holds
 * that commit, else the tree of the commit the folder is on, with nothing
 * counted as what the step writes, so each file that differs from that commit
 * is put to the user, and nothing is committed as the user's change by hand
 * (D246, D255). Where a file differs on which no yes was
 * given, the run asks the user and ends as waiting, and commits nothing.
 * Otherwise what is not committed of what the step writes, and each file the
 * user said yes to, is committed as the step's result, where the identities
 * are an evaluating session's with what is not committed of what the working
 * session of that vector writes (`resultPaths`, D260), and the identities are
 * let go; then what is still not committed is the user's change by hand, and
 * is committed as that, on the branch the folder is on, and given with each
 * file that differs between the commit the folder was on and it, as git gives
 * it, and with git's refusal where git refused what follows once the branch
 * was moved (D259). While another run
 * holds a ticket, its session may be at work: nothing is compared or
 * committed until it returns.
 */
type Told = { readonly ending?: Ending; readonly said: readonly string[]; readonly byHand?: ByHand; readonly refused?: Fault }
const told = (ws: Workspace, ticket: string | undefined, cut: readonly string[], run: string, heldNow: (board: Board) => Flow<readonly string[]>): Flow<Told, Fault> =>
  decide(decide(boardOf(ws.root), heldNow), (heldAtStart): Flow<Told, Fault> => {
    if (heldAtStart.length > 0) return end({ said: [] })
    // Below the top of a larger repository, the merge in progress this commit completes is the take-in's alone, of main into the active ticket's branch; a merge of the user's own is left as it is (D201, D240).
    const line = ws.on ?? ws.main
    // On a ticket's branch, the method's names record the manager wrote and a run left not committed is the step's result: it is committed
    // alone first, within a merge in progress too, and never as the user's change by hand (REQ-FLOW-003-S1, D283, D284).
    const record: Flow<void, Fault> = ticket === undefined || line === ws.main ? end(undefined) : namesCommitted(ws, ws.root, line, run, ticket)
    const byHand = (said: readonly string[]): Flow<Told, Fault> => decide(sequence(record, commitOf({ folder: ws.root, line }, BY_HAND, undefined, ticket === undefined ? undefined : ws.main)), (c): Flow<Told, Fault> =>
      "unresolved" in c
        // A merge git could not make, left in the folder while a ticket is active, keeps the run on it stopped until the user resolves it (REQ-FLOW-008); each file is named as the take-in named it, from the repository's top and said so where it lies outside the folder (D240).
        ? end({ ending: ticket === undefined ? { ending: "refused", why: "unresolved", files: fromTop(ws, c.unresolved), fault: resolveWhere(ws, c.unresolved) } : { ending: "stopped", ticket, why: `git could not merge ${fromTop(ws, c.unresolved).join(", ")}, and the merge is not resolved. ${resolveWhere(ws, c.unresolved)}`, files: fromTop(ws, c.unresolved) }, said })
        // The run notes the commit, and its first words name it (`withByHand`, D259); where git refused what follows once the branch was moved, the run ends on that refusal, with the commit.
        : c.commit === undefined ? end({ said }) : end({ said, byHand: { commit: c.commit, line, files: heldFrom(c.within ?? "", c.files ?? []), ...(c.merged === true ? { merged: true as const } : {}) }, ...(c.refused === undefined ? {} : { refused: new GitRefused(ws.root, c.refused) }) }))
    if (ticket === undefined) return byHand([])
    const wasCut = cut.includes(ticket)
    type Kept = { readonly kept: Started; readonly changed: readonly Changed[] }
    return decide(hereOf(ws, ticket), (here) => {
      // Where the identities kept cannot serve, the commit's stand in, kept as that session's: by the record's step where the graph holds it, else by the ticket's checklist (D246); the commit the session started from, where the record names one git holds (D255).
      const keptNow: Flow<Kept | undefined, Fault> = decide(standing(ws, here, ticket, wasCut), (s): Flow<Kept | undefined, Fault> =>
        "none" in s ? end(undefined)
          : "kept" in s ? end({ kept: s.kept, changed: s.changed })
          : using(Files, (files) => decide(files.read(at(ws.root, ticketPath("active", ticket))), (written) => stoodIn(ws, here, ticket, s.standIn.vector ?? lastNamed(ws, written), s.standIn.kind ?? "work", s.standIn.from))))
      return decide(keptNow, (first): Flow<Told, Fault> => {
        if (first === undefined) return byHand([])
        // A place the step writes that is neither in the folder nor in the commit it is on is no path to commit.
        const there = (paths: readonly string[]): Flow<readonly string[], Fault> => using(Files, (files) => using(Git, (git) =>
          decide(each(paths, (p) => files.exists(at(ws.root, p))), (found) =>
            decide(git.presentAt(ws.root, paths.map((p) => ["HEAD", p] as const)), (held) => end(paths.filter((_, i) => found[i] === true || held.has(i)))))))
        const result = (k: Started, said: readonly string[]): Flow<Told, Fault> => sequence(
          decide(there(resultPaths(ws, k, here.ticket)), (paths) => paths.length === 0 ? end(undefined) : decide(committed({ folder: ws.root, line: here.line }, `the result of the step on ${k.vector}`, paths), (commit) =>
            commit === undefined ? end(undefined) : note(ws.root, { event: "commit made", run, ticket, commit, why: `the result of the step on ${k.vector}` }))),
          // The names record the manager wrote while the identities were kept, as they witness it, is committed alone (D288).
          wroteCommitted(ws, ws.root, here.line, run, ticket, k),
          settle(ws, ticket, k),
          byHand(said)
        )
        const k = first.kept
        if (first.changed.length === 0) return result(k, [])
        return sequence(
          // Asked at the start of the run, before any step, the entry names no vector (CALCULUS, "The check of the event log", D227).
          note(ws.root, { event: "user asked", run, ticket, why: `what changed while the session on ${k.vector} worked`, named: first.changed.length }),
          end({ ending: { ending: "waiting", ticket, vector: k.vector, question: changedQuestion(k.vector, first.changed, k.stood, ws.main, ticket), ruling: first.changed.length } satisfies Ending, said: [] })
        )
      })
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
    why: ending.ending === "refused" ? (ending.fault ?? ending.why) : ending.ending === "stopped" ? ending.why : ending.ending === "waiting" ? "the user is asked" : "the ticket is merged",
    // Where the last working session left what was refused as it was: where the no's findings or the user's reason, and what the session printed, are kept, which `stands` reads (REQ-ALG-012, D263).
    ...(ending.ending === "stopped" && ending.asWas !== undefined
      ? { result: AS_IT_WAS, ...(ending.asWas.by === "evaluation" ? { findings: ending.asWas.kept } : { path: ending.asWas.kept }), ...(ending.printed === undefined ? {} : { printed: ending.printed }) }
      : {})
  })

/**
 * `closing(x)`: `run ended` written, and the run ends as it reached. Where it
 * cannot be written, the run keeps that ending, since the log changes no
 * decision (L5), and says the log could not be written (D75).
 */
const closing = (root: string, run: string, ran: Ran): Flow<Ran> =>
  decide(outcome(ended(root, run, ran.ending)), (o) =>
    decide(logsStarted(root), (anew) => end({ ...("fault" in o ? { ...ran, logUnwritten: true as const } : ran), ...(anew > 0 ? { logRestarted: true as const } : {}) })))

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
    const { root, on, within } = opened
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
      const ending = decide(outcome(runOn(root, on, within, named, runId, manifest)), (r): Flow<RunGiven> => {
        // A fault met outside every repeat ends the run as refused; where it is in writing the log, the log holds nothing of it.
        if ("fault" in r) return r.fault._tag === "LogRefused" ? end(refusedFor(root, r.fault, logStarted)) : closing(root, runId, refusedFor(root, r.fault, logStarted))
        const b = r.value
        const byHand = b.byHand === undefined ? {} : { byHand: b.byHand }
        // A fault met after the commit of the user's change by hand ends the run the same way, with that commit, which its first words name (D259).
        if (b.fault !== undefined) return b.fault._tag === "LogRefused" ? end({ ...refusedFor(root, b.fault, logStarted), ...byHand }) : closing(root, runId, { ...refusedFor(root, b.fault, logStarted), ...byHand })
        return closing(root, runId, { ending: b.ending, logStarted, printed: b.printed, ...(b.noted === undefined ? {} : { noted: b.noted }), ...byHand })
      })
      // The run has reached its ending, whose words say first what it committed by hand: from here it no longer says them where it goes no further (D259).
      return decide(ending, (given) => using(Sessions, (sessions) => sequence(sessions.sayFirst(undefined), end(given))))
    })
  })
