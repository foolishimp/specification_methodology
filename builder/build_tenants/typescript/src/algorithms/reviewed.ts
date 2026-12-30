/**
 * One reviewed request, addressed by the caller. Only the user selects
 * the digest. Neither the ticket text nor what a directory happens to
 * contain can supply it.
 *
 * @uses C14
 * @is REQ-ALG-014 REQ-FLOW-004
 */
import { list, literal, read, record, text, utf8, write, writeLine } from "../kit/lossless_encoding.js"

const Member = record({ id: text, role: text, path: text, sha256: text })
const Manifest = record({ format: literal("reviewed-inputs/1"), revision: text, scope: text, members: list(Member) })
export type ReviewedInputs = typeof Manifest.Type
export interface Review {
  readonly path: string
  readonly sha256: string
}

const marker = "--reviewed-"
export const validDigest = (digest: string): boolean => typeof digest === "string" && /^[0-9a-f]{64}$/.test(digest)
export const referenceOf = (sha256: string): Review => ({ path: `reviewed-inputs/${sha256}.json`, sha256 })
export const nameWithReview = (name: string, review: Review): string => name.slice(0, 96) + marker + review.sha256

export const commandName = (name: string): boolean => /^[0-9]{6}-[0-9]{6}-[0-9a-f]{4}(-|$)/.test(name)
export const marked = (name: string): boolean => name.includes(marker)

/** A name records a reference. It cannot select a review or confer approval. */
export function reviewOf(name: string): Review | undefined {
  const start = name.indexOf(marker)
  if (start < 0) return undefined
  const digest = name.slice(start + marker.length)
  return validDigest(digest) && commandName(name) ? referenceOf(digest) : undefined
}

const token = (s: string): boolean => /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(s)
export function parseReview(bytes: Uint8Array): ReviewedInputs | { readonly refused: string } {
  const source = utf8(bytes)
  if (source === undefined) return { refused: "expected UTF-8" }
  const decoded = read(Manifest, source)
  if ("refused" in decoded) return { refused: `invalid reviewed-inputs/1 at ${decoded.refused[0]?.at.join(".") || "root"}` }
  const values = decoded.value
  // C14's two forms exclude duplicate keys and contradictory interpretations.
  const compact = writeLine(Manifest, values)
  if (source !== compact && source !== compact + "\n" && source !== write(Manifest, values)) {
    return { refused: "use the declared field order and compact or two-space JSON" }
  }
  return validate(values)
}

function validate(values: ReviewedInputs): ReviewedInputs | { readonly refused: string } {
  if (!token(values.revision) || !token(values.scope)) return { refused: "invalid revision or scope" }
  if (values.members.length < 1 || values.members.length > 32) return { refused: "expected 1 to 32 reviewed members" }
  const ids = new Set<string>()
  const paths = new Set<string>()
  for (const [i, m] of values.members.entries()) {
    if (!token(m.id) || !token(m.role) || !validDigest(m.sha256)) return { refused: `invalid id, role or digest at member ${i}` }
    if (m.path.length > 512 || !m.path.split("/").every(token)) return { refused: `invalid workspace path for ${m.id}` }
    if (ids.has(m.id) || paths.has(m.path.toLowerCase())) return { refused: `ambiguous reviewed member ${m.id} at ${m.path}` }
    ids.add(m.id)
    paths.add(m.path.toLowerCase())
  }
  return values
}
