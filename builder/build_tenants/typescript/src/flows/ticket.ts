/**
 * A ticket (REQ-FLOW-004): one file, the only record of the ticket, on the
 * board of three lanes. The user writes one with the product's command; the
 * framework writes only the simplest ticket, names a ticket, and moves a
 * ticket from lane to lane: to the active lane on main when it is pulled, with
 * the branch it leaves (`branch.ts`), and to the done lane on its own branch
 * before that branch is merged. Every move is made in the workspace's folder.
 *
 * A ticket's name is the date it was written, four characters of the content
 * identity of its text (C1) and its first words, so names need no shared
 * counter and sort by when the ticket was written.
 *
 * The command `ticket` is `open`, then a decision on whether words are given,
 * then the ticket file created (design, CALCULUS.md section 5).
 *
 * @uses C1 C11 C15 C14 C16 C17 H5
 * @is REQ-FLOW-004 REQ-FLOW-007
 */
import { nameWithReview, type Review } from "../algorithms/reviewed.js"
import { decide, end, fault, outcome, sequence, using } from "../kit/calculus.js"
import { now as clock, type Instant } from "../kit/clock.js"
import { writeFields } from "../kit/field_lines.js"
import { writtenPath } from "./changed.js"
import { FileRefused, Files } from "../services/files.js"
import { Git } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { Hold } from "../services/hold.js"
import { backlogName, inspect, reviewProblem, ticketSuffix, ticketText, type Blocked } from "./intake.js"
import { note } from "./events.js"
import { at, PLACES, ticketPath, type Fault } from "./workspace.js"

const two = (n: number): string => String(n).padStart(2, "0")

/** The name a ticket of this text, written now, is given. */
export const nameFor = (root: string, text: string, now: Instant): Flow<string, Fault> =>
  using(Git, (git) =>
    decide(git.identityOfText(root, text), (identity) => {
      // The date and the time to the second come first, so names sort by when the ticket was written.
      const date = `${two(now.local.year % 100)}${two(now.local.month)}${two(now.local.day)}`
      const time = `${two(now.local.hours)}${two(now.local.minutes)}${two(now.local.seconds)}`
      return end(date + "-" + time + "-" + ticketSuffix(text, identity))
    }))

type Withheld = { readonly withheld: string }
export type Written = { readonly written: string } | { readonly there: string } | { readonly reconciled: string }

/** The backlog file is the durable effect. Log only the event we observed
 * now. Publish the existing D227 identity last, without overwriting any
 * conflicting receipt. A missing identity can be reconciled under a new
 * decision. The event log never supplies a decision. */
const publish = (root: string, text: string, name: string, reviewed?: Review, confirmedDigest?: string, admission?: string): Flow<Written | Withheld, Fault> => {
  const confirm = confirmedDigest !== undefined
  const path = ticketPath("backlog", name)
  const ticket = at(root, path)
  const receipt = at(root, writtenPath(name))
  return using(Files, files => {
    const finish = using(Git, git => decide(git.identityOfText(root, text), id =>
      decide(files.hashed(ticket), observed => (confirm ? observed?.sha256 !== confirmedDigest : observed?.text !== text)
        ? fault(new FileRefused(ticket, "The ticket no longer contains the exact request."))
        : sequence(
          note(root, { event: confirm ? "ticket confirmed" : "ticket written", ticket: name, path, result: id, ...(admission ? { admission } : {}) }),
          decide(files.create(receipt, id + "\n"), made => made === "written"
            ? end<Written>(confirm ? { reconciled: name } : { written: name })
            : fault(new FileRefused(receipt, "A receipt appeared during the write.")))
        ))))
    const complete = decide(outcome(finish), result => "value" in result ? end(result.value) :
      fault(new FileRefused(ticket, "Check the existing file before retrying. Its receipt is unresolved. " + result.fault.why)))
    return decide(files.fileHere(receipt), present => present
      ? decide(files.fileHere(ticket), exists => exists && !confirm
        ? end<Written>({ there: name })
        : fault(new FileRefused(receipt, "A receipt already exists. Reconcile the current board.")))
      : decide(files.fileHere(at(root, PLACES.log)), () => {
        // Recheck the current selection even when reconciling a ticket
        // that predates the review and has no suffix of its own.
        return decide(reviewed ? reviewProblem(root, reviewed) : end(undefined), (why): Flow<Written | Withheld, Fault> =>
          why ? end({ withheld: why }) : confirm ? complete :
            decide(files.create(ticket, text), got => got === "written" ? complete : end<Written>({ there: name })))
      }))
  })
}

/** Write a new ticket in the user's words. Never commit the user's change here. */
export const writeTicket = (root: string, words: string, admission?: string, reviewed?: Review): Flow<Written | Withheld, Fault> => {
  const text = ticketText(words)
  return decide(nameFor(root, text, clock()), name =>
    publish(root, text, reviewed ? nameWithReview(name, reviewed) : name, reviewed, undefined, admission))
}

/** What the command `ticket` gives: why it is refused, or the ticket it wrote or found there. */
export type TicketWritten = Written | Blocked | Withheld

/** A ticket command on a governed workspace needs a matching offer. Read
 * again under the same workspace hold as every other governed creation. */
export const ticket = (folder: string, words: string, admission?: string): Flow<TicketWritten, Fault> =>
  decide(inspect(folder, words, admission === undefined), (first): Flow<TicketWritten, Fault> => {
    if ("plain" in first) return writeTicket(first.plain, words)
    if (!("proposal" in first)) return end(first)
    const proposed = first.proposal
    if (proposed.action === "hold") return end({ withheld: proposed.reason })
    if (!("admission" in proposed)) return end({ withheld: "Use " + proposed.carrier + "." })
    if (admission !== proposed.admission) return end({ withheld: "Obtain a current decision with triage." })
    const attempt = decide(inspect(folder, words, false), (now): Flow<TicketWritten, Fault> => {
      if (!("proposal" in now) || now.root !== first.root || now.notes !== first.notes ||
          !("admission" in now.proposal) || now.proposal.action !== proposed.action || now.proposal.admission !== admission)
        return end({ withheld: "The decision changed. Reconcile the workspace." })
      return now.proposal.action === "reconcile"
        ? publish(now.root, ticketText(words), backlogName(now.proposal.carrier),
            now.proposal.context.reviewed, now.proposal.observed, now.proposal.admission)
        : writeTicket(now.root, words, now.proposal.admission, now.proposal.context.reviewed)
    })
    return using(Hold, holds => decide(holds.holding(at(first.notes, "intake"), attempt), result =>
      end("done" in result ? result.done : { withheld: "Another creation may be in progress. Read the board again." })))
  })

/** The simplest ticket: build the workspace to the specification as it stands. Written in the backlog, in the folder, on main. */
export const writeSimplest = (root: string): Flow<string, Fault> =>
  using(Files, (files) => {
    const now = clock()
    const text = `Build the workspace to the specification as it stands.\n\n${writeFields([["simplest", "yes"], ["written", now.written]])}`
    return decide(nameFor(root, text, now), (name) => sequence(files.create(at(root, ticketPath("backlog", name)), text), end(name)))
  })
