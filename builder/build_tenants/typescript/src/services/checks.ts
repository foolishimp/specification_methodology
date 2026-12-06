/**
 * The checks service: the framework runs the checks the graph declares of an
 * asset against the workspace's folder as it is now (REQ-FLOW-001, and the term "Check":
 * no language model, the same result on the same workspace). A command is
 * started through the supervised child (C12); a result is kept under the
 * identities of what the check reads, and used again only for exactly that
 * content (C4, CALCULUS L2). A check that cannot be run says so.
 *
 * Finding the names a `traced` check follows is the pattern search of H4. A
 * `traced` check leaves out of the names it finds in `into` those of each
 * family it declares to be another product's, and cannot be run where it so
 * declares a family the requirements have (D83).
 *
 * A check is not run again on content it has already judged, which keeps
 * the framework's own time for a step within REQ-PARAM-002.
 *
 * A `references` check is the method's own reference check, run by the
 * method's manager over the asset's pages against the definition file, and
 * read through C14; whether the manager has it is asked of the manager once,
 * and no version is read (REQ-METHOD-007, D272). A report the method gives as
 * a measure, for a product that has not recorded adoption of its rule, is
 * yes, and the count of its lines is kept for the run to say once (D274).
 * For a product that has recorded it, where the manager has the method's
 * names record, the record is written with the manager's command before the
 * check is run, as the method orders them, once a reading: before the first
 * reference check that the reading runs (D282, D283). What the manager wrote
 * is stored in git by its identity and noted in the framework's own folder,
 * with the line the folder is on: a file at the record's place is the record
 * only where it is what a note names (D284). On any outcome of the command
 * but those that declare the record written, a write that changed the
 * record's place across the call is noted as well, and a note git or the
 * file refuses is held for the run, which commits the record alone from it
 * (D286). Where a record from a session's start is kept on the ticket, the
 * write is witnessed in it too, before the note, so it outlasts the run until
 * the step's result is committed (D288). The notes a report
 * lists apart from its lines are counted and given apart, never as a
 * failure (D283).
 *
 * @uses C1 C2 C3 C4 C5 C12 C14 C16 H1 H4 H5 H6
 * @is REQ-FLOW-001 REQ-FLOW-005 REQ-ALG-004 REQ-METHOD-005 REQ-METHOD-007
 */
import { now } from "../kit/clock.js"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import type * as ChildProcessSpawner from "effect/process/ChildProcessSpawner"
import type { Identities } from "../kit/content_addressing.js"
import { fieldsOf } from "../kit/field_lines.js"
import { anything, read, record, text, write as written } from "../kit/lossless_encoding.js"
import { difference } from "../kit/map_difference.js"
import { memo } from "../kit/memo.js"
import { formOf, namesIn, type Form } from "../kit/pattern_search.js"
import { withPaths } from "../kit/path_in_command.js"
import { covers } from "../kit/place_containment.js"
import { supervise } from "../kit/supervised_child.js"
import type { Tri } from "../kit/three_valued.js"
import { covered, type Check, type Run } from "../graph/terms.js"
import { Files } from "./files.js"
import { Git } from "./git.js"

/** Where a check is run: the workspace's folder as it is now. */
export interface Site {
  /** The workspace's folder, by its absolute path. */
  readonly folder: string
  /** The ticket as main, the branch the ticket left, holds it, read from git by that branch and the ticket's path (D239); none where main holds none there. */
  readonly onMain?: string
  /** The identities of the whole folder, and of the assets and the ticket (C1). */
  readonly tree: Identities
  /** The path of the branch's ticket, where there is one. */
  readonly ticket?: string
  /** The ticket's path on main, where main has it in another lane than the branch. */
  readonly ticketOnMain?: string
  /** The paths of each node's asset, by the node's name. */
  readonly places: ReadonlyMap<string, readonly string[]>
  /** What the framework and an evaluating session write between readings (`apart` of trespass). */
  readonly apart: readonly string[]
  /** How long a command may run. */
  readonly minutes: number
  /** The node whose checks are run, by its name: the asset a `references` check reads (D272). */
  readonly at: string
  /** The definition file, by its path from the folder, which a `references` check is run against (D272). */
  readonly definition: string
  /** Whether the definition file records the product's adoption of the method's rule of reference binding (D274, D282). */
  readonly adopts: boolean
  /** Whether the reading may have the manager write the method's names record: on a ticket's branch, and never on main (D283). */
  readonly records: boolean
  /**
   * The method's names record, by its path from the folder; the place, from the folder, where the framework notes what the manager wrote
   * there; and the line the folder is on, which the note names (D284).
   */
  readonly names: { readonly record: string; readonly note: string; readonly line: string; readonly kept?: string }
}

/**
 * The key of the record kept from a session's start under which the framework witnesses each names record the manager wrote while that
 * record is kept: the record's path, with the identity git gives what the manager wrote. Only a record that is not settled takes it, so the
 * witness lasts until the step's result is committed and outlasts a run that stops before (REQ-ALG-008, D288).
 */
export const WROTE = "wrote"

/**
 * What the framework notes of the names record the manager wrote in a reading: the line the folder was on, the record's path from the
 * folder, the identity of what the manager wrote, its content stored in git, and the identity the line's tip held at that path then, empty
 * where it held none. A file at the record's place is the record only where it is what a note names (D284).
 */
export const NamesNoteShape = record({ line: text, record: text, identity: text, before: text })

/** A note of the names record the manager wrote that git or the file refused, held for the run: the folder and line of the reading, the record's place, and the text the framework read there once the record command ended (D286). */
export interface HeldNote {
  readonly folder: string
  readonly line: string
  readonly record: string
  readonly text: string
}

export interface Ran {
  readonly result: Tri
  /** A short statement of what it found. */
  readonly found: string
  /** What the command printed, its last lines, where there was a command. */
  readonly detail?: string
  /** How long the check took when it ran, in seconds (REQ-FLOW-007). */
  readonly seconds?: number
  /** For a reference check whose report was a measure, how many lines it found (D274). */
  readonly measured?: number
  /** For a reference check whose report was a measure, how many notes it listed apart from those lines (D283). */
  readonly noted?: number
  /** For a reference check, each place under the asset's places that the method's check listed as not read, with its reason (D279). */
  readonly unread?: readonly string[]
}

export class Checks extends Context.Service<Checks, {
  readonly run: (check: Check, site: Site) => Effect.Effect<Ran>
  /** Whether the framework can run checks of this kind here: for `references`, whether the method's manager has its reference check, asked of it once (D272). */
  readonly runs: (kind: Run["kind"], folder: string) => Effect.Effect<boolean>
  /** The reference checks whose report was a measure in this run: for each asset checked, the lines and the notes the last such report found (D274, D283). */
  readonly measured: () => Effect.Effect<ReadonlyMap<string, { readonly lines: number; readonly notes: number }>>
  /** The places the reference checks of this run listed as not read: for each asset checked, every place any of its reports in the run listed, each once, with its reason (D279). */
  readonly unread: () => Effect.Effect<ReadonlyMap<string, readonly string[]>>
  /** The note of the names record held for the run of this folder and line, given up as it is given: one a reading's write left where git or the file refused it (D286). */
  readonly held: (folder: string, line: string) => Effect.Effect<HeldNote | undefined>
}>()("stdo-builder/Checks") {}

/** The method's manager, the program the framework runs for the method (D270), and its reference check (D272). */
const MANAGER = "stdo"
const REFERENCES = "check-references"
/** The manager's command that writes the method's names record beside the definition file, which the method's check judges by (D282). */
const NAMES = "record-names"

/** A line of the reference check's report, as the framework names it: where, and of what kind, with the method's advice; the text found is the page's, and is not copied (D272). */
const breachOf = (b: unknown): string | undefined => {
  if (typeof b !== "object" || b === null) return undefined
  const r = b as Record<string, unknown>
  return typeof r["path"] === "string" && typeof r["line"] === "number" && typeof r["kind"] === "string"
    ? `${r["path"]}:${r["line"]}: ${r["kind"]}${typeof r["instead"] === "string" ? `: ${r["instead"]}` : ""}`
    : undefined
}

/** A note of the reference check's report, as the framework names it: where, that it is a note, and of what kind, with the method's advice; the text found is not copied (D283). */
const noteOf = (n: unknown): string | undefined => {
  const line = breachOf(n)
  return line === undefined ? undefined : line.replace(/^([^:]*:[0-9]+): /, "$1: note: ")
}

/** A place the reference check's report lists as not read, as the framework names it: the place, and the method's reason in brackets (D279). */
const unreadOf = (e: unknown): string | undefined => {
  if (typeof e !== "object" || e === null) return undefined
  const r = e as Record<string, unknown>
  return typeof r["path"] === "string" && typeof r["reason"] === "string" ? `${r["path"]} (${r["reason"]})` : undefined
}

const tail = (text: string): string => text.split("\n").slice(-40).join("\n")

/** The method's form of a requirement's name. */
const NAME = formOf("REQ-[A-Z]+-[0-9]+")
/** A family is written by its name alone: capital letters, and nothing else. */
const FAMILY = /^[A-Z]+$/
/** A name's family: the part between `REQ-` and its number; none where the name is not of that form. */
const familyOf = (name: string): string | undefined => {
  const rest = name.startsWith("REQ-") ? name.slice("REQ-".length) : undefined
  const dash = rest?.lastIndexOf("-") ?? -1
  return rest === undefined || dash <= 0 ? undefined : rest.slice(0, dash)
}

/**
 * The names `pattern` finds in the texts, each with the part that states it:
 * the section, from one heading to the next, whose heading names it, or else
 * the earliest section, in the page's order, that names it.
 */
function stated(texts: readonly string[], form: Form): Map<string, string> {
  const byHeading = new Map<string, string>()
  const anywhere = new Map<string, string>()
  for (const text of texts) {
    for (const section of text.split(/\n(?=#)/)) {
      const heading = section.split("\n")[0] ?? ""
      if (heading.startsWith("#")) for (const name of namesIn(heading, form)) if (!byHeading.has(name)) byHeading.set(name, section)
      for (const name of namesIn(section, form)) if (!anywhere.has(name)) anywhere.set(name, section)
    }
  }
  return new Map([...anywhere].map(([name, section]) => [name, byHeading.get(name) ?? section]))
}

export const checksLive: Layer.Layer<Checks, never, Files | Git | ChildProcessSpawner.ChildProcessSpawner> = Layer.effect(
  Checks,
  Effect.gen(function*() {
    const files = yield* Files
    const git = yield* Git
    const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>()
    const kept = memo<Ran>()
    // The lines and the notes each asset's last measured report found in this run, by the asset (D274, D283).
    const measures = new Map<string, { readonly lines: number; readonly notes: number }>()
    // The places any report of each asset listed as not read in this run, by the asset, each once: a later report that lists none
    // takes none away (D279).
    const unreads = new Map<string, Set<string>>()
    // Whether the manager has the command that writes the names record, asked once with whether it has the check (D282).
    let names = false
    // The reading the names record was last written for, by the workspace's folder and the identity of the folder beside what lies apart,
    // which every reference check of that reading reads (D283).
    let recordedFor: string | undefined
    // The note of the names record the manager wrote that git or the file refused, held for the run until it is taken (D286).
    let heldNote: HeldNote | undefined

    const textsUnder = (site: Site, places: readonly string[]) =>
      Effect.forEach(covered(places, site.tree.files), (f) => files.read(`${site.folder}/${f}`)).pipe(
        Effect.map((texts) => texts.map((t) => t ?? ""))
      )

    const fresh = (check: Check, site: Site): Effect.Effect<Ran> => {
      const run = check.run
      switch (run.kind) {
        case "command": {
          // A node's name in braces stands for the paths of its asset (REQ-GRAPH-003).
          const argv = withPaths(run.argv, site.places)
          const [command = "", ...args] = argv
          return supervise({ command, args, cwd: site.folder, deadline: site.minutes * 60_000, merged: true }).pipe(
            Effect.provideContext(context),
            Effect.map((o): Ran => {
              if (o.outcome === "returned") {
                return o.code === 0
                  ? { result: "yes", found: `${argv.join(" ")} exited with 0`, detail: tail(o.output) }
                  : { result: "no", found: `${argv.join(" ")} exited with ${o.code}`, detail: tail(o.output) }
              }
              return { result: "cannot", found: `${argv.join(" ")} ${o.outcome}${o.outcome === "ran over" ? "" : `: ${o.why}`}` }
            })
          )
        }
        case "ticket_field":
          return Effect.gen(function*() {
            const written = site.ticket === undefined ? "" : yield* files.read(`${site.folder}/${site.ticket}`)
            if (written === undefined) return { result: "cannot", found: `no ticket at ${site.ticket}` } satisfies Ran
            const value = fieldsOf(written).get(run.field)
            const holds = run.is !== undefined ? value === run.is : run.is_not !== undefined ? value !== run.is_not : value !== undefined
            return { result: holds ? "yes" : "no", found: `the ticket's ${run.field} is ${value ?? "not given"}` } satisfies Ran
          })
        case "ticket_kept":
          return Effect.gen(function*() {
            if (site.ticket === undefined) return { result: "cannot", found: "there is no ticket of the branch" } satisfies Ran
            const onMain = site.onMain
            const here = yield* files.read(`${site.folder}/${site.ticket}`)
            if (onMain === undefined || here === undefined) return { result: "cannot", found: `main holds no ticket at ${site.ticketOnMain ?? site.ticket}, or the branch none at ${site.ticket}` } satisfies Ran
            // The user's lines are the keys of one map, the branch's of another: those only on main are lost (C2).
            const linesOf = (text: string, all: boolean) => new Map(text.split("\n").filter((l) => all || l.trim() !== "").map((l) => [l, l]))
            const lost = difference(linesOf(onMain, false), linesOf(here, true)).removed
            return lost.length === 0
              ? ({ result: "yes", found: "every line the user wrote is in the ticket" } satisfies Ran)
              : ({ result: "no", found: `${lost.length} line(s) the user wrote are no longer in the ticket` } satisfies Ran)
          })
        case "traced":
          return Effect.gen(function*() {
            const form = formOf(run.pattern)
            if (form === undefined) return { result: "cannot", found: `'${run.pattern}' is not a pattern` } satisfies Ran
            const from = site.places.get(run.from)
            const into = site.places.get(run.into)
            if (from === undefined || into === undefined) return { result: "cannot", found: "the graph names no such asset" } satisfies Ran
            const others = run.others ?? []
            const notFamily = others.find((f) => !FAMILY.test(f))
            if (notFamily !== undefined) return { result: "cannot", found: `'${notFamily}' is not a family` } satisfies Ran
            const fromTexts = yield* textsUnder(site, from)
            // The families the requirements have, by the method's form of a name, whatever the check's own pattern leaves out.
            const families = new Set(NAME === undefined || others.length === 0 ? [] : fromTexts.flatMap((t) => namesIn(t, NAME)).map(familyOf))
            const own = others.find((f) => families.has(f))
            if (own !== undefined) {
              return { result: "cannot", found: `${from.join(", ")} states names of the family ${own}, which this check declares to be another product's` } satisfies Ran
            }
            const statedIn = stated(fromTexts, form)
            const named = new Set((yield* textsUnder(site, into)).flatMap((t) => namesIn(t, form)).filter((name) => !others.includes(familyOf(name) ?? "")))
            const missing = [...statedIn].filter(([name, part]) => !part.includes(run.deferred) && !named.has(name)).map(([name]) => name)
            const extra = [...named].filter((name) => !statedIn.has(name))
            if (missing.length === 0 && extra.length === 0) {
              return { result: "yes", found: `${into.join(", ")} names each of the ${statedIn.size} names ${from.join(", ")} states, and no other` } satisfies Ran
            }
            const says = [
              ...(missing.length === 0 ? [] : [`${into.join(", ")} does not name ${missing.join(", ")}`]),
              ...(extra.length === 0 ? [] : [`${into.join(", ")} names ${extra.join(", ")}, which ${from.join(", ")} does not state`])
            ]
            return { result: "no", found: says.join("; ") } satisfies Ran
          })
        case "references":
          return Effect.gen(function*() {
            // The places of the asset that hold a page now; where none does, there is no page to check.
            const there = (site.places.get(site.at) ?? []).filter((p) => covered([p], site.tree.files).length > 0)
            if (there.length === 0) return { result: "yes", found: `no page of ${site.at} is there to check` } satisfies Ran
            // A product that records adoption keeps the method's names record, written by the manager before its check: the method orders
            // them so, and judges a page by the record (SPEC_METHOD, Citing and checking; D282). One record covers every page, so it is written
            // once a reading, before the first reference check the reading runs (D283). Where writing it fails, the check cannot be run.
            // Asked for no drop and no restore, the command exits 1 only where a page declares again an id the record lists as withdrawn, and
            // it writes the record all the same: that is a write, and the check names the declaration (D285).
            const reading = `${site.folder}\n${site.tree.beside ?? site.tree.root}`
            if (site.adopts && site.records && names && recordedFor !== reading) {
              const write = [NAMES, "--definition", site.definition, "--write"]
              const said = [MANAGER, ...write].join(" ")
              const { record: at, note, line } = site.names
              // What lies at the record's place before the call and once its outcome has come, by the sha256 of its bytes, none where no file
              // is there or it cannot be read: the framework runs the call between sessions, so a change across it is the manager's (D286).
              const hashedAt = files.hashed(`${site.folder}/${at}`)
              const before = (yield* hashedAt)?.sha256
              const w = yield* supervise({ command: MANAGER, args: write, cwd: site.folder, deadline: site.minutes * 60_000, merged: true }).pipe(Effect.provideContext(context))
              const after = yield* hashedAt
              // Exit 0 and exit 1 declare the record written or current (D285); any other outcome is a check that cannot be run, and a write
              // the framework witnessed only where the place changed across the call.
              const failed: Ran | undefined = w.outcome !== "returned"
                ? { result: "cannot", found: `${said} ${w.outcome}${w.outcome === "ran over" ? "" : `: ${w.why}`}` }
                : w.code !== 0 && w.code !== 1 ? { result: "cannot", found: `${said} exited with ${w.code}`, detail: tail(w.output) } : undefined
              if (failed !== undefined && after?.sha256 === before) return failed
              if (after === undefined) return { result: "cannot", found: `${said} left no file the framework can read at ${at}` } satisfies Ran
              // What the manager wrote is stored in git by its identity and noted, with the line and what its tip held there, so the record
              // is told from any other write at its place, and committed alone as the manager wrote it (D284), on any outcome that wrote it (D286).
              const noted = yield* Effect.gen(function*() {
                const identity = yield* git.stored(site.folder, at)
                // Where a record from a session's start is kept on the ticket, the write is witnessed there first, so it outlasts the run
                // until the step's result is committed, whatever becomes of the note; a witness the file refuses leaves the note as D286 gives it (D288).
                const kept = site.names.kept === undefined ? undefined : yield* files.read(site.names.kept)
                const started = kept === undefined ? undefined : read(anything, kept)
                const value = started !== undefined && "value" in started && typeof started.value === "object" && started.value !== null && !Array.isArray(started.value) ? (started.value as Record<string, unknown>) : undefined
                if (site.names.kept !== undefined && value !== undefined && value["settled"] !== "yes") {
                  const wrote = typeof value[WROTE] === "object" && value[WROTE] !== null ? (value[WROTE] as Record<string, unknown>) : {}
                  yield* files.write(site.names.kept, `${written(anything, { ...value, [WROTE]: { ...wrote, [at]: identity } })}\n`).pipe(Effect.ignore)
                }
                const held = yield* git.underCommit(site.folder, line, [at])
                yield* files.write(`${site.folder}/${note}`, written(NamesNoteShape, { line, record: at, identity, before: held?.get(at) ?? "" }))
              }).pipe(Effect.match({ onFailure: (e) => e.why, onSuccess: () => undefined }))
              // Where git or the file refuses the note, it is held for the run with the text read at the place, and the record is committed
              // alone from it at the first path that follows (D286); a note the file takes gives up one held for the same folder and line.
              if (noted !== undefined) {
                heldNote = { folder: site.folder, line, record: at, text: after.text }
                return { result: "cannot", found: `the framework could not note at ${note} the names record ${said} wrote: ${noted}; the record, as the framework read it once the command ended, is committed alone`, ...(failed?.detail === undefined ? {} : { detail: failed.detail }) } satisfies Ran
              }
              if (heldNote?.folder === site.folder && heldNote.line === line) heldNote = undefined
              if (failed !== undefined) return { ...failed, found: `${failed.found}; the names record it wrote at ${at} is noted, and is committed alone` } satisfies Ran
              recordedFor = reading
            }
            const args = [REFERENCES, "--definition", site.definition, "--json", ...there]
            const said = [MANAGER, ...args].join(" ")
            const o = yield* supervise({ command: MANAGER, args, cwd: site.folder, deadline: site.minutes * 60_000 }).pipe(Effect.provideContext(context))
            if (o.outcome !== "returned") return { result: "cannot", found: `${said} ${o.outcome}${o.outcome === "ran over" ? "" : `: ${o.why}`}` } satisfies Ran
            const got = read(anything, o.output)
            const report = "value" in got && typeof got.value === "object" && got.value !== null && !Array.isArray(got.value) ? (got.value as Record<string, unknown>) : undefined
            const listed = report?.["breaches"]
            const lines = Array.isArray(listed) ? listed.map(breachOf) : undefined
            // The notes, listed apart: each to be read once, and never a failure (SPEC_METHOD, Citing and checking; D283).
            const noted = report?.["notes"]
            const notes = Array.isArray(noted) ? noted.flatMap((n) => { const l = noteOf(n); return l === undefined ? [] : [l] }) : []
            const notesSaid = notes.length === 0 ? "" : `; it lists ${notes.length} ${notes.length === 1 ? "note" : "notes"}, each read once and never a failure`
            // What the report lists as not read under the places given, by place and reason, for the run's words; no text of a page (D279).
            const notRead = report?.["not_read"]
            const unread = Array.isArray(notRead) ? notRead.flatMap((e) => { const u = unreadOf(e); return u === undefined ? [] : [u] }) : []
            const listing = unread.length === 0 ? {} : { unread }
            // A measure: the product has not recorded adoption of the rule, so the report judges nothing, though it lists what it found; what it
            // found is counted, and no line of it is given (D274). A report that names anything invalid is no measure.
            const invalid = report?.["invalid"]
            if (o.code === 0 && report?.["standing"] === "measure" && (invalid === undefined || (Array.isArray(invalid) && invalid.length === 0)) && lines !== undefined && lines.every((l) => l !== undefined)) {
              return { result: "yes", found: `the method's reference check measured the pages under ${there.join(", ")} and judged none, since the definition file records no adoption of its rule: it found ${lines.length} ${lines.length === 1 ? "line that cites" : "lines that cite"} by a copied value or a position${notesSaid}`, measured: lines.length, noted: notes.length, ...listing } satisfies Ran
            }
            if (o.code === 0 && report?.["valid"] === true && lines?.length === 0) {
              return { result: "yes", found: `the method's reference check finds no page under ${there.join(", ")} that cites by a copied value or a position${notesSaid}`, ...(notes.length === 0 ? {} : { detail: tail(notes.join("\n")) }), ...listing } satisfies Ran
            }
            if (o.code === 1 && report?.["valid"] === false && lines !== undefined && lines.length > 0 && lines.every((l) => l !== undefined)) {
              return { result: "no", found: `the method's reference check finds ${lines.length} ${lines.length === 1 ? "line" : "lines"} under ${there.join(", ")} that cite by a copied value or a position${notesSaid}`, detail: tail([...notes, ...lines].join("\n")), ...listing } satisfies Ran
            }
            const error = report?.["error"]
            // Where the manager gives the report as invalid, each entry by its place and the manager's reason; no text of a page is copied.
            const entries = Array.isArray(invalid) ? invalid.flatMap((e) => {
              const r = typeof e === "object" && e !== null ? (e as Record<string, unknown>) : {}
              return typeof r["path"] === "string" && typeof r["reason"] === "string" ? [`${r["path"]}: ${r["reason"]}`] : []
            }) : []
            const why = typeof error === "string" ? `: ${error}` : entries.length > 0 ? `; it gives the report as invalid: ${entries.join("; ")}` : ""
            return { result: "cannot", found: `${said} exited with ${o.code}${why}`, ...listing } satisfies Ran
          })
      }
    }

    // A check's key is what it reads: each path with its identity, beside what decides its answer (CALCULUS L2).
    const keyOf = (check: Check, site: Site): readonly string[] => {
      const run = check.run
      const read = (paths: readonly string[]) => paths.flatMap((p) => [p, site.tree.identities.get(p) ?? ""])
      if (run.kind === "ticket_field") return [run.kind, run.field, run.is ?? "", run.is_not ?? "", ...read(site.ticket === undefined ? [] : [site.ticket])]
      if (run.kind === "traced") return [run.kind, run.pattern, run.deferred, ...(run.others ?? []), ...read(site.places.get(run.from) ?? []), "", ...read(site.places.get(run.into) ?? [])]
      // The reference check reads the definition file and every schema under the product's surfaces beside the asset: all of the folder but what lies apart (D272).
      // A reading that may not write the names record is kept apart from one that may (D283).
      if (run.kind === "references") return [run.kind, site.at, site.definition, site.records ? "" : "no record written", site.tree.beside ?? site.tree.root]
      // A command may read any file of the folder: all of it but what lies apart, or all of it where it names a place apart.
      const argv = run.kind === "command" ? withPaths(run.argv, site.places) : []
      return [run.kind, ...argv, "", site.apart.some((p) => argv.some((a) => covers(a, p) || covers(p, a))) ? site.tree.root : site.tree.beside ?? site.tree.root]
    }

    return Checks.of({
      run: (check, site) => {
        // How long it took, by the clock (C16), is given with what it found (REQ-FLOW-007).
        const timed = (): Effect.Effect<Ran> =>
          Effect.suspend(() => {
            const start = now().millis
            return fresh(check, site).pipe(Effect.map((ran): Ran => ({ ...ran, seconds: (now().millis - start) / 1000 })))
          })
        // What main holds of the ticket lies outside the folder's identities, so that check is never kept.
        if (check.run.kind === "ticket_kept") return timed()
        // A reference check's measure, and what it listed as not read, are kept for the run's words, as it is given, run or kept (D274, D279).
        const tally = (ran: Ran): Ran => {
          if (check.run.kind === "references") {
            if (ran.measured === undefined) measures.delete(site.at)
            else measures.set(site.at, { lines: ran.measured, notes: ran.noted ?? 0 })
            if (ran.unread !== undefined) unreads.set(site.at, new Set([...(unreads.get(site.at) ?? []), ...ran.unread]))
          }
          return ran
        }
        const key = keyOf(check, site)
        const got = kept.lookup(key)
        if (got !== undefined) return Effect.sync(() => tally(got))
        return timed().pipe(Effect.tap((ran) => Effect.sync(() => kept.keep(key, ran))), Effect.map(tally))
      },
      measured: () => Effect.sync(() => new Map(measures)),
      unread: () => Effect.sync(() => new Map([...unreads].map(([at, places]) => [at, [...places]]))),
      held: (folder, line) => Effect.sync(() => {
        const h = heldNote
        if (h === undefined || h.folder !== folder || h.line !== line) return undefined
        heldNote = undefined
        return h
      }),
      // The manager is asked whether it has the reference check by asking it for that check's help: no version is read (D272). Where it
      // has, it is asked the same way, once, whether it has the command that writes the names record (D282).
      runs: (kind, folder) => {
        const has = (command: string) =>
          supervise({ command: MANAGER, args: [command, "--help"], cwd: folder, deadline: 60_000 }).pipe(
            Effect.provideContext(context),
            Effect.map((o) => o.outcome === "returned" && o.code === 0)
          )
        return kind !== "references"
          ? Effect.succeed(true)
          : has(REFERENCES).pipe(
            Effect.flatMap((check) => (check ? has(NAMES) : Effect.succeed(false)).pipe(Effect.map((record) => {
              names = record
              return check
            })))
          )
      }
    })
  })
)
