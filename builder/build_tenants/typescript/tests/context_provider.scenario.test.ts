/**
 * A context prepared and assessed apart, given through the brief, with a real
 * provider of the context (ticket 261126-142522-5e02; D261), run by the full
 * check on a clean copy of the source (D262). Its inputs come from
 * `scripts/context_inputs.mjs`, each pinned and verified before it is used: the
 * provider named by `STDO_CONTEXT_PROVIDER`, or else the canonical Purpose
 * Context provider of the Purpose Context archive the product binds, kept in the cache or
 * fetched from its public release (D265, D266); the query and its independent assessment in the folder named
 * by `STDO_CONTEXT_TRIAL`, or else `tests/fixtures/context`; and the method
 * release, as its manager resolves and verifies it. Where an input cannot be
 * provided, every case here fails: none is skipped, and `run.sh` counts them.
 * While the product is bound to a pre-release of the method and no assessment
 * of the query is accepted, the script says the cases are not run, and why;
 * then nothing is prepared, each case is skipped, and `run.sh` names each as
 * not run (REQ-ALG-007-A15; D289).
 *
 * The query asks which workflow constraints apply to a working session on the
 * HelloCli ticket for the option --name. Its assessment covers that ticket and
 * no other, so the binding names the fact `task` by the input `ticket`, with
 * `was` the name of that ticket, which is known once the ticket is written; the
 * user then records the binding in the settings by hand. Its grant is left to
 * each session.
 *
 * Each workspace is a repository of its own under the system's temporary
 * folder, set up by the product as the user installs it, cut from this source
 * and installed as its instructions say, and every session is started by the
 * agent's command as a process of its own: the fixture agent, which records
 * each brief it is given. The test prepares the context once, through the
 * provider's `bind` and `consume`, against that method release; every call of the provider goes through a wrapper that
 * writes the command it was given to a trace outside every workspace.
 *
 * - On the product S1 built, under the --name ticket: the working sessions on
 *   the specification and on the build are each given the context as reused,
 *   with their own subject, write grant and start; the evaluation, whose frame
 *   the binding names a working session's context under, is given none of it.
 *   On a copy, the evaluation whose frame, revision and kind the binding names
 *   that same Writer's context for has every check made, the action differing,
 *   and is given none of it either.
 *   After the user's no with a reason, the build's working session is given it
 *   as verified bytes whose answer does not stand.
 * - Under the same ticket, on copies of that product and on two other built
 *   products, each deciding condition changed in turn: the assessment's
 *   standing, the query, the kind of session, the revision, the product and
 *   the method release.
 * - A fresh, unrelated ticket under the same binding faces another question.
 *
 * @uses C14
 * @is REQ-ALG-007 REQ-FLOW-002 REQ-PARAM-001
 */
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { chmodSync, cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { fixtureAgent, type Fixed } from "./script_agent.js"
import { clean, installed, productBinding, revisionOf, S1_FIXTURES, S1_TICKET, temporary, tenant, Workspace, type Said } from "./scenario_driver.js"

/** The provider's program, the pin of its public manifest, the folder of the query and its assessment, and the method release's folder, as `scripts/context_inputs.mjs` provides and verifies them (D262); and why the cases are not run, where they are not (D289). */
interface Inputs {
  readonly provider: string
  readonly pin: string
  readonly trial: string
  readonly method: { readonly root: string }
  readonly notRun?: string
}

/** The inputs, provided under a temporary folder; where one cannot be, the script's diagnostic, and the cases fail. */
function provided(): Inputs {
  const out = temporary("stdo-builder-provider-")
  const said = spawnSync(process.execPath, [join(tenant, "scripts", "context_inputs.mjs"), out], { encoding: "utf8", env: { ...process.env, PATH: `${process.env["PATH"] ?? ""}:${join(homedir(), ".local", "bin")}` } })
  if (said.status !== 0) throw new Error(`the inputs of the real-provider cases are not provided, so they fail:\n${said.stderr}`)
  return JSON.parse(said.stdout) as Inputs
}

let inputs: Inputs
/** The index, and the method release it is bound to, which the library gives, as the product binds them (D271). */
const INDEX = productBinding().context.index_id
const { uri: RELEASE, manifest: MANIFEST } = productBinding().method_release
/** Another method release, for the product whose definition file selects it. */
const OTHER = productBinding().tests.other_release
const NAME_TICKET = "Add an option --name to the existing hello command. Preserve its no-argument output and cover both invocations in the existing tests."

/** How the binding names each fact of the trial's query: the task by the ticket the assessment admits. */
const factsFor = (ticket: string): Readonly<Record<string, unknown>> => ({
  action: { input: "kind of session" },
  adopted_defaults: { holds: true },
  sdlc_workflow: { holds: true },
  profile_executive: { holds: false },
  boundary_kind: { holds: "none" },
  finding_present: { input: "findings kept" },
  recurring_failure: { input: "findings kept" },
  repair_planned: { input: "findings kept" },
  review_in_scope: { holds: false },
  reuse_evidence: { holds: true },
  source_changed: { holds: false },
  operative_basis: { input: "method release" },
  target_product: { input: "product definition" },
  task: { input: "ticket", was: ticket },
  grant: { left: true }
})

/** The prepared context, and the trace of every call of the provider: those that prepared it, and those made through each binding, by its name. */
interface Prepared {
  readonly folder: string
  readonly calls: (binding?: string) => readonly string[]
}

const provider = (p: Prepared, args: readonly string[]): string =>
  execFileSync("sh", [join(p.folder, "provider.sh"), ...args], { cwd: p.folder, encoding: "utf8" })

/** Binds the provider's index to the method release this machine holds, and consumes the trial's query with its assessment, and with a trial binding apart: once. */
function prepare(): Prepared {
  const program = inputs.provider
  const trial = inputs.trial
  const folder = temporary("stdo-builder-context-")
  const trace = join(folder, "trace")
  writeFileSync(join(folder, "provider.sh"), `#!/bin/sh\necho "$*" >> "${trace}"\nexec python3 -B "${program}" "$@"\n`)
  chmodSync(join(folder, "provider.sh"), 0o755)
  cpSync(join(trial, "hello", "query.json"), join(folder, "QUERY.json"))
  cpSync(join(trial, "hello", "assessment.json"), join(folder, "ASSESSMENT.json"))
  const query = JSON.parse(readFileSync(join(folder, "QUERY.json"), "utf8")) as { facts: Record<string, unknown> }
  writeFileSync(join(folder, "QUERY-CHANGED.json"), `${JSON.stringify({ ...query, facts: { ...query.facts, boundary_kind: "landing" } }, null, 2)}\n`)
  const root = inputs.method.root
  const PIN = inputs.pin
  const read = (t: string): readonly string[] => (existsSync(t) ? readFileSync(t, "utf8").split("\n").filter((l) => l !== "").map((l) => l.split(" ")[0] ?? "") : [])
  const p: Prepared = { folder, calls: (binding) => read(binding === undefined ? trace : join(folder, `trace-${binding}`)) }
  provider(p, ["bind", "--index-id", INDEX, "--source-root", root, "--method-uri", RELEASE, "--method-manifest-sha256", MANIFEST, "--public-manifest-sha256", PIN, "--out", "context-work"])
  provider(p, ["consume", "--bundle", "context-work", "--query", "QUERY.json", "--index-id", INDEX, "--public-manifest-sha256", PIN, "--assessment", "ASSESSMENT.json", "--byte-budget", "131072", "--out", "delivery"])
  provider(p, ["consume", "--bundle", "context-work", "--query", "QUERY.json", "--index-id", INDEX, "--public-manifest-sha256", PIN, "--trial-binding", "a-local-trial", "--byte-budget", "131072", "--out", "delivery-trial"])
  return p
}

interface Entry {
  readonly frame: string
  readonly revision?: number
  readonly kind?: string
  readonly query?: string
  readonly delivery?: string
  readonly judged?: { readonly assessment: string } | { readonly trial_binding: string }
}

/** A binding beside the prepared context, naming it for these frames, with the task bound to this ticket; its provider's calls go to a trace of its own. */
function bindingOf(p: Prepared, name: string, ticket: string, entries: readonly Entry[]): string {
  const place = join(p.folder, `${name}.binding.json`)
  writeFileSync(join(p.folder, `provider-${name}.sh`), `#!/bin/sh\necho "$*" >> "${join(p.folder, `trace-${name}`)}"\nexec python3 -B "${inputs.provider}" "$@"\n`)
  writeFileSync(place, `${JSON.stringify({
    profile: "stdo-builder.context-binding/1",
    provider: { name: "Purpose Context", command: ["sh", `provider-${name}.sh`], public_manifest_sha256: inputs.pin, index_id: INDEX },
    contexts: entries.map((e) => ({
      frame: e.frame,
      revision: e.revision ?? revisionOf(e.frame) ?? 0,
      kind: e.kind ?? "work",
      bundle: "context-work",
      query: e.query ?? "QUERY.json",
      ...(e.judged ?? { assessment: "ASSESSMENT.json" }),
      byte_budget: 131072,
      context: `${e.delivery ?? "delivery"}/CONTEXT.json`,
      markdown: `${e.delivery ?? "delivery"}/CONTEXT.md`,
      facts: factsFor(ticket)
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

/** The installed product: its command's name, and the folder of the installed command. */
interface Program {
  readonly cli: string
  readonly bin: string
}

async function product(program: Program, name: string, binding: string | undefined, fixtures: string, release?: { readonly uri: string; readonly manifest: string }): Promise<Product> {
  const ws = new Workspace(program.cli, program.bin)
  const setup = await ws.command(["setup", ws.root, "--name", name, ...(binding === undefined ? [] : ["--context", binding]), ...(release === undefined ? [] : ["--release", release.uri, "--manifest", release.manifest])])
  expect(setup.code, setup.out).toBe(0)
  const agent = fixtureAgent(ws, fixtures)
  return { ws, agent, setup }
}

/** A copy of a product's folder, as it stands between runs, with an agent of its own. */
function copyOf(p: Product, program: Program, fixtures: string): Product {
  const ws = new Workspace(program.cli, program.bin)
  cpSync(p.ws.root, ws.root, { recursive: true })
  return { ws, agent: fixtureAgent(ws, fixtures), setup: p.setup }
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

/** Writes a ticket, and gives its name. */
async function ticketOf(p: Product, words: string): Promise<string> {
  const said = await p.ws.ticket(words)
  const name = /The ticket (\S+) is written/.exec(said.out)?.[1]
  if (name === undefined) throw new Error(`no ticket was written: ${said.out}`)
  return name
}

/** Records a binding in the settings by hand, as the user would. */
function byHand(p: Product, binding: string): void {
  const place = p.ws.path(".stdo-builder", "settings.json")
  const s = JSON.parse(readFileSync(place, "utf8")) as Record<string, unknown>
  writeFileSync(place, `${JSON.stringify({ ...s, context: { place: binding, identity: sha256(binding) } }, null, 2)}\n`)
}

/** A product S1 built, then the --name ticket written, with its name. */
async function builtWithTicket(program: Program, name: string, fixtures: string, binding?: string, release?: { readonly uri: string; readonly manifest: string }): Promise<{ readonly p: Product; readonly ticket: string; readonly s1Briefs: readonly string[] }> {
  const p = await product(program, name, binding, fixtures, release)
  await ticketOf(p, S1_TICKET)
  await until(p)
  // Every brief S1 left, the last of each vector and kind, by its file's name.
  const s1Briefs = readdirSync(p.ws.path(".stdo-builder", "local", "briefs")).sort().map((f) => `${f}\n${p.ws.read(".stdo-builder", "local", "briefs", f) ?? ""}`)
  const ticket = await ticketOf(p, NAME_TICKET)
  return { p, ticket, s1Briefs }
}

/**
 * The fixture agent's first act in a session: read its own brief's start line
 * and read the bytes of the file it names, writing outside the workspace how
 * many it read. It observes which file is read first, and no time or tokens:
 * that measure is the instrumented trial's, kept apart.
 */
const opens = (at: string, out: string): string =>
  `l=$(grep '^- start: ' .stdo-builder/local/briefs/${at}.md)\np=$(printf '%s' "$l" | sed 's/^- start: //; s/ (.*//; s/;.*//')\ncase "$l" in *"is not known"*) echo "${at} not known" >> "${out}" ;; *) if [ -f "$p" ] && n=$(cat "$p" | wc -c | tr -d ' '); then echo "${at} $p read $n bytes" >> "${out}"; else echo "${at} $p missing" >> "${out}"; fi ;; esac\n`

/** The binding's entries on the built product: the specification's and the build's working frames, and the build's evaluating frame named for a working session. */
const BUILT: readonly Entry[] = [{ frame: "write-specification" }, { frame: "write-build" }, { frame: "judge-build", kind: "work" }]

let traced: Prepared
let built: {
  p: Product; ticket: string; setupBinding: string; spec?: string; work?: string; evaluation?: string; again?: string
  prepared: readonly string[]; specCalls: readonly string[]; buildCalls: readonly string[]; s1Briefs: readonly string[]; opened: readonly string[]
}
/** On a copy, the build's evaluation whose frame, revision and kind the binding names the Writer's context for, and the calls through that binding. */
let purpose: { p: Product; brief?: string | undefined; calls: readonly string[] }
/** The specification's working brief under the --name ticket, by the condition changed. */
const variants: Record<string, string | undefined> = {}
let fresh: { p: Product; brief?: string | undefined }

describe("with a real provider of the context and the trial, as the full check provides them (REQ-ALG-007)", () => {
  beforeAll(async () => {
    inputs = provided()
    // Not run, as the script says: nothing is prepared, and each case is skipped (D289).
    if (inputs.notRun !== undefined) return
    // The product as the user installs it: the release cut from this source and installed as its instructions say.
    const cli = installed()
    const p = prepare()
    traced = p
    const prepared = p.calls()
    const fixtures = temporary("stdo-builder-context-fixtures-")
    cpSync(S1_FIXTURES, fixtures, { recursive: true })
    // S1's fixtures, and those of the option --name over them, for the next ticket.
    const nameFixtures = temporary("stdo-builder-context-fixtures-")
    cpSync(S1_FIXTURES, nameFixtures, { recursive: true })
    cpSync(join(S1_FIXTURES, "..", "s1-name"), nameFixtures, { recursive: true })
    const specOf = async (q: Product, binding: string): Promise<string | undefined> => {
      byHand(q, binding)
      await until(q, "write-specification")
      return q.agent.brief("write-specification.work")
    }
    await Promise.all([
      (async () => {
        // Set up with a binding whose task names no ticket yet: S1's sessions under it are given no coverage.
        const setupBinding = bindingOf(p, "setup", "no ticket yet", BUILT)
        const w = await builtWithTicket(cli, "HelloCli", fixtures, setupBinding)
        const b = w.p
        cpSync(join(S1_FIXTURES, "..", "s1-name"), fixtures, { recursive: true })
        const binding = bindingOf(p, "built", w.ticket, BUILT)
        // Copies of the product as it stands, for each deciding condition changed in turn under the same ticket.
        const copies = [
          ["unassessed", bindingOf(p, "unassessed", w.ticket, [{ frame: "write-specification", delivery: "delivery-trial", judged: { trial_binding: "a-local-trial" } }])],
          ["query", bindingOf(p, "query", w.ticket, [{ frame: "write-specification", query: "QUERY-CHANGED.json" }])],
          ["kind", bindingOf(p, "kind", w.ticket, [{ frame: "write-specification", kind: "evaluation" }])],
          ["revision", bindingOf(p, "revision", w.ticket, [{ frame: "write-specification", revision: 2 }])]
        ].map(([name, place]) => ({ name: name ?? "", place: place ?? "", q: copyOf(b, cli, nameFixtures) }))
        // The build's evaluating frame named, by its revision and kind, for the same query, prepared for a Writer.
        const evaluated = { place: bindingOf(p, "purpose", w.ticket, [{ frame: "judge-build", kind: "evaluation" }]), q: copyOf(b, cli, nameFixtures) }
        const out = join(p.folder, "opened")
        b.agent.first("write-specification.work", opens("write-specification.work", out))
        b.agent.first("write-build.work", opens("write-build.work", out))
        byHand(b, binding)
        await until(b, "write-specification")
        const spec = b.agent.brief("write-specification.work")
        const specCalls = p.calls("built")
        await b.ws.answer("yes")
        const ran = await b.ws.run("")
        expect(ran.out, ran.out).toContain("waits for your answer on write-build")
        const buildCalls = p.calls("built").slice(specCalls.length)
        const work = b.agent.brief("write-build.work")
        const evaluation = b.agent.brief("write-build.evaluation")
        await b.ws.answer("no", "the option is to be named --who")
        await b.ws.run("")
        const opened = existsSync(out) ? readFileSync(out, "utf8").split("\n").filter((l) => l !== "") : []
        built = {
          p: b, ticket: w.ticket, setupBinding, ...(spec === undefined ? {} : { spec }), ...(work === undefined ? {} : { work }), ...(evaluation === undefined ? {} : { evaluation }),
          again: b.agent.brief("write-build.work") ?? "", prepared, specCalls, buildCalls, s1Briefs: w.s1Briefs, opened
        }
        await Promise.all([
          ...copies.map(async (c) => {
            variants[c.name] = await specOf(c.q, c.place)
          }),
          (async () => {
            byHand(evaluated.q, evaluated.place)
            await until(evaluated.q, "write-build")
            purpose = { p: evaluated.q, brief: evaluated.q.agent.brief("write-build.evaluation"), calls: p.calls("purpose") }
          })()
        ])
        // A fresh, unrelated ticket under the same binding.
        const freshFixtures = temporary("stdo-builder-context-fixtures-")
        cpSync(S1_FIXTURES, freshFixtures, { recursive: true })
        const f = await product(cli, "HelloCli", binding, freshFixtures)
        await ticketOf(f, S1_TICKET)
        await until(f, "write-specification")
        fresh = { p: f, brief: f.agent.brief("write-specification.work") }
      })(),
      (async () => {
        // The query names HelloCli; this product is Hello.
        const own = temporary("stdo-builder-context-fixtures-")
        cpSync(S1_FIXTURES, own, { recursive: true })
        const w = await builtWithTicket(cli, "Hello", own)
        cpSync(join(S1_FIXTURES, "..", "s1-name"), own, { recursive: true })
        variants["product"] = await specOf(w.p, bindingOf(p, "product", w.ticket, [{ frame: "write-specification" }]))
      })(),
      (async () => {
        // The definition file selects another method release than the one the provider's index is bound to.
        const own = temporary("stdo-builder-context-fixtures-")
        cpSync(S1_FIXTURES, own, { recursive: true })
        const w = await builtWithTicket(cli, "HelloCli", own, undefined, OTHER)
        cpSync(join(S1_FIXTURES, "..", "s1-name"), own, { recursive: true })
        variants["method"] = await specOf(w.p, bindingOf(p, "method", w.ticket, [{ frame: "write-specification" }]))
      })()
    ])
  }, 1_500_000)

  // Each case, where the script says the cases are not run, is skipped, so the report lists it by its name; run.sh counts it apart (D289).
  beforeEach((context) => {
    if (inputs.notRun !== undefined) context.skip(`not run: ${inputs.notRun}`)
  })

  afterAll(clean)

  describe("on the product S1 built, under the --name ticket the assessment admits (REQ-ALG-007 acceptance, Done when 1)", () => {
    it("REQ-FLOW-002: set-up records the binding and says that the provider it names is on this machine; the binding the user records by hand for the ticket is read as it stands", () => {
      const settings = JSON.parse(built.p.ws.read(".stdo-builder", "settings.json") ?? "{}") as { context?: { place: string; identity: string } }
      expect(built.p.setup.out).toContain("The settings record the context binding at")
      expect(built.p.setup.out).toContain("is on this machine.")
      expect(settings.context?.place).toBe(join(traced.folder, "built.binding.json"))
      expect(settings.context?.identity).toBe(sha256(join(traced.folder, "built.binding.json")))
    })

    it("REQ-ALG-007-A14: the specification's and the build's working briefs, with different write grants, each give the context as reused, by the same place and content identity, for the question of its query and no other", () => {
      for (const brief of [built.spec, built.work]) {
        expect(lineOf(brief, "- context standing:"), brief).toContain("- context standing: reused. Its bytes are verified, and the assessment accepted for its exact query supports its answer, for the question of the query builder322-hello-writer-carrier-intake and no other.")
      }
      expect(lineOf(built.spec, "- write:")).not.toBe(lineOf(built.work, "- write:"))
      const reference = lineOf(built.spec, "- context:")
      expect(reference).toContain(join(traced.folder, "delivery", "CONTEXT.md"))
      expect(reference).toMatch(/sha256 [0-9a-f]{64}/)
      expect(lineOf(built.work, "- context:")).toBe(reference)
    })

    it("REQ-ALG-007-A16: the ticket asks for an option of the command, a question of the product's law the query, on workflow constraints, does not cover; the build's brief names the answer as standing for the query's question alone, and the owners of what lies outside it, each by place", () => {
      expect(lineOf(built.work, "- context standing:")).toContain("for the question of the query builder322-hello-writer-carrier-intake and no other")
      const owners = lineOf(built.work, "- context owners:")
      expect(owners).toContain(`the prepared result lists 0 gaps, at ${join(traced.folder, "delivery", "CONTEXT.json")}.`)
      expect(owners).toContain("What lies outside the covered question falls to its owner, each by its place: the method's law to the sections of the method release this packet names")
      expect(owners).toContain("to stdo_hellocli.json, the authorities and the local constitution it names, and the assets this session rests on, at specification/requirements")
      expect(owners).toContain("the context's own standing to the provider's public check, at .stdo-builder/local/context/write-build.work.json")
    })

    it("REQ-ALG-007-A14: the second brief consumes the result prepared once, before the first: the trace holds one bind and the consumes before any brief, none after, and through the binding, for each brief, only the provider's public select and check, which the brief names as the checks made for it", () => {
      expect(built.prepared).toEqual(["bind", "consume", "consume"])
      expect(traced.calls()).toEqual(built.prepared)
      expect(built.specCalls).toEqual(["select", "check"])
      expect(built.buildCalls).toEqual(["select", "check"])
      // The binding recorded at set-up was asked at set-up whether its provider is on the machine, and was not given the evaluating frame's context.
      expect(traced.calls("setup")[0]).toBe("indexes")
      expect(traced.calls("setup").filter((c) => c === "bind" || c === "consume")).toEqual([])
      expect(lineOf(built.work, "- context standing:")).toContain("Checks made for this brief: the provider's public select and check, whose results are at .stdo-builder/local/context/write-build.work.json")
      expect(lineOf(built.work, "- context standing:")).toContain("the framework's own: the product the query names against the definition file's, the frame, its revision, the kind of session, the binding against the identity the settings record, the context's place, where the session may read: each holds")
    })

    it("REQ-ALG-007-A14, REQ-ALG-007-A21: each brief gives its own subject, authority and start, the build's the test file its check runs; the file each working session first reads is the one its brief names, a file when the session began", () => {
      expect(lineOf(built.spec, "- produce:")).not.toBe(lineOf(built.work, "- produce:"))
      expect(lineOf(built.work, "- start:")).toBe("- start: build_tenants/main/tests/run.sh (the last findings name it and a check's command names it).")
      expect(lineOf(built.work, "- write:")).toContain("A context, whatever it says, adds nothing to what this session may write.")
      expect(lineOf(built.work, "- do not read:")).toContain("the context named here may be read, and of the method still only what this packet names")
      expect(built.opened.filter((l) => l.startsWith("write-build.work "))).toHaveLength(1)
      expect(built.opened.find((l) => l.startsWith("write-build.work "))).toMatch(/^write-build\.work build_tenants\/main\/tests\/run\.sh read [1-9][0-9]* bytes$/)
      expect(built.opened.filter((l) => l.startsWith("write-specification.work "))).toHaveLength(1)
      expect(built.opened.some((l) => l.endsWith(" missing"))).toBe(false)
    })

    it("REQ-ALG-007-A14: the evaluating session that follows, whose frame the binding names a working session's context under, is given none of it: no place, no leave to read it and no call of the provider; its start lies in its evidence", () => {
      expect(built.evaluation).toBeDefined()
      expect(lineOf(built.evaluation, "- context:")).toBe(`- context: the binding names, under this frame's name, a context for a working session of revision ${revisionOf("judge-build") ?? 0}; it is not given to this session, its provider is not run, and it is no evidence.`)
      expect(built.evaluation).not.toContain("CONTEXT.md")
      expect(lineOf(built.evaluation, "- do not read:")).not.toContain("the context named here may be read")
      expect(existsSync(built.p.ws.path(".stdo-builder", "local", "context", "write-build.evaluation.json"))).toBe(false)
      expect(lineOf(built.evaluation, "- start:")).toBe("- start: build_tenants/main/tests/run.sh (a check's command names it).")
    })

    it("REQ-ALG-007: the evaluating session whose frame, revision and kind the binding names a context for, prepared and assessed for a working session, has the provider's select and check made and every check holding, the action differing; so it carries no coverage, and the brief names that gap with no place of the context, of its whole result or of the provider's results, and no leave to read it", () => {
      expect(purpose.brief).toBeDefined()
      expect(purpose.calls).toEqual(["select", "check"])
      expect(lineOf(purpose.brief, "- context:")).toBe(`- context: the binding names a context for this frame, of revision ${revisionOf("judge-build") ?? 0}, for an evaluating session, and it carries no coverage for this session; so it is not given to this session, neither its place nor the place of its provider's results is named, and it is no evidence.`)
      const standing = lineOf(purpose.brief, "- context standing:")
      expect(standing).toContain("- context standing: no coverage, whatever the standing of its bytes: its bytes are verified, and its answer does not stand for this work. Checks made for this brief: the provider's public select and check: selection,")
      expect(standing).toContain("the assessment accepted for the exact query: each holds; the framework's own: the product the query names against the definition file's, the frame, its revision, the kind of session, the binding against the identity the settings record, the context's place, where the session may read: each holds.")
      expect(standing).toContain("Facts: action differs (in the query \"work\"; in this session's inputs \"evaluation\", as kind of session). No earlier answer of this context stands for this work.")
      expect(lineOf(purpose.brief, "- context owners:")).toContain("what the context would have covered falls to its owner, each by its place:")
      for (const place of [traced.folder, "CONTEXT", ".stdo-builder/local/context"]) expect(purpose.brief).not.toContain(place)
      expect(lineOf(purpose.brief, "- do not read:")).not.toContain("the context named here may be read")
    })

    it("REQ-ALG-007-A22: after the user's no with a reason, the build's working brief gives the context as verified bytes whose answer does not stand, naming the fact on findings with its value in the query and in the session's inputs, and the owners", () => {
      const standing = lineOf(built.again, "- context standing:")
      expect(standing).toContain("- context standing: no coverage, whatever the standing of its bytes: its bytes are verified, and its answer does not stand for this work.")
      expect(standing).toContain("finding_present differs (in the query false; in this session's inputs true, as findings kept)")
      expect(standing).toContain("No earlier answer of this context stands for this work.")
      expect(lineOf(built.again, "- context owners:")).toContain("falls to its owner, each by its place: the method's law to the sections of the method release this packet names")
    })

    it("REQ-ALG-007-A20, REQ-PARAM-001: with a binding, every brief of scenario S1 and of the next ticket is within the size REQ-PARAM-001 gives, and holds no line of the context", () => {
      const context = readFileSync(join(traced.folder, "delivery", "CONTEXT.md"), "utf8").split("\n").filter((l) => l.length > 40)
      expect(built.s1Briefs.map((b) => b.split("\n")[0])).toEqual(["induct-ticket.work.md", "write-build.evaluation.md", "write-build.work.md", "write-specification.work.md"])
      expect(built.s1Briefs.filter((b) => b.includes("- context standing:")).length).toBeGreaterThan(0)
      for (const brief of [...built.s1Briefs, built.spec, built.work, built.evaluation, built.again]) {
        expect((brief ?? "").split("\n").length).toBeLessThanOrEqual(100)
        for (const line of context) expect(brief).not.toContain(line)
      }
    })

    it("REQ-ALG-007-L6: no context, its checks or a measure of a session is in the event log or the ticket", () => {
      const log = built.p.ws.read(".stdo-builder", "local", "events.log") ?? ""
      expect(log).not.toContain("CONTEXT")
      expect(log).not.toContain("context standing")
      const tickets = built.p.ws.git(["ls-tree", "-r", "--name-only", "HEAD", ".ai-workspace/tickets"]).split("\n").filter((l) => l.endsWith(".md"))
      for (const t of tickets) expect(built.p.ws.git(["show", `HEAD:${t}`])).not.toContain("CONTEXT")
    })
  })

  describe("under the same ticket, each deciding condition changed in turn (REQ-ALG-007 acceptance)", () => {
    /** The standing line of a variant's brief. */
    const failing = (brief: string | undefined): string => lineOf(brief, "- context standing:")

    it("REQ-ALG-007-A17: with the method release the definition file selects not the one the provider's index is bound to, the brief names the gap and the owner, and no earlier answer as standing", () => {
      const standing = failing(variants["method"])
      expect(standing).toContain("- context standing: no coverage")
      expect(standing).toContain("the method release against the definition file's: fails")
      expect(standing).toContain(`operative_basis differs (in the query "${RELEASE} ${MANIFEST}"; in this session's inputs "${OTHER.uri} ${OTHER.manifest}", as method release)`)
      expect(standing).not.toContain("task differs")
      expect(standing).toContain("No earlier answer of this context stands for this work.")
      expect(lineOf(variants["method"], "- context owners:")).toContain("what the context would have covered falls to its owner")
    })

    it("REQ-ALG-007-A17: with the query changed, the brief names the gap and the owner, and no earlier answer as standing", () => {
      const standing = failing(variants["query"])
      expect(standing).toContain("- context standing: no coverage")
      expect(standing).toContain("boundary_kind differs")
      expect(standing).not.toContain("task differs")
      expect(standing).toContain("No earlier answer of this context stands for this work.")
      expect(lineOf(variants["query"], "- context owners:")).toContain("what the context would have covered falls to its owner")
    })

    it("REQ-ALG-007-A17: a context whose bytes are verified and for whose query no assessment is accepted is named as verified bytes with an unassessed answer, and no earlier answer stands", () => {
      const standing = failing(variants["unassessed"])
      expect(standing).toContain("its bytes are verified, with an unassessed answer")
      expect(standing).toContain("the assessment accepted for the exact query: fails")
      expect(standing).not.toContain("Facts:")
      expect(standing).toContain("No earlier answer of this context stands for this work.")
    })

    it("REQ-ALG-007-A18: with the query naming another product, the framework's own check fails, though the provider's public check holds", () => {
      const standing = failing(variants["product"])
      expect(standing).toContain("the product the query names against the definition file's: fails")
      expect(standing).toContain("target_product differs (in the query \"urn:stdo:product-definition:hellocli\"; in this session's inputs \"urn:stdo:product-definition:hello\", as product definition)")
      expect(standing).toContain("the provider's public select and check, whose results are at .stdo-builder/local/context/write-specification.work.json: selection, the method release against the definition file's")
      expect(standing).toContain("the assessment accepted for the exact query: each holds")
      expect(standing).not.toContain("task differs")
    })

    it("REQ-ALG-007-A18: with the binding naming the context for another kind of session, the framework's own check of the kind fails alone, and the brief names that gap", () => {
      const standing = failing(variants["kind"])
      expect(standing).toContain("the assessment accepted for the exact query: each holds; the framework's own: the kind of session: fails")
      expect(standing).not.toContain("differs")
    })

    it("REQ-ALG-007-A18: with the binding naming the context for another revision of the frame, the framework's own check of the revision fails alone, and the brief names that gap", () => {
      const standing = failing(variants["revision"])
      expect(standing).toContain("the assessment accepted for the exact query: each holds; the framework's own: its revision: fails")
      expect(standing).not.toContain("differs")
    })
  })

  describe("a fresh, unrelated ticket under the binding for the --name ticket (REQ-ALG-007)", () => {
    it("REQ-ALG-007: S1's ticket on a new product faces another question: the provider's public check holds and the assessment supports the answer for the --name ticket, but the task differs, so the brief gives no coverage and names the ticket by its name", () => {
      const standing = lineOf(fresh.brief, "- context standing:")
      expect(standing).toContain("- context standing: no coverage, whatever the standing of its bytes: its bytes are verified, and its answer does not stand for this work.")
      expect(standing).toContain("the assessment accepted for the exact query: each holds")
      expect(standing).toMatch(/task differs \(in the query the text at the query builder322-hello-writer-carrier-intake, fact task; in this session's inputs "\d{6}-\d{6}-[0-9a-f]{4}-hello-is-a-[^"]*", as ticket\)/)
      expect(standing).not.toContain(built.ticket)
      expect(contextLines(fresh.brief)).toHaveLength(3)
    })
  })
})
