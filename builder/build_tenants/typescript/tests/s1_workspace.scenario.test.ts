/**
 * QA-14, REQ-VERIFY-003: scenario S1 judged from the workspace it leaves, not
 * from the event log. Every answer and every verdict on main stands for the
 * content main holds: each identity it was given on is the identity git gives
 * now of that asset, or of the ticket in the done lane, whole or without its
 * term. S1's own test is left
 * as it is. S1's term is the specification and then the build: the build's one verdict is given also to the
 * vectors of the design, the tests and the code (REQ-METHOD-006).
 *
 * @uses C14 C5 C6 C7 H5
 * @is REQ-VERIFY-003 REQ-ALG-004 REQ-METHOD-006
 */
import { execFileSync } from "node:child_process"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { withoutField } from "../src/kit/field_lines.js"
import { build, clean, methodGraph, onMain, placesIn, S1_FIXTURES, s1Whole, Workspace } from "./scenario_driver.js"

let ws: Workspace
let ticket = ""

beforeAll(async () => {
  ws = new Workspace(build())
  ticket = (await s1Whole(ws, S1_FIXTURES)).ticket
}, 180_000)

afterAll(clean)

/** The identity git gives now, on main, of a node's asset by its name, or of the ticket; of an asset of several paths, each path with its own. */
const now = (key: string): string => {
  const rev = (place: string): string => ws.git(["rev-parse", `main:${place}`]).trim()
  const done = `.ai-workspace/tickets/completed/${ticket}.md`
  if (key === "the ticket") return rev(done)
  // At the vector the ticket enters by, the ticket without its term (D141).
  if (key === "the ticket but its term") {
    return execFileSync("git", ["-C", ws.root, "hash-object", "--stdin"], { input: withoutField(ws.git(["show", `main:${done}`]), "term"), encoding: "utf8" }).trim()
  }
  const paths = placesIn(ws).get(key) ?? [key]
  return paths.length === 1 ? rev(paths[0] ?? key) : paths.map((p) => `${p} ${rev(p)}`).join("\n")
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
    const vectors = methodGraph().graph.vectors
    for (const v of vectors.filter((x) => x.evaluation !== undefined)) {
      const given = JSON.parse(ws.git(["show", `main:.stdo-builder/given/${v.name}.json`])) as { verdict: string; on: Record<string, string> }
      // The verdict is the vector's own, or that of the vector whose asset is made of the one it produces.
      const holder = vectors.find((w) => w.evaluation?.verdict === given.verdict)
      expect(holder === v || (holder?.holds ?? []).includes(v.produces ?? ""), v.name).toBe(true)
      const verdict = JSON.parse(ws.git(["show", `main:${given.verdict}`])) as { verdict: string }
      expect(verdict.verdict, v.name).toBe("yes")
      expect(Object.keys(given.on).length, v.name).toBeGreaterThan(0)
      for (const [key, id] of Object.entries(given.on)) expect(id, `${v.name}: ${key}`).toBe(now(key))
    }
  })
})
