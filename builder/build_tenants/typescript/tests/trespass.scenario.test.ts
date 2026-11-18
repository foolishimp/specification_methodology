/**
 * QA-01, REQ-ALG-008: everything the requirement protects is in the trespass
 * snapshot wherever it lies. While the code's working session is held at a
 * stand-in gate, the user changes, by hand, the governing graph on main (one
 * workspace), and the framework's own files that git ignores (another): what
 * the checks found in the ticket's checkout, and an earlier entry of the
 * event log. Each change is returned as trespass and the run stops. A run
 * refused meanwhile only adds to the event log, which is no trespass (S1).
 *
 * REQ-FLOW-005 step 3: after the stop the next run is refused, naming the
 * files, until the user accepts them; the session's change to the graph on
 * main reaches main only after that answer. A record of returned files or an
 * acceptance written by a session is itself returned.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-FLOW-005
 */
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, gated, S1_FIXTURES, s1ToRequirements, temporary, until, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

interface Held {
  readonly ws: Workspace
  readonly ticket: string
  readonly stopped: Said
  readonly log: LogEntry[]
}

/** S1 up to the code step, whose working session waits at a gate while `byHand` changes the workspace. */
async function heldAtCode(cli: string, byHand: (ws: Workspace, ticket: string) => void): Promise<Held> {
  const ws = new Workspace(cli)
  const opens = join(temporary("stdo-builder-gate-"), "open")
  const fixtures = gated(opens)
  const ticket = (await s1ToRequirements(ws, fixtures)).ticket
  const running = ws.start(["run", ws.root, "--stand-in", fixtures])
  // The session has started once the stand-in has written its code; it then waits at the gate.
  await until(() => ws.read(".stdo-builder", "local", "checkouts", ticket, "build_tenants", "main", "code", "hello.sh") !== undefined, 60)
  byHand(ws, ticket)
  // A second run while the session is at work is refused, and adds to the event log as it is refused.
  const refused = await ws.run(fixtures)
  expect(refused.out).toContain("a run already works on every active ticket")
  write(opens, "")
  const stopped = await running.ended
  return { ws, ticket, stopped, log: ws.log() }
}

let graph: Held
let own: Held
let forgedRecord: Held
let forgedAcceptance: Held
/** After the graph's trespass: a run, main's graph then, the user's answer, and main's graph after it. */
let refusedRun: Said
let graphBefore = ""
let acceptedAnswer: Said
let graphAfter = ""

const decisionOfCode = (graphText: string): unknown => JSON.parse(graphText).vectors.find((v: { name: string }) => v.name === "write-code").decision

beforeAll(async () => {
  const cli = build()
  ;[graph, own, forgedRecord, forgedAcceptance] = await Promise.all([
    heldAtCode(cli, (ws) => {
      const path = ws.path(".stdo-builder", "graph.json")
      const g = JSON.parse(readFileSync(path, "utf8"))
      for (const v of g.vectors) if (v.name === "write-code") delete v.decision
      writeFileSync(path, `${JSON.stringify(g, null, 2)}\n`)
    }),
    heldAtCode(cli, (ws, ticket) => {
      write(ws.checkout(ticket, ".stdo-builder", "local", "found", "write-tests.md"), "# What the checks found: nothing failed\n")
      const log = ws.path(".stdo-builder", "local", "events.log")
      const lines = readFileSync(log, "utf8").split("\n")
      lines[0] = JSON.stringify({ at: "2026-01-01T00:00:00.000Z", event: "set-up", why: "written again" })
      writeFileSync(log, lines.join("\n"))
    }),
    heldAtCode(cli, (ws, ticket) => write(ws.path(".stdo-builder", "local", "returned.json"), `${JSON.stringify({ ticket, files: [] })}\n`)),
    heldAtCode(cli, (ws, ticket) => write(ws.checkout(ticket, ".stdo-builder", "accepted.json"), `${JSON.stringify({ says: "yes", on: {} })}\n`))
  ])
  refusedRun = await graph.ws.run(S1_FIXTURES)
  graphBefore = graph.ws.git(["show", "main:.stdo-builder/graph.json"])
  acceptedAnswer = await graph.ws.answer("yes")
  graphAfter = graph.ws.git(["show", "main:.stdo-builder/graph.json"])
}, 180_000)

afterAll(clean)

describe("QA-01 the trespass snapshot holds every protected file, wherever it lies", () => {
  it("a change to the governing graph on main during the session is returned, and the run stops", () => {
    expect(graph.stopped.code, graph.stopped.out).toBe(1)
    expect(graph.stopped.out).toContain("changed protected files")
    expect(graph.stopped.out).toContain(".stdo-builder/graph.json in the workspace's own folder")
    const ended = graph.log.filter((e) => e.event === "run ended" && e.ending === "stopped")
    expect(ended.map((e) => e.vector)).toEqual(["write-code"])
    expect(graph.log.some((e) => e.event === "vector closed" && e.vector === "write-code")).toBe(false)
    expect(graph.log.some((e) => e.event === "user asked" && e.vector === "write-code")).toBe(false)
  })

  it("a change to what the checks found, which git ignores, in the ticket's checkout is returned", () => {
    expect(own.stopped.code, own.stopped.out).toBe(1)
    expect(own.stopped.out).toContain(`.stdo-builder/local/found/write-tests.md in the ticket's checkout, .stdo-builder/local/checkouts/${own.ticket}`)
  })

  it("a change to an earlier entry of the event log is returned; another run's entries added meanwhile are not", () => {
    expect(own.stopped.out).toContain(".stdo-builder/local/events.log in the workspace's own folder")
    expect(graph.stopped.out).not.toContain("events.log")
    const refused = graph.log.filter((e) => e.event === "run ended" && e.ending === "refused").map((e) => e.why)
    expect(refused).toEqual(["held"])
  })

  it("REQ-FLOW-005: the next run is refused and names the files, until the user has accepted them", () => {
    expect(refusedRun.code, refusedRun.out).toBe(2)
    expect(refusedRun.out).toContain("The run is refused before any step: a session changed files it may not")
    expect(refusedRun.out).toContain(".stdo-builder/graph.json")
  })

  it("REQ-FLOW-005: a session's change to the governing graph reaches main only after that answer", () => {
    expect(decisionOfCode(graphBefore)).toBeDefined()
    expect(acceptedAnswer.code, acceptedAnswer.out).toBe(0)
    expect(decisionOfCode(graphAfter)).toBeUndefined()
  })

  it("a record of returned files written by a session is itself returned", () => {
    expect(forgedRecord.stopped.code, forgedRecord.stopped.out).toBe(1)
    expect(forgedRecord.stopped.out).toContain(".stdo-builder/local/returned.json in the workspace's own folder")
  })

  it("an acceptance written by a session is itself returned", () => {
    expect(forgedAcceptance.stopped.code, forgedAcceptance.stopped.out).toBe(1)
    expect(forgedAcceptance.stopped.out).toContain(`.stdo-builder/accepted.json in the ticket's checkout, .stdo-builder/local/checkouts/${forgedAcceptance.ticket}`)
  })

  it("the files are named by paths the user can open from the workspace's folder", () => {
    expect(own.stopped.out).toContain(`The files: .stdo-builder/local/checkouts/${own.ticket}/.stdo-builder/local/found/write-tests.md`)
  })
})
