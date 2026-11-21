/**
 * Induction chooses the graph functions (REQ-METHOD-006), driven through the
 * command-line program with the stand-in agent, as scenario S1 is. A ticket
 * whose term is the specification and then the build is built in four
 * sessions: the induction, the specification, and the build with its one
 * evaluation. A term of the six single-asset functions takes them one by one.
 * A term that ends at the specification builds nothing else, and does not
 * close while one of its nodes is not there. A no from the
 * one evaluation reopens the build with the findings named. A term of the
 * build alone, entering at the design, starts no session on the
 * specification. A ticket whose term the user edits is inducted again. A term
 * whose last entry is an induction entry over the build's stretch is built to
 * the merge, its nested induction choosing the build when the run reaches it;
 * a term put in its place that breaks the law on the stretch, changes the rest
 * of the term or inducts the same or a larger stretch is refused (T5).
 * Interruption in the middle of the build is scenario S2.
 *
 * @uses C14 C5 C6
 * @is REQ-METHOD-006 REQ-METHOD-003 REQ-METHOD-004 REQ-ALG-006 REQ-ALG-007 REQ-FLOW-004 REQ-VERIFY-002
 */
import { readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, inducted, inForceAt, methodGraph, ONE_BY_ONE, onMain, placesIn, S1_FIXTURES, S1_TICKET, s1ToRequirements, s1Whole, testsPass, ticketFields, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"
import { reference, sequence, type Term } from "../src/graph/terms.js"
import { writeTerm } from "../src/graph/written.js"
import { strays } from "./event_log_terms.js"

afterAll(clean)

let cli = ""
const program = (): string => (cli === "" ? (cli = build()) : cli)

/** The sessions started, in order, as `<vector> <kind>`. */
const sessionsIn = (log: readonly LogEntry[]): readonly string[] =>
  log.filter((e) => e.event === "session started").map((e) => `${e.vector ?? ""} ${e.kind ?? ""}`)

/** Runs and answers yes until a run ends with the work done, or a run or an answer does not end with 0; at most `steps` of each. */
const runAndAnswer = async (ws: Workspace, fixtures: string, steps: number): Promise<Said[]> => {
  const said: Said[] = []
  for (let i = 0; i < steps; i++) {
    const ran = await ws.run(fixtures)
    said.push(ran)
    if (ran.code !== 0 || ran.out.includes("is done")) return said
    const answered = await ws.answer("yes")
    said.push(answered)
    if (answered.code !== 0) return said
  }
  return said
}

const lineOf = (said: readonly string[], prefix: string): string => said.find((l) => l.startsWith(prefix)) ?? ""

describe("REQ-METHOD-006 S1, inducted with the specification and then the build: four sessions", () => {
  let ws: Workspace
  let ticket = ""
  let said: Said[] = []
  let last: Said
  let log: LogEntry[] = []
  const briefOf = (name: string): readonly string[] => readFileSync(ws.checkout(ticket, ".stdo-builder", "local", "briefs", name), "utf8").split("\n")

  beforeAll(async () => {
    ws = new Workspace(program())
    const whole = await s1Whole(ws, S1_FIXTURES)
    said = whole.said
    ticket = whole.ticket
    last = await ws.run(S1_FIXTURES)
    log = ws.log()
  }, 180_000)

  it("acceptance 1: four sessions are started, the induction, the specification, the build and its evaluation", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0])
    expect(sessionsIn(log)).toEqual(["induct-ticket work", "write-specification work", "write-build work", "write-build evaluation"])
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["induct-ticket", "write-specification", "write-build"])
  })

  it("the log check reads, in git, the term each session ran under: S1's log passes, and a session planted on write-code is refused", () => {
    const text = readFileSync(ws.path(".stdo-builder", "local", "events.log"), "utf8")
    expect(strays(text, inForceAt(ws.root))).toEqual([])
    const at = new Date().toISOString()
    const planted = [
      { at, event: "session started", run: "planted", ticket, vector: "write-code", kind: "work" },
      { at, event: "commit made", run: "planted", ticket, vector: "write-code", commit: ws.git(["rev-parse", "main"]).trim() }
    ].map((e) => JSON.stringify(e)).join("\n")
    expect(strays(`${text}${planted}\n`, inForceAt(ws.root))).toHaveLength(1)
  })

  it("acceptance 1: every check of the design, the tests and the code passes, and a run started after the merge is refused, with nothing to build", () => {
    const build = methodGraph().graph.vectors.find((v) => v.name === "write-build")
    const passed = new Set(log.filter((e) => e.event === "check passed" && e.vector === "write-build").map((e) => e.check))
    for (const c of build?.checks ?? []) expect(passed.has(c.name), c.name).toBe(true)
    expect(testsPass(ws)).toBe(true)
    expect(last.code).toBe(2)
    expect(last.out).toContain("there is nothing to build")
    expect(sessionsIn(log)).toHaveLength(4)
  })

  it("the answers on the two steps are recorded at each node they write, and the one verdict at each of the design, the tests and the code, on main (D147)", () => {
    const files = onMain(ws)
    for (const node of ["intent", "product", "requirements", "design", "tests", "code"]) {
      expect(files, node).toContain(`.stdo-builder/answers/${node}.json`)
      expect(JSON.parse(ws.git(["show", `main:.stdo-builder/answers/${node}.json`])).says, node).toBe("yes")
    }
    for (const node of ["design", "tests", "code"]) {
      expect(JSON.parse(ws.git(["show", `main:.stdo-builder/given/${node}.json`])).verdict, node).toBe("build_tenants/main/evaluations/build/verdict.json")
    }
  })

  it("acceptance 10: both packets of the build name the design, the tests and the code and every check the build declares; the working one lets its session write all three", () => {
    const places = new Map([...placesIn(ws)].map(([name, paths]) => [name, paths.join(", ")]))
    const graph = methodGraph()
    const vectorOf = (name: string) => graph.graph.vectors.find((v) => v.name === name)
    const work = briefOf("write-build.work.md")
    const judge = briefOf("write-build.evaluation.md")
    for (const b of [work, judge]) {
      expect(b.length).toBeLessThanOrEqual(100)
      for (const node of ["design", "tests", "code"]) expect(b.join("\n"), node).toContain(`${node} at ${places.get(node) ?? ""}`)
      for (const c of vectorOf("write-build")?.checks ?? []) expect(lineOf(b, `- check "${c.name}": yes where `), c.name).not.toBe("")
    }
    for (const c of vectorOf("write-build")?.checks ?? []) expect(lineOf(work, `- check "${c.name}": yes where `), c.name).not.toBe("")
    expect(lineOf(work, "- frame: ")).toBe("- frame: write-build, revision 1.")
    expect(lineOf(work, "- write: ")).toBe(`- write: ${places.get("design") ?? ""}, ${places.get("tests") ?? ""}, ${places.get("code") ?? ""} and .gitignore. Work in this folder only.`)
    expect(lineOf(work, "- must not change: ")).toContain("specification/requirements")
    expect(lineOf(work, "- must not change: ")).not.toContain(places.get("code") ?? "")
    expect(lineOf(judge, "- frame: ")).toBe("- frame: judge-build, revision 1.")
    expect(lineOf(judge, "- evaluation: ")).toBe("- evaluation: judge design, tests and code against requirements.")
    expect(lineOf(judge, "- findings: ")).toBe("- findings: write why at build_tenants/main/evaluations/build/findings.md.")
  })

  it("acceptance 10: the evaluating packet names, among the results, the ground on the tests", () => {
    const ground = briefOf("write-build.evaluation.md").filter((l) => l.startsWith("- result: ") && l.includes("not bent to fit the code"))
    expect(ground).toHaveLength(1)
  })

  it("the specification's packet names the intent, the product definition and the requirements, and lets its session write the three", () => {
    const places = new Map([...placesIn(ws)].map(([name, paths]) => [name, paths.join(", ")]))
    const spec = briefOf("write-specification.work.md")
    expect(lineOf(spec, "- frame: ")).toBe("- frame: write-specification, revision 1.")
    expect(lineOf(spec, "- write: ")).toBe(`- write: ${places.get("intent") ?? ""}, ${places.get("product") ?? ""}, ${places.get("requirements") ?? ""} and .gitignore. Work in this folder only.`)
    for (const part of ["intent", "product", "requirements"]) expect(spec.join("\n"), part).toContain(`${part} at ${places.get(part) ?? ""}`)
    expect(spec.some((l) => l.startsWith("- judged: "))).toBe(false)
  })
})

describe("REQ-METHOD-006 acceptance 2: a term of the six single-asset functions takes them one by one", () => {
  let ws: Workspace
  let said: Said[] = []
  let log: LogEntry[] = []

  beforeAll(async () => {
    ws = new Workspace(program())
    const fixtures = fixturesLike((f) => write(join(f, "induct-ticket", "work", "append"), inducted({ kind: "feature", klass: "intent_reprice", enters: "intent", ends: "code", scope: "a new product", term: ONE_BY_ONE })))
    said.push(await ws.setup(), await ws.ticket(S1_TICKET))
    said.push(...(await runAndAnswer(ws, fixtures, 8)))
    said.push(await ws.run(fixtures))
    log = ws.log()
  }, 180_000)

  it("no session is started on the specification or the build, and one on each of the six", () => {
    const started = sessionsIn(log)
    expect(started.some((s) => s.startsWith("write-specification ") || s.startsWith("write-build "))).toBe(false)
    expect(started).toEqual([
      "induct-ticket work", "write-intent work", "write-product work", "write-requirements work",
      "write-design work", "write-design evaluation", "write-tests work", "write-tests evaluation", "write-code work", "write-code evaluation"
    ])
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["induct-ticket", "write-intent", "write-product", "write-requirements", "write-code"])
    expect(said.at(-2)?.out).toContain("is done")
    expect(said.at(-1)?.out).toContain("there is nothing to build")
  })
})

describe("REQ-METHOD-006 acceptance 3: a term that ends at the specification starts no session after it, and the next run builds what is missing", () => {
  let ws: Workspace
  let said: Said[] = []
  let log: LogEntry[] = []
  let done = 0
  let specification = ""

  beforeAll(async () => {
    ws = new Workspace(program())
    const fixtures = fixturesLike((f) => write(join(f, "induct-ticket", "work", "append"), inducted({ kind: "feature", klass: "intent_reprice", enters: "intent", ends: "requirements", scope: "what a new product is to do", term: ["write-specification"] })))
    said.push(await ws.setup(), await ws.ticket("Write what Hello is to do, and build nothing yet."))
    said.push(...(await runAndAnswer(ws, fixtures, 3)))
    done = ws.log().length
    specification = ws.git(["rev-parse", "main:specification"])
    said.push(await ws.run(fixtures))
    log = ws.log()
  }, 180_000)

  it("the induction and the specification are the only sessions on the ticket, and the user is asked on each", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0, 0, 0, 0, 0, 0])
    expect(sessionsIn(log.slice(0, done))).toEqual(["induct-ticket work", "write-specification work"])
    expect(log.slice(0, done).filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["induct-ticket", "write-specification"])
    expect(said.at(-2)?.out).toContain("is done")
  })

  it("the ticket lies in the done lane, and main then held the specification and no build", () => {
    expect(ws.board().done).toHaveLength(1)
    expect(specification).not.toBe("")
    expect(log.slice(0, done).some((e) => e.event === "session started" && ["write-design", "write-tests", "write-code", "write-build"].includes(e.vector ?? ""))).toBe(false)
  })

  it("the next run takes up the simplest ticket and builds the design, the tests and the code, one by one, on the specification as it is", () => {
    expect(sessionsIn(log.slice(done))).toEqual(["write-design work", "write-design evaluation", "write-tests work", "write-tests evaluation", "write-code work", "write-code evaluation"])
    expect(said.at(-1)?.out).toContain("waits for your answer on write-code")
    expect(ws.git(["rev-parse", "main:specification"])).toBe(specification)
  })
})

describe("REQ-METHOD-006: a term of the specification alone does not close, nor merge, while one of the nodes it writes is not there", () => {
  let ws: Workspace
  let said: Said[] = []
  let log: LogEntry[] = []

  beforeAll(async () => {
    ws = new Workspace(program())
    const fixtures = fixturesLike((f) => {
      write(join(f, "induct-ticket", "work", "append"), inducted({ kind: "feature", klass: "intent_reprice", enters: "intent", ends: "requirements", scope: "what a new product is to do", term: ["write-specification"] }))
      // The session writes the intent and the product definition, and no requirements.
      rmSync(join(f, "write-specification", "work", "files", "specification", "requirements"), { recursive: true, force: true })
    })
    said.push(await ws.setup(), await ws.ticket("Write what Hello is to do, and build nothing yet."))
    said.push(...(await runAndAnswer(ws, fixtures, 3)))
    log = ws.log()
  }, 180_000)

  it("the specification's check that the three are there says no, naming the node that is missing, and the run stops on it", () => {
    const missed = log.filter((e) => e.event === "check did not pass" && e.vector === "write-specification" && e.check === "the intent, the product definition and the requirements are there")
    expect(missed.length).toBeGreaterThan(0)
    expect(said.at(-1)?.code, said.at(-1)?.out).toBe(1)
    expect(said.at(-1)?.out).toContain("write-specification could not close")
  })

  it("the user is not asked to accept it, and the ticket is not merged", () => {
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["induct-ticket"])
    expect(log.some((e) => e.event === "ticket merged")).toBe(false)
    expect(ws.board().done).toHaveLength(0)
  })
})

describe("REQ-METHOD-006 acceptance 4: a no from the one evaluation reopens the build with the findings named", () => {
  let ws: Workspace
  let ticket = ""
  let ran: Said
  let log: LogEntry[] = []

  beforeAll(async () => {
    ws = new Workspace(program())
    const fixtures = fixturesLike((f) => {
      const at = join(f, "write-build", "evaluation", "files", "build_tenants", "main", "evaluations", "build")
      write(join(at, "verdict.json"), '{"verdict": "no"}\n')
      write(join(at, "findings.md"), "# Findings on the build\n\nThe tests read the code's own text instead of running it as a user would: they were bent to fit the code.\n")
    })
    ticket = (await s1ToRequirements(ws, fixtures)).ticket
    const from = ws.log().length
    ran = await ws.run(fixtures)
    log = ws.log().slice(from)
  }, 180_000)

  it("the build is written again after the no, and its working packet names where the findings are", () => {
    expect(sessionsIn(log)).toEqual(["write-build work", "write-build evaluation", "write-build work", "write-build evaluation"])
    const brief = readFileSync(ws.checkout(ticket, ".stdo-builder", "local", "briefs", "write-build.work.md"), "utf8").split("\n")
    expect(brief).toContain("- findings of the verdict of no: build_tenants/main/evaluations/build/findings.md")
  })

  it("the same no twice ends the attempts, and the run stops on the build", () => {
    expect(ran.code, ran.out).toBe(1)
    expect(ran.out).toContain("write-build could not close after 2 attempts")
    expect(log.some((e) => e.event === "user asked")).toBe(false)
  })
})

describe("REQ-METHOD-006 acceptance 5: a term of the build alone, entering at the design, starts no session on the specification", () => {
  let ws: Workspace
  let second = ""
  let log: LogEntry[] = []
  let said: Said[] = []
  let specBefore = ""

  beforeAll(async () => {
    ws = new Workspace(program())
    await s1Whole(ws, S1_FIXTURES)
    specBefore = ws.git(["rev-parse", "main:specification"])
    const fixtures = fixturesLike((f) => {
      write(join(f, "induct-ticket", "work", "append"), inducted({ kind: "change", klass: "design_reframe", enters: "design", ends: "code", scope: "the design's one sentence", term: ["write-build"] }))
      write(join(f, "write-build", "work", "files", "build_tenants", "main", "design", "DESIGN.md"), "# Design\n\nREQ-HELLO-001 is met by one POSIX shell script, `code/hello.sh`, which prints\nthe line with `printf` and ends, so the shell exits with code 0. It reads no\nfile and no setting.\n")
    })
    const written = await ws.ticket("The design is to say that Hello reads no file and no setting.")
    second = /The ticket (\S+) is written/.exec(written.out)?.[1] ?? ""
    const from = ws.log().length
    said = await runAndAnswer(ws, fixtures, 4)
    said.push(await ws.run(fixtures))
    log = ws.log().slice(from)
  }, 180_000)

  it("the ticket is built by the induction and the build, and the user is asked twice", () => {
    expect(said.at(-2)?.out).toContain(`The work on the ticket ${second} is done`)
    expect(sessionsIn(log)).toEqual(["induct-ticket work", "write-build work", "write-build evaluation"])
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["induct-ticket", "write-build"])
    expect(said.at(-1)?.out).toContain("there is nothing to build")
  })

  it("the specification is as it was", () => {
    expect(ws.git(["rev-parse", "main:specification"])).toBe(specBefore)
    expect(ws.git(["show", "main:build_tenants/main/design/DESIGN.md"])).toContain("It reads no")
  })
})

describe("REQ-METHOD-006 acceptance 6: a ticket whose term the user edits is inducted again", () => {
  let ws: Workspace
  let said: Said[] = []
  let log: LogEntry[] = []
  let edited = 0

  beforeAll(async () => {
    ws = new Workspace(program())
    const { ticket } = await s1ToRequirements(ws, S1_FIXTURES)
    edited = ws.log().length
    const path = ws.checkout(ticket, ".ai-workspace", "tickets", "active", `${ticket}.md`)
    write(path, `${readFileSync(path, "utf8")}- term: ${writeTerm(sequence(ONE_BY_ONE.map((n) => reference(n))))}\n`)
    said = [await ws.run(S1_FIXTURES), await ws.answer("yes"), await ws.run(S1_FIXTURES)]
    log = ws.log().slice(edited)
  }, 180_000)

  it("the next run asks to confirm the induction again, with no session, and the run after it works by the new term, on the design: the specification accepted on the ticket without its term still stands", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0])
    expect(said[0]?.out).toContain("waits for your answer on induct-ticket")
    expect(sessionsIn(log)).toEqual(["write-design work", "write-design evaluation", "write-tests work", "write-tests evaluation", "write-code work", "write-code evaluation"])
    expect(said[2]?.out).toContain("waits for your answer on write-code")
  })
})

/** The term of the four entries to the requirements, and then an induction entry over the build's stretch. */
const TO_REQUIREMENTS = ["write-intent", "write-product", "write-requirements"].map((n) => reference(n))
const OUTER = sequence([...TO_REQUIREMENTS, reference("induct-ticket", { enters: "design", ends: "code" })])
/** The first induction's triage, its term the outer one. */
const OUTER_FIXTURES = (): string =>
  fixturesLike((f) => write(join(f, "induct-ticket", "work", "append"), `\n- kind: feature\n- class: intent_reprice\n- enters: intent\n- ends: code\n- scope: a new product, whose build is judged once its requirements are accepted\n- term: ${writeTerm(OUTER)}\n`))
/** The nested induction writes one line, the term it chooses, which the last line of the field makes the ticket's (H5). */
const NESTED_FIXTURES = (term: Term, also = ""): string => fixturesLike((f) => write(join(f, "induct-ticket", "work", "append"), `${also}- term: ${writeTerm(term)}\n`))

/** Inducted by the outer term and built to the requirements, each accepted: the next run reaches the induction entry. */
async function toInductionEntry(ws: Workspace): Promise<{ readonly said: Said[]; readonly ticket: string }> {
  const said: Said[] = [await ws.setup(), await ws.ticket(S1_TICKET)]
  const ticket = /The ticket (\S+) is written/.exec(said[1]?.out ?? "")?.[1] ?? ""
  said.push(...(await runAndAnswer(ws, OUTER_FIXTURES(), 4)))
  return { said, ticket }
}

describe("REQ-METHOD-006 acceptance 11: a nested induction chooses the build when the run reaches it, and the ticket is built to the merge", () => {
  let ws: Workspace
  let ticket = ""
  let said: Said[] = []
  let reached: Said | undefined
  let log: LogEntry[] = []
  let triage: readonly string[] = []

  beforeAll(async () => {
    ws = new Workspace(program())
    const to = await toInductionEntry(ws)
    ticket = to.ticket
    const path = ws.checkout(ticket, ".ai-workspace", "tickets", "active", `${ticket}.md`)
    triage = readFileSync(path, "utf8").split("\n").filter((l) => !l.startsWith("- term: "))
    const nested = await runAndAnswer(ws, NESTED_FIXTURES(sequence([...TO_REQUIREMENTS, reference("write-build")])), 4)
    reached = nested[0]
    said = [...to.said, ...nested, await ws.run(S1_FIXTURES)]
    log = ws.log()
  }, 240_000)

  it("seven sessions: the induction, the four entries to the requirements, the nested induction, and the build with its evaluation", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual(said.map(() => 0).slice(0, -1).concat([2]))
    expect(sessionsIn(log)).toEqual(["induct-ticket work", "write-intent work", "write-product work", "write-requirements work", "induct-ticket work", "write-build work", "write-build evaluation"])
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["induct-ticket", "write-intent", "write-product", "write-requirements", "induct-ticket", "write-build"])
    expect(ws.board().done).toHaveLength(1)
    expect(testsPass(ws)).toBe(true)
    expect(said.at(-1)?.out).toContain("there is nothing to build")
  })

  it("the nested induction's packet is bound to the stretch, and the user is asked on the term with that entry replaced", () => {
    const brief = readFileSync(ws.checkout(ticket, ".stdo-builder", "local", "briefs", "induct-ticket.work.md"), "utf8").split("\n")
    expect(lineOf(brief, "- stretch: ")).toContain("the run has reached the induction entry over design to code in the term the user confirmed")
    expect(reached?.out).toContain("In the place of the induction entry over design to code, which you confirmed before, it names the work from design to code.")
  })

  it("on main the ticket's term is the outer one with the entry replaced by the build, and every other line is as the first induction left it", () => {
    const text = ws.git(["show", `main:.ai-workspace/tickets/completed/${ticket}.md`])
    expect(ticketFields(text).get("term")).toBe(writeTerm(sequence([...TO_REQUIREMENTS, reference("write-build")])))
    expect(text.split("\n").filter((l) => !l.startsWith("- term: "))).toEqual(triage)
  })

  it("the log check holds each session to the term in force when it ran: the log passes, and a session on the build planted under the outer term is refused", () => {
    const text = readFileSync(ws.path(".stdo-builder", "local", "events.log"), "utf8")
    expect(strays(text, inForceAt(ws.root))).toEqual([])
    const under = log.find((e) => e.event === "commit made" && e.vector === "write-requirements")?.commit ?? ""
    const at = new Date().toISOString()
    const planted = [
      { at, event: "session started", run: "planted", ticket, vector: "write-build", kind: "work" },
      { at, event: "commit made", run: "planted", ticket, vector: "write-build", commit: under }
    ].map((e) => JSON.stringify(e)).join("\n")
    expect(under).not.toBe("")
    expect(strays(`${text}${planted}\n`, inForceAt(ws.root))).toHaveLength(1)
  })
})

describe("REQ-METHOD-006 acceptance 12: a term in the induction entry's place is refused where it does not compose on the stretch, changes the rest of the term, or inducts the same or a larger stretch", () => {
  const cases: readonly (readonly [string, Term, string, string?])[] = [
    ["does not compose on the stretch", sequence([...TO_REQUIREMENTS, reference("write-design"), reference("write-code")]), "write-design ends at design, and write-code starts from tests"],
    ["changes the rest of the term", sequence([reference("write-specification"), reference("write-build")]), "the term is not the one the user confirmed with the induction entry over design to code alone replaced"],
    ["inducts the same stretch", OUTER, "the induction entry over design to code is the whole of the work from design to code; a term for it is chosen now"],
    ["inducts a larger stretch", sequence([...TO_REQUIREMENTS, reference("induct-ticket", { enters: "requirements", ends: "code" })]), "the work enters at design, so it starts from requirements, and induct-ticket starts from product"]
  ]
  const ran = new Map<string, { readonly said: Said; readonly log: readonly LogEntry[]; readonly found: string }>()

  beforeAll(async () => {
    for (const [name, term, , also] of cases) {
      const ws = new Workspace(program())
      const { ticket } = await toInductionEntry(ws)
      const from = ws.log().length
      const said = await ws.run(NESTED_FIXTURES(term, also))
      const found = readFileSync(ws.checkout(ticket, ".stdo-builder", "local", "found", "induct-ticket.md"), "utf8")
      ran.set(name, { said, log: ws.log().slice(from), found })
    }
  }, 600_000)

  for (const [name, , found] of cases) {
    it(`a term that ${name}: the term's check says no, with its finding, the user is not asked, and the run stops on the induction`, () => {
      const got = ran.get(name)
      const missed = (got?.log ?? []).filter((e) => e.event === "check did not pass" && e.vector === "induct-ticket" && e.check === "the ticket's term composes")
      expect(missed.length, got?.said.out).toBeGreaterThan(0)
      expect(got?.found).toContain(`## the ticket's term composes: no\n\n${found}`)
      expect(got?.said.code, got?.said.out).toBe(1)
      expect(got?.said.out).toContain("induct-ticket could not close")
      expect((got?.log ?? []).some((e) => e.event === "user asked")).toBe(false)
      expect(sessionsIn(got?.log ?? []).every((s) => s === "induct-ticket work")).toBe(true)
    })
  }
})

describe("REQ-METHOD-006 acceptance 14, D148: while the run waits at an induction entry, the user edits a line of the ticket other than its term: the change is the user's, and the whole ticket is inducted again", () => {
  let atEntry: Said | undefined
  let said: Said | undefined
  let log: readonly LogEntry[] = []

  beforeAll(async () => {
    const ws = new Workspace(program())
    const { ticket } = await toInductionEntry(ws)
    const fixtures = NESTED_FIXTURES(sequence([...TO_REQUIREMENTS, reference("write-build")]))
    atEntry = await ws.run(fixtures)
    // The user edits the ticket's kind by hand while the run waits for the answer on the term written in the entry's place.
    const path = ws.checkout(ticket, ".ai-workspace", "tickets", "active", `${ticket}.md`)
    write(path, readFileSync(path, "utf8").replace("- kind: feature\n", "- kind: fault\n"))
    const from = ws.log().length
    said = await ws.run(fixtures)
    log = ws.log().slice(from)
  }, 180_000)

  it("the run waits at the entry for the answer on the term written in its place", () => {
    expect(atEntry?.code, atEntry?.out).toBe(0)
    expect(atEntry?.out).toContain("waits for your answer on induct-ticket")
    expect(atEntry?.out).toContain("In the place of the induction entry")
  })

  it("the next run starts no session, holds the term to the whole ticket, which passes, and asks the user to confirm the induction of the ticket as it now is, with no stretch named", () => {
    expect(said?.code, said?.out).toBe(0)
    expect(said?.out).toContain("waits for your answer on induct-ticket")
    expect(said?.out).toContain("It says it is of kind fault")
    expect(said?.out).not.toContain("In the place of the induction entry")
    expect(sessionsIn(log)).toEqual([])
    expect(log.some((e) => e.event === "check did not pass" && e.vector === "induct-ticket")).toBe(false)
  })
})
