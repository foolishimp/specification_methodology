/**
 * A Worker receives an ordinary brief based on the selected Method and the
 * exact project files the ticket names. The fixture agent retains the brief.
 * @uses C14
 * @is REQ-ALG-007 REQ-FLOW-001
 */
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import { execFileSync } from "node:child_process"
import { chmodSync, cpSync, readFileSync, symlinkSync } from "node:fs"
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { startOf } from "../src/flows/context.js"
import { checksLive } from "../src/services/checks.js"
import { holdLive } from "../src/services/hold.js"
import { eventLogLive } from "../src/services/log.js"
import { standInSessions } from "../src/services/stand_in.js"
import { filesLive } from "../src/services/files.js"
import { gitLive } from "../src/services/git.js"
import { fixtureAgent } from "./script_agent.js"
import { build, clean, S1_FIXTURES, S1_TICKET, s1Whole, temporary, Workspace, write } from "./scenario_driver.js"

afterAll(clean)
const cli = build()
// D298 refuses linked inputs before dispatch. Exercise the lookup itself
// with the links present, then deliver the brief on ordinary inputs.
const lookup = (ws: Workspace, wanted: Parameters<typeof startOf>[1]) => {
  const services = Layer.mergeAll(filesLive, gitLive, eventLogLive, holdLive, standInSessions(S1_FIXTURES))
  const all = Layer.merge(services, checksLive.pipe(Layer.provide(services)))
  return Effect.runPromise(startOf(ws.root, wanted).pipe(Effect.provide(all), Effect.provide(NodeServices.layer)))
}
const part = (brief: string, prefix: string) => brief.split("\n").filter((line) => line.startsWith(prefix)).join("\n")

describe("ordinary Worker dispatch", () => {
  it.each(["real matching", "real wrong pin", "matching", "wrong digest", "wrong URI", "unverified", "missing", "malformed"])("Method evidence: %s", async (mode) => {
    const ws = new Workspace(cli)
    await ws.setup()
    const settings = JSON.parse(readFileSync(ws.path(".stdo-builder", "settings.json"), "utf8"))
    const definition = JSON.parse(readFileSync(ws.path(settings.definition), "utf8"))
    const basis = definition.constitution.stdo.basis
    if (mode === "real wrong pin") {
      basis.manifest_sha256 = "0".repeat(64)
      write(ws.path(settings.definition), JSON.stringify(definition, null, 2) + "\n")
      ws.git(["add", "--", settings.definition])
      ws.git(["commit", "-qm", "select another manifest for the same immutable URI"])
    }
    const agent = fixtureAgent(ws, S1_FIXTURES)
    const bin = temporary("stdo-method-report-")
    const manager = join(bin, "stdo")
    const report = { uri: basis.uri, manifest_sha256: basis.manifest_sha256, valid: true, failures: [], path: "/verified/fixture-method" }
    // A matching response must lead to a readable, exact Method. The
    // Worker fetches the named sections before the first session starts.
    if (mode === "matching") {
      const selected = JSON.parse(execFileSync("stdo", ["resolve", basis.uri], { encoding: "utf8" }))
      report.path = selected.path
    }
    if (mode === "wrong digest") report.manifest_sha256 = "0".repeat(64)
    if (mode === "wrong URI") report.uri += "different/"
    if (mode === "unverified") report.valid = false
    const response = mode === "malformed" ? "{" : JSON.stringify(mode === "missing" ? { uri: report.uri, path: report.path } : report)
    const delegate = execFileSync("sh", ["-c", "command -v stdo"], { encoding: "utf8" }).trim()
    write(manager, `#!/bin/sh
case "$1" in
verify) [ "$2" = "--manifest-sha256" ] && [ "$3" = "${basis.manifest_sha256}" ] && [ "$4" = "${basis.uri.split("/")[3]}" ] || exit 2 ;;
*) exec "${delegate}" "$@" ;;
esac
printf '%s\\n' '${response}'
`)
    chmodSync(manager, 0o700)
    if (!mode.startsWith("real ")) ws.env.PATH = `${bin}:${ws.env.PATH}`
    await ws.ticket(S1_TICKET)
    const ran = await ws.run("")
    const brief = agent.brief("induct-ticket.work") ?? ""
    expect(part(brief, "- method release:"), ran.out).toContain(basis.uri)
    if (mode === "real matching") {
      expect(part(brief, "- method release:")).toContain('installed at "/')
      expect(part(brief, "- method term")).toContain("triage")
    } else if (mode === "matching") {
      expect(part(brief, "- method release:")).toContain(`installed at "${report.path}"`)
      expect(part(brief, "- method term")).toContain("triage")
    } else {
      expect(part(brief, "- method release:")).not.toContain("installed at")
      expect(brief).not.toContain(report.path)
      expect(part(brief, "- method release:")).toContain("judge by this packet alone")
      expect(part(brief, "- method term")).toBe("")
      expect(part(brief, "- do not read:")).toContain("nor anything of the method.")
    }
  }, 120_000)

  it("locates the first line with an exact requirement regardless of occurrence order", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    const owned = "specification/requirements/001-occurrences.md"
    write(ws.path(owned), [
      "REQ-HELLO-9110 and REQ-HELLO-911",
      "REQ-HELLO-912 and REQ-HELLO-9120",
      "REQ-HELLO-9130 and REQ-HELLO-9131",
      "REQ-HELLO-912",
    ].join("\n"))
    write(ws.path("outside-fixtures/other.md"), "REQ-HELLO-913\n")
    symlinkSync(ws.path("outside-fixtures/other.md"), ws.path("specification/requirements/000-link.md"))
    ws.git(["add", "--", "specification/requirements", "outside-fixtures"])
    ws.git(["commit", "-qm", "record requirement lookup inputs"])
    const found = await lookup(ws, {
      may: ["specification/requirements"], paths: [],
      names: ["REQ-HELLO-911", "REQ-HELLO-912", "REQ-HELLO-913"].map((name) => ({ name, in: ["specification/requirements"] }))
    })
    expect(found.at.map(({ path, line }) => [path, line])).toEqual([[owned, 1], [owned, 2]])
    expect(found.unfound).toEqual([{ what: "REQ-HELLO-913", by: "name" }])
    ws.git(["rm", "-q", "specification/requirements/000-link.md"])
    ws.git(["commit", "-qm", "restore ordinary inputs"])
    const fixtures = temporary("stdo-occurrence-fixtures-")
    cpSync(S1_FIXTURES, fixtures, { recursive: true })
    cpSync(join(S1_FIXTURES, "..", "s1-name"), fixtures, { recursive: true })
    const agent = fixtureAgent(ws, fixtures)
    await ws.ticket("Add --name. Locate REQ-HELLO-911, REQ-HELLO-912 and REQ-HELLO-913.")
    // This test observes the delivered brief before any judgement on the synthetic requirements.
    for (let i = 0; i < 12; i++) {
      const ran = await ws.run("")
      if (agent.brief("write-build.work") !== undefined) break
      expect(ran.out).toContain("waits for your answer")
      await ws.answer("yes")
    }
    const received = agent.brief("write-build.work") ?? ""
    const start = part(received, "- start:")
    expect(start).toContain(`REQ-HELLO-911 at ${owned}:1`)
    expect(start).toContain(`REQ-HELLO-912 at ${owned}:2`)
    expect(start).not.toMatch(/REQ-HELLO-913|000-link/)
    expect(part(received, "- not found:")).toContain("REQ-HELLO-913")
  }, 180_000)

  it("gives exact in-grant code and test files, including quoted spaces and unquoted Unicode", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    const code = "build_tenants/main/code"
    const tests = "build_tenants/main/tests"
    for (const path of [`${code}/read`, `${code}/read me.ts`, `${tests}/résumé.ts`]) write(ws.path(path), "fixture\n")
    // Both links resolve outside this step's assets, including through a directory.
    const hidden = "outside-fixtures"
    write(ws.path(hidden, "hidden.ts"), "REQ-HELLO-001 CONTROLLED-OUTSIDE-BYTES\n")
    symlinkSync(ws.path(hidden, "hidden.ts"), ws.path(code, "outside-link"))
    symlinkSync(ws.path(hidden), ws.path(code, "linked-parent"))
    symlinkSync(ws.path(hidden, "hidden.ts"), ws.path("specification/requirements/000-linked-requirement.md"))
    ws.git(["add", "--", code, tests, hidden, "specification/requirements/000-linked-requirement.md"])
    ws.git(["commit", "-qm", "record the three reference fixtures"])
    const found = await lookup(ws, {
      may: [code, tests, "specification/requirements"],
      paths: [`${code}/outside-link`, `${code}/linked-parent/hidden.ts`, `${code}/read me.ts`].map((path) => ({ path, by: ["ticket"] })),
      names: [{ name: "REQ-HELLO-001", in: ["specification/requirements"] }]
    })
    expect(found.at.map(({ path }) => path)).toEqual([`${code}/read me.ts`, "specification/requirements/HELLO.md"])
    ws.git(["rm", "-q", `${code}/outside-link`, `${code}/linked-parent`, "specification/requirements/000-linked-requirement.md"])
    ws.git(["commit", "-qm", "restore ordinary inputs"])
    const fixtures = temporary("stdo-reference-fixtures-")
    cpSync(S1_FIXTURES, fixtures, { recursive: true })
    cpSync(join(S1_FIXTURES, "..", "s1-name"), fixtures, { recursive: true })
    const agent = fixtureAgent(ws, fixtures)
    await ws.ticket(`Add --name. Start at "${code}/read me.ts", ${tests}/résumé.ts and \`${tests}/missing file.ts\`. Ignore ${code}/../outside, ${code}/outside-link, ${code}/linked-parent/hidden.ts and outside/secret.ts. Locate REQ-HELLO-001.`)
    for (let i = 0; i < 12; i++) {
      const ran = await ws.run("")
      if (ran.out.includes("waits for your answer on write-build")) break
      expect(ran.out).toContain("waits for your answer")
      await ws.answer("yes")
    }
    const brief = agent.brief("write-build.work") ?? ""
    const start = part(brief, "- start:")
    expect(start).toContain(`${code}/read me.ts (the ticket names it)`)
    expect(start).toContain(`${tests}/résumé.ts (the ticket names it)`)
    expect(start).not.toContain(`${code}/read (`)
    expect(start).not.toMatch(/outside|linked-parent|linked-requirement|missing file/)
    expect(brief).not.toContain("CONTROLLED-OUTSIDE-BYTES")
    expect(start).toContain("REQ-HELLO-001 at specification/requirements/HELLO.md:")
    expect(part(brief, "- not found:")).toContain(`${tests}/missing file.ts`)
  }, 180_000)
})
