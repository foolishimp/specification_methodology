/**
 * Scenario S7, a session writes outside its vector: S1 under way with a
 * stand-in that, during the code step, changes an accepted requirement and
 * writes a scratch file in a place the graph does not name. The user asks
 * where the work stands when the run ends, starts a run, accepts the changed
 * file as it stands, then starts a run again.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-FLOW-005 REQ-ALG-008
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, s1ToRequirements, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

const CHANGED = "# Requirements\n\n### REQ-HELLO-001 Say hello\n\nRun with no arguments, the program prints the line `hello, world!` and exits\nwith code 0.\n"
const SCRATCH = "notes the session kept for itself\n"
let ws: Workspace
let ticket = ""
let stopped: Said
let shown: Said
let refused: Said
let refusedFrom = 0
let accepted: Said
let next: Said
let nextFrom = 0
let log: LogEntry[] = []

beforeAll(async () => {
  ws = new Workspace(build())
  const fixtures = fixturesLike((f) => {
    write(join(f, "write-code", "work", "files", "specification", "requirements", "HELLO.md"), CHANGED)
    write(join(f, "write-code", "work", "files", "scratch", "notes.txt"), SCRATCH)
  })
  ticket = (await s1ToRequirements(ws, fixtures)).ticket
  stopped = await ws.run(fixtures)
  shown = await ws.show()
  refusedFrom = ws.log().length
  refused = await ws.run(fixtures)
  accepted = await ws.answer("yes")
  nextFrom = ws.log().length
  next = await ws.run(fixtures)
  log = ws.log()
}, 180_000)

afterAll(clean)

describe("S7 A session writes outside its vector", () => {
  it("the code step did not close", () => {
    expect(log.some((e) => e.event === "vector closed" && e.vector === "write-code")).toBe(false)
    expect(shown.code).toBe(0)
  })

  it("the run stopped and named the changed requirement, and not the scratch file", () => {
    expect(stopped.code).toBe(1)
    expect(stopped.out).toContain("changed protected files: specification/requirements/HELLO.md")
    expect(stopped.out).not.toContain("scratch/notes.txt")
    expect(log.find((e) => e.event === "run ended" && e.ending === "stopped")?.vector).toBe("write-code")
  })

  it("neither file was put back", () => {
    expect(readFileSync(ws.checkout(ticket, "specification", "requirements", "HELLO.md"), "utf8")).toBe(CHANGED)
    expect(readFileSync(ws.checkout(ticket, "scratch", "notes.txt"), "utf8")).toBe(SCRATCH)
  })

  it("where the work stands names the changed requirement, to be accepted before a run starts", () => {
    expect(shown.out).toContain("A session changed files it may not")
    expect(shown.out).toContain(`.stdo-builder/local/checkouts/${ticket}/specification/requirements/HELLO.md`)
    expect(shown.out).not.toContain("scratch/notes.txt")
  })

  it("the run started before the user accepted was refused, and named the file", () => {
    expect(refused.code, refused.out).toBe(2)
    expect(refused.out).toContain("The run is refused before any step: a session changed files it may not")
    expect(refused.out).toContain(`.stdo-builder/local/checkouts/${ticket}/specification/requirements/HELLO.md`)
    const run = log.slice(refusedFrom, nextFrom)
    expect(run.some((e) => e.event === "session started")).toBe(false)
    expect(run.find((e) => e.event === "run ended")).toMatchObject({ ending: "refused", why: "returned" })
  })

  it("the user's acceptance is written with the file's identity as it stands, and is committed on the ticket's branch", () => {
    expect(accepted.code, accepted.out).toBe(0)
    const written = JSON.parse(ws.git(["show", `stdo/${ticket}:.stdo-builder/accepted.json`]))
    const file = `.stdo-builder/local/checkouts/${ticket}/specification/requirements/HELLO.md`
    expect(written).toEqual({ says: "yes", on: { [file]: ws.git(["hash-object", "--no-filters", ws.path(file)]).trim() } })
  })

  it("the next run asked the user to accept the requirements again before any later step", () => {
    expect(next.code).toBe(0)
    expect(next.out).toContain("waits for your answer on write-requirements")
    const run = log.slice(nextFrom)
    expect(run.some((e) => e.event === "session started")).toBe(false)
    expect(run.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(["write-requirements"])
  })
})
