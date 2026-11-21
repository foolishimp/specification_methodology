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
import { applies, takesPart } from "../src/algorithms/applies.js"
import { brief, lines } from "../src/algorithms/brief.js"
import { done } from "../src/algorithms/done.js"
import { TICKET, type Board, type BranchTicket, type Given, type LogEntry, type Snapshot, type VectorFacts } from "../src/algorithms/facts.js"
import { identity } from "../src/algorithms/identity.js"
import { next } from "../src/algorithms/next.js"
import { changed, open } from "../src/algorithms/open.js"
import { composes, inducting, passes, readsFor, TERM, type Outcome } from "../src/algorithms/passes.js"
import { progress } from "../src/algorithms/progress.js"
import { logStep, startOfLog, stands, type TicketView } from "../src/algorithms/stands.js"
import { take_up } from "../src/algorithms/take_up.js"
import { trespass, type FrameworkPlaces } from "../src/algorithms/trespass.js"
import { well_formed, type WellFormed } from "../src/algorithms/well_formed.js"
import type { Node, Vector, Workflow } from "../src/graph/terms.js"
import { vectorsOf } from "../src/graph/walk.js"
import { acceptedOn, built, inducted } from "./built_workspace.js"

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
        ...(j.ticket.asked === undefined ? {} : { asked: j.ticket.asked }),
        ...(j.ticket.enters === undefined ? {} : { enters: j.ticket.enters }),
        ...(j.ticket.term === undefined ? {} : { term: j.ticket.term }),
        ...(j.ticket.inducting === undefined ? {} : { inducting: j.ticket.inducting })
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

describe("REQ-METHOD-006 the ticket's term is well formed, as the first vector's own check (CALCULUS.md T3)", () => {
  const method = fixture("method")
  const seq = (...names: readonly string[]): string => JSON.stringify({ term: "sequence", terms: names.map((name) => ({ term: "reference", name })) })
  const on = (term: string | undefined, enters = "intent", ends = "code"): ReadonlyMap<string, string> =>
    new Map([...(term === undefined ? [] : [["term", term] as const]), ["enters", enters], ["ends", ends]])
  const ticket = (enters: string): BranchTicket => ({ path: "tickets/active/261121-a.md", identity: "t1", asked: "a1", enters })
  /** A workspace with nothing in it. */
  const empty = (enters = "intent"): Snapshot => ({ identities: new Map(), ticket: ticket(enters), vectors: new Map() })
  /** A workspace built and accepted, then changed as given. */
  const whole = (enters: string, changes: Readonly<Record<string, string | null>> = {}): Snapshot => built(method, ticket(enters), changes)
  const no = (found: string) => ({ result: "no", found })

  it("the specification and then the build, on an empty workspace: yes", () => {
    expect(composes(method, on(seq("write-specification", "write-build")), empty())).toEqual({ result: "yes" })
  })
  it("the six single-asset functions in the graph's order, on an empty workspace: yes", () => {
    expect(composes(method, on(seq("write-intent", "write-product", "write-requirements", "write-design", "write-tests", "write-code")), empty())).toEqual({ result: "yes" })
  })
  it("the code alone on a built product, entering and ending at the code; one reference, not in a sequence: yes", () => {
    expect(composes(method, on('{"term": "reference", "name": "write-code"}', "code"), whole("code"))).toEqual({ result: "yes" })
  })
  it("the specification alone, ending at the requirements: yes", () => {
    expect(composes(method, on(seq("write-specification"), "intent", "requirements"), empty())).toEqual({ result: "yes" })
  })
  it("fine and coarse entries mixed: the requirements and then the build, on a built product, entering at the requirements: yes", () => {
    expect(composes(method, on(seq("write-requirements", "write-build"), "requirements"), whole("requirements"))).toEqual({ result: "yes" })
  })
  it("the build alone, from the design to the code, on a built product: yes; and the design, the tests and the code one by one: yes", () => {
    expect(composes(method, on(seq("write-build"), "design"), whole("design"))).toEqual({ result: "yes" })
    expect(composes(method, on(seq("write-design", "write-tests", "write-code"), "design"), whole("design"))).toEqual({ result: "yes" })
  })
  it("the specification and then the design, from the intent to the design: yes, each node once in the graph's order", () => {
    expect(composes(method, on(seq("write-specification", "write-design"), "intent", "design"), empty())).toEqual({ result: "yes" })
  })

  it("a term with a gap: the requirements and then the code; the intent and then the design; the requirements, the design and the code", () => {
    expect(composes(method, on(seq("write-requirements", "write-code"), "requirements"), whole("requirements"))).toEqual(no("the work runs from requirements to code, and no entry of the term produces design and tests"))
    expect(composes(method, on(seq("write-intent", "write-design"), "intent", "design"), whole("intent"))).toEqual(no("the work runs from intent to design, and no entry of the term produces product and requirements"))
    expect(composes(method, on(seq("write-requirements", "write-design", "write-code"), "requirements"), whole("requirements"))).toEqual(no("the work runs from requirements to code, and no entry of the term produces tests"))
  })
  it("a term out of the graph's order: the code before the tests, the code before the intent, the build before the specification", () => {
    expect(composes(method, on(seq("write-code", "write-tests"), "tests"), whole("tests"))).toEqual(no("the term takes write-code before write-tests, but the graph has tests before code"))
    expect(composes(method, on(seq("write-build", "write-specification")), empty())).toEqual(no("the term takes write-build before write-specification, but the graph has intent before code"))
    expect(composes(method, on(seq("write-code", "write-intent")), whole("intent")).found).toBe(
      "the work runs from intent to code, and no entry of the term produces product, requirements, design and tests; the term takes write-code before write-intent, but the graph has intent before code"
    )
  })
  it("enters and ends are held to the whole term: a work that enters after it ends, and an entry that produces past where it ends", () => {
    expect(composes(method, on(seq("write-code", "write-requirements"), "code", "requirements"), whole("code"))).toEqual(no("the work enters at code, which comes after requirements, where it ends"))
    expect(composes(method, on(seq("write-code", "write-intent"), "code", "intent"), whole("code"))).toEqual(no("the work enters at code, which comes after intent, where it ends"))
    expect(composes(method, on(seq("write-code", "write-tests"), "code", "tests"), whole("code"))).toEqual(no("the work enters at code, which comes after tests, where it ends"))
    expect(composes(method, on(seq("write-specification", "write-build"), "intent", "design"), empty())).toEqual(no("write-build produces tests and code, outside the work from intent to design"))
    expect(composes(method, on(seq("write-build"), "tests"), whole("tests", { tests: null, code: null }))).toEqual(no("write-build produces design, outside the work from tests to code"))
  })
  it("no clipping: the specification ending at the product definition, and a term that stops short of where the work ends", () => {
    expect(composes(method, on(seq("write-specification"), "intent", "product"), empty())).toEqual(no("write-specification produces requirements, outside the work from intent to product"))
    expect(composes(method, on(seq("write-specification")), empty())).toEqual(no("the work runs from intent to code, and no entry of the term produces design, tests and code"))
  })
  it("a node produced twice: no", () => {
    expect(composes(method, on(seq("write-intent", "write-intent", "write-product"), "intent", "product"), empty())).toEqual(no("intent is produced more than once, by write-intent and write-intent"))
  })
  it("a term that begins below the node the ticket enters at: no", () => {
    // The ticket enters at the requirements, so their answer stands for the ticket as well, and this ticket's is new.
    expect(composes(method, on(seq("write-code"), "requirements"), whole("requirements"))).toEqual(no(
      "the work runs from requirements to code, and no entry of the term produces requirements, design and tests; write-code needs requirements, which the user has not accepted as it now stands; enter at requirements"
    ))
  })
  it("a ticket entering at a node made of parts: no", () => {
    expect(composes(method, on(seq("write-specification", "write-build"), "specification"), empty()).found).toBe("specification is made of parts; the work enters at one of them")
  })

  it("rule (b): the design is not written before the requirements are accepted; a finding names the node to enter at", () => {
    const term = on(seq("write-design", "write-tests", "write-code"), "design")
    expect(composes(method, term, whole("design", { requirements: "requirements-2" }))).toEqual(no("write-design needs requirements, which the user has not accepted as it now stands; enter at requirements"))
    expect(composes(method, on(seq("write-build"), "design"), whole("design", { requirements: "requirements-2" }))).toEqual(no("write-build needs requirements, which the user has not accepted as it now stands; enter at requirements"))
    expect(composes(method, on(seq("write-design"), "design", "design"), empty("design"))).toEqual(no("write-design needs requirements, which is not in the workspace; enter at requirements"))
    expect(composes(method, term, whole("design"))).toEqual({ result: "yes" })
  })
  it("rule (b): presence is not enough; the code alone needs tests whose verdict stands, and the earliest need that does not stand is where to enter", () => {
    expect(composes(method, on(seq("write-code"), "code"), whole("code", { tests: "tests-2" }))).toEqual(no("write-code needs tests, for which no verdict of yes stands as it now is; enter at tests"))
    expect(composes(method, on(seq("write-code"), "code"), whole("code", { requirements: "requirements-2", tests: "tests-2" }))).toEqual(no(
      // The design's verdict was given on the requirements as they were, so it no longer stands either.
      "write-code needs requirements, which the user has not accepted as it now stands; write-code needs design, for which no verdict of yes stands as it now is; write-code needs tests, for which no verdict of yes stands as it now is; enter at requirements"
    ))
  })
  it("rule (b) holds every entry: the tests and then the code, the design changed after its acceptance; the code needs it and the term does not produce it", () => {
    const term = on(seq("write-tests", "write-code"), "tests")
    expect(composes(method, term, whole("tests", { design: "design-2" }))).toEqual(no("write-code needs design, for which no verdict of yes stands as it now is; enter at design"))
    expect(readsFor(method, term.get("term")).map((v) => v.name)).toContain("write-design")
  })
  it("rule (b) holds every entry: the same term, the design standing: yes", () => {
    expect(composes(method, on(seq("write-tests", "write-code"), "tests"), whole("tests"))).toEqual({ result: "yes" })
  })

  it("a name the registry does not list, a session of its own and a term that does not read: no", () => {
    expect(composes(method, on(seq("write-everything")), empty())).toEqual(no("write-everything is not in the registry"))
    expect(composes(method, on('{"term": "session"}'), empty())).toEqual(no("the term holds a session that no vector of the graph carries out"))
    expect(composes(method, on("write-specification, write-build"), empty()).found).toMatch(/^the ticket's term does not read: /)
    expect(composes(method, on(undefined), empty())).toEqual(no("the ticket gives no term"))
  })

  // A term with induction entries: each names its stretch, and counts for the law as producing every node of it (REQ-METHOD-006; CALCULUS.md T3, T5).
  const induct = (enters: string, ends: string) => ({ term: "reference", name: "induct-ticket", enters, ends })
  const of = (...entries: readonly (string | object)[]): string =>
    JSON.stringify({ term: "sequence", terms: entries.map((e) => (typeof e === "string" ? { term: "reference", name: e } : e)) })
  const FOUR = ["write-intent", "write-product", "write-requirements"] as const
  /** The induction confirmed on the ticket whose identity is given, its checks passing. */
  const confirmedOn = (s: Snapshot, identity: string): Snapshot => {
    const v = vectorOf(method, "induct-ticket")
    return { ...s, vectors: new Map([...s.vectors, ["induct-ticket", { checks: new Map(v.checks.map((c) => [c.name, { result: "yes" }])), answer: { says: "yes", on: new Map([[TICKET, identity]]) } }]]) }
  }
  /** Built up to the requirements, which the user accepted after the ticket was inducted; no design, tests or code. */
  const toRequirements = (identity = "t1"): Snapshot =>
    confirmedOn(acceptedOn(method, built(method, ticket("intent"), { design: null, tests: null, code: null })), identity)

  it("an induction entry counts as producing every node of its stretch: the four entries to the design and the specification then the build's stretch: yes", () => {
    expect(composes(method, on(of(...FOUR, induct("design", "code"))), empty())).toEqual({ result: "yes" })
    expect(composes(method, on(of("write-specification", induct("design", "code"))), empty())).toEqual({ result: "yes" })
    expect(composes(method, on(of(induct("intent", "product"), "write-requirements"), "intent", "requirements"), empty())).toEqual({ result: "yes" })
  })
  it("an induction entry is held to the law as any entry: a gap, a node twice, and a stretch past where the work ends", () => {
    expect(composes(method, on(of("write-intent", "write-product", induct("design", "code"))), empty())).toEqual(no("the work runs from intent to code, and no entry of the term produces requirements"))
    expect(composes(method, on(of(...FOUR, induct("requirements", "code"))), empty())).toEqual(no("requirements is produced more than once, by write-requirements and induct-ticket"))
    expect(composes(method, on(of("write-specification", induct("design", "code")), "intent", "design"), empty())).toEqual(no("induct-ticket produces tests and code, outside the work from intent to design"))
  })
  it("acceptance 13: the induction without a stretch, a stretch on another entry, a stretch over the whole work and one that is no stretch of the graph: no", () => {
    expect(composes(method, on(seq("induct-ticket", "write-specification", "write-build")), empty()).found).toMatch(
      /^the term names induct-ticket, the graph function of the first vector for a ticket, with no stretch: an induction entry names the node it enters at and the node it ends at/
    )
    expect(composes(method, on(of("write-specification", { term: "reference", name: "write-build", enters: "design", ends: "code" })), empty())).toEqual(no("write-build names a stretch, and only an induction entry names one"))
    expect(composes(method, on(of(induct("intent", "code"))), empty())).toEqual(no("the induction entry over intent to code is the whole of the work from intent to code; a term for it is chosen now"))
    expect(composes(method, on(of("write-specification", induct("code", "design"))), empty()).found).toMatch(/^the induction entry over code to design names no stretch of the graph's nodes /)
    expect(composes(method, on(of(induct("specification", "code")), "intent", "code"), empty()).found).toMatch(/^the induction entry over specification to code names no stretch of the graph's nodes /)
  })
  it("reached: the confirmation stands and every entry before the induction entry passes; the term then says no, so the induction runs again, bound to the stretch", () => {
    const term = on(of(...FOUR, induct("design", "code")))
    const reached = toRequirements()
    expect(composes(method, term, reached)).toEqual(no("the run has reached the induction entry over design to code: a term for that stretch is to take its place"))
    expect(inducting(method, term, reached)).toEqual({ enters: "design", ends: "code" })
    // Not reached: the requirements are not accepted as they now stand, or the induction is not confirmed yet.
    const short = acceptedOn(method, built(method, ticket("intent"), { requirements: "requirements-2", design: null, tests: null, code: null }))
    expect(composes(method, term, confirmedOn(short, "t1"))).toEqual({ result: "yes" })
    expect(inducting(method, term, confirmedOn(short, "t1"))).toBeUndefined()
    expect(composes(method, term, acceptedOn(method, built(method, ticket("intent"), { design: null, tests: null, code: null })))).toEqual({ result: "yes" })
  })
  it("an induction entry at the head of the term is reached once the user confirms the term, and not before", () => {
    const term = on(of(induct("intent", "product"), "write-requirements"), "intent", "requirements")
    expect(composes(method, term, empty())).toEqual({ result: "yes" })
    expect(composes(method, term, confirmedOn(empty(), "t1")).found).toBe("the run has reached the induction entry over intent to product: a term for that stretch is to take its place")
  })
  /** The ticket as the user confirmed it, with the outer term: its text without its term is the one the acceptances at the entry stand on. */
  const was = (fields: ReadonlyMap<string, string>) => ({ fields, asked: "a1" })
  it("substitution: the confirmed term with exactly the entry replaced, by a term that obeys the law on its stretch: yes; the whole term then obeys it (T5)", () => {
    const confirmed = was(on(of(...FOUR, induct("design", "code"))))
    const changed = toRequirements("t0")
    for (const inner of [["write-build"], ["write-design", "write-tests", "write-code"]]) {
      expect(composes(method, on(of(...FOUR, ...inner)), changed, confirmed), inner.join(" ")).toEqual({ result: "yes" })
      expect(composes(method, on(of(...FOUR, ...inner)), empty()), inner.join(" ")).toEqual({ result: "yes" })
    }
    expect(inducting(method, on(of(...FOUR, "write-build")), changed, confirmed)).toEqual({ enters: "design", ends: "code" })
  })
  it("substitution: a term in the entry's place that breaks the law on the stretch is a no, with its finding", () => {
    const confirmed = was(on(of(...FOUR, induct("design", "code"))))
    expect(composes(method, on(of(...FOUR, "write-design", "write-code")), toRequirements("t0"), confirmed)).toEqual(no("the work runs from design to code, and no entry of the term produces tests; write-code needs tests, which is not in the workspace; enter at tests"))
    expect(composes(method, on(of(...FOUR, "write-code", "write-design", "write-tests")), toRequirements("t0"), confirmed).found).toMatch(/^the term takes write-code before write-design/)
  })
  it("substitution: a new term that changes anything else of the confirmed term, or another field of the ticket, is refused", () => {
    const confirmed = was(on(of(...FOUR, induct("design", "code"))))
    const refused = no("the term is not the one the user confirmed with the induction entry over design to code alone replaced")
    expect(composes(method, on(of("write-specification", "write-build")), toRequirements("t0"), confirmed)).toEqual(refused)
    expect(composes(method, on(of("write-intent", "write-product", "write-build")), toRequirements("t0"), confirmed)).toEqual(refused)
    // A changed line moves the ticket's identity without its term, so the entries before are judged on the ticket as confirmed.
    const moved = toRequirements("t0")
    const now: Snapshot = moved.ticket === "simplest" ? moved : { ...moved, ticket: { ...moved.ticket, asked: "a2" } }
    expect(composes(method, new Map([...on(of(...FOUR, "write-build")), ["kind", "fault"]]), now, was(new Map([...confirmed.fields, ["kind", "feature"]])))).toEqual(
      no("the ticket's kind changed since the user confirmed its induction; at an induction entry only the term changes")
    )
  })
  it("substitution: an induction entry in the entry's place only over a stretch strictly smaller than the one it fills", () => {
    const confirmed = was(on(of(...FOUR, induct("design", "code"))))
    expect(composes(method, on(of(...FOUR, induct("design", "code"))), toRequirements("t0"), confirmed)).toEqual(no("the induction entry over design to code is the whole of the work from design to code; a term for it is chosen now"))
    expect(composes(method, on(of(...FOUR, induct("requirements", "code"))), toRequirements("t0"), confirmed).result).toBe("no")
    expect(composes(method, on(of(...FOUR, "write-design", induct("tests", "code"))), toRequirements("t0"), confirmed)).toEqual({ result: "yes" })
  })
  it("a ticket enters only by a vector that declares an evaluation or a decision (REQ-FLOW-004)", () => {
    const bare = { ...vectorOf(method, "write-code"), evaluation: undefined, decision: undefined } as unknown as Vector
    const graph = { ...method, graph: { ...method.graph, vectors: method.graph.vectors.map((v) => (v.name === "write-code" ? bare : v)) } } as unknown as WellFormed
    expect(composes(graph, on(seq("write-code"), "code"), whole("code"))).toEqual(no("write-code, by which the ticket enters, declares neither an evaluation nor a decision"))
  })
  it("the induction does not pass while its term does not compose, though every declared check and the answer do", () => {
    const v = vectorOf(method, "induct-ticket")
    const facts: VectorFacts = {
      checks: new Map(v.checks.map((c) => [c.name, { result: "yes" }])),
      composes: composes(method, on(seq("write-everything")), empty()),
      answer: { says: "yes", on: new Map([["the ticket", "t1"]]) }
    }
    const got = passes(v, { identities: new Map(), ticket: { path: "tickets/active/261121-a.md", identity: "t1", enters: "intent" }, vectors: new Map([["induct-ticket", facts]]) })
    expect(got.result).toBe("no")
    expect(got.outcomes.filter((o) => o.result !== "yes")).toEqual([{ source: "check", name: TERM, result: "no", found: "write-everything is not in the registry" }])
  })

  it("on a term of the design whose requirements changed after they were accepted, the induction is next and the design never is", () => {
    const term = ["write-design", "write-tests", "write-code"]
    expect(next(method, inducted(method, whole("design", { requirements: "requirements-2" }), term, "design", "code"))?.name).toBe("induct-ticket")
    expect(next(method, inducted(method, whole("design"), term, "design", "code"))?.name).toBe("write-design")
    // The simplest ticket on the same workspace asks for the requirements again before anything below them.
    expect(next(method, built(method, "simplest", { requirements: "requirements-2" }))?.name).toBe("write-requirements")
  })
  it("the default is the registry's data: declared as the specification and the build, the simplest ticket and a ticket with no term are built by those two", () => {
    const registry = JSON.parse(text("src", "method", "registry.json")) as Record<string, unknown>
    const coarse = { term: "sequence", terms: [{ term: "reference", name: "write-specification" }, { term: "reference", name: "write-build" }] }
    const v = well_formed(text("src", "method", "graph.json"), JSON.stringify({ ...registry, default: coarse }), NEW_PRODUCT)
    if (!("yes" in v)) throw new Error(JSON.stringify(v.no))
    const graph = v.yes
    expect(graph.byDefault).toEqual(["write-specification", "write-build"])
    for (const t of ["simplest", ticket("intent")] as const) {
      const s: Snapshot = { identities: new Map(), ticket: t, vectors: new Map() }
      expect(takesPart(graph, vectorOf(graph, "write-specification"), s)).toBe(true)
      expect(takesPart(graph, vectorOf(graph, "write-build"), s)).toBe(true)
      expect(takesPart(graph, vectorOf(graph, "write-intent"), s)).toBe(false)
    }
    expect(next(graph, { identities: new Map(), ticket: "simplest", vectors: new Map() })?.name).toBe("write-specification")
  })
  it("the simplest ticket, main and a ticket with no readable term take part by the one default term, read as an inducted ticket's is", () => {
    const noTerm = { identities: new Map(), ticket: ticket("intent"), vectors: new Map() } satisfies Snapshot
    const simplest = { identities: new Map(), ticket: "simplest", vectors: new Map() } satisfies Snapshot
    const named = { identities: new Map(), ticket: { ...ticket("intent"), term: method.byDefault }, vectors: new Map() } satisfies Snapshot
    expect(method.byDefault).toEqual(["write-intent", "write-product", "write-requirements", "write-design", "write-tests", "write-code"])
    for (const v of method.graph.vectors.filter((x) => x.first !== true)) {
      expect(takesPart(method, v, noTerm), v.name).toBe(method.byDefault.includes(v.name))
      expect(takesPart(method, v, simplest), v.name).toBe(takesPart(method, v, named))
    }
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
