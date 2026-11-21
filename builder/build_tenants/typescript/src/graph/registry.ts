/**
 * The registry: the published list of named graph functions, one entry for
 * each name, with what it needs and produces, what it is for in one sentence,
 * and its definition as a term; and, where it declares one, the default term:
 * the term a ticket that carries none is built by (REQ-METHOD-006).
 *
 * @uses C5
 * @is REQ-GRAPH-005
 */
import { isName, TermRefused, type Term } from "./terms.js"

export interface Entry {
  readonly name: string
  readonly needs: readonly string[]
  readonly produces: readonly string[]
  /** What it is for, in one sentence. */
  readonly purpose: string
  readonly definition: Term
}

declare const made: unique symbol
export interface Registry {
  readonly [made]: true
  readonly entries: readonly Entry[]
  /** The term the simplest ticket, main and a ticket that carries no term that reads are built by. */
  readonly default?: Term
}

/** A registry; refused when two entries share a name or an entry says nothing of what it is for. */
export function registry(entries: readonly Entry[], byDefault?: Term): Registry {
  const names = new Set<string>()
  for (const entry of entries) {
    if (!isName(entry.name)) throw new TermRefused("registry", `registry entry '${entry.name}'`, "is not a name")
    if (names.has(entry.name)) throw new TermRefused("registry", `registry entry '${entry.name}'`, "is listed twice")
    names.add(entry.name)
    if (entry.purpose.trim() === "") {
      throw new TermRefused("registry", `registry entry '${entry.name}'`, "does not say what it is for")
    }
  }
  const list = entries.map((entry) => Object.freeze({ ...entry, needs: Object.freeze([...entry.needs]), produces: Object.freeze([...entry.produces]) }))
  return Object.freeze({ entries: Object.freeze(list), ...(byDefault === undefined ? {} : { default: byDefault }) }) as unknown as Registry
}

/** The definition of each name. */
export function definitions(r: Registry): ReadonlyMap<string, Term> {
  return new Map(r.entries.map((entry) => [entry.name, entry.definition]))
}

/** The list a user reads: each entry's name, what it needs and produces, and what it is for. */
export function listing(r: Registry): readonly { name: string; needs: readonly string[]; produces: readonly string[]; purpose: string }[] {
  return r.entries.map(({ name, needs, produces, purpose }) => ({ name, needs, produces, purpose }))
}
