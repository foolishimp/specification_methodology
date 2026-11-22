/**
 * A check is run only where its answer can change what the framework does
 * next (REQ-ALG-004 law 5, D180). The workspace holds an existing system: the
 * tests' run.sh is on main before the first run, and it adds a line to a file
 * outside the workspace each time it is run. S1 is then run by hand: the
 * ticket, the induction and its answer, the specification and its answer.
 * Until that last answer the intent is not accepted, so no node the build
 * rests on is, and the code's check "the tests pass", of the default term's
 * `write-code` before the induction and of `write-build` after it, is not run,
 * though its run.sh is in the ticket's checkout; no answer runs a check (D80).
 * The next run, with the requirements accepted, runs it before it asks the
 * user about the build, and the run after the answer runs it again before the
 * merge. Without the rule, run.sh is run four times before the build.
 *
 * @uses C14 C5 C6
 * @is REQ-ALG-004 REQ-PARAM-002
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, S1_FIXTURES, S1_TICKET, since, temporary, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

const TESTS_RUN = join("build_tenants", "main", "tests", "run.sh")
const RUN_SH = join("write-build", "work", "files", TESTS_RUN)

let ws: Workspace
let ticket = ""
let counter = ""
const count = (): number => readFileSync(counter, "utf8").split("\n").filter((l) => l === "ran").length

const said: Said[] = []
let ranBeforeBuild = -1
let inCheckout = false
let before: readonly LogEntry[] = []
let atBuild: readonly LogEntry[] = []
let built: Said
let ranAtBuild = 0
let last: Said
let ranAtMerge = 0
let log: readonly LogEntry[] = []

beforeAll(async () => {
  counter = join(temporary("stdo-builder-count-"), "ran")
  writeFileSync(counter, "")
  // The tests' run.sh of S1, with one more line: it notes each time it is run.
  const counted = readFileSync(join(S1_FIXTURES, RUN_SH), "utf8").replace("\nfailed=0\n", `\necho ran >> '${counter}'\nfailed=0\n`)
  const fixtures = fixturesLike((f) => write(join(f, RUN_SH), counted))
  ws = new Workspace(build())
  said.push(await ws.setup())
  // The existing system's tests, on main before any run.
  write(ws.path(TESTS_RUN), counted)
  said.push(await ws.ticket(S1_TICKET))
  ticket = /The ticket (\S+) is written/.exec(said[1]?.out ?? "")?.[1] ?? ""
  said.push(await ws.run(fixtures), await ws.answer("yes"), await ws.run(fixtures), await ws.answer("yes"))
  ranBeforeBuild = count()
  inCheckout = existsSync(ws.checkout(ticket, TESTS_RUN))
  const from = ws.log().length
  before = ws.log()
  built = await ws.run(fixtures)
  ranAtBuild = count()
  atBuild = since(ws.log(), from)
  await ws.answer("yes")
  last = await ws.run(fixtures)
  ranAtMerge = count()
  log = ws.log()
}, 240_000)

afterAll(clean)

describe("REQ-ALG-004 law 5: a check is run only where its answer can change what the framework does next (D180)", () => {
  it("the runs up to the user's answer on the specification ask about the induction and then the specification", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0, 0, 0, 0])
    expect(said[2]?.out).toContain("waits for your answer on induct-ticket")
    expect(said[4]?.out).toContain("waits for your answer on write-specification")
  })

  it("while the intent is not accepted, the tests' run.sh is in the ticket's checkout and is not run", () => {
    expect(inCheckout).toBe(true)
    expect(ranBeforeBuild).toBe(0)
  })

  it("no check of the build or of the code is logged before the requirements are accepted", () => {
    expect(before.filter((e) => (e.event === "check passed" || e.event === "check did not pass") && (e.vector === "write-build" || e.vector === "write-code"))).toEqual([])
  })

  it("with the requirements accepted, the run runs the tests before it asks the user about the build", () => {
    expect(built.code, built.out).toBe(0)
    expect(built.out).toContain("waits for your answer on write-build")
    expect(ranAtBuild).toBeGreaterThan(0)
    const passed = atBuild.findIndex((e) => e.event === "check passed" && e.vector === "write-build" && e.check === "the tests pass")
    const asked = atBuild.findIndex((e) => e.event === "user asked" && e.vector === "write-build")
    expect(passed).toBeGreaterThanOrEqual(0)
    expect(asked).toBeGreaterThan(passed)
  })

  it("after the answer, the run runs the tests again before the ticket is merged", () => {
    expect(last.code, last.out).toBe(0)
    expect(ranAtMerge).toBeGreaterThan(ranAtBuild)
    expect(log.filter((e) => e.event === "ticket merged").map((e) => e.ticket)).toEqual([ticket])
  })
})
