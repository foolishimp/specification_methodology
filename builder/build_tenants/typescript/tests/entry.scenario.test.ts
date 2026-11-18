/**
 * QA-03, REQ-FLOW-004: a ticket enters only by a vector that declares an
 * evaluation or a decision. On the workspace S1 leaves, the user writes a new
 * ticket and the placing session says it enters at `specification`, a node the
 * graph does not have. The placing does not close, the user is not asked to
 * confirm it, nothing is built and the ticket is not merged as done.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-FLOW-004 REQ-FLOW-005
 */
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, S1_FIXTURES, s1Whole, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

let ws: Workspace
let ticket = ""
let ran: Said
let log: LogEntry[] = []

beforeAll(async () => {
  ws = new Workspace(build())
  await s1Whole(ws, S1_FIXTURES)
  const written = await ws.ticket("Hello prints the line hello, builder instead.")
  ticket = /The ticket (\S+) is written/.exec(written.out)?.[1] ?? ""
  const nowhere = fixturesLike((f) => {
    write(join(f, "place-ticket", "work", "append"), "\n- kind: feature\n- class: requirement_reprice\n- enters: specification\n- small: yes\n")
  })
  const from = ws.log().length
  ran = await ws.run(nowhere)
  log = ws.log().slice(from)
}, 180_000)

afterAll(clean)

describe("QA-03 the placing does not close at a node the graph does not have", () => {
  it("the placing is not closed, the user is not asked, and no other vector runs", () => {
    expect(ticket).not.toBe("")
    expect(log.some((e) => e.event === "vector closed" && e.ticket === ticket)).toBe(false)
    expect(log.some((e) => e.event === "user asked" && e.ticket === ticket)).toBe(false)
    expect(log.filter((e) => e.event === "session started").map((e) => e.vector)).toEqual(log.filter((e) => e.event === "session started").map(() => "place-ticket"))
  })

  it("the run stops on the placing, saying why", () => {
    expect(ran.code, ran.out).toBe(1)
    expect(ran.out).toContain("place-ticket could not close")
    expect(ran.out).toContain("the ticket enters by a vector that declares an evaluation or a decision")
    expect(ws.board().done).not.toContain(ticket)
  })
})
