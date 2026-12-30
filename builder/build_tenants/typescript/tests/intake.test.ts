/**
 * Read the same work before any creation. These examples supply the owner's
 * comparison. Text matching is tested only as a counterexample to novelty.
 * @uses C1 C14 C15
 * @is REQ-FLOW-004 REQ-INTERFACE-001
 */
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { withLines } from "../src/flows/workspace.js"
import { run, ticket, triage, show } from "../src/library/library.js"

const first = "Keep the queue in submission order."
const other = "Process work in the order it arrived."
const more = "Record the elapsed time for every completed job."
const path = ".ai-workspace/tickets/active/work.md"
const settings = ".stdo-builder/settings.json"
const backlog = ".ai-workspace/tickets/backlog"
let selection: string | undefined
let root: string
const save = (name: string, value: string) => writeFileSync(join(root, name), value)
const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" })
function record() {
  git("add", "-A")
  git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-q", "-m", "User comparison")
}
const normal = {
  builder: "unreleased build", definition: "project.json",
  agents: { offline: ["/usr/bin/false", "{brief}"] }, work: "offline", evaluation: "offline"
}
const configure = (review?: unknown) =>
  save(settings, JSON.stringify({ ...normal, intake: { sources: ["evidence.md"], reviewed: selection, review } }))

async function compare(words: string, decision: string, carrier?: string, alias?: string) {
  configure()
  const answer = await triage(root, words)
  const ctx = answer.result?.context
  if (!ctx) throw new Error(answer.words)
  const requests = [ctx.request]
  if (alias) requests.push((await triage(root, alias)).result!.context!.request)
  const gap = { owner: "Queue owner", constraints: "Preserve order", reuse: "Use the existing queue",
    interaction: "Time at completion", increment: words, disproof: "Look for an existing duration",
    against: ctx.tickets.slice(0, 1) }
  configure({ subject: ctx.subject, requests, evidence: "evidence.md", decision, carrier,
    ...(decision === "create" ? { gap } : {}) })
  return triage(root, words)
}

async function approved() {
  const answer = await compare(more, "create")
  if (answer.result?.action !== "create") throw new Error(answer.words)
  return answer.result.admission
}

beforeEach(() => {
  selection = undefined
  root = mkdtempSync(join(tmpdir(), "builder-intake-"))
  execFileSync("git", ["init", "-q", "--initial-branch=main"], { cwd: root })
  for (const dir of [".stdo-builder", ".ai-workspace/tickets/active", backlog])
    mkdirSync(join(root, dir), { recursive: true })
  for (const file of ["graph.json", "registry.json"])
    copyFileSync(join("src/method", file), join(root, ".stdo-builder", file))
  save("project.json", JSON.stringify({ product: { definition_id: "test" },
    constitution: { stdo: { basis: { uri: "stdo://releases/v1.0.0/", manifest_sha256: "a".repeat(64) } } },
    paths: ["./design/#design", "./tests/#tests", "./code/#code"] }))
  save(path, first + "\n")
  save("evidence.md", "The existing queue is ordered. Elapsed time is missing.\n")
  configure()
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe("governed ticket intake", () => {
  it("requires a comparison before the first creation and checks every cited carrier", async () => {
    const context = (await triage(root, more)).result!.context!
    const review = { subject: context.subject, requests: [context.request], evidence: "evidence.md", decision: "create" }
    configure(review)
    expect((await triage(root, more)).words).toContain("disproof")
    const token = await approved()
    const saved = JSON.parse(readFileSync(join(root, settings), "utf8")).intake.review
    for (const change of [{ against: [] }, { against: ["other"] }, { owner: " " }, { increment: "" }]) {
      configure({ ...saved, gap: { ...saved.gap, ...change } })
      expect((await ticket(root, more, token)).exitCode).toBe(2)
      expect((await triage(root, more)).result?.action).toBe("hold")
    }
    expect(readdirSync(join(root, backlog))).toEqual([])
  })

  it("finds work past the preview without exempting any unseen work from recheck", async () => {
    for (let n = 0; n < 20; n++) save(backlog + "/" + n + ".md", "note " + n)
    save(backlog + "/z.md", "second Use")
    const token = await approved()
    const answer = (await triage(root, more, "SECOND use")).result
    expect(answer).toMatchObject({ action: "create", admission: token,
      context: { tickets: [backlog + "/z.md"], matches: 1, ticketCount: 22 } })
    save(backlog + "/2.md", "changed")
    expect((await ticket(root, more, token)).exitCode).toBe(2)
  })

  it("preserves historical navigation without turning it back into active work", async () => {
    mkdirSync(join(root, ".ai-workspace/tickets/completed"))
    const name = "T-044-test.md"
    const done = ".ai-workspace/tickets/completed/" + name
    const link = join(root, ".ai-workspace/tickets/active", name)
    save(done, "# Example\n| id | T-044 |\n| status | completed |\n")
    symlinkSync("../completed/" + name, link)
    expect((await triage(root, more)).result!.context!.tickets).toEqual([path, done])
    record()
    const current = await show(root)
    expect(current.exitCode, current.words).toBe(0)
    expect(current.result?.tickets.filter(t => t.name === name.slice(0, -3))).toHaveLength(1)
    const admitted = await approved()
    save(done, "| id | T-045 |\n| status | completed |\n")
    expect((await ticket(root, more, admitted)).exitCode).not.toBe(0)
    expect((await triage(root, more)).words).toContain("Recover the local ticket")
    save(done, "# Example\n| id | T-044 |\n| status | completed |\n")
    expect(await approved()).toBe(admitted)
    for (const target of ["../completed/missing.md", "../completed/../completed/" + name, "work.md"]) {
      unlinkSync(link)
      symlinkSync(target, link)
      expect((await triage(root, more)).words).toContain("Recover the local ticket")
      expect((await ticket(root, more, admitted)).exitCode).not.toBe(0)
    }
    expect(readdirSync(join(root, backlog))).toEqual([])
  })

  it("returns current references without contents or a default write", async () => {
    const answer = await triage(root, more)
    expect(answer.result?.action).toBe("hold")
    expect(answer.result?.context?.tickets).toEqual([path])
    expect(answer.words).not.toContain(first)
    expect(answer.words).not.toContain("Elapsed time is missing.")
    expect((await ticket(root, more)).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
    expect(existsSync(join(root, ".stdo-builder/local/events.log"))).toBe(false)
  })

  it("reuses the exact carrier for both reviewed wordings", async () => {
    const answer = await compare(first, "continue", path, other)
    expect(answer.result).toMatchObject({ action: "continue", carrier: path, evidence: "evidence.md" })
    expect((await triage(root, other)).result).toMatchObject({ action: "continue", carrier: path })
    expect((await triage(root, more)).result?.action).toBe("hold")
    expect((await ticket(root, other)).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
  })

  it("withholds a disputed match, missing carrier or identical proposed work", async () => {
    expect((await compare(first, "disputed")).result?.action).toBe("hold")
    expect((await compare(other, "continue", "missing.md")).result?.action).toBe("hold")
    expect((await compare(first, "create")).result?.action).toBe("hold")
    expect((await compare(other, "satisfied", path)).result?.action).toBe("satisfied")
    expect((await compare(other, "create", path)).result?.action).toBe("hold")
  })

  it("checks the request, sources, board and permission again at use", async () => {
    const admission = await approved()
    expect((await ticket(root, more)).exitCode).toBe(2)
    expect((await ticket(root, other, admission)).exitCode).toBe(2)
    save(path, "changed")
    expect((await ticket(root, more, admission)).exitCode).toBe(2)
    save(path, first + "\n")
    save("evidence.md", "changed")
    expect((await ticket(root, more, admission)).exitCode).toBe(2)
    const next = await approved()
    configure()
    expect((await ticket(root, more, next)).exitCode).toBe(2)
    save(settings, JSON.stringify(normal))
    expect((await ticket(root, more, next)).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
  })

  it("refuses a redirected empty backlog before it can receive an approved ticket", async () => {
    const admission = await approved()
    const target = join(root, "elsewhere")
    mkdirSync(target)
    rmSync(join(root, backlog), { recursive: true })
    symlinkSync(target, join(root, backlog), "dir")
    expect((await ticket(root, more, admission)).exitCode).not.toBe(0)
    expect(readdirSync(target)).toEqual([])
    expect(existsSync(join(root, ".stdo-builder/local/events.log"))).toBe(false)
  })

  it("distinguishes missing lanes, invalid lanes, missing evidence and malformed rulings", async () => {
    const admission = await approved()
    const completed = ".ai-workspace/tickets/completed"
    save(completed, "not a directory")
    expect((await ticket(root, more, admission)).exitCode).not.toBe(0)
    rmSync(join(root, completed))
    rmSync(join(root, "evidence.md"))
    expect((await triage(root, more)).result?.action).toBe("hold")
    configure({ decision: "create" })
    expect((await ticket(root, more)).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
  })

  it("limits the first references but compares even tickets omitted from view", async () => {
    for (let i = 1; i <= 40; i++) save(backlog + "/" + i + ".md", "Other work " + i)
    const offered = await compare(more, "create")
    const proposal = offered.result
    if (proposal?.action !== "create") throw new Error(offered.words)
    expect(proposal.context.ticketCount).toBe(41)
    expect(proposal.context.tickets).toHaveLength(16)
    expect(proposal.context.tickets).toContain(path)
    const hidden = backlog + "/9.md"
    expect(proposal.context.tickets).not.toContain(hidden)
    save(hidden, more + "\n")
    expect((await ticket(root, more, proposal.admission)).exitCode).toBe(2)
    expect((await compare(more, "create")).result?.action).toBe("hold")
    expect(readdirSync(join(root, backlog))).toHaveLength(40)
  })

  it("allows one covered creation across competing starts and a lost response", async () => {
    const admission = await approved()
    const attempts = await Promise.all([ticket(root, more, admission), ticket(root, more, admission)])
    expect(attempts.map(r => r.exitCode).sort()).toEqual([0, 2])
    const files = readdirSync(join(root, backlog))
    expect(files).toHaveLength(1)
    expect(readFileSync(join(root, backlog, files[0]!), "utf8")).toBe(more + "\n")
    expect((await ticket(root, more, admission)).exitCode).toBe(2)
    expect((await triage(root, more)).result?.context?.tickets).toContain(backlog + "/" + files[0])
    expect(readdirSync(join(root, backlog))).toEqual(files)
  })

  it("withholds a contradiction of the recorded decision even on a previously offered write", async () => {
    const offer = (await compare(other, "create")).result
    if (offer?.action !== "create") throw new Error("Expected the initial offer")
    expect((await compare(first, "continue", path, other)).result?.action).toBe("continue")
    const git = (...args: string[]) => execFileSync("git", args, { cwd: root })
    git("add", "--", settings)
    git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-q", "-m", "Record both phrasings")
    const next = await compare(other, "create")
    expect(next.result?.action).toBe("hold")
    expect(next.words).toContain("committed comparison")
    expect((await ticket(root, other, offer.admission)).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
    // A different request on this board can still progress.
    expect((await ticket(root, more, await approved())).exitCode).toBe(0)
  })

  for (const [before, after] of [[other, other + "\n"], [other + "\n", other]] as const) {
    it("keeps the contrary decision for the same output, starting with " + JSON.stringify(before), async () => {
      const offer = (await compare(after, "create")).result
      if (offer?.action !== "create") throw new Error("Expected the initial offer")
      expect((await compare(first, "continue", path, before)).result?.action).toBe("continue")
      record()
      expect((await compare(after, "create")).result?.action).toBe("hold")
      expect((await ticket(root, after, offer.admission)).exitCode).toBe(2)
      expect(readdirSync(join(root, backlog))).toEqual([])
      // A second newline changes the bytes. A reviewed offer still binds exact input.
      const distinct = (await compare(other + "\n\n", "create")).result
      expect(distinct?.action).toBe("create")
      const permitted = await approved()
      expect((await ticket(root, more + "\n", permitted)).exitCode).toBe(2)
      expect((await ticket(root, more, permitted)).exitCode).toBe(0)
    })
  }

  async function ordinaryBoard() {
    rmSync(join(root, path))
    mkdirSync(join(root, ".ai-workspace/tickets/completed"))
    const done = ".ai-workspace/tickets/completed/work.md"
    save(done, first + "\n")
    save(backlog + "/ordinary.md", "Other work\n")
    save(".stdo-builder/.gitignore", "local/\n")
    const standIn = join(root, ".stdo-builder/local/offline")
    mkdirSync(standIn, { recursive: true })
    expect((await compare(other, "continue", done)).result?.action).toBe("continue")
    record()
    return standIn
  }

  it("keeps the refusal in a nested workspace without taking in a staged neighbour", async () => {
    const top = root
    const folder = join(root, "nested")
    mkdirSync(folder)
    for (const name of ["project.json", "evidence.md", ".stdo-builder", ".ai-workspace"])
      renameSync(join(root, name), join(folder, name))
    root = folder
    try {
      const standIn = await ordinaryBoard()
      const before = git("show", "HEAD:./" + settings)
      save("../outside.txt", "the neighbour's edit\n")
      git("add", "--", "../outside.txt")
      save("inside.txt", "ordinary work\n")
      expect((await compare(more, "create")).result?.action).toBe("create")
      expect((await run(root, { ticket: "ordinary", standIn })).words).toContain("continuation decision")
      expect(git("show", "HEAD:./" + settings)).toBe(before)
      expect(git("show", "HEAD:./inside.txt")).toBe("ordinary work\n")
      expect(git("diff", "--cached", "--name-only").trim()).toBe("outside.txt")
      expect((await compare(other, "create")).result?.action).toBe("hold")
      expect((await ticket(root, more, await approved())).exitCode).toBe(0)
    } finally {
      root = top
    }
  }, 60000)

  it("refuses a merge that would displace the decision and preserves the user's staging", async () => {
    const standIn = await ordinaryBoard()
    git("checkout", "-qb", "topic")
    save("topic.txt", "another change\n")
    record()
    git("checkout", "-q", "main")
    git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid",
      "merge", "-q", "--no-commit", "--no-ff", "topic")
    const parent = git("rev-parse", "HEAD")
    const merging = git("rev-parse", "MERGE_HEAD")
    const staged = git("write-tree")
    expect((await compare(other, "create")).result?.action).toBe("hold")
    const pending = readFileSync(join(root, settings), "utf8")
    const answer = await run(root, { ticket: "ordinary", standIn })
    expect(answer.exitCode).not.toBe(0)
    expect(answer.words).toContain("Resolve the change to " + settings)
    expect(git("rev-parse", "HEAD")).toBe(parent)
    expect(git("rev-parse", "MERGE_HEAD")).toBe(merging)
    expect(git("write-tree")).toBe(staged)
    expect(readFileSync(join(root, settings), "utf8")).toBe(pending)
    expect((await triage(root, other)).result?.action).toBe("hold")
    save(settings, git("show", "HEAD:" + settings))
    expect((await run(root, { ticket: "ordinary", standIn })).words).toContain("continuation decision")
    expect(git("rev-parse", "HEAD^1")).toBe(parent)
    expect(git("rev-parse", "HEAD^2")).toBe(merging)
    expect(git("rev-parse", "HEAD^{tree}")).toBe(staged)
  })

  it("leaves an unconfirmed ruling pending through bookkeeping and restart", async () => {
    const standIn = await ordinaryBoard()
    const retained = git("show", "HEAD:" + settings)
    configure()
    git("add", "--", settings)
    const staged = git("show", ":" + settings)
    expect((await compare(other, "create")).result?.action).toBe("hold")
    const pending = readFileSync(join(root, settings), "utf8")
    save("unrelated.txt", "an ordinary edit\n")
    const unrelated = async () => {
      const result = await run(root, { ticket: "ordinary", standIn })
      expect(result.words).toContain("continuation decision")
      return result
    }
    expect((await unrelated()).exitCode).toBe(2)
    expect(git("show", "HEAD:" + settings)).toBe(retained)
    expect(git("show", ":" + settings)).toBe(staged)
    expect(readFileSync(join(root, settings), "utf8")).toBe(pending)
    expect(git("show", "HEAD:unrelated.txt")).toBe("an ordinary edit\n")
    const head = git("rev-parse", "HEAD")
    expect((await unrelated()).exitCode).toBe(2)
    expect(git("rev-parse", "HEAD")).toBe(head)
    expect((await triage(root, other)).result?.action).toBe("hold")
    // Removing the review in a separate run must not clear the earlier decision.
    configure()
    expect((await unrelated()).exitCode).toBe(2)
    expect(git("show", "HEAD:" + settings)).toBe(retained)
    expect((await compare(other, "create")).result?.action).toBe("hold")
    expect(readdirSync(join(root, backlog))).toEqual(["ordinary.md"])
    const log = readFileSync(join(root, ".stdo-builder/local/events.log"), "utf8")
    expect(log).not.toMatch(/ticket pulled|session started|ticket written/)
    // The user can still resolve the decision deliberately at the branch tip.
    record()
    expect((await triage(root, other)).result?.action).toBe("create")
  }, 60000)

  it("keeps committed intake active on ordinary pull", async () => {
    const standIn = await ordinaryBoard()
    save(settings, JSON.stringify(normal))
    const blocked = await run(root, { ticket: "ordinary", standIn })
    expect(blocked.words).toContain("Restore the committed intake")
    expect(existsSync(join(root, backlog, "ordinary.md"))).toBe(true)
  })

  it("never synthesises the first ticket after intake is selected", async () => {
    rmSync(join(root, path))
    save(".stdo-builder/.gitignore", "local/\n")
    const standIn = join(root, ".stdo-builder/local/offline")
    mkdirSync(standIn, { recursive: true })
    record()
    const answer = await run(root, { standIn })
    expect(answer.words).toContain("triage before creating")
    expect(readdirSync(join(root, backlog))).toEqual([])
    expect(readdirSync(join(root, ".ai-workspace/tickets/active"))).toEqual([])
    expect((await ticket(root, more, await approved())).exitCode).toBe(0)
  })

  it("withholds a broken receipt, then pulls the reviewed backlog ticket", async () => {
    rmSync(join(root, path))
    save(".stdo-builder/.gitignore", "local/\n")
    const standIn = join(root, ".stdo-builder/local/offline")
    mkdirSync(standIn, { recursive: true })
    record()
    expect((await ticket(root, more, await approved())).exitCode).toBe(0)
    const file = readdirSync(join(root, backlog))[0]!
    const name = file.slice(0, -3)
    const receipt = ".stdo-builder/local/written/" + name
    const id = readFileSync(join(root, receipt), "utf8")
    const next = await compare(more, "continue", backlog + "/" + file)
    expect(next.result?.action).toBe("continue")
    save(receipt, "wrong\n")
    const held = await run(root, { ticket: name, standIn })
    expect(held.words).toContain("missing or conflicting receipt")
    expect(existsSync(join(root, backlog, file))).toBe(true)
    const log = () => readFileSync(join(root, ".stdo-builder/local/events.log"), "utf8")
    expect(log()).not.toContain("ticket pulled")
    unlinkSync(join(root, receipt))
    expect((await run(root, { ticket: name, standIn })).words).toContain("missing or conflicting receipt")
    const offer = (await compare(more, "reconcile", backlog + "/" + file)).result
    if (offer?.action !== "reconcile") throw new Error("Missing receipt must be recoverable")
    expect((await ticket(root, more, offer.admission)).exitCode).toBe(0)
    expect(readFileSync(join(root, receipt), "utf8")).toBe(id)
    await compare(more, "continue", backlog + "/" + file)
    renameSync(join(root, settings), join(root, ".stdo-builder/other.json"))
    symlinkSync("other.json", join(root, settings))
    const redirected = await run(root, { ticket: name, standIn })
    expect(redirected.exitCode).not.toBe(0)
    expect(log()).not.toContain("ticket pulled")
    unlinkSync(join(root, settings))
    renameSync(join(root, ".stdo-builder/other.json"), join(root, settings))
    const answer = await run(root, { ticket: name, standIn })
    expect(existsSync(join(root, ".ai-workspace/tickets/active", file)), answer.words).toBe(true)
    expect(readFileSync(join(root, ".ai-workspace/tickets/active", file), "utf8")).toBe(
      withLines(more + "\n", [{ line: "left", branch: "main" }]))
    const pulled = log().trim().split("\n").map(line => JSON.parse(line)).filter(e => e.event === "ticket pulled")
    expect(pulled).toHaveLength(1)
    expect(pulled[0]?.admission).toMatch(/^[0-9a-f]{40,64}$/)
  }, 60000)

  it("recovers after the departure stamp and after putting a pulled ticket back", async () => {
    rmSync(join(root, path))
    save(".stdo-builder/.gitignore", "local/\n")
    const standIn = join(root, ".stdo-builder/local/offline")
    mkdirSync(standIn, { recursive: true })
    record()
    expect((await triage(root, more)).result?.action).toBe("hold")
    expect((await ticket(root, more, await approved())).exitCode).toBe(0)
    const file = readdirSync(join(root, backlog))[0]!
    const carrier = backlog + "/" + file
    const active = ".ai-workspace/tickets/active/" + file
    const name = file.slice(0,-3)
    const pull = async () => {
      expect((await compare(more, "continue", carrier)).result?.action).toBe("continue")
      const answer = await run(root, { ticket: name, standIn })
      expect(existsSync(join(root, active)), answer.words).toBe(true)
    }
    const stamped = withLines(more + "\n", [{ line: "left", branch: "main" }])
    save(carrier, stamped + "- framework: not a valid line\n")
    await compare(more, "continue", carrier)
    await run(root, { ticket: name, standIn })
    expect(existsSync(join(root, carrier))).toBe(true)
    save(carrier, stamped)
    const stale = await run(root, { ticket: name, standIn })
    expect(stale.words).toContain("continuation decision")
    expect(existsSync(join(root, carrier))).toBe(true)
    await pull()
    git("checkout","-q","main")
    renameSync(join(root, active), join(root, carrier))
    record()
    const receipt = join(root, ".stdo-builder/local/written", name)
    const id = readFileSync(receipt, "utf8")
    unlinkSync(receipt)
    const offer = (await compare(more, "reconcile", carrier)).result
    if (offer?.action !== "reconcile") throw new Error("Cannot restore a stamped ticket")
    expect((await ticket(root, more, offer.admission)).exitCode).toBe(0)
    expect(readFileSync(join(root, carrier), "utf8")).toBe(stamped)
    expect(readFileSync(receipt, "utf8")).toBe(id)
    await pull()
    const audit = readFileSync(join(root, ".stdo-builder/local/events.log"), "utf8")
    const events = audit.trim().split("\n").map(line => JSON.parse(line)).filter(e => e.event === "ticket pulled")
    expect(events).toHaveLength(2)
    expect(events.every(e => !!e.admission)).toBe(true)
  }, 60000)

  it("does not silently downgrade when the working copy loses the committed profile", async () => {
    const git = (...args: string[]) => execFileSync("git", args, { cwd: root })
    git("add", "--", settings)
    git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-q", "-m", "Select intake")
    save(settings, JSON.stringify(normal))
    expect((await ticket(root, more)).exitCode).toBe(2)
    expect((await ticket(root, more, "")).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
    const admission = await approved()
    expect((await ticket(root, more, admission)).exitCode).toBe(0)
  })

  it("refuses a broken receipt location and redirected log before publishing a ticket", async () => {
    const admission = await approved()
    mkdirSync(join(root, ".stdo-builder/local"))
    const location = join(root, ".stdo-builder/local/written")
    writeFileSync(location, "unavailable")
    expect((await ticket(root, more, admission)).exitCode).toBe(4)
    expect(readdirSync(join(root, backlog))).toEqual([])
    rmSync(location)
    const outside = join(root, "other.log")
    writeFileSync(outside, "keep")
    symlinkSync(outside, join(root, ".stdo-builder/local/events.log"))
    expect((await ticket(root, more, admission)).exitCode).toBe(4)
    expect(readdirSync(join(root, backlog))).toEqual([])
    expect(readFileSync(outside, "utf8")).toBe("keep")
  })

  it("requires a specific decision on a surviving file and never replays a historical event", async () => {
    const admission = await approved()
    const id = execFileSync("git", ["hash-object", "--stdin"], { cwd: root, input: more + "\n", encoding: "utf8" }).trim()
    const name = "261230-012233-" + id.slice(0, 4) + "-record-the-elapsed-time"
    const target = backlog + "/" + name + ".md"
    const receipt = ".stdo-builder/local/written/" + name
    save(target, more + "\n")
    expect((await ticket(root, more, admission)).exitCode).toBe(2)
    expect((await compare(more, "create")).result?.action).toBe("hold")
    expect((await compare(more, "reconcile", path)).result?.action).toBe("hold")
    expect((await compare(more, "reconcile", target, other)).result?.action).toBe("hold")
    const result = (await compare(more, "reconcile", target)).result
    if (result?.action !== "reconcile") throw new Error("No offer to reconcile the surviving ticket")
    const token = result.admission
    save(target, more + "\n\n")
    expect((await ticket(root, more, token)).exitCode).toBe(2)
    expect((await compare(more, "reconcile", target)).result?.action).toBe("hold")
    save(target, more + "\n")
    const authorised = (await compare(more, "reconcile", target)).result
    expect(authorised).toMatchObject({ admission: token })
    const attempts = await Promise.all([ticket(root, more, token), ticket(root, more, token)])
    expect(attempts.map(r => r.exitCode).sort()).toEqual([0, 2])
    expect(attempts.find(a => !a.exitCode)?.result).toEqual({ reconciled: name })
    expect((await ticket(root, more, token)).exitCode).toBe(2)
    expect(readFileSync(join(root, receipt), "utf8")).toBe(id + "\n")
    const events = readFileSync(join(root, ".stdo-builder/local/events.log"), "utf8").trim().split("\n")
    expect(events).toHaveLength(1)
    expect(JSON.parse(events[0]!)).toMatchObject({ event: "ticket confirmed", path: target, result: id })
    expect(readdirSync(join(root, backlog))).toEqual([name + ".md"])
    expect(readFileSync(join(root, target), "utf8")).toBe(more + "\n")
    save(receipt, "someone else's receipt\n")
    expect((await ticket(root, more, token)).exitCode).toBe(2)
    expect(readFileSync(join(root, receipt), "utf8")).toBe("someone else's receipt\n")
  }, 60000)

  it("retains plain direct use when the profile has not been selected", async () => {
    save(settings, JSON.stringify(normal))
    expect((await triage(root, more)).result?.action).toBe("hold")
    expect((await ticket(root, more, "")).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
    expect((await ticket(root, more)).exitCode).toBe(0)
  })
})

it("pulls a handwritten marker on an ordinary board without intake", async () => {
  unlinkSync(join(root, path))
  save(settings, JSON.stringify(normal))
  const name = "notes--reviewed-draft"
  save(backlog + "/" + name + ".md", more)
  const standIn = join(root, ".stdo-builder/local/offline")
  mkdirSync(standIn, { recursive: true })
  record()
  const pulled = await run(root, { ticket: name, standIn })
  expect(existsSync(join(root, ".ai-workspace/tickets/active", name + ".md")), pulled.words).toBe(true)
  expect((await show(root)).result?.tickets.find(t => t.name === name)?.reviewed).toBeUndefined()
})

describe("reviewed input through governed intake", () => {
  const evidence = "A reviewed observation.\n"
  const member = "report.txt"
  const digest = (text: string) => createHash("sha256").update(text).digest("hex")
  const document = (revision: string, file = member) => JSON.stringify({
    format: "reviewed-inputs/1", revision, scope: "queue",
    members: [{ id: "report", role: "finding", path: file, sha256: digest(evidence) }]
  })
  const manifestPath = (id: string) => "reviewed-inputs/" + id + ".json"
  function select(text: string) {
    selection = digest(text)
    save(manifestPath(selection), text)
    configure()
    return selection
  }
  beforeEach(() => {
    mkdirSync(join(root, "reviewed-inputs"))
    save(member, evidence)
    select(document("r1"))
    save(".stdo-builder/.gitignore", "local/\n")
    record()
  })

  it("rejects hard links to members and manifests but permits an independent byte-identical copy", async () => {
    const report = join(root, member)
    const peer = join(root, "other.txt")
    linkSync(report, peer)
    expect((await triage(root, more)).words).toContain("single link")
    unlinkSync(peer)
    copyFileSync(report, peer)
    expect((await triage(root, more)).result?.context).toBeDefined()
    const manifest = join(root, manifestPath(selection!))
    linkSync(manifest, join(root, "second-manifest.json"))
    expect((await triage(root, more)).words).toContain("single link")
  })

  it("holds a plausible command name and gives the handwritten recovery only if no receipt exists", async () => {
    unlinkSync(join(root, path))
    const name = "261230-120000-abcd-fix-login"
    const carrier = backlog + "/" + name + ".md"
    const standIn = join(root, ".stdo-builder/local/offline")
    mkdirSync(standIn, { recursive: true })
    save(carrier, more + "\n")
    expect((await compare(more, "continue", carrier)).result?.action).toBe("continue")
    record()
    const held = await run(root, { ticket: name, standIn })
    expect(held.words).toContain("distinct handwritten name")
    expect(existsSync(join(root, carrier))).toBe(true)
    mkdirSync(join(root, ".stdo-builder/local/written"), { recursive: true })
    save(".stdo-builder/local/written/" + name, "conflicting identity\n")
    const disputed = await run(root, { ticket: name, standIn })
    expect(disputed.words).toContain("conflicting receipt")
    expect(disputed.words).not.toContain("distinct handwritten name")
    expect(existsSync(join(root, carrier))).toBe(true)
  })

  it.each(["manual", "hand--reviewed-note", "261230-120000-abcd-one-two-three-four-five"])(
    "allows hand addition %s outside the writer grammar but preserves receipt conflicts", async (name) => {
      unlinkSync(join(root, path))
      const carrier = backlog + "/" + name + ".md"
      const standIn = join(root, ".stdo-builder/local/offline")
      mkdirSync(standIn, { recursive: true })
      save(carrier, more + "\n")
      expect((await compare(more, "continue", carrier)).result?.action).toBe("continue")
      record()
      const receipt = ".stdo-builder/local/written/" + name
      mkdirSync(join(root, ".stdo-builder/local/written"), { recursive: true })
      save(receipt, "conflicting identity\n")
      expect((await run(root, { ticket: name, standIn })).words).toContain("conflicting receipt")
      expect(existsSync(join(root, carrier))).toBe(true)
      unlinkSync(join(root, receipt))
      const allowed = await run(root, { ticket: name, standIn })
      expect(existsSync(join(root, ".ai-workspace/tickets/active", name + ".md")), allowed.words).toBe(true)
    })

  it("withholds an already inconsistent review, rechecks at the write and refuses a replay", async () => {
    save(member, "other")
    expect((await triage(root, more)).words).toContain("reviewed digest differs")
    save(member, evidence)
    const token = await approved()
    save(member, "changed after comparison")
    expect((await ticket(root, more, token)).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toEqual([])
    save(member, evidence)
    expect((await ticket(root, more, token)).exitCode).toBe(0)
    expect((await ticket(root, more, token)).exitCode).toBe(2)
    expect(readdirSync(join(root, backlog))).toHaveLength(1)
  })

  it("retains the original reference on a fresh read with another review selected", async () => {
    const id = selection!
    const token = await approved()
    expect((await ticket(root, more, token)).exitCode).toBe(0)
    const file = readdirSync(join(root, backlog))[0]!
    expect(file).toContain("--reviewed-" + id)
    const carrier = backlog + "/" + file
    const original = readFileSync(join(root, carrier))
    const replacement = select(document("r2"))
    const result = await show(root)
    expect(result.words).toContain(manifestPath(id))
    expect(result.words).not.toContain(manifestPath(replacement))
    expect(result.result?.tickets.find(t => t.name === file.slice(0,-3))?.reviewed)
      .toEqual({ sha256: id, path: manifestPath(id) })
    expect((await compare(more, "continue", carrier)).result?.action).toBe("hold")
    selection = undefined
    expect((await compare(more, "continue", carrier)).result?.action).toBe("hold")
    selection = id
    expect((await compare(more, "continue", carrier)).result?.action).toBe("continue")
    expect(readFileSync(join(root, carrier))).toEqual(original)
  })

  it("recovers an earlier unmarked command ticket under a new review without relabelling it", async () => {
    const id = selection!
    selection = undefined
    expect((await ticket(root, more, await approved())).exitCode).toBe(0)
    const [file] = readdirSync(join(root, backlog)) as [string]
    const name = file.slice(0, -3)
    const carrier = backlog + "/" + file
    const receipt = join(root, ".stdo-builder/local/written", name)
    const original = readFileSync(receipt)
    unlinkSync(receipt)
    selection = id
    const offer = (await compare(more, "reconcile", carrier)).result
    if (offer?.action !== "reconcile") throw new Error(JSON.stringify(offer))
    save(member, "changed")
    expect((await ticket(root, more, offer.admission)).exitCode).toBe(2)
    expect(existsSync(receipt)).toBe(false)
    save(member, evidence)
    expect((await ticket(root, more, offer.admission)).result).toEqual({ reconciled: name })
    expect(readFileSync(receipt)).toEqual(original)
    expect(readdirSync(join(root, backlog))).toEqual([file])
    expect((await show(root)).result?.tickets.find(t => t.name === name)?.reviewed).toBeUndefined()
  })

  it("reconciles only the original surviving ticket, then checks again on pull", async () => {
    unlinkSync(join(root, path))
    const standIn = join(root, ".stdo-builder/local/offline")
    mkdirSync(standIn, { recursive: true })
    record()
    const id = selection!
    expect((await ticket(root, more, await approved())).exitCode).toBe(0)
    const [file] = readdirSync(join(root, backlog)) as [string]
    const name = file.slice(0,-3)
    const carrier = backlog + "/" + file
    const receipt = join(root, ".stdo-builder/local/written", name)
    unlinkSync(receipt)
    select(document("r2"))
    expect((await compare(more, "reconcile", carrier)).result?.action).toBe("hold")
    selection = id
    const offer = (await compare(more, "reconcile", carrier)).result
    if (offer?.action !== "reconcile") throw new Error(JSON.stringify(offer))
    save(member, "changed")
    expect((await ticket(root, more, offer.admission)).exitCode).toBe(2)
    expect(existsSync(receipt)).toBe(false)
    save(member, evidence)
    expect((await ticket(root, more, offer.admission)).result).toEqual({ reconciled: name })
    expect((await compare(more, "continue", carrier)).result?.action).toBe("continue")
    const beforeRun = git("rev-parse", "HEAD")
    save(member, "changed again")
    const stale = await run(root, { ticket: name, standIn })
    expect(stale.exitCode).not.toBe(0)
    expect(stale.words).toContain("reviewed digest differs). Then start a run again.")
    expect(git("rev-parse", "HEAD")).toBe(beforeRun)
    expect(git("show", "HEAD:" + member)).toBe(evidence)
    expect(readFileSync(join(root, member), "utf8")).toBe("changed again")
    expect(readFileSync(join(root, ".stdo-builder/local/events.log"), "utf8")).not.toContain("ticket pulled")
    expect(existsSync(join(root, carrier))).toBe(true)
    save(member, evidence)
    const pulled = await run(root, { ticket: name, standIn })
    expect(existsSync(join(root, ".ai-workspace/tickets/active", file)), pulled.words).toBe(true)
    const display = (await show(root)).words.split("\n")
    expect(display.find(line => line.includes(manifestPath(id)))).toBe(
      "  Reviewed inputs: " + manifestPath(id) + " (recorded reference only, recheck with triage)")
  })

  it("requires the selected manifest and exact, visible regular files", async () => {
    const pin = selection!
    save(manifestPath(pin), document("other"))
    expect((await triage(root, more)).exitCode).toBe(2)
    select(document("r1", "Report.txt"))
    expect((await triage(root, more)).words).toContain("wrong case")
    select(document("r1", "../report.txt"))
    expect((await triage(root, more)).words).toContain("invalid workspace path")
    select(document("r1", "copy.txt"))
    symlinkSync(member, join(root,"copy.txt"))
    expect((await triage(root, more)).words).toContain("regular")
    select(document("r1","hidden.txt"))
    save("hidden.txt", evidence)
    save(".gitignore", "hidden.txt\n")
    expect((await triage(root, more)).words).toContain("ignored")
    selection = "../not-a-pin"
    configure()
    expect((await triage(root, more)).words).toContain("SHA-256")
  })

  it("treats a handwritten marker as ordinary text and holds a damaged command binding", async () => {
    const marked = "hand--reviewed-" + selection
    save(backlog + "/" + marked + ".md", more)
    expect((await show(root)).result?.tickets.find(t => t.name === marked)?.reviewed).toBeUndefined()
    expect((await compare(more, "continue", backlog + "/" + marked + ".md")).exitCode).toBe(0)
    const damaged = backlog + "/261230-040010-cafa-sample--reviewed-broken.md"
    save(damaged, other)
    expect((await compare(other, "continue", damaged)).exitCode).toBe(2)
  })
})
