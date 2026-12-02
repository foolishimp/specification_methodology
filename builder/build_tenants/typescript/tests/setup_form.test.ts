/**
 * The definition file set-up writes is in the form of the release it gives
 * (REQ-FLOW-002-S3, REQ-FLOW-002-A8, REQ-FLOW-002-A9, D275). The form is read
 * from the release's own definition schema and template: the schema is named
 * by its identity where the template names it so, and the product's adoption
 * of the method's rule of reference binding is recorded where the schema lets
 * a definition record it. No version is read. An address that names no
 * version is refused before anything is written.
 *
 * The releases here are stand-ins, folders that hold a schema and a template,
 * and, where `STDO_METHOD_SOURCE` names the method's source standards, the
 * form of the release that has the rule. The release the library binds has
 * neither the identity in its template nor the field in its schema, so the
 * scenarios that set up on it write the first form.
 *
 * @uses C14
 * @is REQ-FLOW-002
 */
import { spawnSync } from "node:child_process"
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { definitionOf, FORM_PLACES, formOf, lineOf } from "../src/flows/setup.js"
import { RELEASE } from "../src/library/library.js"
import { build, clean, CUT, temporary, Workspace } from "./scenario_driver.js"

afterAll(clean)

/** The schema's identity, as the method's definition schema gives it. */
const ID = "urn:stdo:schema:product-definition:test"
const RULE = "reference-binding"

/** A stand-in definition schema: with the field `adopted` of `constitution.stdo` or without it, written directly or behind a reference. */
const schema = (adopted: "none" | "direct" | "referenced"): string => {
  const stdo = { type: "object", properties: { selector: { type: "string" }, ...(adopted === "direct" ? { adopted: { type: "array", items: { enum: [RULE] } } } : {}) } }
  return JSON.stringify(adopted === "referenced"
    ? { $id: ID, properties: { constitution: { properties: { stdo: { $ref: "#/$defs/stdo" } } } }, $defs: { stdo: { type: "object", properties: { adopted: { $ref: "#/$defs/adopted" } } }, adopted: { type: "array", items: { enum: [RULE] } } } }
    : { $id: ID, properties: { constitution: { properties: { stdo } } } })
}
/** A stand-in definition template that names the schema by its identity or by its address in the release. */
const template = (named: "identity" | "address"): string =>
  JSON.stringify({ $schema: named === "identity" ? ID : "stdo://releases/REPLACE_WITH_IMMUTABLE_CUT/standards/schemas/product-definition.schema.json", kind: "stdo.product-definition" })

const definition = (text: string) => JSON.parse(text) as { readonly $schema: string; readonly constitution: { readonly stdo: Record<string, unknown> } }

describe("REQ-FLOW-002-A9 the form of the definition file is read from the release it selects", () => {
  it("a template that names the schema by its identity gives the identity; one that names it by its address gives none", () => {
    expect(formOf(schema("none"), template("identity"))).toEqual({ schema: ID, adopts: false })
    expect(formOf(schema("none"), template("address"))).toEqual({ adopts: false })
  })

  it("a schema whose constitution.stdo has a field adopted that admits the rule gives adoption, written directly or behind a reference", () => {
    expect(formOf(schema("direct"), template("address"))).toEqual({ adopts: true })
    expect(formOf(schema("referenced"), template("address"))).toEqual({ adopts: true })
    expect(formOf(schema("direct"), template("identity"))).toEqual({ schema: ID, adopts: true })
  })

  it("a release whose files are not there, or do not read as data, gives the first form", () => {
    expect(formOf(undefined, undefined)).toEqual({ adopts: false })
    expect(formOf("not data", "{")).toEqual({ adopts: false })
    expect(formOf(undefined, template("identity"))).toEqual({ adopts: false })
  })

  it("the definition names its schema and records adoption in the form given, and otherwise as before", () => {
    const first = definition(definitionOf("Hello", "hello", RELEASE, undefined))
    expect(first.$schema).toBe(`${RELEASE.uri}${FORM_PLACES.schema}`)
    expect(first.constitution.stdo["adopted"]).toBeUndefined()
    expect(definitionOf("Hello", "hello", RELEASE, undefined, { adopts: false })).toBe(definitionOf("Hello", "hello", RELEASE, undefined))
    const formed = definition(definitionOf("Hello", "hello", RELEASE, undefined, { schema: ID, adopts: true }))
    expect(formed.$schema).toBe(ID)
    expect(formed.constitution.stdo["adopted"]).toEqual([RULE])
    // Nothing else differs.
    const bare = (d: ReturnType<typeof definition>) => ({ ...d, $schema: undefined, constitution: { ...d.constitution, stdo: { ...d.constitution.stdo, adopted: undefined } } })
    expect(bare(formed)).toEqual(bare(first))
  })

  it.skipIf(process.env["STDO_METHOD_SOURCE"] === undefined)("the method's source, where STDO_METHOD_SOURCE names its standards, gives the release that has the rule: the schema's identity and adoption", () => {
    const at = process.env["STDO_METHOD_SOURCE"] ?? ""
    const read = (place: string) => readFileSync(join(at, place.replace(/^standards\//, "")), "utf8")
    const id = (JSON.parse(read(FORM_PLACES.schema)) as { readonly $id: string }).$id
    expect(formOf(read(FORM_PLACES.schema), read(FORM_PLACES.template))).toEqual({ schema: id, adopts: true })
  })
})

describe("REQ-FLOW-002-A8 an address that names no version is refused", () => {
  const cli = build()

  it("the line is read from the address: its version, or none", () => {
    // A version the tests name releases by (D273), in a release's address and a candidate's.
    expect(lineOf(`stdo://releases/v${CUT.version}/`)).toBe(CUT.version)
    expect(lineOf(`stdo://releases/v${CUT.version}-rc.1/`)).toBe(CUT.version)
    expect(lineOf("stdo://releases/latest/")).toBeUndefined()
  })

  it("set-up given a release whose address names no version is refused, says so, and writes nothing", async () => {
    const ws = new Workspace(cli)
    const said = await ws.command(["setup", ws.root, "--name", "Hello", "--release", "stdo://releases/latest/", "--manifest", RELEASE.manifest])
    expect(said.code, said.out).toBe(2)
    expect(said.out).toContain("Set-up is refused, and nothing is written: the method release stdo://releases/latest/ names no version in its address")
    expect(existsSync(ws.root) ? readdirSync(ws.root) : []).toEqual([])
  })
})

describe("REQ-FLOW-002-S3 set-up writes the definition in the form of the release the manager installed", () => {
  const cli = build()

  /**
   * A stand-in manager first on the path that installs nothing: `stdo sync` says the release is kept at `release`, a folder holding the
   * given schema and template, and every call is kept.
   */
  function manager(env: NodeJS.ProcessEnv, release: string): { readonly bin: string; readonly calls: () => readonly (readonly string[])[] } {
    const bin = temporary("stdo-setup-form-manager-")
    const calls = join(bin, "calls")
    writeFileSync(join(bin, "stdo"), `#!${process.execPath}
const fs = process.getBuiltinModule("node:fs")
const args = process.argv.slice(2)
fs.appendFileSync(${JSON.stringify(calls)}, JSON.stringify(args) + "\\n")
if (args[0] === "sync") { console.log(JSON.stringify({ path: ${JSON.stringify(release)}, failures: [] })); process.exit(0) }
process.exit(2)
`)
    chmodSync(join(bin, "stdo"), 0o700)
    env.PATH = `${bin}:${env.PATH ?? ""}`
    return { bin, calls: () => (existsSync(calls) ? readFileSync(calls, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as string[]) : []) }
  }

  /** A stand-in release folder holding a definition schema and template. */
  const release = (schemaText: string, templateText: string): string => {
    const at = temporary("stdo-setup-form-release-")
    for (const [place, text] of [[FORM_PLACES.schema, schemaText], [FORM_PLACES.template, templateText]] as const) {
      mkdirSync(join(at, place, ".."), { recursive: true })
      writeFileSync(join(at, place), text)
    }
    return at
  }

  const definitionIn = (ws: Workspace) => definition(readFileSync(ws.path("stdo_hello.json"), "utf8"))
  const committed = (ws: Workspace) => spawnSync("git", ["-C", ws.root, "show", "HEAD:stdo_hello.json"], { env: ws.env, encoding: "utf8" }).stdout

  it("on a release that names its schema by its identity and lets a definition record adoption, the definition does both, is installed again, and is what set-up commits", async () => {
    const ws = new Workspace(cli)
    const stand = manager(ws.env, release(schema("direct"), template("identity")))
    const said = await ws.setup()
    expect(said.code, said.out).toBe(0)
    const d = definitionIn(ws)
    expect(d.$schema).toBe(ID)
    expect(d.constitution.stdo["adopted"]).toEqual([RULE])
    expect(stand.calls().filter((c) => c[0] === "sync")).toHaveLength(2)
    expect(committed(ws)).toBe(readFileSync(ws.path("stdo_hello.json"), "utf8"))
  })

  it("on a release in the first form, the definition is written once, as before", async () => {
    const ws = new Workspace(cli)
    const stand = manager(ws.env, release(schema("none"), template("address")))
    const said = await ws.setup()
    expect(said.code, said.out).toBe(0)
    expect(readFileSync(ws.path("stdo_hello.json"), "utf8")).toBe(definitionOf("Hello", "hello", RELEASE, undefined))
    expect(stand.calls().filter((c) => c[0] === "sync")).toHaveLength(1)
  })

  it("a definition that was there is left as it is, whatever the release's form", async () => {
    const ws = new Workspace(cli)
    const stand = manager(ws.env, release(schema("direct"), template("identity")))
    mkdirSync(ws.root, { recursive: true })
    const before = definitionOf("Hello", "hello", RELEASE, undefined)
    writeFileSync(ws.path("stdo_hello.json"), before)
    const said = await ws.setup()
    expect(said.code, said.out).toBe(0)
    expect(readFileSync(ws.path("stdo_hello.json"), "utf8")).toBe(before)
    expect(stand.calls().filter((c) => c[0] === "sync")).toHaveLength(1)
  })
})
