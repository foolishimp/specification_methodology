/**
 * A run says what it commits as the user's change by hand, and on which
 * branch, before it says anything else (REQ-FLOW-003 step 1, REQ-FLOW-007,
 * REQ-PARAM-001; the ticket 261126-021425-37e0). Every session is started by
 * the agent's command as a process of its own, the fixture agent of
 * `script_agent.ts`, which writes S1's fixtures; each workspace is a
 * repository of its own under the system's temporary folder, and every git
 * command is given there alone. Each case is a workspace of its own, run side
 * by side.
 *
 * - While a ticket is active, the user adds a file, changes one and removes
 *   one, and starts a run: its first words name the ticket's branch and the
 *   three files, each as added, changed or removed, and the commit holds those
 *   three and no other; the event log's entry for that commit holds how many
 *   files it holds, and no file's name or content. The run after a ticket is
 *   written names the ticket's file, which the ticket command leaves
 *   uncommitted. Then nothing lies uncommitted, and the run says nothing of a
 *   commit by hand, and makes none.
 * - The same three while no ticket is active: the words name main, the
 *   branch the folder is on.
 * - More files than a run may name: the words name that many, and say how
 *   many there are.
 * - A folder that was under no git and holds `.env` is set up, and a run is
 *   started: the run's first words name `.env` among the files it committed.
 * - A run that commits by hand and is then cut off says so first, before the
 *   words of its cut: where its session is not over, since the table of
 *   processes cannot be read when it returns, through the `ps` of
 *   `script_agent.ts` put first on the framework's path; and where it
 *   receives the interrupt signal while its session works.
 * - Git refuses what follows once the commit has moved the branch, through a
 *   `git` put first on the framework's path that passes every call to git and
 *   refuses the next one once: inside a larger repository, the staging of the
 *   folder in its own index, while the index's lock is held, as another
 *   process of git's would hold it; and at the repository's top, the end of a
 *   merge in progress that the commit completes. The run ends refused on
 *   git's refusal, and its first words name the commit; the log notes it.
 *
 * Where the commit completes a merge in progress, the words say so:
 * `merge.scenario.test.ts`, at the repository's top, and
 * `one_folder_cases.scenario.test.ts`, inside a larger repository, where the
 * file outside the folder is named from the repository's top.
 *
 * @uses C14
 * @is REQ-VERIFY-002 REQ-FLOW-001 REQ-FLOW-003 REQ-FLOW-007 REQ-PARAM-001
 */
import { execFileSync } from "node:child_process"
import { chmodSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { BY_HAND } from "../src/flows/commit.js"
import { fixtureAgent, killAll, scriptAgent, type Agent } from "./script_agent.js"
import { build, clean, S1_FIXTURES, S1_TICKET, temporary, until, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

/** The words that say a run committed what lay uncommitted as the user's change by hand. */
const SAID = "as your change by hand"
/** As many things as a run names (REQ-PARAM-001). */
const NAMED = 20
const USER = ["-c", "user.name=User", "-c", "user.email=user@example.com"]
const NEW = "NEW.md"
const NEW_TEXT = "a file the user added, whose words no log holds\n"

/** The run's first line. */
const first = (said: Said): string => said.out.split("\n")[0] ?? ""
/** The commits on `line` since `from`, oldest first, whose message is the one of the user's change by hand alone. */
const byHandSince = (ws: Workspace, from: string, line: string): readonly string[] =>
  ws.git(["log", "--reverse", "--format=%H", "--fixed-strings", `--grep=${BY_HAND}`, `${from}..${line}`]).split("\n").filter((l) => l !== "")
/** What a commit holds, as git names each file: `A`, `M` or `D` and its path. */
const heldIn = (ws: Workspace, commit: string): readonly string[] =>
  ws.git(["show", "--no-renames", "--name-status", "--format=", commit]).split("\n").filter((l) => l !== "").map((l) => l.replace(/\t/, " ")).sort()
/** Whether nothing lies uncommitted in the workspace's folder that git does not ignore. */
const clear = (ws: Workspace): boolean => ws.git(["status", "--porcelain"]).trim() === ""

/** The user's three changes by hand: a file added, one changed and one removed. */
const threeByHand = (ws: Workspace): void => {
  writeFileSync(ws.path(NEW), NEW_TEXT)
  writeFileSync(ws.path("AGENTS.md"), `${ws.read("AGENTS.md") ?? ""}A line the user added.\n`)
  rmSync(ws.path("CLAUDE.md"))
}
const THREE = [`A ${NEW}`, "D CLAUDE.md", "M AGENTS.md"]

/** The words the `git` of `refusingOnce` gives where it refuses a call that is not a staging. */
const ONCE = "fatal: refused once, after the branch was moved"

/**
 * A folder holding a `git`, to put first on the framework's path: it passes
 * every call to the git the user's path finds, and refuses, once, the call that
 * follows the move of a branch to the commit of the user's change by hand.
 * Where that call stages (`add`), it holds the index's lock of the repository
 * at the workspace's top while git stages, as another process of git's would,
 * so git refuses in its own words; any other it refuses with `ONCE`.
 */
const refusingOnce = (ws: Workspace): string => {
  const real = execFileSync("/bin/sh", ["-c", "command -v git"], { env: ws.env, encoding: "utf8" }).trim()
  const bin = temporary("stdo-builder-git-once-")
  const moved = join(bin, "moved")
  const lock = join(ws.top, ".git", "index.lock")
  write(join(bin, "git"), [
    "#!/bin/sh",
    `if [ -e "${moved}" ]; then`,
    `  rm -f "${moved}"`,
    `  case " $* " in`,
    `    *" add "*) : > "${lock}"; "${real}" "$@"; code=$?; rm -f "${lock}"; exit $code ;;`,
    `    *) echo "${ONCE}" >&2; exit 128 ;;`,
    "  esac",
    "fi",
    `"${real}" "$@"`,
    "code=$?",
    `case "$*" in *update-ref*"commit: ${BY_HAND}"*) [ $code -eq 0 ] && : > "${moved}" ;; esac`,
    "exit $code",
    ""
  ].join("\n"))
  chmodSync(join(bin, "git"), 0o755)
  return bin
}

/** A run with the folder `bin` first on the path, which is then as it was. */
const runWith = async (ws: Workspace, bin: string): Promise<Said> => {
  const path = ws.env.PATH
  ws.env.PATH = `${bin}:${path ?? ""}`
  try {
    return await ws.run("")
  } finally {
    ws.env.PATH = path
  }
}

/** A product set up in a new folder, the fixture agent named, and the user's settings committed by the user, so nothing lies uncommitted. */
async function setUp(cli: string): Promise<Workspace> {
  const ws = new Workspace(cli)
  await ws.setup()
  fixtureAgent(ws, S1_FIXTURES)
  ws.git([...USER, "commit", "-qam", "the user names the agent"])
  return ws
}

let active: { ws: Workspace; ticket: string; written: Said; ran: Said; tipBefore: string; log: readonly LogEntry[]; logText: string; nothing: Said; tipNothing: string; clearBefore: boolean }
let none: { ws: Workspace; ran: Said; tipBefore: string }
let many: { ws: Workspace; ran: Said; tipBefore: string }
let unversioned: { ws: Workspace; ran: Said; log: readonly LogEntry[]; logText: string }
let notOver: { ws: Workspace; ticket: string; ran: Said; tipBefore: string }
let interrupted: { ws: Workspace; ticket: string; ran: Said; tipBefore: string }
let staging: { ws: Workspace; ran: Said; tipBefore: string; log: readonly LogEntry[]; again: Said; tipAgain: string }
let quitting: { ws: Workspace; ran: Said; tipBefore: string; side: string; log: readonly LogEntry[] }
const agents: Agent[] = []
/** The file the user adds on a branch of their own and merges, with no commit. */
const SIDE = "SIDE.md"
/** The session after the induction's yes, where the interrupt signal finds the run at work. */
const AT = "write-specification.work"
/** The words of a run cut off with its session not over (REQ-FLOW-005). */
const NOT_OVER = "its working session is not over"

beforeAll(async () => {
  const cli = build()
  await Promise.all([
    (async () => {
      const ws = await setUp(cli)
      const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
      const written = await ws.run("")
      expect(written.out).toContain("waits for your answer on induct-ticket")
      await ws.answer("yes")
      expect(clear(ws)).toBe(true)
      const tipBefore = ws.git(["rev-parse", `stdo/${ticket}`]).trim()
      threeByHand(ws)
      const from = ws.log().length
      const ran = await ws.run("")
      const log = ws.log().slice(from)
      const logText = ws.read(".stdo-builder", "local", "events.log") ?? ""
      // Then the user answers, and nothing lies uncommitted.
      await ws.answer("yes")
      const clearBefore = clear(ws)
      const tipNothing = ws.git(["rev-parse", `stdo/${ticket}`]).trim()
      const nothing = await ws.run("")
      active = { ws, ticket, written, ran, tipBefore, log, logText, nothing, tipNothing, clearBefore }
    })(),
    (async () => {
      const ws = await setUp(cli)
      const tipBefore = ws.git(["rev-parse", "main"]).trim()
      threeByHand(ws)
      none = { ws, ran: await ws.run(""), tipBefore }
    })(),
    (async () => {
      const ws = await setUp(cli)
      const tipBefore = ws.git(["rev-parse", "main"]).trim()
      for (let i = 1; i <= NAMED + 5; i++) write(ws.path("many", `f${String(i).padStart(2, "0")}.md`), `file ${i}\n`)
      many = { ws, ran: await ws.run(""), tipBefore }
    })(),
    (async () => {
      // A folder under no git, holding what a product of the user's holds; set up, then a run started.
      const ws = new Workspace(cli)
      write(ws.path(".env"), "SECRET_TOKEN=never-in-the-log\n")
      write(ws.path("node_modules", "dep", "index.js"), "module.exports = 1\n")
      write(ws.path("src", "index.js"), "console.log('hello')\n")
      write(ws.path("README.md"), "# A product of the user's\n")
      await ws.setup()
      fixtureAgent(ws, S1_FIXTURES)
      const from = ws.log().length
      const ran = await ws.run("")
      unversioned = { ws, ran, log: ws.log().slice(from), logText: ws.read(".stdo-builder", "local", "events.log") ?? "" }
    })(),
    (async () => {
      // The script agent named and committed, a ticket written and a file added: the run commits both by hand, and its session then cannot be found over.
      const ws = new Workspace(cli)
      await ws.setup()
      const agent = scriptAgent(ws, true)
      agents.push(agent)
      ws.git([...USER, "commit", "-qam", "the user names the agent"])
      const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
      writeFileSync(ws.path(NEW), NEW_TEXT)
      const tipBefore = ws.git(["rev-parse", "main"]).trim()
      ws.env.PATH = `${agent.bin}:${ws.env.PATH ?? ""}`
      agent.does("unread,fail")
      notOver = { ws, ticket, ran: await ws.run(""), tipBefore }
    })(),
    (async () => {
      // The induction answered; a file added; the run commits it by hand and is sent the interrupt signal while the next session works.
      const ws = new Workspace(cli)
      await ws.setup()
      const agent = fixtureAgent(ws, S1_FIXTURES)
      ws.git([...USER, "commit", "-qam", "the user names the agent"])
      const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
      expect((await ws.run("")).out).toContain("waits for your answer on induct-ticket")
      await ws.answer("yes")
      const tipBefore = ws.git(["rev-parse", `stdo/${ticket}`]).trim()
      writeFileSync(ws.path(NEW), NEW_TEXT)
      agent.gate(AT)
      const running = ws.start(["run", ws.root])
      await until(() => agent.waiting(AT), 60)
      process.kill(running.pid, "SIGINT")
      interrupted = { ws, ticket, ran: await running.ended, tipBefore }
    })(),
    (async () => {
      // A workspace at `product/` inside a larger repository of the user's, no ticket active; the user adds a file. Git refuses the staging in the folder's own index that follows the commit by hand; then a run is started with git as it is.
      const ws = new Workspace(cli, undefined, ["product"])
      const top = (args: readonly string[]): string => execFileSync("git", ["-C", ws.top, ...USER, ...args], { env: ws.env, encoding: "utf8" })
      top(["init", "-q", "-b", "main"])
      write(join(ws.top, "notes.txt"), "the user's notes\n")
      top(["add", "-A"])
      top(["commit", "-qm", "the repository's own file"])
      mkdirSync(ws.root, { recursive: true })
      await ws.setup()
      fixtureAgent(ws, S1_FIXTURES)
      ws.git([...USER, "commit", "-qam", "the user names the agent"])
      writeFileSync(ws.path(NEW), NEW_TEXT)
      const tipBefore = ws.git(["rev-parse", "main"]).trim()
      const from = ws.log().length
      const ran = await runWith(ws, refusingOnce(ws))
      const log = ws.log().slice(from)
      const tipAgain = ws.git(["rev-parse", "main"]).trim()
      staging = { ws, ran, tipBefore, log, again: await ws.run(""), tipAgain }
    })(),
    (async () => {
      // At the repository's top, no ticket active: the user merges a branch of their own that adds a file, and commits nothing. Git refuses the end of that merge, which follows the commit by hand that completes it.
      const ws = await setUp(cli)
      ws.git(["switch", "-qc", "side"])
      writeFileSync(ws.path(SIDE), "a file the user added on a branch of their own\n")
      ws.git(["add", SIDE])
      ws.git([...USER, "commit", "-qm", "the user's file on side"])
      ws.git(["switch", "-q", "main"])
      ws.git(["merge", "-q", "--no-commit", "--no-ff", "side"])
      const tipBefore = ws.git(["rev-parse", "main"]).trim()
      const from = ws.log().length
      const ran = await runWith(ws, refusingOnce(ws))
      quitting = { ws, ran, tipBefore, side: ws.git(["rev-parse", "side"]).trim(), log: ws.log().slice(from) }
    })()
  ])
}, 600_000)

afterAll(() => {
  for (const a of agents) killAll([...a.agents(), ...a.further(), ...a.chain()])
  clean()
})

describe("REQ-FLOW-003 step 1: while a ticket is active, the user adds a file, changes one and removes one, and starts a run", () => {
  it("the run's first words say it committed them as the user's change by hand, on the ticket's branch, and how many files", () => {
    const line = first(active.ran)
    expect(line, active.ran.out).toContain(SAID)
    expect(line).toContain(`stdo/${active.ticket}`)
    expect(line).toContain("3 files")
  })

  it("they name each of the three by its path in the workspace's folder, as added, changed or removed", () => {
    const line = first(active.ran)
    for (const named of [`${NEW} (added)`, "AGENTS.md (changed)", "CLAUDE.md (removed)"]) expect(line, active.ran.out).toContain(named)
  })

  it("the commit holds those three files and no other, on the ticket's branch", () => {
    const commits = byHandSince(active.ws, active.tipBefore, `stdo/${active.ticket}`)
    expect(commits).toHaveLength(1)
    expect(heldIn(active.ws, commits[0] ?? "")).toEqual(THREE)
  })

  it("REQ-FLOW-007: the event log's entry for that commit says so and holds how many files it holds, and the name and content of none", () => {
    const commit = byHandSince(active.ws, active.tipBefore, `stdo/${active.ticket}`)[0] ?? ""
    const entry = active.log.find((e) => e.event === "commit made" && e.commit === commit)
    expect(entry, JSON.stringify(active.log)).toBeDefined()
    expect(entry?.why).toContain("the user")
    expect(entry?.held).toBe(3)
    expect(entry?.files).toBeUndefined()
    const line = active.logText.split("\n").find((l) => l.includes(commit)) ?? ""
    for (const word of [NEW, "CLAUDE.md", "AGENTS.md", NEW_TEXT.trim(), "A line the user added"]) expect(line, line).not.toContain(word)
    expect(active.logText).not.toContain(NEW_TEXT.trim())
  })

  it("the run after a ticket is written names the ticket's file, which the ticket command left uncommitted, committed on main", () => {
    const line = first(active.written)
    expect(line, active.written.out).toContain(SAID)
    expect(line).toContain("main")
    expect(line).toContain(`.ai-workspace/tickets/backlog/${active.ticket}.md (added)`)
  })
})

describe("REQ-FLOW-003 step 1: nothing lies uncommitted in the folder", () => {
  it("the run says nothing of a commit of the user's change by hand, and makes none", () => {
    expect(active.clearBefore).toBe(true)
    expect(active.nothing.out).not.toContain(SAID)
    expect(active.nothing.out).not.toContain("by hand")
    expect(byHandSince(active.ws, active.tipNothing, `stdo/${active.ticket}`)).toEqual([])
  })
})

describe("REQ-FLOW-003 step 1: the same three while no ticket is active", () => {
  it("the run's first words name main, the branch the folder is on, and the three files, each as added, changed or removed", () => {
    const line = first(none.ran)
    expect(line, none.ran.out).toContain(SAID)
    expect(line).toContain("main")
    expect(line).not.toContain("stdo/")
    expect(line).toContain("3 files")
    for (const named of [`${NEW} (added)`, "AGENTS.md (changed)", "CLAUDE.md (removed)"]) expect(line).toContain(named)
  })

  it("the commit is on main and holds those three files and no other", () => {
    const commits = byHandSince(none.ws, none.tipBefore, "main")
    expect(commits).toHaveLength(1)
    expect(heldIn(none.ws, commits[0] ?? "")).toEqual(THREE)
  })
})

describe("REQ-FLOW-003 step 1, REQ-PARAM-001: more files lie uncommitted than a run may name", () => {
  it("the words name as many as a run may name, and say how many there are", () => {
    const line = first(many.ran)
    expect(line, many.ran.out).toContain(SAID)
    expect(line).toContain(`${NAMED + 5} files`)
    const named = [...line.matchAll(/many\/f\d\d\.md \(added\)/g)]
    expect(named).toHaveLength(NAMED)
    expect(line).toContain(`${NAMED} named of ${NAMED + 5}`)
  })

  it("the commit holds every one of them", () => {
    const commits = byHandSince(many.ws, many.tipBefore, "main")
    expect(commits).toHaveLength(1)
    expect(heldIn(many.ws, commits[0] ?? "")).toHaveLength(NAMED + 5)
  })
})

describe("REQ-FLOW-003 step 1, REQ-FLOW-001: a folder that was under no git and holds .env is set up, and a run is started", () => {
  it("the run's first words name .env among the files it committed as the user's change by hand, on main", () => {
    const line = first(unversioned.ran)
    expect(line, unversioned.ran.out).toContain(SAID)
    expect(line).toContain("main")
    for (const named of [".env (added)", "README.md (added)", "node_modules/dep/index.js (added)", "src/index.js (added)"]) expect(line).toContain(named)
    expect(unversioned.ws.git(["show", "main:.env"])).toBe("SECRET_TOKEN=never-in-the-log\n")
  })

  it("REQ-FLOW-007: the event log holds no file's content", () => {
    expect(unversioned.logText).not.toContain("never-in-the-log")
    const entry = unversioned.log.find((e) => e.event === "commit made" && e.held !== undefined)
    expect(entry?.held).toBeGreaterThanOrEqual(4)
  })
})

describe("REQ-FLOW-003 step 1: a run commits by hand, and its session is then not over", () => {
  it("the run is cut off, and its first words say what it committed by hand, on main, before the words of its cut", () => {
    const { ran, ticket } = notOver
    expect(ran.code, ran.out).toBe(1)
    const line = first(ran)
    expect(line, ran.out).toContain(SAID)
    expect(line).toContain("on the branch main")
    expect(line).toContain("2 files")
    for (const named of [`${NEW} (added)`, `.ai-workspace/tickets/backlog/${ticket}.md (added)`]) expect(line).toContain(named)
    expect(line).not.toContain(NOT_OVER)
    expect(ran.out.indexOf(NOT_OVER), ran.out).toBeGreaterThan(ran.out.indexOf(SAID))
  })

  it("the commit it names holds those two files and no other, on main", () => {
    const commits = byHandSince(notOver.ws, notOver.tipBefore, "main")
    expect(commits).toHaveLength(1)
    expect(heldIn(notOver.ws, commits[0] ?? "")).toEqual([`A .ai-workspace/tickets/backlog/${notOver.ticket}.md`, `A ${NEW}`])
  })
})

describe("REQ-FLOW-003 step 1: a run commits by hand, and receives the interrupt signal while its session works", () => {
  it("the run is cut off, and its first words say what it committed by hand, on the ticket's branch", () => {
    const { ran, ticket } = interrupted
    expect(ran.code, ran.out).toBe(130)
    const line = first(ran)
    expect(line, ran.out).toContain(SAID)
    expect(line).toContain(`on the branch stdo/${ticket}`)
    expect(line).toContain(`1 file, ${NEW} (added)`)
  })

  it("the commit it names holds that file and no other, on the ticket's branch", () => {
    const commits = byHandSince(interrupted.ws, interrupted.tipBefore, `stdo/${interrupted.ticket}`)
    expect(commits).toHaveLength(1)
    expect(heldIn(interrupted.ws, commits[0] ?? "")).toEqual([`A ${NEW}`])
  })
})

/** The entry `commit made` of a commit, and where it lies in the log; then where `run ended` lies. */
const notedIn = (log: readonly LogEntry[], commit: string): { readonly at: number; readonly entry?: LogEntry; readonly ended: number } => {
  const at = log.findIndex((e) => e.event === "commit made" && e.commit === commit)
  return { at, ...(at < 0 ? {} : { entry: log[at] }), ended: log.findIndex((e) => e.event === "run ended") }
}

describe("REQ-FLOW-003 step 1, REQ-FLOW-007: inside a larger repository, git refuses the staging in the folder's own index that follows the commit by hand, once the branch is moved", () => {
  it("the run ends refused on git's refusal, and its first words say what it committed by hand, on main, before git's words", () => {
    const { ran } = staging
    expect(ran.code, ran.out).toBe(2)
    const line = first(ran)
    expect(line, ran.out).toContain(SAID)
    expect(line).toContain("on the branch main")
    expect(line).toContain(`1 file, ${NEW} (added)`)
    expect(line).not.toContain("index.lock")
    expect(ran.out).toContain("git refused")
    expect(ran.out.indexOf("index.lock"), ran.out).toBeGreaterThan(ran.out.indexOf(SAID))
  })

  it("the commit it names is on main, and holds that file and no other, by its path from the repository's top", () => {
    const commits = byHandSince(staging.ws, staging.tipBefore, "main")
    expect(commits).toHaveLength(1)
    expect(heldIn(staging.ws, commits[0] ?? "")).toEqual([`A product/${NEW}`])
  })

  it("the event log notes that commit with how many files it holds and the name of none, before the run's ending", () => {
    const commit = byHandSince(staging.ws, staging.tipBefore, "main")[0] ?? ""
    const { at, entry, ended } = notedIn(staging.log, commit)
    expect(entry, JSON.stringify(staging.log)).toBeDefined()
    expect(entry?.held).toBe(1)
    expect(entry?.files).toBeUndefined()
    expect(ended).toBeGreaterThan(at)
    expect(staging.log[ended]?.ending).toBe("refused")
  })

  it("the next run, with git as it is, makes no second commit of the user's change by hand, and says nothing of one", () => {
    expect(staging.again.out).not.toContain(SAID)
    expect(byHandSince(staging.ws, staging.tipAgain, "main")).toEqual([])
  })
})

describe("REQ-FLOW-003 step 1, REQ-FLOW-007: at the repository's top, git refuses the end of the merge that the commit by hand completes, once the branch is moved", () => {
  it("the run ends refused on git's refusal, and its first words say what it committed by hand, on main, and that it completes the merge", () => {
    const { ran } = quitting
    expect(ran.code, ran.out).toBe(2)
    const line = first(ran)
    expect(line, ran.out).toContain(SAID)
    expect(line).toContain("on the branch main, completing the merge that was in progress")
    expect(line).toContain(`1 file, ${SIDE} (added)`)
    expect(ran.out.indexOf(ONCE), ran.out).toBeGreaterThan(ran.out.indexOf(SAID))
  })

  it("the commit it names is on main, with the user's branch as its second parent, and adds that file and no other", () => {
    const commits = byHandSince(quitting.ws, quitting.tipBefore, "main")
    expect(commits).toHaveLength(1)
    const commit = commits[0] ?? ""
    expect(quitting.ws.git(["rev-list", "--parents", "-n", "1", commit]).trim().split(" ").slice(1)).toEqual([quitting.tipBefore, quitting.side])
    expect(quitting.ws.git(["diff-tree", "-r", "--no-renames", "--name-status", quitting.tipBefore, commit]).trim().replace(/\t/, " ")).toBe(`A ${SIDE}`)
  })

  it("the event log notes that commit with how many files it holds, before the run's ending", () => {
    const commit = byHandSince(quitting.ws, quitting.tipBefore, "main")[0] ?? ""
    const { at, entry, ended } = notedIn(quitting.log, commit)
    expect(entry, JSON.stringify(quitting.log)).toBeDefined()
    expect(entry?.held).toBe(1)
    expect(ended).toBeGreaterThan(at)
    expect(quitting.log[ended]?.ending).toBe("refused")
  })
})
