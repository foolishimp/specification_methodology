/**
 * The ticket's first item (QA-08): `show` runs no check. S1 is run to where it
 * waits for the user's answer on the code. The tests' run.sh, which the code's
 * check "the tests pass" runs, adds a line to a file outside the workspace each
 * time it is run. `show`, asked twice, leaves that file as the run left it,
 * changes no byte of the workspace, and says from what the last run found that
 * the ticket waits for the answer on the code.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-ALG-012
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, S1_FIXTURES, s1ToRequirements, temporary, Workspace, write, type Said } from "./scenario_driver.js"

const RUN_SH = join("write-build", "work", "files", "build_tenants", "main", "tests", "run.sh")

let ws: Workspace
let ticket = ""
let counter = ""
let ran: Said
let countBefore = ""
let countAfter = ""
let filesBefore = new Map<string, string>()
let filesAfter = new Map<string, string>()
const shown: Said[] = []

/** Every file in the workspace, by its path, with its bytes: git's folder and the framework's own files included. */
const everyFile = (root: string): Map<string, string> =>
  new Map(
    (readdirSync(root, { recursive: true }) as string[])
      .filter((p) => statSync(join(root, p)).isFile())
      .map((p) => [p, readFileSync(join(root, p), "latin1")])
  )

beforeAll(async () => {
  counter = join(temporary("stdo-builder-count-"), "ran")
  writeFileSync(counter, "")
  // The tests' run.sh of S1, with one more line: it notes each time it is run.
  const fixtures = fixturesLike((f) =>
    write(join(f, RUN_SH), readFileSync(join(S1_FIXTURES, RUN_SH), "utf8").replace("\nfailed=0\n", `\necho ran >> '${counter}'\nfailed=0\n`))
  )
  ws = new Workspace(build())
  ticket = (await s1ToRequirements(ws, fixtures)).ticket
  ran = await ws.run(fixtures)
  countBefore = readFileSync(counter, "utf8")
  filesBefore = everyFile(ws.root)
  shown.push(await ws.show(), await ws.show())
  countAfter = readFileSync(counter, "utf8")
  filesAfter = everyFile(ws.root)
}, 180_000)

afterAll(clean)

describe("show runs no check (QA-08)", () => {
  it("the run waits for the answer on the code, and ran the tests' run.sh", () => {
    expect(ran.code, ran.out).toBe(0)
    expect(ran.out).toContain("waits for your answer on write-build")
    expect(countBefore).toContain("ran")
  })

  it("show, asked twice, does not run the tests' run.sh", () => {
    expect(shown.map((s) => s.code), shown.map((s) => s.out).join("\n---\n")).toEqual([0, 0])
    expect(countAfter).toBe(countBefore)
  })

  it("show changes nothing in the workspace", () => {
    const changed = [...new Set([...filesBefore.keys(), ...filesAfter.keys()])].filter((p) => filesBefore.get(p) !== filesAfter.get(p))
    expect(changed).toEqual([])
  })

  it("show says, from what the last run found, that the ticket waits for the answer on the code", () => {
    for (const s of shown) {
      expect(s.out).toContain(ticket)
      expect(s.out).toContain("waits for your answer on write-build")
    }
  })
})
