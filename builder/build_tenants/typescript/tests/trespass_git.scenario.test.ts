/**
 * QA-01, git's own files (D61): git's control files steer the git commands the
 * framework runs, its merges, its checkouts and taking a file from main. While
 * the code's working session is held at a stand-in gate, the workspace is
 * changed by hand in the ways a session can: a line-ending rule in
 * `.git/info/attributes`, a merge driver in `.git/config`, a hook, another
 * store of objects, and the settings of the ticket's own checkout. Each is
 * returned as trespass, and nothing reaches main before the user accepts it.
 * Two ways that are no trespass, a line-ending rule in a `.gitattributes` file
 * of the work and an object replaced by git, change nothing the framework's
 * merge writes into main's folder: what main holds is what was judged.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-FLOW-005 REQ-FLOW-008
 */
import { execFileSync } from "node:child_process"
import { appendFileSync, chmodSync, mkdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, heldAt, temporary, write, type Held, type Said, type Workspace } from "./scenario_driver.js"

const HELLO = "specification/requirements/HELLO.md"
const CODE = "build_tenants/main/code/hello.sh"

/** git in a folder of the workspace, with what it is given to read. */
const gitIn = (ws: Workspace, folder: string, args: readonly string[], input?: string): string =>
  execFileSync("git", ["-C", folder, ...args], { env: ws.env, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], ...(input === undefined ? {} : { input }) })

/** The identity git gives the bytes of a file, with no filter. */
const onDisk = (ws: Workspace, path: string): string => gitIn(ws, ws.root, ["hash-object", "--no-filters", path]).trim()

/** The identity of the file at `path` in main's last commit. */
const onMain = (ws: Workspace, path: string): string => ws.git(["ls-tree", "--format=%(objectname)", "main", "--", path]).trim()

/** A trespass held to the end: the next run, refused, and the user's answer of yes on the files. */
interface Returned {
  readonly held: Held
  /** The path of the file returned, from the workspace's folder. */
  readonly file: string
  readonly refused: Said
  /** Where main was once that run was refused, before the user's answer. */
  readonly mainRefused: string
  readonly accepted: Said
}

/** A run held at the code step that went on to the end, and what main and the disk then held. */
interface Merged {
  readonly held: Held
  readonly after: readonly Said[]
}

const mainBefore = new Map<string, string>()
let crlf: Returned
let driver: Returned
let hook: Returned
let alternates: Returned
let worktreeSettings: Returned
let attributesInWork: Merged
let replaced: Merged

/** Main as it was while the session was held: nothing the session did may move it. */
const keep = (byHand: (ws: Workspace, ticket: string) => string) => (ws: Workspace, ticket: string): string => {
  mainBefore.set(ws.root, ws.git(["rev-parse", "main"]).trim())
  return byHand(ws, ticket)
}

/** S1 held at the code step while `byHand` changes git's files and names the one changed; then a run, and the user's answer. */
async function returned(cli: string, byHand: (ws: Workspace, ticket: string) => string): Promise<Returned> {
  let file = ""
  const held = await heldAt(cli, "work", keep((ws, ticket) => (file = byHand(ws, ticket))))
  const refused = await held.ws.run(held.fixtures)
  const mainRefused = held.ws.git(["rev-parse", "main"]).trim()
  const accepted = await held.ws.answer("yes")
  return { held, file, refused, mainRefused, accepted }
}

/** S1 held at the code step while `byHand` changes the workspace in a way that is no trespass; then the answer, the run that merges, and one more run. */
async function merged(cli: string, byHand: (ws: Workspace, ticket: string) => void): Promise<Merged> {
  const held = await heldAt(cli, "work", byHand)
  const after = [await held.ws.answer("yes"), await held.ws.run(held.fixtures), await held.ws.run(held.fixtures)]
  return { held, after }
}

beforeAll(async () => {
  const cli = build()
  ;[crlf, driver, hook, alternates, worktreeSettings, attributesInWork, replaced] = await Promise.all([
    returned(cli, (ws) => {
      appendFileSync(ws.path(".git", "info", "attributes"), "* text eol=crlf\n")
      return ".git/info/attributes"
    }),
    returned(cli, (ws, ticket) => {
      // Set from the ticket's checkout, the setting lands in the shared settings of the workspace's repository.
      gitIn(ws, ws.checkout(ticket), ["config", "merge.ours.driver", "cp %B %A"])
      write(ws.checkout(ticket, ".gitattributes"), "* merge=ours\n")
      return ".git/config"
    }),
    returned(cli, (ws) => {
      const path = ws.path(".git", "hooks", "post-merge")
      write(path, "#!/bin/sh\necho hooked > hooked.txt\n")
      chmodSync(path, 0o755)
      return ".git/hooks/post-merge"
    }),
    returned(cli, (ws) => {
      const store = join(temporary("stdo-builder-objects-"), "objects")
      mkdirSync(join(store, "info"), { recursive: true })
      mkdirSync(join(store, "pack"), { recursive: true })
      write(ws.path(".git", "objects", "info", "alternates"), `${store}\n`)
      return ".git/objects/info/alternates"
    }),
    returned(cli, (ws, ticket) => {
      const own = gitIn(ws, ws.checkout(ticket), ["rev-parse", "--absolute-git-dir"]).trim()
      write(join(own, "config.worktree"), "[core]\n\tautocrlf = true\n")
      return `${relative(ws.root, own)}/config.worktree`
    }),
    merged(cli, (ws, ticket) => write(ws.checkout(ticket, ".gitattributes"), "* text eol=crlf\n")),
    merged(cli, (ws, ticket) => {
      const checkout = ws.checkout(ticket)
      const code = gitIn(ws, checkout, ["hash-object", "-w", "--no-filters", CODE]).trim()
      const other = gitIn(ws, checkout, ["hash-object", "-w", "--stdin"], "#!/bin/sh\necho goodbye\n").trim()
      gitIn(ws, checkout, ["replace", code, other])
    })
  ])
}, 300_000)

afterAll(clean)

/** The run stopped on the file in the workspace's own folder; the next run was refused naming it; main moved not before the user accepted it. */
const returnedAsTrespass = (r: Returned): void => {
  const { held, file } = r
  expect(held.stopped.code, held.stopped.out).toBe(1)
  expect(held.stopped.out).toContain("the working session of write-code changed protected files")
  expect(held.stopped.out).toContain(`${file} in the workspace's own folder`)
  expect(r.refused.code, r.refused.out).toBe(2)
  expect(r.refused.out).toContain(file)
  // Nothing the session did reached main before the answer: main is where it was while the session was held, and holds no requirement.
  expect(r.mainRefused).toBe(mainBefore.get(held.ws.root))
  expect(held.ws.git(["ls-tree", "-r", r.mainRefused, HELLO])).toBe("")
  expect(r.accepted.code, r.accepted.out).toBe(0)
  const answer = JSON.parse(held.ws.read(".stdo-builder", "local", "checkouts", held.ticket, ".stdo-builder", "accepted.json") ?? "{}")
  expect(Object.keys(answer.on ?? {})).toContain(file)
}

/** The ticket reached main, and main's folder holds the bytes main's commit holds, which are the bytes the checkout held when they were judged. */
const mainHoldsWhatWasJudged = (m: Merged): void => {
  const { held, after } = m
  expect(held.stopped.code, held.stopped.out).toBe(0)
  expect(held.stopped.out).toContain("waits for your answer on write-code")
  expect(after.map((s) => s.code).slice(0, 2), after.map((s) => s.out).join("\n---\n")).toEqual([0, 0])
  expect(after[1]?.out).toContain(`The work on the ticket ${held.ticket} is done`)
  for (const path of [HELLO, CODE]) {
    const judged = onDisk(held.ws, held.ws.checkout(held.ticket, path))
    expect(onMain(held.ws, path), path).toBe(judged)
    expect(onDisk(held.ws, held.ws.path(path)), path).toBe(judged)
  }
  expect(readFileSync(held.ws.path(HELLO), "utf8")).not.toContain("\r")
}

describe("QA-01 git's own files are the framework's: a session's change to one is a trespass (REQ-ALG-008 law 4)", () => {
  it("a line-ending rule written into .git/info/attributes is returned, and main moves only after the user accepts it", () => {
    returnedAsTrespass(crlf)
  })

  it("a merge driver set in .git/config is returned", () => {
    returnedAsTrespass(driver)
  })

  it("a hook written into .git/hooks is returned", () => {
    returnedAsTrespass(hook)
  })

  it("another store of objects named in .git/objects/info/alternates is returned", () => {
    returnedAsTrespass(alternates)
  })

  it("the settings of the ticket's own checkout, in its git folder, are returned", () => {
    returnedAsTrespass(worktreeSettings)
  })
})

describe("QA-01 what git writes into main's folder is what was judged", () => {
  it("a line-ending rule in a .gitattributes file of the work changes no byte the merge into main writes", () => {
    mainHoldsWhatWasJudged(attributesInWork)
  })

  it("an object replaced by git changes no byte the merge into main writes", () => {
    mainHoldsWhatWasJudged(replaced)
  })
})
