/**
 * Scenario S8, an existing system: a folder that holds a small working system,
 * with an agent instruction file of its own and no specification. The driver
 * records the content identity of every file, sets the product up in the
 * folder and starts the first run.
 *
 * Built only up to set-up and the first ticket's placing. The lines of "At the
 * end" past that are named below as not yet built: under the method's graph a
 * run on the first ticket goes on past the product definition to the
 * requirements, the design, the tests and the code, and the graph's code node
 * does not cover the system's own files (D66, for the product owner).
 *
 * @uses C14
 * @is REQ-VERIFY-002 REQ-VERIFY-003 REQ-FLOW-002
 */
import { createHash } from "node:crypto"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { build, clean, fixturesLike, onMain, Workspace, write, type Said } from "./scenario_driver.js"

const AGENTS = "# Agents\n\nThis is Hello. Run its tests with `sh tests/run.sh`.\n"
const SYSTEM: Record<string, string> = {
  "AGENTS.md": AGENTS,
  "bin/hello": "#!/bin/sh\n# Prints a greeting.\nprintf 'hello, %s\\n' \"${1:-world}\"\n",
  "tests/run.sh": "#!/bin/sh\ncd \"$(dirname \"$0\")/..\" || exit 1\n[ \"$(sh bin/hello)\" = \"hello, world\" ] && [ \"$(sh bin/hello you)\" = \"hello, you\" ]\n",
  "README.md": "# Hello\n\nA greeter for the terminal.\n"
}

let ws: Workspace
let before: Map<string, string>
let setUp: Said
let first: Said

/** Every file below the folder but git's own and the framework's, by path, with its content's identity. */
const identities = (root: string): Map<string, string> => {
  const out = new Map<string, string>()
  for (const f of readdirSync(root, { recursive: true }).map(String)) {
    if (f.startsWith(".git") || f.startsWith(".stdo-builder") || statSync(join(root, f)).isDirectory()) continue
    out.set(f, createHash("sha256").update(readFileSync(join(root, f))).digest("hex"))
  }
  return out
}

beforeAll(async () => {
  ws = new Workspace(build())
  for (const [path, text] of Object.entries(SYSTEM)) write(ws.path(path), text)
  before = identities(ws.root)
  setUp = await ws.setup()
  const fixtures = fixturesLike((f) => write(join(f, "place-ticket", "work", "append"), "\n- kind: feature\n- class: intent_reprice\n- enters: intent\n- small: no\n"))
  first = await ws.run(fixtures)
}, 120_000)

afterAll(clean)

describe("S8 An existing system", () => {
  it("no file of the system was moved, and its agent instruction file is as it was, with one block added", () => {
    expect(setUp.code, setUp.out).toBe(0)
    const now = identities(ws.root)
    for (const [path, id] of before) {
      if (path === "AGENTS.md") continue
      expect(now.get(path), path).toBe(id)
    }
    const agents = readFileSync(ws.path("AGENTS.md"), "utf8")
    expect(agents.startsWith(AGENTS)).toBe(true)
    const added = agents.slice(AGENTS.length)
    expect(added.match(/<!-- STDO_BUILDER_START -->/g)).toHaveLength(1)
    expect(added.trim().startsWith("<!-- STDO_BUILDER_START -->") && added.trim().endsWith("<!-- STDO_BUILDER_END -->")).toBe(true)
    // The first run committed the system's files on main as they are.
    for (const path of Object.keys(SYSTEM)) expect(onMain(ws), path).toContain(path)
  })

  it("REQ-FLOW-002: over an existing system, the definition file names the places where that system's files already are", () => {
    const definition = JSON.parse(readFileSync(ws.path("stdo_hello.json"), "utf8")) as { how: { build_tenants: { root: string; implementation: string[] }[] } }
    expect(definition.how.build_tenants[0]?.root).toBe("./")
    expect(definition.how.build_tenants[0]?.implementation).toEqual(["./README.md", "./bin", "./tests"])
  })

  it("set-up wrote a first ticket, to write the intent and the product definition of what is there, and the first run placed it for the user to confirm", () => {
    expect(setUp.out).toContain("A first ticket is written")
    expect(first.code, first.out).toBe(0)
    expect(first.out).toContain("waits for your answer on place-ticket")
  })

  it("REQ-FLOW-002: over a system that is a git repository already, what git ignores is no place of the system", async () => {
    const w = new Workspace(ws.cli)
    for (const [path, text] of Object.entries(SYSTEM)) write(w.path(path), text)
    write(w.path(".gitignore"), "node_modules\nbuild/\n")
    write(w.path("node_modules", "x", "index.js"), "x\n")
    write(w.path("build", "hello"), "built\n")
    w.git(["init", "-q", "-b", "main"])
    w.git(["add", "-A"])
    w.git(["-c", "user.name=User", "-c", "user.email=user@example.com", "commit", "-q", "-m", "the system"])
    const said = await w.setup()
    expect(said.code, said.out).toBe(0)
    const definition = JSON.parse(readFileSync(w.path("stdo_hello.json"), "utf8")) as { how: { build_tenants: { implementation: string[] }[] } }
    expect(definition.how.build_tenants[0]?.implementation).toEqual(["./.gitignore", "./README.md", "./bin", "./tests"])
  })

  it.todo("the intent and the product definition of what was there were written and accepted before any change was built (D66)")
  it.todo("for the change, the requirements, the design and the tests of the part of the system it concerns were written, and the change was built (D66)")
  it.todo("every file the change does not concern is byte-identical, and what the system did before, other than the one thing, it still does (D66)")
})
