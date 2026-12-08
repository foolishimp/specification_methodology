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
 * dependencies, what a build or a cut writes, and the framework's own working files, which STDO Builder writes in its
 * local folder while it builds the product (its briefs, what its sessions printed; D291), are not read. Within the
 * binding the release's version is written once: the names made from it are
 * forms that `scripts/binding.mjs` fills in (D276).
 *
 * @uses C14
 * @is REQ-INTERFACE-004 REQ-ALG-007 REQ-PARAM-001
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, relative, sep } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { GIT_NEEDED, LOCAL } from "../src/flows/workspace.js"
import { RELEASE } from "../src/library/library.js"
import { clean, productBinding, temporary, tenant } from "./scenario_driver.js"

/** The product's folder, two above the tenant. */
const product = join(tenant, "..", "..")
/** Folders that hold records (the ticket lanes and comments, the tenant's records, D277), dependencies, or what a build, a cut or the check's cache writes. */
const NOT_READ = new Set([".ai-workspace", "records", ".git", "node_modules", "dist", "release", ".cache"])

/**
 * Every file of the product at `root` that is read, by its path from that folder: not the framework's local folder,
 * `LOCAL` from the top of the product, where STDO Builder writes its working files while it builds the product (D291).
 */
function filesOf(root: string, dir: string = root): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const at = join(dir, name)
    const path = relative(root, at).split(sep).join("/")
    if (statSync(at).isDirectory()) {
      if (!NOT_READ.has(name) && path !== LOCAL) out.push(...filesOf(root, at))
    } else out.push(path)
  }
  return out
}

/** The files of the product at `root`, this product where none is given, that state `value`. */
const stating = (value: string, files: readonly string[], root: string = product): string[] => files.filter((f) => readFileSync(join(root, f), "utf8").includes(value)).sort()

const MANIFEST = "build_tenants/typescript/package.json"
const DEFINITION = "stdo_builder.json"
const QUERY = "build_tenants/typescript/tests/fixtures/context/hello/query.json"

describe("REQ-INTERFACE-004 each identity the product gives or tests on is bound in one place (D271)", () => {
  const bound = productBinding()
  const files = filesOf(product)

  afterAll(clean)

  it("the scan reads the product's own files, and not the working files STDO Builder writes in its local folder while it builds the product (D291)", () => {
    // A product folder of the tests' making, as STDO Builder leaves one it builds: a brief and what a session printed name
    // the method release in the framework's local folder, and a page of the product names it too.
    const root = temporary("stdo-builder-product-")
    const at = (path: string, text: string): void => {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), text)
    }
    const uri = bound.method_release.uri
    at(`${LOCAL}/briefs/write-build.work.md`, `- method release: ${uri}\n`)
    at(`${LOCAL}/printed/write-build.work.txt`, `${uri}\n`)
    at(".stdo-builder/settings.json", "{}\n")
    at("build_tenants/typescript/src/page.ts", `// ${uri}\n`)
    const scanned = filesOf(root)
    expect(scanned.sort()).toEqual([".stdo-builder/settings.json", "build_tenants/typescript/src/page.ts"])
    expect(stating(uri, scanned, root)).toEqual(["build_tenants/typescript/src/page.ts"])
  })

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

  it("within the package manifest the release's version is written once, in the release's URI; the names made from it are forms filled in from it (D276)", () => {
    const version = /releases\/v?([^/]+)\/$/.exec(bound.method_release.uri)?.[1] ?? ""
    const manifest = readFileSync(join(product, MANIFEST), "utf8")
    expect(manifest.split(version).length - 1).toBe(1)
    expect(manifest).toContain(bound.method_release.uri)
  })

  it("the archive's name and address, and the index id where it is a form, filled in from the release, stand in no file of the product; each other value the binding gives for the context is stated only in the package manifest", () => {
    const c = bound.context
    for (const value of [c.archive.name, c.archive.url]) expect(stating(value, files), value).toEqual([])
    // An index id that names its purpose and no release is written as it is, once, in the package manifest (D280).
    const form = (JSON.parse(readFileSync(join(product, MANIFEST), "utf8")) as { binding: { context: { index_id: string } } }).binding.context.index_id
    expect(stating(c.index_id, files), c.index_id).toEqual(form === c.index_id ? [MANIFEST] : [])
    const trial = Object.values(c.trial).filter((s): s is string => s !== null)
    for (const value of [c.archive.sha256, c.providers.canonical, c.providers.source, ...trial]) {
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

describe("REQ-PARAM-001 the least version of git is bound in one place (D277)", () => {
  it("GIT_NEEDED, the code's, is the version the row of the parameters page states, so a change of the row without the code fails here", () => {
    const page = readFileSync(join(product, "specification", "requirements", "PARAMETERS.md"), "utf8")
    const rows = page.split("\n").filter((l) => l.startsWith("| The version of git the product needs |"))
    expect(rows).toHaveLength(1)
    expect(/\| (\d+(?:\.\d+)+) or later \|/.exec(rows[0] ?? "")?.[1]).toBe(GIT_NEEDED)
  })
})
