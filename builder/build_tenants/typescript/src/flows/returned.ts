/**
 * What follows a trespass (REQ-FLOW-005 step 3). When `trespass` returns
 * files, the run ends as stopped naming them, and the framework writes which
 * files were returned, in main's local folder. No run starts until the user
 * has answered, with the product's command for an answer, that those files
 * are accepted as they now stand; the user may put a file right first. The
 * answer is written in the ticket's checkout with the files' content
 * identities as they then are (C1), in its one written form (C14), and is
 * committed with the files themselves (C13): those of the checkout on the
 * ticket's branch, those of main's own folder on main. So a session's change
 * to a protected file reaches main only after that answer.
 *
 * The record and the answer lie in places `trespass` protects: a session that
 * writes either, forged or not, is itself returned. Git's pointers the record
 * names, a branch or the line the checkout is on, are given as git reads them
 * (D62).
 *
 * @uses C1 C13 C14 H1
 * @is REQ-FLOW-005 REQ-FLOW-006
 */
import * as Effect from "effect/Effect"
import { list, read, record, text, write } from "../kit/lossless_encoding.js"
import { covers } from "../kit/place_containment.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import { Hold } from "../services/hold.js"
import { Questions } from "../services/questions.js"
import type { Flow } from "../services/services.js"
import { committed, foundIn } from "./commit.js"
import { note } from "./events.js"
import { at, CHECKED_OUT, checkoutOf, checkoutPlace, holdOf, lineOf, PLACES, pointersOf, POINTERS, seenFrom, type Fault } from "./workspace.js"

/** The files a session changed that it may not, by their paths from the workspace's folder, and the ticket it worked on. */
export interface Returned {
  readonly ticket: string
  readonly files: readonly string[]
}

const ReturnedShape = record({ ticket: text, files: list(text) })

/** Writes which files were returned; once they are accepted, that none is. */
export const writeReturned = (root: string, returned: Returned): Flow<void, Fault> =>
  Effect.gen(function*() {
    yield* (yield* Files).write(at(root, PLACES.returned), write(ReturnedShape, returned))
  })

/**
 * The files returned that the user has not yet accepted, or none. A record
 * that cannot be read is no acceptance: it is named itself, and the user's
 * answer of yes writes it again.
 */
export const returnedOf = (root: string): Flow<Returned | undefined> =>
  Effect.gen(function*() {
    const written = yield* (yield* Files).read(at(root, PLACES.returned))
    if (written === undefined) return undefined
    const got = read(ReturnedShape, written)
    if (!("value" in got)) return { ticket: "", files: [PLACES.returned] }
    return got.value.files.length === 0 ? undefined : got.value
  })

export type Accepted =
  | { readonly accepted: string; readonly files: readonly string[]; readonly path: string }
  | { readonly refused: string }

/**
 * The user's answer on the files returned: yes accepts them as they now stand.
 * The answer is written with their identities as they now are and committed
 * with them, the checkout's on the ticket's branch and main's on main; then
 * the record says that no file is returned.
 */
export const accept = (root: string, main: string, says: "yes" | "no", workspace: string): Flow<Accepted, Fault> =>
  Effect.gen(function*() {
    const returned = yield* returnedOf(root)
    if (returned === undefined) return { refused: "No file is returned, so there is nothing to accept." }
    if (says === "no") {
      return {
        refused: `A session changed files it may not: ${returned.files.join(", ")}. No run starts until you accept them as they now stand. Put any of them right first if you want, then answer yes: stdo-builder answer ${workspace} yes.`
      }
    }
    const files = yield* Files
    const ticket = returned.ticket
    const checkout = ticket === "" ? root : checkoutOf(root, ticket)
    const there = ticket !== "" && (yield* files.exists(checkout))
    const place = there ? checkoutPlace(ticket) : undefined
    const inCheckout = place === undefined ? [] : returned.files.filter((f) => covers(place, f) && f !== place).map((f) => f.slice(place.length + 1))
    const onMain = returned.files.filter((f) => place === undefined || !covers(place, f))
    const body = Effect.gen(function*() {
      const pointers = yield* pointersOf(root, main, there ? ticket : undefined)
      const pointing = new Map([...pointers.main, ...[...pointers.checkout].map(([p, points]) => [`${place}/${p}`, points] as const)])
      const isPointer = (f: string): boolean => covers(POINTERS, f) || (place !== undefined && f === `${place}/${CHECKED_OUT}`)
      const found = yield* foundIn({ root, folder: root }, returned.files.filter((f) => !isPointer(f)))
      const now = yield* (yield* Git).fileIdentities(root, found)
      const on: Record<string, string> = {}
      for (const f of returned.files) on[f] = (isPointer(f) ? pointing.get(f) : now.get(f)) ?? "absent"
      const folder = there ? checkout : root
      yield* (yield* Questions).answer(at(folder, PLACES.accepted), { says: "yes", on })
      const path = there ? seenFrom(ticket, PLACES.accepted) : PLACES.accepted
      yield* note(root, { event: "answer written", ...(ticket === "" ? {} : { ticket }), result: "yes", path, files: returned.files })
      const message = "answer: the files returned are accepted as they now stand"
      const onBranch = yield* committed({ root, folder, line: there ? lineOf(ticket) : main }, message, { paths: [PLACES.accepted, ...(there ? inCheckout : onMain)] })
      if (onBranch !== undefined) yield* note(root, { event: "commit made", ...(ticket === "" ? {} : { ticket }), commit: onBranch, why: "the user accepted the files returned" })
      if (there && onMain.length > 0) {
        const toMain = yield* committed({ root, folder: root, line: main }, message, { paths: onMain })
        if (toMain !== undefined) yield* note(root, { event: "commit made", commit: toMain, why: "the user accepted the files returned, in the workspace's own folder" })
      }
      yield* writeReturned(root, { ticket, files: [] })
      return { accepted: ticket, files: returned.files, path } satisfies Accepted
    })
    if (ticket === "") return yield* body
    const held = yield* (yield* Hold).holding(holdOf(root, ticket), body)
    return held === "held" ? { refused: `A run is at work on the ticket ${ticket}. Answer when it has ended.` } : held.done
  })
