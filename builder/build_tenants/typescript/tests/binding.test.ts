/**
 * Each exact identity the product gives or tests on is bound in one place,
 * its package manifest (REQ-INTERFACE-004, "That release is stated in one
 * place in the product"; D271). `RELEASE` reads it there, and so do the
 * scripts and the tests. No other file of the product states a value the
 * binding gives for the method release or the context, but two that bind or
 * are the subject of something else, which may state the release too: the
 * definition file, which binds the release the product stands on, the same
 * release by the owner's outcome (D265); and the trial's query, the subject
 * of the outside assessment (D266). So a move of the release the product
 * gives, or of the context's pins, changes one authored file; a move of the
 * method release the product also stands on changes the definition file too. Records (the ticket lanes, the comments),
 * dependencies and what a build or a cut writes are not read.
 *
 * @uses C14
 * @is REQ-INTERFACE-004 REQ-ALG-007
 */
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"
import { RELEASE } from "../src/library/library.js"
import { productBinding, tenant } from "./scenario_driver.js"

/** The product's folder, two above the tenant. */
const product = join(tenant, "..", "..")
/** Folders that hold records, dependencies, or what a build, a cut or the check's cache writes. */
const NOT_READ = new Set([".ai-workspace", ".git", "node_modules", "dist", "release", ".cache"])

/** Every file of the product that is read, by its path from the product's folder. */
function filesOf(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const at = join(dir, name)
    if (statSync(at).isDirectory()) {
      if (!NOT_READ.has(name)) out.push(...filesOf(at))
    } else out.push(relative(product, at))
  }
  return out
}

/** The files of the product that state `value`. */
const stating = (value: string, files: readonly string[]): string[] => files.filter((f) => readFileSync(join(product, f), "utf8").includes(value)).sort()

const MANIFEST = "build_tenants/typescript/package.json"
const DEFINITION = "stdo_builder.json"
const QUERY = "build_tenants/typescript/tests/fixtures/context/hello/query.json"

describe("REQ-INTERFACE-004 each identity the product gives or tests on is bound in one place (D271)", () => {
  const bound = productBinding()
  const files = filesOf(product)

  it("the release set-up names where the user names none is the one the package manifest binds", () => {
    expect(RELEASE).toEqual(bound.method_release)
  })

  it("the method release, by its URI, its manifest and its version, is stated in the package manifest, and elsewhere only in the definition file and the trial's query", () => {
    const version = /releases\/v?([^/]+)\/$/.exec(bound.method_release.uri)?.[1] ?? ""
    expect(version).not.toBe("")
    for (const value of [bound.method_release.uri, bound.method_release.manifest, version]) {
      const at = stating(value, files)
      expect(at, value).toContain(MANIFEST)
      expect(at.filter((f) => f !== MANIFEST && f !== DEFINITION && f !== QUERY), value).toEqual([])
    }
  })

  it("each value the binding gives for the context is stated only in the package manifest", () => {
    const c = bound.context
    const trial = Object.values(c.trial).filter((s): s is string => s !== null)
    for (const value of [c.archive.name, c.archive.url, c.archive.sha256, c.providers.canonical, c.providers.source, c.index_id, ...trial]) {
      expect(stating(value, files), value).toEqual([MANIFEST])
    }
  })

  it("each release the binding gives the tests, by its URI and its manifest, is stated only in the package manifest (D273)", () => {
    const t = bound.tests
    for (const value of [t.other_release.uri, t.other_release.manifest, t.case_release.uri, t.case_release.manifest]) {
      expect(stating(value, files), value).toEqual([MANIFEST])
    }
  })
})
