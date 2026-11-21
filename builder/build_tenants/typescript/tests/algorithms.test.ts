/**
 * The one runner for the algorithms' cases (REQ-VERIFY-004). Each case file
 * under `cases/` states inputs and the output worked out by hand from the
 * requirement, and names the law or acceptance line it covers. The runner
 * refuses a law or acceptance line of the requirements with no case, named
 * skip or named test elsewhere, runs every case twice (the same inputs give the same output), and
 * checks that no input was changed.
 *
 * @uses C3 C4 C14
 * @is REQ-VERIFY-004
 */
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { applies } from "../src/algorithms/applies.js"
import { brief, lines } from "../src/algorithms/brief.js"
import { done } from "../src/algorithms/done.js"
import type { Board, Given, LogEntry, Snapshot, VectorFacts } from "../src/algorithms/facts.js"
import { identity } from "../src/algorithms/identity.js"
import { next } from "../src/algorithms/next.js"
import { changed, open } from "../src/algorithms/open.js"
import { composes, passes, TERM, type Outcome } from "../src/algorithms/passes.js"
import { progress } from "../src/algorithms/progress.js"
import { logStep, startOfLog, stands, type TicketView } from "../src/algorithms/stands.js"
import { take_up } from "../src/algorithms/take_up.js"
import { trespass, type FrameworkPlaces } from "../src/algorithms/trespass.js"
import { well_formed, type WellFormed } from "../src/algorithms/well_formed.js"
import type { Node, Vector, Workflow } from "../src/graph/terms.js"
import { vectorsOf } from "../src/graph/walk.js"

type J = any

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const text = (...path: string[]): string => readFileSync(join(root, ...path), "utf8")

/** The paths the definition file set-up writes for a new product gives the method's named places (REQ-GRAPH-003). */
export const NEW_PRODUCT: ReadonlyMap<string, readonly string[]> = new Map([
  ["design", ["build_tenants/main/design"]],
  ["code", ["build_tenants/main/code"]],
  ["tests", ["build_tenants/main/tests"]]
])

function fixture(name: string): WellFormed {
  const [g, r] = name === "method"
    ? [text("src", "method", "graph.json"), text("src", "method", "registry.json")]
    : [text("tests", "graphs", `${name}.graph.json`), text("tests", "graphs", `${name}.registry.json`)]
  const v = well_formed(g, r, name === "method" ? NEW_PRODUCT : undefined)
  if (!("yes" in v)) throw new Error(`fixture ${name} is not well formed: ${JSON.stringify(v.no)}`)
  return v.yes
}

function vectorOf(graph: WellFormed, name: string): Vector {
  const v = vectorsOf(graph.graph, graph.registry).find((x) => x.name === name)
  if (v === undefined) throw new Error(`no vector ${name}`)
  return v
}

const given = (j: J): Given | undefined =>
  j === undefined ? undefined : { says: j.says, on: new Map(Object.entries(j.on)), ...(j.at === undefined ? {} : { at: j.at }) }

function factsOf(j: J): VectorFacts {
  const verdict = given(j.verdict)
  const answer = given(j.answer)
  return {
    checks: new Map(Object.entries(j.checks ?? {}).map(([n, r]: [string, J]) => [n, typeof r === "string" ? { result: r } : r])),
    ...(j.condition === undefined ? {} : { condition: j.condition }),
    ...(j.asks === undefined ? {} : { asks: j.asks }),
    ...(j.composes === undefined ? {} : { composes: typeof j.composes === "string" ? { result: j.composes } : j.composes }),
    ...(verdict === undefined ? {} : { verdict }),
    ...(answer === undefined ? {} : { answer }),
    ...(j.found === undefined ? {} : { found: j.found })
  } as VectorFacts
}

function snapshotOf(j: J): Snapshot {
  return {
    identities: new Map(Object.entries(j.identities ?? {})),
    ticket: j.ticket === "simplest"
      ? "simplest"
      : {
        path: j.ticket.path,
        identity: j.ticket.identity,
        ...(j.ticket.enters === undefined ? {} : { enters: j.ticket.enters }),
        ...(j.ticket.term === undefined ? {} : { term: j.ticket.term })
      },
    vectors: new Map(Object.entries(j.vectors ?? {}).map(([n, f]) => [n, factsOf(f)]))
  }
}

const outcomesOf = (results: readonly string[]): Outcome[] =>
  results.map((result, i) => ({ source: "check", name: `check ${i}`, result }) as Outcome)

interface Adapter {
  readonly prepare: (given: J) => J
  readonly call: (inputs: J) => J
  readonly compare: (actual: J, expected: J) => void
}

const equal = (actual: J, expected: J): void => {
  expect(actual).toEqual(expected)
}

const adapters: Record<string, Adapter> = {
  identity: {
    prepare: (g) => ({ asset: { ...g.asset, state: "" } as Node, tree: new Map(Object.entries(g.tree)) }),
    call: ({ asset, tree }) => identity(asset, tree) ?? null,
    compare: equal
  },
  well_formed: {
    prepare: (g) => {
      if (g.fixture !== undefined) {
        const [gp, rp] = g.fixture === "method"
          ? [["src", "method", "graph.json"], ["src", "method", "registry.json"]]
          : [["tests", "graphs", `${g.fixture}.graph.json`], ["tests", "graphs", `${g.fixture}.registry.json`]]
        return { graph: text(...gp), registry: text(...rp) }
      }
      return { graph: g.graphText ?? JSON.stringify(g.graph), registry: JSON.stringify(g.registry) }
    },
    call: ({ graph, registry }) => {
      const v = well_formed(graph, registry)
      return "yes" in v ? { yes: true } : { no: v.no.map(({ rule, where }) => ({ rule, where })), traversable: "yes" in v }
    },
    compare: (actual, expected) => {
      if (expected.yes === true) return equal(actual, expected)
      // A graph that is not well formed gives nothing to traverse (REQ-ALG-002 law 1).
      equal(actual, { ...expected, traversable: false })
    }
  },
  applies: {
    prepare: (g) => {
      const graph = fixture(g.fixture)
      return { vector: vectorOf(graph, g.vector), snapshot: snapshotOf(g.snapshot) }
    },
    call: ({ vector, snapshot }) => applies(vector, snapshot),
    compare: equal
  },
  passes: {
    prepare: (g) => {
      const graph = fixture(g.fixture)
      return { vector: vectorOf(graph, g.vector), snapshot: snapshotOf(g.snapshot) }
    },
    call: ({ vector, snapshot }) => passes(vector, snapshot),
    compare: (actual, expected) => {
      expect(actual.result).toBe(expected.result)
      expect(actual.outcomes).toHaveLength(expected.outcomes.length)
      expected.outcomes.forEach((o: J, i: number) => expect(actual.outcomes[i]).toMatchObject(o))
    }
  },
  open: {
    prepare: (g) => {
      const graph = fixture(g.fixture)
      return { vector: vectorOf(graph, g.vector), snapshot: snapshotOf(g.snapshot) }
    },
    call: ({ vector, snapshot }) => ({ open: open(vector, snapshot), changed: changed(vector, snapshot) }),
    compare: equal
  },
  next: {
    prepare: (g) => {
      const graph = fixture(g.fixture)
      const within = g.within === undefined ? graph.graph : (vectorOf(graph, g.within).function as Workflow)
      return { graph, within, snapshot: snapshotOf(g.snapshot) }
    },
    call: ({ graph, within, snapshot }) => next(graph, snapshot, within)?.name ?? null,
    compare: equal
  },
  done: {
    prepare: (g) => ({ graph: fixture(g.fixture), snapshot: snapshotOf(g.snapshot) }),
    call: ({ graph, snapshot }) => {
      const d = done(graph, snapshot)
      return d.done === "yes" ? d : { done: "no", saysNo: d.saysNo.map((s) => ({ vector: s.vector, outcomes: s.outcomes.map((o) => o.name) })) }
    },
    compare: equal
  },
  brief: {
    prepare: (g) => {
      const graph = fixture(g.fixture)
      return { graph, vector: vectorOf(graph, g.vector), kind: g.kind, snapshot: snapshotOf(g.snapshot), basis: g.basis }
    },
    call: ({ graph, vector, kind, snapshot, basis }) => {
      const b = brief(graph, vector, kind, snapshot, basis)
      return { brief: b ?? null, lines: b === undefined ? null : lines(b) }
    },
    compare: (actual, expected) => {
      if (expected.brief !== undefined) equal(actual.brief, expected.brief)
      if (expected.lines !== undefined) equal(actual.lines, expected.lines)
    }
  },
  trespass: {
    prepare: (g) => {
      const graph = fixture(g.fixture)
      return {
        graph,
        vector: vectorOf(graph, g.vector),
        kind: g.kind,
        places: g.places as FrameworkPlaces,
        ...(g.ticket === undefined ? {} : { ticket: g.ticket }),
        ...(g.side === undefined ? {} : { side: g.side }),
        start: new Map(Object.entries(g.start)),
        end: new Map(Object.entries(g.end))
      }
    },
    call: (inputs) => trespass(inputs),
    compare: equal
  },
  progress: {
    prepare: (g) => ({ before: g.before === null ? undefined : outcomesOf(g.before), now: outcomesOf(g.now) }),
    call: ({ before, now }) => progress(before, now),
    compare: equal
  },
  take_up: {
    prepare: (g) => ({
      board: g.board as Board,
      held: g.held,
      ...(g.named === undefined ? {} : { named: g.named }),
      graph: fixture(g.fixture),
      mainDone: g.mainDone,
      limit: g.limit
    }),
    call: (inputs) => take_up(inputs),
    compare: equal
  },
  stands: {
    prepare: (g) => {
      const views = new Map<string, TicketView>(
        Object.entries(g.views).map(([name, v]: [string, J]) => [
          name,
          { changes: v.changes, ...(v.snapshot === undefined ? {} : { snapshot: snapshotOf(v.snapshot) }) }
        ])
      )
      // The one pass over the log is the event log's reader (C10); here the runner makes it.
      const log = g.log === null ? undefined : (g.log as LogEntry[]).reduce(logStep, startOfLog())
      return { graph: fixture(g.fixture), board: g.board as Board, branches: g.branches, views, ...(log === undefined ? {} : { log }) }
    },
    call: (inputs) => stands(inputs),
    compare: equal
  }
}

/** A plain form of any input or output, to tell whether it changed. */
const plain = (value: unknown): string =>
  JSON.stringify(value, (_key, v: unknown) => (v instanceof Map ? [...v.entries()] : v))

const caseFiles = readdirSync(join(root, "tests", "cases")).filter((f) => f.endsWith(".json")).sort()
const files = caseFiles.map((f) => ({ file: f, data: JSON.parse(text("tests", "cases", f)) as J }))

for (const { file, data } of files) {
  describe(`${data.algorithm} (${data.requirement})`, () => {
    const adapter = adapters[data.algorithm]
    it("has a runner", () => {
      expect(adapter, file).toBeDefined()
    })
    if (adapter === undefined) return
    for (const c of data.cases as J[]) {
      it(`${c.says} [${c.covers.join("; ")}]`, () => {
        const inputs = adapter.prepare({ ...data.shared, ...c.given })
        const before = plain(inputs)
        const first = adapter.call(inputs)
        const second = adapter.call(inputs)
        expect(plain(second)).toBe(plain(first))
        expect(plain(inputs)).toBe(before)
        adapter.compare(JSON.parse(plain(first)), c.expect)
      })
    }
    for (const s of (data.skips ?? []) as J[]) it.skip(`${s.covers.join("; ")}: ${s.why}`, () => {})
    // A line shown by a test elsewhere: that test names each line it covers.
    for (const e of (data.elsewhere ?? []) as J[]) {
      it(`${e.covers.join("; ")}: ${e.says} (${e.in})`, () => {
        for (const tag of e.covers as string[]) expect(text("tests", e.in), `${e.in} names no test of ${tag}`).toContain(tag)
      })
    }
  })
}

describe("REQ-METHOD-006 the ticket's term composes, as the first vector's own check", () => {
  const method = fixture("method")
  const seq = (...names: readonly string[]): string => JSON.stringify({ term: "sequence", terms: names.map((name) => ({ term: "reference", name })) })
  const on = (term: string | undefined, enters = "intent", ends = "code"): ReadonlyMap<string, string> =>
    new Map([...(term === undefined ? [] : [["term", term] as const]), ["enters", enters], ["ends", ends]])
  const empty = new Set<string>()
  const built = new Set(["intent", "product", "requirements", "design", "tests", "code", "specification", "build"])
  it("the specification and then the build, on an empty workspace: yes", () => {
    expect(composes(method, on(seq("write-specification", "write-build")), empty)).toEqual({ result: "yes" })
  })
  it("the six single-asset functions in the method's order, on an empty workspace: yes", () => {
    expect(composes(method, on(seq("write-intent", "write-product", "write-requirements", "write-design", "write-tests", "write-code")), empty)).toEqual({ result: "yes" })
  })
  it("the code alone on a built product, entering and ending at the code; one reference, not in a sequence: yes", () => {
    expect(composes(method, on('{"term": "reference", "name": "write-code"}', "code"), built)).toEqual({ result: "yes" })
  })
  it("the specification alone, ending at the product definition: yes", () => {
    expect(composes(method, on(seq("write-specification"), "intent", "product"), empty)).toEqual({ result: "yes" })
  })
  it("needs met out of order: no, with the need named", () => {
    expect(composes(method, on(seq("write-build", "write-specification")), empty)).toEqual({
      result: "no",
      found: "the term begins at write-build, which does not produce intent, the node the ticket enters at; write-build needs requirements, which is not in the workspace and no entry before it produces; the term ends at write-specification, which does not produce code, the node the ticket ends at"
    })
  })
  it("a term that stops short of the node the ticket ends at: no", () => {
    expect(composes(method, on(seq("write-specification")), empty)).toEqual({ result: "no", found: "the term ends at write-specification, which does not produce code, the node the ticket ends at" })
  })
  it("a term that begins below the node the ticket enters at: no", () => {
    expect(composes(method, on(seq("write-code"), "requirements"), built)).toEqual({ result: "no", found: "the term begins at write-code, which does not produce requirements, the node the ticket enters at" })
  })
  it("a ticket entering at a node made of parts: no", () => {
    expect(composes(method, on(seq("write-specification", "write-build"), "specification"), empty).found).toBe("specification is made of parts; a ticket enters at one of them")
  })
  it("a name the registry does not list, a session of its own and a term that does not read: no", () => {
    expect(composes(method, on(seq("write-everything")), empty)).toEqual({ result: "no", found: "write-everything is not in the registry" })
    expect(composes(method, on('{"term": "session"}'), empty)).toEqual({ result: "no", found: "the term holds a session that no vector of the graph carries out" })
    expect(composes(method, on("write-specification, write-build"), empty).found).toMatch(/^the ticket's term does not read: /)
    expect(composes(method, on(undefined), empty)).toEqual({ result: "no", found: "the ticket gives no term" })
  })
  it("a term that holds the induction itself: no, a ticket is inducted once", () => {
    expect(composes(method, on(seq("induct-ticket", "write-specification", "write-build")), empty)).toEqual({
      result: "no",
      found: "the term names induct-ticket, the graph function of the first vector for a ticket, and a ticket is inducted once; the term begins at induct-ticket, which does not produce intent, the node the ticket enters at"
    })
  })
  it("a ticket enters only by a vector that declares an evaluation or a decision (REQ-FLOW-004)", () => {
    const bare = { ...vectorOf(method, "write-code"), evaluation: undefined, decision: undefined } as unknown as Vector
    const graph = { ...method, graph: { ...method.graph, vectors: method.graph.vectors.map((v) => (v.name === "write-code" ? bare : v)) } } as unknown as WellFormed
    expect(composes(graph, on(seq("write-code"), "code"), built)).toEqual({ result: "no", found: "write-code, by which the ticket enters, declares neither an evaluation nor a decision" })
  })
  it("the induction does not pass while its term does not compose, though every declared check and the answer do", () => {
    const v = vectorOf(method, "induct-ticket")
    const facts: VectorFacts = {
      checks: new Map(v.checks.map((c) => [c.name, { result: "yes" }])),
      composes: composes(method, on(seq("write-everything")), empty),
      answer: { says: "yes", on: new Map([["the ticket", "t1"]]) }
    }
    const got = passes(v, { identities: new Map(), ticket: { path: "tickets/active/261121-a.md", identity: "t1", enters: "intent" }, vectors: new Map([["induct-ticket", facts]]) })
    expect(got.result).toBe("no")
    expect(got.outcomes.filter((o) => o.result !== "yes")).toEqual([{ source: "check", name: TERM, result: "no", found: "write-everything is not in the registry" }])
  })
})

describe("every law and acceptance line of the algorithms has a case or a named skip", () => {
  const spec = text("..", "..", "specification", "requirements", "ALGORITHMS.md").split("\n")
  const lines: string[] = []
  let section: string | undefined
  let mode: "law" | "acceptance" | undefined
  const count = { law: 0, acceptance: 0 }
  for (const line of spec) {
    const heading = /^### (REQ-ALG-\d+)/.exec(line)
    if (heading !== null) {
      section = heading[1]
      mode = undefined
      count.law = 0
      count.acceptance = 0
    } else if (line === "Laws:") mode = "law"
    else if (line === "Acceptance:") mode = "acceptance"
    else if (mode !== undefined && line.startsWith("- ")) lines.push(`${section} ${mode} ${++count[mode]}`)
    else if (line.trim() !== "" && !line.startsWith("  ")) mode = undefined
  }
  const deferred = new Set(["REQ-ALG-013"])
  const covered = new Set(files.flatMap(({ data }) => [...data.cases, ...(data.skips ?? []), ...(data.elsewhere ?? [])].flatMap((c: J) => c.covers as string[])))
  const due = lines.filter((tag) => !deferred.has(tag.split(" ")[0] ?? ""))
  it("reads the laws and acceptance lines", () => {
    expect(due.length).toBeGreaterThan(20)
  })
  for (const tag of due) {
    it(tag, () => {
      expect(covered.has(tag), `no case or named skip covers ${tag}`).toBe(true)
    })
  }
})
