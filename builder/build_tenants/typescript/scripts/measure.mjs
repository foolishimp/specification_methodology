// Takes the measurements of REQ-PARAM-002 with the stand-in agent, on
// workspaces and event logs at the sizes of REQ-PARAM-001, and prints them.
//
// Usage: node scripts/measure.mjs [vectors,files,log ...]
//   Each argument is one workspace to measure, for example 200,0,100. With
//   none, the default set below is measured. Every workspace is made in a new
//   temporary folder, which is removed at the end; nothing else is written.
//
// The product measured is the one a user installs: the release is built from
// the source and installed into the temporary folder. Each workspace is set up
// by it, holds a governing graph of
// `vectors` vectors in a chain, each with one check of kind `exists` (so the
// checks take next to no time), `files` more files committed on main, in a
// folder no node names, and an event log padded to `log` entries. One run then
// builds the chain with the stand-in, which writes one file per vector, up to
// a limit of one session fewer than the chain, so that the ticket is still
// active when `show` is asked.
//
// What is printed, per workspace:
//   step         from one session's return to the next session's start:
//                REQ-PARAM-002's count, its checks included. The log stamps a
//                session's start before the trespass snapshot and its return
//                after the other, so it is taken from one start's stamp to the
//                next, less the session's own seconds as its supervisor
//                counted them
//   step whole   the run's whole time over its sessions: taking the ticket up
//                and the stand-in's own time included
//   show         the time to answer `stands` on the active ticket: `stdo-builder
//                show`, from the program's start to its end

import { execFileSync, spawnSync } from "node:child_process"
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { homedir, tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const tenant = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const DEFAULT = ["20,0,100", "20,0,10000", "200,0,100", "20,100000,100000"]
const configs = (process.argv.length > 2 ? process.argv.slice(2) : DEFAULT).map((a) => {
  const [vectors, files, log] = a.split(",").map(Number)
  return { vectors, files, log }
})

const tmp = realpathSync(mkdtempSync(join(tmpdir(), "stdo-builder-measure-")))
const gitConfig = join(tmp, "gitconfig")
writeFileSync(gitConfig, "")
const env = { ...process.env, PATH: `${join(homedir(), ".local", "bin")}:${process.env.PATH ?? ""}`, GIT_CONFIG_GLOBAL: gitConfig, GIT_CONFIG_NOSYSTEM: "1" }
for (const name of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE"]) delete env[name]

// The product as a user installs it: the release built from the source, installed into the temporary folder.
execFileSync(process.execPath, [join(tenant, "scripts", "release.mjs"), join(tmp, "release")], { stdio: "pipe" })
const release = join(tmp, "release", readdirSync(join(tmp, "release")).find((n) => n.startsWith("stdo-builder-")))
execFileSync("sh", [join(release, "install.sh"), join(tmp, "installed")], { stdio: "pipe" })
const cli = join(tmp, "installed", "bin", "stdo-builder")
env.PATH = `${dirname(process.execPath)}:${env.PATH}`

const program = (args) => {
  const began = performance.now()
  const r = spawnSync(cli, args, { env, encoding: "utf8", maxBuffer: 1 << 26 })
  return { code: r.status, out: `${r.stdout}${r.stderr}`, ms: performance.now() - began }
}
const git = (ws, args) => execFileSync("git", ["-C", ws, ...args], { env, stdio: "pipe", maxBuffer: 1 << 26 })
const pad = (n) => String(n).padStart(3, "0")
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length === 0 ? NaN : s.length % 2 === 1 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

function measure({ vectors, files, log }, index) {
  const ws = join(tmp, `ws-${index}`)
  mkdirSync(ws)
  const set = program(["setup", ws, "--name", "Measure"])
  if (set.code !== 0) throw new Error(set.out)
  const nodes = Array.from({ length: vectors }, (_, i) => ({ name: `n${pad(i + 1)}`, place: `out/n${pad(i + 1)}.md`, state: "there" }))
  const chain = nodes.map((n, i) => ({
    name: `v${pad(i + 1)}`,
    produces: n.name,
    needs: i === 0 ? [] : [nodes[i - 1].name],
    result: [`${n.place} is there.`],
    checks: [{ name: "it is there", run: { kind: "exists" } }],
    function: { term: "session" }
  }))
  writeFileSync(join(ws, ".stdo-builder", "graph.json"), `${JSON.stringify({ term: "workflow", nodes, vectors: chain }, null, 2)}\n`)
  writeFileSync(join(ws, ".stdo-builder", "registry.json"), `${JSON.stringify({ entries: [] }, null, 2)}\n`)
  for (let i = 0; i < files; i++) {
    const folder = join(ws, "data", `d${String(Math.floor(i / 1000)).padStart(3, "0")}`)
    if (i % 1000 === 0) mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, `f${i}.txt`), `file ${i}\n`)
  }
  // The user commits what they put there, so the run starts from a clean main.
  git(ws, ["add", "-A"])
  git(ws, ["-c", "user.name=User", "-c", "user.email=user@example.com", "commit", "-q", "-m", "the graph and the files"])
  const logPath = join(ws, ".stdo-builder", "local", "events.log")
  const had = readFileSync(logPath, "utf8").split("\n").filter((l) => l !== "").length
  const line = `{"at":"2026-01-01T00:00:00.000Z","event":"commit made","why":"an entry of an earlier run, for the measurement"}\n`
  appendFileSync(logPath, line.repeat(Math.max(0, log - had)))
  const fixtures = join(tmp, `fx-${index}`)
  for (const n of nodes) {
    const to = join(fixtures, `v${n.name.slice(1)}`, "work", "files", n.place)
    mkdirSync(dirname(to), { recursive: true })
    writeFileSync(to, `${n.name}\n`)
  }

  // The run is limited to one session fewer than the chain, so that it stops with its ticket active, and `show` then
  // works out where an active ticket stands, its checkout's snapshot included.
  const settingsPath = join(ws, ".stdo-builder", "settings.json")
  writeFileSync(settingsPath, `${JSON.stringify({ ...JSON.parse(readFileSync(settingsPath, "utf8")), limits: { sessions: vectors - 1 } }, null, 2)}\n`)
  git(ws, ["-c", "user.name=User", "-c", "user.email=user@example.com", "commit", "-q", "-am", "a limit for the measurement"])

  const from = readFileSync(logPath, "utf8").split("\n").filter((l) => l !== "").length
  const ran = program(["run", ws, "--stand-in", fixtures])
  if (ran.code !== 1 || !ran.out.includes("the run reached the limit")) throw new Error(ran.out)
  const entries = readFileSync(logPath, "utf8").split("\n").filter((l) => l !== "").slice(from).map((l) => JSON.parse(l))
  const steps = []
  let started
  let own
  for (const e of entries) {
    const t = Date.parse(e.at)
    if (e.event === "session started") {
      if (started !== undefined && own !== undefined) steps.push(t - started - own)
      started = t
      own = undefined
    } else if (e.event === "session returned") own = e.seconds * 1000
  }
  const shown = program(["show", ws])
  if (shown.code !== 0) throw new Error(shown.out)
  const tracked = git(ws, ["ls-files"]).toString().split("\n").filter((l) => l !== "").length
  const logged = readFileSync(logPath, "utf8").split("\n").filter((l) => l !== "").length
  return {
    vectors,
    files: tracked,
    log: from,
    logAfter: logged,
    steps: steps.length,
    stepMedian: median(steps),
    stepMax: Math.max(...steps),
    wholePerStep: ran.ms / (steps.length + 1),
    runSeconds: ran.ms / 1000,
    showSeconds: shown.ms / 1000
  }
}

const rows = []
try {
  configs.forEach((c, i) => {
    const r = measure(c, i)
    rows.push(r)
    console.log(JSON.stringify(r))
  })
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
const s = (ms) => `${(ms / 1000).toFixed(2)} s`
console.log("\n| vectors | files on main | log entries at the start | steps | step, median | step, most | step whole, mean | run | show |")
console.log("|---|---|---|---|---|---|---|---|---|")
for (const r of rows) console.log(`| ${r.vectors} | ${r.files} | ${r.log} | ${r.steps} | ${s(r.stepMedian)} | ${s(r.stepMax)} | ${s(r.wholePerStep)} | ${r.runSeconds.toFixed(1)} s | ${r.showSeconds.toFixed(2)} s |`)
