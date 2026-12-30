/**
 * Compare before creating a ticket. Read the workspace and return references.
 * A decision about meaning comes from the workspace owner. An admission binds
 * their decision to the command and all the inputs read for it. It is not a
 * credential. The client can present it but cannot supply the decision.
 *
 * @uses C1 C11 C14 C17
 * @is REQ-FLOW-004 REQ-INTERFACE-001
 */
import { isPlace } from "../graph/terms.js"
import { commandName, marked, nameWithReview, referenceOf, reviewOf, validDigest, type Review } from "../algorithms/reviewed.js"
import { decide, each, end, outcome, using } from "../kit/calculus.js"
import { anything, read, writeLine } from "../kit/lossless_encoding.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { writtenPath } from "./changed.js"
import { elsewhere, mainOf, placedOf } from "./branch.js"
import { at, open, openWorkspace, PLACES, SettingsShape, laneNames, reviewedIn, ticketPath, ticketLines, userPart, withLines,
  type Fault, type Opened, type Workspace } from "./workspace.js"

export interface Comparison {
  readonly reviewed?: Review
  readonly request: string
  readonly subject: string
  readonly sourceCount: number
  readonly ticketCount: number
  readonly matches: number
  readonly sources: readonly string[]
  readonly tickets: readonly string[]
}

export type Proposal =
  | { readonly action: "hold"; readonly reason: string; readonly context?: Comparison }
  | { readonly action: "continue" | "satisfied"; readonly carrier: string; readonly evidence: string; readonly context: Comparison }
  | { readonly action: "reconcile"; readonly observed: string; readonly carrier: string; readonly admission: string; readonly evidence: string; readonly context: Comparison }
  | { readonly action: "create"; readonly admission: string; readonly evidence: string; readonly context: Comparison }

export type Blocked = Exclude<Opened, { readonly root: string }> | { readonly refused: "no words" } | { readonly elsewhere: string }
export type Inspection = Blocked | { readonly plain: string } |
  { readonly proposal: Proposal; readonly root: string; readonly notes: string }

export const hold = (reason: string): Proposal => ({ action: "hold", reason })
// Limit only the initial references. Every file still participates in the
// comparison. The decision names its own evidence and ticket separately.
const preview = (paths: readonly string[]) => paths.slice(0, 16)
const safe = (path: string) => isPlace(path) && !path.includes("\\") && !path.includes("\0")

/** The writer and the comparison agree on the exact file, including the
 * final newline. A name only identifies a candidate. It never grants repair. */
export const ticketText = (words: string): string => words.endsWith("\n") ? words : words + "\n"
// There are at most two inputs for these bytes. Never strip a second LF.
// Keep the raw ID for grants, and check both IDs for contrary decisions.
const otherWording = (words: string): string | undefined => {
  const written = ticketText(words)
  const shorter = written.slice(0, -1)
  return ticketText(shorter) !== written ? undefined : words === written ? shorter : written
}

export const ticketSuffix = (text: string, id: string): string => {
  const slug = text.toLowerCase().split(/[^a-z0-9]+/).filter(w => w !== "").slice(0, 4).join("-")
  return id.slice(0, 4) + (slug ? "-" + slug : "")
}
/** After the command prefix matched, ask whether this unmarked suffix
 * could be emitted by this writer for any words. Reuse its slug rules.
 * A plausible name alone still requires a receipt. */
const possibleSuffix = (name: string): boolean => {
  const suffix = name.slice(14)
  return suffix === ticketSuffix(suffix.slice(5), suffix)
}

export const backlogName = (path: string): string => path.slice(PLACES.lanes.backlog.length + 1, -3)

/** Recover only a round-tripped framework suffix beginning with departure
 * from this main line. Both reconciliation and pull bind the entire file. */
const originalTicket = (body: string, main: string) => {
  const lines = ticketLines(body)
  const original = userPart(body)
  const left = lines[0]
  return left?.line === "left" && left.branch === main && withLines(original, lines) === body ? original : body
}

const localBasis = (root: string, definition: string): Flow<boolean, Fault> =>
  !safe(definition) ? end(false) : using(Files, files =>
    decide(each([PLACES.settings, PLACES.graph, PLACES.registry, definition], path =>
      files.fileHere(at(root, path))), checks => end(checks.every(Boolean))))

const ticketPaths = (root: string) =>
  decide(each(["active", "backlog", "done"] as const, lane =>
    decide(laneNames(root, lane), names =>
      end(names.map(name => ticketPath(lane, name))))), lanes => end(lanes.flat()))

/** Only a configured digest selects the manifest. Recheck it on each
 * comparison, including the one under the write hold. */
const compare = (ws: Workspace, words: string, find?: string): Flow<Proposal, Fault> => {
  const digest = ws.settings.intake?.reviewed
  if (digest === undefined) return compareBoard(ws, words, find)
  if (!validDigest(digest)) return end(hold("Select one lowercase SHA-256 for the reviewed inputs."))
  const ref = referenceOf(digest)
  // Read members after the potentially long board scan. This also rechecks
  // the selected files immediately before relying on a continuation.
  return decide(compareBoard(ws, words, find, ref), proposal =>
    decide(reviewProblem(ws.root, ref), why => end(why ? hold(why) : proposal)))
}

export const reviewProblem = (root: string, ref: Review): Flow<string | undefined, Fault> =>
  using(Git, git => decide(git.files(root), paths =>
    using(Files, files => decide(outcome(files.reviewed(root, ref, paths)), checked =>
      end("fault" in checked ? "Reviewed input refused at " + checked.fault.path +
        " (" + checked.fault.why + ")." : undefined)))))

// A recorded reference survives changes of the current selection. Never
// interpret a missing or malformed selection as an ordinary continuation.
const mismatch = (name: string, selected: string | undefined): boolean => {
  const ref = reviewOf(name)
  return commandName(name) && marked(name) && (!ref || ref.sha256 !== selected)
}

/** C1 uses the selected sources and actual lane contents. Fail on unreadable
 * references. Never accept a caller's list of tickets in place of the board. */
const compareBoard = (ws: Workspace, words: string, find?: string, reviewed?: Review): Flow<Proposal, Fault> => {
  const { root, product, release, settings } = ws
  const profile = settings.intake
  if (!profile || !product || !release || !release.manifest || !release.uri)
    return end(hold("Recover the selected Product, Method and intake settings."))
  // Normalise settings below to exclude the incoming decision itself.
  const basis = [...ws.basis].filter(([path]) => path !== PLACES.settings)
  const sources = [...basis.map(([path]) => path), ...profile.sources]
  if (!profile.sources.length || !sources.every(safe) || new Set(sources).size !== sources.length)
    return end(hold("Name distinct evidence files inside the workspace."))
  return decide(ticketPaths(root), tickets => {
    const board = new Set(tickets)
    if (profile.sources.some(path => board.has(path))) return end(hold("Tickets are already included in the comparison."))
    return using(Files, files => decide(each([...profile.sources, ...tickets], path => {
      const full = at(root, path)
      return decide(files.exists(full), present => !present ? end(undefined) :
        decide(files.real(full), real => real !== full ? end(undefined) :
          decide(files.hashed(full), value => end(value && {
            sha256: value.sha256,
            match: !find || [path, value.text].some(text => text.toLowerCase().includes(find.toLowerCase())),
            hasText: path === profile.review?.evidence && !!value.text.trim(),
            exact: board.has(path) && originalTicket(value.text, ws.main) === ticketText(words),
            sameWords: board.has(path) && userPart(value.text).trim() === words.trim()
          }))))
    }), values => {
      const missing = values.findIndex(v => !v)
      if (missing >= 0) return end(hold("Recover the workspace file " + [...profile.sources, ...tickets][missing] + "."))
      const pins = values.map(v => v?.sha256)
      const material = [root, ws.within, ws.on, basis, { ...settings, intake: { sources: profile.sources, ...(reviewed && { reviewed: reviewed.sha256 }) } }, tickets, pins]
      const review = profile.review
      return using(Git, git => decide(git.identityOfText(root, writeLine(anything, material)), subject =>
        decide(git.identityOfText(root, words), (request): Flow<Proposal, Fault> => {
          // Filtering affects only the preview. A lookup never narrows authority,
          // the comparison, the material subject or validation at the write.
          const hits = tickets.filter((_, i) => values[profile.sources.length + i]?.match)
          const context = { request, subject, ...(reviewed && { reviewed }), sourceCount: sources.length, ticketCount: tickets.length,
            sources: preview(sources), tickets: preview(hits), matches: hits.length }
          const wait = (reason: string): Flow<Proposal> => end({ action: "hold", reason, context })
          if (!review) return wait("Compare this request with the named sources and tickets.")
          if (review.subject !== subject) return wait("The subject changed. Reconcile the current board and evidence.")
          if (!review.requests.includes(request)) return wait("Obtain a comparison covering these words.")
          const index = profile.sources.indexOf(review.evidence)
          if (index < 0 || !values[index]?.hasText) return wait("Supply the comparison evidence in the selected sources.")
          if (review.decision === "disputed") return wait("Resolve the disputed comparison.")
          if (review.carrier && mismatch(review.carrier.slice(review.carrier.lastIndexOf("/") + 1, -3), profile.reviewed))
            return wait("Restore the original reviewed input selection for " + review.carrier)
          if (review.decision === "reconcile") {
            const carrier = review.carrier
            if (!carrier || !carrier.startsWith(PLACES.lanes.backlog + "/") || review.requests.length !== 1)
              return wait("Confirm one surviving backlog file and one exact request.")
            const atTicket = tickets.indexOf(carrier)
            if (atTicket < 0 || !values[profile.sources.length + atTicket]?.exact ||
                values.filter(value => value?.sameWords).length !== 1)
              return wait("Reconcile the original words and all competing tickets first.")
            const name = backlogName(carrier)
            const text = ticketText(words)
            return decide(git.identityOfText(root, text), id => {
              const plain = name.slice(0,14) + ticketSuffix(text, id)
              // The receipt recovers the original creation. A review selected
              // later constrains this decision without changing that identity.
              const original = reviewOf(name)
              if (!commandName(name) || name !== (original ? nameWithReview(plain, original) : plain))
                return wait("Recover the original ticket path and unmodified file.")
              return decide(files.fileHere(at(root, writtenPath(name))), present => present
                ? wait("A receipt already exists. Check it without overwriting it.")
                : decide(git.identityOfText(root, writeLine(anything, [subject, request, review])), admission =>
                  end({ action: "reconcile", observed: values[profile.sources.length + atTicket]!.sha256, admission, carrier, evidence: review.evidence, context })))
            })
          }
          if (review.decision !== "create") {
            return review.carrier && tickets.includes(review.carrier)
              ? end({ action: review.decision, carrier: review.carrier, evidence: review.evidence, context })
              : wait("Locate the current ticket for this decision.")
          }
          if (review.carrier !== undefined || review.requests.length !== 1)
            return wait("Limit creation to one uncovered request without an existing carrier.")
          const same = tickets.find((_, i) => values[profile.sources.length + i]?.sameWords)
          if (same) return wait("Reconcile the identical request already recorded at " + same + ".")
          if (userPart(ticketText(words)) !== ticketText(words))
            return wait("Keep framework lines out of the request. Use the original words.")
          const gap = review.gap
          if (!gap || ![gap.owner, gap.constraints, gap.reuse, gap.interaction, gap.increment, gap.disproof]
              .every(field => field.trim()) || (tickets.length && !gap.against.length) ||
              !gap.against.every(path => board.has(path)) || new Set(gap.against).size !== gap.against.length)
            return wait("Record the owner, constraints, reuse, interaction, increment and disproof. Compare against current ticket paths.")
          // Only the recorded scope can establish a contradiction. The
          // operator supplies equivalences and resolves them with evidence.
          const other = otherWording(words)
          const allowed = decide(other === undefined ? end(undefined) : git.identityOfText(root, other), alternate =>
            permitsAtTips(root, ws.main, prior => {
              const decision = prior?.review
              return !decision || decision.decision === "create" ||
                !decision.requests.some(id => id === request || id === alternate)
            }))
          return decide(allowed, permitted => !permitted
            ? wait("Reconcile the committed comparison for these words before creation.")
            : decide(git.identityOfText(root, writeLine(anything, [subject, request, review])), admission =>
              end({ action: "create", admission, evidence: review.evidence, context })))
        })))
    }))
  })
}

/** Compare with the settings already present at each applicable branch
 * tip. The host owns those commits. No history search or extra ledger. */
const permitsAtTips = (root: string, main: string,
  permits: (profile: Workspace["settings"]["intake"]) => boolean): Flow<boolean, Fault> =>
  using(Git, git => {
    const refs = main === "HEAD" ? ["HEAD"] : ["HEAD", main]
    return decide(git.presentAt(root, refs.map(ref => [ref, PLACES.settings] as const)), present =>
      decide(each(refs.filter((_, i) => present.has(i)), ref =>
        decide(git.textAt(root, ref, PLACES.settings), data => {
          const previous = read(SettingsShape, data ?? "")
          return end("value" in previous && permits(previous.value.intake))
        })), answers => end(answers.every(Boolean))))
  })

export const permitsPlainIntake = (root: string, main: string): Flow<boolean, Fault> =>
  permitsAtTips(root, main, profile => !profile)

/** Reuse the normal command entry. Only an unselected plain ticket command
 * can reach the earlier path. A presented admission can never downgrade. */
export const inspect = (folder: string, words: string, plain: boolean, find?: string): Flow<Inspection, Fault> =>
  decide(open(folder), (opened): Flow<Inspection, Fault> => {
    if ("refused" in opened) return end(opened)
    if (!words.trim()) return end({ refused: "no words" })
    const { root, on, within } = opened
    const stop = (reason: string): Flow<Inspection> => end({ proposal: hold(reason), root, notes: "" })
    return decide(placedOf(root, on, within), placed => {
      const off = elsewhere(placed)
      if (off !== undefined) return end({ elsewhere: off })
      return using(Files, files => decide(files.read(at(root, PLACES.settings)), text => {
        const settings = read(SettingsShape, text ?? "")
        if ("refused" in settings) return stop("Repair the workspace settings.")
        if (!settings.value.intake) {
          if (!plain) return stop("Select governed intake in the workspace settings.")
          return decide(permitsPlainIntake(root, mainOf(placed) ?? "HEAD"), permitted => permitted
            ? end({ plain: root })
            : stop("Restore the governed intake selected in the committed settings before writing a ticket."))
        }
        return decide(localBasis(root, settings.value.definition), local =>
          !local ? stop("Recover the local settings, graph, registry and definition.") :
          decide(openWorkspace(root, mainOf(placed) ?? "HEAD", within, on), ws =>
            "refused" in ws ? stop(ws.refused.map(r => r.says).join("\n")) :
            decide(compare(ws, words, find), proposal => end({ proposal, root, notes: ws.notes }))))
      }))
    })
  })

/** A creation only admitted a backlog file. Its first pull needs a current
 * comparison on that file. Keep the user's existing right to add work by
 * hand. Only a command-named ticket has a command identity to check. */
export const beforePull = (ws: Workspace, name: string): Flow<{ readonly admission?: string; readonly reviewed?: string } | string, Fault> => {
  const root = ws.root
  const carrier = ticketPath("backlog", name)
  return using(Files, files => decide(openWorkspace(root, ws.main, ws.within, ws.on), current => {
    if ("refused" in current || (ws.settings.intake && !current.settings.intake))
      return end("Restore the selected intake before pulling " + carrier)
    if (mismatch(name, current.settings.intake?.reviewed))
      return end("Restore the original reviewed input selection for " + carrier)
    if (!current.settings.intake) return decide(permitsPlainIntake(root, ws.main), permitted =>
      end(permitted ? {} : "Restore the committed intake before pulling " + carrier))
    const review = current.settings.intake.review
    return decide(localBasis(root, current.settings.definition), local =>
      !local ? end("Recover the local settings, graph, registry and definition.") :
      decide(files.fileHere(at(root, carrier)), present =>
        decide(present ? files.read(at(root, carrier)) : end(undefined), body => {
          if (!body) return end("Recover the current file " + carrier)
          const retained = reviewedIn(body)
          if (retained !== undefined && retained !== current.settings.intake?.reviewed)
            return end("Restore the original reviewed input selection for " + carrier)
          const written = originalTicket(body, current.main)
          return using(Git, git => decide(git.identityOfText(root, written), id => {
            // Strip a writer terminator only when the whole file was not reviewed.
            const words = written.endsWith("\n") && !review?.requests.includes(id)
              ? otherWording(written) ?? written : written
            return decide(compare(current, words), decision => {
              if (decision.action !== "continue" || decision.carrier !== carrier)
                return end("Obtain a current continuation decision for " + carrier + " before pulling it" +
                  (current.settings.intake?.reviewed && decision.action === "hold" ? ". " + decision.reason.replace(/\.$/, "") : ""))
              const allowed = decide(git.identityOfText(root, writeLine(anything,
                [decision.context.subject, decision.context.request, review])), admission => end({ admission,
                  ...(decision.context.reviewed && { reviewed: decision.context.reviewed.sha256 }) }))
              // A conflict overrides every name. Grammar only matters if no receipt survived.
              const expected = commandName(name) && (marked(name) || possibleSuffix(name))
              const receipt = at(root, writtenPath(name))
              return decide(files.fileHere(receipt), stored =>
                !stored && !expected ? allowed :
                decide(stored ? files.read(receipt) : end(undefined), (recorded): Flow<string | { admission: string; reviewed?: string }, Fault> =>
                  recorded === id + "\n" ? allowed :
                    end("Reconcile the missing or conflicting receipt for " + carrier +
                      ". Use reconcile only for a missing receipt. Preserve conflicts and restore the original request before retrying." +
                      (!stored && !marked(name) ? " If you wrote this ticket by hand, give it a distinct handwritten name and obtain a new continuation decision." : ""))))
            })
          }))
        })))
  }))
}

/** Validate the same selection before recording local edits. Keep the
 * separate check at pull, because the board can change in between. */
export const beforeRecording = (ws: Workspace, name: string, lane: "active" | "backlog"): Flow<string | undefined, Fault> => {
  const selected = ws.settings.intake?.reviewed
  const path = ticketPath(lane, name)
  const restore = "Restore the original reviewed input selection and ticket binding for " + path
  if (mismatch(name, selected)) return end(restore)
  // A pending comparison can be consumed or replaced. Compare the actual
  // ticket with its committed departure before trusting any local edits.
  const refs = ws.main === "HEAD" ? ["HEAD"] : ["HEAD", ws.main]
  return using(Git, git => decide(each(refs, ref => git.textAt(ws.root, ref, path)), committed =>
    using(Files, files => decide(files.fileHere(at(ws.root, path)), present =>
      decide(present ? files.read(at(ws.root, path)) : end(undefined), body => {
        const bound = reviewedIn(body ?? "")
        if (committed.some(text => {
          const prior = reviewedIn(text ?? "")
          return prior !== undefined && prior !== bound
        }) || (bound !== undefined && bound !== selected)) return end(restore)
        if (selected === undefined) return end(undefined)
        if (lane === "backlog")
          return decide(beforePull(ws, name), result => end(typeof result === "string" ? result : undefined))
        // A selection for some other ticket cannot block ordinary hand edits.
        const carrier = ws.settings.intake?.review?.carrier
        if (!bound && !reviewOf(name) && carrier !== path && carrier !== ticketPath("backlog", name))
          return end(undefined)
        return validDigest(selected) ? reviewProblem(ws.root, referenceOf(selected))
          : end("Select one lowercase SHA-256 for the reviewed inputs.")
      })))))
}
