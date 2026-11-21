/**
 * The graph language: terms made only by their constructors, in normal form
 * and unchangeable; every declaration of a vector read and written back
 * without loss; the files a node covers; the registry; traversal code
 * that names nothing of the method's graph; and the laws of the terms a
 * ticket carries (design, CALCULUS.md section 10).
 *
 * @uses C5 C6 C14
 * @is REQ-GRAPH-001 REQ-GRAPH-002 REQ-GRAPH-003 REQ-GRAPH-004 REQ-GRAPH-005 REQ-GRAPH-006 REQ-METHOD-006
 */
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { well_formed } from "../src/algorithms/well_formed.js"
import { definitionOf, systemPlaces } from "../src/flows/setup.js"
import { placesNamedIn } from "../src/flows/workspace.js"
import { listing } from "../src/graph/registry.js"
import { covered, reference, sequence, session, TermRefused, workflow, type Term, type Workflow } from "../src/graph/terms.js"
import { RELEASE } from "../src/library/library.js"
import { denoted, inPlace, nodesOf, vectorsOf } from "../src/graph/walk.js"
import { composes } from "../src/algorithms/passes.js"
import { next } from "../src/algorithms/next.js"
import type { Snapshot } from "../src/algorithms/facts.js"
import { acceptedOn, built } from "./built_workspace.js"
import { readGraph, readRegistry, readTerm, writeGraph, writeRegistry, writeTerm } from "../src/graph/written.js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const text = (...path: string[]): string => readFileSync(join(root, ...path), "utf8")

function graphOf(written: string): Workflow {
  const g = readGraph(written)
  if ("faults" in g) throw new Error(JSON.stringify(g.faults))
  return g.graph
}

const everything = {
  term: "workflow",
  nodes: [
    { name: "ask", place: "in/ask.md", state: "written by the user", given: true },
    { name: "answer", place: "out/answer", state: "judged and accepted" }
  ],
  vectors: [
    { name: "take", first: true, needs: [], result: ["The ticket says where it enters."], checks: [{ name: "placed", run: { kind: "ticket_field", field: "enters" } }], decision: {}, function: { term: "session" } },
    {
      name: "make",
      produces: "answer",
      needs: ["ask"],
      result: ["The answer answers the ask.", "It is short."],
      checks: [
        { name: "there", run: { kind: "exists" } },
        { name: "runs", run: { kind: "command", argv: ["sh", "check.sh", "--all"] } },
        { name: "kept", run: { kind: "ticket_kept" } },
        { name: "urgent", run: { kind: "ticket_field", field: "urgent", is: "yes" } },
        { name: "traced", run: { kind: "traced", pattern: "ASK-[0-9]+", from: "ask", into: "answer", deferred: "Later" } }
      ],
      evaluation: { against: ["ask"], findings: "reviews/answer/findings.md", verdict: "reviews/answer/verdict.json" },
      decision: { when: { name: "not urgent", run: { kind: "ticket_field", field: "urgent", is_not: "yes" } } },
      condition: { name: "asked for", run: { kind: "ticket_field", field: "wants", is: "answer" } },
      attempts: 2,
      minutes: 15,
      frames: {
        work: { name: "make-answer", revision: 2, method: [{ term: "ask", file: "standards/ASK.md", section: "Kinds of ask" }] },
        evaluation: { name: "judge-answer", revision: 1 }
      },
      function: { term: "sequence", terms: [{ term: "session" }, { term: "reference", name: "tidy" }] }
    }
  ]
}

describe("REQ-GRAPH-001 a graph function is a term", () => {
  it("a term is made only by its constructor and cannot be changed", () => {
    const w = workflow([{ name: "a", place: "a", state: "made" }], [])
    expect(Object.isFrozen(w)).toBe(true)
    expect(Object.isFrozen(w.nodes[0])).toBe(true)
    expect(() => {
      ;(w as { term: string }).term = "session"
    }).toThrow()
  })
  it("a sequence inside a sequence is flattened, and a term that does nothing is dropped", () => {
    const s = sequence([sequence([session(), session()]), sequence([]), workflow([], []), session()])
    expect(s.terms.map((t) => t.term)).toEqual(["session", "session", "session"])
  })
  it("the normal form changes neither the vectors nor their order", () => {
    const nested = {
      ...everything,
      vectors: [
        everything.vectors[0],
        {
          ...everything.vectors[1],
          function: {
            term: "sequence",
            terms: [
              { term: "sequence", terms: [] },
              { term: "workflow", nodes: [], vectors: [{ name: "inner-a", produces: "answer", needs: [], result: [], checks: [], function: { term: "session" } }] },
              { term: "sequence", terms: [{ term: "workflow", nodes: [], vectors: [{ name: "inner-b", produces: "answer", needs: [], result: [], checks: [], function: { term: "session" } }] }] }
            ]
          }
        }
      ]
    }
    const g = graphOf(JSON.stringify(nested))
    const fn = g.vectors[1]?.function
    expect(fn?.term === "sequence" && fn.terms.map((t) => t.term)).toEqual(["workflow", "workflow"])
    const reg = readRegistry('{"entries":[]}')
    if ("faults" in reg) throw new Error("registry")
    expect(vectorsOf(g, reg.registry).map((v) => v.name)).toEqual(["take", "make", "inner-a", "inner-b"])
  })
  it("a constructor refuses what is not a term of the language", () => {
    expect(() => workflow([{ name: "a b", place: "a", state: "s" }], [])).toThrow(TermRefused)
    expect(() => workflow([{ name: "a", place: "../a", state: "s" }], [])).toThrow(TermRefused)
    expect(() => workflow([{ name: "a", place: "a", state: "s" }, { name: "a", place: "b", state: "s" }], [])).toThrow(TermRefused)
    expect(() =>
      workflow([], [{ name: "v", needs: [], result: [], checks: [], function: session() }])
    ).toThrow(TermRefused)
  })
})

describe("REQ-GRAPH-002 what a vector declares", () => {
  it("acceptance: a graph that declares each of these for a vector is read and written back without loss", () => {
    const g = graphOf(JSON.stringify(everything))
    const written = writeGraph(g)
    expect(JSON.parse(written)).toEqual(everything)
    expect(writeGraph(graphOf(written))).toBe(written)
    const make = g.vectors[1]
    expect(make && Object.keys(make)).toEqual([
      "name", "produces", "needs", "result", "checks", "evaluation", "decision", "condition", "attempts", "minutes", "frames", "function"
    ])
  })

  it("acceptance: a frame for the evaluating session of a vector that declares no evaluation is refused", () => {
    const take = everything.vectors[0]
    const framed = { ...everything, vectors: [{ ...take, frames: { evaluation: { name: "judge-ticket", revision: 1 } } }, everything.vectors[1]] }
    const g = readGraph(JSON.stringify(framed))
    expect("faults" in g && g.faults).toEqual([{ fault: "terms", where: "vector 'take'", says: "declares a frame for an evaluating session, and no evaluation" }])
  })

  it("a frame's name is a name, its method files are places in the release, and its terms and sections have words", () => {
    const make = everything.vectors[1]
    const withFrame = (frames: unknown) => readGraph(JSON.stringify({ ...everything, vectors: [everything.vectors[0], { ...make, frames }] }))
    expect("faults" in withFrame({ work: { name: "make answer", revision: 1 } })).toBe(true)
    expect("faults" in withFrame({ work: { name: "make", revision: 1, method: [{ term: "ask", file: "../ASK.md", section: "Kinds" }] } })).toBe(true)
    expect("faults" in withFrame({ work: { name: "make", revision: 1, method: [{ term: " ", file: "ASK.md", section: "Kinds" }] } })).toBe(true)
    expect("faults" in withFrame({ work: { name: "make", revision: 1, method: [{ term: "ask", file: "ASK.md", section: "" }] } })).toBe(true)
    expect("faults" in withFrame({ work: { name: "make", revision: 0 } })).toBe(true)
    expect("graph" in withFrame({ work: { name: "make", revision: 1 } })).toBe(true)
  })
})

describe("REQ-GRAPH-003 an asset is declared by where it is in the workspace", () => {
  it("acceptance: for each node, the files in the workspace that it covers", () => {
    const files = [
      "specification/requirements/A.md",
      "specification/requirements.md",
      "specification/requirements/sub/B.md",
      "specification/INTENT.md"
    ]
    expect(covered({ name: "requirements", place: "specification/requirements", state: "" }, files)).toEqual([
      "specification/requirements/A.md",
      "specification/requirements/sub/B.md"
    ])
    expect(covered({ name: "intent", place: "specification/INTENT.md", state: "" }, files)).toEqual(["specification/INTENT.md"])
  })

  it("acceptance: the same graph, over two definition files that give different paths to the code, covers the files each one names", () => {
    const files = ["README.md", "bin/hello", "tests/run.sh", "build_tenants/main/code/hello.sh", "build_tenants/main/tests/run.sh", "src/x.ts"]
    const codeOver = (definition: string): readonly string[] => {
      const v = well_formed(text("src", "method", "graph.json"), text("src", "method", "registry.json"), placesNamedIn(definition))
      if (!("yes" in v)) throw new Error(JSON.stringify(v.no))
      const code = nodesOf(v.yes.graph, v.yes.registry).find((n) => n.name === "code")
      return code === undefined ? [] : covered(code, files)
    }
    // A new product's definition file, and one over an existing system whose code is a file and a folder at the top.
    expect(codeOver(definitionOf("Hello", "hello", RELEASE, undefined))).toEqual(["build_tenants/main/code/hello.sh"])
    expect(codeOver(definitionOf("Hello", "hello", RELEASE, systemPlaces(["README.md", "bin", "tests"])))).toEqual(["README.md", "bin/hello"])
  })

  it("a definition file the method accepts, in a form set-up does not write, gives its names their paths (D73)", () => {
    // Builder's own definition file: its axioms and overrides are records, which set-up's own form does not hold.
    const own = text("..", "..", "stdo_builder.json")
    expect(placesNamedIn(own).get("code")).toEqual(["build_tenants/typescript/src", "build_tenants/typescript/scripts", "build_tenants/typescript/packaging"])
    expect(placesNamedIn(own).get("tests")).toEqual(["build_tenants/typescript/tests"])
    expect("yes" in well_formed(text("src", "method", "graph.json"), text("src", "method", "registry.json"), placesNamedIn(own))).toBe(true)
  })

  const madeOfParts = {
    term: "workflow",
    nodes: [
      { name: "design", place: "d", state: "says how" },
      { name: "tests", place: "t", state: "tests it" },
      { name: "code", place: "c", state: "passes the tests" },
      { name: "notes", place: "n", state: "kept apart" },
      { name: "build", parts: ["design", "tests", "code"], state: "the three, judged as one" }
    ],
    vectors: []
  }

  it("acceptance: a node made of three parts covers the files the three cover, and no other", () => {
    const g = graphOf(JSON.stringify(madeOfParts))
    const build = g.nodes.find((n) => n.name === "build")
    if (build === undefined) throw new Error("no node build")
    expect(covered(build, ["d/a.md", "t/run.sh", "c/x.sh", "n/y.md", "e/z.md"])).toEqual(["d/a.md", "t/run.sh", "c/x.sh"])
    // It is read and written back without loss, and its parts are named, not copied.
    expect(JSON.parse(writeGraph(g))).toEqual(madeOfParts)
  })

  it("a part is a node of the same workflow made of no parts, and a node has a place or parts, not both", () => {
    const withNode = (node: unknown) => readGraph(JSON.stringify({ ...madeOfParts, nodes: [...madeOfParts.nodes.slice(0, 4), node] }))
    expect("faults" in withNode({ name: "build", parts: ["design", "nowhere"], state: "" })).toBe(true)
    expect("faults" in withNode({ name: "build", parts: ["design", "build"], state: "" })).toBe(true)
    expect("faults" in withNode({ name: "build", parts: [], state: "" })).toBe(true)
    expect("faults" in withNode({ name: "build", place: "b", parts: ["design"], state: "" })).toBe(true)
    expect("faults" in withNode({ name: "build", state: "" })).toBe(true)
    const twoLevels = { ...madeOfParts, nodes: [...madeOfParts.nodes, { name: "all", parts: ["build", "notes"], state: "" }] }
    expect("faults" in readGraph(JSON.stringify(twoLevels))).toBe(true)
  })

  it("a place that is a name the definition file gives no path is refused, with the reason", () => {
    const v = well_formed(text("src", "method", "graph.json"), text("src", "method", "registry.json"), new Map())
    expect("no" in v && v.no.map((r) => r.rule)).toEqual(["places"])
  })
})

describe("REQ-GRAPH-004 a graph is data", () => {
  it("acceptance: the code that traverses a graph names no node, vector or asset of the method's graph", () => {
    const g = graphOf(text("src", "method", "graph.json"))
    const reg = readRegistry(text("src", "method", "registry.json"))
    if ("faults" in reg) throw new Error("registry")
    const names = new Set([
      ...nodesOf(g, reg.registry).flatMap((n) => [n.name, n.place]),
      ...vectorsOf(g, reg.registry).map((v) => v.name),
      ...reg.registry.entries.map((e) => e.name)
    ])
    for (const layer of ["kit", "graph", "algorithms"]) {
      for (const file of readdirSync(join(root, "src", layer)).filter((f) => f.endsWith(".ts"))) {
        const source = text("src", layer, file)
        for (const m of source.matchAll(/"([^"\\\n]*)"|'([^'\\\n]*)'|`([^`\\$\n]*)`/g)) {
          const literal = m[1] ?? m[2] ?? m[3] ?? ""
          expect(names.has(literal), `${layer}/${file} names "${literal}"`).toBe(false)
        }
      }
    }
  })
})

describe("REQ-GRAPH-005 every named graph function is listed in the registry", () => {
  it("acceptance: no two entries have the same name", () => {
    const r = readRegistry(
      '{"entries":[{"name":"a","needs":[],"produces":[],"purpose":"One.","definition":{"term":"session"}},{"name":"a","needs":[],"produces":[],"purpose":"Two.","definition":{"term":"session"}}]}'
    )
    expect("faults" in r && r.faults.map((f) => f.fault)).toEqual(["registry"])
  })
  it("acceptance: from the list alone, a person can say what each graph function is for", () => {
    const blank = readRegistry('{"entries":[{"name":"a","needs":[],"produces":[],"purpose":" ","definition":{"term":"session"}}]}')
    expect("faults" in blank).toBe(true)
    const r = readRegistry(text("src", "method", "registry.json"))
    if ("faults" in r) throw new Error("registry")
    for (const entry of listing(r.registry)) {
      expect(Object.keys(entry)).toEqual(["name", "needs", "produces", "purpose"])
      expect(entry.purpose.endsWith(".")).toBe(true)
    }
    expect(writeRegistry(r.registry)).toBe(text("src", "method", "registry.json"))
  })
  it("acceptance: an entry that needs or produces what is neither a node of the governing graph nor the ticket is refused", () => {
    const registry = JSON.parse(text("src", "method", "registry.json")) as { entries: { name: string; produces: string[] }[] }
    const wrong = { ...registry, entries: registry.entries.map((e) => (e.name === "induct-ticket" ? { ...e, produces: ["the ticket, inducted"] } : e)) }
    const v = well_formed(text("src", "method", "graph.json"), JSON.stringify(wrong))
    expect("no" in v && v.no).toEqual([{ rule: "registry", where: "registry entry 'induct-ticket'", says: "names 'the ticket, inducted', which is no node of the graph and not the ticket" }])
  })
  it("the registry's default term is read and written with it, and one that denotes nothing, or names the first vector, is refused", () => {
    const registry = JSON.parse(text("src", "method", "registry.json")) as Record<string, unknown>
    const withDefault = (d: unknown) => well_formed(text("src", "method", "graph.json"), JSON.stringify({ ...registry, default: d }))
    expect("no" in withDefault({ term: "reference", name: "write-everything" }) && withDefault({ term: "reference", name: "write-everything" })).toEqual({ no: [{ rule: "terms", where: "the registry's default term", says: "write-everything is not in the registry" }] })
    const first = withDefault({ term: "reference", name: "induct-ticket" })
    expect("no" in first && first.no.map((r) => r.where)).toEqual(["the registry's default term"])
    const r = readRegistry(text("src", "method", "registry.json"))
    expect("registry" in r && r.registry.default?.term).toBe("sequence")
  })
  it("a graph holds a reference to a named graph function, never a copy of it", () => {
    const g = graphOf(text("src", "method", "graph.json"))
    for (const v of g.vectors) expect(v.function.term).toBe("reference")
  })
})

describe("REQ-GRAPH-006 what is run in a vector's place", () => {
  const r = readRegistry(JSON.stringify({
    entries: [
      { name: "one", needs: [], produces: [], purpose: "One session.", definition: { term: "session" } },
      { name: "alias", needs: [], produces: [], purpose: "Another name for one.", definition: { term: "reference", name: "one" } },
      { name: "steps", needs: [], produces: [], purpose: "A workflow of no vectors' own here.", definition: { term: "workflow", nodes: [], vectors: [{ name: "inner", produces: "x", needs: [], result: [], checks: [], function: { term: "reference", name: "one" } }] } }
    ]
  }))
  if ("faults" in r) throw new Error(JSON.stringify(r.faults))
  const reg = r.registry
  const termOf = (written: unknown) => {
    const g = readGraph(JSON.stringify({ term: "workflow", nodes: [{ name: "x", place: "x", state: "s" }], vectors: [{ name: "v", produces: "x", needs: [], result: [], checks: [], function: written }] }))
    if ("faults" in g) throw new Error(JSON.stringify(g.faults))
    const v = g.graph.vectors[0]
    if (v === undefined) throw new Error("no vector")
    return v.function
  }
  it("a session, or a reference to one through any number of names, is one session", () => {
    expect(inPlace(termOf({ term: "session" }), reg).map((t) => t.term)).toEqual(["session"])
    expect(inPlace(termOf({ term: "reference", name: "alias" }), reg).map((t) => t.term)).toEqual(["session"])
  })
  it("a sequence is its terms in the order written, inner sequences flattened; a workflow is itself, not what is inside it", () => {
    const got = inPlace(termOf({ term: "sequence", terms: [{ term: "reference", name: "one" }, { term: "sequence", terms: [{ term: "reference", name: "steps" }, { term: "session" }] }] }), reg)
    expect(got.map((t) => t.term)).toEqual(["session", "workflow", "session"])
    const w = got[1]
    expect(w?.term === "workflow" ? w.vectors.map((v) => v.name) : []).toEqual(["inner"])
  })
})

describe("the laws of the terms a ticket carries (REQ-METHOD-006; CALCULUS.md section 10)", () => {
  const graphText = text("src", "method", "graph.json")
  const registryText = text("src", "method", "registry.json")
  // The method's registry with one entry more: a name for the specification and then the build, which no vector carries out.
  const aliased = JSON.stringify({
    ...(JSON.parse(registryText) as object),
    entries: [
      ...(JSON.parse(registryText) as { entries: unknown[] }).entries,
      { name: "write-whole", needs: ["the ticket"], produces: ["specification", "build"], purpose: "The specification and then the build.", definition: { term: "sequence", terms: [{ term: "reference", name: "write-specification" }, { term: "reference", name: "write-build" }] } }
    ]
  })
  const v = well_formed(graphText, aliased)
  if (!("yes" in v)) throw new Error(JSON.stringify(v.no))
  const method = v.yes
  const names = (t: Term): readonly string[] => {
    const d = denoted(t, method.graph, method.registry)
    return "entries" in d ? d.entries.map((x) => x.v.name) : [d.why]
  }
  const [a, b, c] = ["write-requirements", "write-design", "write-code"].map((n) => reference(n)) as [Term, Term, Term]

  it("T1: sequence is associative, and the empty sequence is its identity, up to the normal form the constructor gives", () => {
    expect(sequence([sequence([a, b]), c])).toEqual(sequence([a, sequence([b, c])]))
    expect(sequence([sequence([]), a])).toEqual(sequence([a]))
    expect(sequence([a, sequence([])])).toEqual(sequence([a]))
  })
  it("a term reads back from its one written line as the term it was, an induction entry with its stretch", () => {
    const t = sequence([a, b, c])
    expect(readTerm(writeTerm(t))).toEqual({ term: t })
    const entry = reference("induct-ticket", { enters: "design", ends: "code" })
    expect(writeTerm(entry)).toBe('{"term":"reference","name":"induct-ticket","enters":"design","ends":"code"}')
    expect(readTerm(writeTerm(sequence([a, entry])))).toEqual({ term: sequence([a, entry]) })
  })
  it("an induction entry denotes the first vector, bound to its stretch; a stretch on a reference no vector carries out denotes nothing", () => {
    const d = denoted(sequence([a, reference("induct-ticket", { enters: "design", ends: "code" })]), method.graph, method.registry)
    expect("entries" in d ? d.entries.map((e) => [e.v.name, e.stretch]) : d).toEqual([["write-requirements", undefined], ["induct-ticket", { enters: "design", ends: "code" }]])
    expect(names(reference("write-whole", { enters: "intent", ends: "code" }))).toEqual(["write-whole names a stretch, and is carried out by no vector of the graph"])
    expect(() => reference("induct-ticket", { enters: "design" })).toThrow(TermRefused)
  })
  it("T1: the denotation of a sequence is the denotations of its terms one after the other", () => {
    expect(names(sequence([sequence([a, b]), c]))).toEqual([...names(a), ...names(b), ...names(c)])
    expect(names(sequence([]))).toEqual([])
  })
  it("T2: a reference means the term it names where no vector of the graph carries it out: then it denotes its definition", () => {
    expect(names(reference("write-whole"))).toEqual(["write-specification", "write-build"])
    expect(names(sequence([reference("write-whole")]))).toEqual(names(sequence([reference("write-specification"), reference("write-build")])))
  })
  it("T2's condition: a reference to an entry a vector carries out denotes that vector, not its definition, which is a session", () => {
    expect(names(reference("write-specification"))).toEqual(["write-specification"])
    expect(names(session())).toEqual(["the term holds a session that no vector of the graph carries out"])
  })
  const ticket = { path: ".ai-workspace/tickets/active/261121-a.md", identity: "t1", asked: "a1", enters: "intent" }
  const empty: Snapshot = { identities: new Map(), ticket, vectors: new Map() }
  const fields = (order: readonly string[], enters = "intent", ends = "code") => new Map([["term", writeTerm(sequence(order.map((n) => reference(n))))], ["enters", enters], ["ends", ends]])
  const orders = (rest: readonly string[]): readonly (readonly string[])[] =>
    rest.length === 0 ? [[]] : rest.flatMap((n) => orders(rest.filter((m) => m !== n)).map((o) => [n, ...o]))
  const SIX = ["write-intent", "write-product", "write-requirements", "write-design", "write-tests", "write-code"]
  /** The fields the term's check reads, for a term over the work from `enters` to `ends`. */
  const termFields = (t: Term, enters = "intent", ends = "code") => new Map([["term", writeTerm(t)], ["enters", enters], ["ends", ends]])
  /** The induction confirmed on the ticket whose identity is given. */
  const confirmed = (s: Snapshot, identity: string): Snapshot => {
    const first = method.graph.vectors.find((v) => v.first === true)
    return { ...s, vectors: new Map([...s.vectors, [first?.name ?? "", { checks: new Map(first?.checks.map((c) => [c.name, { result: "yes" as const }])), answer: { says: "yes" as const, on: new Map([["the ticket", identity]]) } }]]) }
  }

  it("T3: of the 720 orders of the six from the intent to the code, on an empty workspace and on a built one, only the graph's order composes", () => {
    for (const workspace of [empty, built(method, ticket)]) {
      const composing = orders(SIX).filter((order) => composes(method, fields(order), workspace).result === "yes")
      expect(composing).toEqual([SIX])
    }
  })
  it("T3 on a built workspace: the terms that run from where the work enters to where it ends, each node once in the graph's order, compose", () => {
    const at = (enters: string) => built(method, { ...ticket, enters })
    for (const [term, enters, ends] of [
      [["write-requirements", "write-build"], "requirements", "code"],
      [["write-requirements", "write-design", "write-tests", "write-code"], "requirements", "code"],
      [["write-build"], "design", "code"],
      [["write-code"], "code", "code"],
      [["write-whole"], "intent", "code"],
      [["write-product", "write-requirements"], "product", "requirements"]
    ] as const) expect(composes(method, fields(term, enters, ends), at(enters)), term.join(" ")).toEqual({ result: "yes" })
  })
  it("T3 on a built workspace: terms with a gap, out of the graph's order, or past where the work ends are refused", () => {
    const at = (enters: string) => built(method, { ...ticket, enters })
    for (const [term, enters, ends] of [
      [["write-requirements", "write-code"], "requirements", "code"],
      [["write-intent", "write-design"], "intent", "design"],
      [["write-code", "write-requirements"], "requirements", "code"],
      [["write-code", "write-intent"], "intent", "code"],
      [["write-code", "write-tests"], "tests", "code"],
      [["write-specification", "write-build"], "intent", "design"],
      [["write-whole"], "intent", "requirements"]
    ] as const) expect(composes(method, fields(term, enters, ends), at(enters)).result, term.join(" ")).toBe("no")
  })
  it("T5: a term well formed on an induction entry's stretch, put in the entry's place, leaves the whole term well formed, and the run steps on what the whole then denotes", () => {
    // A workspace on which the entries before every stretch stand: built, and accepted after the ticket was inducted.
    const workspace = acceptedOn(method, built(method, ticket))
    const order = ["intent", "product", "requirements", "design", "tests", "code"]
    const single = new Map(SIX.map((name, i) => [order[i] ?? "", name]))
    const stretches = order.flatMap((s, i) => order.slice(i).map((e) => [s, e] as const)).filter(([s, e]) => !(s === "intent" && e === "code"))
    const entries = ["write-specification", "write-build", "write-whole", ...SIX]
    let held = 0
    for (const [s, e] of stretches) {
      const from = order.indexOf(s)
      const to = order.indexOf(e)
      const before = order.slice(0, from).map((n) => reference(single.get(n) ?? ""))
      const after = order.slice(to + 1).map((n) => reference(single.get(n) ?? ""))
      const entry = reference("induct-ticket", { enters: s, ends: e })
      const outer = sequence([...before, entry, ...after])
      expect(composes(method, termFields(outer), workspace), `${s} to ${e}`).toEqual({ result: "yes" })
      // Every term of at most three entries, and of at most two where one is an induction entry over a stretch inside this one.
      const inner = stretches.filter(([a, b]) => order.indexOf(a) >= from && order.indexOf(b) <= to && !(a === s && b === e)).map(([a, b]) => reference("induct-ticket", { enters: a, ends: b }))
      const plain = entries.map((n) => reference(n))
      const candidates = [
        ...plain.map((x) => [x]),
        ...plain.flatMap((x) => plain.map((y) => [x, y])),
        ...plain.flatMap((x) => plain.flatMap((y) => plain.map((z) => [x, y, z]))),
        ...inner.map((x) => [x]),
        ...[...plain, ...inner].flatMap((x) => [...plain, ...inner].map((y) => [x, y]))
      ]
      for (const parts of candidates) {
        const r = sequence(parts)
        if (composes(method, termFields(r, s, e), workspace).result !== "yes") continue
        held++
        const whole = sequence([...before, r, ...after])
        const shown = writeTerm(whole)
        expect(composes(method, termFields(whole), workspace), shown).toEqual({ result: "yes" })
        // The framework's check of the substitution says the same, on the ticket changed since the user confirmed the outer term.
        expect(composes(method, termFields(whole), confirmed(workspace, "t0"), { fields: termFields(outer), asked: "a1" }), shown).toEqual({ result: "yes" })
        // What the whole denotes is the entries before, those of the term put in, and those after, in that order (T1).
        expect(names(whole), shown).toEqual([...before.flatMap(names), ...names(r), ...after.flatMap(names)])
      }
      // The reverse control: the same term put at the end, out of the entry's place, breaks the whole wherever the stretch is not the last.
      if (to < order.length - 1) {
        const r = sequence([reference(single.get(s) ?? ""), ...order.slice(from + 1, to + 1).map((n) => reference(single.get(n) ?? ""))])
        expect(composes(method, termFields(sequence([...before, ...after, r])), workspace).result, `${s} to ${e} at the end`).toBe("no")
      }
    }
    expect(held).toBeGreaterThan(stretches.length)
  })
  it("T5: after the substitution the run steps on what the new term denotes: next is the first vector of the term put in the entry's place", () => {
    const up = confirmed(acceptedOn(method, built(method, ticket, { design: null, tests: null, code: null })), "t1")
    const four = ["write-intent", "write-product", "write-requirements"].map((n) => reference(n))
    for (const [inner, first] of [
      [[reference("write-build")], "write-build"],
      [["write-design", "write-tests", "write-code"].map((n) => reference(n)), "write-design"],
      [[reference("write-design"), reference("induct-ticket", { enters: "tests", ends: "code" })], "write-design"]
    ] as const) {
      const whole = sequence([...four, ...inner])
      const s: Snapshot = { ...up, ticket: { ...ticket, term: names(whole) } }
      const at: Snapshot = { ...s, vectors: new Map([...s.vectors].map(([n, f]) => [n, n === "induct-ticket" ? { ...f, composes: composes(method, termFields(whole), s) } : f])) }
      expect(next(method, at)?.name, writeTerm(whole)).toBe(first)
    }
  })
  it("T3 on a built workspace: a need the term does not produce stands only where its own vector passes, not where it is merely there", () => {
    const changed = built(method, { ...ticket, enters: "design" }, { requirements: "requirements-2" })
    expect(changed.identities.has("requirements")).toBe(true)
    expect(composes(method, fields(["write-build"], "design"), changed).found).toBe("write-build needs requirements, which the user has not accepted as it now stands; enter at requirements")
    expect(composes(method, fields(["write-requirements", "write-build"], "requirements"), built(method, { ...ticket, enters: "requirements" }, { requirements: "requirements-2" }))).toEqual({ result: "yes" })
  })
})
