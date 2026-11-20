/**
 * Small work takes four sessions (REQ-METHOD-006), driven through the
 * command-line program with the stand-in agent, as scenario S1 is. A small
 * ticket entering at the intent is built by the placing, one session for the
 * specification, and one for the build with its one evaluation. A ticket not
 * confirmed as small takes the six vectors one by one. A no from the one
 * evaluation reopens the build with the findings named. A small ticket that
 * enters at the design starts no session on the specification. A small
 * ticket the user edits to say it is not small goes back to the placing.
 * Interruption in the middle of the build is scenario S2.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-METHOD-006 REQ-METHOD-003 REQ-METHOD-004 REQ-ALG-006 REQ-ALG-007 REQ-FLOW-004 REQ-VERIFY-002
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, methodGraph, onMain, placesIn, S1_FIXTURES, s1ToRequirements, s1Whole, testsPass, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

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

describe("REQ-METHOD-006 S1 as small work: four sessions", () => {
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

  it("acceptance 1: four sessions are started, the placing, the specification, the build and its evaluation", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0])
    expect(sessionsIn(log)).toEqual(["place-ticket work", "write-specification work", "write-build work", "write-build evaluation"])
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["place-ticket", "write-specification", "write-build"])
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

  it("the answers on the two steps are given also on the six vectors of their parts, and lie on main", () => {
    const files = onMain(ws)
    for (const vector of ["write-specification", "write-build", "write-intent", "write-product", "write-requirements", "write-code"]) {
      expect(files, vector).toContain(`.stdo-builder/answers/${vector}.json`)
      expect(JSON.parse(ws.git(["show", `main:.stdo-builder/answers/${vector}.json`])).says, vector).toBe("yes")
    }
    // The one verdict stands for the design, the tests and the code: the framework names it for each.
    for (const vector of ["write-build", "write-design", "write-tests", "write-code"]) {
      expect(JSON.parse(ws.git(["show", `main:.stdo-builder/given/${vector}.json`])).verdict, vector).toBe("build_tenants/main/evaluations/build/verdict.json")
    }
  })

  it("acceptance 5: both packets of the build name the design, the tests and the code and every check of each; the working one lets its session write all three", () => {
    const places = new Map([...placesIn(ws)].map(([name, paths]) => [name, paths.join(", ")]))
    const graph = methodGraph()
    const vectorOf = (name: string) => graph.graph.vectors.find((v) => v.name === name)
    const work = briefOf("write-build.work.md")
    const judge = briefOf("write-build.evaluation.md")
    for (const b of [work, judge]) {
      expect(b.length).toBeLessThanOrEqual(100)
      for (const part of ["design", "tests", "code"]) expect(b.join("\n"), part).toContain(`${part} at ${places.get(part) ?? ""}`)
      // Every check of each part, in its form: the build's own, or one of the vector of that part, each named once.
      const text = b.join("\n")
      for (const name of ["write-design", "write-tests", "write-code"]) {
        for (const c of vectorOf(name)?.checks ?? []) {
          const named = [`- check "${c.name}": yes where `, `check "${c.name}" of ${name}: yes where `].filter((form) => text.includes(form))
          expect(named, `${name}: ${c.name}`).toHaveLength(1)
        }
      }
    }
    for (const c of vectorOf("write-build")?.checks ?? []) expect(lineOf(work, `- check "${c.name}": yes where `), c.name).not.toBe("")
    expect(lineOf(work, "- frame: ")).toBe("- frame: write-build, revision 1.")
    expect(lineOf(work, "- write: ")).toBe(`- write: ${places.get("design") ?? ""}, ${places.get("tests") ?? ""}, ${places.get("code") ?? ""} and .gitignore. Work in this folder only.`)
    expect(lineOf(work, "- must not change: ")).toContain("specification/requirements")
    expect(lineOf(work, "- must not change: ")).not.toContain(places.get("code") ?? "")
    expect(lineOf(judge, "- frame: ")).toBe("- frame: judge-build, revision 1.")
    expect(lineOf(judge, "- evaluation: ")).toBe("- evaluation: judge build against requirements.")
    expect(lineOf(judge, "- findings: ")).toBe("- findings: write why at build_tenants/main/evaluations/build/findings.md.")
  })

  it("acceptance 5: the evaluating packet names, among the results, the ground on the tests", () => {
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

describe("REQ-METHOD-006 acceptance 2: a ticket not confirmed as small takes the six vectors one by one", () => {
  let ws: Workspace
  let said: Said[] = []
  let log: LogEntry[] = []

  beforeAll(async () => {
    ws = new Workspace(program())
    const fixtures = fixturesLike((f) => write(join(f, "place-ticket", "work", "append"), "\n- kind: feature\n- class: intent_reprice\n- enters: intent\n- small: no\n"))
    said.push(await ws.setup(), await ws.ticket("Hello is a command-line program. Run with no arguments, it prints the line hello, world and exits with code 0."))
    said.push(...(await runAndAnswer(ws, fixtures, 8)))
    said.push(await ws.run(fixtures))
    log = ws.log()
  }, 180_000)

  it("no session is started on either step of small work, and one on each of the six", () => {
    const started = sessionsIn(log)
    expect(started.some((s) => s.startsWith("write-specification ") || s.startsWith("write-build "))).toBe(false)
    expect(started).toEqual([
      "place-ticket work", "write-intent work", "write-product work", "write-requirements work",
      "write-design work", "write-design evaluation", "write-tests work", "write-tests evaluation", "write-code work", "write-code evaluation"
    ])
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["place-ticket", "write-intent", "write-product", "write-requirements", "write-code"])
    expect(said.at(-2)?.out).toContain("is done")
    expect(said.at(-1)?.out).toContain("there is nothing to build")
  })
})

describe("REQ-METHOD-006 acceptance 3: a no from the one evaluation reopens the build with the findings named", () => {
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

describe("REQ-METHOD-006 acceptance 4: small work that enters at the design starts no session on the specification", () => {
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
      write(join(f, "place-ticket", "work", "append"), "\n- kind: change\n- class: design_reframe\n- enters: design\n- small: yes\n")
      write(join(f, "write-build", "work", "files", "build_tenants", "main", "design", "DESIGN.md"), "# Design\n\nREQ-HELLO-001 is met by one POSIX shell script, `code/hello.sh`, which prints\nthe line with `printf` and ends, so the shell exits with code 0. It reads no\nfile and no setting.\n")
    })
    const written = await ws.ticket("The design is to say that Hello reads no file and no setting.")
    second = /The ticket (\S+) is written/.exec(written.out)?.[1] ?? ""
    const from = ws.log().length
    said = await runAndAnswer(ws, fixtures, 4)
    said.push(await ws.run(fixtures))
    log = ws.log().slice(from)
  }, 180_000)

  it("the ticket is built by the placing and the build, and the user is asked twice", () => {
    expect(said.at(-2)?.out).toContain(`The work on the ticket ${second} is done`)
    expect(sessionsIn(log)).toEqual(["place-ticket work", "write-build work", "write-build evaluation"])
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["place-ticket", "write-build"])
    expect(said.at(-1)?.out).toContain("there is nothing to build")
  })

  it("the specification is as it was", () => {
    expect(ws.git(["rev-parse", "main:specification"])).toBe(specBefore)
    expect(ws.git(["show", "main:build_tenants/main/design/DESIGN.md"])).toContain("It reads no")
  })
})

describe("REQ-METHOD-006 acceptance 6: a small ticket edited to say it is not small goes back to the placing", () => {
  let ws: Workspace
  let said: Said[] = []
  let log: LogEntry[] = []
  let edited = 0

  beforeAll(async () => {
    ws = new Workspace(program())
    const { ticket } = await s1ToRequirements(ws, S1_FIXTURES)
    edited = ws.log().length
    const path = ws.checkout(ticket, ".ai-workspace", "tickets", "active", `${ticket}.md`)
    write(path, readFileSync(path, "utf8").replace("\n- small: yes\n", "\n- small: no\n"))
    said = [await ws.run(S1_FIXTURES), await ws.answer("yes"), await ws.run(S1_FIXTURES)]
    log = ws.log().slice(edited)
  }, 180_000)

  it("the next run asks to confirm the placing again, with no session, and the run after it works on the intent", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0])
    expect(said[0]?.out).toContain("waits for your answer on place-ticket")
    expect(sessionsIn(log)).toEqual(["write-intent work"])
    expect(said[2]?.out).toContain("waits for your answer on write-intent")
  })
})
