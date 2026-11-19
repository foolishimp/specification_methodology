/**
 * Item 1 of the ticket `261120-9636-findings-of-the-first-use-on-itself`:
 * set-up in a folder that lies inside another git repository. The driver makes
 * a repository with one commit and asks set-up for a folder below its top:
 * once a folder that is there and holds a file of the user's, once a folder
 * that is not there yet. Each set-up is refused, names the repository, says
 * where the product may be set up, and leaves the folder and the repository,
 * git's own folder among them, byte for byte as they were.
 *
 * @uses C14 C5 C6 C7
 * @is REQ-VERIFY-002 REQ-FLOW-002
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, Workspace, write, type Said } from "./scenario_driver.js"

/** Every file and folder under a root, by its path: a file with its bytes, a folder as a folder. */
const everything = (root: string): Map<string, string> =>
  new Map(
    (readdirSync(root, { recursive: true }) as string[]).map((p) => {
      const full = join(root, p)
      return [p, statSync(full).isFile() ? readFileSync(full, "latin1") : "a folder"] as const
    })
  )

const changedBetween = (before: Map<string, string>, after: Map<string, string>): string[] =>
  [...new Set([...before.keys(), ...after.keys()])].filter((p) => before.get(p) !== after.get(p)).sort()

interface Case {
  readonly top: string
  readonly folder: string
  readonly said: Said
  readonly changed: readonly string[]
}

/** A repository of the user's with one commit, at the workspace driver's temporary folder; then set-up, asked for a folder below its top. */
async function setUpBelow(cli: string, below: readonly string[], userFile?: string): Promise<Case> {
  const outer = new Workspace(cli)
  write(outer.path("README.md"), "# The user's own repository\n")
  if (userFile !== undefined) write(outer.path(...below, userFile), "a file of the user's\n")
  outer.git(["init", "-q", "-b", "main"])
  outer.git(["add", "-A"])
  outer.git(["-c", "user.name=User", "-c", "user.email=user@example.com", "commit", "-q", "-m", "the user's repository"])
  const folder = outer.path(...below)
  const before = everything(outer.root)
  const said = await outer.command(["setup", folder, "--name", "Hello"])
  return { top: outer.root, folder, said, changed: changedBetween(before, everything(outer.root)) }
}

let there: Case
let notThere: Case

beforeAll(async () => {
  const cli = build()
  ;[there, notThere] = await Promise.all([setUpBelow(cli, ["product"], "notes.md"), setUpBelow(cli, ["apps", "product"])])
}, 120_000)

afterAll(clean)

describe("set-up in a folder inside another git repository (the ticket's item 1)", () => {
  for (const [name, c] of [["a folder that is there", () => there], ["a folder not yet there", () => notThere]] as const) {
    it(`${name}: set-up is refused`, () => {
      expect(c().said.code, c().said.out).toBe(2)
    })

    it(`${name}: the refusal names the repository the folder lies in`, () => {
      // The repository's top folder as a path of its own, not only as the start of the folder's path.
      const paths = c().said.out.split(/\s+/).map((w) => w.replace(/^[`'"(<]+/, "").replace(/[`'">),.;:]+$/, ""))
      expect(paths, c().said.out).toContain(c().top)
    })

    it(`${name}: the refusal says the product may be set up in a folder in no repository, or in the top folder of one`, () => {
      expect(c().said.out).toMatch(/in no (git )?repository/)
      expect(c().said.out).toMatch(/top folder/)
    })

    it(`${name}: the folder and the repository are as they were, and no second repository is made`, () => {
      expect(c().changed).toEqual([])
      expect(existsSync(join(c().folder, ".git"))).toBe(false)
    })
  }

  it("a folder not yet there is still not there", () => {
    expect(existsSync(notThere.folder)).toBe(false)
  })
})
