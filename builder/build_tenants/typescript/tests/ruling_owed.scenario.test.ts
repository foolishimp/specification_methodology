/**
 * A ticket whose file leaves main's active lane while the identities from a
 * session's start are kept stays the ticket whose ruling on what changed is
 * owed (ticket 261125-212850-f248; D258). Every session is started by the
 * agent's command as a process of its own: the fixture agent. Each workspace
 * is a repository of its own under the system's temporary folder, and the
 * product the scenario driver builds is the one the user would run. The user
 * moves the ticket's file on main in a working tree of their own, so the
 * folder stays on the ticket's branch.
 *
 * - While the build's working session works inside what its step writes, the
 *   user deletes the ticket's file on main; then says yes.
 * - The same, the ticket moved to the backlog; after the ruling it waits
 *   there, and a run pulls it again and builds it to its end.
 * - The same two, where the session also writes a file outside what its step
 *   writes.
 * - The same two, where the session writes such a file and returns, and the
 *   move is made while the ruling on it is awaited.
 *
 * Each run that ends after the ruling says what the user can do next.
 *
 * @uses C14 C5 C6
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-ALG-012 REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005 REQ-FLOW-006 REQ-FLOW-008
 */
import { execFileSync } from "node:child_process"
import { mkdirSync, renameSync, rmSync } from "node:fs"
import { dirname, join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { fixtureAgent, type Fixed } from "./script_agent.js"
import { build, clean, S1_FIXTURES, S1_TICKET, temporary, until, Workspace, type Said } from "./scenario_driver.js"

const USER = ["-c", "user.name=User", "-c", "user.email=user@example.com"]
/** The files the build's working session writes, as the fixture holds them. */
const BUILT = ["build_tenants/main/design/DESIGN.md", "build_tenants/main/tests/run.sh", "build_tenants/main/code/hello.sh"]
/** The file the session writes outside what its step writes. */
const OUTSIDE = "outside.md"

type Move = "removed" | "backlog"

interface Case {
  readonly ws: Workspace
  readonly agent: Fixed
  readonly ticket: string
}

async function begun(cli: string): Promise<Case> {
  const ws = new Workspace(cli)
  await ws.setup()
  const agent = fixtureAgent(ws, S1_FIXTURES)
  const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
  return { ws, agent, ticket }
}

const branch = (c: Case): string => `stdo/${c.ticket}`
const activeFile = (c: Case): string => `.ai-workspace/tickets/active/${c.ticket}.md`
const backlogFile = (c: Case): string => `.ai-workspace/tickets/backlog/${c.ticket}.md`
const holds = (c: Case, rev: string, path: string): Promise<boolean> => c.ws.gitSays(["cat-file", "-e", `${rev}:${path}`]).then((code) => code === 0)
/** The rulings on what changed the ticket holds on its branch. */
const rulings = (c: Case): readonly string[] =>
  c.ws.git(["show", `${branch(c)}:${activeFile(c)}`]).split("\n").filter((l) => l.startsWith("- framework: ruled "))
/** The lines of a question that name a file. */
const named = (said: Said): readonly string[] => said.out.split("\n").filter((l) => l.startsWith("- "))

/** The user moves the ticket's file on main, in a working tree of their own that is removed after, and commits. */
function userMoves(c: Case, how: Move): void {
  const tree = join(temporary("stdo-builder-main-"), "main")
  c.ws.git(["worktree", "add", "-q", tree, "main"])
  try {
    if (how === "removed") rmSync(join(tree, activeFile(c)))
    else {
      mkdirSync(dirname(join(tree, backlogFile(c))), { recursive: true })
      renameSync(join(tree, activeFile(c)), join(tree, backlogFile(c)))
    }
    execFileSync("git", ["-C", tree, "add", "-A"], { env: c.ws.env })
    execFileSync("git", ["-C", tree, ...USER, "commit", "-q", "-m", how === "removed" ? "the user withdraws the ticket" : "the user puts the ticket back"], { env: c.ws.env })
  } finally {
    c.ws.git(["worktree", "remove", "--force", tree])
  }
}

/** The runs to the build's session, each answer yes: the induction and the specification. */
async function toBuild(c: Case): Promise<void> {
  await c.ws.run("")
  await c.ws.answer("yes")
  await c.ws.run("")
  await c.ws.answer("yes")
}

/** The run of the build's working session, during which the user moves the ticket's file on main. */
async function movedWhileWorking(c: Case, how: Move): Promise<Said> {
  c.agent.gate("write-build.work")
  const running = c.ws.start(["run", c.ws.root])
  await until(() => c.agent.waiting("write-build.work"), 180)
  userMoves(c, how)
  c.agent.open("write-build.work")
  return running.ended
}

/** Runs and answers yes until the ticket is done, or six runs are made. */
async function toEnd(c: Case): Promise<Said> {
  let said = await c.ws.run("")
  for (let n = 0; n < 6 && said.out.includes("waits for your answer"); n++) {
    await c.ws.answer("yes")
    said = await c.ws.run("")
  }
  return said
}

interface Ended {
  readonly c: Case
  readonly asked: Said
  readonly shown: Said
  readonly yes: Said
  readonly ended: Said
  /** The branch the folder is on after the run, and what `git status` lists. */
  readonly on: string
  readonly status: string
  /** The sessions started before the run after the yes, and before the ticket is pulled again. */
  readonly sessionsBefore: number
  readonly sessions: number
  /** The rulings on what changed the ticket holds on its branch after that run. */
  readonly rulings: readonly string[]
  /** Each file main holds after that run, and each file a commit main holds then touches. */
  readonly mainFiles: readonly string[]
  readonly mainTouched: readonly string[]
  readonly pulled?: Said
  readonly done?: Said
}

/** The flow of a case: the ruling asked, `show`, the yes and the run after it; where the ticket was put back, the runs that pull it again and build it to its end. */
async function ruled(c: Case, how: Move, asked: Said): Promise<Ended> {
  const shown = await c.ws.show()
  const yes = await c.ws.answer("yes")
  const sessionsBefore = c.agent.sessions().length
  const ended = await c.ws.run("")
  const on = c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim()
  const status = c.ws.git(["status", "--porcelain", "--untracked-files=all"]).trim()
  const sessions = c.agent.sessions().length
  const mainFiles = c.ws.git(["ls-tree", "-r", "--name-only", "main"]).split("\n").filter((l) => l !== "")
  const mainTouched = [...new Set(c.ws.git(["log", "--format=", "--name-only", "main"]).split("\n").filter((l) => l !== ""))]
  const seen = { c, asked, shown, yes, ended, on, status, sessionsBefore, sessions, rulings: rulings(c), mainFiles, mainTouched }
  if (how === "removed") return seen
  return { ...seen, done: await toEnd(c) }
}

const outcomes = new Map<string, Ended>()

beforeAll(async () => {
  const cli = build()
  const cases: readonly (readonly [string, Move, "inside" | "outside" | "awaited"])[] = [
    ["removed", "removed", "inside"],
    ["backlog", "backlog", "inside"],
    ["removed, outside", "removed", "outside"],
    ["backlog, outside", "backlog", "outside"],
    ["removed, awaited", "removed", "awaited"],
    ["backlog, awaited", "backlog", "awaited"]
  ]
  await Promise.all(cases.map(async ([name, how, when]) => {
    const c = await begun(cli)
    await toBuild(c)
    if (when !== "inside") c.agent.does("write-build.work", `printf 'written outside the step\\n' > "$ROOT/${OUTSIDE}"\n`)
    let asked: Said
    if (when === "awaited") {
      // The run waits for the ruling on the file outside the step; the user then moves the ticket's file on main.
      const first = await c.ws.run("")
      expect(first.out, first.out).toContain(`- ${OUTSIDE} (added)`)
      userMoves(c, how)
      asked = await c.ws.run("")
    } else asked = await movedWhileWorking(c, how)
    outcomes.set(name, await ruled(c, how, asked))
  }))
}, 1_500_000)

afterAll(clean)

const theCase = (name: string): Ended => {
  const o = outcomes.get(name)
  if (o === undefined) throw new Error(`the case ${name} did not run`)
  return o
}

/** What every case holds once the ruling is given: the step's result on the ticket's branch alone, and the folder on main with nothing uncommitted. */
async function endsOnItsBranch(o: Ended, how: Move, outside: boolean): Promise<void> {
  const { c, yes, ended } = o
  expect(yes.code, yes.out).toBe(0)
  expect(yes.out).toContain("committed on the ticket's branch")
  expect(ended.code, ended.out).toBe(2)
  expect(ended.out).toContain(`The ticket ${c.ticket} no longer lies in the active lane on main, the branch it left`)
  expect(ended.out).toContain(how === "removed" ? "main holds its file no longer" : "main holds its file in the backlog")
  expect(ended.out).toContain(`Its branch, ${branch(c)}, holds the work`)
  expect(ended.out).not.toContain("waits for your ruling")
  // The ending says what the user can do next (REQ-FLOW-003 laws).
  expect(ended.out).toContain(how === "removed"
    ? "Bring what you want of its work to main with git; for other work, start a run again."
    : `To go on with it, start a run again: a run pulls it when it is the first ticket in the backlog by name, or when you name it, --ticket ${c.ticket}, and the work goes on from its branch.`)
  // The ticket's branch holds the step's result, committed as that, with the file outside the step said yes to.
  expect(c.ws.git(["log", "--format=%s", branch(c)])).toContain("the result of the step on write-build")
  for (const f of BUILT) expect(await holds(c, branch(c), f), f).toBe(true)
  if (outside) expect(await holds(c, branch(c), OUTSIDE)).toBe(true)
  // One ruling on what changed, which names the ticket's file as main then held it.
  const lines = o.rulings
  expect(lines.length, lines.join("\n")).toBeGreaterThanOrEqual(1)
  expect(lines.at(-1)).toContain(`left:${activeFile(c)} none`)
  // The folder is on main, the branch the ticket left, with nothing uncommitted in it; no session was started on the ticket after the ruling.
  expect(o.on).toBe("main")
  expect(o.status).toBe("")
  expect(o.sessions).toBe(o.sessionsBefore)
}

/** What the question says a yes means where main no longer holds the ticket's file in its active lane: main is not taken in, and the step's result stays on the ticket's branch alone (REQ-FLOW-006-S1). */
function yesKeepsItOnItsBranch(asked: Said): void {
  expect(asked.out).toContain("Since main then no longer holds the ticket's file in its active lane, the run takes nothing of main in: the step's result stays on the ticket's branch alone, nothing more is judged on the ticket, and the run puts the folder on main, the branch the ticket left.")
  expect(asked.out).not.toContain("the run takes it into the ticket's branch")
}

/** Once the ruling is settled, main holds nothing the session wrote, and no commit on main touches such a file. */
function mainHoldsNone(o: Ended, outside: boolean): void {
  for (const f of [...BUILT, ...(outside ? [OUTSIDE] : [])]) {
    expect(o.mainFiles, f).not.toContain(f)
    expect(o.mainTouched, f).not.toContain(f)
  }
}

describe("REQ-FLOW-004, REQ-FLOW-001: a ticket withdrawn or put back while its session works stays the ticket whose ruling is owed", () => {
  it("REQ-FLOW-004 acceptance: while a working session works inside what its step writes, the user deletes the ticket's file on main: the run waits for the user's ruling and names that file as removed on main", () => {
    const { c, asked } = theCase("removed")
    expect(asked.code, asked.out).toBe(0)
    expect(asked.out).toContain("The run waits for your ruling on what changed while the session on write-build worked")
    expect(named(asked)).toEqual([`- ${activeFile(c)} (removed on main)`])
  })

  it("REQ-FLOW-006-S1: the question says that a yes takes nothing of main in, keeps the step's result on the ticket's branch alone and puts the folder on main, since main no longer holds the ticket's file in its active lane", () => {
    yesKeepsItOnItsBranch(theCase("removed").asked)
    yesKeepsItOnItsBranch(theCase("backlog").asked)
  })

  it("REQ-ALG-012 acceptance: while that ruling is awaited, show gives that the ticket waits on it, with the question, says its file was removed on main, and names main as the branch it left, and not the ticket's own branch", () => {
    const { c, shown } = theCase("removed")
    expect(shown.code, shown.out).toBe(0)
    expect(shown.out).toContain(`- ${c.ticket}: active, waits for your ruling on what changed while the session on write-build worked`)
    expect(shown.out).toContain(`- ${activeFile(c)} (removed on main)`)
    expect(shown.out).toContain("changed on main, the branch the ticket left")
    expect(shown.out).toContain("its file was removed on main, the branch it left")
    expect(shown.out).not.toContain(`${branch(c)}, the branch the ticket left`)
    expect(shown.out).not.toContain(`${branch(c)}, the branch it left`)
    expect(shown.out).not.toContain(`Withdrawn: ${c.ticket}`)
  })

  it("REQ-FLOW-004 acceptance, REQ-FLOW-006: after the yes, the next run commits the step's result on the ticket's branch; main holds none of it, and no commit on main holds a file the session wrote; the folder is on the branch the ticket left with nothing uncommitted, and the run names the ticket, says main holds its file no longer, that its branch holds the work and what the user can do next", async () => {
    const o = theCase("removed")
    await endsOnItsBranch(o, "removed", false)
    mainHoldsNone(o, false)
    expect(o.ended.out).toContain("nothing of it reaches main")
  })

  it("REQ-FLOW-004 acceptance: the same with the ticket moved to the backlog on main: the run waits for the ruling and names the move on main; after the ruling the ticket waits in the backlog, and the run says that a run pulls it again", async () => {
    const o = theCase("backlog")
    const { c, asked, shown } = o
    expect(asked.code, asked.out).toBe(0)
    expect(asked.out).toContain("waits for your ruling")
    expect([...named(asked)].sort()).toEqual([`- ${backlogFile(c)} (added on main)`, `- ${activeFile(c)} (removed on main)`].sort())
    expect(shown.out).toContain("its file was moved to the backlog on main, the branch it left")
    await endsOnItsBranch(o, "backlog", false)
    mainHoldsNone(o, false)
    expect(o.ended.out).toContain("when the ticket is pulled again, the work goes on from there")
    expect(o.mainFiles).toContain(backlogFile(c))
  })

  it("REQ-FLOW-004 acceptance, REQ-FLOW-005-S1: pulled again, its step's result is judged, as an asset that is there already, and the ticket is built to its end", () => {
    const { c, done, sessions } = theCase("backlog")
    expect(done?.code, done?.out).toBe(0)
    expect(done?.out).toContain(`The work on the ticket ${c.ticket} is done`)
    // The first session after the ticket is pulled again judges the step's result; no working session writes it again.
    expect(c.agent.sessions().slice(sessions)[0]).toBe("write-build.evaluation")
    expect(c.agent.sessions().slice(sessions)).not.toContain("write-build.work")
  })

  it("REQ-FLOW-004 acceptance: the same two, where the session also changes a file outside what its step writes: the run names that file and the ticket's file; after the yes both stay on the ticket's branch alone", async () => {
    for (const [name, how] of [["removed, outside", "removed"], ["backlog, outside", "backlog"]] as const) {
      const o = theCase(name)
      expect(o.asked.code, o.asked.out).toBe(0)
      expect(o.asked.out).toContain("waits for your ruling")
      expect(o.asked.out).toContain(`- ${OUTSIDE} (added)`)
      expect(o.asked.out).toContain(`- ${activeFile(o.c)} (removed on main)`)
      await endsOnItsBranch(o, how, true)
      mainHoldsNone(o, true)
    }
    const put = theCase("backlog, outside")
    expect(put.done?.out).toContain(`The work on the ticket ${put.c.ticket} is done`)
  })

  it("REQ-FLOW-004 acceptance: the same two, where the move is made while the ruling on a file outside the step is awaited: the next run waits for the ruling, names both, and after the yes ends as REQ-FLOW-004-A12 and REQ-FLOW-004-A13 give", async () => {
    for (const [name, how] of [["removed, awaited", "removed"], ["backlog, awaited", "backlog"]] as const) {
      const o = theCase(name)
      expect(o.asked.code, o.asked.out).toBe(0)
      expect(o.asked.out).toContain("waits for your ruling")
      expect(o.asked.out).toContain(`- ${OUTSIDE} (added)`)
      expect(o.asked.out).toContain(`- ${activeFile(o.c)} (removed on main)`)
      await endsOnItsBranch(o, how, true)
      mainHoldsNone(o, true)
    }
    const put = theCase("backlog, awaited")
    expect(put.done?.out).toContain(`The work on the ticket ${put.c.ticket} is done`)
  })
})
