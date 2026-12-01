/**
 * A page names what it cites by a stable name, and the framework checks it
 * (REQ-METHOD-007, D272). The method's graph declares the reference check of
 * the intent, the product definition, the requirements and the design; the
 * framework runs it with the method's manager over the asset's pages, against
 * the definition file, and a page that cites a section by its number keeps
 * the vector that writes it open, with the line named. Whether the manager
 * has the check is asked of it once in a run; where it has none, the run says
 * so once, runs none and gives no packet a line of it.
 *
 * The managers here are stand-ins first on the path, which pass every other
 * command to the manager that was first before them: one that has the check
 * and finds a breach on each line that cites a section by its number, and one that has
 * none, as a manager released before the check. Where
 * `STDO_REFERENCE_MANAGER` names the folder of a manager that has the
 * method's own check, the same case is run with it.
 *
 * @uses C14
 * @is REQ-METHOD-007 REQ-ALG-007
 */
import { spawnSync } from "node:child_process"
import { chmodSync, existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { declarationsOf } from "../src/flows/workspace.js"
import { declaredAt, declares, without } from "../src/algorithms/well_formed.js"
import { fixtureAgent } from "./script_agent.js"
import { build, clean, tenant, methodGraph, S1_FIXTURES, S1_TICKET, temporary, Workspace, write } from "./scenario_driver.js"

afterAll(clean)
const cli = build()
const lines = (text: string, prefix: string): readonly string[] => text.split("\n").filter((l) => l.startsWith(prefix))

/** The run's words where the manager has no reference check (D272). */
const NONE = "The method's manager has no reference check, so this run checked no page for how it cites what it names."
/** The packet's line of the requirements' reference check (REQ-ALG-007, D272). */
const LINE = `- check "the requirements name what they cite by a stable name": yes where each page in specification/requirements names what it cites by a stable name`
/** A line that cites a section of the method by its number, which the first session that writes the specification adds to the requirements: it breaks the rule on purpose, so it is kept among the fixtures (D273). */
const CITES = readFileSync(join(tenant, "tests", "fixtures", "references", "cites.txt"), "utf8").trimEnd()
const PAGE = "specification/requirements/HELLO.md"
/** The line the first session adds: the one after the fixture's last. */
const AT = readFileSync(join(S1_FIXTURES, "write-specification", "work", "files", PAGE), "utf8").split("\n").length

/**
 * A stand-in for the method's manager, first on the path. Every command but the reference check goes to the manager first on the path
 * before it. With `has`, the reference check answers its help, and reports, as the method's check does, a breach of the kind
 * `section-number` on each line of the pages given that cites a section by its number; without it, the command is not known, and it exits with 2.
 * Each call is kept, one per line.
 */
function manager(env: NodeJS.ProcessEnv, has: boolean): { readonly bin: string; readonly calls: () => readonly (readonly string[])[] } {
  const real = spawnSync("/bin/sh", ["-c", "command -v stdo"], { env, encoding: "utf8" }).stdout.trim()
  const bin = temporary("stdo-references-manager-")
  const calls = join(bin, "calls")
  write(join(bin, "stdo"), `#!${process.execPath}
const fs = process.getBuiltinModule("node:fs")
const path = process.getBuiltinModule("node:path")
const child = process.getBuiltinModule("node:child_process")
const args = process.argv.slice(2)
fs.appendFileSync(${JSON.stringify(calls)}, JSON.stringify(args) + "\\n")
if (args[0] !== "check-references") process.exit(child.spawnSync(${JSON.stringify(real)}, args, { stdio: "inherit" }).status ?? 1)
if (!${has}) { process.stderr.write("stdo: argument command: invalid choice: 'check-references'\\n"); process.exit(2) }
if (args[1] === "--help") { console.log("usage: stdo check-references --definition DEFINITION [--json] [paths ...]"); process.exit(0) }
const pages = (p) => fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((n) => pages(path.join(p, n))) : [p]
const breaches = args.slice(args.indexOf("--json") + 1).flatMap(pages).flatMap((f) => fs.readFileSync(f, "utf8").split("\\n").flatMap((l, i) =>
  /section [0-9]/.test(l) ? [{ path: f, line: i + 1, kind: "section-number", text: /section [0-9]+/.exec(l)[0], in_code: false, instead: "cite the section by its heading" }] : []))
console.log(JSON.stringify({ kind: "stdo.reference-binding-check", valid: breaches.length === 0, breaches }))
process.exit(breaches.length === 0 ? 0 : 1)
`)
  chmodSync(join(bin, "stdo"), 0o700)
  return { bin, calls: () => (existsSync(calls) ? readFileSync(calls, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as string[]) : []) }
}

/** S1 to the user's answer on the specification: the induction, its answer, and the run that writes the specification. */
async function toSpecification(ws: Workspace) {
  await ws.ticket(S1_TICKET)
  const first = await ws.run("")
  expect(first.out).toContain("waits for your answer on induct-ticket")
  await ws.answer("yes")
  return { first, second: await ws.run("") }
}

describe("REQ-METHOD-007 the method's graph declares the reference check of the specification and the design", () => {
  it("the intent, the product definition, the requirements and the design each declare one, and the tests and the code none", () => {
    const graph = methodGraph()
    expect(declares(graph, "references")).toBe(true)
    const of = (node: string) => declaredAt(graph, node).filter((c) => c.run.kind === "references").map((c) => c.name)
    expect(["intent", "product", "requirements", "design", "tests", "code"].map(of)).toEqual([
      ["the intent names what it cites by a stable name"],
      ["the product definition names what it cites by a stable name"],
      ["the requirements name what they cite by a stable name"],
      ["the design names what it cites by a stable name"],
      [],
      []
    ])
  })

  it("the graph as a run without the check sees it gives no node one, and what each node declares of itself is unchanged (D168, D272)", () => {
    const graph = methodGraph()
    const seen = without(graph, "references")
    expect(["intent", "product", "requirements", "design"].flatMap((node) => declaredAt(seen, node)).filter((c) => c.run.kind === "references")).toEqual([])
    expect(declaredAt(seen, "design").map((c) => c.name)).toEqual(["the design names every requirement and no other"])
    expect(declarationsOf(seen)).toEqual(declarationsOf(graph))
  })
})

describe("REQ-METHOD-007 the framework runs the reference check of what a session writes", () => {
  const real = process.env["STDO_REFERENCE_MANAGER"]
  // The manager STDO_REFERENCE_MANAGER names is a case only where it is set; the case below says, as skipped, where it is not.
  const cases: readonly (readonly [string, string | undefined])[] = [["a stand-in manager that has the check", undefined], ...(real === undefined ? [] : [["the manager STDO_REFERENCE_MANAGER names", real] as const])]

  it.each(cases)("with %s: requirements that cite a section by its number keep the vector open and the check names the line; the next session's pages pass, and the packet names the check in one line", async (_, named) => {
    const ws = new Workspace(cli)
    await ws.setup()
    const stand = manager(ws.env, true)
    ws.env.PATH = `${named ?? stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    // The first session that writes the specification cites a section of the method by its number; the next writes the fixture's pages again.
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    // Each session of it keeps, outside the workspace, what the checks of the one before found.
    const found = join(agent.state, "found")
    agent.each("write-specification.work", `if [ -f "$ROOT/.stdo-builder/local/found/write-specification.md" ]; then cat "$ROOT/.stdo-builder/local/found/write-specification.md" >> "${found}"; fi\n`)
    const { first, second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    for (const ran of [first, second]) expect(ran.out).not.toContain(NONE)
    // The check named the line by its path, its line and its kind, with the method's advice, and copied nothing of the page (D272).
    const said = readFileSync(found, "utf8")
    expect(said).toContain("## the requirements name what they cite by a stable name: no")
    expect(said).toContain(`${PAGE}:${AT}: section-number: cite the section by its heading`)
    expect(said).not.toContain(CITES)
    // The packet names the check in its one line (REQ-ALG-007).
    const brief = agent.brief("write-specification.work") ?? ""
    expect(lines(brief, "- check \"the requirements name")).toHaveLength(1)
    expect(lines(brief, LINE)).toHaveLength(1)
    expect(brief).toContain("never by a copied release version, content digest or position such as a section number, an ordinal or a line, and the framework checks it with the method's manager")
    if (named === undefined) {
      // The manager was asked once in each run whether it has the check, and the check was run against the definition file on the asset's places.
      const calls = stand.calls().filter((c) => c[0] === "check-references")
      expect(calls.filter((c) => c[1] === "--help")).toHaveLength(2)
      const settings = JSON.parse(readFileSync(ws.path(".stdo-builder", "settings.json"), "utf8")) as { readonly definition: string }
      expect(calls).toContainEqual(["check-references", "--definition", settings.definition, "--json", "specification/requirements"])
    }
  }, 180_000)

  it.skipIf(real === undefined)("STDO_REFERENCE_MANAGER names a manager that has the check (run where it is set)", () => {
    expect(spawnSync(join(real ?? "", "stdo"), ["check-references", "--help"], { encoding: "utf8" }).status).toBe(0)
  })

  it("with a manager that has no reference check, a run says so once, runs none, gives no packet a line of it, and closes each step as it would without it", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    const none = manager(ws.env, false)
    ws.env.PATH = `${none.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    const { first, second } = await toSpecification(ws)
    for (const ran of [first, second]) expect(lines(ran.out, NONE)).toHaveLength(1)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    expect(agent.brief("write-specification.work") ?? "").not.toContain("cites by a stable name")
    expect(agent.brief("write-specification.work") ?? "").not.toContain("cite by a stable name")
    expect(none.calls().filter((c) => c[0] === "check-references")).toEqual([["check-references", "--help"], ["check-references", "--help"]])
  }, 180_000)
})
