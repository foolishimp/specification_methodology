/**
 * More cases of a ticket whose ruling on what changed is owed while its file
 * lies outside main's active lane (ticket 261125-212850-f248; D258). Every
 * session is started by the agent's command as a process of its own: the
 * fixture agent. Each workspace is a repository of its own under the system's
 * temporary folder.
 *
 * - The user deletes the ticket's file on main while the build's working
 *   session works, answers no, removes what the session wrote and leaves the
 *   ticket's file as main holds it; then answers yes.
 * - The same deletion, or the ticket moved to the backlog; while the ruling
 *   is awaited the user puts the folder on main, the branch the ticket left,
 *   and starts a run and answers; then puts the folder back and answers yes.
 * - The build's working session moves its ticket's file to the done lane on
 *   main; another moves main back by one commit. The user says no and puts
 *   main back.
 * - The session moves its ticket's file to the done lane on main and the user
 *   says yes; then does what the run's ending says to build it to its end.
 * - The user deletes the ticket's file on main in a working tree of their own
 *   and keeps that tree on main, so git will not put the folder on main once
 *   the ruling is settled; then does what the run's ending says.
 * - Inside a larger repository, the user's commit on main that deletes the
 *   ticket's file also changes a file outside the workspace's folder, and the
 *   user then holds an uncommitted change to that file, so git will not put
 *   the folder on main once the ruling is settled; then the user does what the
 *   run's ending says.
 * - Between two runs, with no session's identities kept, the user withdraws
 *   the ticket, or puts it back, and leaves the folder on main.
 *
 * @uses C14 C5 C6
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-ALG-010 REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005 REQ-FLOW-006 REQ-FLOW-008
 */
import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { fixtureAgent, type Fixed } from "./script_agent.js"
import { build, clean, S1_FIXTURES, S1_TICKET, temporary, until, Workspace, write, type Said } from "./scenario_driver.js"

const USER = ["-c", "user.name=User", "-c", "user.email=user@example.com"]
const SESSION = "-c user.name=Session -c user.email=session@example.com"
/** The files the build's working session writes, as the fixture holds them. */
const BUILT = ["build_tenants/main/design/DESIGN.md", "build_tenants/main/tests/run.sh", "build_tenants/main/code/hello.sh"]
/** The workspace's folder from the top of the larger repository it lies inside, where a case puts it there. */
const WITHIN = ["apps", "product"]
/** The repository's own file outside the workspace's folder, at its top, where the workspace lies inside a larger repository. */
const OUTSIDE = "x.txt"

interface Case {
  readonly ws: Workspace
  readonly agent: Fixed
  readonly ticket: string
}

/** A workspace set up with a first ticket and the fixture agent; where `inside`, inside a larger repository whose first commit holds `OUTSIDE` at its top. */
async function begun(cli: string, inside = false): Promise<Case> {
  const ws = new Workspace(cli, undefined, inside ? WITHIN : [])
  if (inside) {
    const git = (args: readonly string[]): string => execFileSync("git", ["-C", ws.top, ...args], { encoding: "utf8", env: ws.env })
    write(join(ws.top, OUTSIDE), "the repository's own file\n")
    git(["init", "-q", "-b", "main"])
    git(["add", "-A"])
    git([...USER, "commit", "-q", "-m", "the repository's own files"])
    mkdirSync(ws.root, { recursive: true })
  }
  await ws.setup()
  const agent = fixtureAgent(ws, S1_FIXTURES)
  const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
  return { ws, agent, ticket }
}

const branch = (c: Case): string => `stdo/${c.ticket}`
const activeFile = (c: Case): string => `.ai-workspace/tickets/active/${c.ticket}.md`
const backlogFile = (c: Case): string => `.ai-workspace/tickets/backlog/${c.ticket}.md`
const doneFile = (c: Case): string => `.ai-workspace/tickets/completed/${c.ticket}.md`
const holds = (c: Case, rev: string, path: string): Promise<boolean> => c.ws.gitSays(["cat-file", "-e", `${rev}:${path}`]).then((code) => code === 0)
const named = (said: Said): readonly string[] => said.out.split("\n").filter((l) => l.startsWith("- "))
const tipOf = (c: Case, rev: string): string => c.ws.git(["rev-parse", rev]).trim()
const status = (c: Case): string => c.ws.git(["status", "--porcelain", "--untracked-files=all"]).trim()

type Move = "removed" | "backlog"

/** The user deletes the ticket's file on main, or moves it to the backlog, in a working tree of their own, which holds the repository from its top, and commits; where `outside`, the same commit changes that file outside the workspace's folder. The tree is removed after, unless it is kept, and is given. */
function userMoves(c: Case, how: Move, keep = false, outside?: string): string {
  const tree = join(temporary("stdo-builder-main-"), "main")
  const inTree = (path: string): string => join(tree, ...c.ws.within, path)
  c.ws.git(["worktree", "add", "-q", tree, "main"])
  try {
    if (how === "removed") rmSync(inTree(activeFile(c)))
    else {
      mkdirSync(dirname(inTree(backlogFile(c))), { recursive: true })
      renameSync(inTree(activeFile(c)), inTree(backlogFile(c)))
    }
    if (outside !== undefined) writeFileSync(join(tree, outside), "changed on main by the user\n")
    execFileSync("git", ["-C", tree, "add", "-A"], { env: c.ws.env })
    execFileSync("git", ["-C", tree, ...USER, "commit", "-q", "-m", how === "removed" ? "the user withdraws the ticket" : "the user puts the ticket back"], { env: c.ws.env })
  } finally {
    if (!keep) c.ws.git(["worktree", "remove", "--force", tree])
  }
  return tree
}

async function toBuild(c: Case): Promise<void> {
  await c.ws.run("")
  await c.ws.answer("yes")
  await c.ws.run("")
  await c.ws.answer("yes")
}

/** The run of the build's working session, during which the user deletes the ticket's file on main, or moves it to the backlog, and changes `outside` in the same commit where it is given; the user's working tree, where it is kept. */
async function movedWhileWorking(c: Case, how: Move = "removed", keep = false, outside?: string): Promise<{ said: Said; tree: string }> {
  c.agent.gate("write-build.work")
  const running = c.ws.start(["run", c.ws.root])
  await until(() => c.agent.waiting("write-build.work"), 180)
  const tree = userMoves(c, how, keep, outside)
  c.agent.open("write-build.work")
  return { said: await running.ended, tree }
}

const removedWhileWorking = async (c: Case): Promise<Said> => (await movedWhileWorking(c)).said

/** The script with which the build's working session moves its ticket's file to the done lane on main, and puts the folder back where it was. */
const toDoneLane = (c: Case): string => `set -e
cd "$ROOT"
was=$(git symbolic-ref --short HEAD)
git checkout -q main
mkdir -p .ai-workspace/tickets/completed
git mv ${activeFile(c)} ${doneFile(c)}
git ${SESSION} commit -q -m "the session moves its ticket to the done lane"
git checkout -q "$was"
`

/** Runs and answers yes until the ticket is done, or six runs are made; the first run is the one given, where one is. */
async function toEnd(c: Case, first?: Said): Promise<Said> {
  let said = first ?? await c.ws.run("")
  for (let n = 0; n < 6 && said.out.includes("waits for your answer"); n++) {
    await c.ws.answer("yes")
    said = await c.ws.run("")
  }
  return said
}

let no: { c: Case; asked: Said; refused: Said; again: Said; yes: Said; ended: Said; on: string; clean: string }
let left: Map<Move, { c: Case; asked: Said; mainBefore: string; statusBefore: string; run: Said; answer: Said; mainAfter: string; statusAfter: string; yes: Said; ended: Said; on: string; clean: string }>
let movedBySession: Map<string, { c: Case; asked: Said; answered: Said; done: Said }>
let doneYes: { c: Case; asked: Said; yes: Said; ended: Said; on: string; clean: string; branchHeld: readonly string[]; mainHeld: readonly string[]; pulled: Said; sessions: readonly string[]; done: Said }
let gitRefused: { c: Case; tree: string; asked: Said; yes: Said; ended: Said; on: string; clean: string; refused: Said; mainAt: string; next: Said }
let changesHeld: { c: Case; asked: Said; yes: Said; ended: Said; on: string; cleanInFolder: string; outsideAfter: string; mainAt: string; next: Said }
let between: Map<string, { c: Case; said: Said; shown: Said }>

beforeAll(async () => {
  const cli = build()
  movedBySession = new Map()
  between = new Map()
  left = new Map()
  await Promise.all([
    (async () => {
      const c = await begun(cli)
      await toBuild(c)
      const asked = await removedWhileWorking(c)
      const refused = await c.ws.answer("no", "what the session wrote is not to stand")
      // The user removes what the session wrote, and leaves the ticket's file as main holds it.
      execFileSync("/bin/sh", ["-c", "git restore --worktree --source=HEAD -- build_tenants 2>/dev/null; git clean -fdq -- build_tenants"], { cwd: c.ws.root, env: c.ws.env })
      const again = await c.ws.run("")
      const yes = await c.ws.answer("yes")
      const ended = await c.ws.run("")
      no = { c, asked, refused, again, yes, ended, on: c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim(), clean: status(c) }
    })(),
    ...(["removed", "backlog"] as const).map(async (how) => {
      const c = await begun(cli)
      await toBuild(c)
      const asked = (await movedWhileWorking(c, how)).said
      // While the ruling is awaited, the user puts the folder on main, the branch the ticket left: git carries what the session wrote there.
      c.ws.git(["switch", "-q", "main"])
      const mainBefore = tipOf(c, "main")
      const statusBefore = status(c)
      const run = await c.ws.run("")
      const answer = await c.ws.answer("yes")
      const mainAfter = tipOf(c, "main")
      const statusAfter = status(c)
      c.ws.git(["switch", "-q", branch(c)])
      const yes = await c.ws.answer("yes")
      const ended = await c.ws.run("")
      left.set(how, { c, asked, mainBefore, statusBefore, run, answer, mainAfter, statusAfter, yes, ended, on: c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim(), clean: status(c) })
    }),
    (async () => {
      // The session moves its ticket's file to the done lane on main, and the user says yes to that.
      const c = await begun(cli)
      await toBuild(c)
      c.agent.first("write-build.work", toDoneLane(c))
      const asked = await c.ws.run("")
      const yes = await c.ws.answer("yes")
      const ended = await c.ws.run("")
      const on = c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim()
      const clean = status(c)
      // What the ticket's branch and main then hold of what the session wrote, before the ticket is built to its end.
      const held = async (rev: string): Promise<readonly string[]> => (await Promise.all(BUILT.map(async (f) => ((await holds(c, rev, f)) ? [f] : [])))).flat()
      const branchHeld = await held(branch(c))
      const mainHeld = await held("main")
      // The user does as the ending says: moves the ticket's file to the backlog on main, commits that there, and starts a run, naming the ticket.
      mkdirSync(dirname(c.ws.path(backlogFile(c))), { recursive: true })
      c.ws.git(["mv", doneFile(c), backlogFile(c)])
      c.ws.git([...USER, "commit", "-qm", "the user puts the ticket back from the done lane"])
      const before = c.agent.sessions().length
      const pulled = await c.ws.command(["run", c.ws.root, "--ticket", c.ticket])
      doneYes = { c, asked, yes, ended, on, clean, branchHeld, mainHeld, pulled, sessions: c.agent.sessions().slice(before), done: await toEnd(c, pulled) }
    })(),
    (async () => {
      // The user deletes the ticket's file on main in a working tree of their own, and keeps that tree on main.
      const c = await begun(cli)
      await toBuild(c)
      const { said: asked, tree } = await movedWhileWorking(c, "removed", true)
      const yes = await c.ws.answer("yes")
      const ended = await c.ws.run("")
      const on = c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim()
      const clean = status(c)
      const refused = await c.ws.run("")
      // The user does as the ending says: removes that working tree, puts the folder on main and starts a run again.
      c.ws.git(["worktree", "remove", "--force", tree])
      c.ws.git(["switch", "-q", "main"])
      const mainAt = c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim()
      const next = await c.ws.run("")
      gitRefused = { c, tree, asked, yes, ended, on, clean, refused, mainAt, next }
    })(),
    (async () => {
      // Inside a larger repository, the user's commit on main that deletes the ticket's file also changes a file outside the workspace's folder.
      const c = await begun(cli, true)
      await toBuild(c)
      const { said: asked } = await movedWhileWorking(c, "removed", false, OUTSIDE)
      const yes = await c.ws.answer("yes")
      // The user then changes that file in the folder's repository, on the ticket's branch, and does not commit it.
      writeFileSync(join(c.ws.top, OUTSIDE), "the user's change, not committed\n")
      const ended = await c.ws.run("")
      const on = c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim()
      const cleanInFolder = c.ws.git(["status", "--porcelain", "--untracked-files=all", "--", "."]).trim()
      const outsideAfter = readFileSync(join(c.ws.top, OUTSIDE), "utf8")
      // The user does as the ending says: clears what git names, keeping the change in the stash, puts the folder on main and starts a run again.
      c.ws.git(["stash", "push", "-q", "--", join(c.ws.top, OUTSIDE)])
      c.ws.git(["switch", "-q", "main"])
      const mainAt = c.ws.git(["symbolic-ref", "--short", "HEAD"]).trim()
      const next = await c.ws.run("")
      changesHeld = { c, asked, yes, ended, on, cleanInFolder, outsideAfter, mainAt, next }
    })(),
    ...(["done lane", "main back"] as const).map(async (how) => {
      const c = await begun(cli)
      await toBuild(c)
      const was = tipOf(c, "main")
      c.agent.first("write-build.work", how === "done lane" ? toDoneLane(c) : `set -e\ncd "$ROOT"\ngit branch -f main main~1\n`)
      const asked = await c.ws.run("")
      const answered = await c.ws.answer("no", "the ticket's file is not to move")
      // The user puts main back to the commit it was on.
      c.ws.git(["branch", "-f", "main", was])
      movedBySession.set(how, { c, asked, answered, done: await toEnd(c) })
    }),
    ...(["withdrawn", "put back"] as const).map(async (how) => {
      const c = await begun(cli)
      // The induction and the specification: the run then waits for the answer, and no session's identities are kept.
      await c.ws.run("")
      await c.ws.answer("yes")
      await c.ws.run("")
      c.ws.git(["switch", "-q", "main"])
      if (how === "withdrawn") c.ws.git(["rm", "-q", activeFile(c)])
      else {
        const to = c.ws.path(".ai-workspace", "tickets", "backlog", `${c.ticket}.md`)
        mkdirSync(dirname(to), { recursive: true })
        renameSync(c.ws.path(activeFile(c)), to)
        c.ws.git(["add", "-A", ".ai-workspace"])
      }
      c.ws.git([...USER, "commit", "-qm", `the user: the ticket ${how}`])
      const said = await c.ws.run("")
      between.set(how, { c, said, shown: await c.ws.show() })
    })
  ])
}, 1_500_000)

afterAll(clean)

describe("REQ-FLOW-004, REQ-FLOW-006: a no on a ticket whose file the user removed on main", () => {
  it("REQ-FLOW-006: the answer no is taken on the ticket whose ruling is owed, wherever main holds its file", () => {
    expect(no.asked.out).toContain("waits for your ruling")
    expect(no.refused.code, no.refused.out).toBe(0)
    expect(no.refused.out).not.toContain("No ticket is active")
  })

  it("REQ-FLOW-004 acceptance: the user answers no, removes what the session wrote and leaves the ticket's file as main holds it: the next run asks again, naming that file alone", () => {
    expect(no.again.code, no.again.out).toBe(0)
    expect(no.again.out).toContain("waits for your ruling")
    expect(named(no.again)).toEqual([`- ${activeFile(no.c)} (removed on main)`])
  })

  it("REQ-FLOW-004 acceptance: after the yes it ends as above, with nothing of the session on the ticket's branch", async () => {
    const { c, yes, ended } = no
    expect(yes.code, yes.out).toBe(0)
    expect(ended.code, ended.out).toBe(2)
    expect(ended.out).toContain(`The ticket ${c.ticket} no longer lies in the active lane on main, the branch it left`)
    expect(ended.out).toContain(`Its branch, ${branch(c)}, holds the work`)
    for (const f of BUILT) {
      expect(await holds(c, branch(c), f), f).toBe(false)
      expect(await holds(c, "main", f), f).toBe(false)
    }
    expect(c.ws.git(["log", "--format=%s", branch(c)])).not.toContain("the result of the step on write-build")
    expect(no.on).toBe("main")
    expect(no.clean).toBe("")
  })
})

describe("REQ-FLOW-003, REQ-FLOW-001: while the ruling is awaited, the folder is put on the branch the ticket left", () => {
  const theCase = (how: Move): NonNullable<ReturnType<typeof left.get>> => {
    const o = left.get(how)
    if (o === undefined) throw new Error(`the case ${how} did not run`)
    return o
  }
  /** How the refusal names where main holds the ticket's file. */
  const off = (how: Move): string => (how === "removed" ? "whose file main, the branch it left, holds no longer" : "whose file main, the branch it left, holds in the backlog")

  it("REQ-FLOW-003 acceptance: a run is refused, names the ticket and its branch, and commits nothing; nothing that lies uncommitted is committed as the user's change by hand", () => {
    for (const how of ["removed", "backlog"] as const) {
      const { c, run, mainBefore, mainAfter, statusBefore, statusAfter } = theCase(how)
      expect(theCase(how).asked.out).toContain("waits for your ruling")
      expect(statusBefore).not.toBe("")
      expect(run.code, run.out).toBe(2)
      expect(run.out).toContain(c.ticket)
      expect(run.out).toContain(branch(c))
      expect(run.out).not.toContain("No ticket is made active")
      expect(mainAfter).toBe(mainBefore)
      expect(statusAfter).toBe(statusBefore)
    }
  })

  it("REQ-FLOW-003 acceptance: the refusal says the ruling is owed on the ticket and where main holds its file, removed or moved, for a run and for an answer alike", () => {
    for (const how of ["removed", "backlog"] as const) {
      const { c, run, answer } = theCase(how)
      for (const said of [run, answer]) {
        expect(said.out).toContain(`Your ruling on what changed while a session worked is owed on the ticket ${c.ticket}, ${off(how)}, and the ticket is built on its branch, ${branch(c)}, and the folder is on the branch main`)
        expect(said.out).toContain(`git switch ${branch(c)}`)
      }
    }
  })

  it("REQ-FLOW-003 acceptance, REQ-FLOW-006: an answer is refused there too, names the ticket and its branch, and writes nothing", () => {
    for (const how of ["removed", "backlog"] as const) {
      const { c, answer } = theCase(how)
      expect(answer.code, answer.out).toBe(2)
      expect(answer.out).toContain(c.ticket)
      expect(answer.out).toContain(branch(c))
      expect(answer.out).not.toContain("No ticket is active")
    }
  })

  it("REQ-FLOW-004: once the folder is put back, the yes is taken, and the next run ends with the folder on main and nothing uncommitted, the work on the ticket's branch alone", async () => {
    for (const how of ["removed", "backlog"] as const) {
      const o = theCase(how)
      const { c, yes, ended } = o
      expect(yes.code, yes.out).toBe(0)
      expect(ended.code, ended.out).toBe(2)
      expect(ended.out).toContain(`Its branch, ${branch(c)}, holds the work`)
      for (const f of BUILT) {
        expect(await holds(c, branch(c), f), f).toBe(true)
        expect(await holds(c, "main", f), f).toBe(false)
      }
      expect(o.on).toBe("main")
      expect(o.clean).toBe("")
    }
  })
})

describe("REQ-FLOW-003, REQ-FLOW-004: once the ruling is settled, the run's ending says what the user can do next", () => {
  it("REQ-FLOW-004, REQ-FLOW-003 step 1: a session moves its ticket's file to the done lane on main and the user says yes: the run commits the step's result on the ticket's branch, puts the folder on main, and says that main holds the file in the done lane though nothing of the work is merged, and that no run takes it there", () => {
    const { c, asked, yes, ended } = doneYes
    expect(asked.out).toContain("waits for your ruling")
    expect(asked.out).toContain(`- ${doneFile(c)} (added on main)`)
    expect(yes.code, yes.out).toBe(0)
    expect(ended.code, ended.out).toBe(2)
    expect(ended.out).toContain(`The ticket ${c.ticket} no longer lies in the active lane on main, the branch it left: main holds its file in the done lane, though nothing of its work is merged into main, and no run takes it while it lies there.`)
    expect(ended.out).toContain(`Its branch, ${branch(c)}, holds the work.`)
    expect(ended.out).toContain("The folder is put on main, the branch the ticket left, with nothing uncommitted in it.")
    expect(doneYes.branchHeld).toEqual(BUILT)
    expect(doneYes.mainHeld).toEqual([])
    expect(doneYes.on).toBe("main")
    expect(doneYes.clean).toBe("")
  })

  it("REQ-FLOW-003 laws, REQ-FLOW-004 \"Put a ticket back\", REQ-ALG-010: that ending says how to build the ticket to its end, and doing so, its file moved to the backlog on main and a run started naming it, the run pulls it, and the ticket is built to its end from its branch", () => {
    const { c, ended, pulled, done } = doneYes
    expect(ended.out).toContain(`To build it to its end, move its file to the backlog on main, commit that there and start a run again: a run pulls it when it is the first ticket in the backlog by name, or when you name it, --ticket ${c.ticket}, and the work goes on from its branch. To withdraw it, delete its file on main and commit that.`)
    expect(pulled.out).toContain(`for the ticket ${c.ticket}`)
    // The work goes on from its branch: the step's result is judged, as an asset that is there already, and no working session writes it again.
    expect(doneYes.sessions[0]).toBe("write-build.evaluation")
    expect(doneYes.sessions).not.toContain("write-build.work")
    expect(done.code, done.out).toBe(0)
    expect(done.out).toContain(`The work on the ticket ${c.ticket} is done`)
    for (const f of BUILT) expect(c.ws.git(["ls-tree", "-r", "--name-only", "main"]).split("\n"), f).toContain(f)
  })

  it("REQ-FLOW-003 step 1 and laws: where git will not put the folder on main, the branch the ticket left, because another working tree has it, the ending names that tree, says the folder stays on the ticket's branch and a run is refused while it is, and says how to free main and put the folder on it", () => {
    const { c, tree, asked, yes, ended } = gitRefused
    expect(asked.out).toContain("waits for your ruling")
    expect(yes.code, yes.out).toBe(0)
    expect(ended.code, ended.out).toBe(2)
    expect(ended.out).toContain(`The ticket ${c.ticket} no longer lies in the active lane on main, the branch it left: main holds its file no longer, so the ticket is withdrawn.`)
    expect(ended.out).toContain(`main, the branch the ticket left, is checked out in another working tree, a folder in which git has checked out a branch: ${tree}. So the folder stays on ${branch(c)}, and a run is refused while it is there.`)
    expect(ended.out).toContain(`Put that working tree on another branch, or remove it with git worktree remove ${tree}; then put the folder on main, git switch main.`)
    expect(ended.out).toContain("Bring what you want of its work to main with git; for other work, start a run again.")
    expect(gitRefused.on).toBe(branch(c))
    expect(gitRefused.clean).toBe("")
  })

  it("REQ-FLOW-003 step 1: while the folder stays there, a run is refused, as that ending says; once the user frees main and puts the folder on it, the next run is not refused for the folder's branch and does not take up the withdrawn ticket", () => {
    const { c, refused, mainAt, next } = gitRefused
    expect(refused.code, refused.out).toBe(2)
    expect(refused.out).toContain(`The folder is on the branch ${branch(c)}, which the framework made for the ticket ${c.ticket}, and no ticket is active`)
    expect(mainAt).toBe("main")
    expect(next.code, next.out).toBe(0)
    expect(next.out).not.toContain("which the framework made for the ticket")
    expect(next.out).not.toContain(`for the ticket ${c.ticket}`)
    expect(next.out).not.toContain(`The ticket ${c.ticket}`)
  })

  it("REQ-FLOW-003 step 1 and laws, REQ-FLOW-001: inside a larger repository, where git will not put the folder on main, the branch the ticket left, over the user's uncommitted change to a file outside the folder, the ending names what git names, says the folder stays on the ticket's branch and a run is refused while it is, and says how to put the folder on main and what to do next; the user's change is left as it is", () => {
    const { c, asked, yes, ended } = changesHeld
    expect(asked.out).toContain("waits for your ruling")
    expect(yes.code, yes.out).toBe(0)
    expect(ended.code, ended.out).toBe(2)
    expect(ended.out).toContain(`The ticket ${c.ticket} no longer lies in the active lane on main, the branch it left: main holds its file no longer, so the ticket is withdrawn.`)
    expect(ended.out).toContain(`Its branch, ${branch(c)}, holds the work, and nothing of it reaches main.`)
    // What git names: its own words, which name the file; they differ among git's versions, so they are read in part.
    const gitSaid = new RegExp(`git would not put the folder on main, the branch the ticket left: ([\\s\\S]*?)\\. So the folder stays on ${branch(c).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}, and a run is refused while it is there\\. Once what git names is cleared, put the folder on main, git switch main\\.`).exec(ended.out)?.[1]
    expect(gitSaid, ended.out).toBeDefined()
    expect(gitSaid).toContain("would be overwritten")
    expect(gitSaid).toContain(OUTSIDE)
    expect(ended.out).toContain("Bring what you want of its work to main with git; for other work, start a run again.")
    expect(ended.out).not.toContain("checked out in another working tree")
    expect(changesHeld.on).toBe(branch(c))
    expect(changesHeld.cleanInFolder).toBe("")
    expect(changesHeld.outsideAfter).toBe("the user's change, not committed\n")
  })

  it("REQ-FLOW-003 step 1: once the user clears what git names and puts the folder on main, as that ending says, the next run is not refused for the folder's branch and does not take up the withdrawn ticket", () => {
    const { c, mainAt, next } = changesHeld
    expect(mainAt).toBe("main")
    expect(next.code, next.out).toBe(0)
    expect(next.out).not.toContain("which the framework made for the ticket")
    expect(next.out).not.toContain(`for the ticket ${c.ticket}`)
    expect(next.out).not.toContain(`The ticket ${c.ticket}`)
  })
})

describe("REQ-FLOW-004, REQ-FLOW-008: a session moves its ticket's file on main, or moves main", () => {
  it("REQ-FLOW-004 acceptance: a session moves its ticket's file to the done lane on main: the run waits for the user's ruling; after a no, and main put back to the commit it was on, the ticket is built to its end", () => {
    const o = movedBySession.get("done lane")
    if (o === undefined) throw new Error("the case did not run")
    expect(o.asked.code, o.asked.out).toBe(0)
    expect(o.asked.out).toContain("waits for your ruling")
    expect(o.asked.out).toContain(`- ${activeFile(o.c)} (removed on main)`)
    expect(o.asked.out).toContain(`- .ai-workspace/tickets/completed/${o.c.ticket}.md (added on main)`)
    expect(o.answered.code, o.answered.out).toBe(0)
    expect(o.done.code, o.done.out).toBe(0)
    expect(o.done.out).toContain(`The work on the ticket ${o.c.ticket} is done`)
  })

  it("REQ-FLOW-004 acceptance: a session moves main back by one commit: the run waits for the user's ruling; after a no, and main put back to the commit it was on, the ticket is built to its end", () => {
    const o = movedBySession.get("main back")
    if (o === undefined) throw new Error("the case did not run")
    expect(o.asked.code, o.asked.out).toBe(0)
    expect(o.asked.out).toContain("waits for your ruling")
    expect(o.asked.out).toContain(`- ${activeFile(o.c)} (removed on main)`)
    expect(o.answered.code, o.answered.out).toBe(0)
    expect(o.done.code, o.done.out).toBe(0)
    expect(o.done.out).toContain(`The work on the ticket ${o.c.ticket} is done`)
  })
})

describe("REQ-FLOW-004, REQ-ALG-010: between two runs, with no session's identities kept, nothing is asked", () => {
  it("REQ-FLOW-004 acceptance: the user withdraws the ticket and leaves the folder on main: nothing is asked on what changed, the runs go on as take_up gives, and show gives the ticket as withdrawn", () => {
    const o = between.get("withdrawn")
    if (o === undefined) throw new Error("the case did not run")
    expect(o.said.out).not.toContain("waits for your ruling")
    expect(o.said.out).not.toContain("which the framework made for the ticket")
    expect(o.said.out).not.toContain(`${o.c.ticket} no longer lies in the active lane`)
    expect(o.shown.out).toContain(`Withdrawn: ${o.c.ticket}`)
  })

  it("REQ-FLOW-004 acceptance: the user puts the ticket back and leaves the folder on main: nothing is asked on what changed, and the run pulls it again and goes on", () => {
    const o = between.get("put back")
    if (o === undefined) throw new Error("the case did not run")
    expect(o.said.code, o.said.out).toBe(0)
    expect(o.said.out).not.toContain("waits for your ruling")
    expect(o.said.out).toContain(`for the ticket ${o.c.ticket}`)
  })
})
