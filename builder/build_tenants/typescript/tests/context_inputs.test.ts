/**
 * The inputs of the full check's cases with a real provider of the context,
 * and their count (REQ-ALG-007 acceptance 15; D262). Each case runs
 * `scripts/context_inputs.mjs` as `run.sh` and the cases themselves do.
 *
 * The defaults are first shown to be there and valid on this machine: the
 * canonical provider of the Purpose Context archive the product binds, kept in the
 * cache or fetched (D265, D266),
 * and the trial in `tests/fixtures/context`. So a stop with an input named is
 * not for want of a default, and the default does not stand in for it. With
 * an empty cache, nothing is fetched or kept when a named input stops.
 *
 * The count is given vitest's JSON reports of its own making: the file not in
 * the report, a group skipped and a case failed each fail it.
 *
 * @uses C14
 * @is REQ-ALG-007
 */
import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { clean, productBinding, temporary, tenant } from "./scenario_driver.js"

const SCRIPT = join(tenant, "scripts", "context_inputs.mjs")
const FIXTURE = join(tenant, "tests", "fixtures", "context")
/** The canonical provider's pin and the archive's name, as the product binds them (D271). */
const CANONICAL = productBinding().context.providers.canonical
const ARCHIVE = productBinding().context.archive.name

interface Ran {
  readonly code: number | null
  readonly out: string
  readonly err: string
}

/** The script run with no input named but those given here. */
function inputs(named: Readonly<Record<string, string>>, args: readonly string[]): Ran {
  const env: NodeJS.ProcessEnv = { ...process.env, PATH: `${join(homedir(), ".local", "bin")}:${process.env["PATH"] ?? ""}` }
  for (const name of ["STDO_CONTEXT_PROVIDER", "STDO_CONTEXT_TRIAL", "STDO_CONTEXT_PRODUCTS"]) delete env[name]
  const said = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", env: { ...env, ...named } })
  return { code: said.status, out: said.stdout, err: said.stderr }
}

const empty = (folder: string): boolean => !existsSync(folder) || readdirSync(folder).length === 0

let defaults: { provider: string; pin: string; trial: string; zip: string }
let tree: string

describe("an input named for the real-provider cases (REQ-ALG-007 acceptance 15)", () => {
  beforeAll(() => {
    const out = temporary("stdo-builder-inputs-")
    const ran = inputs({}, [out])
    if (ran.code !== 0) throw new Error(`the defaults are not provided on this machine, so no case here can show they do not stand in:\n${ran.err}`)
    defaults = JSON.parse(ran.out) as typeof defaults
    tree = join(out, "purpose_context")
  })

  afterAll(clean)

  it("REQ-ALG-007 acceptance 15: with nothing named, the defaults are there: the canonical provider, verified by its pin, and the tests' own trial", () => {
    expect(defaults.pin).toBe(CANONICAL)
    expect(defaults.trial).toBe(FIXTURE)
    expect(existsSync(defaults.provider)).toBe(true)
  })

  it("REQ-ALG-007 acceptance 15: STDO_CONTEXT_PROVIDER naming no file stops the check, naming it and how to supply it; the default provider does not stand in, and nothing is fetched or written", () => {
    const missing = join(temporary("stdo-builder-inputs-"), "context.py")
    const cache = temporary("stdo-builder-cache-")
    const out = join(temporary("stdo-builder-inputs-"), "out")
    const ran = inputs({ STDO_CONTEXT_PROVIDER: missing, STDO_CONTEXT_CACHE: cache }, [out])
    expect(ran.code).toBe(2)
    expect(ran.out).toBe("")
    expect(ran.err).toContain(`STDO_CONTEXT_PROVIDER names no file at ${missing}, so the check stops, and no default stands in for it.`)
    expect(ran.err).toContain("Name the context.py of a provider whose PUBLIC_MANIFEST.json")
    expect(ran.err).toContain("or leave STDO_CONTEXT_PROVIDER unset")
    expect(ran.err).not.toContain(defaults.provider)
    expect(empty(cache)).toBe(true)
    expect(empty(out)).toBe(true)
  })

  it("REQ-ALG-007 acceptance 15: STDO_CONTEXT_PROVIDER naming a provider whose manifest is no accepted pin, or one with a file changed, stops the check", () => {
    const other = temporary("stdo-builder-provider-")
    mkdirSync(join(other, "skills", "stdo-context", "scripts"), { recursive: true })
    writeFileSync(join(other, "skills", "stdo-context", "scripts", "context.py"), "print('{}')\n")
    writeFileSync(join(other, "PUBLIC_MANIFEST.json"), "{}\n")
    const unpinned = inputs({ STDO_CONTEXT_PROVIDER: join(other, "skills", "stdo-context", "scripts", "context.py") }, [temporary("stdo-builder-inputs-")])
    expect(unpinned.code).toBe(2)
    expect(unpinned.out).toBe("")
    expect(unpinned.err).toContain("which is no pin the check accepts")
    const changed = temporary("stdo-builder-provider-")
    cpSync(tree, changed, { recursive: true })
    writeFileSync(join(changed, "skills", "stdo-context", "scripts", "context_core.py"), `${readFileSync(join(changed, "skills", "stdo-context", "scripts", "context_core.py"), "utf8")}\n# changed\n`)
    const ran = inputs({ STDO_CONTEXT_PROVIDER: join(changed, "skills", "stdo-context", "scripts", "context.py") }, [temporary("stdo-builder-inputs-")])
    expect(ran.code).toBe(2)
    expect(ran.out).toBe("")
    expect(ran.err).toContain("STDO_CONTEXT_PROVIDER names a provider whose file skills/stdo-context/scripts/context_core.py is missing or not the one its manifest names")
  })

  it("REQ-ALG-007 acceptance 15: STDO_CONTEXT_TRIAL naming no folder, or one whose query or assessment is changed, stops the check, though the tests' own trial is there", () => {
    expect(existsSync(join(FIXTURE, "hello", "query.json"))).toBe(true)
    const missing = join(temporary("stdo-builder-trial-"), "none")
    const cache = temporary("stdo-builder-cache-")
    const ran = inputs({ STDO_CONTEXT_TRIAL: missing, STDO_CONTEXT_CACHE: cache }, [temporary("stdo-builder-inputs-")])
    expect(ran.code).toBe(2)
    expect(ran.out).toBe("")
    expect(ran.err).toContain(`STDO_CONTEXT_TRIAL names a folder with no hello/query.json, at ${join(missing, "hello", "query.json")}, so the check stops, and no default stands in for it.`)
    expect(ran.err).toContain("or leave STDO_CONTEXT_TRIAL unset to use tests/fixtures/context")
    expect(empty(cache)).toBe(true)
    const changed = temporary("stdo-builder-trial-")
    cpSync(FIXTURE, changed, { recursive: true })
    const query = JSON.parse(readFileSync(join(changed, "hello", "query.json"), "utf8")) as { facts: Record<string, unknown> }
    writeFileSync(join(changed, "hello", "query.json"), `${JSON.stringify({ ...query, facts: { ...query.facts, boundary_kind: "landing" } }, null, 2)}\n`)
    const other = inputs({ STDO_CONTEXT_TRIAL: changed }, [temporary("stdo-builder-inputs-")])
    expect(other.code).toBe(2)
    expect(other.out).toBe("")
    expect(other.err).toContain(`not the ${productBinding().context.trial["hello/query.json"] ?? ""} of the query and the assessment the check accepts`)
    const judged = temporary("stdo-builder-trial-")
    cpSync(FIXTURE, judged, { recursive: true })
    const assessment = JSON.parse(readFileSync(join(judged, "hello", "assessment.json"), "utf8")) as Record<string, unknown>
    writeFileSync(join(judged, "hello", "assessment.json"), `${JSON.stringify({ ...assessment, evaluator: "another assessor" }, null, 2)}\n`)
    const reassessed = inputs({ STDO_CONTEXT_TRIAL: judged }, [temporary("stdo-builder-inputs-")])
    expect(reassessed.code).toBe(2)
    expect(reassessed.out).toBe("")
    expect(reassessed.err).toContain(`not the ${productBinding().context.trial["hello/assessment.json"] ?? "pending: no independent assessment of the query is accepted yet (D265)"} of the query and the assessment the check accepts`)
  })

  it("REQ-ALG-007 acceptance 15: STDO_CONTEXT_PRODUCTS naming no file stops the check; with an empty cache, nothing is fetched", () => {
    const missing = join(temporary("stdo-builder-zip-"), ARCHIVE)
    const cache = temporary("stdo-builder-cache-")
    const ran = inputs({ STDO_CONTEXT_PRODUCTS: missing, STDO_CONTEXT_CACHE: cache }, [temporary("stdo-builder-inputs-")])
    expect(ran.code).toBe(2)
    expect(ran.out).toBe("")
    expect(ran.err).toContain(`STDO_CONTEXT_PRODUCTS names no file at ${missing}, so the check stops, and no default stands in for it.`)
    expect(empty(cache)).toBe(true)
  })

  it("REQ-ALG-007 acceptance 15: a valid provider and trial each named are used, not the defaults", () => {
    const trial = temporary("stdo-builder-trial-")
    cpSync(FIXTURE, trial, { recursive: true })
    const program = join(tree, "skills", "stdo-context", "scripts", "context.py")
    const ran = inputs({ STDO_CONTEXT_PROVIDER: program, STDO_CONTEXT_TRIAL: trial }, [temporary("stdo-builder-inputs-")])
    expect(ran.code, ran.err).toBe(0)
    const got = JSON.parse(ran.out) as { provider: string; pin: string; provided: string; trial: string }
    expect(got.provider).toBe(program)
    expect(got.pin).toBe(CANONICAL)
    expect(got.provided).toContain("named by STDO_CONTEXT_PROVIDER")
    expect(got.trial).toBe(trial)
  })

  it("REQ-ALG-007 acceptance 15: a valid provider and a valid Purpose Context archive named together: the provider named is used, and the archive is kept in the cache", () => {
    const zip = join(temporary("stdo-builder-zip-"), ARCHIVE)
    cpSync(defaults.zip, zip)
    const cache = temporary("stdo-builder-cache-")
    const program = join(tree, "skills", "stdo-context", "scripts", "context.py")
    const out = join(temporary("stdo-builder-inputs-"), "out")
    const ran = inputs({ STDO_CONTEXT_PROVIDER: program, STDO_CONTEXT_PRODUCTS: zip, STDO_CONTEXT_CACHE: cache }, [out])
    expect(ran.code, ran.err).toBe(0)
    const got = JSON.parse(ran.out) as { provider: string; provided: string }
    expect(got.provider).toBe(program)
    expect(got.provided).toContain("named by STDO_CONTEXT_PROVIDER")
    expect(readdirSync(cache)).toEqual([ARCHIVE])
    expect(empty(out)).toBe(true)
  })
})

describe("the count of the real-provider cases (REQ-ALG-007 acceptance 15)", () => {
  const GROUPS = [
    "on the product S1 built, under the --name ticket the assessment admits (REQ-ALG-007 acceptance, Done when 1)",
    "under the same ticket, each deciding condition changed in turn (REQ-ALG-007 acceptance)",
    "a fresh, unrelated ticket under the binding for the --name ticket (REQ-ALG-007)"
  ]
  const OUTER = "with a real provider of the context and the trial, as the full check provides them (REQ-ALG-007)"
  /** A report of vitest's JSON form, with the real-provider file's cases of each group in the statuses given. */
  const report = (statuses: readonly (readonly string[])[] | undefined): string => {
    const place = join(temporary("stdo-builder-report-"), "report.json")
    const cases = (statuses ?? []).flatMap((s, i) => s.map((status) => ({ ancestorTitles: [OUTER, GROUPS[i]], status })))
    const files = statuses === undefined ? [] : [{ name: join(tenant, "tests", "context_provider.scenario.test.ts"), status: cases.every((c) => c.status === "passed") ? "passed" : "failed", assertionResults: cases }]
    writeFileSync(place, JSON.stringify({ testResults: [{ name: join(tenant, "tests", "release.test.ts"), status: "passed", assertionResults: [{ ancestorTitles: [], status: "passed" }] }, ...files] }))
    return place
  }

  afterAll(clean)

  it("REQ-ALG-007 acceptance 15: every case of every group passed: the count is given apart, by group, and holds", () => {
    const ran = inputs({}, ["--count", report([["passed", "passed"], ["passed"], ["passed"]])])
    expect(ran.code).toBe(0)
    expect(ran.out).toContain("run.sh: the real-provider cases of tests/context_provider.scenario.test.ts: 4 passed, 0 skipped or not run, 0 failed; by group:")
    expect(ran.out).toContain(`"${GROUPS[0]?.split(" (")[0]}" 2 of 2`)
  })

  it("REQ-ALG-007 acceptance 15: the file not found, a group skipped, a group not there and a case failed each fail the count", () => {
    for (const statuses of [undefined, [["passed"], ["skipped", "skipped"], ["passed"]], [["passed"], [], ["passed"]], [["passed"], ["passed"], ["failed"]]]) {
      const ran = inputs({}, ["--count", report(statuses)])
      expect(ran.code, JSON.stringify(statuses)).toBe(1)
      expect(ran.err).toContain("a group of the real-provider cases is missing, skipped or not passed, so the full check fails")
    }
  })
})
