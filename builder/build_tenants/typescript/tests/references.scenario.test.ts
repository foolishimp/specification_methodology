/**
 * A page names what it cites by a stable name, and the framework checks it
 * (REQ-METHOD-007, D272, D274). The method's graph declares the reference
 * check of the intent, the product definition, the requirements, the design,
 * the tests and the code; the framework runs it with the method's manager over
 * the asset's pages, against the definition file. In a product whose
 * definition file records adoption of the method's rule, a page that cites a
 * section by its number keeps the vector that writes it open, with the line
 * named; in one that records none, the method's check measures and judges
 * nothing, and the run says once how many lines it found. Whether the manager
 * has the check is asked of it once in a run; where it has none, a product
 * that records adoption is stopped at the check, which says what to install,
 * and any other is run without it, with one line that says so.
 *
 * The managers here are stand-ins first on the path, which pass every other
 * command to the manager that was first before them: one whose check judges,
 * finding a breach on each line that cites a section by its number; one whose
 * check reports the same lines as a measure; and one that has none, as a
 * manager released before the check. A stand-in that has the check may also
 * have no command for the method's names record, as a manager released with
 * the check and before the record; one that has it passes the command on as
 * any other (D282). A stand-in that has the check gives a line that holds
 * `NOTED` as a note, which never changes its exit, as the method's check
 * gives a form whose standing rests on what the prose means (D283). A stand-in that has the check may also
 * list places under those it is given as not read, each with a reason, as the
 * method's check does; the run says them once (D279). The product's adoption is the user's
 * change by hand to the definition file set-up wrote, committed before the
 * first run (D274). Where `STDO_REFERENCE_MANAGER` names the folder of a
 * manager that has the method's own check, the case is run with it, on the
 * definition as set-up wrote it.
 *
 * @uses C14
 * @is REQ-METHOD-007 REQ-ALG-007
 */
import { execFileSync, spawnSync } from "node:child_process"
import { chmodSync, existsSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { declarationsOf } from "../src/flows/workspace.js"
import { namesRecordOf } from "../src/algorithms/trespass.js"
import { checksOf, declaredAt, declares, without } from "../src/algorithms/well_formed.js"
import { fixtureAgent } from "./script_agent.js"
import { build, clean, tenant, methodGraph, S1_FIXTURES, S1_TICKET, s1ToRequirements, s1Whole, temporary, Workspace, write, type Said } from "./scenario_driver.js"

afterAll(clean)
const cli = build()
const lines = (text: string, prefix: string): readonly string[] => text.split("\n").filter((l) => l.startsWith(prefix))

/** The run's words where the manager has no reference check and the product records no adoption (D272). */
const NONE = "The method's manager has no reference check, so this run checked no page for how it cites what it names."
/** The run's words where a reference check of the run measured the product's pages (D274): their start, before the definition file's name. */
const MEASURED = "The method's reference check measured this product's pages and judged none, since the definition file "
/** What a check says where the product records adoption and the manager has no reference check (D274). */
const INSTALL = "install the manager of the method release the definition file names, which has stdo check-references, first on your PATH"
/** The packet's line of the requirements' reference check (REQ-ALG-007, D272). */
const LINE = `- check "the requirements name what they cite by a stable name": yes where each page in specification/requirements names what it cites by a stable name`
/** A line that cites a section of the method by its number, which the first session that writes the specification adds to the requirements: it breaks the rule on purpose, so it is kept among the fixtures (D273). */
const CITES = readFileSync(join(tenant, "tests", "fixtures", "references", "cites.txt"), "utf8").trimEnd()
const PAGE = "specification/requirements/HELLO.md"
/** The line the first session adds: the one after the fixture's last. */
const AT = readFileSync(join(S1_FIXTURES, "write-specification", "work", "files", PAGE), "utf8").split("\n").length
/** The run's words where a reference check of the run listed places it did not read (D279): their start. */
const UNREAD = "The method's reference check did not read "
/** The method's rule of reference binding, by the name a definition file records its adoption under. */
const RULE = "reference-binding"
const USER = ["-c", "user.name=User", "-c", "user.email=user@example.com"]
/** A line the stand-ins' checks give as a note, never as a breach (D283). */
const NOTED = "Hello greets whoever runs it, as the stand-in marks for a note."
/** The message of a commit of the user's change by hand (D259). */
const BY_HAND = "what the user changed by hand"

/** What the stand-in's check does: judges, as for a product that records adoption; reports a measure, as for one that records none; or is not there. */
type Mode = "judges" | "measures" | "none"
/** A file in the stand-in's folder while which its check gives no report and exits with 3, so the framework cannot run it (D284). */
const CANNOT = "cannot"
/** A file in the stand-in's folder while which its check is the method's own, that of the manager first on the path before it (D284). */
const REAL = "real"
/** A file in the stand-in's folder while which, once the manager first on the path before it wrote the names record, it puts a folder at the framework's note, so the framework cannot note the write (D286). */
const UNNOTED = "unnoted"
/** A file in the stand-in's folder while which, once the manager first on the path before it wrote the names record, it exits with 2 (D286). */
const FAILS = "fails"
/** The stand-in's switch: once the manager has written the names record, it ends the run that started it with the kill signal (D288). */
const KILLS = "kills"
/**
 * The stand-in's switch: where the working session's packet on write-specification is in the folder it was run in, its check writes `STRAYED`
 * there once, as a process the framework does not find writes after the session's comparison and before the step's commit (D288).
 */
const STRAY = "stray"
/** The file the stand-in writes while `STRAY` is set, outside what any step writes. */
const STRAYED = "stray.txt"
/** While this is in the stand-in manager's folder, its next reference check moves main once, by a commit of git alone that adds `NOTES.md` (D284). */
const MOVES = "moves"
/** Where the framework notes what the manager wrote, from the workspace's folder (D284). */
const NOTE = ".stdo-builder/local/names.json"
/** Why the framework commits the method's names record alone, as its commits say (D283). */
const NAMES_RECORD = "the method's names record"

/**
 * A stand-in for the method's manager, first on the path. Every command but the reference check goes to the manager first on the path
 * before it. Where it has the check, the check answers its help, and reports, as the method's check does, a breach of the kind
 * `section-number` on each line of the pages given that cites a section by its number: judged, exit 1 where there is one, or as a measure,
 * exit 0. Without it, the command is not known, and it exits with 2. The places `unread` gives, each with its reason, are listed in its
 * report as not read and are not read, where they lie under the places given, as the method's check lists them; one marked `present` is
 * listed only while a file is there, as the method's check lists a generated record. With `names` false, the command that writes the
 * method's names record is not known, and it exits with 2, as a manager released with the check and before the record. Each line that holds
 * `NOTED` is listed as a note, apart from the breaches, and changes no exit. While `CANNOT` is in its folder, its check gives no report and
 * exits with 3; while `REAL` is, its check is that of the manager first on the path before it. Once that manager has written the names
 * record, while `UNNOTED` is in its folder it puts a folder at the framework's note in the folder it was run in, and while `FAILS` is, it
 * exits with 2; while `KILLS` is, it ends the run that started it with the kill signal, once. Each call is kept, one per line.
 */
function manager(env: NodeJS.ProcessEnv, mode: Mode, unread: readonly { readonly path: string; readonly reason: string; readonly present?: boolean }[] = [], names = true): { readonly bin: string; readonly calls: () => readonly (readonly string[])[] } {
  const real = spawnSync("/bin/sh", ["-c", "command -v stdo"], { env, encoding: "utf8" }).stdout.trim()
  const bin = temporary("stdo-references-manager-")
  const calls = join(bin, "calls")
  write(join(bin, "stdo"), `#!${process.execPath}
const fs = process.getBuiltinModule("node:fs")
const path = process.getBuiltinModule("node:path")
const child = process.getBuiltinModule("node:child_process")
const args = process.argv.slice(2)
fs.appendFileSync(${JSON.stringify(calls)}, JSON.stringify(args) + "\\n")
if (args[0] === "record-names" && !${JSON.stringify(names)}) { process.stderr.write("stdo: argument command: invalid choice: 'record-names'\\n"); process.exit(2) }
if (args[0] !== "check-references") {
  const status = child.spawnSync(${JSON.stringify(real)}, args, { stdio: "inherit" }).status ?? 1
  if (args[0] === "record-names" && args.includes("--write") && fs.existsSync(${JSON.stringify(join(bin, UNNOTED))})) {
    const note = path.join(process.cwd(), ${JSON.stringify(NOTE)})
    fs.rmSync(note, { force: true, recursive: true })
    fs.mkdirSync(note, { recursive: true })
  }
  if (args[0] === "record-names" && args.includes("--write") && fs.existsSync(${JSON.stringify(join(bin, FAILS))})) process.exit(2)
  if (args[0] === "record-names" && args.includes("--write") && fs.existsSync(${JSON.stringify(join(bin, KILLS))})) { fs.rmSync(${JSON.stringify(join(bin, KILLS))}); process.kill(process.ppid, "SIGKILL") }
  process.exit(status)
}
if (args[1] !== "--help" && fs.existsSync(${JSON.stringify(join(bin, STRAY))}) && fs.existsSync(path.join(process.cwd(), ".stdo-builder/local/briefs/write-specification.work.md"))) { fs.rmSync(${JSON.stringify(join(bin, STRAY))}); fs.writeFileSync(path.join(process.cwd(), ${JSON.stringify(STRAYED)}), "written after the session's comparison\\n") }
if (args[1] !== "--help" && fs.existsSync(${JSON.stringify(join(bin, MOVES))})) {
  fs.rmSync(${JSON.stringify(join(bin, MOVES))})
  const env = { ...process.env, GIT_INDEX_FILE: path.join(${JSON.stringify(bin)}, "index") }
  const git = (a, input) => child.execFileSync("git", a, { env, encoding: "utf8", ...(input === undefined ? {} : { input }) }).trim()
  git(["read-tree", "main"])
  const blob = git(["hash-object", "-w", "--stdin"], "# Notes\\n\\nWritten on main.\\n")
  git(["update-index", "--add", "--cacheinfo", "100644," + blob + ",NOTES.md"])
  git(["update-ref", "refs/heads/main", git(["-c", "user.name=User", "-c", "user.email=user@example.com", "commit-tree", git(["write-tree"]), "-p", "main", "-m", "the user writes notes on main"])])
}
if (${JSON.stringify(mode)} === "none") { process.stderr.write("stdo: argument command: invalid choice: 'check-references'\\n"); process.exit(2) }
if (args[1] !== "--help" && fs.existsSync(${JSON.stringify(join(bin, CANNOT))})) { process.stderr.write("stdo: the stand-in's check cannot be run now\\n"); process.exit(3) }
if (fs.existsSync(${JSON.stringify(join(bin, REAL))})) process.exit(child.spawnSync(${JSON.stringify(real)}, args, { stdio: "inherit" }).status ?? 1)
if (args[1] === "--help") { console.log("usage: stdo check-references --definition DEFINITION [--json] [paths ...]"); process.exit(0) }
const given = args.slice(args.indexOf("--json") + 1)
const under = (p, place) => p === place || p.startsWith(place + "/")
const not_read = ${JSON.stringify(unread)}.filter((u) => given.some((g) => under(u.path, g)) && (u.present !== true || fs.existsSync(u.path))).map((u) => ({ path: u.path, reason: u.reason }))
const pages = (p) => not_read.some((u) => u.path === p) ? [] : fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((n) => pages(path.join(p, n))) : [p]
const breaches = given.flatMap(pages).flatMap((f) => fs.readFileSync(f, "utf8").split("\\n").flatMap((l, i) =>
  /section [0-9]/.test(l) ? [{ path: f, line: i + 1, kind: "section-number", text: /section [0-9]+/.exec(l)[0], in_code: false, instead: "cite the section by its heading" }] : []))
const notes = given.flatMap(pages).flatMap((f) => fs.readFileSync(f, "utf8").split("\\n").flatMap((l, i) =>
  l.includes(${JSON.stringify(NOTED)}) ? [{ path: f, line: i + 1, kind: "ordinal", text: l, in_code: false, instead: "a note, not a breach: if it cites a place, cite it by its name" }] : []))
const measures = ${JSON.stringify(mode)} === "measures"
console.log(JSON.stringify({ kind: "stdo.reference-binding-check", valid: breaches.length === 0, invalid: [], ...(measures ? { standing: "measure", standing_reason: "measure" } : { standing: "predicate" }), not_read, breaches, notes }))
process.exit(breaches.length === 0 || measures ? 0 : 1)
`)
  chmodSync(join(bin, "stdo"), 0o700)
  return { bin, calls: () => (existsSync(calls) ? readFileSync(calls, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as string[]) : []) }
}

/** The calls that write the names record or run the reference check, in their order, help left out. */
const recordAndCheck = (calls: readonly (readonly string[])[]): readonly (readonly string[])[] =>
  calls.filter((c) => (c[0] === "record-names" || c[0] === "check-references") && c[1] !== "--help")

/** The definition file set-up wrote, by its name in the workspace's folder. */
const definitionOf = (ws: Workspace): string => (JSON.parse(readFileSync(ws.path(".stdo-builder", "settings.json"), "utf8")) as { readonly definition: string }).definition

/** Whether the definition file records the product's adoption of the rule. */
const adopts = (ws: Workspace): boolean => {
  const d = JSON.parse(readFileSync(ws.path(definitionOf(ws)), "utf8")) as { readonly constitution?: { readonly stdo?: { readonly adopted?: unknown } } }
  const listed = d.constitution?.stdo?.adopted
  return Array.isArray(listed) && listed.includes(RULE)
}

/** The user records, or removes, the product's adoption of the rule in the definition file, and commits it as a change by hand. */
function adopt(ws: Workspace, yes: boolean): void {
  if (adopts(ws) === yes) return
  const place = ws.path(definitionOf(ws))
  const d = JSON.parse(readFileSync(place, "utf8")) as { constitution: { stdo: Record<string, unknown> } }
  if (yes) d.constitution.stdo["adopted"] = [RULE]
  else delete d.constitution.stdo["adopted"]
  writeFileSync(place, `${JSON.stringify(d, null, 2)}\n`)
  ws.git([...USER, "commit", "-q", "-m", "the product's adoption of the rule, by hand", "--", definitionOf(ws)])
}

/**
 * The user makes, by hand, each place the definition file set-up wrote declares and no session has written yet: the goals and the build
 * tenant's design, tests and code, each with a page that cites nothing; and commits them, so the method's check reads a page at each declared
 * place, as on a product whose build is written.
 */
function surfaces(ws: Workspace): void {
  const pages = ["specification/GOALS.md", "build_tenants/main/design/README.md", "build_tenants/main/tests/README.md", "build_tenants/main/code/README.md"]
  for (const page of pages) write(ws.path(page), "# Made by hand\n\nThis page cites nothing.\n")
  ws.git(["add", "--", ...pages])
  ws.git([...USER, "commit", "-q", "-m", "the declared places, by hand", "--", ...pages])
}

/** The ticket's branch, the one branch under `stdo/`. */
const branchOf = (ws: Workspace): string => ws.git(["for-each-ref", "--format=%(refname:short)", "refs/heads/stdo/"]).trim()

/** The files a commit changes against its first parent, by their paths in the workspace. */
const changedBy = (ws: Workspace, commit: string): readonly string[] =>
  ws.git(["diff", "--name-only", "--no-renames", `${commit}^1`, commit]).split("\n").filter((l) => l !== "")

/**
 * Main moves by a commit that writes `text` at `path`, made by git alone while the folder stays on the ticket's branch with what it holds
 * not committed, as the user does from another working tree.
 */
function commitOnMain(ws: Workspace, path: string, text: string, message: string): void {
  const index = join(temporary("stdo-references-index-"), "index")
  const git = (args: readonly string[], input?: string): string =>
    execFileSync("git", ["-C", ws.root, ...args], { env: { ...ws.env, GIT_INDEX_FILE: index }, encoding: "utf8", ...(input === undefined ? {} : { input }) }).trim()
  git(["read-tree", "main"])
  const blob = git(["hash-object", "-w", "--stdin"], text)
  git(["update-index", "--add", "--cacheinfo", `100644,${blob},${path}`])
  const commit = git([...USER, "commit-tree", git(["write-tree"]), "-p", "main", "-m", message])
  git(["update-ref", "refs/heads/main", commit])
}

/** The commits on `branch` since `from`, oldest first, along the branch's first parents, with their subjects. */
const madeSince = (ws: Workspace, from: string, branch: string): readonly { readonly commit: string; readonly subject: string }[] =>
  ws.git(["log", "--reverse", "--first-parent", "--format=%H %s", `${from}..${branch}`]).split("\n").filter((l) => l !== "").map((l) => ({ commit: l.slice(0, 40), subject: l.slice(41) }))

/**
 * The user adds a heading to the requirements by hand, and the next run's reading has the manager write the record from it; the stand-in's
 * check then cannot be run, so the run stops before any commit of the record. `third` is that run; the stand-in's check can be run again once
 * it has ended.
 */
function stopsAfterTheRecord(ws: Workspace, bin: string): { readonly third: Promise<Said> } {
  writeFileSync(ws.path(PAGE), `${ws.read(PAGE) ?? ""}\n## Added by hand\n\nA heading of the user's.\n`)
  writeFileSync(join(bin, CANNOT), "")
  return { third: ws.run("").then((said) => (rmSync(join(bin, CANNOT)), said)) }
}

/** Whether the manager first on the workspace's path finds the names record current: what it would write now is what the file holds. */
const current = (ws: Workspace): boolean =>
  (JSON.parse(spawnSync("stdo", ["record-names", "--definition", definitionOf(ws), "--json"], { cwd: ws.root, env: ws.env, encoding: "utf8" }).stdout || "{}") as { readonly current?: boolean }).current === true

/** S1 to the user's answer on the specification: the induction, its answer, and the run that writes the specification. */
async function toSpecification(ws: Workspace) {
  await ws.ticket(S1_TICKET)
  const first = await ws.run("")
  expect(first.out).toContain("waits for your answer on induct-ticket")
  await ws.answer("yes")
  return { first, second: await ws.run("") }
}

describe("REQ-METHOD-007 the method's graph declares the reference check of every asset", () => {
  it("REQ-METHOD-007-A6: the intent, the product definition, the requirements, the design, the tests and the code each declare one", () => {
    const graph = methodGraph()
    expect(declares(graph, "references")).toBe(true)
    const of = (node: string) => declaredAt(graph, node).filter((c) => c.run.kind === "references").map((c) => c.name)
    expect(["intent", "product", "requirements", "design", "tests", "code"].map(of)).toEqual([
      ["the intent names what it cites by a stable name"],
      ["the product definition names what it cites by a stable name"],
      ["the requirements name what they cite by a stable name"],
      ["the design names what it cites by a stable name"],
      ["the tests name what they cite by a stable name"],
      ["the code names what it cites by a stable name"]
    ])
    // The build runs the reference checks of the three assets it writes, beside their other checks.
    const build = graph.graph.vectors.find((v) => v.name === "write-build")
    expect(build === undefined ? [] : checksOf(graph, build).filter((c) => c.run.kind === "references").map((c) => c.name)).toEqual([
      "the design names what it cites by a stable name",
      "the tests name what they cite by a stable name",
      "the code names what it cites by a stable name"
    ])
  })

  it("the graph as a run without the check sees it gives no node one, and what each node declares of itself is unchanged (D168, D272)", () => {
    const graph = methodGraph()
    const seen = without(graph, "references")
    expect(["intent", "product", "requirements", "design", "tests", "code"].flatMap((node) => declaredAt(seen, node)).filter((c) => c.run.kind === "references")).toEqual([])
    expect(declaredAt(seen, "design").map((c) => c.name)).toEqual(["the design names every requirement and no other"])
    expect(declaredAt(seen, "tests").map((c) => c.name)).toEqual(["the tests name every requirement and no other"])
    expect(declaredAt(seen, "code").map((c) => c.name)).toEqual(["the tests pass", "the code names every requirement and no other"])
    expect(declarationsOf(seen)).toEqual(declarationsOf(graph))
  })
})

describe("REQ-METHOD-007 the framework runs the reference check of what a session writes", () => {
  const real = process.env["STDO_REFERENCE_MANAGER"]

  it("REQ-METHOD-007-A1, REQ-METHOD-007-A2: with a manager whose check judges, in a product that records adoption, requirements that cite a section by its number keep the vector open and the check names the line; the next session's pages pass, and the packet names the check in one line", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    // The first session that writes the specification cites a section of the method by its number; the next writes the fixture's pages again.
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    // Each session of it keeps, outside the workspace, what the checks of the one before found.
    const found = join(agent.state, "found")
    agent.each("write-specification.work", `if [ -f "$ROOT/.stdo-builder/local/found/write-specification.md" ]; then cat "$ROOT/.stdo-builder/local/found/write-specification.md" >> "${found}"; fi\n`)
    const { first, second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    for (const ran of [first, second]) {
      expect(ran.out).not.toContain(NONE)
      expect(ran.out).not.toContain(MEASURED)
    }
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
    // The manager was asked once in each run whether it has the check, and the check was run against the definition file on the asset's places.
    const calls = stand.calls().filter((c) => c[0] === "check-references")
    expect(calls.filter((c) => c[1] === "--help")).toHaveLength(2)
    expect(calls).toContainEqual(["check-references", "--definition", definitionOf(ws), "--json", "specification/requirements"])
  }, 180_000)

  it("REQ-METHOD-007-A1: with a manager whose check judges and that has no command for the names record, in a product that records adoption, the check runs as before and no record is written (D282)", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges", [], false)
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    const { second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    // The manager was asked once in each run whether it has the command, and the command was never started.
    expect(stand.calls().filter((c) => c[0] === "record-names")).toEqual([["record-names", "--help"], ["record-names", "--help"]])
    expect(ws.read(namesRecordOf(definitionOf(ws)))).toBeUndefined()
  }, 180_000)

  it("REQ-METHOD-007, D283: with a manager whose check judges, in a product that records adoption, the framework has the manager write the names record once a reading, before the reading's first reference check, and commits it before the next session starts", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    // Each session of the specification keeps, outside the workspace, what git says of the record as it starts.
    const record = namesRecordOf(definitionOf(ws))
    const status = join(agent.state, "record-status")
    agent.each("write-specification.work", `git -C "$ROOT" status --porcelain -- ${record} >> "${status}"\n`)
    const { second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    const ran = recordAndCheck(stand.calls())
    const writes = ran.flatMap((c, i) => (c[0] === "record-names" ? [i] : []))
    // Each write comes before a reference check, and a reading that runs the checks of the intent, the product definition and the requirements
    // writes the record once, before the first of them.
    expect(writes.length).toBeGreaterThan(0)
    for (const i of writes) expect(ran[i + 1]?.[0], JSON.stringify(ran)).toBe("check-references")
    expect(writes.length, JSON.stringify(ran)).toBeLessThan(ran.length - writes.length)
    // The second session found the record its step's reading wrote committed on the ticket's branch.
    expect(readFileSync(status, "utf8").trim()).toBe("")
    expect(ws.git(["status", "--porcelain", "--", record]).trim()).toBe("")
  }, 180_000)

  it("REQ-ALG-008, D284: a working session that writes the names record itself, with the manager's command, as the method's bootstrap block tells an agent, changed a file outside what its step writes: it is named to the user, and nothing of the step is committed", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.each("write-specification.work", `stdo record-names --definition ${definitionOf(ws)} --write\n`)
    const record = namesRecordOf(definitionOf(ws))
    const { second } = await toSpecification(ws)
    expect(stand.calls()).toContainEqual(["record-names", "--definition", definitionOf(ws), "--write"])
    // No reading had the manager write the record before the session, since no page of the requirements was there: the session's write is
    // its own, and the user rules on it.
    expect(second.out).toContain("waits for your ruling")
    expect(second.out).toContain(`- ${record} (added)`)
    expect(second.out).not.toContain("waits for your answer on write-specification")
    expect(ws.git(["status", "--porcelain", "--", record]).trim()).not.toBe("")
  }, 180_000)

  it("REQ-ALG-008, D284: in a product that records no adoption, a working session that overwrites a tracked file at the names record's place, outside what its step writes, is named to the user, and nothing of the step is committed", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, false)
    const stand = manager(ws.env, "measures")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    // A file of the user's own whose name is the place the method gives the record, committed by hand.
    const record = namesRecordOf(definitionOf(ws))
    const OWN = `{"kind": "the user's own file"}\n`
    write(ws.path(record), OWN)
    ws.git(["add", "--", record])
    ws.git([...USER, "commit", "-q", "-m", "a file of the user's, by hand", "--", record])
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '{"kind": "overwritten by the session"}' > ${record}\n`)
    const { second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
    // The manager wrote no record: the product records no adoption.
    expect(stand.calls().filter((c) => c[0] === "record-names" && c.includes("--write"))).toEqual([])
    expect(second.out).toContain("waits for your ruling")
    expect(second.out).toContain(`${record} (changed)`)
    expect(second.out).not.toContain("waits for your answer on write-specification")
    // The ticket's branch holds the user's file as it was; the overwrite lies in the folder, not committed.
    expect(ws.git(["show", `${branchOf(ws)}:${record}`])).toBe(OWN)
    expect(ws.read(record)).not.toBe(OWN)
  }, 180_000)

  it("REQ-FLOW-001, D284: each commit on the ticket's branch that holds the names record holds it alone, never with the files a step or a session wrote", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    const { second } = await toSpecification(ws)
    expect(second.out).toContain("waits for your answer on write-specification")
    const record = namesRecordOf(definitionOf(ws))
    const holding = madeSince(ws, "main", branchOf(ws)).filter((c) => changedBy(ws, c.commit).includes(record))
    expect(holding.length).toBeGreaterThan(0)
    for (const c of holding) {
      expect(changedBy(ws, c.commit), c.subject).toEqual([record])
      expect(c.subject.endsWith(NAMES_RECORD), c.subject).toBe(true)
    }
    // The step's own commit holds the pages the session wrote, and not the record.
    const step = madeSince(ws, "main", branchOf(ws)).filter((c) => c.subject.startsWith("step write-specification:") && !c.subject.endsWith(NAMES_RECORD))
    expect(step.length).toBeGreaterThan(0)
    for (const c of step) expect(changedBy(ws, c.commit), c.subject).not.toContain(record)
    expect(current(ws)).toBe(true)
  }, 180_000)

  /**
   * S1 to the user's answer on the specification, with the stand-in manager given `mode` (D286): what the checks found of write-specification. The
   * record the manager wrote in the reading after the session is committed alone, before the step's own commit at the stop, which holds the
   * session's pages and not the record; the folder holds the record as committed.
   */
  async function aloneAtTheStop(mode: typeof UNNOTED | typeof FAILS): Promise<string> {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    writeFileSync(join(stand.bin, mode), "")
    const { second } = await toSpecification(ws)
    expect(recordAndCheck(stand.calls()).map((c) => c[0])).toContain("record-names")
    expect(second.out).toContain("could not be run")
    const record = namesRecordOf(definitionOf(ws))
    const made = madeSince(ws, "main", branchOf(ws))
    const seen = JSON.stringify(made.map((c) => ({ subject: c.subject, files: changedBy(ws, c.commit) })))
    const holding = made.filter((c) => changedBy(ws, c.commit).includes(record))
    for (const c of holding) expect.soft(changedBy(ws, c.commit), `the record is committed beside other files by "${c.subject}": ${seen}`).toEqual([record])
    expect(holding.length, seen).toBeGreaterThan(0)
    for (const c of holding) expect(c.subject.endsWith(NAMES_RECORD), c.subject).toBe(true)
    const step = made.find((c) => c.subject === "step write-specification: a check could not be run")
    expect(step, seen).toBeDefined()
    expect(changedBy(ws, step?.commit ?? "")).toContain(PAGE)
    expect(changedBy(ws, step?.commit ?? "")).not.toContain(record)
    expect(made.findIndex((c) => c === step), seen).toBeGreaterThan(made.findIndex((c) => c === holding[0]))
    expect(ws.git(["status", "--porcelain", "--", record]).trim()).toBe("")
    return ws.read(".stdo-builder", "local", "found", "write-specification.md") ?? ""
  }

  // The reviewer's case: the manager wrote the record and the framework's bookkeeping failed (D286).
  it("D286: where the file refuses the note of the names record the manager wrote, the note is held for the run and the record committed alone, before the step's own commit, which holds the pages the session wrote and not the record; the check of the step could not be run, and what the checks found names the note's place", async () => {
    const found = await aloneAtTheStop(UNNOTED)
    expect(found).toContain(NOTE)
    expect(found).toContain("committed alone")
  }, 300_000)

  it("D286: a record command that exits with 2 after it wrote the record: the framework notes the write and commits it alone, before the step's own commit, which holds the pages the session wrote and not the record; the check of the step could not be run", async () => {
    expect(await aloneAtTheStop(FAILS)).toContain("is noted")
  }, 300_000)

  /** The commits on `branch` since `from`, each with its subject and the files it changes, as one text for a failure's words. */
  const seenSince = (ws: Workspace, from: string, branch: string): string =>
    JSON.stringify(madeSince(ws, from, branch).map((c) => ({ subject: c.subject, files: changedBy(ws, c.commit) })))

  /**
   * A folder holding a `git`, to put first on the framework's path: it passes every call to the git the user's path finds but, once, the
   * `commit-tree` whose message is `message`, which it refuses, or where `kill` is set, ends the run that called it with the kill signal (D288).
   */
  const gitOnce = (ws: Workspace, message: string, kill: boolean): string => {
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { env: ws.env, encoding: "utf8" }).trim()
    const bin = temporary("stdo-references-git-once-")
    const done = join(bin, "done")
    write(join(bin, "git"), [
      "#!/bin/sh",
      `case "$*" in *"commit-tree "*"-m ${message}") if [ ! -e "${done}" ]; then : > "${done}"; ${kill ? "kill -9 $PPID; exit 137" : `echo "fatal: the stand-in refuses this commit" >&2; exit 128`}; fi ;; esac`,
      `exec "${real}" "$@"`,
      ""
    ].join("\n"))
    chmodSync(join(bin, "git"), 0o755)
    return bin
  }

  /**
   * S1 to the run that writes the specification, with the stand-in manager given `mode` where one is named, and a `git` first on the path
   * that refuses, or kills the run at, the commit whose message is `message`. Then, with git and the manager as they are and the folder put at
   * the note's place removed, the next run: it commits the session's pages as the step's result and the names record alone, commits nothing as
   * the user's change by hand, asks nothing on what changed, and asks the user on the specification (REQ-ALG-008, REQ-FLOW-003-S1, D288).
   */
  async function stoppedBeforeTheStep(mode: typeof UNNOTED | undefined, message: string, kill: boolean): Promise<{ readonly stopped: Said; readonly next: Said }> {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    const path = ws.env.PATH
    ws.env.PATH = `${stand.bin}:${path}`
    fixtureAgent(ws, S1_FIXTURES)
    await ws.ticket(S1_TICKET)
    expect((await ws.run("")).out).toContain("waits for your answer on induct-ticket")
    await ws.answer("yes")
    if (mode !== undefined) writeFileSync(join(stand.bin, mode), "")
    ws.env.PATH = `${gitOnce(ws, message, kill)}:${stand.bin}:${path}`
    const branch = branchOf(ws)
    const before = ws.git(["rev-parse", branch]).trim()
    const stopped = await ws.run("")
    ws.env.PATH = `${stand.bin}:${path}`
    if (mode !== undefined) rmSync(join(stand.bin, mode))
    rmSync(ws.path(NOTE), { recursive: true, force: true })
    const record = namesRecordOf(definitionOf(ws))
    const left = ws.git(["status", "--porcelain", "--untracked-files=all"])
    expect(left, `${stopped.out}\n${seenSince(ws, before, branch)}`).toContain(PAGE)
    const next = await ws.run("")
    const first = next.out.split("\n")[0] ?? ""
    expect(first, next.out).not.toMatch(/^This run first committed/)
    const made = madeSince(ws, before, branch)
    const seen = JSON.stringify(made.map((c) => ({ subject: c.subject, files: changedBy(ws, c.commit) })))
    expect(made.map((c) => c.subject), seen).not.toContain(BY_HAND)
    const holding = made.filter((c) => changedBy(ws, c.commit).includes(record))
    expect(holding.length, seen).toBeGreaterThan(0)
    for (const c of holding) expect(changedBy(ws, c.commit), seen).toEqual([record])
    const result = made.find((c) => c.subject === "the result of the step on write-specification")
    expect(result, seen).toBeDefined()
    expect(changedBy(ws, result?.commit ?? "")).toContain(PAGE)
    expect(changedBy(ws, result?.commit ?? "")).not.toContain(record)
    expect(next.out).not.toContain("While the session on")
    expect(next.out).toContain("waits for your answer on write-specification")
    expect(ws.git(["status", "--porcelain", "--", record]).trim()).toBe("")
    return { stopped, next }
  }

  // D284's limit: a kill between the manager's exit and the framework's witness of the write (D288).
  it("REQ-ALG-008, REQ-FLOW-003-S1, D288: the run is killed as the manager's record command ends, before the framework witnesses what it wrote; the next run asks the user on the names record alone, and commits neither it nor the session's pages as the user's change by hand", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    await ws.ticket(S1_TICKET)
    expect((await ws.run("")).out).toContain("waits for your answer on induct-ticket")
    await ws.answer("yes")
    writeFileSync(join(stand.bin, KILLS), "")
    const branch = branchOf(ws)
    const before = ws.git(["rev-parse", branch]).trim()
    await ws.run("")
    const record = namesRecordOf(definitionOf(ws))
    expect(ws.git(["status", "--porcelain", "--untracked-files=all"])).toContain(record)
    const next = await ws.run("")
    expect(next.out.split("\n")[0] ?? "", next.out).not.toMatch(/^This run first committed/)
    expect(next.out).toContain(`- ${record} (added)`)
    expect(next.out).not.toContain(`- ${PAGE}`)
    expect(madeSince(ws, before, branch).map((c) => c.subject), seenSince(ws, before, branch)).not.toContain(BY_HAND)
    expect(ws.git(["status", "--porcelain", "--untracked-files=all"])).toContain(PAGE)
  }, 300_000)

  // The user's three cases of a run that stopped after its session wrote pages and before the step was committed (D288).
  it("REQ-ALG-008, REQ-FLOW-003-S1, D288: the run is killed after the manager wrote the names record and the run's note of it was refused; the next run commits the session's pages as the step's result and the record alone, and nothing as the user's change by hand", async () => {
    const { next } = await stoppedBeforeTheStep(UNNOTED, `step write-specification: ${NAMES_RECORD}`, true)
    // The kill came after the session returned and was compared, so the run says nothing of a session cut off while it worked.
    expect(next.out).not.toContain("A run was cut off on the ticket")
  }, 300_000)

  it("REQ-ALG-008, REQ-FLOW-003-S1, D288: git refuses the step's own commit; the next run commits the session's pages as the step's result, and nothing as the user's change by hand", async () => {
    const { stopped } = await stoppedBeforeTheStep(undefined, "step write-specification: the user is asked", false)
    expect(stopped.out).toContain("the stand-in refuses this commit")
  }, 300_000)

  it("REQ-ALG-008, REQ-FLOW-003-S1, D288: the file refuses the note of the names record and git refuses the commit of the note held for the run as well; the next run commits the session's pages as the step's result and the record alone, and nothing as the user's change by hand", async () => {
    const { stopped } = await stoppedBeforeTheStep(UNNOTED, `step write-specification: ${NAMES_RECORD}`, false)
    expect(stopped.out).toContain("the stand-in refuses this commit")
  }, 300_000)

  // What a process the framework does not find writes until the step's result is committed is put to the user (REQ-FLOW-001, D288).
  it("REQ-FLOW-001, REQ-ALG-008, D288: a file written after the session's comparison and before the step's commit is put to the user, and nothing of the step is committed; after the user's yes, the next run commits it with the session's pages as the step's result, and nothing as the user's change by hand", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    await ws.ticket(S1_TICKET)
    expect((await ws.run("")).out).toContain("waits for your answer on induct-ticket")
    await ws.answer("yes")
    writeFileSync(join(stand.bin, STRAY), "")
    const branch = branchOf(ws)
    const before = ws.git(["rev-parse", branch]).trim()
    const asked = await ws.run("")
    expect(existsSync(join(stand.bin, STRAY)), asked.out).toBe(false)
    expect(asked.out).toContain(`- ${STRAYED} (added)`)
    expect(asked.out).not.toContain(`- ${PAGE}`)
    expect(asked.out).not.toContain("waits for your answer on write-specification")
    for (const c of madeSince(ws, before, branch)) expect(changedBy(ws, c.commit), seenSince(ws, before, branch)).not.toContain(PAGE)
    await ws.answer("yes")
    const next = await ws.run("")
    expect(next.out.split("\n")[0] ?? "", next.out).not.toMatch(/^This run first committed/)
    const made = madeSince(ws, before, branch)
    expect(made.map((c) => c.subject), seenSince(ws, before, branch)).not.toContain(BY_HAND)
    const result = made.find((c) => c.subject === "the result of the step on write-specification")
    expect(changedBy(ws, result?.commit ?? ""), seenSince(ws, before, branch)).toEqual(expect.arrayContaining([PAGE, STRAYED]))
    expect(next.out).toContain("waits for your answer on write-specification")
  }, 300_000)

  /**
   * S1 to the user's yes on the specification; then the user adds a heading to the requirements by hand, so the next reading's record
   * differs, and the run that follows stops at the first reading of the step, with the stand-in manager given `mode` and, where `refused`
   * names a commit, a `git` first on the path that refuses that commit once. No record from a session's start is kept then: the one of the
   * specification's session is settled. Then, with git and the manager as they are and the folder put at the note's place removed, the
   * next run (D286, D288).
   */
  async function atAFirstReading(mode: typeof UNNOTED | typeof KILLS, refused?: string) {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    const path = `${stand.bin}:${ws.env.PATH}`
    ws.env.PATH = path
    const agent = fixtureAgent(ws, S1_FIXTURES)
    const { second } = await toSpecification(ws)
    expect(second.out).toContain("waits for your answer on write-specification")
    await ws.answer("yes")
    const record = namesRecordOf(definitionOf(ws))
    const branch = branchOf(ws)
    writeFileSync(ws.path(PAGE), `${ws.read(PAGE) ?? ""}\n## Added by hand\n\nA heading of the user's.\n`)
    writeFileSync(join(stand.bin, mode), "")
    if (refused !== undefined) ws.env.PATH = `${gitOnce(ws, refused, false)}:${path}`
    const sessions = agent.sessions().length
    const before = ws.git(["rev-parse", branch]).trim()
    const stopped = await ws.run("")
    // The run stopped at the step's first reading: no session of it started.
    expect(agent.sessions().length, stopped.out).toBe(sessions)
    const atTheStop = madeSince(ws, before, branch)
    ws.env.PATH = path
    rmSync(join(stand.bin, mode), { force: true })
    rmSync(ws.path(NOTE), { recursive: true, force: true })
    const between = ws.git(["rev-parse", branch]).trim()
    const next = await ws.run("")
    return { ws, record, branch, stopped, atTheStop, between, next }
  }

  it("D286: where the file refuses the note of the names record the manager wrote at a step's first reading, which stops the run before any session, the record is committed alone where the run's steps end, from the note held for the run", async () => {
    const { ws, record, stopped, atTheStop, next } = await atAFirstReading(UNNOTED)
    expect(stopped.out).toContain("could not be run")
    const seen = JSON.stringify(atTheStop.map((c) => ({ subject: c.subject, files: changedBy(ws, c.commit) })))
    // The run's start committed the user's heading as the user's change by hand; the steps' end, the record alone, with no step named.
    expect(atTheStop.map((c) => c.subject), seen).toEqual([BY_HAND, NAMES_RECORD])
    expect(changedBy(ws, atTheStop[1]?.commit ?? ""), seen).toEqual([record])
    expect(ws.git(["show", `${atTheStop[1]?.commit ?? ""}:${record}`])).toContain("added-by-hand")
    // The next run finds the record committed: it commits nothing as the user's change by hand.
    expect(next.out.split("\n")[0] ?? "", next.out).not.toMatch(/^This run first committed/)
  }, 300_000)

  // D284's limit, where no record from a session's start is kept: the record is the user's change by hand at the next run, alone (D288).
  it("REQ-FLOW-003-S1, D286, D288: at a step's first reading, where no record from a session's start is kept, the file refuses the note of the names record and git refuses the commit of the note held for the run as well; the run ends on git's refusal, and the next run commits the record alone as the user's change by hand, and names it first", async () => {
    const { ws, record, branch, stopped, atTheStop, between, next } = await atAFirstReading(UNNOTED, NAMES_RECORD)
    expect(stopped.out).toContain("the stand-in refuses this commit")
    expect(atTheStop.map((c) => c.subject)).toEqual([BY_HAND])
    const first = next.out.split("\n")[0] ?? ""
    expect(first, next.out).toMatch(/^This run first committed/)
    expect(first).toContain(`${record} (changed)`)
    const made = madeSince(ws, between, branch)
    const hand = made.find((c) => c.subject === BY_HAND)
    expect(changedBy(ws, hand?.commit ?? ""), seenSince(ws, between, branch)).toEqual([record])
  }, 300_000)

  it("REQ-FLOW-003-S1, D284, D288: at a step's first reading, where no record from a session's start is kept, the run is killed as the manager's record command ends, before the note; the next run commits the record alone as the user's change by hand, and names it first", async () => {
    const { ws, record, branch, atTheStop, between, next } = await atAFirstReading(KILLS)
    expect(atTheStop.map((c) => c.subject)).toEqual([BY_HAND])
    const first = next.out.split("\n")[0] ?? ""
    expect(first, next.out).toMatch(/^This run first committed/)
    expect(first).toContain(`${record} (changed)`)
    // No session was at work when the run was killed.
    expect(next.out).not.toContain("while its session on")
    const made = madeSince(ws, between, branch)
    const hand = made.find((c) => c.subject === BY_HAND)
    expect(changedBy(ws, hand?.commit ?? ""), seenSince(ws, between, branch)).toEqual([record])
  }, 300_000)

  /**
   * S1 to the user's yes on the build; the user writes the record again by hand, in another form, and commits nothing: the last run's start
   * commits it as the user's change by hand, and its reading has the manager write it whole again, which no step's commit follows, since
   * every step passes. Where `moves`, main moves by a commit of git alone during that reading's first reference check.
   */
  async function lastRun(moves: boolean) {
    const ws = new Workspace(cli)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    await s1ToRequirements(ws, S1_FIXTURES)
    expect((await ws.run(S1_FIXTURES)).out).toContain("waits for your answer on write-build")
    await ws.answer("yes")
    expect(adopts(ws)).toBe(true)
    const record = namesRecordOf(definitionOf(ws))
    const branch = branchOf(ws)
    const byHand = `${JSON.stringify(JSON.parse(ws.git(["show", `${branch}:${record}`])))}\n`
    writeFileSync(ws.path(record), byHand)
    if (moves) writeFileSync(join(stand.bin, MOVES), "")
    const before = ws.git(["rev-parse", branch]).trim()
    const last = await ws.run(S1_FIXTURES)
    if (moves) expect(existsSync(join(stand.bin, MOVES)), last.out).toBe(false)
    return { ws, record, branch, byHand, before, last }
  }

  it("REQ-FLOW-001, D283, D284: the names record the last reading had the manager write, where every step passes, is committed alone before main, which moved during that reading, is taken in", async () => {
    const { ws, record, branch, byHand, before, last } = await lastRun(true)
    expect(ws.git(["rev-parse", "--abbrev-ref", "HEAD"]).trim(), last.out).toBe("main")
    const made = madeSince(ws, before, branch)
    const seen = JSON.stringify(made.map((c) => ({ subject: c.subject, files: changedBy(ws, c.commit) })))
    const apart = made.findIndex((c) => c.subject === NAMES_RECORD)
    const takeIn = made.findIndex((c) => c.subject.startsWith("merge main into"))
    expect(apart, seen).toBeGreaterThan(-1)
    expect(changedBy(ws, made[apart]?.commit ?? ""), seen).toEqual([record])
    expect(ws.git(["show", `${made[apart]?.commit ?? ""}:${record}`])).not.toBe(byHand)
    expect(takeIn, seen).toBeGreaterThan(apart)
    expect(ws.git(["show", "main:NOTES.md"])).toContain("Written on main.")
    expect(current(ws)).toBe(true)
  }, 420_000)

  it("REQ-FLOW-001, D283, D284: the names record the last reading had the manager write, where every step passes, is committed alone before the ticket is merged", async () => {
    const { ws, record, branch, byHand, before, last } = await lastRun(false)
    expect(ws.git(["rev-parse", "--abbrev-ref", "HEAD"]).trim(), last.out).toBe("main")
    const made = madeSince(ws, before, branch)
    const seen = JSON.stringify(made.map((c) => ({ subject: c.subject, files: changedBy(ws, c.commit) })))
    expect(made[0]?.subject, seen).toBe(BY_HAND)
    const apart = made.findIndex((c) => c.subject === NAMES_RECORD)
    expect(apart, seen).toBe(1)
    expect(changedBy(ws, made[apart]?.commit ?? ""), seen).toEqual([record])
    expect(ws.git(["show", `${made[apart]?.commit ?? ""}:${record}`])).not.toBe(byHand)
    // Then the move to the done lane, the branch's last commit, which main's merge holds.
    expect(made.length - 1, seen).toBeGreaterThan(apart)
    expect(changedBy(ws, made.at(-1)?.commit ?? ""), seen).not.toContain(record)
    expect(ws.git(["show", `main:${record}`])).toBe(ws.git(["show", `${made[apart]?.commit ?? ""}:${record}`]))
    expect(current(ws)).toBe(true)
  }, 420_000)

  it("REQ-FLOW-003-S1, D284: the names record the manager wrote, which a run stopped before its commit left, is committed alone when the next run starts, before main, which moved, is taken in, and never as the user's change by hand", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    const { second } = await toSpecification(ws)
    expect(second.out).toContain("waits for your answer on write-specification")
    await ws.answer("yes")
    const record = namesRecordOf(definitionOf(ws))
    const branch = branchOf(ws)
    const written = stopsAfterTheRecord(ws, stand.bin)
    expect((await written.third).out).toContain("could not be run")
    expect(ws.git(["status", "--porcelain", "--", record]).trim()).not.toBe("")
    const text = ws.read(record) ?? ""
    expect(text).toContain("added-by-hand")
    // Main moves meanwhile, by a file the branch does not have.
    commitOnMain(ws, "NOTES.md", "# Notes\n\nWritten on main.\n", "the user writes notes on main")
    const before = ws.git(["rev-parse", branch]).trim()
    const fourth = await ws.run("")
    expect(fourth.out.split("\n")[0] ?? "", fourth.out).not.toMatch(/^This run first committed/)
    const made = madeSince(ws, before, branch)
    const apart = made.findIndex((c) => c.subject.endsWith(NAMES_RECORD) && changedBy(ws, c.commit).join() === record)
    const takeIn = made.findIndex((c) => c.subject.startsWith("merge main into"))
    expect(apart, JSON.stringify(made)).toBeGreaterThan(-1)
    expect(takeIn, JSON.stringify(made)).toBeGreaterThan(apart)
    expect(ws.git(["show", `${made[apart]?.commit ?? ""}:${record}`])).toBe(text)
    expect(made.map((c) => c.subject)).not.toContain(BY_HAND)
  }, 300_000)

  it("REQ-FLOW-003-S1, D284: after a merge of main git could not make, the names record the manager wrote is committed alone, and the commit that completes the merge holds only what the user resolved and what main brought", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    const { second } = await toSpecification(ws)
    expect(second.out).toContain("waits for your answer on write-specification")
    await ws.answer("yes")
    const record = namesRecordOf(definitionOf(ws))
    const branch = branchOf(ws)
    const written = stopsAfterTheRecord(ws, stand.bin)
    expect((await written.third).out).toContain("could not be run")
    const text = ws.read(record) ?? ""
    expect(text).toContain("added-by-hand")
    // The user writes the requirements and notes on main, then merges main into the ticket's branch by hand: git cannot merge the page.
    commitOnMain(ws, PAGE, "# Hello, by hand\n\nWritten on main by the user.\n", "the user writes the requirements on main")
    commitOnMain(ws, "NOTES.md", "# Notes\n\nWritten on main.\n", "the user writes notes on main")
    expect(await ws.gitSays([...USER, "merge", "--no-ff", "-m", "the user merges main", "main"])).not.toBe(0)
    expect(ws.git(["ls-files", "-u", "--", PAGE]).trim()).not.toBe("")
    expect(ws.git(["ls-files", "-u", "--", record]).trim()).toBe("")
    // The user resolves the page as the ticket's branch has it, and stages it, without a commit.
    ws.git(["checkout", "--ours", "--", PAGE])
    ws.git(["add", "--", PAGE])
    const before = ws.git(["rev-parse", branch]).trim()
    const fourth = await ws.run("")
    const first = fourth.out.split("\n")[0] ?? ""
    expect(first, fourth.out).toContain("completing the merge that was in progress")
    expect(first).toContain("NOTES.md (added)")
    expect(first).not.toContain(record)
    const made = madeSince(ws, before, branch)
    const apart = made.findIndex((c) => c.subject.endsWith(NAMES_RECORD) && changedBy(ws, c.commit).join() === record)
    const merge = made.findIndex((c) => c.subject === BY_HAND)
    expect(apart, JSON.stringify(made)).toBeGreaterThan(-1)
    expect(merge, JSON.stringify(made)).toBeGreaterThan(apart)
    expect(ws.git(["show", `${made[apart]?.commit ?? ""}:${record}`])).toBe(text)
    expect(changedBy(ws, made[merge]?.commit ?? "")).not.toContain(record)
  }, 300_000)

  it("REQ-FLOW-003-S1, D284: a names record the user rewrote by hand is the user's change by hand, which the next run names first and commits as such; the manager's record of the next reading is then committed alone", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    const { second } = await toSpecification(ws)
    expect(second.out).toContain("waits for your answer on write-specification")
    // The user writes the record again by hand, in another form, and commits nothing.
    const record = namesRecordOf(definitionOf(ws))
    const branch = branchOf(ws)
    const byHand = `${JSON.stringify(JSON.parse(ws.git(["show", `${branch}:${record}`])))}\n`
    writeFileSync(ws.path(record), byHand)
    await ws.answer("yes")
    const before = ws.git(["rev-parse", branch]).trim()
    const third = await ws.run("")
    expect(third.out.split("\n")[0] ?? "", third.out).toMatch(/^This run first committed/)
    expect(third.out.split("\n")[0] ?? "").toContain(`${record} (changed)`)
    const made = madeSince(ws, before, branch)
    const hand = made.find((c) => c.subject === BY_HAND)
    expect(hand, JSON.stringify(made)).toBeDefined()
    expect(ws.git(["show", `${hand?.commit ?? ""}:${record}`])).toBe(byHand)
    // No commit of the framework's holds the user's text as the record.
    for (const c of made.filter((m) => m.subject.endsWith(NAMES_RECORD))) expect(ws.git(["show", `${c.commit}:${record}`])).not.toBe(byHand)
  }, 300_000)

  it("D287: a names record the user cut short by hand is the user's change by hand; the manager refuses to write over it and writes nothing, so the check of the step cannot be run and the run stops; what the checks found gives the manager's words, which name the record's restore from git, and the framework never asks for the rebuild", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    fixtureAgent(ws, S1_FIXTURES)
    const { second } = await toSpecification(ws)
    expect(second.out).toContain("waits for your answer on write-specification")
    // The user cuts the record short by hand, as a stop part way through a write by another tool leaves it, and commits nothing.
    const record = namesRecordOf(definitionOf(ws))
    const branch = branchOf(ws)
    const cut = ws.git(["show", `${branch}:${record}`]).slice(0, 120)
    writeFileSync(ws.path(record), cut)
    await ws.answer("yes")
    const before = ws.git(["rev-parse", branch]).trim()
    const third = await ws.run("")
    expect(third.out.split("\n")[0] ?? "", third.out).toMatch(/^This run first committed/)
    expect(third.out, third.out).toContain("a check of write-specification could not be run")
    // The manager wrote nothing over the record: the folder holds the user's text, and no commit of the framework's holds the record.
    expect(readFileSync(ws.path(record), "utf8")).toBe(cut)
    const made = madeSince(ws, before, branch)
    expect(made.filter((m) => m.subject.endsWith(NAMES_RECORD)), JSON.stringify(made)).toEqual([])
    // What the checks found gives the manager's refusal, which names the restore from git; the framework asked for no rebuild.
    const found = ws.read(".stdo-builder", "local", "found", "write-specification.md") ?? ""
    expect(found).toContain(`record-names --definition ${definitionOf(ws)} --write exited with 2`)
    expect(found).toContain(`git restore --source=<commit> -- ${record}`)
    expect(stand.calls().filter((c) => c.includes("--rebuild-without-withdrawn"))).toEqual([])
  }, 300_000)

  it("REQ-ALG-008, D284: a working session that rewrites the names record by hand is named to the user before any reading has the manager write it again; on the user's yes, the record the ticket's branch ends with is the manager's, committed alone", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const record = namesRecordOf(definitionOf(ws))
    const agent = fixtureAgent(ws, S1_FIXTURES)
    // The first session of the specification cites a section by its number, so the reading after it has the manager write the record and
    // keeps the vector open; the second adds a blank line to that record, which the framework committed before it started.
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    const seen = join(agent.state, "seen")
    agent.each("write-specification.work", `if [ -f "${seen}" ]; then printf '\\n' >> ${record}; else : > "${seen}"; fi\n`)
    const { second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    expect(second.out).toContain("waits for your ruling")
    expect(second.out).toContain(`- ${record} (changed)`)
    const bySession = ws.read(record)
    await ws.answer("yes")
    const branch = branchOf(ws)
    const before = ws.git(["rev-parse", branch]).trim()
    const third = await ws.run("")
    expect(third.out).toContain("waits for your answer on write-specification")
    // The record the branch ends with is what the manager writes from the pages, committed alone, and the folder holds it as committed.
    expect(current(ws)).toBe(true)
    expect(ws.git(["show", `${branch}:${record}`])).not.toBe(bySession)
    expect(ws.git(["status", "--porcelain", "--", record]).trim()).toBe("")
    const last = madeSince(ws, before, branch).filter((c) => changedBy(ws, c.commit).includes(record)).at(-1)
    expect(last?.subject.endsWith(NAMES_RECORD), last?.subject).toBe(true)
    expect(changedBy(ws, last?.commit ?? "")).toEqual([record])
  }, 300_000)

  it("REQ-ALG-011, D284: where main's names record lags its pages, the method's check of main cannot judge them and main is not done; the record the manager writes on the simplest ticket's branch is committed alone, and the framework writes none on main", async () => {
    const ws = new Workspace(cli)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    await s1Whole(ws, S1_FIXTURES)
    expect(adopts(ws)).toBe(true)
    const record = namesRecordOf(definitionOf(ws))
    expect(current(ws)).toBe(true)
    // The user adds a heading to the requirements on main by hand and commits the page alone, so main's record lags its pages; from here the
    // stand-in's check is the method's own, which judges a page by the record.
    writeFileSync(ws.path(PAGE), `${ws.read(PAGE) ?? ""}\n## Lagging\n\nA heading main's record does not hold.\n`)
    ws.git([...USER, "commit", "-q", "-m", "a heading, by hand", "--", PAGE])
    expect(current(ws)).toBe(false)
    writeFileSync(join(stand.bin, REAL), "")
    const head = ws.git(["rev-parse", "main"]).trim()
    const ran = await ws.run(S1_FIXTURES)
    expect(ran.out.split("\n")[0] ?? "", ran.out).not.toMatch(/^This run first committed/)
    // A ticket's branch took the record up: each commit since that changes the record, but a merge, changes it alone, as the method's names
    // record, and none of them is on main's own line.
    const since = ws.git(["log", "--reverse", "--no-merges", "--format=%H %s", "--all", "--not", head]).split("\n").filter((l) => l !== "").map((l) => ({ commit: l.slice(0, 40), subject: l.slice(41) }))
    const holding = since.filter((c) => changedBy(ws, c.commit).includes(record))
    expect(holding.length, JSON.stringify(since)).toBeGreaterThan(0)
    for (const c of holding) {
      expect(changedBy(ws, c.commit), c.subject).toEqual([record])
      expect(c.subject.endsWith(NAMES_RECORD), c.subject).toBe(true)
    }
    const ownLine = madeSince(ws, head, "main").filter((c) => !c.subject.startsWith("merge ")).map((c) => c.commit)
    for (const c of holding) expect(ownLine).not.toContain(c.commit)
    // The last of them holds the heading main's record lagged.
    expect(ws.git(["show", `${holding.at(-1)?.commit ?? ""}:${record}`])).toContain("lagging")
  }, 420_000)

  it("D283: a run that reads main to ask whether it is done has the manager write no names record there, and leaves main as it was", async () => {
    const ws = new Workspace(cli)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    await s1Whole(ws, S1_FIXTURES)
    expect(adopts(ws)).toBe(true)
    const before = stand.calls().length
    const head = ws.git(["rev-parse", "HEAD"]).trim()
    await ws.run(S1_FIXTURES)
    const calls = stand.calls().slice(before)
    // Main's pages were checked, against the record main holds, and no record was written there.
    expect(calls.some((c) => c[0] === "check-references" && c[1] !== "--help"), JSON.stringify(calls)).toBe(true)
    expect(calls.filter((c) => c[0] === "record-names" && c.includes("--write"))).toEqual([])
    expect(ws.git(["rev-parse", "HEAD"]).trim()).toBe(head)
    expect(ws.git(["status", "--porcelain"]).trim()).toBe("")
  }, 300_000)

  it("REQ-METHOD-007, D283: with a manager whose check judges, in a product that records adoption, a line the check gives as a note never keeps the vector open, and what the checks found lists it as a note", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const stand = manager(ws.env, "judges")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${NOTED}' >> ${PAGE}\n`)
    const { second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    const found = ws.read(".stdo-builder", "local", "found", "write-specification.md") ?? ""
    expect(found).toContain("## the requirements name what they cite by a stable name: yes")
    expect(found).toContain("1 note")
    expect(found).toContain(`${PAGE}:${AT}: note: ordinal:`)
    expect(found).not.toContain(NOTED)
  }, 180_000)

  it("REQ-METHOD-007-A4: with a manager whose check reports a measure, in a product that records no adoption, the vector closes as it would without the check, and the run says once how many lines the measure found, and how many notes apart (D283)", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, false)
    const stand = manager(ws.env, "measures")
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' '${NOTED}' >> ${PAGE}\n`)
    const { first, second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    expect(first.out).not.toContain(MEASURED)
    expect(lines(second.out, MEASURED)).toEqual([
      `${MEASURED}${definitionOf(ws)} records no adoption of its rule: it found 1 line that cites by a copied value or a position, and 1 note, read once and never a failure; stdo check-references --definition ${definitionOf(ws)} lists them.`
    ])
    expect(second.out).not.toContain(NONE)
    // The page the session wrote still holds the line the measure found: nothing was judged, and nothing was put right.
    expect(ws.read(PAGE)).toContain(CITES)
    // The packet still names the check in its one line.
    expect(lines(agent.brief("write-specification.work") ?? "", LINE)).toHaveLength(1)
    expect(stand.calls().filter((c) => c[0] === "check-references" && c[1] === "--help")).toHaveLength(2)
  }, 180_000)

  it("REQ-METHOD-007-A7: with a manager whose check lists a place under the requirements as not read, with its reason, the run says that place and the reason once, after its ending, and copies no text of the page", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    // A data record under the requirements that the product's attributes mark generated, which the method's check does not read.
    const RECORD = "specification/requirements/rules.json"
    const REASON = "generated record: marked linguist-generated"
    const stand = manager(ws.env, "judges", [{ path: RECORD, reason: REASON }, { path: "specification/GOALS.md", reason: "declared, not yet written" }])
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    // The session that writes the specification also writes the record, which cites a section by its number, and the attribute that marks
    // it generated; the stand-in does not read the record.
    agent.does("write-specification.work", `printf '%s\\n' 'rules.json linguist-generated' > specification/requirements/.gitattributes\nprintf '{"see": "%s"}\\n' '${CITES}' > ${RECORD}\n`)
    const { first, second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    // Once, with the place and the reason the check gives; GOALS.md lies under no place a check of this run was given, so it is not said.
    expect(lines(second.out, UNREAD)).toEqual([`${UNREAD}this place of the product, for the reason it gives: ${RECORD} (${REASON}).`])
    expect(first.out).not.toContain(UNREAD)
    expect(second.out).not.toContain(CITES)
    expect(stand.calls()).toContainEqual(["check-references", "--definition", definitionOf(ws), "--json", "specification/requirements"])
  }, 180_000)

  it("REQ-METHOD-007-A7: a place the check listed as not read on a session's first check, and not on the check after the next session, is said once, after the run's ending, with its reason (D279)", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const RECORD = "specification/requirements/rules.json"
    const REASON = "generated record: marked linguist-generated"
    // The stand-in lists the record as not read only while it is there.
    const stand = manager(ws.env, "judges", [{ path: RECORD, reason: REASON, present: true }])
    ws.env.PATH = `${stand.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    // The first session that writes the specification cites a section of the method by its number, and writes the record and the attribute
    // that marks it generated; the next writes the fixture's pages again and removes the record.
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\nprintf '%s\\n' 'rules.json linguist-generated' > specification/requirements/.gitattributes\nprintf '{"see": "%s"}\\n' '${CITES}' > ${RECORD}\n`)
    const seen = join(agent.state, "seen")
    agent.each("write-specification.work", `if [ -f "${seen}" ]; then rm -f ${RECORD}; else : > "${seen}"; fi\n`)
    const { first, second } = await toSpecification(ws)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    expect(ws.read(RECORD)).toBeUndefined()
    // The check after the next session listed nothing; the run still says the place its first check listed, once, with the reason.
    expect(lines(second.out, UNREAD)).toEqual([`${UNREAD}this place of the product, for the reason it gives: ${RECORD} (${REASON}).`])
    expect(first.out).not.toContain(UNREAD)
    expect(second.out).not.toContain(CITES)
    // The requirements were checked after each of the two sessions.
    expect(stand.calls().filter((c) => c[0] === "check-references" && c[1] === "--definition" && c.at(-1) === "specification/requirements").length).toBeGreaterThanOrEqual(2)
  }, 180_000)

  it("REQ-METHOD-007-A3:with a manager that has no reference check, in a product that records no adoption, a run says so once, runs none, gives no packet a line of it, and closes each step as it would without it", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, false)
    const none = manager(ws.env, "none")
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

  it("REQ-METHOD-007-A5: with a manager that has no reference check, in a product that records adoption, the check cannot be run and names what to install, and the run ends as stopped", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    const none = manager(ws.env, "none")
    ws.env.PATH = `${none.bin}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    const { first, second } = await toSpecification(ws)
    for (const ran of [first, second]) expect(ran.out).not.toContain(NONE)
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
    expect(second.out).not.toContain("waits for your answer on write-specification")
    expect(second.out).toContain("a check of write-specification could not be run")
    // What the check found, kept for the user and the next session, says what to install.
    expect(ws.read(".stdo-builder", "local", "found", "write-specification.md") ?? "").toContain(INSTALL)
    // The packet keeps the check's line: the graph declares the check, which cannot be run here.
    expect(lines(agent.brief("write-specification.work") ?? "", LINE)).toHaveLength(1)
    // The manager was asked once a run whether it has the check, and the check was never started.
    expect(none.calls().filter((c) => c[0] === "check-references")).toEqual([["check-references", "--help"], ["check-references", "--help"]])
  }, 180_000)

  it.skipIf(real === undefined)("STDO_REFERENCE_MANAGER names a manager that has the check (run where it is set)", () => {
    expect(spawnSync(join(real ?? "", "stdo"), ["check-references", "--help"], { encoding: "utf8" }).status).toBe(0)
  })

  // The method's own check, on a product whose declared places are each there, made by hand: a measure where the product records no
  // adoption, judged where it records one (REQ-METHOD-007-A4, REQ-METHOD-007-A1).
  it.skipIf(real === undefined)("REQ-METHOD-007-A4: with the manager STDO_REFERENCE_MANAGER names, in a product that records no adoption and whose declared places are there, the vector closes on one session and the run says once how many lines the measure found", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, false)
    surfaces(ws)
    ws.env.PATH = `${real ?? ""}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    const { first, second } = await toSpecification(ws)
    expect(second.out, ws.read(".stdo-builder", "local", "found", "write-specification.md")).toContain("waits for your answer on write-specification")
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
    for (const ran of [first, second]) expect(ran.out).not.toContain(NONE)
    const measured = lines(second.out, MEASURED)
    expect(measured).toHaveLength(1)
    // The measure found at least the line the session added.
    expect(Number(/it found (\d+) line/.exec(measured[0] ?? "")?.[1] ?? "0")).toBeGreaterThan(0)
    expect(ws.read(PAGE)).toContain(CITES)
  }, 180_000)

  it.skipIf(real === undefined)("REQ-METHOD-007-A1: with the manager STDO_REFERENCE_MANAGER names, in a product that records adoption and whose declared places are there, requirements that cite a section by its number keep the vector open and the check names the line; the next session's pages pass", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    surfaces(ws)
    ws.env.PATH = `${real ?? ""}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    const found = join(agent.state, "found")
    agent.each("write-specification.work", `if [ -f "$ROOT/.stdo-builder/local/found/write-specification.md" ]; then cat "$ROOT/.stdo-builder/local/found/write-specification.md" >> "${found}"; fi\n`)
    const { first, second } = await toSpecification(ws)
    expect(second.out, existsSync(found) ? readFileSync(found, "utf8") : ws.read(".stdo-builder", "local", "found", "write-specification.md")).toContain("waits for your answer on write-specification")
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    for (const ran of [first, second]) {
      expect(ran.out).not.toContain(NONE)
      expect(ran.out).not.toContain(MEASURED)
    }
    const said = readFileSync(found, "utf8")
    expect(said).toContain("## the requirements name what they cite by a stable name: no")
    expect(said).toContain(`${PAGE}:${AT}: section-number:`)
    expect(said).not.toContain(CITES)
    // The framework had the manager write the names record before its checks, and the step committed it: the ticket's branch holds it,
    // naming the requirements' page, and the folder holds it as committed (D282).
    const record = namesRecordOf(definitionOf(ws))
    const branch = ws.git(["for-each-ref", "--format=%(refname:short)", "refs/heads/stdo/"]).trim()
    const kept = JSON.parse(ws.git(["show", `${branch}:${record}`])) as { readonly kind?: string; readonly pages?: Readonly<Record<string, unknown>> }
    expect(kept.kind).toBe("stdo.reference-names")
    expect(Object.keys(kept.pages ?? {})).toContain(PAGE)
    expect(ws.git(["status", "--porcelain", "--", record]).trim()).toBe("")
  }, 180_000)

  // The method's record command keeps an id that left the record as withdrawn; where a page declares it again, the command writes the record
  // all the same and exits 1, and the method's check reports the declaration (D285).
  it.skipIf(real === undefined)("D285: a page that declares again an id the record lists as withdrawn: with the manager STDO_REFERENCE_MANAGER names, in a product that records adoption, the manager writes the record and exits 1; the framework notes that write and commits it alone, and its check names the declaration, which keeps the vector open for the next session to give the element a new id, never a check that cannot be run", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    adopt(ws, true)
    surfaces(ws)
    ws.env.PATH = `${real ?? ""}:${ws.env.PATH}`
    const def = definitionOf(ws)
    const record = namesRecordOf(def)
    const stdo = (args: readonly string[]): number | null => spawnSync("stdo", [...args], { cwd: ws.root, env: ws.env, encoding: "utf8" }).status
    const withdrawn = (text: string): unknown => (JSON.parse(text) as { readonly withdrawn?: unknown }).withdrawn
    // On main the user had a page that declared the id the requirements' fixture declares, had the manager record it, removed the page and
    // dropped its names by hand: the record main holds lists the id as withdrawn, never to be declared again.
    write(ws.path(PAGE), "# Requirements\n\n### REQ-HELLO-001 Say hello\n\nAn element of the user's, since removed.\n")
    expect(stdo(["record-names", "--definition", def, "--write"])).toBe(0)
    rmSync(ws.path(PAGE))
    if (readdirSync(dirname(ws.path(PAGE))).length === 0) rmdirSync(dirname(ws.path(PAGE)))
    expect(stdo(["record-names", "--definition", def, "--write", "--drop", "REQ-HELLO-001", "--drop", PAGE])).toBe(0)
    expect(withdrawn(ws.read(record) ?? "{}")).toEqual(["REQ-HELLO-001"])
    ws.git(["add", "--", record])
    ws.git([...USER, "commit", "-q", "-m", "the names record, by hand", "--", record])
    const agent = fixtureAgent(ws, S1_FIXTURES)
    // Each session of the specification keeps, outside the workspace, what the checks of the one before found; the second gives the element a
    // new id and keeps the anchor of the heading the record holds as an alias, the method's remedy for a renamed heading.
    const found = join(agent.state, "found")
    const seen = join(agent.state, "seen")
    agent.each("write-specification.work", [
      `if [ -f "$ROOT/.stdo-builder/local/found/write-specification.md" ]; then cat "$ROOT/.stdo-builder/local/found/write-specification.md" >> "${found}"; fi`,
      `if [ -f "${seen}" ]; then perl -pi -e 's/^### REQ-HELLO-001 Say hello$/### REQ-HELLO-002 Say hello\\n<a id="req-hello-001-say-hello"><\\/a>/' ${PAGE}; else : > "${seen}"; fi`,
      ""
    ].join("\n"))
    const { second } = await toSpecification(ws)
    // The reading after the first session: the framework took the manager's exit 1 as the record written, noted it and ran the check; so no
    // commit on the ticket's branch holds the record beside the session's pages, as the step's commit holds a write the framework did not note.
    const branch = branchOf(ws)
    const made = madeSince(ws, "main", branch)
    const holding = made.filter((c) => changedBy(ws, c.commit).includes(record))
    expect.soft(second.out, "the check of the step could not be run").not.toContain("could not be run")
    for (const c of holding) expect.soft(changedBy(ws, c.commit), `the record is committed beside other files by "${c.subject}"`).toEqual([record])
    expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
    expect(second.out).toContain("waits for your answer on write-specification")
    const said = readFileSync(found, "utf8")
    expect(said).toContain("## the requirements name what they cite by a stable name: no")
    expect(said).toContain(`${PAGE}:3: double-declaration`)
    // Each commit on the ticket's branch that holds the record holds it alone, as the method's names record, and none is the user's change by
    // hand; the record the branch ends with still lists the id as withdrawn, and is what the manager writes from the pages.
    expect(holding.length).toBeGreaterThan(0)
    for (const c of holding) expect(c.subject.endsWith(NAMES_RECORD), c.subject).toBe(true)
    expect(made.map((c) => c.subject)).not.toContain(BY_HAND)
    expect(withdrawn(ws.git(["show", `${branch}:${record}`]))).toEqual(["REQ-HELLO-001"])
    expect(current(ws)).toBe(true)
  }, 240_000)

  // The method's own check on the definition as set-up wrote it, whose declared goals and build tenant no session has written yet: the
  // check lists them as not read and judges, or measures, the pages written (D274, "Places not yet written").
  it.skipIf(real === undefined)("with the manager STDO_REFERENCE_MANAGER names, on the definition as set-up wrote it: judged where it records adoption, measured where it records none", async () => {
    const ws = new Workspace(cli)
    await ws.setup()
    ws.env.PATH = `${real ?? ""}:${ws.env.PATH}`
    const agent = fixtureAgent(ws, S1_FIXTURES)
    agent.does("write-specification.work", `printf '%s\\n' '${CITES}' >> ${PAGE}\n`)
    const judged = adopts(ws)
    const { first, second } = await toSpecification(ws)
    // The definition set-up wrote names each place by its name: the method's check, given it, reports no line of it (D281).
    const def = definitionOf(ws)
    const report = spawnSync("stdo", ["check-references", "--definition", def, "--json", def, "specification"], { cwd: ws.root, env: ws.env, encoding: "utf8" })
    const breaches = (JSON.parse(report.stdout || "{}") as { readonly breaches?: readonly { readonly path: string }[] }).breaches ?? []
    expect(report.stdout).toContain("stdo.reference-binding-check")
    expect(breaches.filter((b) => b.path === def), report.stdout).toEqual([])
    // Where the run stopped, what the checks found is given with the failure.
    expect(second.out, ws.read(".stdo-builder", "local", "found", "write-specification.md")).toContain("waits for your answer on write-specification")
    for (const ran of [first, second]) expect(ran.out).not.toContain(NONE)
    if (judged) {
      expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work", "write-specification.work"])
      expect(second.out).not.toContain(MEASURED)
    } else {
      expect(agent.sessions()).toEqual(["induct-ticket.work", "write-specification.work"])
      expect(lines(second.out, MEASURED)).toHaveLength(1)
    }
  }, 180_000)
})
