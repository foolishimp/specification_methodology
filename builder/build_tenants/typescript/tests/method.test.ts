/**
 * The method's graph as shipped: well formed, written in its one form, and
 * declaring what REQ-METHOD-001 to 005 require of it. These are checks of the
 * graph's declarations; how a run follows them is in the algorithms' cases.
 * The method's graph and registry also give the graph functions a ticket's
 * term may name (REQ-METHOD-006); how a run interprets a term is in
 * `induction.scenario.test.ts`.
 *
 * @uses C5 C6 C14
 * @is REQ-METHOD-001 REQ-METHOD-002 REQ-METHOD-003 REQ-METHOD-004 REQ-METHOD-005 REQ-METHOD-006 REQ-GRAPH-001 REQ-GRAPH-003
 */
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { done } from "../src/algorithms/done.js"
import { next } from "../src/algorithms/next.js"
import { composes } from "../src/algorithms/passes.js"
import { placedOf, well_formed } from "../src/algorithms/well_formed.js"
import { definitionOf } from "../src/flows/setup.js"
import { placesNamedIn } from "../src/flows/workspace.js"
import { pathsOf, type Vector } from "../src/graph/terms.js"
import { RELEASE } from "../src/library/library.js"
import { nodesOf } from "../src/graph/walk.js"
import { readGraph, writeGraph } from "../src/graph/written.js"
import { built, fieldsOf, inducted } from "./built_workspace.js"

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
const ends = (name: string): readonly string[] => [placedOf(method, vector(name)).source, placedOf(method, vector(name)).termination]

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
  it("runs from a ticket through the intent, the product definition and the requirements to the design, the tests and the code, and each vector between two of these states", () => {
    expect(method.graph.nodes.map((n) => n.name)).toEqual(["intent", "product", "requirements", "design", "tests", "code"])
    expect(method.graph.vectors.map((v) => [v.name, ...ends(v.name)])).toEqual([
      ["induct-ticket", "the ticket", "the ticket"], ["write-specification", "the ticket", "requirements"], ["write-build", "requirements", "code"],
      ["write-intent", "the ticket", "intent"], ["write-product", "intent", "product"], ["write-requirements", "product", "requirements"],
      ["write-design", "requirements", "design"], ["write-tests", "design", "tests"], ["write-code", "tests", "code"]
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
      else expect(v.frames?.evaluation, `${v.name} evaluation`).toMatchObject({ name: v.name.replace("write-", "judge-"), revision: 1 })
    }
  })
})

/** Where the method keeps the release set-up selects, as its manager says. */
const installedRelease = (): string => {
  const said = execFileSync("stdo", ["resolve", RELEASE.uri], { encoding: "utf8", env: { ...process.env, PATH: `${join(homedir(), ".local", "bin")}:${process.env.PATH ?? ""}` } })
  return (JSON.parse(said) as { path: string }).path
}

describe("REQ-METHOD-002 the first vector for a ticket inducts it", () => {
  it("there is one first vector, and its checks ask the ticket for its triage and its term, and keep the user's words", () => {
    const firsts = method.graph.vectors.filter((v) => v.first === true)
    expect(firsts.map((v) => v.name)).toEqual(["induct-ticket"])
    const fields = vector("induct-ticket").checks.flatMap((c) => (c.run.kind === "ticket_field" ? [c.run.field] : []))
    expect(fields).toEqual(["kind", "class", "enters", "ends", "scope", "term"])
    expect(vector("induct-ticket").checks.some((c) => c.run.kind === "ticket_kept")).toBe(true)
  })
  it("acceptance: the file and the section the frame names for the kind, the class and the triage are there in the method release the product selects", () => {
    const named = vector("induct-ticket").frames?.work?.method ?? []
    expect(named.map((m) => m.term)).toEqual(["kind", "class", "triage"])
    const release = installedRelease()
    for (const m of named) {
      const headings = readFileSync(join(release, m.file), "utf8").split("\n").filter((l) => /^#+ /.test(l)).map((l) => l.replace(/^#+ /, "").trim())
      expect(headings, `${m.file}: ${m.section}`).toContain(m.section)
    }
  })
})

describe("REQ-METHOD-003 what is wanted is agreed before it is designed", () => {
  it("the specification, and each of the intent, the product definition and the requirements, end in the user's decision, asked whatever the ticket says", () => {
    for (const name of ["write-specification", "write-intent", "write-product", "write-requirements"]) expect(vector(name).decision, name).toEqual({})
  })
  it("neither the design nor the build runs before the user has accepted the requirements as they stand: on a built product whose requirements changed after the answer, no term enters below them and `next` gives neither", () => {
    const placed = well_formed(graphText, registryText, placesNamedIn(definitionOf("Hello", "hello", RELEASE, undefined)))
    if (!("yes" in placed)) throw new Error(JSON.stringify(placed.no))
    const graph = placed.yes
    const ticket = (enters: string) => ({ path: ".ai-workspace/tickets/active/261121-a.md", identity: "t1", asked: "a1", enters })
    const changed = (enters: string) => built(graph, ticket(enters), { requirements: "requirements-2" })
    const below = (name: string | undefined) => ["write-design", "write-build"].includes(name ?? "")
    for (const term of [["write-design", "write-tests", "write-code"], ["write-build"]]) {
      const got = composes(graph, fieldsOf(term, "design", "code"), changed("design"))
      expect(got.result, term.join(" ")).toBe("no")
      expect(got.found, term.join(" ")).toContain("enter at requirements")
      expect(next(graph, inducted(graph, changed("design"), term, "design", "code"))?.name, term.join(" ")).toBe("induct-ticket")
    }
    // Entering at the requirements, or with no ticket, the requirements are asked for again first.
    expect(next(graph, inducted(graph, changed("requirements"), ["write-requirements", "write-build"], "requirements", "code"))?.name).toBe("write-requirements")
    expect(below(next(graph, built(graph, "simplest", { requirements: "requirements-2" }))?.name)).toBe(false)
    expect(next(graph, built(graph, "simplest", { requirements: "requirements-2" }))?.name).toBe("write-requirements")
    // Once the user accepts them as they stand, the same term composes and the design is next.
    expect(next(graph, inducted(graph, built(graph, ticket("design")), ["write-design", "write-tests", "write-code"], "design", "code"))?.name).toBe("write-design")
  })
})

describe("REQ-METHOD-004 the author of an asset is never its only judge", () => {
  it("acceptance: the vector that writes the tests runs from the design, a state that holds the accepted requirements: the code is not among what it rests on", () => {
    expect(ends("write-tests")[0]).toBe("design")
    expect(placedOf(method, vector("write-tests")).rests).not.toContain("code")
    expect(placedOf(method, vector("write-tests")).rests).toContain("requirements")
  })
  it("the design, the tests and the built product are each evaluated against the accepted requirements", () => {
    for (const name of ["write-design", "write-tests", "write-code"]) expect(vector(name).evaluation?.against).toEqual(["requirements"])
  })
  it("the code starts from the tests, and ends in the user's decision", () => {
    expect(ends("write-code")).toEqual(["tests", "code"])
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

describe("REQ-METHOD-006 induction chooses the graph functions", () => {
  it("each vector carries out the graph function of the registry of its name; the specification writes the intent, the product definition and the requirements, and the build the design, the tests and the code", () => {
    for (const v of method.graph.vectors) expect(v.function, v.name).toEqual({ term: "reference", name: v.name })
    expect(placedOf(method, vector("write-specification")).writes).toEqual(["intent", "product", "requirements"])
    expect(placedOf(method, vector("write-build")).writes).toEqual(["design", "tests", "code"])
  })

  it("REQ-METHOD-006 acceptance 15, D147: acceptance of a node is acceptance of that node whoever wrote it: on main, a product the specification and the build wrote is done under the six, and one the six wrote is done under the specification and the build", () => {
    expect(done(method, built(method, "simplest", {}, ["write-specification", "write-build"]))).toEqual({ done: "yes" })
    expect(next(method, built(method, "simplest", {}, ["write-specification", "write-build"]))).toBeUndefined()
    const registry = JSON.parse(registryText) as Record<string, unknown>
    const whole = well_formed(graphText, JSON.stringify({ ...registry, default: { term: "sequence", terms: [{ term: "reference", name: "write-specification" }, { term: "reference", name: "write-build" }] } }))
    if (!("yes" in whole)) throw new Error(JSON.stringify(whole.no))
    expect(whole.yes.byDefault).toEqual(["write-specification", "write-build"])
    expect(done(whole.yes, built(whole.yes, "simplest", {}, method.byDefault))).toEqual({ done: "yes" })
    expect(next(whole.yes, built(whole.yes, "simplest", {}, method.byDefault))).toBeUndefined()
    // A change to the design reopens the build, as it reopens the six from the design down.
    expect(next(whole.yes, built(whole.yes, "simplest", { design: "design-2" }, method.byDefault))?.name).toBe("write-build")
  })

  it("the purpose of each entry a term may name says when it fits, and none is a mode of another; the induction's says small work never needs one", () => {
    for (const e of method.registry.entries) {
      expect(e.purpose, e.name).toContain("fits")
      if (e.name === "induct-ticket") expect(e.purpose).toContain("Small work never needs one.")
      else expect(e.purpose, e.name).not.toMatch(/small/i)
    }
  })

  it("no vector applies under a condition, and no decision is asked under one: what runs is the term's, and no ticket field chooses it", () => {
    for (const v of method.graph.vectors) {
      expect(v.condition, v.name).toBeUndefined()
      expect(v.decision?.when, v.name).toBeUndefined()
    }
  })

  it("the registry's default term, which the simplest ticket, main and a ticket with no term are built by, is the six single-asset functions in the graph's order", () => {
    expect(method.byDefault).toEqual(["write-intent", "write-product", "write-requirements", "write-design", "write-tests", "write-code"])
  })

  it("the specification writes all three of its nodes: no result clips it to where the ticket ends", () => {
    expect(vector("write-specification").result[0]).toBe("The intent, the product definition and the requirements are each written, or amended where they are there.")
    expect(vector("write-specification").result.some((r) => /enters|ends|left as it is/.test(r))).toBe(false)
  })

  it("the specification ends in the user's one decision and has no evaluation", () => {
    expect(vector("write-specification").decision).toEqual({})
    expect(vector("write-specification").evaluation).toBeUndefined()
    expect(vector("write-specification").checks.map((c) => c.run.kind)).toEqual(["exists"])
  })

  it("the build starts from the requirements, runs every check of the design, the tests and the code but their exists, and has one evaluation and the user's decision", () => {
    const build = vector("write-build")
    expect(ends("write-build")).toEqual(["requirements", "code"])
    const own = build.checks.map((c) => JSON.stringify(c))
    for (const name of ["write-design", "write-tests", "write-code"]) {
      for (const c of vector(name).checks.filter((c) => c.run.kind !== "exists")) expect(own, `${name}: ${c.name}`).toContain(JSON.stringify(c))
    }
    expect(build.evaluation?.against).toEqual(["requirements"])
    expect(build.decision).toEqual({})
    expect(build.frames).toEqual({ work: { name: "write-build", revision: 1 }, evaluation: { name: "judge-build", revision: 1 } })
  })

  it("the one evaluation judges, among its grounds, whether the tests exercise the product as a user would and were not bent to fit the code", () => {
    expect(vector("write-build").result.some((r) => r.includes("as a user of it would") && r.includes("not bent to fit the code"))).toBe(true)
  })
})
