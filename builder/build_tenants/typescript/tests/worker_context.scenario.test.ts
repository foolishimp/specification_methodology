/**
 * A Worker receives an ordinary brief based on the selected Method and the
 * exact project files the ticket names. The fixture agent retains the brief.
 * @uses C14
 * @is REQ-ALG-007 REQ-FLOW-001
 */
import { spawnSync } from "node:child_process"
import { chmodSync, cpSync, readFileSync, symlinkSync } from "node:fs"
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { fixtureAgent } from "./script_agent.js"
import { build, clean, revisionOf, S1_FIXTURES, S1_TICKET, s1Whole, temporary, Workspace, write } from "./scenario_driver.js"

afterAll(clean)
const cli = build()
const part = (brief: string, prefix: string) => brief.split("\n").filter((line) => line.startsWith(prefix)).join("\n")

/** The frame line where the framework verified the release in the run, and where it did not (REQ-ALG-007, D267). */
const verifiedFrame = (frame: string): string =>
  `- frame: ${frame}, revision ${revisionOf(frame) ?? 0}, declared in the graph for this session; this packet activates it as the frame this session adopts, on the method release named under Subject And Basis, which the framework verified in this run.`
const unverifiedFrame = (frame: string): string =>
  `- frame: ${frame}, revision ${revisionOf(frame) ?? 0}, declared in the graph for this session; the framework did not verify the method release in this run, so judge by this packet alone.`

/**
 * A stand-in for the method's manager, first on the path: it answers `verify` of the selected release with the response given (D89).
 * Every other command goes to the manager `next` names, where it names one, such as the reference check of a product whose definition
 * file records adoption of its rule; otherwise it is not known.
 */
function manager(basis: { readonly uri: string; readonly manifest_sha256: string }, response: string, next?: string): string {
  const bin = temporary("stdo-method-report-")
  write(join(bin, "stdo"), `#!/bin/sh
case "$1" in
verify) [ "$2" = "--manifest-sha256" ] && [ "$3" = "${basis.manifest_sha256}" ] && [ "$4" = "${basis.uri.split("/")[3]}" ] || exit 2 ;;
resolve) ;;
*) ${next === undefined || next === "" ? "exit 2" : `exec "${next}" "$@"`} ;;
esac
printf '%s\\n' '${response}'
`)
  chmodSync(join(bin, "stdo"), 0o700)
  return bin
}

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
    const report = { uri: basis.uri, manifest_sha256: basis.manifest_sha256, valid: true, failures: [], path: "/verified/fixture-method" }
    if (mode === "wrong digest") report.manifest_sha256 = "0".repeat(64)
    if (mode === "wrong URI") report.uri += "different/"
    if (mode === "unverified") report.valid = false
    const response = mode === "malformed" ? "{" : JSON.stringify(mode === "missing" ? { uri: report.uri, path: report.path } : report)
    const bin = manager(basis, response)
    if (!mode.startsWith("real ")) ws.env.PATH = `${bin}:${ws.env.PATH}`
    await ws.ticket(S1_TICKET)
    const ran = await ws.run("")
    const brief = agent.brief("induct-ticket.work") ?? ""
    // The run says once, after its ending, where the release it names was not verified in this run, and goes on (D89, D270).
    const unverified = `The method release ${basis.uri} was not verified in this run, so each session's packet says so and names none of its sections. The framework runs the program stdo first on your PATH`
    expect(part(brief, "- method release:")).toContain(basis.uri)
    // The frame line says whether the framework verified the release in this run (REQ-ALG-007-A25, REQ-ALG-007-A26, D267).
    if (mode === "real matching") {
      expect(part(brief, "- frame:")).toBe(verifiedFrame("induct-ticket"))
      expect(ran.out).not.toContain(unverified)
      expect(part(brief, "- method release:")).toContain('installed at "/')
      expect(part(brief, "- method term")).toContain("triage")
      // The method's reader, called as the packet gives it, in the product's folder, returns each section the packet names, checked (REQ-ALG-007-A6, D269).
      const call = /: (python3 -B "[^"]+" read .+)$/.exec(part(brief, "- method release:"))?.[1] ?? "no call"
      const read = [...brief.matchAll(/^- method term \S+: section "([^"]+)" of (\S+) in the method release\.$/gm)].map(([, section = "", file = ""]) => {
        const r = spawnSync("sh", ["-c", call.replace("<file>", file).replace("<section>", section)], { cwd: ws.root, env: ws.env, encoding: "utf8" })
        const reply = JSON.parse(r.stdout || "{}") as { status?: string; sections?: readonly { heading: string; text: string }[] }
        return [reply.status, reply.sections?.map((s) => [s.heading, s.text.split("\n")[0]])]
      })
      expect(read, call).toEqual([
        ["checked", [["Types", "### Types"]]],
        ["checked", [["Change classes", "### Change classes"]]],
        ["checked", [["Universal intake triage", "### Universal intake triage"]]]
      ])
    } else if (mode === "matching") {
      expect(part(brief, "- frame:")).toBe(verifiedFrame("induct-ticket"))
      expect(ran.out).not.toContain(unverified)
      expect(part(brief, "- method release:")).toContain(`installed at "${report.path}"`)
      expect(part(brief, "- method term")).toContain("triage")
    } else {
      expect(part(brief, "- frame:")).toBe(unverifiedFrame("induct-ticket"))
      expect(ran.out.split("\n").filter((l) => l.startsWith(unverified))).toHaveLength(1)
      expect(part(brief, "- frame:")).not.toContain("adopts")
      expect(part(brief, "- method release:")).toBe(`- method release: ${basis.uri}, manifest sha256 ${basis.manifest_sha256}.`)
      expect(brief).not.toContain(report.path)
      expect(part(brief, "- method term")).toBe("")
      expect(part(brief, "- do not read:")).toContain("nor anything of the method.")
    }
  }, 120_000)

  it("on a built product, with a manager that verifies the release, the build's working and evaluating packets adopt the graph's frame on the verified release, name no section of the method, declare no capability envelope, and keep their number of lines (REQ-ALG-007-A25, REQ-ALG-007-A27, ticket 261201-083214-d257)", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    const settings = JSON.parse(readFileSync(ws.path(".stdo-builder", "settings.json"), "utf8"))
    const basis = JSON.parse(readFileSync(ws.path(settings.definition), "utf8")).constitution.stdo.basis
    const report = { uri: basis.uri, manifest_sha256: basis.manifest_sha256, valid: true, failures: [], path: "/verified/fixture-method" }
    // The definition file set-up wrote records adoption of the rule of reference binding where the release allows it (D275), so the
    // reference checks go to the manager that was first on the path.
    const next = spawnSync("/bin/sh", ["-c", "command -v stdo"], { env: ws.env, encoding: "utf8" }).stdout.trim()
    ws.env.PATH = `${manager(basis, JSON.stringify(report), next)}:${ws.env.PATH}`
    const fixtures = temporary("stdo-frame-fixtures-")
    cpSync(S1_FIXTURES, fixtures, { recursive: true })
    cpSync(join(S1_FIXTURES, "..", "s1-name"), fixtures, { recursive: true })
    const agent = fixtureAgent(ws, fixtures)
    await ws.ticket("Add an option --name to the existing hello command. Preserve its no-argument output and cover both invocations in the existing tests.")
    for (let i = 0; i < 12; i++) {
      const ran = await ws.run("")
      if (ran.out.includes("waits for your answer on write-build")) break
      expect(ran.out).toContain("waits for your answer")
      await ws.answer("yes")
    }
    const work = agent.brief("write-build.work") ?? ""
    const judge = agent.brief("write-build.evaluation") ?? ""
    // The number of lines each had before this ticket, which adds none: the frame line is rewritten. The line of each reference check
    // is apart, since the graph keeps those checks only where the manager the run asks has the check (D272).
    const reference = /^- check "the \w+ names? what (it|they) cites? by a stable name": /
    for (const [b, frame, before] of [[work, "write-build", 51], [judge, "judge-build", 57]] as const) {
      expect(b.split("\n").filter((l) => !reference.test(l)).length - 1, `${frame}: lines`).toBe(before)
      expect(b.split("\n").filter((l) => reference.test(l)), `${frame}: reference checks`).toHaveLength(3)
      expect(part(b, "- frame:"), frame).toBe(verifiedFrame(frame))
      expect(part(b, "- method release:"), frame).toBe(`- method release: ${basis.uri}, manifest sha256 ${basis.manifest_sha256}.`)
      expect(part(b, "- method term"), frame).toBe("")
      expect(b, frame).not.toContain(report.path)
      expect(part(b, "- do not read:"), frame).toMatch(/; nor anything of the method\.$/)
      expect(part(b, "- write:"), frame).toMatch(/ No capability envelope, and so no context capacity, is declared for this session\.$/)
    }
    expect(part(judge, "- verdict:")).toMatch(/; yes, no and cannot are the method's core values satisfied, falsified and indeterminate\.$/)
  }, 180_000)

  it("locates the first line with an exact requirement regardless of occurrence order", async () => {
    const ws = new Workspace(cli)
    await s1Whole(ws, S1_FIXTURES)
    const owned = "specification/requirements/001-occurrences.md"
    write(ws.path(owned), [
      "REQ-HELLO-9110 and REQ-HELLO-911",
      "REQ-HELLO-912 and REQ-HELLO-9120",
      "REQ-HELLO-9130 and REQ-HELLO-9131",
      "REQ-HELLO-912",
      // Each id the four lines cite is declared in a table's Id column after them, so the method's reference check, which judges a
      // product whose definition file records adoption (D275), finds no dead citation; REQ-HELLO-913 lies only behind the link it does not read.
      "",
      "| Id | Declared for the lookup |",
      "|---|---|",
      ...["REQ-HELLO-911", "REQ-HELLO-9110", "REQ-HELLO-912", "REQ-HELLO-9120", "REQ-HELLO-9130", "REQ-HELLO-9131"].map((id) => `| ${id} | |`),
    ].join("\n"))
    write(ws.path("outside-fixtures/other.md"), "REQ-HELLO-913\n")
    symlinkSync(ws.path("outside-fixtures/other.md"), ws.path("specification/requirements/000-link.md"))
    ws.git(["add", "--", "specification/requirements", "outside-fixtures"])
    ws.git(["commit", "-qm", "record requirement lookup inputs"])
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
