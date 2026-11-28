/**
 * One rule decides what a step does first; only delivered work is judged, and
 * nothing is judged twice (ticket 261128-192335-897c; D263). Every session is
 * started by the agent's command as a process of its own: the fixture agent.
 * Each workspace is a repository of its own under the system's temporary
 * folder, on the product the scenario driver builds, and S1 is built whole in
 * it first. "The design and then the code" is the term write-design then
 * write-code, from the design to the code.
 *
 * - The first working session on the design fails twice, having written
 *   nothing; the next run's is killed, having written nothing: each next run
 *   starts a working session on the design, and no evaluation is made before
 *   one returns. After the design's yes, the same holds of the code, though
 *   S1's resolution stands for it as it is (REQ-FLOW-005 acceptance 6).
 * - The killed session had changed the design: the next run starts no working
 *   session first, and judges the design as it stands (acceptance 7).
 * - The working sessions change no asset: the design's evaluation is made, its
 *   packet says the session left the design as it was, a working session is
 *   started on the code though S1's resolution stands for it, the ticket
 *   waits unmerged for the user's answer on the code, and once it is done the
 *   words say that no asset changed (acceptance 8, REQ-ALG-004 acceptance 8,
 *   REQ-FLOW-003).
 * - The evaluation says no to the design and the next working session leaves
 *   it as it was: no second evaluation, the run stops and says so
 *   (acceptance 9).
 * - A requirement is changed by hand while the requirements wait for the
 *   user's answer: the next run asks again, with no session first
 *   (acceptance 11). The user then says no, and the next working session
 *   leaves them as they were: one session, the run stops, and its words and
 *   `show` name the user's reason and no check (acceptance 10, REQ-ALG-012).
 * - Under a ticket of the requirements alone, the working session leaves them
 *   as they were: the run's question says so, and `show` then gives the same
 *   question. After a requirement is changed by hand, the next run asks with
 *   no session first, and neither its question nor `show`'s says so
 *   (REQ-FLOW-006 step 1, REQ-ALG-012).
 * - On main with no ticket, the intent is changed by hand and accepted: the
 *   run asks about the product definition before any session (acceptance 12).
 * - The user edits the words of an active ticket whose requirements were
 *   accepted, and confirms the induction again: the next run asks about the
 *   requirements, with no session first (REQ-FLOW-004).
 * - The workspace's own graph declares a check of the requirements: no where
 *   the product definition holds a promise no requirement states. The user
 *   accepts the requirements under a ticket from the requirements to the
 *   code, then adds that promise to the product definition on main; the
 *   ticket enters again at the product definition. The check says no, so a
 *   working session is started on the requirements with no question first
 *   and no no of the user's; its brief names this ticket's yes and the
 *   product definition's identity then, and `git show` of it gives those
 *   bytes. The sessions leave the requirements as they were: the run stops
 *   there, and no session is started below them (REQ-ALG-007 acceptance 9).
 *   The same on the method's graph, which declares no such check: the user
 *   is asked on the requirements, with no session first (REQ-FLOW-005 step 1).
 *
 * @uses C14 C5 C6
 * @is REQ-VERIFY-002 REQ-FLOW-003 REQ-FLOW-004 REQ-FLOW-005 REQ-FLOW-006 REQ-ALG-004 REQ-ALG-007 REQ-ALG-012
 */
import { existsSync, readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { fixtureAgent, type Fixed } from "./script_agent.js"
import { build, clean, fixturesLike, inducted, S1_FIXTURES, S1_TICKET, since, until, Workspace, write, type LogEntry, type Said } from "./scenario_driver.js"

const DESIGN = "build_tenants/main/design/DESIGN.md"
const REQUIREMENTS = "specification/requirements/HELLO.md"
const INTENT = "specification/INTENT.md"
const FINDINGS = "build_tenants/main/evaluations/design/findings.md"
/** The design as a working session of the ticket writes it: one line more than S1's. */
const DESIGNED = "# Design\n\nREQ-HELLO-001 is met by one POSIX shell script, `code/hello.sh`, which reads no file, so it prints\nthe line with `printf` from any folder and ends, so the shell exits with code 0.\n"
const S1_REQUIREMENTS = readFileSync(join(S1_FIXTURES, "write-specification", "work", "files", REQUIREMENTS), "utf8")
const SAID = "Run with no arguments, the program prints the line `hello, world` and exits"
/** The requirements as the ticket's working session writes them, and as the user then changes them by hand. */
const WRITTEN = S1_REQUIREMENTS.replace(SAID, "Run with no arguments, from any folder, the program prints the line `hello, world` and exits")
const BY_HAND = S1_REQUIREMENTS.replace(SAID, "Run with no arguments, from any folder at all, the program prints the line `hello, world` and exits")
const REASON = "Say it without the words at all."

interface Case {
  readonly ws: Workspace
  readonly agent: Fixed
  readonly fixtures: string
}

/** The sessions started and the questions asked, in order, as the log holds them. */
const sessionsIn = (log: readonly LogEntry[]): readonly string[] =>
  log.filter((e) => e.event === "session started" || e.event === "user asked").map((e) => `${e.vector ?? ""} ${e.kind ?? "asked"}`)

/** Sets what the agent's session of this vector and kind writes: these files, and nothing where none is given; it fails where `fails`. */
function fixture(c: Case, vector: string, kind: "work" | "evaluation", files: Readonly<Record<string, string>>, fails = false): void {
  const here = join(c.fixtures, vector, kind)
  rmSync(here, { recursive: true, force: true })
  write(join(here, "print"), `the session on ${vector} (${kind})\n`)
  for (const [path, text] of Object.entries(files)) write(join(here, "files", path), text)
  if (fails) write(join(here, "fails"), "")
}

/** Runs, answering yes, until a run does not wait for an answer. */
async function toEnd(ws: Workspace): Promise<Said> {
  let said = await ws.run("")
  for (let n = 0; n < 8 && said.out.includes("waits for your answer"); n++) {
    await ws.answer("yes")
    said = await ws.run("")
  }
  return said
}

/** A workspace in which S1 is built whole, by the fixture agent. */
async function s1Done(cli: string): Promise<Case> {
  const ws = new Workspace(cli)
  await ws.setup()
  const fixtures = fixturesLike(() => undefined)
  const agent = fixtureAgent(ws, fixtures)
  await ws.ticket(S1_TICKET)
  const said = await toEnd(ws)
  if (!said.out.includes("is done")) throw new Error(`S1 was not built whole:\n${said.out}`)
  return { ws, agent, fixtures }
}

/** Writes a ticket in these words, has the induction give it this triage, and confirms it; gives its name. */
async function confirmed(c: Case, words: string, term: readonly string[], enters: string, ends: string): Promise<string> {
  write(join(c.fixtures, "induct-ticket", "work", "append"), inducted({ kind: "feature", klass: "design_reframe", enters, ends, scope: "one line of the asset", term }))
  const ticket = /The ticket (\S+) is written/.exec((await c.ws.ticket(words)).out)?.[1] ?? ""
  const asked = await c.ws.run("")
  if (!asked.out.includes("waits for your answer on induct-ticket")) throw new Error(`the induction did not ask:\n${asked.out}`)
  await c.ws.answer("yes")
  return ticket
}

const DESIGN_THEN_CODE = ["write-design", "write-code"]

/** Starts a run, waits until the agent waits at the gate of the design's working session, and kills the run. */
async function killedAtDesign(c: Case): Promise<Said> {
  c.agent.gate("write-design.work")
  const running = c.ws.start(["run", c.ws.root])
  await until(() => c.agent.waiting("write-design.work"), 180)
  running.kill()
  const cut = await running.ended
  for (const f of ["gate", "at", "open"]) rmSync(join(c.agent.state, `${f}.write-design.work`), { force: true })
  return cut
}

/** What the runs after the user changed the accepted product definition under a ticket gave. */
interface ProductChanged {
  readonly ticket: string
  /** The commit the ticket's yes at the requirements names. */
  readonly yes: string
  /** The product definition the yes was given on, and its identity. */
  readonly productWas: string
  readonly productId: string
  readonly ticketText: string
  readonly log: readonly LogEntry[]
  readonly run: Said
  /** The first working brief for the requirements after the change, what `git show` gives for the identity it names of the product definition, and what the declared check's command said as that session's first act. */
  readonly brief: string
  readonly shown: string
  readonly atStart: string
}

/**
 * S1 built whole; where `declares`, the workspace's own graph declares a check of the requirements against the promise. The user accepts the
 * requirements under a ticket from the requirements to the code, then adds the promise to the product definition on main, and the ticket enters
 * again at the product definition. Every session after the change writes nothing; each run that waits on the induction or the product definition is answered yes.
 */
async function productChanged(cli: string, declares: boolean): Promise<ProductChanged> {
  const c = await s1Done(cli)
  if (declares) {
    const file = c.ws.path(".stdo-builder", "graph.json")
    const graph = JSON.parse(readFileSync(file, "utf8")) as { nodes: { name: string; checks?: unknown[] }[] }
    const node = graph.nodes.find((n) => n.name === "requirements")
    if (node === undefined) throw new Error("the workspace's graph has no node of the requirements")
    node.checks = [{ name: COVERS, run: { kind: "command", argv: COVERS_RUN } }]
    write(file, `${JSON.stringify(graph, null, 2)}\n`)
    c.ws.git(["-c", "user.name=User", "-c", "user.email=user@example.com", "commit", "-q", "-m", "the user declares a check of the requirements", "--", ".stdo-builder/graph.json"])
  }
  fixture(c, "write-requirements", "work", { [REQUIREMENTS]: WRITTEN })
  const ticket = await confirmed(c, "Say in the requirements that Hello prints the same from any folder.", ["write-requirements", "write-build"], "requirements", "code")
  const asked = await c.ws.run("")
  if (!asked.out.includes("waits for your answer on write-requirements")) throw new Error(`the requirements were not asked on:\n${asked.out}`)
  await c.ws.answer("yes")
  const file = join(".ai-workspace", "tickets", "active", `${ticket}.md`)
  const yes = /- framework: resolved user yes at requirements on ([0-9a-f]{40})/.exec(c.ws.read(file) ?? "")?.[1] ?? ""
  const productWas = c.ws.read(PRODUCT) ?? ""
  const productId = c.ws.git(["rev-parse", `HEAD:${PRODUCT}`]).trim()
  c.ws.onMain(() => {
    write(c.ws.path(PRODUCT), `${productWas}\n${PROMISE}\n`)
    c.ws.git(["-c", "user.name=User", "-c", "user.email=user@example.com", "commit", "-q", "-m", "the user changes the product definition", "--", PRODUCT])
  })
  write(join(c.fixtures, "induct-ticket", "work", "append"), inducted({ kind: "feature", klass: "product_reprice", enters: "product", ends: "code", scope: "one line of the asset", term: ["write-product", "write-requirements", "write-build"] }))
  fixture(c, "write-product", "work", {})
  fixture(c, "write-requirements", "work", {})
  // The first working session on the requirements keeps its brief, and runs the declared check's own command as its first act, keeping what it said.
  const kept = (name: string): string => `'${join(c.agent.state, name)}'`
  c.agent.first("write-requirements.work", `cp ${kept("brief.write-requirements.work.md")} ${kept("brief.first.md")}\nsh -c '${COVERS_RUN[2] ?? ""}' '${PROMISE}' && echo yes > ${kept("covers.at-start")} || echo no > ${kept("covers.at-start")}\n`)
  const from = c.ws.log().length
  let run = await c.ws.run("")
  for (let n = 0; n < 6 && /waits for your answer on (induct-ticket|write-product)/.test(run.out); n++) {
    await c.ws.answer("yes")
    run = await c.ws.run("")
  }
  const read = (name: string): string => (existsSync(join(c.agent.state, name)) ? readFileSync(join(c.agent.state, name), "utf8") : "")
  const brief = read("brief.first.md")
  const id = /product \(as it was: `git show ([0-9a-f]+)`\)/.exec(brief.split("\n").find((l) => l.startsWith("- as it stands, requirements:")) ?? "")?.[1]
  return { ticket, yes, productWas, productId, ticketText: c.ws.read(file) ?? "", log: since(c.ws.log(), from), run, brief, shown: id === undefined ? "" : c.ws.git(["show", id]), atStart: read("covers.at-start").trim() }
}

let failedRun: Said
let failedSessions: readonly string[] = []
let afterFailure: readonly string[] = []
let afterEmptyKill: readonly LogEntry[] = []
let codeFailedRun: Said
let afterCodeFailure: readonly string[] = []
let afterChangedKill: readonly string[] = []
let unchangedRun: Said
let unchangedSessions: readonly string[] = []
let unchangedBrief = ""
let unchangedActive = false
let doneRun: Said
let refusedRun: Said
let refusedSessions: readonly string[] = []
let byHandRun: Said
let byHandSessions: readonly string[] = []
let userNoRun: Said
let userNoSessions: readonly string[] = []
let userNoShown: Said
let userNoTicket = ""
let productRun: Said
let productSessions: readonly string[] = []
let restRuns: Said[] = []
let restSessions: readonly string[] = []
let reconfirmedRun: Said
let reconfirmedSessions: readonly string[] = []
let asWasRun: Said
let asWasShown: Said
let askedAgainRun: Said
let askedAgainSessions: readonly string[] = []
let askedAgainShown: Said
let declared: ProductChanged
let plain: ProductChanged

/** The question a run's words give: the lines after the line that says `show` gives it again, up to the answer's command. */
const runQuestion = (out: string): readonly string[] => {
  const lines = out.split("\n")
  const from = lines.findIndex((l) => l.endsWith("stdo-builder show gives it again:"))
  const to = lines.findIndex((l, i) => i > from && l.startsWith("Answer: "))
  return from < 0 || to < 0 ? [] : lines.slice(from + 1, to).filter((l) => l.trim() !== "")
}
/** The question `show` gives for the one active ticket: the lines under `asked:`. */
const shownQuestion = (out: string): readonly string[] => {
  const lines = out.split("\n")
  const from = lines.findIndex((l) => l.trim() === "asked:")
  if (from < 0) return []
  const to = lines.findIndex((l, i) => i > from && !l.startsWith("    "))
  return lines.slice(from + 1, to < 0 ? undefined : to).map((l) => l.trim())
}
const AS_WAS = "The working session of this step left it as it was when it started."
const PRODUCT = "specification/PRODUCT.md"
/** The promise the user adds to the product definition, and the check the workspace's own graph declares of the requirements: no where the product definition holds the promise and no requirement does. */
const PROMISE = "The greeting must permit names with spaces."
const COVERS = "the requirements cover the product definition's promise on spaces"
const COVERS_RUN = ["sh", "-c", "! grep -qF \"$0\" specification/PRODUCT.md || grep -rqF \"$0\" specification/requirements", PROMISE]

/** What failed in a case's runs before its checks, by case; a case's checks fail on it, and the other cases go on. */
const faults = new Map<string, string>()
const guarded = (name: string, f: () => Promise<void>): Promise<void> => f().catch((e: unknown) => {
  faults.set(name, e instanceof Error ? e.message : String(e))
})
const ran = (name: string): void => expect(faults.get(name)).toBeUndefined()

beforeAll(async () => {
  const cli = build()
  await Promise.all([
    // The design's first working session fails twice, then one is killed, each having written nothing.
    guarded("failed", async () => {
      const c = await s1Done(cli)
      await confirmed(c, "Say in the design that the script reads no file.", DESIGN_THEN_CODE, "design", "code")
      fixture(c, "write-design", "work", {}, true)
      const from = c.ws.log().length
      failedRun = await c.ws.run("")
      failedSessions = sessionsIn(since(c.ws.log(), from))
      fixture(c, "write-design", "work", {})
      const fromFailure = c.ws.log().length
      await killedAtDesign(c)
      afterFailure = sessionsIn(since(c.ws.log(), fromFailure))
      fixture(c, "write-design", "work", { [DESIGN]: DESIGNED })
      // The design is accepted in this run, and the code's first working session fails twice, having written nothing.
      fixture(c, "write-code", "work", {}, true)
      const fromKill = c.ws.log().length
      codeFailedRun = await c.ws.run("")
      afterEmptyKill = since(c.ws.log(), fromKill)
      fixture(c, "write-code", "work", {})
      const fromCode = c.ws.log().length
      await c.ws.run("")
      afterCodeFailure = sessionsIn(since(c.ws.log(), fromCode))
    }),
    // The killed session had changed the design.
    guarded("changed", async () => {
      const c = await s1Done(cli)
      await confirmed(c, "Say in the design that the script reads no file.", DESIGN_THEN_CODE, "design", "code")
      fixture(c, "write-design", "work", { [DESIGN]: DESIGNED })
      await killedAtDesign(c)
      const from = c.ws.log().length
      await c.ws.run("")
      afterChangedKill = sessionsIn(since(c.ws.log(), from))
    }),
    // The working sessions change no asset.
    guarded("unchanged", async () => {
      const c = await s1Done(cli)
      const ticket = await confirmed(c, "Say in the design that the script reads no file.", DESIGN_THEN_CODE, "design", "code")
      fixture(c, "write-design", "work", {})
      fixture(c, "write-code", "work", {})
      const from = c.ws.log().length
      unchangedRun = await c.ws.run("")
      unchangedSessions = sessionsIn(since(c.ws.log(), from))
      unchangedBrief = c.agent.brief("write-design.evaluation") ?? ""
      unchangedActive = c.ws.board().active.includes(ticket)
      await c.ws.answer("yes")
      doneRun = await c.ws.run("")
    }),
    // The evaluation says no to the design, and the next working session leaves it as it was.
    guarded("refused", async () => {
      const c = await s1Done(cli)
      await confirmed(c, "Say in the design that the script reads no file.", DESIGN_THEN_CODE, "design", "code")
      fixture(c, "write-design", "work", { [DESIGN]: DESIGNED })
      fixture(c, "write-design", "evaluation", { "build_tenants/main/evaluations/design/verdict.json": "{\"verdict\": \"no\"}\n", [FINDINGS]: "# Findings on the design\n\nIt does not say where the script reads from.\n" })
      const from = c.ws.log().length
      refusedRun = await c.ws.run("")
      refusedSessions = sessionsIn(since(c.ws.log(), from))
    }),
    // A requirement changed by hand while the requirements wait for the user's answer; then the user's no, and a session that changes nothing.
    guarded("requirements", async () => {
      const c = await s1Done(cli)
      fixture(c, "write-requirements", "work", { [REQUIREMENTS]: WRITTEN })
      userNoTicket = await confirmed(c, "Say in the requirements that Hello prints the same from any folder.", ["write-requirements"], "requirements", "requirements")
      const asked = await c.ws.run("")
      if (!asked.out.includes("waits for your answer on write-requirements")) throw new Error(`the requirements were not asked on:\n${asked.out}`)
      write(c.ws.path(REQUIREMENTS), BY_HAND)
      const from = c.ws.log().length
      byHandRun = await c.ws.run("")
      byHandSessions = sessionsIn(since(c.ws.log(), from))
      fixture(c, "write-requirements", "work", { [REQUIREMENTS]: BY_HAND })
      await c.ws.answer("no", REASON)
      const fromNo = c.ws.log().length
      userNoRun = await c.ws.run("")
      userNoSessions = sessionsIn(since(c.ws.log(), fromNo))
      userNoShown = await c.ws.show()
    }),
    // On main with no ticket, the intent changed by hand and accepted.
    guarded("main", async () => {
      const c = await s1Done(cli)
      write(c.ws.path(INTENT), `${c.ws.read(INTENT) ?? ""}It greets in one line.\n`)
      const asked = await c.ws.run("")
      if (!asked.out.includes("waits for your answer on write-intent")) throw new Error(`the intent was not asked on:\n${asked.out}`)
      await c.ws.answer("yes")
      const from = c.ws.log().length
      productRun = await c.ws.run("")
      productSessions = sessionsIn(since(c.ws.log(), from))
      // Built to its end: what rests on the changed intent is judged again, and what does not stands (the ruling on 3392c08).
      await c.ws.answer("yes")
      const fromProduct = c.ws.log().length
      restRuns = [await c.ws.run("")]
      await c.ws.answer("yes")
      restRuns.push(await c.ws.run(""))
      restSessions = sessionsIn(since(c.ws.log(), fromProduct))
    }),
    // Under a ticket of the requirements alone, the working session leaves them as they were; then a requirement is changed by hand.
    guarded("asked as it was", async () => {
      const c = await s1Done(cli)
      fixture(c, "write-requirements", "work", {})
      await confirmed(c, "Say in the requirements that Hello prints the same from any folder.", ["write-requirements"], "requirements", "requirements")
      asWasRun = await c.ws.run("")
      asWasShown = await c.ws.show()
      write(c.ws.path(REQUIREMENTS), BY_HAND)
      const from = c.ws.log().length
      askedAgainRun = await c.ws.run("")
      askedAgainSessions = sessionsIn(since(c.ws.log(), from))
      askedAgainShown = await c.ws.show()
    }),
    // The user edits the words of an active ticket whose requirements were accepted, and confirms the induction again.
    guarded("edited", async () => {
      const c = await s1Done(cli)
      fixture(c, "write-requirements", "work", { [REQUIREMENTS]: WRITTEN })
      const words = "Say in the requirements that Hello prints the same from any folder."
      const ticket = await confirmed(c, words, ["write-requirements", "write-build"], "requirements", "code")
      const asked = await c.ws.run("")
      if (!asked.out.includes("waits for your answer on write-requirements")) throw new Error(`the requirements were not asked on:\n${asked.out}`)
      await c.ws.answer("yes")
      // The user edits the ticket's words on main, the branch it left, and commits (REQ-FLOW-004).
      const file = join(".ai-workspace", "tickets", "active", `${ticket}.md`)
      c.ws.onMain(() => {
        write(c.ws.path(file), (c.ws.read(file) ?? "").replace(words, `${words} Say it once.`))
        c.ws.git(["-c", "user.name=User", "-c", "user.email=user@example.com", "commit", "-q", "-m", "the user edits the ticket", "--", file])
      })
      const again = await c.ws.run("")
      if (!again.out.includes("waits for your answer on induct-ticket")) throw new Error(`the induction was not asked on again:\n${again.out}`)
      await c.ws.answer("yes")
      const from = c.ws.log().length
      reconfirmedRun = await c.ws.run("")
      reconfirmedSessions = sessionsIn(since(c.ws.log(), from))
    }),
    // The user accepts the requirements under a ticket, then changes the product definition on main: where the workspace's own graph declares a check of the requirements, and where it does not.
    guarded("declared check", async () => {
      declared = await productChanged(cli, true)
    }),
    guarded("no declared check", async () => {
      plain = await productChanged(cli, false)
    })
  ])
}, 900_000)

afterAll(clean)

describe("on a built product, under a ticket whose term is the design and then the code", () => {
  it("REQ-FLOW-005 step 1: the first working session on the design fails twice, having written nothing, and the run stops", () => {
    ran("failed")
    expect(failedSessions).toEqual(["write-design work", "write-design work"])
    expect(failedRun.code, failedRun.out).toBe(1)
  })

  it("REQ-FLOW-005 step 1: after the sessions that failed, the next run starts a working session on the design, and no evaluation is made before one returns", () => {
    ran("failed")
    expect(afterFailure).toEqual(["write-design work"])
  })

  it("REQ-FLOW-005 step 1: after the run killed while its session had written nothing, the next run starts a working session on the design, and no evaluation is made before one returns", () => {
    ran("failed")
    const sessions = sessionsIn(afterEmptyKill)
    expect(sessions[0]).toBe("write-design work")
    const returned = afterEmptyKill.findIndex((e) => e.event === "session returned" && e.vector === "write-design" && e.kind === "work")
    const evaluated = afterEmptyKill.findIndex((e) => e.event === "session started" && e.vector === "write-design" && e.kind === "evaluation")
    expect(returned).toBeGreaterThanOrEqual(0)
    expect(evaluated).toBeGreaterThan(returned)
  })

  it("REQ-FLOW-005 step 1: after the design's yes, the code's first working session fails twice, having written nothing: the next run starts a working session on the code, and no evaluation is made before one returns", () => {
    ran("failed")
    expect(sessionsIn(afterEmptyKill)).toEqual(["write-design work", "write-design evaluation", "write-code work", "write-code work"])
    expect(codeFailedRun.code, codeFailedRun.out).toBe(1)
    expect(afterCodeFailure.slice(0, 2)).toEqual(["write-code work", "write-code evaluation"])
  })

  it("REQ-FLOW-005 step 1: after the run killed while its session had changed the design, the next run starts no working session first, and judges the design as it stands", () => {
    ran("changed")
    expect(afterChangedKill[0]).toBe("write-design evaluation")
  })

  it("REQ-FLOW-005 step 3, REQ-ALG-007: the working session on the design leaves it as it was; the evaluation is made, and its packet says the session left the design as it was", () => {
    ran("unchanged")
    expect(unchangedSessions.slice(0, 2)).toEqual(["write-design work", "write-design evaluation"])
    expect(unchangedBrief).toContain("- as it was: the working session of this step left design as it was when it started; it is judged as it stands.")
  })

  it("REQ-FLOW-005 step 1, REQ-ALG-004: after the design's yes a working session is started on the code, and the ticket is not merged until a resolution under it accepts the code", () => {
    ran("unchanged")
    expect(unchangedSessions.slice(2)).toEqual(["write-code work", "write-code evaluation", "write-code asked"])
    expect(unchangedRun.out, unchangedRun.out).toContain("waits for your answer on write-code")
    expect(unchangedActive).toBe(true)
  })

  it("REQ-FLOW-006: the question on the code says the working session left it as it was", () => {
    ran("unchanged")
    expect(unchangedRun.out).toContain("The working session of this step left it as it was when it started.")
  })

  it("REQ-FLOW-003: a ticket built to its end whose sessions change no asset: the words that say it is done say that no asset changed", () => {
    ran("unchanged")
    expect(doneRun.code, doneRun.out).toBe(0)
    expect(doneRun.out).toContain("is done")
    expect(doneRun.out).toContain("The ticket's work changed no asset.")
  })

  it("REQ-FLOW-005 step 3: an evaluation says no to the design and the next working session leaves it as it was: no second evaluation is made, the run ends as stopped and says so", () => {
    ran("refused")
    expect(refusedSessions).toEqual(["write-design work", "write-design evaluation", "write-design work"])
    expect(refusedRun.code, refusedRun.out).toBe(1)
    expect(refusedRun.out).toContain("at write-design: the working session left what was refused as it was.")
    expect(refusedRun.out).toContain(`The evaluation's no still holds: its findings are at ${FINDINGS}.`)
    expect(refusedRun.out).toMatch(/What the last working session printed is kept at \S+/)
  })
})

describe("on a built product, under a ticket of the requirements alone", () => {
  it("REQ-FLOW-005 step 1: a requirement changed by hand while the requirements wait for the user's answer: the next run asks the user to accept them as they stand, and starts no session first", () => {
    ran("requirements")
    expect(byHandSessions).toEqual(["write-requirements asked"])
    expect(byHandRun.out).toContain("waits for your answer on write-requirements")
  })

  it("REQ-FLOW-005 step 3: the user says no to the requirements and the next working session leaves them as they were: one working session, the run ends as stopped, naming the user's reason and no check", () => {
    ran("requirements")
    expect(userNoSessions).toEqual(["write-requirements work"])
    expect(userNoRun.code, userNoRun.out).toBe(1)
    expect(userNoRun.out).toContain("at write-requirements: the working session left what was refused as it was.")
    expect(userNoRun.out).toContain(`Your no still holds: your reason is kept in the ticket at .ai-workspace/tickets/active/${userNoTicket}.md.`)
    expect(userNoRun.out).not.toContain("What did not pass")
    expect(userNoRun.out).not.toContain("checks failed")
  })

  it("REQ-ALG-012: show then says that the session left what was refused as it was, names where the user's reason is kept, and names no check", () => {
    ran("requirements")
    expect(userNoShown.out).toContain(`held up at write-requirements: the working session left what was refused as it was; your reason is kept in the ticket at .ai-workspace/tickets/active/${userNoTicket}.md`)
    expect(userNoShown.out).not.toContain("did not pass")
  })
})

describe("on a built product, under a ticket of the requirements alone whose working session leaves them as they were", () => {
  it("REQ-FLOW-005 step 3, REQ-FLOW-006 step 1: the run's question on the requirements says the working session left them as they were", () => {
    ran("asked as it was")
    expect(asWasRun.out, asWasRun.out).toContain("waits for your answer on write-requirements")
    expect(runQuestion(asWasRun.out)).toContain(AS_WAS)
  })

  it("REQ-FLOW-006 step 1, REQ-ALG-012: show then gives the same question, with that sentence", () => {
    ran("asked as it was")
    expect(shownQuestion(asWasShown.out), asWasShown.out).toEqual(runQuestion(asWasRun.out))
  })

  it("REQ-FLOW-006 step 1, REQ-ALG-012: after a requirement is changed by hand, the next run asks with no session first, and neither its question nor show's says the session left them as they were", () => {
    ran("asked as it was")
    expect(askedAgainSessions).toEqual(["write-requirements asked"])
    const question = runQuestion(askedAgainRun.out)
    expect(question.length, askedAgainRun.out).toBeGreaterThan(0)
    expect(question).not.toContain(AS_WAS)
    expect(shownQuestion(askedAgainShown.out), askedAgainShown.out).toEqual(question)
  })
})

describe("on a built product, on main with no ticket", () => {
  it("REQ-FLOW-005 step 1: the intent is changed by hand and accepted: the run asks the user about the product definition as it stands before any session works on it", () => {
    ran("main")
    expect(productSessions).toEqual(["write-product asked"])
    expect(productRun.out).toContain("waits for your answer on write-product")
  })

  it("REQ-FLOW-005 step 1, REQ-FLOW-008: the requirements, whose answer the changed intent no longer lets stand, are asked on as they stand; the design, the tests and the code, whose resolutions stand, are not judged again; no session is started, and the work is done", () => {
    ran("main")
    expect(restSessions).toEqual(["write-requirements asked"])
    expect(restRuns[0]?.out).toContain("waits for your answer on write-requirements")
    expect(restRuns[1]?.code, restRuns[1]?.out).toBe(0)
    expect(restRuns[1]?.out).toContain("is done")
  })
})

describe("on a built product, under a ticket from the requirements to the code whose requirements the user accepted, after the user changes the product definition on main and the ticket enters again at it", () => {
  const BEFORE = ["induct-ticket work", "induct-ticket asked", "write-product work", "write-product asked"]

  it("REQ-FLOW-005 step 1: where the workspace's own graph declares a check of the requirements against the product definition, the check says no before any session works on them, so a working session is started on them, with no question on them first and no no of the user's", () => {
    ran("declared check")
    expect(sessionsIn(declared.log)).toEqual([...BEFORE, "write-requirements work", "write-requirements work"])
    expect(declared.atStart).toBe("no")
    expect(declared.log.some((e) => e.event === "check run" && e.vector === "write-requirements" && e.check === COVERS && e.result === "no")).toBe(true)
    expect(declared.ticketText).not.toContain("resolved user no at requirements")
  })

  it("REQ-ALG-007 acceptance 9: the first working brief for the requirements says the user accepted them, in this ticket on the commit its yes names, and names the identity the product definition had then, with a command that reads it", () => {
    ran("declared check")
    expect(declared.yes).toMatch(/^[0-9a-f]{40}$/)
    const line = declared.brief.split("\n").find((l) => l.startsWith("- as it stands, requirements:")) ?? ""
    expect(line, declared.brief).toContain(`the user said yes to it (in the ticket ${declared.ticket} on the commit ${declared.yes})`)
    expect(line).toContain(`product (as it was: \`git show ${declared.productId}\`)`)
  })

  it("REQ-ALG-007 acceptance 9: that command, run in the workspace's folder, gives the product definition as the user accepted it, byte for byte", () => {
    ran("declared check")
    expect(declared.productWas).not.toContain(PROMISE)
    expect(declared.shown).toBe(declared.productWas)
  })

  it("REQ-ALG-007 acceptance 9: where the sessions leave the requirements as they were, the run stops at them, and no session is started on the design, the tests or the code, which the ticket's term goes on to", () => {
    ran("declared check")
    expect(declared.run.code, declared.run.out).toBe(1)
    expect(declared.run.out).toContain(COVERS)
    expect(sessionsIn(declared.log).some((s) => /^write-(design|tests|code|build) /.test(s))).toBe(false)
  })

  it("REQ-FLOW-005 step 1: on the method's graph, which declares no check of the requirements, no gap is known at them: the user is asked on them as they stand, with no session first", () => {
    ran("no declared check")
    expect(sessionsIn(plain.log)).toEqual([...BEFORE, "write-requirements asked"])
    expect(plain.run.out).toContain("waits for your answer on write-requirements")
    expect(plain.ticketText).not.toContain("resolved user no at requirements")
  })
})

describe("on a built product, under a ticket whose term is the requirements and then the build", () => {
  it("REQ-FLOW-004: the user edits the words of the active ticket whose requirements the user had accepted, and confirms the induction again: the next run asks the user about the requirements as they stand, and starts no session first", () => {
    ran("edited")
    expect(reconfirmedSessions).toEqual(["write-requirements asked"])
    expect(reconfirmedRun.out).toContain("waits for your answer on write-requirements")
  })
})
