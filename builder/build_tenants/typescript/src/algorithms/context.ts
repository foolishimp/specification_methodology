/**
 * Two parts of what `brief` gives (REQ-ALG-007, D261): the place where a
 * session's work starts, and the standing of a context the settings bind for
 * the session's frame.
 *
 * Where the work starts is found from the step's inputs alone: the paths the
 * ticket names or, for a working session, the last findings name; the paths
 * the command line of a `command` check names as arguments; the asset's file,
 * where the asset is a single file; and the line that locates a requirement
 * name the ticket gives, matching a `traced` check's pattern, in the asset
 * that check reads from. Each path lies in an asset the session writes,
 * judges or rests on, and for an evaluating session in its evidence. No asset
 * is listed to infer where to start. What the workspace holds of each is read
 * by the step and given here.
 *
 * A context's standing has two sets of checks. The provider's public select
 * and check attest the method, its index, the corpus as it is now, the
 * purpose, the query, the bytes and the assessment accepted for the exact
 * query; the framework compares the method they attest with the one the
 * definition file selects. The framework's own checks compare identities,
 * places and the values of the step's inputs the binding names, and read no
 * words of the query. The framework judges no coverage of its own. An
 * evaluating session is given a context's places, and leave to read it, only
 * where it is reused.
 *
 * @uses C14 H1 H4
 * @is REQ-ALG-007
 */
import { anything, writeLine } from "../kit/lossless_encoding.js"
import { covers } from "../kit/place_containment.js"
import { formOf, namesIn } from "../kit/pattern_search.js"

// ---- Where the work starts

/** What names a path as where the work may start. */
export type By = "ticket" | "findings" | "check" | "asset"

/** What the step's inputs name, before the workspace is read: paths, each with every input that names it, in the order `By` gives, and requirement names, each with the places where the check that matches it reads them from. */
export interface Wanted {
  readonly paths: readonly { readonly path: string; readonly by: readonly By[] }[]
  readonly names: readonly { readonly name: string; readonly in: readonly string[] }[]
}

/** What the workspace holds now of what is wanted: where the work starts, and what was named and not found (REQ-ALG-007). */
export interface Start {
  readonly at: readonly { readonly path: string; readonly by: readonly By[]; readonly name?: string; readonly line?: number }[]
  readonly unfound: readonly { readonly what: string; readonly by: "ticket" | "findings" | "check" | "name" }[]
}

/** Quoted file references are a single token, including spaces. Bare paths
 * end at whitespace or prose punctuation. Line numbers belong to the reference. */
export const pathsIn = (text: string): readonly string[] => {
  const paths: string[] = []
  const references = /(?<![\p{L}\p{N}_])(?:"[^"\r\n]*"|'[^'\r\n]*'|`[^`\r\n]*`)|(?:\\ |[^\s`"'()<>[\]{},;])+/gu
  for (const token of text.match(references) ?? []) {
    const quoted = /^["'`]/.test(token)
    const word = quoted ? token.slice(1, -1) : token.replace(/\\ /g, " ").replace(/[.:]+$/, "")
    const path = word.replace(/(:\d+)+$/, "").replace(/\/$/, "")
    if (/^[\p{L}\p{M}\p{N}_. /-]+$/u.test(path) && path.includes("/") && !path.startsWith("/") && !path.includes("..") && !path.includes("//")) paths.push(path)
  }
  return [...new Set(paths)]
}

/** A requirement name counts wherever its literal occurrence has no digit after it. */
export function holdsName(line: string, name: string): boolean {
  if (name.length === 0) return false
  for (let at = line.indexOf(name); at >= 0; at = line.indexOf(name, at + 1)) {
    if (!/[0-9]/.test(line.charAt(at + name.length))) return true
  }
  return false
}

/** A place as a path: without a trailing `/`. */
const placeOf = (p: string): string => p.replace(/\/+$/, "")

/** What the inputs of a step name as where its work may start, inside `may`, the places of the assets the session writes, judges or rests on, or for an evaluating session its evidence. */
export function wanted(given: {
  readonly may: readonly string[]
  readonly ticket?: string
  readonly findings?: string
  readonly commands: readonly (readonly string[])[]
  readonly single: readonly string[]
  readonly traced: readonly { readonly pattern: string; readonly from: readonly string[] }[]
}): Wanted {
  const may = given.may.map(placeOf)
  const inside = (path: string): boolean => !path.split("/").some((part) => part === ".." || part === "." || !part) && may.some((place) => covers(place, path))
  const named = (text: string | undefined, by: By) => pathsIn(text ?? "").filter(inside).map((path) => ({ path, by }))
  const argued = given.commands.flatMap((argv) => argv.slice(1).map(placeOf).filter(inside)).map((path) => ({ path, by: "check" as const }))
  const paths = [...named(given.ticket, "ticket"), ...named(given.findings, "findings"), ...argued, ...given.single.map(placeOf).filter(inside).map((path) => ({ path, by: "asset" as const }))]
  // A path named by more than one input is given once, with each input that names it (REQ-ALG-007).
  const once = paths.filter((p, i) => paths.findIndex((q) => q.path === p.path) === i).map((p) => ({ path: p.path, by: [...new Set(paths.filter((q) => q.path === p.path).map((q) => q.by))] }))
  const names = given.traced.flatMap((t) => {
    const form = formOf(t.pattern)
    const from = t.from.map(placeOf).filter((place) => may.some((m) => covers(m, place) || covers(place, m)))
    return form === undefined || from.length === 0 ? [] : [...new Set(namesIn(given.ticket ?? "", form))].map((name) => ({ name, in: from }))
  })
  return { paths: once, names: names.filter((n, i) => names.findIndex((m) => m.name === n.name) === i) }
}

/** Where the work starts, in one line, and what was named and not found, in another (REQ-ALG-007). */
export function startLines(s: Start, asset: string): readonly string[] {
  const how: Readonly<Record<By, string>> = { ticket: "the ticket names it", findings: "the last findings name it", check: "a check's command names it", asset: "it is the asset" }
  const at = s.at.length === 0
    ? `- start: the file where the work starts is not known from the step's inputs; the asset is at ${asset}.`
    : `- start: ${s.at.map((a) => (a.name === undefined ? `${a.path} (${a.by.map((b) => how[b]).join(" and ")})` : `${a.name} at ${a.path}:${a.line ?? 1}`)).join("; ")}.`
  const why = { ticket: "the ticket names it", findings: "the last findings name it", check: "a check's command names it", name: "the ticket gives it, and none of the assets states it" } as const
  return [at, ...(s.unfound.length === 0 ? [] : [`- not found: ${s.unfound.map((u) => `${u.what} (${why[u.by]})`).join("; ")}.`])]
}

// ---- A context

/** How the binding names a fact of the query: by the input of the step it stands for, with the value that input had when the query was prepared where it is not the query's own; by a value that holds for every session it names the context for; or as a grant left to each session. */
export type FactBound =
  | { readonly input: string; readonly was?: unknown }
  | { readonly holds: unknown }
  | { readonly left: true }

/** The inputs of a step a binding may name for a fact, by name (REQ-ALG-007). */
export const INPUTS = [
  "method release", "product definition", "ticket", "frame", "kind of session", "user decides",
  "last resolution", "resolution commit", "findings kept", "asset there", "changed since accepted"
] as const

/** What the step read of a context the settings bind for the session's frame: the binding, its entry for the frame, what the provider's public select and check said, and the query's id and facts (D261). */
export interface ContextGiven {
  /** The binding's place, as the settings record it. */
  readonly binding: string
  /**
   * Why no context is given and no provider is run: the binding cannot be read
   * as one; it is not what the settings record, so nothing it names, its
   * provider's command among them, is used; or, for an evaluating session, the
   * binding names under the frame's name a context for another kind of session
   * or revision, which is never given to it.
   */
  readonly withheld?: "unreadable" | "changed" | { readonly kind: "work" | "evaluation"; readonly revision: number }
  readonly provider: { readonly name: string; readonly here: boolean }
  /** Where the framework kept what the provider said for this brief. */
  readonly result?: string
  readonly entry?: {
    readonly frame: string
    readonly revision: number
    readonly kind: "work" | "evaluation"
    /** The place of the prepared result read as Markdown, and of the result whole. */
    readonly place: string
    readonly whole: string
    readonly facts: Readonly<Record<string, unknown>>
    /** The context's place lies where the session may read. */
    readonly readable: boolean
  }
  readonly select?: Readonly<Record<string, unknown>>
  readonly check?: Readonly<Record<string, unknown>>
  /** Why the provider refused, where it did. */
  readonly refused?: string
  readonly query?: { readonly id: string; readonly facts: Readonly<Record<string, unknown>> }
  /** How many gaps the prepared result lists. */
  readonly gaps?: number
}

/** A fact the query decides on that differs from this session's input for it, each value in words or by reference. */
export interface Differs {
  readonly fact: string
  readonly query: string
  readonly session: string
  readonly input: string
}

export interface Standing {
  readonly provider: readonly (readonly [string, boolean])[]
  readonly own: readonly (readonly [string, boolean])[]
  readonly differs: readonly Differs[]
  readonly unresolved: readonly string[]
  readonly bytes: boolean
  readonly assessed: boolean
  readonly reused: boolean
}

/** Two values are the same where their one written form is (C14). */
const written = (v: unknown): string => (v === undefined ? "" : writeLine(anything, v))
const same = (a: unknown, b: unknown): boolean => written(a) === written(b)
const field = (o: Readonly<Record<string, unknown>> | undefined, key: string): unknown => (o === undefined ? undefined : o[key])
const isBound = (v: unknown): v is FactBound =>
  typeof v === "object" && v !== null && ("input" in v ? typeof (v as { input: unknown }).input === "string" : "holds" in v || ("left" in v && (v as { left: unknown }).left === true))

/** A value as a brief states it: a short value as it is; a long text by its place in the query. */
const shownValue = (v: unknown, ref: string): string =>
  v === undefined ? "not given" : typeof v === "string" ? (v.length <= 100 && !v.includes("\n") ? `"${v}"` : `the text at ${ref}`) : written(v)

/**
 * The standing of a context: the provider's public checks, as it attests
 * them, with the method it attests against the one the definition file
 * selects; the framework's own checks of the product, the frame, its
 * revision, the kind of session, the binding and the places; and each fact
 * the query decides on against this session's input for it (REQ-ALG-007).
 */
export function standing(c: ContextGiven, session: { readonly frame: string; readonly revision: number; readonly kind: "work" | "evaluation"; readonly method?: { readonly uri: string; readonly manifest: string } }, inputs: ReadonlyMap<string, unknown>): Standing {
  // A context not given has only the framework's own checks, of the binding or of the frame and kind it is named for; no provider was run for it.
  const w = c.withheld
  if (w !== undefined) {
    const own: readonly (readonly [string, boolean])[] = w === "unreadable"
      ? [["the binding, read as one", false]]
      : w === "changed"
      ? [["the binding against the identity the settings record", false]]
      : [["its revision", w.revision === session.revision], ["the kind of session", w.kind === session.kind]]
    return { provider: [], own, differs: [], unresolved: [], bytes: false, assessed: false, reused: false }
  }
  const matches = field(c.select, "matches")
  const matched = (key: string): boolean => typeof matches === "object" && matches !== null && [true, "true"].includes((matches as Record<string, unknown>)[key] as never)
  const method = field(c.select, "method") as { readonly uri?: unknown; readonly manifest_sha256?: unknown } | undefined
  const provider: readonly (readonly [string, boolean])[] = c.select === undefined
    ? [["the provider's public select", false]]
    : [
      ["selection", field(c.select, "status") === "selected"],
      ["the method release against the definition file's", session.method !== undefined && method?.uri === session.method.uri && method.manifest_sha256 === session.method.manifest && matched("method")],
      ["the provider's public manifest and catalog", matched("public_manifest") && matched("catalog")],
      ["the index's binding", matched("binding")],
      ["the corpus as it is now", matched("source")],
      ["the purpose", matched("purpose") && matched("query_purpose")],
      ["the query's family", matched("family")],
      ["the bytes", field(c.check, "status") === "content_verified"],
      ["the assessment accepted for the exact query", field(c.check, "semantic_coverage") === "supported" && field(c.check, "covered") === true]
    ]
  const facts = c.entry?.facts ?? {}
  const query = c.query?.facts ?? {}
  const ref = (fact: string): string => `the query ${c.query?.id ?? ""}, fact ${fact}`
  const differs: Differs[] = []
  const unresolved: string[] = []
  for (const fact of Object.keys(query)) {
    const bound = facts[fact]
    if (!isBound(bound)) {
      unresolved.push(fact)
      continue
    }
    if ("left" in bound) continue
    if ("holds" in bound) {
      if (!same(bound.holds, query[fact])) differs.push({ fact, query: shownValue(query[fact], ref(fact)), session: shownValue(bound.holds, "the binding"), input: "a value the binding states" })
      continue
    }
    if (!inputs.has(bound.input)) {
      unresolved.push(fact)
      continue
    }
    const now = inputs.get(bound.input)
    const was = "was" in bound ? bound.was : query[fact]
    if (!same(was, now)) differs.push({ fact, query: shownValue(query[fact], ref(fact)), session: shownValue(now, bound.input), input: bound.input })
  }
  const product = Object.entries(facts).filter(([fact, b]) => isBound(b) && "input" in b && b.input === "product definition" && fact in query)
  const own: readonly (readonly [string, boolean])[] = [
    ["the product the query names against the definition file's", product.length > 0 && product.every(([fact]) => !differs.some((d) => d.fact === fact))],
    ["the frame", c.entry?.frame === session.frame],
    ["its revision", c.entry?.revision === session.revision],
    ["the kind of session", c.entry?.kind === session.kind],
    ["the binding against the identity the settings record", true],
    ["the context's place, where the session may read", c.entry?.readable === true]
  ]
  const bytes = provider.some(([n, h]) => n === "the bytes" && h)
  const assessed = provider.some(([n, h]) => n === "the assessment accepted for the exact query" && h)
  const reused = c.provider.here && provider.every(([, h]) => h) && own.every(([, h]) => h) && differs.length === 0 && unresolved.length === 0
  return { provider, own, differs, unresolved, bytes, assessed, reused }
}

/**
 * Whether a brief gives the context's places, and leave to read it: for a
 * working session, wherever it is not withheld; for an evaluating session,
 * only where it is reused, every check holding and no fact differing or
 * unresolved. An evaluating session given one that carries no coverage is
 * otherwise as with no binding, so nothing of it is its evidence
 * (REQ-ALG-007, D261).
 */
export const delivered = (c: ContextGiven, s: Standing, kind: "work" | "evaluation"): boolean =>
  c.withheld === undefined && c.entry !== undefined && (kind === "work" || s.reused)

/** The lines a brief gives of a context: its reference, its standing in two parts, and the owners of what lies outside what it covers, each by place (REQ-ALG-007). */
export function contextLines(c: ContextGiven, s: Standing, owners: { readonly definition: string; readonly rests: string }, kind: "work" | "evaluation"): readonly string[] {
  const held = (checks: readonly (readonly [string, boolean])[]): string => {
    const failed = checks.filter(([, h]) => !h).map(([n]) => n)
    return failed.length === 0 ? `${checks.map(([n]) => n).join(", ")}: each holds` : `${failed.join(", ")}: ${failed.length === 1 ? "fails" : "each fails"}`
  }
  const covered = s.reused ? "the covered question" : "what the context would have covered"
  const law = `the method's law to the sections of the method release this packet names; the product's, and any other law the definition file adopts, to ${owners.definition}, the authorities and the local constitution it names, and ${owners.rests}`
  const w = c.withheld
  if (w !== undefined || c.entry === undefined) {
    const why = w === "changed"
      ? `the binding at ${c.binding} is not what the settings record: the sha256 of its content differs from the identity they record, so nothing it names is used, its provider is not run, and no context of it is given.`
      : w === undefined || w === "unreadable"
      ? `the binding at ${c.binding} cannot be read as one, so its provider is not run and no context of it is given.`
      : `the binding names, under this frame's name, a context for ${w.kind === "work" ? "a working" : "an evaluating"} session of revision ${w.revision}; it is not given to this session, its provider is not run, and it is no evidence.`
    return [
      `- context: ${why}`,
      `- context standing: no coverage: no context is given, so neither its bytes nor its answer is checked. Checks made for this brief: none of the provider; the framework's own: ${held(s.own)}. No earlier answer of this context stands for this work.`,
      `- context owners: ${covered} falls to its owner, each by its place: ${law}; a fact to the workspace as it is now. Go on by the sections this packet names.`
    ]
  }
  const facts = [
    ...s.differs.map((d) => `${d.fact} differs (in the query ${d.query}; in this session's inputs ${d.session}, as ${d.input})`),
    ...s.unresolved.map((f) => `${f} is unresolved (the binding names no input of the step for it)`)
  ]
  const bytes = s.bytes ? "its bytes are verified" : "its bytes are not verified"
  const gap = `- context standing: no coverage, whatever the standing of its bytes: ${bytes}${s.bytes && !s.assessed ? ", with an unassessed answer" : s.bytes ? ", and its answer does not stand for this work" : ""}`
  const unstood = `${facts.length === 0 ? "" : ` Facts: ${facts.join("; ")}.`} No earlier answer of this context stands for this work.`
  // An evaluating session given a context that carries no coverage: its standing and its gap, with no place of the context or of the provider's results, and no leave to read either (REQ-ALG-007).
  if (!delivered(c, s, kind)) {
    const made = c.provider.here
      ? `the provider's public select and check: ${held(s.provider)}${c.refused === undefined ? "" : ` (it refused: ${c.refused})`}; the framework's own: ${held(s.own)}`
      : `none of the provider: ${c.provider.name} is not on this machine, and the framework installs and fetches nothing; the framework's own: ${held(s.own)}`
    return [
      `- context: the binding names a context for this frame, of revision ${c.entry.revision}, for ${c.entry.kind === "work" ? "a working" : "an evaluating"} session, and it carries no coverage for this session; so it is not given to this session, neither its place nor the place of its provider's results is named, and it is no evidence.`,
      `${gap}. Checks made for this brief: ${made}.${unstood}`,
      `- context owners: ${covered} falls to its owner, each by its place: ${law}; a fact to the workspace as it is now. Go on by the sections this packet names.`
    ]
  }
  const sha = (key: string, o: Readonly<Record<string, unknown>> | undefined): string => (typeof field(o, key) === "string" ? `, sha256 ${String(field(o, key))}` : "")
  const index = typeof field(c.select, "index_id") === "string" ? `, its index ${String(field(c.select, "index_id"))}${sha("index_sha256", c.select)}` : ""
  const reference = `- context: ${c.entry.place}${sha("markdown_sha256", c.check)}, the prepared result of the provider ${c.provider.name}${index}, for the query ${c.query?.id ?? "not read"}${sha("query_sha256", c.select)}. It is given by reference, as the method release is, and is no proof and no evidence.`
  const made = c.provider.here
    ? `the provider's public select and check${c.result === undefined ? "" : `, whose results are at ${c.result}`}: ${held(s.provider)}${c.refused === undefined ? "" : ` (it refused: ${c.refused})`}; the framework's own: ${held(s.own)}`
    : `none of the provider: ${c.provider.name} is not on this machine, and the framework installs and fetches nothing; the framework's own: ${held(s.own)}`
  const standingLine = s.reused
    ? `- context standing: reused. Its bytes are verified, and the assessment accepted for its exact query supports its answer, for the question of the query ${c.query?.id ?? ""} and no other. Checks made for this brief: ${made}.`
    : `${gap}. Checks made for this brief: ${made}.${unstood}`
  const provider = c.result === undefined ? "the provider's public check" : `the provider's public check, at ${c.result}`
  const owner = `- context owners: the prepared result lists ${c.gaps ?? "its"} gaps, at ${c.entry.whole}. What lies outside ${covered} falls to its owner, each by its place: ${law}; the context's own standing to ${provider}; a fact to the workspace as it is now.`
  return [reference, standingLine, owner]
}
