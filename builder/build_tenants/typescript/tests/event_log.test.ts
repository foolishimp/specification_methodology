/**
 * Item 3 of the ticket `261120-e8b1-every-flow-goes-through-the-calculus`: the
 * check of the event log against the flow terms (design, CALCULUS.md section
 * 8). The check is given a log written here as S1 leaves it once every entry
 * a run adds names the run, and allows it. Then it is given that log with one
 * entry out of order, the planted breaks, and refuses each. It allows a run
 * cut off by a kill or ended by a fault, and passes over a line it cannot read
 * as an entry. The driver applies it to the log of each workspace it made,
 * before it removes the folder.
 *
 * @uses C14
 * @is REQ-FLOW-007 REQ-VERIFY-003
 */
import { existsSync } from "node:fs"
import { afterAll, describe, expect, it } from "vitest"
import { entriesOf, isWord, refusals, RUN } from "./event_log_terms.js"
import { clean, Workspace, write } from "./scenario_driver.js"

afterAll(clean)

const TICKET = "261120-0001-hello"
type Fields = Readonly<Record<string, string>>
const line = (event: string, fields: Fields = {}): string => JSON.stringify({ at: "2026-11-20T10:00:00.000Z", event, ...fields })
/** An entry of a run, and of a step of it where a vector is named. */
const of = (run: string, vector?: string) => (event: string, fields: Fields = {}): string =>
  line(event, { run, ticket: TICKET, ...(vector === undefined ? {} : { vector }), ...fields })
/** An entry of the user's answer on a vector. */
const answered = (vector: string): readonly string[] => [
  line("answer written", { ticket: TICKET, vector }),
  line("commit made", { ticket: TICKET, vector }),
  line("vector closed", { ticket: TICKET, vector })
]
/** A step that runs a working and an evaluating session, and ends as `how`. */
const stepOf = (run: string, vector: string, how: string): readonly string[] => {
  const e = of(run, vector)
  return [e("session started", { kind: "work" }), e("session returned"), e("session started", { kind: "evaluation" }), e("session returned"), e("check passed"), e("commit made"), e(how)]
}

/** A log written as S1 leaves it: set-up, four runs that end waiting or done, one more refused while the third holds the ticket, and three answers. */
const S1: readonly string[] = [
  line("set-up"),
  line("commit made"),
  of("r1")("run started"),
  of("r1")("commit made"),
  of("r1")("commit made"),
  of("r1")("ticket pulled"),
  of("r1")("main taken in"),
  of("r1", "place-ticket")("session started", { kind: "work" }),
  of("r1", "place-ticket")("session returned"),
  of("r1", "place-ticket")("check passed"),
  of("r1", "place-ticket")("check passed"),
  of("r1", "place-ticket")("commit made"),
  of("r1", "place-ticket")("user asked"),
  of("r1")("run ended", { ending: "waiting" }),
  ...answered("place-ticket"),
  of("r2")("run started"),
  of("r2")("main taken in"),
  ...stepOf("r2", "write-requirements", "user asked"),
  of("r2")("run ended", { ending: "waiting" }),
  ...answered("write-requirements"),
  of("r3")("run started"),
  of("r3")("main taken in"),
  ...stepOf("r3", "write-design", "vector closed"),
  ...stepOf("r3", "write-tests", "vector closed"),
  of("r3", "write-code")("session started", { kind: "work" }),
  of("r4")("run started"),
  of("r4")("run ended", { ending: "refused" }),
  ...stepOf("r3", "write-code", "user asked").slice(1),
  of("r3")("run ended", { ending: "waiting" }),
  ...answered("write-code"),
  of("r5")("run started"),
  of("r5")("main taken in"),
  of("r5")("commit made"),
  of("r5")("ticket merged"),
  of("r5")("run ended", { ending: "done" })
]

const text = (lines: readonly string[]): string => `${lines.join("\n")}\n`

/** The place of the first entry of the run, of the vector where one is given, with this event. */
function at(lines: readonly string[], event: string, run?: string, vector?: string): number {
  const i = lines.findIndex((l) => {
    const e = JSON.parse(l) as { event: string; run?: string; vector?: string }
    return e.event === event && e.run === run && (vector === undefined || e.vector === vector)
  })
  if (i < 0) throw new Error(`no entry ${event}`)
  return i
}

/** The log with the entry at `from` moved to stand just before the entry now at `to`. */
function moved(lines: readonly string[], from: number, to: number): readonly string[] {
  const entry = lines[from] ?? ""
  const rest = lines.filter((_, i) => i !== from)
  const place = to > from ? to - 1 : to
  return [...rest.slice(0, place), entry, ...rest.slice(place)]
}

describe("ticket item 3, the check of the event log against the flow terms", () => {
  it("allows a log written as S1 leaves it, every run in it a whole word of run", () => {
    expect(refusals(text(S1))).toEqual([])
    for (const run of ["r1", "r2", "r3", "r4", "r5"]) {
      const own = entriesOf(text(S1)).filter((e) => e.run === run && e.vector === undefined).map((e) => e.event)
      expect(isWord(RUN, own), run).toBe(true)
    }
  })

  describe("planted breaks: one entry out of order, and the check refuses the log", () => {
    const breaks: readonly (readonly [string, number, number])[] = [
      ["a session's return before its start", at(S1, "session returned", "r1", "place-ticket"), at(S1, "session started", "r1", "place-ticket")],
      ["a step's entry before its run's first main taken in", at(S1, "session started", "r2", "write-requirements"), at(S1, "main taken in", "r2")],
      ["the ticket merged before main is taken in", at(S1, "ticket merged", "r5"), at(S1, "main taken in", "r5")],
      ["a run started after its own first entry", at(S1, "run started", "r2"), at(S1, "session started", "r2", "write-requirements")],
      ["a vector closed by an answer before the answer is written", at(S1, "vector closed", undefined, "place-ticket"), at(S1, "answer written", undefined, "place-ticket")],
      ["a check before the first session of the step it judges", at(S1, "check passed", "r2", "write-requirements"), at(S1, "session started", "r2", "write-requirements")]
    ]
    for (const [what, from, to] of breaks) {
      it(what, () => {
        const broken = moved(S1, from, to)
        expect(broken).not.toEqual(S1)
        expect([...broken].sort()).toEqual([...S1].sort())
        expect(refusals(text(broken)), what).not.toEqual([])
      })
    }
  })

  it("refuses a log in which two runs share an id (D75)", () => {
    const twice = [...S1.slice(0, at(S1, "run ended", "r1") + 1), of("r1")("run started"), of("r1")("run ended", { ending: "refused" })]
    expect(refusals(text(twice))).toContain("2 runs share the id r1")
  })

  it("refuses a step's entries that name no run, as no entry a run adds may", () => {
    const unnamed = S1.map((l) => {
      const e = JSON.parse(l) as { run?: string; vector?: string }
      return e.vector !== undefined && e.run === "r1" ? JSON.stringify({ ...e, run: undefined }) : l
    })
    expect(refusals(text(unnamed))).not.toEqual([])
  })

  it("allows a run killed at work, with no run ended, and the run after it that goes on (L11; S2)", () => {
    const killed = S1.slice(0, at(S1, "session started", "r3", "write-code") + 1)
    const resumed = [
      ...killed,
      of("r6")("run started"),
      of("r6")("commit made"),
      of("r6")("main taken in"),
      of("r6", "write-code")("session started", { kind: "evaluation" }),
      of("r6", "write-code")("session returned"),
      of("r6", "write-code")("check passed"),
      of("r6", "write-code")("commit made"),
      of("r6", "write-code")("user asked"),
      of("r6")("run ended", { ending: "waiting" })
    ]
    expect(refusals(text(resumed))).toEqual([])
  })

  it("allows a run that met a fault, its run ended straight after the start of a word (D75)", () => {
    const upTo = S1.slice(0, at(S1, "session started", "r3", "write-code") + 1)
    const fault = [...upTo, of("r3", "write-code")("session returned"), of("r3")("run ended", { ending: "stopped" })]
    expect(refusals(text(fault))).toEqual([])
    const beforeStep = [...S1.slice(0, at(S1, "answer written", undefined, "place-ticket")), of("r7")("run started"), of("r7")("run ended", { ending: "refused" })]
    expect(refusals(text(beforeStep))).toEqual([])
  })

  it("passes over a line it cannot read as an entry", () => {
    const place = at(S1, "main taken in", "r2")
    const unread = [...S1.slice(0, place), "{\"at\": \"2026-11-20T10:", "not an entry", JSON.stringify({ event: 3 }), ...S1.slice(place)]
    expect(entriesOf(text(unread))).toHaveLength(S1.length)
    expect(refusals(text(unread))).toEqual([])
  })

  it("the driver checks the log of each workspace it made, before it removes the folder, and fails where the log is refused", () => {
    const allowed = new Workspace("no program is run")
    write(allowed.path(".stdo-builder", "local", "events.log"), text(S1))
    expect(() => clean()).not.toThrow()
    expect(existsSync(allowed.root)).toBe(false)

    const refused = new Workspace("no program is run")
    write(refused.path(".stdo-builder", "local", "events.log"), text(moved(S1, at(S1, "ticket merged", "r5"), at(S1, "main taken in", "r5"))))
    expect(() => clean()).toThrow(/the flow terms refuse the event log/)
    expect(existsSync(refused.root)).toBe(false)
  })
})
