/**
 * The runtime identifies a process at reporting time without using either
 * ownership-table command string for display. Actual isolated children and a
 * fabricated process table exercise run, answer, show and event-log paths.
 * The owner's ruling of 30 November 2026 omits unverified arguments, including ordinary operands.
 * @uses C12 C14 C5 C6
 * @is REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-005 REQ-FLOW-006 REQ-PARAM-001
 */
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import { execFileSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { chmodSync } from "node:fs"
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { processNames } from "../src/kit/supervised_child.js"
import { alive, fixtureTable, killAll, scriptAgent, type Agent } from "./script_agent.js"
import { build, clean, S1_TICKET, temporary, until, Workspace, write } from "./scenario_driver.js"

const cli = build()
const agents: Agent[] = []
afterAll(() => {
  for (const a of agents) killAll([...a.agents(), ...a.further()])
  clean()
})

/** A governed product set up, its ticket written, the script named as the agent, and a synthetic marker for its further process. */
async function before(): Promise<{ readonly ws: Workspace; readonly agent: Agent; readonly ticket: string; readonly marker: string }> {
  const ws = new Workspace(cli)
  ws.env.PATH = `${fixtureTable(temporary("stdo-empty-table-"))}:${ws.env.PATH ?? ""}`
  await ws.setup()
  const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
  const agent = scriptAgent(ws, true)
  ws.env.PATH = `${agent.bin}:${ws.env.PATH ?? ""}`
  write(join(agent.state, "session-mark"), `STDO_BUILDER_SESSION_${ticket.replace(/[^A-Za-z0-9]/g, "_")}=${encodeURIComponent(ws.root)}\n`)
  agents.push(agent)
  const marker = `marker-n-${randomBytes(6).toString("hex")}`
  agent.marker(marker)
  return { ws, agent, ticket, marker }
}

/** The event log as the file holds it, every line. */
const logText = (ws: Workspace): string => ws.read(".stdo-builder", "local", "events.log") ?? ""

describe("the command by which the framework names a process holds no entry of its environment", () => {
  it("the fixture requests identity fields of registered PIDs only and excludes a second, unrelated row", () => {
    const state = temporary("stdo-table-scope-")
    const reader = join(state, "metadata")
    write(join(state, "further.1.pid"), "800001\n")
    write(join(state, "present"), "visible\n")
    write(join(state, "marker"), "controlled-marker\n")
    write(reader, `#!/bin/sh
[ "$#" -eq 4 ] && [ "$1" = "-p" ] && [ "$3" = "-o" ] && [ "$4" = "pid=,ppid=,pgid=,stat=,lstart=" ] || exit 91
case ",$2," in *,800001,*) ;; *) exit 92 ;; esac
printf '%s\n' '800001 1 800001 S Sun Nov 29 12:00:00 2026' '800002 1 800002 S Sun Nov 29 12:00:00 2026'
`)
    chmodSync(reader, 0o700)
    const ps = join(fixtureTable(state, reader), "ps")
    const args = ["-A", "-ww", "-o", "pid=,ppid=,pgid=,stat=,lstart=,command="]
    const plain = execFileSync(ps, args, { encoding: "utf8" })
    const visible = execFileSync(ps, ["e", ...args], { encoding: "utf8" })
    expect(plain.trim()).toBe("800001 1 800001 S Sun Nov 29 12:00:00 2026 /usr/bin/perl -e sleep 300 CC=cc two")
    expect(visible.trim()).toBe(plain.trim() + " MARKER_N=controlled-marker PATH=/usr/bin:/bin")
    expect(visible).not.toContain("800002")
  })
  it("the executable belongs to the observed PID and start; a mismatched start has no executable label", async () => {
    const pid = process.pid
    const start = execFileSync("/bin/ps", ["-p", String(pid), "-o", "lstart="], { env: { LC_ALL: "C" }, encoding: "utf8" }).trim().replace(/ +/g, " ")
    const changed = "Tue Jan 01 00:00:00 1980"
    const result = await Effect.runPromise(processNames([{ pid, start }, { pid, start: changed }]).pipe(Effect.provide(NodeServices.layer)))
    expect(result[0]).toContain(`the process ${pid}, started ${start}, running /`)
    expect(result[1]).toBe(`the process ${pid}, started ${changed}`)
  })
  it("a session leaves a process that has rewritten its own title, with a marker in its environment: the run names it by its number, and the marker is in none of the run's words, of the refused run's after it, of what show says, or of the event log", async () => {
    const { ws, agent, marker } = await before()
    agent.present("retitled")
    agent.does("retitle,fail")
    const first = await ws.run("")
    const further = agent.further()[0] ?? -1
    expect(first.code, first.out).toBe(1)
    expect(first.out).toContain("cannot place")
    expect(first.out).toContain(`the process ${further}, started `)
    expect(first.out).not.toContain("retitled-by-itself")
    expect(first.out).not.toContain(marker)
    expect(first.out).not.toContain("MARKER_N")
    expect(alive(further)).toBe(true)
    // The next observation contains only the value fragment, with no assignment syntax.
    agent.present("fragment")
    const fragment = marker.slice(7)
    const second = await ws.run("")
    expect(second.code, second.out).toBe(2)
    expect(second.out).toContain(`the process ${further}, started `)
    expect(second.out).not.toContain("retitled-by-itself")
    expect(second.out).not.toContain(fragment)
    expect(second.out).not.toContain(marker)
    expect(second.out).not.toContain("MARKER_N")
    const shown = await ws.show()
    expect(shown.out).not.toContain(fragment)
    expect(shown.out).not.toContain(marker)
    expect(shown.out).not.toContain("MARKER_N")
    const log = logText(ws)
    expect(log).toContain(`the process ${further}, started `)
    expect(log).not.toContain(fragment)
    expect(log).not.toContain(marker)
    expect(log).not.toContain("MARKER_N")
    killAll([further])
    await until(() => !alive(further), 30)
  }, 180_000)

  it("a real ordinary child with an assignment operand and separate environment marker is identified without echoing unverified arguments", async () => {
    const { ws, agent, marker } = await before()
    agent.present("ordinary")
    agent.does("ordinary,fail")
    const first = await ws.run("")
    const further = agent.further()[0] ?? -1
    expect(first.code, first.out).toBe(1)
    expect(first.out).toContain("cannot place")
    expect(first.out).toContain(`the process ${further}, started `)
    expect(first.out).toMatch(/, running (?:[^\n:]*\/)?perl[^\s:]*:/)
    expect(first.out).not.toContain("CC=cc")
    expect(first.out).not.toContain("sleep 300")
    expect(first.out).not.toContain(marker)
    agent.present("visible")
    const visible = await ws.answer("yes")
    expect(visible.out).not.toContain(`the process ${further}, started `)
    expect(visible.out).not.toContain(marker)
    agent.present("ordinary")
    const refused = await ws.run("")
    expect(refused.code).toBe(2)
    expect(refused.out).toContain(`the process ${further}, started `)
    const shown = await ws.show()
    expect(shown.code).toBe(0)
    for (const output of [refused.out, shown.out, logText(ws)]) {
      expect(output).not.toContain("CC=cc")
      expect(output).not.toContain(marker)
    }
    killAll([further])
    await until(() => !alive(further), 30)
  }, 180_000)

  it("a fabricated row lacks an independent executable identity: the refusal gives PID and start for both an unmatched row and an ordinary-looking argument row", async () => {
    const { ws, agent, ticket, marker } = await before()
    agent.does("fail")
    await ws.run("")
    for (const pid of agent.further()) await until(() => !alive(pid), 30)
    // A `ps` of the test's own, first on the framework's path, gives a made-up table and nothing of the system's: a process with the ticket's mark, a child of it that the reading without the environment does not hold, and a child with a long ordinary command line.
    const mark = `STDO_BUILDER_SESSION_${ticket.replace(/[^A-Za-z0-9]/g, "_")}=${encodeURIComponent(ws.root)}`
    const long = `make CC=cc ${"0123456789".repeat(30)}`
    const rows = {
      plain: [`99901     1 99901 Ss   Sun Nov 29 10:00:00 2026 synthetic-agent --work`, `99903 99901 99901 S    Sun Nov 29 10:00:01 2026 ${long}`],
      env: [
        `99901     1 99901 Ss   Sun Nov 29 10:00:00 2026 synthetic-agent --work ${mark}`,
        `99902 99901 99901 S    Sun Nov 29 10:00:01 2026 synthetic-child ${marker} --flag MARKER_N=${marker} PATH=/usr/bin:/bin`,
        `99903 99901 99901 S    Sun Nov 29 10:00:01 2026 ${long}`
      ]
    }
    const table = temporary("stdo-builder-table-")
    write(join(table, "plain"), `${rows.plain.join("\n")}\n`)
    write(join(table, "env"), `${rows.env.join("\n")}\n`)
    write(join(table, "bin", "ps"), `#!/bin/sh
reading=plain; only=""
while [ $# -gt 0 ]; do case "$1" in -E|e) reading=env ;; -p) shift; only="$1" ;; esac; shift; done
if [ -z "$only" ]; then cat "${table}/$reading"; exit 0; fi
out=$(grep -E "^ *($(echo "$only" | tr , '|')) " "${table}/$reading")
[ -n "$out" ] || exit 1
printf '%s\\n' "$out"
`)
    chmodSync(join(table, "bin", "ps"), 0o755)
    ws.env.PATH = `${join(table, "bin")}:${ws.env.PATH ?? ""}`
    // The answer ends no process: it reads the table and names those it finds.
    const answered = await ws.answer("yes")
    expect(answered.code, answered.out).toBe(2)
    expect(answered.out).toContain("the process 99902, started Sun Nov 29 10:00:01 2026;")
    expect(answered.out).not.toContain(marker)
    expect(answered.out).not.toContain("MARKER_N")
    expect(answered.out).not.toContain("PATH=")
    expect(answered.out).toContain("the process 99903, started Sun Nov 29 10:00:01 2026.")
    expect(answered.out).not.toContain("CC=cc")
    expect(answered.out).not.toContain(long.slice(0, 201))
  }, 180_000)
})
