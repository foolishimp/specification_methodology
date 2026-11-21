/**
 * QA-14, REQ-VERIFY-003: scenario S1 judged from the workspace it leaves, not
 * from the event log. Every answer and every verdict on main stands for the
 * content main holds: each identity it was given on is the identity git gives
 * now of that asset, or of the ticket in the done lane, whole or without its
 * term, or of what the node, or the first vector of the ticket, declares in
 * main's graph (D168, D175). S1's own test is left as it is. S1's term is the specification and
 * then the build: the build's one verdict is recorded at the design, the tests
 * and the code, and its answer at the code, where each of the six reads them
 * (D164).
 *
 * @uses C14 C5 C6 H5
 * @is REQ-VERIFY-003 REQ-ALG-004 REQ-METHOD-006
 */
import { execFileSync } from "node:child_process"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { withoutField } from "../src/kit/field_lines.js"
import { build, clean, methodGraph, onMain, placesIn, S1_FIXTURES, s1Whole, Workspace } from "./scenario_driver.js"
import { placedOf, well_formed } from "../src/algorithms/well_formed.js"
import { declarationsOf } from "../src/flows/workspace.js"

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
  // What a node declares of itself, or the first vector of the ticket, in its one written form, from main's graph (D168, D175).
  if (key.startsWith("the declaration of ")) {
    const g = well_formed(ws.git(["show", "main:.stdo-builder/graph.json"]), ws.git(["show", "main:.stdo-builder/registry.json"]))
    const written = "yes" in g ? new Map(declarationsOf(g.yes)).get(key) : undefined
    if (written === undefined) throw new Error(`main's graph declares nothing under ${key}`)
    return execFileSync("git", ["-C", ws.root, "hash-object", "--stdin"], { input: written, encoding: "utf8" }).trim()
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

  it("every node that an evaluation accepts has a verdict of yes that stands for the content main holds", () => {
    const graph = methodGraph()
    for (const node of graph.graph.nodes.filter((n) => n.accepted?.includes("evaluation") === true).map((n) => n.name)) {
      // A verdict is recorded at each node its vector writes that an evaluation accepts, whoever wrote it (D164).
      const given = JSON.parse(ws.git(["show", `main:.stdo-builder/given/${node}.json`])) as { verdict: string; on: Record<string, string> }
      const holder = graph.graph.vectors.find((w) => w.evaluation?.verdict === given.verdict)
      expect(holder !== undefined && placedOf(graph, holder).writes.includes(node), node).toBe(true)
      const verdict = JSON.parse(ws.git(["show", `main:${given.verdict}`])) as { verdict: string }
      expect(verdict.verdict, node).toBe("yes")
      expect(Object.keys(given.on).length, node).toBeGreaterThan(0)
      for (const [key, id] of Object.entries(given.on)) expect(id, `${node}: ${key}`).toBe(now(key))
    }
  })
})
