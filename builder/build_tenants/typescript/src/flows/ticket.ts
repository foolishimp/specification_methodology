/**
 * A ticket (REQ-FLOW-004): one file, the only record of the ticket, on the
 * board of three lanes. The user writes one with the product's command; the
 * framework writes only the simplest ticket, names a ticket, and moves a
 * ticket from lane to lane: to the active lane on main when it is pulled, and
 * to the done lane on its own branch before that branch is merged.
 *
 * A ticket's name is the date it was written, four characters of the content
 * identity of its text (C1) and its first words, so names need no shared
 * counter and sort by when the ticket was written.
 *
 * @uses C1 C15 C14 C16 H5
 * @is REQ-FLOW-004
 */
import * as Effect from "effect/Effect"
import { now as clock, type Instant } from "../kit/clock.js"
import { writeFields } from "../kit/field_lines.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { committed } from "./commit.js"
import { note } from "./events.js"
import { at, lineOf, ticketPath, type Fault, type Lane, type Workspace } from "./workspace.js"

const two = (n: number): string => String(n).padStart(2, "0")

/** The name a ticket of this text, written now, is given. */
export const nameFor = (root: string, text: string, now: Instant): Flow<string, Fault> =>
  Effect.gen(function*() {
    const identity = yield* (yield* Git).identityOfText(root, text)
    // The date and the time to the second come first, so names sort by when the ticket was written.
    const date = `${two(now.local.year % 100)}${two(now.local.month)}${two(now.local.day)}`
    const time = `${two(now.local.hours)}${two(now.local.minutes)}${two(now.local.seconds)}`
    const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w !== "").slice(0, 4).join("-")
    return `${date}-${time}-${identity.slice(0, 4)}${words === "" ? "" : `-${words}`}`
  })

export type Written = { readonly written: string } | { readonly there: string }

/** Writes a ticket in the backlog on main, in the user's words. It is not committed: a run commits what the user left. */
export const writeTicket = (root: string, words: string): Flow<Written, Fault> =>
  Effect.gen(function*() {
    const text = words.endsWith("\n") ? words : `${words}\n`
    const name = yield* nameFor(root, text, clock())
    const got = yield* (yield* Files).create(at(root, ticketPath("backlog", name)), text)
    return got === "written" ? { written: name } : { there: name }
  })

/** The simplest ticket: build the workspace to the specification as it stands. Written in the backlog on main. */
export const writeSimplest = (root: string): Flow<string, Fault> =>
  Effect.gen(function*() {
    const now = clock()
    const text = `Build the workspace to the specification as it stands.\n\n${writeFields([["simplest", "yes"], ["written", now.written]])}`
    const name = yield* nameFor(root, text, now)
    yield* (yield* Files).create(at(root, ticketPath("backlog", name)), text)
    return name
  })

/** Moves a ticket from one lane to another in a checkout, and commits that move and nothing else: on main in main's own folder, on the ticket's branch in its checkout. */
export const move = (ws: Workspace, folder: string, ticket: string, from: Lane, to: Lane): Flow<void, Fault> =>
  Effect.gen(function*() {
    yield* (yield* Files).move(at(folder, ticketPath(from, ticket)), at(folder, ticketPath(to, ticket)))
    const line = folder === ws.root ? ws.main : lineOf(ticket)
    const commit = yield* committed({ root: ws.root, folder, line }, `board: ${ticket} to ${to}`, { paths: [ticketPath(from, ticket), ticketPath(to, ticket)] })
    if (commit !== undefined) yield* note(ws.root, { event: "commit made", ticket, commit, why: `${ticket} moved to ${to}` })
  })
