// Builds the release of STDO Builder from this tenant's source (REQ-INTERFACE-003):
// one folder, named by the version and the source's commit, that holds the
// built library and command-line program, the parts of its two dependencies
// it runs on, the one-command install and the instructions for users.
//
// Usage: node scripts/release.mjs [folder]     (default: this tenant's release/)
//
// The release is a local artefact. It is not published anywhere: this script
// sends nothing over the network and writes nothing outside the folder named.
//
// What the folder holds:
//   install.sh         the one command: sh install.sh <folder>
//   INSTRUCTIONS.md    how to install, set up, write a ticket, run, answer, show
//   RELEASE.json       the release's name, version and the commit it was built from
//   lib/               the library and the program: src/ (built), package.json, node_modules/ (runtime only);
//                      package.json names the library as its entry and the program as its bin

import { execFileSync } from "node:child_process"
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { dirname, isAbsolute, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const tenant = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const out = resolve(process.argv[2] ?? join(tenant, "release"))
const pkg = JSON.parse(readFileSync(join(tenant, "package.json"), "utf8"))

const git = (args) => execFileSync("git", ["-C", tenant, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim()
const commit = git(["rev-parse", "--short=10", "HEAD"])
// The release is built from the files as they are; where the tenant's own files differ from the commit, its name says so.
const modified = git(["status", "--porcelain", "--", "src", "packaging", "package.json", "pnpm-lock.yaml", "tsconfig.json", "tsconfig.build.json"]) !== ""
const name = `stdo-builder-${pkg.version}-${commit}${modified ? "-modified" : ""}`

mkdirSync(out, { recursive: true })
const stage = join(out, `${name}.partial`)
rmSync(stage, { recursive: true, force: true })
const lib = join(stage, "lib")
mkdirSync(lib, { recursive: true })

// The library and the program, built from src/ alone, with the method's graph and registry beside them.
execFileSync(join(tenant, "node_modules", ".bin", "tsc"), ["-p", "tsconfig.build.json", "--outDir", lib], { cwd: tenant, stdio: "inherit" })
for (const f of ["graph.json", "registry.json"]) cpSync(join(tenant, "src", "method", f), join(lib, "src", "method", f))
writeFileSync(join(lib, "package.json"), `${JSON.stringify({
  name: pkg.name,
  version: pkg.version,
  private: true,
  type: "module",
  engines: pkg.engines,
  // The library is the release's entry, so an application imports it by the product's name (REQ-INTERFACE-001, D190).
  exports: { ".": "./src/library/library.js" },
  bin: { "stdo-builder": "src/programs/cli.js" },
  dependencies: pkg.dependencies
}, null, 2)}\n`)

// The runtime closure of the dependencies, each package copied whole from where this tenant's install keeps it, with
// no link followed out of the release. Peer dependencies are the user's to supply and declarations of types run
// nothing, so neither is copied.
const folderOf = (from, dep) => {
  for (let dir = from; ; dir = dirname(dir)) {
    const at = join(dir, "node_modules", dep)
    if (existsSync(join(at, "package.json"))) return realpathSync(at)
    if (dirname(dir) === dir) throw new Error(`the package ${dep}, which ${from} needs, is not installed: run pnpm install`)
  }
}
const copied = new Map()
const queue = Object.keys(pkg.dependencies).map((dep) => [tenant, dep])
while (queue.length > 0) {
  const [from, dep] = queue.shift()
  if (dep.startsWith("@types/")) continue
  const folder = folderOf(from, dep)
  const meta = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"))
  const had = copied.get(dep)
  if (had !== undefined) {
    if (had !== meta.version) throw new Error(`two versions of ${dep} are needed, ${had} and ${meta.version}; the release holds one of each`)
    continue
  }
  copied.set(dep, meta.version)
  cpSync(folder, join(lib, "node_modules", dep), { recursive: true, dereference: true, filter: (src) => !relative(folder, src).split(/[\\/]/).includes("node_modules") })
  for (const next of Object.keys(meta.dependencies ?? {})) queue.push([folder, next])
}

cpSync(join(tenant, "packaging", "install.sh"), join(stage, "install.sh"))
chmodSync(join(stage, "install.sh"), 0o755)
cpSync(join(tenant, "packaging", "INSTRUCTIONS.md"), join(stage, "INSTRUCTIONS.md"))
writeFileSync(join(stage, "RELEASE.json"), `${JSON.stringify({
  name,
  version: pkg.version,
  commit,
  modified,
  node: pkg.engines.node,
  packages: Object.fromEntries([...copied].sort(([a], [b]) => (a < b ? -1 : 1)))
}, null, 2)}\n`)

// No link in the release names anything outside it, so the installed program runs on nothing of this tenant's.
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    const stat = lstatSync(path)
    if (stat.isSymbolicLink()) {
      const target = readlinkSync(path)
      const to = resolve(dirname(path), target)
      if (isAbsolute(target) || relative(stage, to).startsWith("..")) throw new Error(`${relative(stage, path)} links to ${target}, outside the release`)
    } else if (stat.isDirectory()) walk(path)
  }
}
walk(stage)

const final = join(out, name)
rmSync(final, { recursive: true, force: true })
renameSync(stage, final)
console.log(`The release ${name} is built at ${final}.`)
console.log(`Install it: sh ${join(final, "install.sh")} <folder>`)
