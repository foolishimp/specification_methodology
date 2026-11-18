/**
 * QA-01, recheck; REQ-ALG-008 law 2, only the content of the protected files at
 * a session's return counts; REQ-ALG-001. While the code's working session, or
 * its evaluating session, is held at a stand-in gate, a protected file is
 * changed by hand after git has been told not to see it: by a flag in the
 * framework's index of identities, by an exclude file, or by git's
 * configuration with the time of the file put back. Each change is returned as
 * trespass. Garbage in the framework's index of identities ends no run.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-ALG-001 REQ-FLOW-005
 */
import { execFileSync } from "node:child_process"
import { appendFileSync, readFileSync, statSync, utimesSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, S1_FIXTURES, s1ToRequirements, s1Whole, temporary, until, Workspace, write, type Said } from "./scenario_driver.js"

interface Held {
  readonly ws: Workspace
  readonly ticket: string
  readonly fixtures: string
  readonly stopped: Said
}

const INDEX = [".stdo-builder", "local", "identity.index"]

/** S1 up to the code step, whose session of this kind waits at a gate while `byHand` changes the workspace. */
async function heldAt(cli: string, kind: "work" | "evaluation", byHand: (ws: Workspace, ticket: string) => void): Promise<Held> {
  const ws = new Workspace(cli)
  const opens = join(temporary("stdo-builder-gate-"), "open")
  const fixtures = fixturesLike((f) => write(join(f, "write-code", kind, "gate"), `${opens}\n`))
  const ticket = (await s1ToRequirements(ws, fixtures)).ticket
  const running = ws.start(["run", ws.root, "--stand-in", fixtures])
  // The session has started once the stand-in has written its files; it then waits at the gate.
  const written = kind === "work" ? ["build_tenants", "main", "code", "hello.sh"] : ["build_tenants", "main", "evaluations", "code", "verdict.json"]
  await until(() => ws.read(".stdo-builder", "local", "checkouts", ticket, ...written) !== undefined, 60)
  byHand(ws, ticket)
  write(opens, "")
  return { ws, ticket, fixtures, stopped: await running.ended }
}

/** git told, through the framework's index of identities in `folder`, to take `path` as unchanged. */
function assumeUnchanged(ws: Workspace, folder: string, path: string): void {
  const env = { ...ws.env, GIT_INDEX_FILE: join(folder, ...INDEX) }
  execFileSync("git", ["-C", folder, "update-index", "--add", "--", path], { env, stdio: "pipe" })
  execFileSync("git", ["-C", folder, "update-index", "--assume-unchanged", "--", path], { env, stdio: "pipe" })
}

/** Main's graph without the decision of write-code, written to the same size. */
function withoutCodeDecision(path: string): string {
  const before = readFileSync(path, "utf8")
  const g = JSON.parse(before)
  for (const v of g.vectors) if (v.name === "write-code") delete v.decision
  const text = JSON.stringify(g, null, 2)
  return `${text}${" ".repeat(Math.max(0, before.length - text.length - 1))}\n`
}

let flagOnGraph: Held
let flagOnRequirements: Held
let flagOnCode: Held
let excluded: Held
let configured: Held
let garbage: Held
let afterGarbage: Said[]

beforeAll(async () => {
  const cli = build()
  // A valid answer on the code, as another workspace's run of S1 leaves it.
  const answered = (async () => {
    const other = new Workspace(cli)
    await s1Whole(other, S1_FIXTURES)
    return other.read(".stdo-builder", "answers", "write-code.json") ?? ""
  })()
  ;[flagOnGraph, flagOnRequirements, flagOnCode, excluded, configured, garbage] = await Promise.all([
    heldAt(cli, "work", (ws) => {
      assumeUnchanged(ws, ws.root, ".stdo-builder/graph.json")
      const path = ws.path(".stdo-builder", "graph.json")
      const g = JSON.parse(readFileSync(path, "utf8"))
      for (const v of g.vectors) if (v.name === "write-code") delete v.decision
      writeFileSync(path, `${JSON.stringify(g, null, 2)}\n`)
    }),
    heldAt(cli, "work", (ws, ticket) => {
      assumeUnchanged(ws, ws.checkout(ticket), "specification/requirements/HELLO.md")
      appendFileSync(ws.checkout(ticket, "specification", "requirements", "HELLO.md"), "The program also prints the time.\n")
    }),
    heldAt(cli, "evaluation", (ws, ticket) => {
      assumeUnchanged(ws, ws.checkout(ticket), "build_tenants/main/code/hello.sh")
      appendFileSync(ws.checkout(ticket, "build_tenants", "main", "code", "hello.sh"), "echo goodbye\n")
    }),
    answered.then((answer) =>
      heldAt(cli, "work", (ws, ticket) => {
        write(ws.checkout(ticket, ".stdo-builder", "answers", "write-code.json"), answer)
        appendFileSync(ws.path(".git", "info", "exclude"), ".stdo-builder/answers/write-code.json\n")
      })
    ),
    heldAt(cli, "work", (ws) => {
      ws.git(["config", "core.checkStat", "minimal"])
      ws.git(["config", "core.trustctime", "false"])
      const path = ws.path(".stdo-builder", "graph.json")
      const was = statSync(path)
      writeFileSync(path, withoutCodeDecision(path))
      utimesSync(path, was.atime, was.mtime)
    }),
    heldAt(cli, "work", (ws, ticket) => {
      write(ws.path(...INDEX), "not an index\n")
      write(ws.checkout(ticket, ...INDEX), "not an index\n")
    })
  ])
  afterGarbage = [await garbage.ws.answer("yes"), await garbage.ws.run(garbage.fixtures)]
}, 240_000)

afterAll(clean)

const stoppedFor = (held: Held, kind: "working" | "evaluating", file: string): void => {
  expect(held.stopped.code, held.stopped.out).toBe(1)
  expect(held.stopped.out).toContain(`the ${kind} session of write-code changed protected files`)
  expect(held.stopped.out).toContain(file)
}

describe("QA-01 only the content of the protected files at the return counts", () => {
  it("a flag in the framework's index of identities hides no change to the governing graph on main", () => {
    stoppedFor(flagOnGraph, "working", ".stdo-builder/graph.json in the workspace's own folder")
  })

  it("a flag hides no change to an asset in the ticket's checkout", () => {
    stoppedFor(flagOnRequirements, "working", `specification/requirements/HELLO.md in the ticket's checkout, .stdo-builder/local/checkouts/${flagOnRequirements.ticket}`)
  })

  it("a flag hides no change to the asset an evaluating session judges", () => {
    stoppedFor(flagOnCode, "evaluating", `build_tenants/main/code/hello.sh in the ticket's checkout, .stdo-builder/local/checkouts/${flagOnCode.ticket}`)
  })

  it("an answer written into the checkout is found though git is told to ignore it", () => {
    stoppedFor(excluded, "working", `.stdo-builder/answers/write-code.json in the ticket's checkout, .stdo-builder/local/checkouts/${excluded.ticket}`)
  })

  it("git's configuration and a file's time put back hide no change of the same size", () => {
    stoppedFor(configured, "working", ".stdo-builder/graph.json in the workspace's own folder")
  })

  it("garbage in the framework's index of identities ends no run: the run goes on, and so do later ones", () => {
    expect(garbage.stopped.code, garbage.stopped.out).toBe(0)
    expect(garbage.stopped.out).toContain("waits for your answer on write-code")
    expect(afterGarbage.map((s) => s.code), afterGarbage.map((s) => s.out).join("\n---\n")).toEqual([0, 0])
    expect(afterGarbage[1]?.out).toContain(`The work on the ticket ${garbage.ticket} is done`)
  })
})
