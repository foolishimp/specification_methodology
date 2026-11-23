/**
 * A command of the product given from inside a session, on the workspace that
 * session works for or on a folder inside it, is refused, says why and
 * changes nothing; given on a workspace of its own, it works, a run among
 * them, which starts sessions, holds its ticket and ends its sessions'
 * processes, as the product's own tests do (REQ-INTERFACE-001; finding G-3 of
 * the review of release 3.2.0). The session is the script of
 * `script_agent.ts`, started by the command the settings name.
 *
 * @uses C14 C5 C6
 * @is REQ-VERIFY-002 REQ-INTERFACE-001 REQ-FLOW-001
 */
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { alive, killAll, scriptAgent, type Agent } from "./script_agent.js"
import { build, clean, S1_TICKET, temporary, Workspace, write } from "./scenario_driver.js"

let given: { readonly args: readonly string[]; readonly code: number; readonly out: string }[] = []
let ws: Workspace
let other = ""
let agent: Agent
let settingsBefore = ""
let settingsAfter = ""

beforeAll(async () => {
  ws = new Workspace(build())
  await ws.setup()
  await ws.ticket(S1_TICKET)
  agent = scriptAgent(ws)
  other = join(temporary("stdo-builder-other-"), "other")
  write(join(agent.state, "other"), `${other}\n`)
  agent.does("inside")
  settingsBefore = ws.read(".stdo-builder", "settings.json") ?? ""
  await ws.run("")
  given = JSON.parse(readFileSync(join(agent.state, "inside.json"), "utf8")) as typeof given
  settingsAfter = ws.read(".stdo-builder", "settings.json") ?? ""
}, 240_000)

afterAll(() => {
  killAll([...agent.agents(), ...agent.further(), ...agent.inner()])
  clean()
})

describe("a command given from inside a session", () => {
  it("on the workspace it works for and on its own checkout, each command is refused and says why", () => {
    const inside = given.filter((g) => !g.args.includes(other))
    // Each of the seven commands on the workspace, and each on the session's own checkout, with set-up of a folder inside it.
    expect(inside.map((g) => g.args[0])).toEqual(["ticket", "run", "answer", "show", "registry", "record-release", "setup", "ticket", "run", "answer", "show", "registry", "record-release", "setup", "setup"])
    for (const g of inside) {
      expect(g.code, `${g.args.join(" ")}: ${g.out}`).toBe(2)
      expect(g.out).toContain("given from inside a session")
    }
  })

  it("changes nothing: no ticket is written, no second log is started, and no folder is set up inside the checkout", () => {
    expect(settingsAfter).toBe(settingsBefore)
    const log = ws.log()
    expect(log.filter((e) => e.event === "ticket written")).toHaveLength(1)
    expect(log.filter((e) => e.event === "answer written" || e.event === "release recorded" || e.event === "set-up")).toHaveLength(1)
    expect(log.filter((e) => e.event === "run started")).toHaveLength(1)
    // The one ticket on the board is the user's.
    expect(ws.board().backlog.length + ws.board().active.length).toBe(1)
    const checkouts = ws.path(".stdo-builder", "local", "checkouts")
    for (const t of ws.board().active) {
      expect(existsSync(join(checkouts, t, "inner"))).toBe(false)
      expect(existsSync(join(checkouts, t, ".stdo-builder", "local", "events.log"))).toBe(false)
    }
  })

  it("on a workspace of its own, the product's commands work from inside the session, a run among them", () => {
    const outside = given.filter((g) => g.args.includes(other))
    expect(outside.map((g) => g.args[0])).toEqual(["setup", "ticket", "run", "show"])
    // Set-up, the ticket and show work; the run is no refusal: it starts its sessions, whose agent writes no triage, and stops when they fail the same checks twice.
    expect(outside.map((g) => g.code), outside.map((g) => g.out).join("\n")).toEqual([0, 0, 1, 0])
    expect(outside[2]?.out).toContain("could not close")
  })

  it("the run on the other workspace ended its own sessions' processes, and not the session it was given from", () => {
    const inner = agent.inner()
    expect(inner.length).toBeGreaterThanOrEqual(1)
    for (const pid of inner) expect(alive(pid), `process ${pid}`).toBe(false)
    const log = readFileSync(join(other, ".stdo-builder", "local", "events.log"), "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as { event: string; processes?: number })
    const ended = log.filter((e) => e.event === "session processes ended")
    expect(ended.length).toBe(inner.length)
    // The session it was given from went on, and wrote what it was given after that run.
    expect(given.at(-1)?.args).toEqual(["show", other])
  })
})
