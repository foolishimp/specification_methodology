/**
 * A context binding where no context is given, and where a session's work
 * starts (ticket 261126-142522-5e02; D261). Each workspace is a repository of
 * its own under the system's temporary folder, set up from the built product,
 * and every session is started by the agent's command as a process of its
 * own: the fixture agent, which records each brief it is given.
 *
 * These cases need no Purpose Context provider and nothing outside the
 * tenant: where a binding names a provider, it is a program of the test's own
 * that writes each call it is given to a trace outside the workspace and
 * prints nothing, so the trace shows whether the framework ran it. The cases
 * with the real provider are in `context_provider.scenario.test.ts`, which
 * the full check runs with the inputs it provides (D262).
 *
 * - No binding: set-up records none, and no brief says anything of a context.
 * - A binding that is not there refuses set-up; one whose provider is not on
 *   the machine is recorded, and the brief names that gap.
 * - A binding changed since set-up recorded it is used for nothing: its
 *   provider's command is not run, and the brief gives no place of it.
 * - An evaluating session whose frame the binding names a working session's
 *   context under is given none of it: no place, no leave to read it, and no
 *   call of its provider.
 * - An evaluating session whose frame, revision and kind the binding names a
 *   context for, which carries no coverage, is given none of it either: its
 *   provider is asked, and the brief names the gap with no place of the
 *   context or of the provider's results, and no leave to read.
 * - A binding the user records and then removes in the settings by hand is
 *   read as it stands.
 * - Under a ticket that names paths and requirement names, where the work
 *   starts, and what is not found; under one that names neither, the test
 *   file the tests' check runs.
 *
 * @uses C14
 * @is REQ-ALG-007 REQ-FLOW-002
 */
import { createHash } from "node:crypto"
import { chmodSync, cpSync, existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { fixtureAgent, type Fixed } from "./script_agent.js"
import { build, clean, revisionOf, S1_FIXTURES, S1_TICKET, temporary, Workspace, type Said } from "./scenario_driver.js"

const NAME_TICKET = "Add an option --name to the existing hello command. Preserve its no-argument output and cover both invocations in the existing tests."
/** The same ticket, naming a file of the code, a test file the workspace does not hold, a requirement S1 states and one none states. */
const NAMED_TICKET = `${NAME_TICKET} Start from build_tenants/main/code/hello.sh and build_tenants/main/tests/name.test.sh, for REQ-HELLO-001 and REQ-HELLO-009.`

/**
 * Where the requirements page the named ticket's workspace holds states REQ-HELLO-001, as the brief names it: the
 * line of its heading, read from the page the stand-in writes, so the test copies no line number.
 */
const HELLO_001_AT = ((): string => {
  const page = "specification/requirements/HELLO.md"
  const text = readFileSync(join(S1_FIXTURES, "..", "s1-name", "write-requirements", "work", "files", page), "utf8")
  return `${page}:${text.split("\n").findIndex((l) => l.startsWith("### REQ-HELLO-001 ")) + 1}`
})()

/** A folder of the test's own holding a provider that writes each call to a trace and prints nothing. */
function recorder(): { readonly folder: string; readonly calls: () => readonly string[] } {
  const folder = temporary("stdo-builder-context-recorder-")
  const trace = join(folder, "trace")
  writeFileSync(join(folder, "recorder.sh"), `#!/bin/sh\necho "$1" >> "${trace}"\n`)
  chmodSync(join(folder, "recorder.sh"), 0o755)
  return { folder, calls: () => (existsSync(trace) ? readFileSync(trace, "utf8").split("\n").filter((l) => l !== "") : []) }
}

/** A binding in that folder, naming the context for these frames, each for the kind given, by default a working session. */
function bindingOf(folder: string, name: string, frames: readonly { readonly frame: string; readonly kind?: string }[], command: readonly string[] = ["sh", "recorder.sh"]): string {
  const place = join(folder, `${name}.binding.json`)
  writeFileSync(place, `${JSON.stringify({
    profile: "stdo-builder.context-binding/1",
    provider: { name: "Purpose Context", command, public_manifest_sha256: "0".repeat(64), index_id: "an-index" },
    contexts: frames.map((f) => ({
      frame: f.frame, revision: revisionOf(f.frame) ?? 0, kind: f.kind ?? "work", bundle: "bundle", query: "QUERY.json", assessment: "ASSESSMENT.json",
      byte_budget: 131072, context: "delivery/CONTEXT.json", markdown: "delivery/CONTEXT.md", facts: { grant: { left: true } }
    }))
  }, null, 2)}\n`)
  return place
}

const lineOf = (brief: string | undefined, start: string): string => (brief ?? "").split("\n").find((l) => l.startsWith(start)) ?? ""
const contextLines = (brief: string | undefined): readonly string[] => (brief ?? "").split("\n").filter((l) => l.startsWith("- context"))
const sha256 = (place: string): string => createHash("sha256").update(readFileSync(place)).digest("hex")

interface Product {
  readonly ws: Workspace
  readonly agent: Fixed
  readonly setup: Said
}

async function product(cli: string, binding: string | undefined, fixtures: string = S1_FIXTURES): Promise<Product> {
  const ws = new Workspace(cli)
  const setup = await ws.command(["setup", ws.root, "--name", "HelloCli", ...(binding === undefined ? [] : ["--context", binding])])
  const agent = fixtureAgent(ws, fixtures)
  return { ws, agent, setup }
}

/** Runs and says yes until the ticket is done, or a question on `upTo` is asked. */
async function until(p: Product, upTo?: string): Promise<Said> {
  for (let i = 0; i < 12; i++) {
    const ran = await p.ws.run("")
    if (ran.out.includes("is done") || (upTo !== undefined && ran.out.includes(`waits for your answer on ${upTo}`))) return ran
    if (!ran.out.includes("waits for your answer")) throw new Error(`the run did not ask: ${ran.out}`)
    await p.ws.answer("yes")
  }
  throw new Error("the ticket did not end")
}

/** Records a binding in the settings by hand, as the user would, or removes it. */
function byHand(p: Product, binding: string | undefined): void {
  const place = p.ws.path(".stdo-builder", "settings.json")
  const s = JSON.parse(readFileSync(place, "utf8")) as Record<string, unknown>
  const { context: _, ...rest } = s
  writeFileSync(place, `${JSON.stringify(binding === undefined ? rest : { ...rest, context: { place: binding, identity: sha256(binding) } }, null, 2)}\n`)
}

const seen: Record<string, { readonly p: Product; readonly brief?: string | undefined; readonly calls?: readonly string[]; readonly later?: string | undefined }> = {}
let refused: { said: Said; settings: boolean }
let named: { work?: string }
let plain: { work?: string }

beforeAll(async () => {
  const cli = build()
  await Promise.all([
    (async () => {
      const p = await product(cli, undefined)
      await p.ws.ticket(S1_TICKET)
      await until(p, "induct-ticket")
      seen["none"] = { p, brief: p.agent.brief("induct-ticket.work") }
    })(),
    (async () => {
      const ws = new Workspace(cli)
      const said = await ws.command(["setup", ws.root, "--name", "HelloCli", "--context", join(temporary("stdo-builder-context-"), "no.binding.json")])
      refused = { said, settings: existsSync(ws.path(".stdo-builder", "settings.json")) }
    })(),
    (async () => {
      const r = recorder()
      const p = await product(cli, bindingOf(r.folder, "absent", [{ frame: "induct-ticket" }], ["sh", "no-provider/context.sh"]))
      await p.ws.ticket(S1_TICKET)
      await until(p, "induct-ticket")
      seen["absent"] = { p, brief: p.agent.brief("induct-ticket.work"), calls: r.calls() }
    })(),
    (async () => {
      const r = recorder()
      const place = bindingOf(r.folder, "changed", [{ frame: "induct-ticket" }])
      const p = await product(cli, place)
      const atSetup = r.calls()
      writeFileSync(place, `${readFileSync(place, "utf8")}\n`)
      await p.ws.ticket(S1_TICKET)
      await until(p, "induct-ticket")
      seen["changed"] = { p, brief: p.agent.brief("induct-ticket.work"), calls: r.calls().slice(atSetup.length) }
    })(),
    (async () => {
      const r = recorder()
      // The build's evaluating frame, named for a working session.
      const p = await product(cli, bindingOf(r.folder, "evaluation", [{ frame: "judge-build", kind: "work" }]))
      const atSetup = r.calls()
      await p.ws.ticket(S1_TICKET)
      await until(p)
      seen["evaluation"] = { p, brief: p.agent.brief("write-build.evaluation"), calls: r.calls().slice(atSetup.length) }
    })(),
    (async () => {
      const r = recorder()
      // The build's evaluating frame, named for an evaluating session of its revision; the provider prints nothing, so no coverage.
      const p = await product(cli, bindingOf(r.folder, "evaluation-own", [{ frame: "judge-build", kind: "evaluation" }]))
      const atSetup = r.calls()
      await p.ws.ticket(S1_TICKET)
      await until(p)
      seen["evaluation own"] = { p, brief: p.agent.brief("write-build.evaluation"), calls: r.calls().slice(atSetup.length) }
    })(),
    (async () => {
      const r = recorder()
      const p = await product(cli, undefined)
      byHand(p, bindingOf(r.folder, "by-hand", [{ frame: "induct-ticket" }, { frame: "write-specification" }]))
      await p.ws.ticket(S1_TICKET)
      await until(p, "induct-ticket")
      const brief = p.agent.brief("induct-ticket.work")
      const calls = r.calls()
      byHand(p, undefined)
      await p.ws.answer("yes")
      await until(p, "write-specification")
      seen["by hand"] = { p, brief, calls, later: p.agent.brief("write-specification.work") }
    })(),
    (async () => {
      const own = temporary("stdo-builder-context-fixtures-")
      cpSync(S1_FIXTURES, own, { recursive: true })
      const p = await product(cli, undefined, own)
      await p.ws.ticket(S1_TICKET)
      await until(p)
      cpSync(join(S1_FIXTURES, "..", "s1-name"), own, { recursive: true })
      await p.ws.ticket(NAMED_TICKET)
      await until(p, "write-build")
      const work = p.agent.brief("write-build.work")
      named = work === undefined ? {} : { work }
    })(),
    (async () => {
      const own = temporary("stdo-builder-context-fixtures-")
      cpSync(S1_FIXTURES, own, { recursive: true })
      const p = await product(cli, undefined, own)
      await p.ws.ticket(S1_TICKET)
      await until(p)
      cpSync(join(S1_FIXTURES, "..", "s1-name"), own, { recursive: true })
      await p.ws.ticket(NAME_TICKET)
      await until(p, "write-build")
      const work = p.agent.brief("write-build.work")
      plain = work === undefined ? {} : { work }
    })()
  ])
}, 900_000)

afterAll(clean)

describe("where no context is given (REQ-ALG-007, REQ-FLOW-002)", () => {
  it("REQ-ALG-007-A19: on a product set up with no binding, the settings record none and no brief says anything of a context (REQ-FLOW-002)", () => {
    const n = seen["none"]
    expect(JSON.parse(n?.p.ws.read(".stdo-builder", "settings.json") ?? "{}")).not.toHaveProperty("context")
    expect(n?.p.setup.out).not.toContain("context binding")
    expect(n?.brief).toBeDefined()
    expect(contextLines(n?.brief)).toEqual([])
    expect(lineOf(n?.brief, "- do not read:")).not.toContain("context")
  })

  it("REQ-FLOW-002: set-up given a binding that is not there is refused, exit 2, and writes no settings", () => {
    expect(refused.said.code, refused.said.out).toBe(2)
    expect(refused.said.out).toContain("Set-up is refused, and nothing is written: the context binding")
    expect(refused.settings).toBe(false)
  })

  it("REQ-FLOW-002 acceptance: set-up given a binding whose provider is not on the machine records the binding, names the provider, and installs and fetches nothing; the brief names that gap", () => {
    const a = seen["absent"]
    expect(a?.p.setup.out).toContain("The provider it names, Purpose Context (`sh no-provider/context.sh`), is not on this machine. Set-up installs and fetches nothing for it")
    expect(JSON.parse(a?.p.ws.read(".stdo-builder", "settings.json") ?? "{}")).toHaveProperty("context")
    expect(lineOf(a?.brief, "- context standing:")).toContain("none of the provider: Purpose Context is not on this machine, and the framework installs and fetches nothing")
    expect(lineOf(a?.brief, "- context standing:")).toContain("No earlier answer of this context stands for this work.")
  })

  it("REQ-ALG-007: with the binding changed since set-up recorded it, nothing it names is used: its provider's command is not run, the brief gives no place of it and no leave to read it, and names the gap, the owners and that no earlier answer stands", () => {
    const c = seen["changed"]
    expect(c?.calls).toEqual([])
    expect(lineOf(c?.brief, "- context:")).toContain("is not what the settings record: the sha256 of its content differs from the identity they record, so nothing it names is used, its provider is not run, and no context of it is given.")
    expect(c?.brief).not.toContain("CONTEXT.md")
    const standing = lineOf(c?.brief, "- context standing:")
    expect(standing).toContain("Checks made for this brief: none of the provider; the framework's own: the binding against the identity the settings record: fails.")
    expect(standing).toContain("No earlier answer of this context stands for this work.")
    expect(lineOf(c?.brief, "- context owners:")).toContain("what the context would have covered falls to its owner, each by its place: the method's law to the sections of the method release this packet names")
    expect(lineOf(c?.brief, "- do not read:")).not.toContain("the context named here may be read")
  })

  it("REQ-ALG-007: an evaluating session whose frame the binding names a working session's context under is given none of it: no place, no leave to read it, no call of the provider, and it names that gap", () => {
    const e = seen["evaluation"]
    expect(e?.brief).toBeDefined()
    expect(e?.calls).toEqual([])
    expect(lineOf(e?.brief, "- context:")).toBe(`- context: the binding names, under this frame's name, a context for a working session of revision ${revisionOf("judge-build") ?? 0}; it is not given to this session, its provider is not run, and it is no evidence.`)
    expect(e?.brief).not.toContain("CONTEXT.md")
    expect(lineOf(e?.brief, "- context standing:")).toContain("the framework's own: the kind of session: fails. No earlier answer of this context stands for this work.")
    expect(lineOf(e?.brief, "- context owners:")).toContain("the assets it is judged against, at ")
    expect(lineOf(e?.brief, "- do not read:")).not.toContain("the context named here may be read")
    expect(lineOf(e?.brief, "- start:")).toBe("- start: build_tenants/main/tests/run.sh (a check's command names it).")
  })

  it("REQ-ALG-007: an evaluating session whose frame, revision and kind the binding names a context for, which carries no coverage, is given none of it: its provider is asked, and the brief names the gap and the owners, with no place of the context or of the provider's results, and no leave to read", () => {
    const e = seen["evaluation own"]
    expect(e?.brief).toBeDefined()
    expect(e?.calls).toContain("select")
    expect(lineOf(e?.brief, "- context:")).toBe(`- context: the binding names a context for this frame, of revision ${revisionOf("judge-build") ?? 0}, for an evaluating session, and it carries no coverage for this session; so it is not given to this session, neither its place nor the place of its provider's results is named, and it is no evidence.`)
    for (const place of ["CONTEXT", "delivery/", ".stdo-builder/local/context"]) expect(e?.brief).not.toContain(place)
    const standing = lineOf(e?.brief, "- context standing:")
    expect(standing).toContain("- context standing: no coverage, whatever the standing of its bytes: its bytes are not verified. Checks made for this brief: none of the provider: Purpose Context is not on this machine")
    expect(standing).toContain("No earlier answer of this context stands for this work.")
    expect(lineOf(e?.brief, "- context owners:")).toContain("what the context would have covered falls to its owner, each by its place:")
    expect(lineOf(e?.brief, "- do not read:")).not.toContain("the context named here may be read")
  })

  it("REQ-FLOW-002: a binding the user records in the settings by hand is read as it stands, and once the user removes it by hand, no brief says anything of a context", () => {
    const h = seen["by hand"]
    expect(h?.calls).toContain("select")
    expect(lineOf(h?.brief, "- context standing:")).toContain("No earlier answer of this context stands for this work.")
    expect(h?.later).toBeDefined()
    expect(contextLines(h?.later)).toEqual([])
    expect(lineOf(h?.later, "- do not read:")).not.toContain("context")
  })
})

describe("where the work starts, from the ticket's words (REQ-ALG-007 acceptance)", () => {
  it("REQ-ALG-007-A21: on the product S1 built, under a ticket that names a file of the code and a requirement S1 states, the build's working brief names each as where the work starts, the requirement by the line that states it, beside the test file that what the checks last found names", () => {
    expect(lineOf(named.work, "- start:")).toBe(`- start: build_tenants/main/code/hello.sh (the ticket names it); build_tenants/main/tests/run.sh (the last findings name it and a check's command names it); REQ-HELLO-001 at ${HELLO_001_AT}.`)
  })

  it("REQ-ALG-007-A21: on the product S1 built, under a ticket whose words name no requirement and no path and ask for an option on the existing command and for its existing tests to cover it, the build's working brief names the test file the command line of the tests' check runs as where the work starts", () => {
    expect(plain.work).toBeDefined()
    expect(lineOf(plain.work, "- start:")).toBe("- start: build_tenants/main/tests/run.sh (the last findings name it and a check's command names it).")
    expect(lineOf(plain.work, "- not found:")).toBe("")
  })

  it("REQ-ALG-007-A23: a path the ticket names that the workspace does not hold, and a requirement name none of the assets states, is each named as not found, and the brief's other parts are as they would be", () => {
    expect(lineOf(named.work, "- not found:")).toBe("- not found: build_tenants/main/tests/name.test.sh (the ticket names it); REQ-HELLO-009 (the ticket gives it, and none of the assets states it).")
    expect(contextLines(named.work)).toEqual([])
    for (const start of ["- produce: design at build_tenants/main/design", "- rests on: requirements at specification/requirements", "- check \"the tests pass\": yes where `sh build_tenants/main/tests/run.sh` exits with 0, run in this folder."]) {
      expect(named.work).toContain(start)
    }
  })
})
