// The product's binding, `binding` of the tenant's package manifest, as its readers take it (D271, D276).
//
// Each exact identity is written there once. The method release is written once, by its URI and its
// manifest; a name or an address made from that release's identity is written as a form, which this
// module fills in: `{cut}` where the release's cut stands, as its URI names it, `stdo://releases/<cut>/`,
// and `{version}` where its version stands, the cut without its `v`. The Purpose Context archive is given
// by the place it is published at, a form, and its sha256; its name is the file name that place ends in.
// The index id is a form. Every other value is given as it is written. Whether the method release is a
// pre-release is decided here alone, from its version (`preRelease`, D289).
//
// Read by scripts/context_inputs.mjs, scripts/release.mjs and the tests (productBinding). The library
// reads `binding.method_release` itself, which holds no form.

import { readFileSync } from "node:fs"
import { join } from "node:path"

/** The cut a method release's URI names, or undefined where it is not of the form `stdo://releases/<cut>/`. */
export const cutOf = (uri) => /^stdo:\/\/releases\/([A-Za-z0-9][A-Za-z0-9._-]*)\/$/.exec(uri)?.[1]

/** The version of the method release a URI names: its cut without the cut's `v`; undefined where the URI names no cut. */
export const versionOf = (uri) => cutOf(uri)?.replace(/^v/, "")

/**
 * Whether the method release a URI names is a pre-release: its version carries a pre-release tag, as semantic
 * versioning writes one, a hyphen and dot-separated identifiers after `<major>.<minor>.<patch>`, such as `-rc.25`.
 * A release's version carries none. The one place this is decided, from the version the URI names (D289).
 */
export const preRelease = (uri) => /^\d+\.\d+\.\d+-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*$/.test(versionOf(uri) ?? "")

/** The binding of a package manifest, read as data, with each form filled in from the method release's identity. */
export function bindingOf(manifest) {
  const b = manifest.binding
  const cut = cutOf(b.method_release.uri)
  if (cut === undefined) throw new Error(`binding.method_release.uri, ${b.method_release.uri}, does not name a release by its cut`)
  const fill = (form) => form.replaceAll("{cut}", cut).replaceAll("{version}", versionOf(b.method_release.uri))
  const url = fill(b.context.archive.place)
  const archive = { name: url.slice(url.lastIndexOf("/") + 1), url, sha256: b.context.archive.sha256 }
  return { ...b, context: { ...b.context, archive, index_id: fill(b.context.index_id) } }
}

/** The binding of the tenant at the folder `tenant`, from its package manifest. */
export const bindingAt = (tenant) => bindingOf(JSON.parse(readFileSync(join(tenant, "package.json"), "utf8")))
