/**
 * What a step reads for a brief beside the snapshot (REQ-ALG-007, D261): the
 * context the settings bind for the session's frame, and where the session's
 * work starts.
 *
 * A context binding is a file the user names at set-up, which the settings
 * record by its place and the sha256 of its content (REQ-FLOW-002). It names
 * one Purpose Context provider, by the command that runs its public program
 * and the pin of its public manifest, and, for each frame by its name, the
 * revision and the kind of session the context is for, the provider's
 * prepared bundle, the query, the assessment accepted for it, the prepared
 * result, and for each fact of the query the input of the step it stands for.
 * Its places are read from the binding's folder. For each brief of a session
 * whose frame it names, the provider's public `select` and `check` are run
 * there, and what they print is kept under the workspace's local folder, which
 * git ignores. The framework installs, fetches, prepares and assesses nothing,
 * and adds nothing of a context to the event log or the ticket.
 *
 * Where the work starts: the paths the step's inputs name are looked for as
 * files in the folder, and each requirement name the ticket gives is looked
 * for, line by line, in the files of the place its check reads from that git
 * does not ignore.
 *
 * @uses C14 C17 H1 H2
 * @is REQ-ALG-007 REQ-FLOW-002
 */
import { decide, each, end, outcome, sequence, using } from "../kit/calculus.js"
import { anything, count, list, names, optional, read, record, text, write } from "../kit/lossless_encoding.js"
import { byName } from "../kit/order_by_name.js"
import { covers } from "../kit/place_containment.js"
import type { ContextGiven, Start, Wanted } from "../algorithms/context.js"
import type { Frame } from "../graph/terms.js"
import { Files } from "../services/files.js"
import { Git } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { at, LOCAL, PLACES, type Fault } from "./workspace.js"

/** The form of a context binding, in its one written form (C14). */
export const BindingShape = record({
  profile: text,
  provider: record({ name: text, command: list(text), public_manifest_sha256: text, index_id: text }),
  contexts: list(record({
    frame: text,
    revision: count,
    kind: text,
    bundle: text,
    query: text,
    assessment: optional(text),
    trial_binding: optional(text),
    byte_budget: count,
    context: text,
    markdown: text,
    facts: names(anything)
  }))
})

export type Binding = typeof BindingShape.Type

/** The profile a binding names. */
export const PROFILE = "stdo-builder.context-binding/1"

/** The folder a binding lies in, from which its places are read. */
export const folderOf = (place: string): string => place.slice(0, Math.max(0, place.lastIndexOf("/"))) || "/"
const placeIn = (folder: string, place: string): string => (place.startsWith("/") ? place : `${folder}/${place}`)

/** The one object a provider prints, where it printed one. */
const objectOf = (printed: string): Readonly<Record<string, unknown>> | undefined => {
  const got = read(anything, printed.trim())
  return "value" in got && typeof got.value === "object" && got.value !== null && !Array.isArray(got.value) ? (got.value as Readonly<Record<string, unknown>>) : undefined
}

/** The binding at its place: the sha256 of its content, and the binding where it reads as one; none where there is no file. */
export const bindingAt = (place: string): Flow<{ readonly sha256: string; readonly binding?: Binding } | undefined> =>
  using(Files, (files) => decide(files.hashed(place), (h) => {
    if (h === undefined) return end(undefined)
    const got = read(BindingShape, h.text)
    return end({ sha256: h.sha256, ...("value" in got && got.value.profile === PROFILE ? { binding: got.value } : {}) })
  }))

/** Whether the provider the binding names is on this machine: its public catalog command answers in its own form (REQ-FLOW-002). It installs and fetches nothing. */
export const providerHere = (b: Binding, place: string): Flow<boolean> =>
  using(Files, (files) => decide(files.provide([...b.provider.command, "indexes", "--public-manifest-sha256", b.provider.public_manifest_sha256, "--response-bytes", "1048576"], folderOf(place)), (r) =>
    end("code" in r && objectOf(r.output) !== undefined)))

/** Where the framework keeps what the provider said for a brief: under the local folder git ignores. */
export const resultPath = (vector: string, kind: "work" | "evaluation"): string => `${LOCAL}/context/${vector}.${kind}.json`

/**
 * The context the settings bind for a session's frame: none where they bind
 * none, or the binding names no context for the frame by its name. A binding
 * that cannot be read, or whose sha256 is not the identity the settings
 * record, is used for nothing: no provider is run, and the brief names that
 * gap. Of the entries for the frame's name, the one for its revision and the
 * session's kind is taken, else the first; an evaluating session is given
 * none for another kind or revision, and no provider is run for it. For the
 * entry taken, the provider's public select and check are run, and what they
 * print kept at `resultPath` (D261).
 */
export const contextFor = (root: string, bound: { readonly place: string; readonly identity: string } | undefined, frame: Frame | undefined, vector: string, kind: "work" | "evaluation"): Flow<ContextGiven | undefined, Fault> => {
  if (bound === undefined || frame === undefined) return end(undefined)
  return decide(bindingAt(bound.place), (got): Flow<ContextGiven | undefined, Fault> => {
    const none = { name: "Purpose Context", here: false }
    if (got?.binding === undefined) return end({ binding: bound.place, withheld: "unreadable", provider: none })
    // A changed binding supplies nothing, its provider's command among it (REQ-ALG-007).
    if (got.sha256 !== bound.identity) return end({ binding: bound.place, withheld: "changed", provider: none })
    const b = got.binding
    const named = b.contexts.filter((c) => c.frame === frame.name)
    const entry = named.find((c) => c.revision === frame.revision && c.kind === kind) ?? named[0]
    if (entry === undefined) return end(undefined)
    // An evaluating session is given only a context named for its own frame and kind (REQ-ALG-007).
    if (kind === "evaluation" && (entry.kind !== kind || entry.revision !== frame.revision)) {
      return end({ binding: bound.place, withheld: { kind: entry.kind === "evaluation" ? "evaluation" : "work", revision: entry.revision }, provider: { name: b.provider.name, here: false } })
    }
    const folder = folderOf(bound.place)
    const pin = ["--public-manifest-sha256", b.provider.public_manifest_sha256]
    const result = resultPath(vector, kind)
    const markdown = placeIn(folder, entry.markdown)
    const whole = placeIn(folder, entry.context)
    // The context's place is where the session may read: not the framework's own graph, registry, settings or log (REQ-ALG-007).
    const excluded = [PLACES.graph, PLACES.registry, PLACES.settings, PLACES.log].map((p) => at(root, p))
    const readable = ![markdown, whole].some((p) => excluded.some((e) => covers(e, p)))
    return using(Files, (files) =>
      decide(files.provide([...b.provider.command, "select", "--bundle", entry.bundle, "--query", entry.query, "--index-id", b.provider.index_id, ...pin], folder), (sel) => {
        const selected = "code" in sel ? (objectOf(sel.output) ?? objectOf(sel.errors)) : undefined
        const index = selected?.["index_path"]
        const judged = entry.assessment !== undefined ? ["--assessment", entry.assessment] : entry.trial_binding !== undefined ? ["--trial-binding", entry.trial_binding] : []
        const check = typeof index === "string" && selected?.["status"] === "selected"
          ? files.provide([...b.provider.command, "check", "--bundle", entry.bundle, "--index", index, "--query", entry.query, ...judged, "--byte-budget", String(entry.byte_budget), "--context", entry.context, "--markdown", entry.markdown], folder)
          : end(undefined)
        return decide(check, (chk) =>
          decide(files.read(placeIn(folder, entry.query)), (queryText) =>
            decide(files.read(whole), (wholeText) => {
              const checked = chk !== undefined && "code" in chk ? (objectOf(chk.output) ?? objectOf(chk.errors)) : undefined
              const q = objectOf(queryText ?? "")
              const facts = q?.["facts"]
              const payload = objectOf(wholeText ?? "")?.["payload"]
              const gaps = typeof payload === "object" && payload !== null ? (payload as Record<string, unknown>)["gaps"] : undefined
              const refused = [selected, checked].map((o) => (o?.["status"] === "refused" || o?.["status"] === "incomplete" ? o["reason"] : undefined)).find((r) => typeof r === "string")
              const given: ContextGiven = {
                binding: bound.place,
                provider: { name: b.provider.name, here: selected !== undefined },
                ...(selected === undefined ? {} : { result }),
                entry: { frame: entry.frame, revision: entry.revision, kind: entry.kind === "evaluation" ? "evaluation" : "work", place: markdown, whole, facts: entry.facts, readable },
                ...(selected === undefined ? {} : { select: selected }),
                ...(checked === undefined ? {} : { check: checked }),
                ...(typeof refused === "string" ? { refused } : {}),
                ...(q === undefined ? {} : { query: { id: typeof q["id"] === "string" ? q["id"] : "", facts: typeof facts === "object" && facts !== null ? (facts as Readonly<Record<string, unknown>>) : {} } }),
                ...(Array.isArray(gaps) ? { gaps: gaps.length } : {})
              }
              return selected === undefined
                ? end(given)
                : sequence(files.write(at(root, result), write(anything, { select: selected, check: checked ?? null })), end(given))
            })))
      }))
  })
}

/** A line holds the name, and no further digit follows it. */
const holdsName = (line: string, name: string): boolean => {
  const i = line.indexOf(name)
  return i >= 0 && !/[0-9]/.test(line.charAt(i + name.length))
}

/** Where the work starts, from what the step's inputs name: each path that is a file in the folder now, and the line that locates each requirement name (REQ-ALG-007, D261). */
export const startOf = (folder: string, w: Wanted & { readonly may: readonly string[] }): Flow<Start, Fault> =>
  using(Files, (files) => decide(files.real(folder), (root) => {
    // A named link may be read only when its actual target lies in a granted asset.
    const grants = w.may.map((place) => at(root, place.replace(/\/+$/, "")))
    const readGranted = (path: string) => decide(outcome(files.real(at(folder, path))), (got) =>
      "value" in got && grants.some((place) => covers(place, got.value)) ? files.read(got.value) : end(undefined))
    // A path that names a folder the workspace holds is no file to start at, and is not named as not found.
    return decide(each(w.paths, (p) => decide(readGranted(p.path), (t) => decide(t === undefined ? files.exists(at(folder, p.path)) : end(false), (folderThere) => end({ ...p, held: t !== undefined, folderThere })))), (named) => {
      const paths = named.filter((p) => !p.folderThere)
      return decide(w.names.length === 0 ? end([] as readonly string[]) : using(Git, (git) => git.files(folder)), (held) =>
        decide(each(w.names, (n) => {
          const candidates = byName(held.filter((f) => n.in.some((place) => covers(place, f))))
          return decide(each(candidates, (f) => decide(readGranted(f), (t) => {
            const line = (t ?? "").split("\n").findIndex((l) => holdsName(l, n.name))
            return end(line < 0 ? undefined : { path: f, line: line + 1 })
          })), (found) => end({ name: n.name, at: found.find((x) => x !== undefined) }))
        }), (located) => end({
          at: [
            ...paths.filter((p) => p.held).map((p) => ({ path: p.path, by: p.by })),
            ...located.flatMap((l) => (l.at === undefined ? [] : [{ path: l.at.path, by: ["ticket" as const], name: l.name, line: l.at.line }]))
          ],
          unfound: [
            // A path not held is named as not found by the first input that names it, other than the asset itself.
            ...paths.flatMap((p) => {
              const by = p.held ? undefined : p.by.find((b) => b !== "asset")
              return by === undefined ? [] : [{ what: p.path, by: by === "findings" ? "findings" as const : by === "check" ? "check" as const : "ticket" as const }]
            }),
            ...located.filter((l) => l.at === undefined).map((l) => ({ what: l.name, by: "name" as const }))
          ]
        })))
    })
  }))
