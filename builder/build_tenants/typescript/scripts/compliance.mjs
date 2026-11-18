// The mechanical checks of section 6 of the design (COMPUTATIONAL_ALGORITHMS.md)
// that apply to the code as it now stands. No language model; the same files
// give the same result. Prints one line "file:line, rule" for each break and
// exits non-zero when there is one.
//
// Usage: node scripts/compliance.mjs [root]
// `root` holds the `src/` and `tests/` to check (default: this tenant). The set
// of computational algorithms and the requirements are read from this tenant's
// design page and the product's requirements.
//
// Header of every module, a block comment at its top:
//   kit:        @carries C<n>               (exactly one entry of the set)
//   elsewhere:  @uses C<n> C<m> ...         (the entries it uses)
//               @is REQ-<FAMILY>-<NNN> ...  (the requirements it is)

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const tenant = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const root = resolve(process.argv[2] ?? tenant)

// Entries of the set not yet built. Each is removed from this list when its kit module is written.
const NOT_YET_BUILT = new Set([])

// Layers of section 3, top down. A module imports only from its own layer or one above it.
// The graph language, the services and the library are layers this build adds (DECISIONS.md).
const LAYERS = ["kit", "graph", "algorithms", "services", "flows", "library", "programs"]

// The parts of Effect of section 4, by import path. Each path was checked against
// the exports of the pinned release (effect and @effect/platform-node 4.1.4).
// The bare paths "effect" and "@effect/platform-node" re-export every part, so
// they are refused. A part is added here only after it is added to section 4.
const SCHEMA = ["effect/Schema", "effect/SchemaIssue"]
const EFFECT_PARTS = [
  ...SCHEMA, // the schema module
  "effect/Effect", // the effect type, with typed failures
  "effect/Context", // services
  "effect/Layer", // layers
  "effect/FileSystem", // platform: files
  "effect/Path",
  "effect/process", // platform: processes
  "effect/cli", // the command-line module
  "@effect/platform-node/NodeFileSystem",
  "@effect/platform-node/NodePath",
  "@effect/platform-node/NodeChildProcessSpawner",
  "@effect/platform-node/NodeServices",
  "@effect/platform-node/NodeRuntime" // the Node runtime
]
// Parts of Effect a module needs that section 4 does not list, each recorded in
// DECISIONS.md under "Needed, not in section 4", with the one entry of the kit
// that may use it.
const NEEDED_NOT_IN_SECTION_4 = new Map([["effect/Stream", "C12"]])
const partOfEffect = (spec) => EFFECT_PARTS.some((p) => spec === p || spec.startsWith(`${p}/`))

// The parts of Effect each entry of the kit may use: the platform module whose one
// wrapping it is, and the effect type. Every other entry uses nothing of Effect.
const KIT_EFFECT = {
  C14: SCHEMA,
  C12: ["effect/Effect", "effect/process/ChildProcess", "effect/process/ChildProcessSpawner", "effect/Stream"],
  C1: ["effect/Effect", "effect/process/ChildProcessSpawner"],
  C13: ["effect/Effect", "effect/process/ChildProcessSpawner"],
  C10: ["effect/Effect", "effect/FileSystem"],
  C11: ["effect/Effect", "effect/FileSystem"],
  C15: ["effect/Effect", "effect/FileSystem"]
}
const kitUsers = Object.keys(KIT_EFFECT).join(", ")

// The parts of Effect each layer above the kit may use.
const LAYER_EFFECT = {
  services: ["effect/Effect", "effect/Context", "effect/Layer", "effect/FileSystem", "effect/process/ChildProcessSpawner"],
  flows: ["effect/Effect"],
  library: ["effect/Effect", "effect/Layer", "effect/Path", "@effect/platform-node/NodeServices"],
  programs: ["effect/Effect", "effect/cli", "@effect/platform-node/NodeServices", "@effect/platform-node/NodeRuntime"]
}

// The services of section 4, one for each kind of effect of REQ-FLOW-001.
const SERVICES = ["Sessions", "Checks", "Files", "Git", "EventLog", "Hold", "Questions"]
const isEffect = (spec) => spec === "effect" || spec.startsWith("effect/") || spec.startsWith("@effect/")

// Calls that belong to the lossless encoding (C14) and nowhere else in src.
const ENCODING_CALL = /\bJSON\.(parse|stringify)\b|\bSchema\.(decode|encode)\w*/

const breaks = []
const fail = (file, line, rule) => breaks.push(`${relative(root, file)}:${line}, ${rule}`)

// The set: the rows of the table in section 1.
const designPage = readFileSync(join(tenant, "design", "COMPUTATIONAL_ALGORITHMS.md"), "utf8")
const SET = new Set([...designPage.matchAll(/^\| (C\d+) \|/gm)].map((m) => m[1]))

// The requirements: every heading "### REQ-...". The algorithms: name and status.
const reqDir = join(tenant, "..", "..", "specification", "requirements")
const REQUIREMENTS = new Set()
const ALGORITHMS = []
for (const f of readdirSync(reqDir).filter((f) => f.endsWith(".md"))) {
  const page = readFileSync(join(reqDir, f), "utf8")
  const sections = page.split(/^(?=### )/m)
  for (const s of sections) {
    const m = /^### (REQ-[A-Z]+-\d+)(?: `([a-z_]+)\b)?/.exec(s)
    if (m === null) continue
    REQUIREMENTS.add(m[1])
    if (m[1].startsWith("REQ-ALG-") && m[2] !== undefined) {
      ALGORITHMS.push({ id: m[1], name: m[2], deferred: /\*\*Status\*\*: Deferred/.test(s) })
    }
  }
}

function filesUnder(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return filesUnder(path)
    return name.endsWith(".ts") ? [path] : []
  })
}

const lineOf = (text, index) => text.slice(0, index).split("\n").length

function headerOf(text) {
  // A program may start with the line that names its interpreter.
  const m = /^(?:#![^\n]*\n)?\s*\/\*\*([\s\S]*?)\*\//.exec(text)
  if (m === null) return undefined
  const tag = (name) => {
    const t = new RegExp(`@${name}\\b([^\\n]*)`).exec(m[1])
    return t === null ? undefined : t[1].trim().split(/\s+/).filter((w) => w !== "")
  }
  return { carries: tag("carries"), uses: tag("uses"), is: tag("is") }
}

function importsOf(text) {
  const found = []
  for (const re of [/\bfrom\s+["']([^"']+)["']/g, /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g, /^\s*import\s+["']([^"']+)["']/gm]) {
    for (const m of text.matchAll(re)) found.push({ spec: m[1], line: lineOf(text, m.index) })
  }
  return found
}

const srcDir = join(root, "src")
const layerOf = (file) => {
  const rel = relative(srcDir, file)
  return rel.startsWith("..") ? undefined : rel.split(/[\\/]/)[0]
}

const modules = new Map()
for (const file of [...filesUnder(srcDir), ...filesUnder(join(root, "tests"))]) {
  const text = readFileSync(file, "utf8")
  modules.set(file, { text, header: headerOf(text), imports: importsOf(text), layer: layerOf(file) })
}

const resolveImport = (file, spec) => {
  if (!spec.startsWith(".")) return undefined
  return resolve(dirname(file), spec.replace(/\.js$/, ".ts"))
}

// The entry each kit module carries.
const carriedBy = new Map()
for (const [file, m] of modules) {
  if (m.layer !== "kit") continue
  const carries = m.header?.carries ?? []
  if (carries.length !== 1) {
    fail(file, 1, "a kit module carries exactly one entry of the set (@carries)")
    continue
  }
  const entry = carries[0]
  if (!SET.has(entry)) fail(file, 1, `${entry} is not an entry of the set`)
  if (carriedBy.has(entry)) fail(file, 1, `${entry} is carried out by a second module (also ${relative(root, carriedBy.get(entry))})`)
  else carriedBy.set(entry, file)
}
for (const entry of SET) {
  if (!NOT_YET_BUILT.has(entry) && !carriedBy.has(entry)) fail(join(srcDir, "kit"), 0, `${entry} is carried out by no module in the kit`)
}
const entryOf = (file) => [...carriedBy].find(([, f]) => f === file)?.[0]

// Entries a module reaches through its imports.
const reach = new Map()
function reached(file, seen = new Set()) {
  if (reach.has(file)) return reach.get(file)
  if (seen.has(file)) return new Set()
  seen.add(file)
  const out = new Set()
  const m = modules.get(file)
  for (const { spec } of m?.imports ?? []) {
    const target = resolveImport(file, spec)
    if (target === undefined || !modules.has(target)) continue
    const entry = entryOf(target)
    if (entry !== undefined) out.add(entry)
    for (const e of reached(target, seen)) out.add(e)
  }
  reach.set(file, out)
  return out
}

for (const [file, m] of modules) {
  const inTests = m.layer === undefined
  const h = m.header

  // Every other module names the entries it uses and the requirement it is.
  if (m.layer !== "kit") {
    if (h === undefined) fail(file, 1, "has no header naming the entries it uses and the requirement it is")
    else {
      if (h.carries !== undefined) fail(file, 1, "only a kit module carries an entry of the set")
      if (h.uses === undefined || h.uses.length === 0) fail(file, 1, "names no entry of the set it uses (@uses)")
      for (const e of h.uses ?? []) if (!SET.has(e)) fail(file, 1, `uses ${e}, which is not an entry of the set`)
      if (h.is === undefined || h.is.length === 0) fail(file, 1, "names no requirement it is (@is)")
      for (const r of h.is ?? []) if (!REQUIREMENTS.has(r)) fail(file, 1, `is ${r}, which no requirement names`)
      const family = { graph: "REQ-GRAPH-", algorithms: "REQ-ALG-", services: "REQ-FLOW-", flows: "REQ-FLOW-", library: "REQ-INTERFACE-", programs: "REQ-INTERFACE-" }[m.layer]
      if (family !== undefined && !(h.is ?? []).some((r) => r.startsWith(family))) {
        fail(file, 1, `a module in ${m.layer} is one of the ${family}* requirements`)
      }
      const uses = new Set(h.uses ?? [])
      const through = reached(file)
      for (const { spec, line } of m.imports) {
        const target = resolveImport(file, spec)
        const entry = target === undefined ? undefined : entryOf(target)
        if (entry !== undefined && !uses.has(entry)) fail(file, line, `imports the module of ${entry} but does not name it in @uses`)
      }
      for (const e of uses) {
        if (SET.has(e) && !NOT_YET_BUILT.has(e) && !through.has(e)) fail(file, 1, `names ${e} in @uses but reaches no module of it`)
      }
    }
  }

  for (const { spec, line } of m.imports) {
    if (inTests) {
      const allowed = spec.startsWith(".") || spec === "vitest" || spec === "@effect/vitest" || spec.startsWith("node:") || partOfEffect(spec)
      if (!allowed) fail(file, line, `a test imports "${spec}", which is neither the product's own nor its test runner`)
      continue
    }
    if (spec.startsWith(".")) {
      const target = resolveImport(file, spec)
      const to = target === undefined ? undefined : layerOf(target)
      if (to === undefined || !LAYERS.includes(to)) {
        fail(file, line, `imports "${spec}", outside the layers of the product`)
      } else if (LAYERS.indexOf(to) > LAYERS.indexOf(m.layer)) {
        fail(file, line, `${m.layer} imports from ${to}, a layer below it`)
      } else if (m.layer === "programs" && to !== "library") {
        fail(file, line, `a program imports from ${to}: a program passes commands to the library and holds nothing else of the product`)
      }
      continue
    }
    if (!isEffect(spec)) {
      fail(file, line, `imports "${spec}": only the product's own modules and the parts of Effect in section 4 are allowed`)
      continue
    }
    const needed = NEEDED_NOT_IN_SECTION_4.get(spec)
    if (needed !== undefined) {
      if (h?.carries?.[0] !== needed) fail(file, line, `imports "${spec}", which is not a part of Effect in section 4; it is needed by ${needed} alone`)
      continue
    }
    if (!partOfEffect(spec)) {
      fail(file, line, `imports "${spec}", which is not a part of Effect in section 4`)
      continue
    }
    if (m.layer === "algorithms") fail(file, line, `an algorithm imports "${spec}": the algorithms import nothing of Effect`)
    else if (m.layer === "graph") fail(file, line, `the graph language imports "${spec}": it reads and writes through C14`)
    else if (m.layer === "kit") {
      const entry = h?.carries?.[0]
      const may = KIT_EFFECT[entry]
      if (may === undefined) {
        fail(file, line, `the module of ${entry} imports "${spec}"; of the kit only ${kitUsers} use Effect, each the part that it wraps`)
      } else if (!may.includes(spec)) {
        fail(file, line, `the module of ${entry} imports "${spec}", which is not the part of Effect it wraps`)
      }
    } else if (LAYER_EFFECT[m.layer] !== undefined && !LAYER_EFFECT[m.layer].includes(spec)) {
      fail(file, line, m.layer === "flows"
        ? `a flow imports "${spec}": a flow is composed from the services and uses no platform module`
        : `${m.layer} imports "${spec}", which is not a part of Effect that layer uses`)
    }
  }

  // Only C12 starts a process, and only C1 and C13 start git.
  if (!inTests) {
    const entry = h?.carries?.[0]
    m.text.split("\n").forEach((text, i) => {
      if (/^\s*(\*|\/\/)/.test(text)) return
      if (/["']git["']/.test(text) && entry !== "C1" && entry !== "C13") fail(file, i + 1, "names the program git; only C1 and C13 start git")
      if (/\bChildProcess\.make\b|\.spawn\(/.test(text) && entry !== "C12") fail(file, i + 1, "starts a process; only C12 starts one")
    })
  }

  // A flow's type names only the services of section 4: every flow is typed as a Flow.
  if (m.layer === "flows") {
    const parts = m.text.split(/^(?=export )/m)
    let at = 0
    for (const part of parts) {
      const head = /^export const (\w+)\b([\s\S]*?)=>\s*(\S+)/.exec(part)
      if (head !== null && head[3].startsWith("Effect.") && !/:\s*Flow</.test(head[2])) {
        fail(file, lineOf(m.text, at), `the flow ${head[1]} is not typed as a Flow, whose type names only the services of section 4`)
      }
      at += part.length
    }
  }

  // The library's public surface holds nothing of Effect in its types.
  if (m.layer === "library") {
    m.text.split("\n").forEach((text, i) => {
      if (/^export /.test(text) && /\b(Effect|Layer|Context)\b/.test(text.split("=>")[0] ?? "")) {
        fail(file, i + 1, "an export of the library names Effect in its type; the public surface is plain functions that return promises")
      }
    })
  }

  // The encoding's calls are made by the module of C14 alone.
  if (!inTests && h?.carries?.[0] !== "C14") {
    m.text.split("\n").forEach((text, i) => {
      if (!/^\s*(\*|\/\/)/.test(text) && ENCODING_CALL.test(text)) fail(file, i + 1, "reads or writes data outside the module of C14")
    })
  }
}

// One module for each algorithm of the requirements, by its name.
for (const a of ALGORITHMS) {
  if (a.deferred) continue
  const file = join(srcDir, "algorithms", `${a.name}.ts`)
  const m = modules.get(file)
  if (m === undefined) fail(join(srcDir, "algorithms"), 0, `${a.id} ${a.name} has no module`)
  else if (!(m.header?.is ?? []).includes(a.id)) fail(file, 1, `the module of ${a.name} does not name ${a.id} in @is`)
}

// The services a flow may use are the services of section 4, and no other.
const servicesFile = join(srcDir, "services", "services.ts")
if (modules.has(servicesFile)) {
  const text = modules.get(servicesFile).text
  const union = /^export type Services =([^\n]*)$/m.exec(text)
  const named = union === null ? [] : union[1].split("|").map((w) => w.trim()).filter((w) => w !== "")
  if (named.slice().sort().join(" ") !== SERVICES.slice().sort().join(" ")) {
    fail(servicesFile, 1, `the services a flow may use are ${named.join(", ") || "not named"}, not those of section 4: ${SERVICES.join(", ")}`)
  }
  if (!/^export type Flow<A, E = never> = Effect\.Effect<A, E, Services>$/m.test(text)) fail(servicesFile, 1, "the type of a flow does not name the services and nothing else")
}

// One implementation of each entry: every function the kit exports is called by
// a module of the product outside its own. One that no module calls means a
// second implementation does its work, or that it is not needed. A function
// that states a law of its entry and is shown only by the kit's tests is listed
// here, with its reason.
const KIT_LAW_ONLY = {
  isEmpty: "C2's law that two equal maps differ in nothing, shown by tests/kit.test.ts"
}
const productText = new Map([...modules].filter(([, m]) => m.layer !== undefined).map(([f, m]) => [f, m.text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")]))
for (const [file, m] of modules) {
  if (m.layer !== "kit") continue
  for (const d of m.text.matchAll(/^export (?:function (\w+)|const (\w+)\s*=\s*(?:<[^=]*>\s*)?\()/gm)) {
    const name = d[1] ?? d[2]
    if (KIT_LAW_ONLY[name] !== undefined) continue
    const called = [...productText].some(([other, text]) => other !== file && new RegExp(`\\b${name}\\b`).test(text))
    if (!called) fail(file, lineOf(m.text, d.index), `${name} of ${m.header?.carries?.[0] ?? "the kit"} is called by no module of the product: a second implementation does its work, or it is not needed`)
  }
}

for (const b of breaks) console.log(b)
if (breaks.length > 0) {
  console.log(`${breaks.length} break${breaks.length === 1 ? "" : "s"} of the design's checks`)
  process.exit(1)
}
console.log(`compliance: ${modules.size} modules checked against ${SET.size} entries and ${REQUIREMENTS.size} requirements; no break`)
