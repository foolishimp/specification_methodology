/**
 * QA-14, REQ-VERIFY-003: scenario S1 judged from the workspace it leaves, not
 * from the event log. Every answer and every verdict on main stands for the
 * content main holds: each identity it was given on is the identity git gives
 * now of that asset, or of the ticket in the done lane. S1's own test is left
 * as it is.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-003 REQ-ALG-004
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, methodGraph, onMain, S1_FIXTURES, s1Whole, Workspace } from "./scenario_driver.js"

let ws: Workspace
let ticket = ""

beforeAll(async () => {
  ws = new Workspace(build())
  ticket = (await s1Whole(ws, S1_FIXTURES)).ticket
}, 180_000)

afterAll(clean)

/** The identity git gives now, on main, of a node's asset by its name, or of the ticket. */
const now = (key: string): string => {
  const place = key === "the ticket" ? `.ai-workspace/tickets/completed/${ticket}.md` : methodGraph().graph.nodes.find((n) => n.name === key)?.place
  return ws.git(["rev-parse", `main:${place ?? key}`]).trim()
}

describe("QA-14 S1, judged from the workspace it leaves", () => {
  it("every answer on main says yes and stands for the content main holds", () => {
    const answers = onMain(ws).filter((p) => p.startsWith(".stdo-builder/answers/"))
    expect(answers.length).toBeGreaterThan(0)
    for (const path of answers) {
      const a = JSON.parse(ws.git(["show", `main:${path}`])) as { says: string; on: Record<string, string> }
      expect(a.says, path).toBe("yes")
      for (const [key, id] of Object.entries(a.on)) expect(id, `${path}: ${key}`).toBe(now(key))
    }
  })

  it("every vector that declares an evaluation has a verdict of yes that stands for the content main holds", () => {
    for (const v of methodGraph().graph.vectors.filter((x) => x.evaluation !== undefined)) {
      const verdict = JSON.parse(ws.git(["show", `main:${v.evaluation?.verdict ?? ""}`])) as { verdict: string }
      expect(verdict.verdict, v.name).toBe("yes")
      const given = JSON.parse(ws.git(["show", `main:.stdo-builder/given/${v.name}.json`])) as { on: Record<string, string> }
      expect(Object.keys(given.on).length, v.name).toBeGreaterThan(0)
      for (const [key, id] of Object.entries(given.on)) expect(id, `${v.name}: ${key}`).toBe(now(key))
    }
  })
})
