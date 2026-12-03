/**
 * What a session wrote as its step's work is committed as that step's result,
 * and never as the user's change by hand (ticket 261126-061423-47c0; D260).
 * Every session is started by the agent's command as a process of its own:
 * the fixture agent. Each workspace is a repository of its own under the
 * system's temporary folder, and the product the scenario driver builds is
 * the one the user would run.
 *
 * - While the build's evaluating session works, a file changes on main: the
 *   session commits `evaluated.md` there and returns. The user says yes, and
 *   starts a run.
 * - The same, where the evaluating session also adds a line to `AGENTS.md` in
 *   the folder, outside what its step writes.
 * - The specification's working session adds a line to `AGENTS.md`, outside
 *   what its step writes. The user says yes, answers once more, yes or no,
 *   and starts a run.
 * - The specification's working session commits `notes.md` on main. The user
 *   says no, puts main back to the commit it was on when the session started,
 *   answers once more and starts a run.
 *
 * @uses C14 C5 C6
 * @is REQ-VERIFY-002 REQ-ALG-008 REQ-FLOW-003 REQ-FLOW-006
 */
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { namesRecordOf } from "../src/algorithms/trespass.js"
import { fixtureAgent, type Fixed } from "./script_agent.js"
import { build, clean, S1_FIXTURES, S1_TICKET, Workspace, type Said } from "./scenario_driver.js"

const SESSION = "-c user.name=Session -c user.email=session@example.com"
/** The message of a commit of the user's change by hand. */
const BY_HAND = "what the user changed by hand"
/** The files the build's working session writes, as the fixture holds them. */
const BUILT = ["build_tenants/main/design/DESIGN.md", "build_tenants/main/tests/run.sh", "build_tenants/main/tests/hello.test.sh", "build_tenants/main/code/hello.sh"]
/** The findings and the verdict the build's evaluating session writes. */
const JUDGED = ["build_tenants/main/evaluations/build/findings.md", "build_tenants/main/evaluations/build/verdict.json"]
/** The files the specification's working session writes, as the fixture holds them. */
const SPECIFIED = ["specification/INTENT.md", "specification/PRODUCT.md", "specification/requirements/HELLO.md"]

interface Case {
  readonly ws: Workspace
  readonly agent: Fixed
  readonly ticket: string
}

async function begun(cli: string): Promise<Case> {
  const ws = new Workspace(cli)
  await ws.setup()
  const agent = fixtureAgent(ws, S1_FIXTURES)
  const ticket = /The ticket (\S+) is written/.exec((await ws.ticket(S1_TICKET)).out)?.[1] ?? ""
  return { ws, agent, ticket }
}

const branch = (c: Case): string => `stdo/${c.ticket}`
/** The method's names record of the workspace's definition file, by the manager's naming rule (D282). */
const recordOf = (c: Case): string => namesRecordOf((JSON.parse(readFileSync(c.ws.path(".stdo-builder", "settings.json"), "utf8")) as { readonly definition: string }).definition)
const tipOf = (c: Case, rev: string): string => c.ws.git(["rev-parse", rev]).trim()

/** A script that commits one file of the folder, `name`, on main, and puts the folder back on the branch it was on. */
const oneOnMain = (name: string): string => `set -e
cd "$ROOT"
was=$(git symbolic-ref --short HEAD)
git checkout -q main
printf 'committed on main while the session worked\\n' > ${name}
git add -- ${name}
git ${SESSION} commit -q -m "${name} on main"
git checkout -q "$was"
`

/** A script that adds a line to `AGENTS.md` in the folder. */
const lineToAgents = `printf '\\nA line added while the session worked.\\n' >> "$ROOT/AGENTS.md"\n`

/** The runs to the build's session, each answer yes: the induction and the specification. */
async function toBuild(c: Case): Promise<void> {
  await c.ws.run("")
  await c.ws.answer("yes")
  await c.ws.run("")
  await c.ws.answer("yes")
}

/** A commit a run made: its subject and each file it changes from its first parent. */
interface Made {
  readonly subject: string
  readonly files: readonly string[]
}

/** The commits made on a line since `from`, the latest first, each with its subject and the files it changes from its first parent. */
const madeSince = (c: Case, from: string, line: string): readonly Made[] =>
  c.ws.git(["log", "--first-parent", "--format=%H%x09%s", `${from}..${line}`]).split("\n").filter((l) => l !== "").map((l) => {
    const [sha = "", ...rest] = l.split("\t")
    const files = c.ws.git(["diff-tree", "--no-commit-id", "--first-parent", "-r", "--name-only", sha]).split("\n").filter((f) => f !== "")
    return { subject: rest.join("\t"), files }
  })

/** What a run did with what lay uncommitted: what it said, and the commits it made on the ticket's branch and on main. */
interface Ran {
  readonly said: Said
  readonly onBranch: readonly Made[]
  readonly onMain: readonly Made[]
}

/** A run, with the commits it made on the ticket's branch and on main. */
async function ran(c: Case): Promise<Ran> {
  const atBranch = tipOf(c, branch(c))
  const atMain = tipOf(c, "main")
  const said = await c.ws.run("")
  return { said, onBranch: madeSince(c, atBranch, branch(c)), onMain: madeSince(c, atMain, "main") }
}

/** All the framework writes, or git holds, that an answer could change: the tips of the ticket's branch and of main, the folder's status, the ticket as the folder holds it, and the record kept from the session's start. */
const stateOf = (c: Case): readonly string[] => [
  tipOf(c, branch(c)),
  tipOf(c, "main"),
  c.ws.git(["status", "--porcelain", "--untracked-files=all"]),
  c.ws.read(".ai-workspace", "tickets", "active", `${c.ticket}.md`) ?? "",
  readFileSync(c.ws.notes("started", `${c.ticket}.json`), "utf8")
]

/** A second answer, with what it changed and the entries it added to the event log. */
interface Again {
  readonly said: Said
  readonly before: readonly string[]
  readonly after: readonly string[]
  readonly events: readonly string[]
}

async function answeredAgain(c: Case, says: "yes" | "no"): Promise<Again> {
  const before = stateOf(c)
  const from = c.ws.log().length
  const said = says === "yes" ? await c.ws.answer("yes") : await c.ws.answer("no", "a second answer, given before the run")
  return { said, before, after: stateOf(c), events: c.ws.log().slice(from).map((e) => e.event) }
}

/** The run's words before anything else it says: they name no commit of the user's change by hand. */
const namesNoChangeByHand = (said: Said): void => {
  expect(said.out.split("\n")[0] ?? "", said.out).not.toMatch(/^This run first committed/)
  expect(said.out, said.out).not.toContain("as your change by hand")
}

let evaluated: { c: Case; asked: Said; yes: Said; next: Ran }
let evaluatedOutside: { c: Case; asked: Said; next: Ran }
let again: Map<"yes" | "no", { c: Case; asked: Said; again: Again; next: Ran }>
let putBack: { c: Case; asked: Said; again: Again; next: Ran }

beforeAll(async () => {
  const cli = build()
  again = new Map()
  await Promise.all([
    (async () => {
      const c = await begun(cli)
      await toBuild(c)
      // The evaluating session first keeps, outside the workspace, what git says of the method's names record as it starts (D283).
      c.agent.first("write-build.evaluation", `git -C "$ROOT" status --porcelain -- ${recordOf(c)} >> "${join(c.agent.state, "record-status")}"\n${oneOnMain("evaluated.md")}`)
      const asked = await c.ws.run("")
      const yes = await c.ws.answer("yes")
      evaluated = { c, asked, yes, next: await ran(c) }
    })(),
    (async () => {
      const c = await begun(cli)
      await toBuild(c)
      c.agent.first("write-build.evaluation", oneOnMain("evaluated.md") + lineToAgents)
      const asked = await c.ws.run("")
      await c.ws.answer("yes")
      evaluatedOutside = { c, asked, next: await ran(c) }
    })(),
    ...(["yes", "no"] as const).map(async (second) => {
      const c = await begun(cli)
      await c.ws.run("")
      await c.ws.answer("yes")
      c.agent.does("write-specification.work", lineToAgents)
      const asked = await c.ws.run("")
      await c.ws.answer("yes")
      const a = await answeredAgain(c, second)
      again.set(second, { c, asked, again: a, next: await ran(c) })
    }),
    (async () => {
      const c = await begun(cli)
      await c.ws.run("")
      await c.ws.answer("yes")
      c.agent.first("write-specification.work", oneOnMain("notes.md"))
      const asked = await c.ws.run("")
      await c.ws.answer("no", "notes.md is not to stand on main")
      // The user puts main back to the commit it was on when the session started, as the record of that start keeps it.
      const was = (JSON.parse(readFileSync(c.ws.notes("started", `${c.ticket}.json`), "utf8")) as { main?: string }).main ?? ""
      c.ws.git(["branch", "-f", "main", was])
      const a = await answeredAgain(c, "yes")
      putBack = { c, asked, again: a, next: await ran(c) }
    })()
  ])
}, 900_000)

afterAll(clean)

describe("an evaluating session's step: its result holds what the working session of the vector wrote", () => {
  it("REQ-FLOW-003 acceptance: a file changes on main while the evaluating session works; the run waits for the ruling and names it", () => {
    const { asked } = evaluated
    expect(asked.out).toContain("waits for your ruling")
    expect(asked.out).toContain("evaluated.md (added on main)")
    expect(evaluated.yes.code, evaluated.yes.out).toBe(0)
  })

  it("REQ-ALG-008, D283: the evaluating session finds the method's names record its step's reading wrote committed on the ticket's branch", () => {
    const status = join(evaluated.c.agent.state, "record-status")
    expect(existsSync(status)).toBe(true)
    expect(readFileSync(status, "utf8").trim()).toBe("")
  })

  it("REQ-FLOW-003 acceptance, REQ-ALG-008: after the yes, the next run commits the files the working session wrote, and the evaluation's findings and verdict, as the step's result", () => {
    const result = evaluated.next.onBranch.find((m) => m.subject === "the result of the step on write-build")
    expect(result, JSON.stringify(evaluated.next.onBranch)).toBeDefined()
    for (const f of [...BUILT, ...JUDGED]) expect(result?.files, f).toContain(f)
  })

  it("REQ-FLOW-003 acceptance: that run makes no commit of the user's change by hand, and its first words name none of those files", () => {
    const { next } = evaluated
    expect([...next.onBranch, ...next.onMain].filter((m) => m.subject === BY_HAND)).toEqual([])
    namesNoChangeByHand(next.said)
    for (const f of [...BUILT, ...JUDGED]) expect(next.said.out.split("\n")[0], f).not.toContain(f)
  })

  it("REQ-FLOW-003 acceptance: where the evaluating session also changes a file of the folder outside what its step writes, that file is named, and after the yes it is committed with the step's result", () => {
    const { asked, next } = evaluatedOutside
    expect(asked.out).toContain("AGENTS.md (changed)")
    const result = next.onBranch.find((m) => m.subject === "the result of the step on write-build")
    expect(result, JSON.stringify(next.onBranch)).toBeDefined()
    for (const f of ["AGENTS.md", ...BUILT, ...JUDGED]) expect(result?.files, f).toContain(f)
    expect([...next.onBranch, ...next.onMain].filter((m) => m.subject === BY_HAND)).toEqual([])
    namesNoChangeByHand(next.said)
  })
})

describe("an answer given again before the run writes nothing", () => {
  for (const second of ["yes", "no"] as const) {
    it(`REQ-FLOW-006 acceptance: a working session changes a file outside its step; the user says yes and answers ${second} once more: the second answer writes nothing, and says that the ruling is given and that a run commits the step's result`, () => {
      const k = again.get(second)
      expect(k?.asked.out).toContain("AGENTS.md (changed)")
      expect(k?.again.after).toEqual(k?.again.before)
      expect(k?.again.events).not.toContain("answer written")
      expect(k?.again.events).not.toContain("commit made")
      expect(k?.again.said.out).toMatch(/ruling on what changed on the ticket \S+ is given/)
      expect(k?.again.said.out).toMatch(/run[^.]*commits the step's result/)
    })

    it(`REQ-FLOW-006 acceptance, REQ-FLOW-003-S1: after the second ${second}, the run commits what the step writes and the file said yes to as the step's result, and makes no commit of the user's change by hand`, () => {
      const k = again.get(second)
      const result = k?.next.onBranch.find((m) => m.subject === "the result of the step on write-specification")
      expect(result, JSON.stringify(k?.next.onBranch)).toBeDefined()
      for (const f of ["AGENTS.md", ...SPECIFIED]) expect(result?.files, f).toContain(f)
      expect([...(k?.next.onBranch ?? []), ...(k?.next.onMain ?? [])].filter((m) => m.subject === BY_HAND)).toEqual([])
      if (k !== undefined) namesNoChangeByHand(k.next.said)
    })
  }

  it("REQ-FLOW-006 acceptance: the user says no to a file changed on main and puts main back; an answer given then writes nothing, and says that no ruling is owed and that a run commits the step's result", () => {
    const { asked, again: a } = putBack
    expect(asked.out).toContain("notes.md (added on main)")
    expect(a.after).toEqual(a.before)
    expect(a.events).not.toContain("answer written")
    expect(a.events).not.toContain("commit made")
    expect(a.said.out).toMatch(/[Nn]o ruling on what changed is owed/)
    expect(a.said.out).toMatch(/run[^.]*commits the step's result/)
  })

  it("REQ-FLOW-006 acceptance, REQ-FLOW-003-S1: the run then commits what the step writes as the step's result, and makes no commit of the user's change by hand", () => {
    const { next, c } = putBack
    const result = next.onBranch.find((m) => m.subject === "the result of the step on write-specification")
    expect(result, JSON.stringify(next.onBranch)).toBeDefined()
    for (const f of SPECIFIED) expect(result?.files, f).toContain(f)
    expect([...next.onBranch, ...next.onMain].filter((m) => m.subject === BY_HAND)).toEqual([])
    namesNoChangeByHand(next.said)
    // Main holds none of what the user said no to.
    expect(c.ws.git(["ls-tree", "-r", "--name-only", "main"]).split("\n")).not.toContain("notes.md")
  })
})
