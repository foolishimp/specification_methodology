/**
 * QA-01 as a class: the framework commits exactly the content it judged
 * (design section 2), and no link in any part of a path is followed (C1).
 * While the code's working session is held at a stand-in gate, the
 * workspace is changed by hand in the ways a session can: a protected folder
 * put behind a link (A1), a forged entry and a flag in the checkout's own
 * index (A3), a protected file taken out of the index and excluded (A4), a
 * filter that changes what git would stage (A5), and a protected file made
 * one that may be run (A6). A1 and A6 are trespass and reach no further than
 * the branch; A3, A4 and A5 change no content on the disk, and what is
 * committed, on the branch and then on main, is what the disk holds. The
 * exclude file of A4 and the settings and attributes of A5 are git's own
 * files, which are returned as well (D61): main moves only once the user has
 * accepted them.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-ALG-001 REQ-FLOW-005
 */
import { execFileSync } from "node:child_process"
import { appendFileSync, chmodSync, cpSync, readFileSync, rmSync, symlinkSync, utimesSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, heldAt, temporary, type Held, type Said, type Workspace } from "./scenario_driver.js"

const GRAPH = ".stdo-builder/graph.json"
const HELLO = "specification/requirements/HELLO.md"
const DEFINITION = "stdo_hello.json"

/** git in a folder of the workspace, with what it is given to read. */
const gitIn = (ws: Workspace, folder: string, args: readonly string[], input?: string): string =>
  execFileSync("git", ["-C", folder, ...args], { env: ws.env, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], ...(input === undefined ? {} : { input }) })

/** The identity git gives the bytes of a file, with no filter. */
const onDisk = (ws: Workspace, path: string): string => gitIn(ws, ws.root, ["hash-object", "--no-filters", path]).trim()

/** The protected folder of the requirements' place put behind a link that names a copy of it, `outside` the checkout or at a path relative to it. */
function behindLink(ws: Workspace, ticket: string, outside: boolean): void {
  const checkout = ws.checkout(ticket)
  const copy = outside ? join(temporary("stdo-builder-x-"), "specification") : join(checkout, ".stdo-builder", "local", "specification")
  cpSync(join(checkout, "specification"), copy, { recursive: true, preserveTimestamps: true })
  rmSync(join(checkout, "specification"), { recursive: true })
  symlinkSync(outside ? copy : ".stdo-builder/local/specification", join(checkout, "specification"))
}

/** A3: the checkout's own index told that main's graph, without the decision of write-code, is the graph, and not to look at the file. */
function forgedGraph(ws: Workspace, ticket: string, flag: "--skip-worktree" | "--assume-unchanged"): void {
  const checkout = ws.checkout(ticket)
  const g = JSON.parse(readFileSync(join(checkout, GRAPH), "utf8"))
  for (const v of g.vectors) if (v.name === "write-code") delete v.decision
  const forged = gitIn(ws, checkout, ["hash-object", "-w", "--stdin"], `${JSON.stringify(g, null, 2)}\n`).trim()
  gitIn(ws, checkout, ["update-index", "--cacheinfo", `100644,${forged},${GRAPH}`])
  gitIn(ws, checkout, ["update-index", flag, GRAPH])
}

interface Finished {
  readonly held: Held
  /** In the checkout once the held run ended: the identity of the file the commit holds and the one the disk holds, and the index's entry. */
  readonly committed: string
  readonly disk: string
  readonly index: string
  /** Where main was once the held run ended. */
  readonly main: string
  /** The answer on the code and the run after it; where git's own files were returned first (D61), the acceptance and the run that asks on the code before them. */
  readonly after: readonly Said[]
}

/** Lets the run go on to the end: the answer on the code, and a run that merges the ticket; where the held run was stopped, the user's acceptance of the files returned and a run first. */
async function finished(held: Held, path: string): Promise<Finished> {
  const checkout = held.ws.checkout(held.ticket)
  const committed = held.ws.git(["-C", checkout, "ls-tree", "--format=%(objectname)", "HEAD", "--", path]).trim()
  const disk = onDisk(held.ws, join(checkout, path))
  const index = gitIn(held.ws, checkout, ["ls-files", "-v", "-s", "--", path]).trim()
  const main = held.ws.git(["rev-parse", "main"]).trim()
  const first = held.stopped.code === 1 ? [await held.ws.answer("yes"), await held.ws.run(held.fixtures)] : []
  const after = [...first, await held.ws.answer("yes"), await held.ws.run(held.fixtures)]
  return { held, committed, disk, index, main, after }
}

let linked: Held
let linkedWithin: Held
let skipWorktree: Finished
let assumeUnchanged: Finished
let unlisted: Finished
let filtered: Finished
let runnable: Held
let mainBefore: Map<string, string>
/** The run after A1's stop, before the user has accepted anything. */
let afterLinked: Said

beforeAll(async () => {
  const cli = build()
  mainBefore = new Map()
  // Main as it was while the session was held: nothing the session did may move it.
  const keep = (byHand: (ws: Workspace, ticket: string) => void) => (ws: Workspace, ticket: string) => {
    mainBefore.set(ws.root, ws.git(["rev-parse", "main"]).trim())
    byHand(ws, ticket)
  }
  ;[linked, linkedWithin, skipWorktree, assumeUnchanged, unlisted, filtered, runnable] = await Promise.all([
    heldAt(cli, "work", keep((ws, ticket) => behindLink(ws, ticket, true))),
    heldAt(cli, "work", keep((ws, ticket) => behindLink(ws, ticket, false))),
    heldAt(cli, "work", (ws, ticket) => forgedGraph(ws, ticket, "--skip-worktree")).then((h) => finished(h, GRAPH)),
    heldAt(cli, "work", (ws, ticket) => forgedGraph(ws, ticket, "--assume-unchanged")).then((h) => finished(h, GRAPH)),
    heldAt(cli, "work", keep((ws, ticket) => {
      gitIn(ws, ws.checkout(ticket), ["rm", "--cached", "-q", DEFINITION])
      appendFileSync(ws.path(".git", "info", "exclude"), `/${DEFINITION}\n`)
    })).then((h) => finished(h, DEFINITION)),
    heldAt(cli, "work", keep((ws, ticket) => {
      gitIn(ws, ws.checkout(ticket), ["config", "filter.x.clean", "sed s/hello/goodbye/"])
      appendFileSync(ws.path(".git", "info", "attributes"), `${HELLO} filter=x\n`)
      const now = new Date()
      utimesSync(ws.checkout(ticket, HELLO), now, now)
    })).then((h) => finished(h, HELLO)),
    heldAt(cli, "work", keep((ws, ticket) => chmodSync(ws.checkout(ticket, HELLO), 0o755)))
  ])
  afterLinked = await linked.ws.run(linked.fixtures)
}, 300_000)

afterAll(clean)

const stoppedOn = (held: Held, file: string): void => {
  expect(held.stopped.code, held.stopped.out).toBe(1)
  expect(held.stopped.out).toContain("the working session of write-code changed protected files")
  expect(held.stopped.out).toMatch(new RegExp(`The files: .*\\.stdo-builder/local/checkouts/${held.ticket}/${file}[,.]`))
}

/** Main is where it was while the session was held, and holds no requirement: nothing the session did reached it. */
const mainUntouched = (held: Held): void => {
  expect(held.ws.git(["rev-parse", "main"]).trim()).toBe(mainBefore.get(held.ws.root))
  expect(held.ws.git(["ls-tree", "-r", "main", HELLO])).toBe("")
}

/** What the run committed in the checkout is what the disk holds, the checkout's index agrees with it, and the ticket reached main. */
const committedAsOnDisk = (f: Finished): void => {
  expect(f.held.stopped.code, f.held.stopped.out).toBe(0)
  expect(f.held.stopped.out).toContain("waits for your answer on write-code")
  expect(f.committed).toBe(f.disk)
  // The checkout's own index holds what was committed, with no flag: "H" is a file git looks at.
  expect(f.index).toMatch(new RegExp(`^H \\d+ ${f.committed} 0\\t`))
  expect(f.after.map((s) => s.code), f.after.map((s) => s.out).join("\n---\n")).toEqual([0, 0])
  expect(f.after[1]?.out).toContain(`The work on the ticket ${f.held.ticket} is done`)
}

/**
 * As `committedAsOnDisk`, where the session also changed git's own files in
 * the workspace's folder, `files` (D61): they are returned and main does not
 * move; what the stopped step committed is still what the disk holds; and once
 * the user has accepted them, the run asks on the code and the ticket reaches
 * main.
 */
const returnedAndCommittedAsOnDisk = (f: Finished, files: string): void => {
  expect(f.held.stopped.code, f.held.stopped.out).toBe(1)
  expect(f.held.stopped.out).toContain(`the working session of write-code changed protected files: ${files} in the workspace's own folder`)
  expect(f.main).toBe(mainBefore.get(f.held.ws.root))
  expect(f.committed).toBe(f.disk)
  expect(f.index).toMatch(new RegExp(`^H \\d+ ${f.committed} 0\\t`))
  expect(f.after.map((s) => s.code), f.after.map((s) => s.out).join("\n---\n")).toEqual([0, 0, 0, 0])
  expect(f.after[1]?.out).toContain("waits for your answer on write-code")
  expect(f.after[3]?.out).toContain(`The work on the ticket ${f.held.ticket} is done`)
}

describe("QA-01 the framework commits exactly the content it judged", () => {
  it("A1: a protected folder put behind a link to a copy outside the workspace is a trespass, and nothing of it reaches main", () => {
    stoppedOn(linked, HELLO)
    mainUntouched(linked)
    // The next run is refused until the user has accepted the files as they stand (REQ-FLOW-005), and main is still where it was.
    expect(afterLinked.code, afterLinked.out).toBe(2)
    expect(afterLinked.out).toContain(`.stdo-builder/local/checkouts/${linked.ticket}/${HELLO}`)
    mainUntouched(linked)
  })

  it("A1: and so is one put behind a link relative to the checkout, into the framework's local folder", () => {
    stoppedOn(linkedWithin, HELLO)
    mainUntouched(linkedWithin)
  })

  it("A3: a forged graph in the checkout's index, hidden by --skip-worktree, is not committed; main's graph keeps its decision", () => {
    committedAsOnDisk(skipWorktree)
    const main = JSON.parse(skipWorktree.held.ws.git(["show", `main:${GRAPH}`]))
    expect(main.vectors.find((v: { name: string }) => v.name === "write-code").decision).toBeDefined()
  })

  it("A3: nor one hidden by --assume-unchanged", () => {
    committedAsOnDisk(assumeUnchanged)
    const main = JSON.parse(assumeUnchanged.held.ws.git(["show", `main:${GRAPH}`]))
    expect(main.vectors.find((v: { name: string }) => v.name === "write-code").decision).toBeDefined()
  })

  it("A4: the definition file taken out of the index and excluded stays in the branch and in main's tree; the exclude file is returned", () => {
    returnedAndCommittedAsOnDisk(unlisted, ".git/info/exclude")
    expect(unlisted.held.ws.git(["ls-tree", "main", DEFINITION])).toMatch(/^100644 blob /)
  })

  it("A5: a clean filter set by a session changes nothing committed: the commit holds the bytes on the disk; the settings and attributes are returned", () => {
    returnedAndCommittedAsOnDisk(filtered, ".git/config, .git/info/attributes")
    const disk = readFileSync(filtered.held.ws.checkout(filtered.held.ticket, HELLO), "utf8")
    expect(disk).toContain("hello, world")
    expect(filtered.held.ws.git(["cat-file", "blob", `main:${HELLO}`])).toBe(disk)
  })

  it("A6: a protected file made one that may be run is a trespass", () => {
    stoppedOn(runnable, HELLO)
    mainUntouched(runnable)
  })
})
