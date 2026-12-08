// The inputs of the full check's cases with a real provider of the context, and the count of those cases
// (REQ-ALG-007, the acceptance on the product's full check; D262). The product neither installs nor fetches a
// provider: this script is the check's alone, and Node and python3 are all it runs on.
//
// Usage: node scripts/context_inputs.mjs <folder>     provides the inputs, the provider under <folder>, and prints
//                                                     them as one JSON object
//        node scripts/context_inputs.mjs --count <report>   reads vitest's JSON report, prints the real-provider
//                                                     cases' counts by group, and fails where a group of them is
//                                                     missing, or a case of it did not pass; while the cases are
//                                                     not run, it names each case not run, and fails where a
//                                                     group is missing or a case ran
//
// The inputs, each pinned by its identity and verified before it is used:
//   the provider   STDO_CONTEXT_PROVIDER, the path of a provider's context.py, where it is named; else the canonical
//                  provider, purpose_context/ of the Purpose Context archive, which is STDO_CONTEXT_PRODUCTS
//                  where it is named, else the archive kept in the cache, else the archive fetched from its public
//                  release and kept there. The cache is STDO_CONTEXT_CACHE, by default .cache/context of this tenant,
//                  which git ignores. An archive named is kept in the cache too, where a provider is also named.
//                  A provider is taken only where the sha256 of its PUBLIC_MANIFEST.json is a pin PINS holds and every
//                  file that manifest lists has the sha256 it gives.
//   the trial      STDO_CONTEXT_TRIAL, a folder whose hello/query.json and hello/assessment.json are the query and its
//                  independent assessment, where it is named; else tests/fixtures/context. Each file is taken only
//                  with the sha256 TRIAL gives. While no assessment of the query is accepted, no sha256 is given for it,
//                  and the check stops (D265); but while the product is bound to a pre-release of the method, the
//                  tests' own trial is taken without it, and the cases are not run (D289).
//   the method     the release the provider's verified manifest names as its own (release.native_method), which its
//                  index is bound to, as the method's release manager, stdo, verifies and resolves it.
// While the product is bound to a pre-release of the method and no assessment of the query is accepted, the
// real-provider cases are not run: the inputs are provided and verified as on any binding, the tests' own trial
// without its assessment, and the script prints them with `notRun`, why; `--count` names each case not run, and
// the check rests on the others (REQ-ALG-007-A15; D289). On any other binding, the check is as D262 gives it.
// An input the person running the check names is used where it is valid. Where it is missing or not valid, the
// script stops, exit 2, with a diagnostic that names it and how to supply it, and no default stands in for it: it is
// checked before any default is looked at, and nothing is fetched or written. A default that cannot be provided
// stops the script, exit 1.
// The archive, the pins, the index and the trial's sha256 are read from the product's binding, in its package manifest,
// their one place (D271).

import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { bindingAt, preRelease } from "./binding.mjs"

const tenant = resolve(dirname(fileURLToPath(import.meta.url)), "..")

/** What the product binds (D271): the method release the library gives, and the full check's context. */
const BINDING = bindingAt(tenant)
const BOUND = BINDING.context
/** The Purpose Context archive the method release ships, one Product under its single root purpose_context/: its name, the place the release publishes it and its sha256. Until the release is published it is found only where it is named or kept in the cache (D266). */
const PRODUCTS = BOUND.archive
/** The sha256 of each provider's PUBLIC_MANIFEST.json the check accepts, and what it is. */
const PINS = {
  [BOUND.providers.canonical]: "the canonical provider the Purpose Context archive ships",
  [BOUND.providers.source]: "the source provider, purpose_context/ of the method's source at the commit that built the archive"
}
/** The sha256 of each file of the trial the check accepts; the assessment's is pending until the owner accepts an independent assessor's file (D265). */
const TRIAL = Object.fromEntries(Object.entries(BOUND.trial).map(([path, sha]) => [path, sha ?? "pending: no independent assessment of the query is accepted yet (D265)"]))
/** The trial's file of the assessment, to which the binding gives a sha256 once the owner accepts one (D265). */
const ASSESSMENT = "hello/assessment.json"
/**
 * Why the real-provider cases are not run, where they are not: the product is bound to a pre-release of the method,
 * and no assessment of the query is accepted, so the binding gives no sha256 for it (REQ-ALG-007-A15; D289). On any
 * other binding, none, and the check is as D262 gives it.
 */
const NOT_RUN = preRelease(BINDING.method_release.uri) && BOUND.trial[ASSESSMENT] === null ? "no assessment accepted" : undefined
const ENTRY = join("skills", "stdo-context", "scripts", "context.py")
const FILE = "tests/context_provider.scenario.test.ts"
/** The groups of that file, each by its title under the file's own. */
const GROUPS = [
  "on the product S1 built, under the --name ticket the assessment admits",
  "under the same ticket, each deciding condition changed in turn",
  "a fresh, unrelated ticket under the binding for the --name ticket"
]

class Stop extends Error {
  constructor(code, words) {
    super(words)
    this.code = code
  }
}
const named = (variable, words, how) => new Stop(2, `${variable} names ${words}, so the check stops, and no default stands in for it. ${how}`)
const sha256 = (place) => createHash("sha256").update(readFileSync(place)).digest("hex")
const isFile = (place) => existsSync(place) && statSync(place).isFile()

/** The provider whose context.py is at `program`: its pin, where its manifest and every file it lists hold; else what fails. */
function verifyProvider(program) {
  if (!isFile(program)) return { fails: `no file at ${program}` }
  const root = resolve(dirname(program), "..", "..", "..")
  const place = join(root, "PUBLIC_MANIFEST.json")
  if (!isFile(place)) return { fails: `a program with no PUBLIC_MANIFEST.json at ${place}` }
  const pin = sha256(place)
  if (PINS[pin] === undefined) return { fails: `a provider whose PUBLIC_MANIFEST.json has sha256 ${pin}, which is no pin the check accepts (${Object.keys(PINS).join(", ")})` }
  let manifest
  try {
    manifest = JSON.parse(readFileSync(place, "utf8"))
  } catch {
    return { fails: `a provider whose PUBLIC_MANIFEST.json does not read as JSON` }
  }
  if (manifest.entrypoint !== relative(root, program).split(sep).join("/")) return { fails: `${program}, which is not the entry point ${manifest.entrypoint} its manifest names` }
  for (const f of manifest.files ?? []) {
    const at = join(root, f.path)
    if (!isFile(at) || sha256(at) !== f.sha256) return { fails: `a provider whose file ${f.path} is missing or not the one its manifest names` }
  }
  return { pin, native: manifest.release?.native_method }
}

/** The trial folder, where each file has its sha256; else what fails. `unassessed`: the assessment, which the binding pins none for, may be absent (D289). */
function verifyTrial(folder, unassessed = false) {
  for (const [path, want] of Object.entries(TRIAL)) {
    const at = join(folder, path)
    if (!isFile(at) && unassessed && BOUND.trial[path] === null) continue
    if (!isFile(at)) return { fails: `a folder with no ${path}, at ${at}` }
    if (sha256(at) !== want) return { fails: `a folder whose ${path} has sha256 ${sha256(at)}, not the ${want} of the query and the assessment the check accepts` }
  }
  return {}
}

const cacheOf = () => resolve(process.env["STDO_CONTEXT_CACHE"] || join(tenant, ".cache", "context"))

/** The Purpose Context archive named by STDO_CONTEXT_PRODUCTS, verified; it writes nothing. */
function namedZip(given) {
  const how = `Name the Purpose Context archive ${PRODUCTS.name}, ${PRODUCTS.url}, of sha256 ${PRODUCTS.sha256}, or leave STDO_CONTEXT_PRODUCTS unset to use the cache at ${cacheOf()} or fetch it.`
  if (!isFile(given)) throw named("STDO_CONTEXT_PRODUCTS", `no file at ${given}`, how)
  if (sha256(given) !== PRODUCTS.sha256) throw named("STDO_CONTEXT_PRODUCTS", `a file of sha256 ${sha256(given)} at ${given}, not the Purpose Context archive`, how)
  return { zip: given, provided: `the Purpose Context archive named by STDO_CONTEXT_PRODUCTS, ${given}` }
}

/** A verified ZIP kept in the cache, where it holds none, so a later check with nothing named finds it offline. */
function keep(zip) {
  const cached = join(cacheOf(), PRODUCTS.name)
  if (isFile(cached)) return
  mkdirSync(cacheOf(), { recursive: true })
  const partial = `${cached}.${process.pid}.partial`
  copyFileSync(zip, partial)
  renameSync(partial, cached)
}

/** The Purpose Context archive: the one in the cache, or the one fetched into it; each verified. */
async function productsZip() {
  const cache = cacheOf()
  const cached = join(cache, PRODUCTS.name)
  if (isFile(cached)) {
    if (sha256(cached) !== PRODUCTS.sha256) throw new Stop(1, `the cache holds ${cached} of sha256 ${sha256(cached)}, not the Purpose Context archive's ${PRODUCTS.sha256}; remove it, and the check fetches it again`)
    return { zip: cached, provided: `the Purpose Context archive kept in the cache, ${cached}` }
  }
  let bytes
  try {
    const got = await fetch(PRODUCTS.url, { redirect: "follow" })
    if (!got.ok) throw new Error(`the answer was ${got.status}`)
    bytes = Buffer.from(await got.arrayBuffer())
  } catch (e) {
    throw new Stop(1, `the Purpose Context archive is not in the cache at ${cached} and could not be fetched from ${PRODUCTS.url}: ${e.message}. Offline, name a copy of it, of sha256 ${PRODUCTS.sha256}, by STDO_CONTEXT_PRODUCTS, or put it at ${cached}.`)
  }
  const got = createHash("sha256").update(bytes).digest("hex")
  if (got !== PRODUCTS.sha256) throw new Stop(1, `what ${PRODUCTS.url} gave has sha256 ${got}, not the Purpose Context archive's ${PRODUCTS.sha256}; nothing is kept`)
  mkdirSync(cache, { recursive: true })
  const partial = `${cached}.${process.pid}.partial`
  writeFileSync(partial, bytes)
  renameSync(partial, cached)
  return { zip: cached, provided: `the Purpose Context archive fetched from ${PRODUCTS.url} into the cache, ${cached}` }
}

/** purpose_context/ of the verified ZIP, written under `out`. python3 reads the ZIP, since Node holds no reader of one. */
function unpack(zip, out) {
  const code = [
    "import sys, zipfile, os",
    "z = zipfile.ZipFile(sys.argv[1])",
    "for n in z.namelist():",
    "    if not n.startswith('purpose_context/') or n.endswith('/'): continue",
    "    if n.startswith('/') or '..' in n.split('/'): sys.exit('refused member ' + n)",
    "    p = os.path.join(sys.argv[2], n); os.makedirs(os.path.dirname(p), exist_ok=True)",
    "    open(p, 'wb').write(z.read(n))"
  ].join("\n")
  const said = spawnSync("python3", ["-I", "-B", "-c", code, zip, out], { encoding: "utf8" })
  if (said.error !== undefined || said.status !== 0) throw new Stop(1, `python3 could not read the Purpose Context archive at ${zip}: ${said.error?.message ?? said.stderr.trim()}`)
  return join(out, "purpose_context", ENTRY)
}

/** The method release the provider names as its own, as stdo verifies and resolves it. */
function method(native) {
  const uri = native?.uri
  const manifest = native?.manifest_sha256
  const cut = /^stdo:\/\/releases\/([^/]+)\/$/.exec(typeof uri === "string" ? uri : "")?.[1]
  if (cut === undefined || typeof manifest !== "string") throw new Stop(1, "the provider's manifest names no method release of its own")
  const METHOD = { uri, cut, manifest }
  const how = `Install it with \`stdo install --manifest-sha256 ${manifest} ${cut}\`.`
  const run = (args) => {
    const said = spawnSync("stdo", args, { encoding: "utf8" })
    if (said.error !== undefined) throw new Stop(1, `the method's release manager, stdo, could not be started: ${said.error.message}`)
    try {
      return { status: said.status, value: JSON.parse(said.stdout) }
    } catch {
      return { status: said.status, value: undefined }
    }
  }
  const verified = run(["verify", "--manifest-sha256", METHOD.manifest, METHOD.cut])
  if (verified.status !== 0 || !Array.isArray(verified.value?.failures) || verified.value.failures.length > 0) throw new Stop(1, `stdo does not verify the method release ${METHOD.uri} of manifest ${METHOD.manifest} on this machine. ${how}`)
  const resolved = run(["resolve", METHOD.uri])
  if (resolved.status !== 0 || typeof resolved.value?.path !== "string") throw new Stop(1, `stdo does not resolve ${METHOD.uri}. ${how}`)
  return { ...METHOD, root: resolved.value.path }
}

async function provide(out) {
  // Every input named is checked first, before any default is looked at.
  const program = process.env["STDO_CONTEXT_PROVIDER"]
  const trial = process.env["STDO_CONTEXT_TRIAL"]
  const products = process.env["STDO_CONTEXT_PRODUCTS"]
  const howProvider = `Name the context.py of a provider whose PUBLIC_MANIFEST.json, three folders above it, has one of the sha256 ${Object.keys(PINS).join(" or ")}, or leave STDO_CONTEXT_PROVIDER unset to use the canonical provider of the Purpose Context archive.`
  const howTrial = `Name a folder whose hello/query.json and hello/assessment.json have the sha256 ${Object.values(TRIAL).join(" and ")}, or leave STDO_CONTEXT_TRIAL unset to use tests/fixtures/context.`
  const zipNamed = products !== undefined && products !== "" ? namedZip(resolve(products)) : undefined
  let given
  if (program !== undefined && program !== "") {
    const v = verifyProvider(resolve(program))
    if (v.pin === undefined) throw named("STDO_CONTEXT_PROVIDER", v.fails, howProvider)
    given = { provider: resolve(program), pin: v.pin, native: v.native, provided: `${PINS[v.pin]}, named by STDO_CONTEXT_PROVIDER, ${resolve(program)}` }
  }
  if (trial !== undefined && trial !== "") {
    const v = verifyTrial(resolve(trial))
    if (v.fails !== undefined) throw named("STDO_CONTEXT_TRIAL", v.fails, howTrial)
  }
  // Every input named holds. A ZIP named is kept in the cache, and is the provider's where none is named.
  if (zipNamed !== undefined) keep(zipNamed.zip)
  let provider = given
  if (provider === undefined) {
    const { zip, provided } = zipNamed ?? (await productsZip())
    mkdirSync(out, { recursive: true })
    const at = unpack(zip, out)
    const v = verifyProvider(at)
    if (v.pin === undefined) throw new Stop(1, `the provider the Purpose Context archive holds is ${v.fails}`)
    provider = { provider: at, pin: v.pin, native: v.native, zip, provided: `${PINS[v.pin]}, from ${provided}` }
  }
  // The tests' own trial, where none is named; while the cases are not run, without its assessment (D289). A trial named is
  // verified above, whole: while no assessment is accepted, none it holds is one the check accepts.
  const t = trial !== undefined && trial !== "" ? resolve(trial) : join(tenant, "tests", "fixtures", "context")
  const fixture = verifyTrial(t, NOT_RUN !== undefined)
  if (fixture.fails !== undefined) throw new Stop(1, `the trial of the tests is ${fixture.fails}`)
  const { native, ...chosen } = provider
  return { ...chosen, trial: t, trialProvided: trial !== undefined && trial !== "" ? `named by STDO_CONTEXT_TRIAL, ${t}` : `the tests' own, ${t}`, method: method(native), ...(NOT_RUN === undefined ? {} : { notRun: NOT_RUN }) }
}

/**
 * The counts of the real-provider cases in vitest's JSON report, by group; and what fails. While the cases are not run
 * (D289), each case is named as not run, and the count fails where the file or a group is not found, a case ran, or the
 * file did not pass; else it holds, and the check rests on the others.
 */
function count(report) {
  let data
  try {
    data = JSON.parse(readFileSync(report, "utf8"))
  } catch {
    return { line: `the real-provider cases: vitest wrote no report that reads, at ${report}`, fails: true }
  }
  const file = (data.testResults ?? []).find((r) => typeof r.name === "string" && r.name.endsWith(FILE))
  if (file === undefined) return { line: `the real-provider cases: ${FILE} is not in the report`, fails: true }
  const cases = file.assertionResults ?? []
  const by = (status) => cases.filter((c) => c.status === status).length
  const passed = by("passed")
  const failed = by("failed")
  const skipped = cases.length - passed - failed
  const groups = GROUPS.map((g) => {
    const of = cases.filter((c) => (c.ancestorTitles ?? []).some((t) => t.startsWith(g)))
    return { g, n: of.length, passed: of.filter((c) => c.status === "passed").length }
  })
  const missing = groups.filter((x) => x.n === 0 || x.passed !== x.n)
  const line = `the real-provider cases of ${FILE}: ${passed} passed, ${skipped} skipped or not run, ${failed} failed; by group: ${groups.map((x) => `"${x.g}" ${x.passed} of ${x.n}`).join(", ")}`
  if (NOT_RUN === undefined) return { line, fails: cases.length === 0 || passed !== cases.length || missing.length > 0 || file.status !== "passed" }
  const notRun = cases.map((c) => `not run: ${NOT_RUN}: ${[...(c.ancestorTitles ?? []).slice(1), c.title].join(" > ")}`)
  return { line, notRun, fails: cases.length === 0 || passed + failed > 0 || groups.some((x) => x.n === 0) || file.status !== "passed" }
}

const args = process.argv.slice(2)
if (args[0] === "--count" && args[1] !== undefined) {
  const c = count(args[1])
  console.log(`run.sh: ${c.line}`)
  for (const l of c.notRun ?? []) console.log(`run.sh: ${l}`)
  if (c.fails && c.notRun !== undefined) {
    console.error(`run.sh: the real-provider cases are not run, ${NOT_RUN}, and a group of them is missing, or a case of them ran or the file did not pass, so the full check fails`)
    process.exit(1)
  }
  if (c.fails) {
    console.error("run.sh: a group of the real-provider cases is missing, skipped or not passed, so the full check fails")
    process.exit(1)
  }
  if (c.notRun !== undefined) console.log(`run.sh: the real-provider cases are not run, ${NOT_RUN}, while the product is bound to a pre-release of the method; the check rests on the others`)
} else if (args.length === 1 && !args[0].startsWith("--")) {
  try {
    console.log(JSON.stringify(await provide(resolve(args[0]))))
  } catch (e) {
    if (!(e instanceof Stop)) throw e
    console.error(`context inputs: ${e.message}`)
    process.exit(e.code)
  }
} else {
  console.error("usage: node scripts/context_inputs.mjs <folder> | --count <report>")
  process.exit(2)
}
