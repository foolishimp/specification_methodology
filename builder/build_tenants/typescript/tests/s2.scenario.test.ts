/**
 * Scenario S2, interrupt and resume: S1 under way with the code step running;
 * the driver places a marker beside the files the session has written, kills
 * the framework and the session, and the user starts a run.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-FLOW-003 REQ-FLOW-005
 */
import { rmSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, methodGraph, onMain, S1_ASKED, S1_ASSETS, s1ToRequirements, testsPass, until, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

const MARKER = "build_tenants/main/code/MARKER"
let ws: Workspace
let ticket = ""
let killedAt = 0
const said: Said[] = []
let last: Said
let log: LogEntry[] = []

beforeAll(async () => {
  ws = new Workspace(build())
  // The code's working session takes long enough to be killed while it is at work.
  const fixtures = fixturesLike((f) => write(join(f, "write-code", "work", "seconds"), "60\n"))
  const before = await s1ToRequirements(ws, fixtures)
  ticket = before.ticket
  const running = ws.start(["run", ws.root, "--stand-in", fixtures])
  await until(() => ws.read(".stdo-builder", "local", "checkouts", ticket, "build_tenants", "main", "code", "hello.sh") !== undefined, 60)
  write(ws.checkout(ticket, MARKER), "placed by the driver\n")
  running.kill()
  await running.ended
  killedAt = ws.log().length
  rmSync(join(fixtures, "write-code", "work", "seconds"))
  said.push(await ws.run(fixtures), await ws.answer("yes"), await ws.run(fixtures))
  last = await ws.run(fixtures)
  log = ws.log()
}, 180_000)

afterAll(clean)

describe("S2 Interrupt and resume", () => {
  it("the run after the kill goes on from the interrupted step, starting no working session on it", () => {
    expect(said.map((s) => s.code), said.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0])
    expect(said[0]?.out).toContain("waits for your answer on write-code")
    const after = log.slice(killedAt)
    expect(after.some((e) => e.event === "session started" && e.kind === "work")).toBe(false)
    expect(after.some((e) => e.event === "session started" && e.vector === "write-code" && e.kind === "evaluation")).toBe(true)
  })

  it("as S1: every question asked is one the graph declares", () => {
    expect(log.filter((e) => e.event === "user asked").map((e) => e.vector)).toEqual(S1_ASKED)
  })

  it("as S1: every vector that applies is closed, and nothing is left to build", () => {
    const closed = new Set(log.filter((e) => e.event === "vector closed" && e.ticket === ticket).map((e) => e.vector))
    for (const v of methodGraph().graph.vectors) expect(closed.has(v.name), v.name).toBe(true)
    expect(last.out).toContain("there is nothing to build")
  })

  it("as S1: the workspace holds every asset, tests and code that passes them, and the answers", () => {
    const files = onMain(ws)
    for (const path of S1_ASSETS) expect(files, path).toContain(path)
    for (const vector of S1_ASKED) expect(files).toContain(`.stdo-builder/answers/${vector}.json`)
    expect(testsPass(ws)).toBe(true)
  })

  it("as S1: the ticket lies in the done lane on main and its branch is merged", async () => {
    expect(ws.board()).toEqual({ backlog: [], active: [], done: [ticket] })
    expect(await ws.gitSays(["merge-base", "--is-ancestor", `stdo/${ticket}`, "main"])).toBe(0)
  })

  it("as S1, apart from the one interrupted step: the event log names every step", () => {
    const named = new Set(log.flatMap((e) => (e.commit === undefined ? [] : [e.commit])))
    for (const c of ws.git(["rev-list", "main"]).trim().split("\n")) expect(named.has(c), c).toBe(true)
    const started = log.filter((e) => e.event === "session started").length
    const ended = log.filter((e) => e.event === "session returned" || e.event === "session failed").length
    expect(ended).toBe(started - 1)
    expect(log.filter((e) => e.event === "run ended")).toHaveLength(log.filter((e) => e.event === "run started").length - 1)
  })

  it("the marker is still there", () => {
    expect(ws.git(["show", `main:${MARKER}`])).toBe("placed by the driver\n")
    expect(ws.read(MARKER)).toBe("placed by the driver\n")
  })
})
