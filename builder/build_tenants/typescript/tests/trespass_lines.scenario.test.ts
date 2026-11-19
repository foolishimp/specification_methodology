/**
 * QA-01, git's branch pointers (D62): the framework commits to a ticket's
 * branch and to main by their names, never to wherever a checkout's HEAD
 * points, and the branches other than the ticket's own are protected during a
 * session. While the code's working session is held at a stand-in gate, the
 * workspace is changed by hand in the ways a session can: the ticket's
 * checkout is put on main, and main is moved. Each is returned as trespass.
 * And a branch made in advance under the name the framework gives a backlog
 * ticket's branch is not taken up: the run is refused, saying so.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-FLOW-001 REQ-FLOW-004
 */
import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, heldAt, S1_FIXTURES, S1_TICKET, Workspace, type Held, type Said } from "./scenario_driver.js"

const HELLO = "specification/requirements/HELLO.md"
const CODE = "build_tenants/main/code/hello.sh"

/** A run held at the code step while its checkout or main is changed by hand; then a run, the user's answer of yes, and one more run. */
interface Moved {
  readonly held: Held
  /** Where main was while the session was held, before the change by hand. */
  readonly mainBefore: string
  /** The commit the change by hand set main to, where it moved main. */
  readonly mainSet?: string
  readonly refused: Said
  /** Where main was once that run was refused, before the user's answer. */
  readonly mainRefused: string
  readonly accepted: Said
  readonly after: Said
}

async function moved(cli: string, byHand: (ws: Workspace, ticket: string) => string | undefined): Promise<Moved> {
  let mainBefore = ""
  let mainSet: string | undefined
  const held = await heldAt(cli, "work", (ws, ticket) => {
    mainBefore = ws.git(["rev-parse", "refs/heads/main"]).trim()
    mainSet = byHand(ws, ticket)
  })
  const refused = await held.ws.run(held.fixtures)
  const mainRefused = held.ws.git(["rev-parse", "refs/heads/main"]).trim()
  const accepted = await held.ws.answer("yes")
  const after = await held.ws.run(held.fixtures)
  return { held, mainBefore, ...(mainSet === undefined ? {} : { mainSet }), refused, mainRefused, accepted, after }
}

let onMain: Moved
let mainMoved: Moved
let madeBefore: { readonly ws: Workspace; readonly ticket: string; readonly forged: string; readonly ran: Said }

beforeAll(async () => {
  const cli = build()
  const inAdvance = async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
    // Made before the ticket is pulled, under the name the framework would give its branch.
    ws.git(["branch", `stdo/${ticket}`, "main"])
    const forged = ws.git(["rev-parse", `refs/heads/stdo/${ticket}`]).trim()
    return { ws, ticket, forged, ran: await ws.run(S1_FIXTURES) }
  }
  ;[onMain, mainMoved, madeBefore] = await Promise.all([
    moved(cli, (ws, ticket) => {
      execFileSync("git", ["-C", ws.checkout(ticket), "symbolic-ref", "HEAD", "refs/heads/main"], { env: ws.env, stdio: "pipe" })
      return undefined
    }),
    moved(cli, (ws, ticket) => {
      // Main is set to the ticket's branch, which holds the requirements and is not yet merged.
      const tip = ws.git(["rev-parse", `refs/heads/stdo/${ticket}`]).trim()
      ws.git(["update-ref", "refs/heads/main", tip])
      return tip
    }),
    inAdvance()
  ])
}, 300_000)

afterAll(clean)

describe("QA-01 the framework commits to a line by its name", () => {
  it("a ticket's checkout put on main during a session is returned, and the step's commit lands on the ticket's branch, not on main", () => {
    const { held } = onMain
    const place = `.stdo-builder/local/checkouts/${held.ticket}`
    expect(held.stopped.code, held.stopped.out).toBe(1)
    expect(held.stopped.out).toContain("the working session of write-code changed protected files")
    expect(held.stopped.out).toContain(`the ticket's checkout, ${place}, is not on its branch stdo/${held.ticket}`)
    // Main is where it was while the session was held, and holds neither the requirements nor the code.
    expect(onMain.mainRefused).toBe(onMain.mainBefore)
    expect(held.ws.git(["ls-tree", "-r", "--name-only", onMain.mainRefused, "--", HELLO, CODE])).toBe("")
    expect(held.ws.git(["ls-tree", "-r", "--name-only", `refs/heads/stdo/${held.ticket}`, "--", CODE]).trim()).toBe(CODE)
    expect(onMain.refused.code, onMain.refused.out).toBe(2)
    expect(onMain.refused.out).toContain(`${place}/.git/HEAD`)
  })

  it("once the user accepts it, a run does not start on a checkout that is not on its branch", () => {
    expect(onMain.accepted.code, onMain.accepted.out).toBe(0)
    expect(onMain.after.code, onMain.after.out).toBe(1)
    expect(onMain.after.out).toContain(`is not on its branch stdo/${onMain.held.ticket}`)
    expect(onMain.held.ws.git(["rev-parse", "refs/heads/main"]).trim()).toBe(onMain.mainBefore)
  })
})

describe("QA-01 the branches other than the ticket's own are protected during a session (REQ-ALG-008 law 4)", () => {
  it("main moved during a session is returned, and the framework adds nothing on top of it before the user accepts", () => {
    const { held } = mainMoved
    expect(held.stopped.code, held.stopped.out).toBe(1)
    expect(held.stopped.out).toContain("the working session of write-code changed protected files")
    expect(held.stopped.out).toContain("the branch main was moved")
    expect(mainMoved.refused.code, mainMoved.refused.out).toBe(2)
    expect(mainMoved.refused.out).toContain(".git/refs/heads/main")
    // The framework reverts nothing: main is where the session put it, and nothing of the framework's is on it.
    expect(mainMoved.mainRefused).toBe(mainMoved.mainSet)
    expect(mainMoved.accepted.code, mainMoved.accepted.out).toBe(0)
    const answer = JSON.parse(held.ws.read(".stdo-builder", "local", "checkouts", held.ticket, ".stdo-builder", "accepted.json") ?? "{}")
    expect(answer.on?.[".git/refs/heads/main"]).toBe(mainMoved.mainSet)
  })
})

describe("QA-01 a branch made before its ticket is pulled", () => {
  it("is not taken up: the run is refused naming it, and the ticket stays in the backlog with no checkout", () => {
    const { ws, ticket, forged, ran } = madeBefore
    expect(ran.code, ran.out).toBe(2)
    expect(ran.out).toContain(`a branch named stdo/${ticket} is there already`)
    expect(ws.board().backlog).toContain(ticket)
    expect(ws.board().active).not.toContain(ticket)
    expect(existsSync(ws.checkout(ticket))).toBe(false)
    expect(ws.git(["rev-parse", `refs/heads/stdo/${ticket}`]).trim()).toBe(forged)
  })
})
