/**
 * A resolution stands only at the places it was given on (D297).
 * Git tracks a link's spelling alone (D298).
 * @uses C1 C2 C14
 * @is REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-010 REQ-FLOW-008 REQ-FLOW-005 REQ-ALG-001 REQ-ALG-004 REQ-GRAPH-003
 */
import { chmodSync, existsSync, renameSync, rmdirSync, rmSync, symlinkSync } from "node:fs"
import { afterAll, describe, expect, it } from "vitest"
import { samePlace } from "../src/algorithms/identity.js"
import { build, clean, fixturesLike, gated, inForceAt, S1_FIXTURES, S1_TICKET, s1ToRequirements, s1Whole, since, temporary, until, Workspace, write, wroteAll } from "./scenario_driver.js"

const cli = build()
afterAll(clean)

const sessions = (ws: Workspace, start: number) => since(ws.log(), start).filter((e) => e.event === "session started").map((e) => `${e.vector} ${e.kind}`)
const save = (ws: Workspace) => {
  ws.git(["add", "-A"])
  ws.git(["commit", "-qm", "change the inputs"])
}
const choose = (ws: Workspace, place: string) => {
  const path = ".stdo-builder/graph.json"
  const g = JSON.parse(ws.read(path) ?? "") as { nodes: { name: string; place: string; depends?: string[]; given?: boolean; result?: string[]; checks?: never[]; accepted?: never[] }[] }
  const doc = g.nodes.find((n) => n.name === "contract")
  if (doc === undefined) {
    g.nodes.push({ name: "contract", given: true, place, result: ["The contract names the greeting."], checks: [], accepted: [] })
    for (const n of g.nodes) if (["design", "tests", "code"].includes(n.name)) n.depends?.push("contract")
  } else doc.place = place
  write(ws.path(path), JSON.stringify(g, null, 2) + "\n")
  save(ws)
}

const removeFirst = (ws: Workspace) => {
  const path = ".stdo-builder/graph.json"
  const graph = JSON.parse(ws.read(path) ?? "") as { vectors: { first?: boolean }[] }
  expect(graph.vectors.filter(v => v.first)).toHaveLength(1)
  graph.vectors = graph.vectors.filter(v => !v.first)
  const entries = ".stdo-builder/registry.json"
  const registry = JSON.parse(ws.read(entries) ?? "") as { entries: { name: string }[] }
  registry.entries = registry.entries.filter(e => e.name !== "induct-ticket")
  write(ws.path(entries), JSON.stringify(registry, null, 2) + "\n")
  write(ws.path(path), JSON.stringify(graph, null, 2) + "\n")
  save(ws)
}

describe("T-019 input places", () => {
  it("REQ-FLOW-004: explains why a named ordinary ticket cannot be selected without a first vector", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    const name = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
    expect(name).not.toBe("")
    removeFirst(ws)
    const start = ws.log().length
    const held = await ws.command(["run", ws.root, "--ticket", name, "--stand-in", S1_FIXTURES])
    expect(held.code, held.out).toBe(2)
    expect(held.out).toContain("only the simplest ticket")
    expect(held.out).toContain("no first vector")
    expect(held.out).not.toContain("Write a ticket")
    expect(ws.read(".ai-workspace/tickets/backlog", `${name}.md`)).toBeDefined()
    expect(sessions(ws, start)).toEqual([])
  }, 120_000)

  it("REQ-FLOW-003: an active change cannot proceed if taking in main removes the first vector", async () => {
    const ws = new Workspace(cli)
    const { ticket } = await s1ToRequirements(ws, S1_FIXTURES)
    const before = ws.git(["rev-parse", "HEAD"]).trim()
    ws.onMain(() => removeFirst(ws))
    const start = ws.log().length
    const held = await ws.run(S1_FIXTURES)
    const at = inForceAt(ws.root)
    const after = ws.git(["rev-parse", "HEAD"]).trim()
    expect(at(ticket, before)?.first).toBe("induct-ticket")
    expect(at(ticket, after)).toBeDefined()
    expect(at(ticket, after)?.first).toBeUndefined()
    expect(at(ticket, before)?.first).toBe("induct-ticket")
    expect(held.code, held.out).not.toBe(0)
    expect(held.out).toContain("no first vector")
    expect(held.out).toContain("only the simplest ticket")
    expect(sessions(ws, start)).toEqual([])
  }, 120_000)

  it("REQ-VERIFY-002: distinguishes a missing ticket from an unreadable history", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    const at = inForceAt(ws.root)
    expect(at("missing", ws.git(["rev-parse", "HEAD"]).trim())).toBeUndefined()
    expect(() => at("missing", "0".repeat(40))).toThrow()
  }, 60_000)

  it("REQ-FLOW-004: an active simplest ticket remains eligible and explains the change after taking in main", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    rmSync(ws.path("build_tenants/main/code"), { recursive: true })
    const again = fixturesLike(folder => {
      write(`${folder}/write-code/work/files/build_tenants/main/code/hello.sh`, "#!/bin/sh\n# Rebuilt for REQ-HELLO-001.\nprintf 'hello, world\\n'\n")
    })
    const asked = await ws.run(again)
    expect(asked.out).toContain("waits for your answer on write-code")
    ws.onMain(() => removeFirst(ws))
    const start = ws.log().length
    const held = await ws.run(again)
    expect(held.out).toContain("waits for your answer on write-code")
    expect(held.out).toContain("only the simplest ticket")
    expect(sessions(ws, start)).toEqual([])
    expect((await ws.answer("yes")).code).toBe(0)
    expect((await ws.run(again)).code).toBe(0)
  }, 180_000)

  it.each(["release refusal", "log failure"])("REQ-FLOW-003, REQ-FLOW-010: switching back to an interrupted ticket preserves its warning on a %s", async (why) => {
    const ws = new Workspace(cli)
    const fixtures = gated(ws.path("never-open"))
    const { ticket } = await s1ToRequirements(ws, fixtures)
    const running = ws.start(["run", ws.root, "--stand-in", fixtures])
    try {
      await until(() => wroteAll(fixtures, "write-build", "work", ws.path()), 60)
    } finally {
      running.kill()
      await running.ended
    }
    const settings = ".stdo-builder/settings.json"
    const original = ws.read(settings) ?? ""
    const other = { version: "0.0.1-other", manifest_sha256: "0".repeat(64) }
    write(ws.path(settings), JSON.stringify({ ...JSON.parse(original), builder: other }, null, 2) + "\n")
    // An older ticket records no departure branch. takeUp puts the folder on its branch.
    const active = `.ai-workspace/tickets/active/${ticket}.md`
    const text = ws.read(active) ?? ""
    expect(text).toContain("- framework: left main")
    write(ws.path(active), text.replace("- framework: left main\n", ""))
    ws.git(["commit", "-qm", "an earlier ticket and a different Builder", "--", settings, active])
    ws.git(["switch", "-q", "main"])
    const start = ws.log().length
    const log = ws.path(".stdo-builder/local/events.log")
    const originalPath = ws.env.PATH ?? ""
    if (why === "log failure") {
      // Only in this fixture, make the next event unwritable after the departure commit.
      const bin = temporary("stdo-builder-log-")
      write(`${bin}/git`, `#!/bin/sh
PATH="$SAVED_PATH"
export PATH
git "$@" || exit $?
case " $* " in
  *" update-ref "*"the branch it left,"*) mv "$TEST_LOG" "$TEST_LOG.kept" && mkdir "$TEST_LOG" ;;
esac
`)
      chmodSync(`${bin}/git`, 0o700)
      Object.assign(ws.env, { TEST_LOG: log, SAVED_PATH: originalPath, PATH: `${bin}:${originalPath}` })
    }
    const held = await ws.run(S1_FIXTURES).finally(() => {
      ws.env.PATH = originalPath
      if (existsSync(`${log}.kept`)) {
        if (existsSync(log)) rmdirSync(log)
        renameSync(`${log}.kept`, log)
      }
    })
    expect(ws.git(["branch", "--show-current"]).trim(), held.out).toBe(`stdo/${ticket}`)
    expect(held.code, held.out).toBe(2)
    expect(held.out).toContain(why === "log failure" ? "events.log" : "record-release")
    expect(sessions(ws, start)).toEqual([])
    expect(held.out.match(/cannot tell what changed then among the repository's branches, tags and stash/g), held.out).toHaveLength(1)
    const recorded = await ws.command(["record-release", ws.root])
    expect(recorded.code, recorded.out).toBe(0)
    expect(ws.read(settings)).toBe(original)
    const next = await ws.run(S1_FIXTURES)
    expect(next.out).not.toContain("record-release")
    expect(next.out).not.toContain("A run was cut off")
    expect(ws.log().filter(e => e.event === "run cut off")).toHaveLength(1)
  }, 120_000)

  it("REQ-ALG-004-A9: a named place follows every path the definition selected", () => {
    const old = { name: "code", place: "#code", paths: ["src", "lib"], result: [] }
    expect(samePlace(old, { ...old, paths: ["src", "lib"] })).toBe(true)
    expect(samePlace(old, { ...old, paths: ["src", "other"] })).toBe(false)
    expect(samePlace(old, { ...old, paths: ["src"] })).toBe(false)
    expect(samePlace(old, undefined)).toBe(false)
  })

  it("REQ-ALG-004-A9: a pending answer cannot approve a link or an unseen place", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    write(ws.path("contracts/first"), "Hello\n")
    write(ws.path("contracts/other"), "Another greeting\n")
    choose(ws, "contracts/first")
    const asked = await ws.run(S1_FIXTURES)
    expect(asked.out).toContain("waits for your answer on write-code")
    const before = ws.git(["rev-parse", "HEAD"])
    const link = "build_tenants/main/code/sibling"
    symlinkSync(ws.path("contracts/other"), ws.path(link))
    const held = await ws.answer("yes")
    expect(held.out).toContain("symbolic link")
    expect(ws.git(["rev-parse", "HEAD"])).toBe(before)
    rmSync(ws.path(link))
    choose(ws, "contracts/other")
    const switched = ws.git(["rev-parse", "HEAD"])
    const stale = await ws.answer("yes")
    expect(stale.code, stale.out).toBe(2)
    expect(ws.git(["rev-parse", "HEAD"])).toBe(switched)
  }, 180_000)

  it("REQ-ALG-004-A9: a supplied input moved to a pre-existing file or widened to a folder reopens just its consumers", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    for (const name of ["first", "same", "other"]) write(ws.path("contracts", name), name === "other" ? "Another greeting\n" : "Hello\n")
    symlinkSync("contracts", ws.path("unrelated"))
    for (const place of ["contracts/first", "contracts/same", "contracts/other", "contracts"]) {
      choose(ws, place)
      const start = ws.log().length
      const asked = await ws.run(S1_FIXTURES)
      expect(asked.out, place).toContain("waits for your answer on write-code")
      expect(sessions(ws, start), place).toEqual(["write-design evaluation", "write-tests evaluation", "write-code evaluation"])
      expect((await ws.answer("yes")).code).toBe(0)
      expect((await ws.run(S1_FIXTURES)).code).toBe(0)
    }
    expect((await ws.run(S1_FIXTURES)).out).toContain("there is nothing to build")
  }, 300_000)

  it("REQ-ALG-004-A9: taking in main redirects even a same-byte input before the approved ticket can close", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    for (const name of ["first", "same"]) write(ws.path("contracts", name), "Hello\n")
    choose(ws, "contracts/first")
    expect((await ws.run(S1_FIXTURES)).out).toContain("waits for your answer on write-code")
    expect((await ws.answer("yes")).code).toBe(0)
    const branch = ws.git(["branch", "--show-current"])
    ws.onMain(() => choose(ws, "contracts/same"))
    const start = ws.log().length
    const asked = await ws.run(S1_FIXTURES)
    expect(sessions(ws, start), asked.out).toEqual(["write-design evaluation", "write-tests evaluation", "write-code evaluation"])
    expect(asked.out).toContain("waits for your answer on write-code")
    expect(ws.git(["branch", "--show-current"])).toBe(branch)
    expect(ws.read(".stdo-builder/local/briefs/write-design.evaluation.md")).toContain("contracts/same")
    const restart = ws.log().length
    expect((await ws.run(S1_FIXTURES)).out).toContain("waits for your answer on write-code")
    expect(sessions(ws, restart)).toEqual([])
    expect((await ws.answer("yes")).code).toBe(0)
    expect((await ws.run(S1_FIXTURES)).code).toBe(0)
    expect(ws.git(["branch", "--show-current"]).trim()).toBe("main")
  }, 240_000)

  it.each(["work", "evaluation"])("REQ-FLOW-005-A25: taking in main checks the current %s frame, including on restart", async (role) => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    write(ws.path("contracts/review"), "Hello\n")
    choose(ws, "contracts/review")
    expect((await ws.run(S1_FIXTURES)).out).toContain("waits for your answer on write-code")
    expect((await ws.answer("yes")).code).toBe(0)
    const branch = ws.git(["branch", "--show-current"])
    const replaceSection = (section: string) => {
      const path = ".stdo-builder/graph.json"
      const graph = JSON.parse(ws.read(path) ?? "")
      const frame = graph.vectors.find((v: { name: string }) => v.name === "write-design").frames[role]
      frame.revision++
      frame.method = [{ term: "kind", file: "standards/TICKETS.md", section }]
      write(ws.path(path), JSON.stringify(graph, null, 2) + "\n")
      save(ws)
    }
    const bad = "NO SUCH METHOD HEADING"
    ws.onMain(() => {
      if (role === "work") ws.git(["rm", "-r", "build_tenants/main/design"])
      else write(ws.path("contracts/review"), "Hello, world\n")
      replaceSection(bad)
    })
    const start = ws.log().length
    for (let i = 0; i < 2; i++) {
      const stopped = await ws.run(S1_FIXTURES)
      expect(sessions(ws, start), stopped.out).toEqual([])
      expect(stopped.code, stopped.out).toBe(1)
      for (const word of [`write-design ${role}`, bad, "standards/TICKETS.md", "start a run again"]) expect(stopped.out).toContain(word)
      expect(ws.git(["branch", "--show-current"])).toBe(branch)
    }
    replaceSection("Types")
    const recovered = await ws.run(S1_FIXTURES)
    expect(recovered.code, recovered.out).toBe(0)
    expect(sessions(ws, start)[0]).toBe(`write-design ${role}`)
  }, 240_000)

  it("REQ-ALG-001-A3: refuses links at, above and inside inputs before dispatch, then resumes without reopening restored assets", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    write(ws.path("shared", "doc"), "Hello\n")
    const start = ws.log().length
    for (const parent of ["design", "tests", "code"]) {
      const link = `build_tenants/main/${parent}/linked`
      symlinkSync(ws.path("shared", "doc"), ws.path(link))
      save(ws)
      const held = await ws.run(S1_FIXTURES)
      expect(held.out, parent).toContain("symbolic link")
      expect(held.out).toContain(link)
      expect(held.code).not.toBe(0)
      rmSync(ws.path(link))
      save(ws)
    }
    expect((await ws.run(S1_FIXTURES)).out).toContain("there is nothing to build")
    symlinkSync("shared", ws.path("alias"))
    for (const path of ["alias", "alias/doc"]) {
      choose(ws, path)
      const held = await ws.run(S1_FIXTURES)
      expect(held.out, path).toContain("symbolic link")
      expect(held.out).toContain("alias")
    }
    expect(sessions(ws, start)).toEqual([])
  }, 300_000)
})
