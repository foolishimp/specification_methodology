// Explicit development composition. Run after build with the verified Method directory.
import { readFileSync, writeFileSync, renameSync, mkdirSync } from "node:fs"
import { resolve, join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { createHash } from "node:crypto"

const home = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const source = resolve(home, "../../../specification_methodology/v3/development/guided")
const stage = join(home, "dist/src/method/standards")
const guide = join(stage, "candidate/development/guided")
if (!process.argv[2]) throw new Error("Supply the verified private RC.4 release directory")
const basis = resolve(process.argv[2])
const members = JSON.parse(readFileSync(join(source, "members.json")))
const required = { ...members,
  "candidate/specification/requirements/README.md": "bc0860681ef4c145f9c43133db08102784d408c052bb40c98ff57e5a45706226" }
const manifest = readFileSync(join(basis, "manifest.json"))
const sha = data => createHash("sha256").update(data).digest("hex")
if (sha(manifest) !== "0bfc99792da0266ccdbf7b46562c698aec678b9cfabae6ad011072ead3d4902b")
  throw new Error("Select the T-053 private RC.4 governance manifest")
const selected = new Map(JSON.parse(manifest).standards.members.map(m => [m.path, m.sha256]))
for (const [name, digest] of Object.entries(required)) {
  const input = join(basis, "standards", name)
  if (selected.get(name) !== digest || sha(readFileSync(input)) !== digest)
    throw new Error("Changed governing source " + name)
}
function copyFileSync(from, to) {
  const staged = to + "." + process.pid + ".tmp"
  writeFileSync(staged, readFileSync(from), {flag:"wx"})
  renameSync(staged, to)
}
for (const name of Object.keys(required)) {
  mkdirSync(dirname(join(stage,name)), { recursive: true })
  copyFileSync(join(basis,"standards",name),join(stage,name))
}
mkdirSync(guide,{ recursive:true })
for (const name of ["authority.schema.json","exchange.schema.json","rules.json","members.json",
                    "builder.py","maintenance.py","guide.py"])
  copyFileSync(join(source,name),join(guide,name))
console.log("Guided development configuration staged for STDO v4.0.0-rc.4")
