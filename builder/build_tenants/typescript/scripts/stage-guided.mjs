// One set of governance and reader files for the development CLI and beta kit.
import { lstatSync, readFileSync, writeFileSync, renameSync, mkdirSync } from "node:fs"
import { resolve, join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { createHash } from "node:crypto"

const home = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const method = resolve(home, "../../../specification_methodology/v3")
const source = join(method, "development/guided")
const beta = process.argv[2] === "--beta"
const input = process.argv[beta ? 3 : 2]
if (!input) throw new Error("Supply --beta BETA_SOURCE or the verified private RC.4 release directory")
const basis = resolve(input)
const stage = beta && process.argv[4] ? resolve(process.argv[4]) : join(home, "dist/src/method/standards")
const guide = join(stage, "candidate/development/guided")
const sha = data => createHash("sha256").update(data).digest("hex")
const manifestPin = "0bfc99792da0266ccdbf7b46562c698aec678b9cfabae6ad011072ead3d4902b"
const page = "candidate/specification/requirements/README.md"
const read = file => {
  if (!lstatSync(file).isFile()) throw new Error("Expected a regular input file " + file)
  return readFileSync(file)
}
const members = read(join(source, "members.json"))
if (sha(members) !== "d17f9ff945451f7cf7132783fd8bf78bcbb7f4e7e66a1be711eaade2eca8e454")
  throw new Error("Expected the pinned RC.4 standards inventory")
const required = { ...JSON.parse(members),
  [page]: "bc0860681ef4c145f9c43133db08102784d408c052bb40c98ff57e5a45706226" }

function governingSource() {
  if (beta) {
    const info = JSON.parse(read(join(basis, "ORIGIN.json")))
    if (info.officialRelease !== false || info.inputs.governanceManifestSha256 !== manifestPin)
      throw new Error("Expected the development beta with RC.4 governance")
    return name => name === page ? join(basis, "governance/receiving.md.in")
      : join(method, "build_tenants/common/standards", name)
  }
  const manifest = read(join(basis, "manifest.json"))
  if (sha(manifest) !== manifestPin) throw new Error("Select the T-053 private RC.4 governance manifest")
  const selected = new Map(JSON.parse(manifest).standards.members.map(m => [m.path, m.sha256]))
  return name => {
    if (selected.get(name) !== required[name]) throw new Error("Unverified governing member " + name)
    return join(basis, "standards", name)
  }
}

// Verify all inputs before writing. Stage the same bytes that were checked.
const locate = governingSource()
const outputs = new Map()
for (const [name, digest] of Object.entries(required)) {
  if (name !== page && !/^[A-Z_]+\.md$/.test(name)) throw new Error("Invalid standards path " + name)
  const data = read(locate(name))
  if (sha(data) !== digest) throw new Error("Changed governing source " + name)
  outputs.set(join(stage, name), data)
}
outputs.set(join(guide, "members.json"), members)
for (const name of ["authority.schema.json", "exchange.schema.json", "rules.json",
                    "builder.py", "maintenance.py", "guide.py"])
  outputs.set(join(guide, name), read(join(source, name)))
for (const [target, data] of outputs) {
  mkdirSync(dirname(target), { recursive: true })
  const staged = target + "." + process.pid + ".tmp"
  writeFileSync(staged, data, { flag: "wx", mode: 0o644 })
  renameSync(staged, target)
}
console.log("Guided development configuration staged for STDO v4.0.0-rc.4")
