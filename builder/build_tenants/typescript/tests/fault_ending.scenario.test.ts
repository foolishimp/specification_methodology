/**
 * The ticket's second item (QA-13): a run that meets a fault ends as one of
 * the four endings. After set-up and a ticket, git's lock on main's index is
 * left in place, as another git at work on main leaves it, and a run is
 * started. git refuses the run's commit on main, before any step. The run ends
 * as refused, with the refused ending's exit code; its words say what git
 * refused and what the user does next; and the event log holds its ending. The
 * user does what the words say, removes the lock and starts a run again, and
 * that run goes on.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-FLOW-003
 */
import { rmSync } from "node:fs"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, S1_FIXTURES, S1_TICKET, since, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

let ws: Workspace
let refused: Said
let again: Said
let log: readonly LogEntry[] = []

beforeAll(async () => {
  ws = new Workspace(build())
  await ws.setup()
  await ws.ticket(S1_TICKET)
  const lock = ws.path(".git", "index.lock")
  write(lock, "")
  const from = ws.log().length
  refused = await ws.run(S1_FIXTURES)
  log = since(ws.log(), from)
  rmSync(lock)
  again = await ws.run(S1_FIXTURES)
}, 180_000)

afterAll(clean)

describe("a fault ends the run as one of the four endings (QA-13)", () => {
  it("the run ends as refused before any step, with the refused ending's exit code", () => {
    expect(refused.code, refused.out).toBe(2)
    expect(refused.out).toContain("The run is refused before any step")
  })

  it("its words say what git refused and what the user does next", () => {
    expect(refused.out).toContain("git refused")
    expect(refused.out).toContain("index.lock")
    expect(refused.out).toContain("start a run again")
  })

  it("the event log holds the run's ending", () => {
    const started = log.filter((e) => e.event === "run started")
    expect(started.length, JSON.stringify(log)).toBe(1)
    const ended = log.filter((e) => e.event === "run ended" && e.run === started[0]?.run)
    expect(ended.length, JSON.stringify(log)).toBe(1)
    expect(ended[0]?.ending).toBe("refused")
    expect(ended[0]?.why).toContain("git refused")
    expect(log.some((e) => e.event === "session started")).toBe(false)
  })

  it("with the lock removed, a run started again goes on", () => {
    expect(again.code, again.out).toBe(0)
    expect(again.out).toContain("waits for your answer on place-ticket")
  })
})
