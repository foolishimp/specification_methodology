/**
 * The method's graph as shipped: well formed, written in its one form, and
 * declaring what REQ-METHOD-001 to 005 require of it. These are checks of the
 * graph's declarations; how a run follows them is in the algorithms' cases.
 *
 * @uses C5 C6 C7 C14
 * @is REQ-METHOD-001 REQ-METHOD-002 REQ-METHOD-003 REQ-METHOD-004 REQ-METHOD-005 REQ-GRAPH-001
 */
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { well_formed } from "../src/algorithms/well_formed.js"
import { definitionOf } from "../src/flows/setup.js"
import { placesNamedIn } from "../src/flows/workspace.js"
import { pathsOf, type Vector } from "../src/graph/terms.js"
import { RELEASE } from "../src/library/library.js"
import { nodesOf } from "../src/graph/walk.js"
import { readGraph, writeGraph } from "../src/graph/written.js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const graphText = readFileSync(join(root, "src", "method", "graph.json"), "utf8")
const registryText = readFileSync(join(root, "src", "method", "registry.json"), "utf8")
const verdict = well_formed(graphText, registryText)
if (!("yes" in verdict)) throw new Error(`the method's graph is not well formed: ${JSON.stringify(verdict.no)}`)
const method = verdict.yes
const vector = (name: string): Vector => {
  const v = method.graph.vectors.find((x) => x.name === name)
  if (v === undefined) throw new Error(name)
  return v
}

describe("the method's graph", () => {
  it("is well formed with its registry, written in the terms of the graph language (REQ-GRAPH-001)", () => {
    expect("yes" in verdict).toBe(true)
  })
  it("survives a write and a read back unchanged, byte for byte", () => {
    const written = writeGraph(method.graph)
    expect(written).toBe(graphText)
    const again = readGraph(written)
    expect("graph" in again && again.graph).toEqual(method.graph)
  })
})

describe("REQ-METHOD-001 the method's order", () => {
  it("runs from a ticket through the intent, the product definition and the requirements to the design, the tests and the code", () => {
    expect(method.graph.vectors.map((v) => v.first === true ? "the ticket" : v.produces)).toEqual([
      "the ticket", "intent", "product", "requirements", "design", "tests", "code"
    ])
  })
  it("builds the design, the tests and the code in a build tenant, as the definition file set-up writes for a new product declares", () => {
    const placed = well_formed(graphText, registryText, placesNamedIn(definitionOf("Hello", "hello", RELEASE, undefined)))
    if (!("yes" in placed)) throw new Error(JSON.stringify(placed.no))
    const places = new Map(nodesOf(placed.yes.graph, placed.yes.registry).map((n) => [n.name, pathsOf(n)]))
    for (const name of ["design", "tests", "code"]) expect(places.get(name)).toEqual([`build_tenants/main/${name}`])
  })
  it("acceptance: every vector of the graph declares the frame of each of its sessions", () => {
    for (const v of method.graph.vectors) {
      expect(v.frames?.work, `${v.name} work`).toMatchObject({ name: v.name, revision: 1 })
      if (v.evaluation === undefined) expect(v.frames?.evaluation, v.name).toBeUndefined()
      else expect(v.frames?.evaluation, `${v.name} evaluation`).toMatchObject({ name: `judge-${v.produces ?? ""}`, revision: 1 })
    }
  })
})

/** Where the method keeps the release set-up selects, as its manager says. */
const installedRelease = (): string => {
  const said = execFileSync("stdo", ["resolve", RELEASE.uri], { encoding: "utf8", env: { ...process.env, PATH: `${join(homedir(), ".local", "bin")}:${process.env.PATH ?? ""}` } })
  return (JSON.parse(said) as { path: string }).path
}

describe("REQ-METHOD-002 the first vector for a ticket says what the method requires", () => {
  it("there is one first vector, and its checks ask the ticket for its kind, its class and the node it enters at", () => {
    const firsts = method.graph.vectors.filter((v) => v.first === true)
    expect(firsts.map((v) => v.name)).toEqual(["place-ticket"])
    const fields = vector("place-ticket").checks.flatMap((c) => (c.run.kind === "ticket_field" ? [c.run.field] : []))
    expect(fields).toEqual(expect.arrayContaining(["kind", "class", "enters", "small"]))
    expect(vector("place-ticket").checks.some((c) => c.run.kind === "ticket_kept")).toBe(true)
  })
  it("acceptance: the file and the section the frame names for the kind and for the class are there in the method release the product selects", () => {
    const named = vector("place-ticket").frames?.work?.method ?? []
    expect(named.map((m) => m.term)).toEqual(["kind", "class"])
    const release = installedRelease()
    for (const m of named) {
      const headings = readFileSync(join(release, m.file), "utf8").split("\n").filter((l) => /^#+ /.test(l)).map((l) => l.replace(/^#+ /, "").trim())
      expect(headings, `${m.file}: ${m.section}`).toContain(m.section)
    }
  })
})

describe("REQ-METHOD-003 what is wanted is agreed before it is designed", () => {
  it("the intent, the product definition and the requirements end in a decision; for small work only the requirements' is asked", () => {
    for (const name of ["write-intent", "write-product"]) {
      const when = vector(name).decision?.when?.run
      expect(when).toEqual({ kind: "ticket_field", field: "small", is_not: "yes" })
    }
    expect(vector("write-requirements").decision).toEqual({})
  })
  it("in scenario S1, small work, the user is asked three times: the ticket, the specification and the built product", () => {
    const always = method.graph.vectors.filter((v) => v.decision !== undefined && v.decision.when === undefined)
    expect(always.map((v) => v.name)).toEqual(["place-ticket", "write-requirements", "write-code"])
  })
  it("the design needs the requirements, so no design runs before the user has accepted them", () => {
    expect(vector("write-design").needs).toContain("requirements")
  })
})

describe("REQ-METHOD-004 the author of an asset is never its only judge", () => {
  it("the vector that produces the tests does not name the code among the assets it needs", () => {
    expect(vector("write-tests").needs).not.toContain("code")
    expect(vector("write-tests").needs).toContain("requirements")
  })
  it("the design, the tests and the built product are each evaluated against the accepted requirements", () => {
    for (const name of ["write-design", "write-tests", "write-code"]) expect(vector(name).evaluation?.against).toEqual(["requirements"])
  })
  it("the code needs the tests, and ends in the user's decision", () => {
    expect(vector("write-code").needs).toContain("tests")
    expect(vector("write-code").decision).toEqual({})
  })
})

describe("REQ-METHOD-005 nothing is orphaned", () => {
  it("the design, the tests and the code each have a check that traces the requirements into them", () => {
    for (const [name, into] of [["write-design", "design"], ["write-tests", "tests"], ["write-code", "code"]] as const) {
      const traced = vector(name).checks.find((c) => c.run.kind === "traced")?.run
      expect(traced).toMatchObject({ kind: "traced", from: "requirements", into })
    }
  })
})
