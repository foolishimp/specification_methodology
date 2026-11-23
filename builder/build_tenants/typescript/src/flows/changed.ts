/**
 * What changed while a session worked (REQ-ALG-008, REQ-FLOW-001,
 * REQ-FLOW-005, REQ-FLOW-006; D226, D227).
 *
 * When a session starts, the framework takes the identity of the whole of the
 * ticket's checkout and of the workspace's own folder, files git ignores left
 * out, as trees written from git's index of identities in each folder (C1),
 * which hold names and identities and no content; and the identities of the
 * parts of the branch's ticket. It keeps them, with the vector, the kind of
 * session and the branch's tip, in a file of its own,
 * `.stdo-builder/local/started/<ticket>.json` in the workspace's own folder,
 * until a comparison finds no file that differs on which the user has given no
 * yes. When the session is over, and at the start of a run or in an answer
 * while they are kept, it takes them again, asks git which paths differ
 * (`diff-tree`), and asks `trespass` which of them the step does not write.
 *
 * @uses C1 C2 C13 C14 C17 H1 H5
 * @is REQ-ALG-008 REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-005 REQ-FLOW-006 REQ-PARAM-001 REQ-PARAM-002
 */
import { decide, each, end, using } from "../kit/calculus.js"
import { fieldsOf, withoutField } from "../kit/field_lines.js"
import { list, literal, names, oneOf, optional, read, record, text, write } from "../kit/lossless_encoding.js"
import { readLine } from "../algorithms/facts.js"
import type { Vector } from "../graph/terms.js"
import { difference } from "../kit/map_difference.js"
import { PART, TRIAGE, trespass, WORDS, type Changed } from "../algorithms/trespass.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { identitiesIn, type Here } from "./gather.js"
import { at, checkoutPlace, frameworkPart, frameworkPlaces, LOCAL, vectors, type Fault, type Workspace } from "./workspace.js"

/** Where the identities from a session's start on a ticket are kept, in the workspace's own folder (D227). */
export const startedPath = (ticket: string): string => `${LOCAL}/started/${ticket}.json`
/** Where the framework notes the identity of a ticket the user wrote with the product's command, in the workspace's own folder (D227). */
export const writtenPath = (name: string): string => `${LOCAL}/written/${name}`

const StartedShape = record({
  vector: text,
  kind: oneOf([literal("work"), literal("evaluation")]),
  checkout: text,
  main: optional(text),
  parts: names(text),
  commit: optional(text),
  /** The identity of each line the framework itself added to the framework's part of the branch's ticket while the record is kept: its rulings on what changed, in order. The part is compared with them taken out (D230). */
  own: optional(list(text)),
  /** Each file the user said yes to in a ruling on what changed, by `<folder>:<path>`, with its identity at the yes; a removed file with none. The comparison reads a yes from here alone, never from the ticket (REQ-FLOW-004, D230). */
  yes: optional(names(text)),
  settled: optional(literal("yes"))
})
export type Started = typeof StartedShape.Type

/** The heading the triage of a ticket starts at, which is no part of the user's words. */
const TRIAGE_HEADING = "## Triage"

/**
 * The identities of the parts of the branch's ticket, each compared apart:
 * the user's words, the triage and the term, and the framework's part whole,
 * its rulings on what changed among it, but the lines `own` names: those the
 * framework itself added while the identities are kept (D202, D226, D230).
 */
export const partsOf = (folder: string, path: string | undefined, own?: readonly string[]): Flow<ReadonlyMap<string, string>, Fault> =>
  path === undefined ? end(new Map()) : using(Files, (files) =>
    decide(files.read(at(folder, path)), (written) =>
      using(Git, (git) => {
        const user = withoutField(written ?? "", "framework")
        // The triage and the term are the ticket's field lines; the user's words are the rest, without the triage's heading (H5).
        const fields = [...fieldsOf(user)]
        return decide(withoutOwn(folder, frameworkPart(written ?? ""), own ?? []), (part) => {
          const texts = [
            fields.reduce((t, [name]) => withoutField(t, name), user).replace(TRIAGE_HEADING, "").trim(),
            fields.map(([name, value]) => `${name}: ${value}`).join("\n"),
            part
          ]
          return decide(each(texts, (t) => git.identityOfText(folder, t)), (ids) =>
            end(new Map([WORDS, TRIAGE, PART].map((p, i) => [`${path}${p}`, ids[i] ?? ""] as const))))
        })
      })))

/**
 * The framework's part without the lines the framework itself added while
 * the identities are kept: each identity `own` names takes out one line, a
 * ruling on what changed, from the last back, so a copy a session wrote of a
 * line the framework wrote stays. Git is asked the identities of the rulings
 * on what changed alone, and only where `own` names one (D230).
 */
const withoutOwn = (folder: string, part: string, own: readonly string[]): Flow<string, Fault> => {
  if (own.length === 0) return end(part)
  const lines = part.split("\n")
  type Kept = { readonly lines: readonly string[]; readonly own: readonly string[] }
  return using(Git, (git) =>
    decide(each(lines, (l) => (readLine(l)?.line === "changed" ? git.identityOfText(folder, l) : end(""))), (ids) =>
      end(lines.reduceRight<Kept>((k, l, i) => {
        const j = ids[i] === "" ? -1 : k.own.indexOf(ids[i] ?? "")
        return j < 0 ? { lines: [l, ...k.lines], own: k.own } : { lines: k.lines, own: [...k.own.slice(0, j), ...k.own.slice(j + 1)] }
      }, { lines: [], own }).lines.join("\n"))))
}

/** The identity of a whole folder now, files git ignores left out (C1); with `own`, from an index of identities of its own, so that `show` writes no index a run uses (D76, D227). */
const treeOf = (folder: string, own?: string): Flow<string, Fault> => decide(identitiesIn(folder, [], undefined, own), (t) => end(t.root))

/** Where `show` keeps the index of identities it compares with, in each folder; no run reads or writes it (D227). */
export const SHOW_INDEX = `${LOCAL}/show.index`

/** Takes and keeps the identities at a session's start (D227). */
export const take = (ws: Workspace, here: Here, ticket: string, v: Vector, kind: "work" | "evaluation"): Flow<void, Fault> =>
  using(Git, (git) =>
    decide(treeOf(here.folder), (checkout) =>
      decide(here.folder === ws.root ? end(undefined) : treeOf(ws.root), (main) =>
        decide(partsOf(here.folder, here.ticket), (parts) =>
          decide(git.tipOf(here.folder, here.line), (commit) =>
            using(Files, (files) =>
              files.write(at(ws.root, startedPath(ticket)), `${write(StartedShape, {
                vector: v.name,
                kind,
                checkout,
                ...(main === undefined ? {} : { main }),
                parts: Object.fromEntries(parts),
                ...(commit === undefined ? {} : { commit })
              })}\n`)))))))

/** The record kept from a session's start on the ticket, where there is one that is not settled. */
export const keptFor = (ws: Workspace, ticket: string): Flow<Started | undefined, Fault> =>
  using(Files, (files) =>
    decide(files.read(at(ws.root, startedPath(ticket))), (written) => {
      const got = written === undefined ? undefined : read(StartedShape, written)
      return end(got === undefined || "refused" in got || got.value.settled === "yes" ? undefined : got.value)
    }))

/** The record is settled: the session's result is committed or ruled on (D227). */
export const settle = (ws: Workspace, ticket: string, kept: Started): Flow<void, Fault> =>
  using(Files, (files) => files.write(at(ws.root, startedPath(ticket)), `${write(StartedShape, { ...kept, settled: "yes" })}\n`))

/** Notes in the record, in one writing, the identity of the line the framework itself added to the branch's ticket for the user's ruling, and each file the ruling said yes to (D230). */
export const noteRuling = (ws: Workspace, ticket: string, kept: Started, line: string, yes: readonly { readonly key: string; readonly identity: string }[]): Flow<void, Fault> =>
  using(Files, (files) => files.write(at(ws.root, startedPath(ticket)), `${write(StartedShape, {
    ...kept,
    own: [...(kept.own ?? []), line],
    ...(yes.length === 0 && kept.yes === undefined ? {} : { yes: { ...(kept.yes ?? {}), ...Object.fromEntries(yes.map((y) => [y.key, y.identity])) } })
  })}\n`))

/** The run's words where the identities from a session's start are missing: it cannot tell what changed then, and decides nothing from their lack (REQ-ALG-008, REQ-FLOW-003 step 1). */
export const cannotTell = (ticket: string, vector: string): string =>
  `The framework cannot tell what changed while the session on ${vector} worked on the ticket ${ticket}: the identities taken at its start are missing. It decides nothing from their lack, and goes on.`

/** The tickets the user wrote with the product's command, by their path in main's folder, with the identity each was written with. */
const writtenByCommand = (ws: Workspace): Flow<ReadonlyMap<string, string>, Fault> =>
  using(Files, (files) =>
    decide(files.list(at(ws.root, `${LOCAL}/written`)), (listed) =>
      decide(each(listed, (name) => decide(files.read(at(ws.root, writtenPath(name))), (id) => end([name, (id ?? "").trim()] as const))), (found) =>
        end(new Map(found.flatMap(([name, id]) => frameworkPlaces(ws).lanes.map((lane) => [`main:${lane}/${name}.md`, id] as const)))))))

/** What a comparison found: the files that differ, on which no yes was given; or that the identities from the start are missing. */
export type Compared = { readonly changed: readonly Changed[]; readonly now: ReadonlyMap<string, string> } | { readonly missing: true }

/** Compares the workspace as it is now with the identities kept from the session's start (REQ-ALG-008). */
export const compare = (ws: Workspace, here: Here, kept: Started, own?: string): Flow<Compared, Fault> => {
  const v = vectors(ws).find((w) => w.name === kept.vector)
  return using(Git, (git) =>
    decide(treeOf(here.folder, own), (checkout) =>
      decide(kept.main === undefined ? end(undefined) : treeOf(ws.root, own), (main) =>
        decide(git.treeDifference(here.folder, kept.checkout, checkout), (inCheckout) =>
          decide(kept.main === undefined || main === undefined ? end({ start: new Map<string, string>(), end: new Map<string, string>() }) : git.treeDifference(ws.root, kept.main ?? "", main), (onMain) =>
            // The framework's own rulings, added while the record is kept, are taken out of the framework's part, so that is compared as the session and the user left it (D230).
            decide(partsOf(here.folder, here.ticket, kept.own), (parts) =>
              decide(writtenByCommand(ws), (framework): Flow<Compared, Fault> => {
                  if (inCheckout === undefined || onMain === undefined || v === undefined) return end({ missing: true })
                  const start = new Map([...inCheckout.start, ...Object.entries(kept.parts)])
                  const now = new Map([...inCheckout.end, ...parts])
                  const changed = trespass({
                    graph: ws.graph,
                    vector: v,
                    kind: kept.kind,
                    places: frameworkPlaces(ws),
                    ...(here.ticket === undefined ? {} : { ticket: here.ticket }),
                    start,
                    end: now,
                    mainStart: onMain.start,
                    mainEnd: onMain.end,
                    framework,
                    // A yes is read from the record the answer wrote, never from the ticket, where a session may write a ruling line (REQ-FLOW-004, D230).
                    yes: new Map(Object.entries(kept.yes ?? {}))
                  })
                  if (changed === "missing") return end({ missing: true })
                  const identities = new Map([...[...now].map(([p, id]) => [`checkout:${p}`, id] as const), ...[...onMain.end].map(([p, id]) => [`main:${p}`, id] as const)])
                  return end({ changed, now: identities })
                })))))))
}

/** The yes the user gives on what changed: each file named, by `<folder>:<path>`, with the identity it now has; a removed file with none. For the branch's ticket, each part of it. */
export const yesOn = (changed: readonly Changed[], now: ReadonlyMap<string, string>, ticket: string | undefined): readonly { readonly key: string; readonly identity: string }[] =>
  changed.flatMap((c) => {
    const keys = c.folder === "checkout" && c.path === ticket ? [WORDS, TRIAGE, PART].map((p) => `checkout:${c.path}${p}`) : [`${c.folder}:${c.path}`]
    return keys.map((key) => ({ key, identity: now.get(key) ?? "" }))
  })

/** Each file named to the user, from the workspace's folder, with how it changed (D49). */
export const namedFiles = (ticket: string, within: string, changed: readonly Changed[]): readonly string[] =>
  changed.map((c) => `${c.folder === "checkout" ? `${checkoutPlace(ticket, within)}/${c.path}` : c.path} (${c.how}${c.folder === "checkout" ? ", in the ticket's checkout" : ", in the workspace's own folder"})`)

/** The question on what changed while a session worked (REQ-FLOW-006 step 1). */
export const changedQuestion = (ticket: string, within: string, vector: string, changed: readonly Changed[]): string =>
  [
    `While the session on ${vector} worked, these files changed outside what its step writes. Each changed while the session worked; it may have been the session or you:`,
    ...namedFiles(ticket, within, changed).map((f) => `- ${f}`),
    "Nothing of the step is judged or committed until you rule. A yes: each file named stands as it then is; the framework commits them with the step, and whatever rests on them is judged or accepted again, as after any change by hand. A no: you put back what is not to stand. The framework puts nothing back, in either case. The next run compares again, and asks again while a file differs on which you gave no yes."
  ].join("\n")

/** A record the comparison settles: none was kept, or nothing differs on which no yes was given. */
export const settled = (kept: Started | undefined, c: Compared): boolean => kept === undefined || "missing" in c || c.changed.length === 0


/** The note, held by the run alone, of the repository's branches, tags and stash and, inside a larger repository, of what git lists as changed or untracked outside the workspace's folder, each with its size and time of change (REQ-FLOW-001, D228). */
export interface Noted {
  readonly refs: ReadonlyMap<string, string>
  readonly outside?: ReadonlyMap<string, string>
}

/** How many things a run names that differ outside the workspace's folder or among the branches, tags and stash, for each session (REQ-PARAM-001). */
export const NAMED = 20

/** The note before or after a session: no content of a file outside the folder is read. */
export const noteNow = (ws: Workspace, ticket: string): Flow<Noted, Fault> =>
  using(Git, (git) =>
    using(Files, (files) => {
      const top = ws.within === "" ? ws.root : ws.root.slice(0, ws.root.length - ws.within.length - 1)
      const checkoutTopOf = at(ws.root, `${LOCAL}/checkouts/${ticket}`)
      const own = `refs/heads/stdo/${ticket}`
      const listed = (folder: string): Flow<readonly (readonly [string, string])[], Fault> =>
        decide(git.outside(folder, ws.within), (paths) =>
          each(paths, (path) => decide(files.stamp(at(folder, path)), (st) => end([`${folder === top ? "" : "checkout:"}${path}`, st === undefined ? "gone" : `${st.size} ${st.written}`] as const))))
      return decide(git.refs(ws.root), (refs) =>
        decide(ws.within === "" ? end(undefined) : decide(listed(top), (mine) => decide(files.exists(checkoutTopOf), (there) => decide(there ? listed(checkoutTopOf) : end([]), (theirs) => end(new Map([...mine, ...theirs]))))), (outside) =>
          end({ refs: new Map([...refs].filter(([name]) => name !== own)), ...(outside === undefined ? {} : { outside }) })))
    }))

/**
 * What differs between two notes, in the run's words, as changed while the
 * session worked: what differs among the branches, tags and stash, then
 * outside the workspace's folder, at most `NAMED` things in all for the
 * session, with how many there are (REQ-PARAM-001).
 */
export const notedWords = (vector: string, before: Noted, after: Noted): readonly string[] => {
  const how = (a: ReadonlyMap<string, string>, b: ReadonlyMap<string, string>, named: (key: string) => string): readonly string[] => {
    const d = difference(a, b)
    return [...d.added.map((k) => `${named(k)} (added)`), ...d.changed.map((k) => `${named(k)} (changed)`), ...d.removed.map((k) => `${named(k)} (removed)`)]
  }
  const refs = how(before.refs, after.refs, (k) => k.replace(/^refs\/(heads|tags)\//, "").replace(/^refs\/stash$/, "the stash"))
  const outside = before.outside === undefined || after.outside === undefined ? [] : how(before.outside, after.outside, (k) => (k.startsWith("checkout:") ? `${k.slice("checkout:".length)} in the ticket's checkout` : `${k} outside the workspace's folder`))
  const things = [...refs, ...outside]
  return things.length === 0
    ? []
    : [`While the session on ${vector} worked, these changed among the repository's branches, tags and stash${before.outside === undefined ? "" : " and outside the workspace's folder"}; it may have been the session or you, and none holds the ticket: ${things.slice(0, NAMED).join(", ")}${things.length > NAMED ? `; ${NAMED} named of ${things.length}` : ""}.`]
}
