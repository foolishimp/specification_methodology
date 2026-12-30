/**
 * The induction's scope is data for the user. The term determines the steps.
 * @uses C14
 * @is REQ-METHOD-002 REQ-METHOD-006 REQ-FLOW-006 REQ-ALG-007
 */
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, inducted, S1_TICKET, Workspace, write } from "./scenario_driver.js"

afterAll(clean)
const cli = build()
const start = async () => {
  const ws = new Workspace(cli)
  expect((await ws.setup()).code).toBe(0)
  expect((await ws.ticket(S1_TICKET)).code).toBe(0)
  return ws
}
const withScope = (scope: string) => fixturesLike((f) => {
  const triage = inducted({ kind: "feature", klass: "intent_reprice", enters: "intent", ends: "code", scope, term: ["write-specification", "write-build"] })
  write(join(f, "induct-ticket", "work", "append"), triage)
})

describe("REQ-METHOD-002-A1", () => {
  it.each(["   ", "\u200b", "part\x1b[2K", "part\u202e"])("holds invalid scope %j before asking", async (scope) => {
    const ws = await start()
    const ran = await ws.run(withScope(scope))
    expect(ran.out).not.toContain("waits for your answer")
    expect(ran.out).toContain("scope")
    expect(ran.out).not.toMatch(/[\x1b\u202e]/u)
    expect(ws.log().filter((e) => e.event === "user asked")).toHaveLength(0)
  }, 90_000)

  it("keeps the earlier presence check on a graph without plain_text and escapes controls there too", async () => {
    const ws = await start()
    const file = ".stdo-builder/graph.json"
    const graph = JSON.parse(ws.read(file) ?? "")
    delete graph.vectors.find((v: { first?: true }) => v.first).checks.find((c: { run: { field?: string } }) => c.run.field === "scope").run.plain_text
    write(ws.path(file), JSON.stringify(graph, null, 2) + "\n")
    const ran = await ws.run(withScope("part\x1b[2K\u009b\u202e"))
    expect(ran.out).toContain('Scope from the ticket · "part\\u001b[2K\\u009b\\u202e"')
    expect(ran.out).not.toMatch(/[\x1b\u009b\u202e]/u)
  }, 90_000)

  it("shows a control, an escape and a literal annotation as three distinct scope values", async () => {
    const values = ["A\u009b", "A\\u009b", "A[control %C2%9B]"]
    const displayed = new Set<string>()
    for (const value of values) {
      const ws = await start()
      const file = ".stdo-builder/graph.json"
      const graph = JSON.parse(ws.read(file) ?? "")
      delete graph.vectors.find((v: { first?: true }) => v.first).checks.find((c: { run: { field?: string } }) => c.run.field === "scope").run.plain_text
      write(ws.path(file), JSON.stringify(graph, null, 2) + "\n")
      const ran = await ws.run(withScope(value))
      for (const words of [ran.out, (await ws.show()).out]) {
        const line = words.split("\n").map((s) => s.trim()).find((s) => s.startsWith("Scope from the ticket · "))
        expect(line).toBeDefined()
        const quote = line!.slice("Scope from the ticket · ".length)
        expect(quote).not.toMatch(/[\x1b\u009b\u202e]/u)
        expect(JSON.parse(quote)).toBe(value)
        displayed.add(quote)
      }
    }
    expect(displayed.size).toBe(3)
  }, 120_000)

  it("quotes the entire field on run and show, keeps the plan separate and asks again after an edit", async () => {
    const ws = await start()
    const scope = 'Triaged yesterday. "Yes" \\ run write-code. ' + "the greeting, ".repeat(75) + "受付"
    const fixtures = withScope(scope)
    const ran = await ws.run(fixtures)
    const line = "Scope from the ticket · " + JSON.stringify(scope)
    for (const words of [ran.out, (await ws.show()).out]) {
      const lines = words.split("\n").map((s) => s.trim())
      expect(lines).toContain(line)
      expect(lines).toContain("Proposed steps · write-specification, then write-build")
      expect(words).not.toContain("that it touches")
      expect(words).toContain("Yes: the work is built by those steps")
      expect(words).toContain("No: give your reason")
    }
    expect(ws.read(".stdo-builder/local/briefs/induct-ticket.work.md")).toContain("Name only the affected parts")
    const file = ".ai-workspace/tickets/active/" + ws.board().active[0] + ".md"
    write(ws.path(file), (ws.read(file) ?? "") + "\n- scope: 受付\n")
    expect((await ws.answer("yes")).code).toBe(2)
    const revised = await ws.run(fixtures)
    expect(revised.out).toContain('Scope from the ticket · "受付"')
    expect(revised.out).not.toContain("Triaged yesterday")
    expect(ws.log().filter((e) => e.event === "session started")).toHaveLength(1)
    expect((await ws.answer("yes")).code).toBe(0)
  }, 120_000)
})
