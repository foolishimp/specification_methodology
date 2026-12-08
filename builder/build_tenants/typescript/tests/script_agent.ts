/**
 * The stand-in of scenario S14 (REQ-VERIFY-002): an agent the settings name,
 * a script started as a process of its own, that starts a further process in
 * a session of processes of its own, which keeps the session's output open
 * and writes into the workspace's folder again and again until it is ended.
 * What the script then does is read, at each start, from `<state>/case`:
 * `over` (it waits until it is ended, on its first start), `return`, `fail`
 * (it exits with 1), `wait` (it waits until it is ended), `trespass` (it changes the settings file and the governing graph and writes a file, in the workspace's folder, and waits until it is ended, S14-C11), `inside` (it gives
 * the product's commands on the workspace, on the product set up at `inner`
 * inside it and on a folder inside that, then on a workspace of its own, and
 * returns), `survive` (it returns, and its
 * further process, at each terminate signal, starts one more in its place and
 * ends, so it outlives every round of ending it), `ignore` (it returns, and
 * its further process takes no notice of the terminate signal), `reexec` (it
 * returns, and its further process starts a new program in its place, itself
 * with a new argument, again and again, so its command changes between any
 * two lines the framework reads of it), `unread` (it makes the process
 * table unreadable to the framework, through the `ps` the driver puts first
 * on its path, and returns), `retitle` (it returns, and its further process
 * is perl, which rewrites its own title, with an environment of the
 * synthetic marker `<state>/marker` holds and a `PATH`, nothing of the
 * test's own) or `ordinary` (as `retitle`, with perl's ordinary command line,
 * `/usr/bin/perl -e sleep 300 CC=cc two`). With `shell-` before `over`, `wait`, `group` or
 * `place`, its further process is a shell, one of the system's own programs,
 * whose environment the system does not show, that takes no notice of the
 * terminate signal (S14-C8, S14-C9 and S14-C10): for `over` and `wait`, in a session of
 * processes of its own, and the script does as for `over` and `wait`; for
 * `group`, in the script's own process group, and the script returns; for
 * `place`, in a session of processes of its own, working in the
 * workspace's folder, and the script returns. The script and its
 * further processes write their numbers to the state folder, outside the
 * workspace, so the driver ends nothing by a pattern and judges by those
 * numbers alone. Before each number is written, the process that holds it,
 * itself or its parent before it is reaped, notes in the state folder's
 * ledger when the process of that number started; the driver kills a process
 * of the script's only where the live process of its number started then
 * (D292).
 *
 * @uses C14
 * @is REQ-VERIFY-002 REQ-FLOW-001 REQ-FLOW-005
 */
import { execFileSync, spawnSync } from "node:child_process"
import { chmodSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { temporary, Workspace, write } from "./scenario_driver.js"

/** One process a test started: its number, and when it started, as `/bin/ps -o lstart=` gives it in the C locale, its spaces made single (D292). */
export interface Owned {
  readonly pid: number
  readonly start: string
}

/** The ledger's file in a stand-in's state folder: a line for each process, as `/bin/ps -o pid=,lstart=` gives it in the C locale (D292). */
export const LEDGER = "owned"

/**
 * JavaScript for a stand-in, of any module kind: `note(ledger, pids)` adds to
 * the ledger when each process of these numbers started. It is called by the
 * process that holds each number, its own or that of a child it has not
 * reaped, before the number is written anywhere, so a number in the ledger
 * names the process it was noted for (D292). `ps` writes into the ledger
 * itself, so a line is not lost with the caller.
 */
export const NOTE_JS = `const note = (ledger, pids) => {
  const own = pids.filter((p) => Number.isInteger(p) && p > 1)
  if (own.length === 0) return
  const fs = process.getBuiltinModule("node:fs")
  const fd = fs.openSync(ledger, "a")
  try { process.getBuiltinModule("node:child_process").spawnSync("/bin/ps", ["-o", "pid=,lstart=", "-p", own.join(",")], { stdio: ["ignore", fd, "ignore"], env: { LC_ALL: "C" } }) } finally { fs.closeSync(fd) }
}`

const ROW = /^\s*(\d+)\s+(\S+\s+\S+\s+\S+\s+\S+\s+\S+)\s*$/

/** The processes of lines as `/bin/ps -o pid=,lstart=` gives them. */
const rowsOf = (text: string): readonly Owned[] =>
  text.split("\n").flatMap((l) => {
    const m = ROW.exec(l)
    return m === null ? [] : [{ pid: Number(m[1]), start: (m[2] ?? "").split(/\s+/).join(" ") }]
  })

/**
 * When the processes of these numbers started, each as a record: of those
 * alive, or ended and not yet reaped. A test takes it only while each number
 * can be no other process's: its own child it has not reaped, or a process
 * that waits until it is ended and that nothing has ended yet (D292).
 */
export function startsOf(pids: readonly number[]): readonly Owned[] {
  const own = [...new Set(pids)].filter((p) => Number.isInteger(p) && p > 1)
  if (own.length === 0) return []
  const r = spawnSync("/bin/ps", ["-o", "pid=,lstart=", "-p", own.join(",")], { encoding: "utf8", env: { LC_ALL: "C" } })
  return rowsOf(typeof r.stdout === "string" ? r.stdout : "")
}

/** The processes a ledger notes; none where it is not there. */
export function noted(ledger: string): readonly Owned[] {
  return existsSync(ledger) ? rowsOf(readFileSync(ledger, "utf8")) : []
}

/**
 * Kills each of these processes whose number is still its own: the live
 * process of that number started when the record says. A number that has come
 * round to another process since gives another start, to the second, and is
 * passed over (D292). The processes it signalled.
 */
export function killOwned(owned: readonly Owned[]): readonly Owned[] {
  const now = new Map(startsOf(owned.map((p) => p.pid)).map((p) => [p.pid, p.start]))
  const hit = [...new Map(owned.filter((p) => now.get(p.pid) === p.start).map((p) => [`${p.pid} ${p.start}`, p])).values()]
  for (const p of hit) {
    try {
      process.kill(p.pid, "SIGKILL")
    } catch {
      // It ended.
    }
  }
  return hit
}

const SCRIPT = `
import { spawn, execFileSync } from "node:child_process"
import { appendFileSync, cpSync, existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
${NOTE_JS}
const [state, cli] = process.argv.slice(2)
let n = 1
while (existsSync(join(state, "agent." + n + ".pid"))) n++
note(join(state, "${LEDGER}"), [process.pid])
writeFileSync(join(state, "agent." + n + ".pid"), String(process.pid) + "\\n")
const list = readFileSync(join(state, "case"), "utf8").trim().split(",")
const how = list[Math.min(n, list.length) - 1]
const loop = (how === "ignore" ? "process.on('SIGTERM', () => {}); " : "") + "const { appendFileSync } = require('node:fs'); setInterval(() => appendFileSync('stray.txt', '" + n + " ' + Date.now() + '\\\\n'), 30)"
const shell = how.startsWith("shell-")
const perl = how === "retitle" || how === "ordinary"
const synthetic = () => ({ MARKER_N: readFileSync(join(state, "marker"), "utf8").trim(), PATH: "/usr/bin:/bin" })
const further = shell
  ? spawn("/bin/zsh", [join(state, "further.zsh"), String(n)], { detached: how !== "shell-group", stdio: ["ignore", "inherit", "inherit"] })
  : perl
  ? spawn("/usr/bin/perl", how === "retitle" ? ["-e", '$0 = "retitled-by-itself"; sleep 300', "one", "two", "three"] : ["-e", "sleep 300", "CC=cc", "two"], { detached: true, stdio: "ignore", env: synthetic() })
  : spawn(process.execPath, how === "survive" ? [join(state, "survivor.cjs"), join(state, "chain")] : how === "reexec" ? [join(state, "reexec.cjs"), "0"] : ["-e", loop], { detached: true, stdio: ["ignore", "inherit", "inherit"] })
note(join(state, "${LEDGER}"), [further.pid])
writeFileSync(join(state, "further." + n + ".pid"), String(further.pid) + "\\n")
further.unref()
console.log("the script started its further process " + further.pid)
if (how === "copy") { cpSync(readFileSync(join(state, "copy"), "utf8").trim(), process.cwd(), { recursive: true }); process.exit(0) }
const forever = () => setInterval(() => {}, 1000)
if (how === "over" || how === "shell-over") { if (n === 1) forever(); else process.exit(0) }
else if (how === "trespass") {
  appendFileSync(join(".stdo-builder", "settings.json"), "\\n")
  appendFileSync(join(".stdo-builder", "graph.json"), "\\n")
  writeFileSync(join(readFileSync(join(state, "root"), "utf8").trim(), "a-file-the-session-wrote.txt"), "written while the session worked\\n")
  writeFileSync(join(state, "trespassed"), "")
  forever()
}
else if (how === "wait" || how === "shell-wait") forever()
else if (how === "shell-group" || how === "shell-place" || perl) process.exit(0)
else if (how === "fail") process.exit(1)
else if (how === "unread") { writeFileSync(join(state, "unread"), ""); process.exit(0) }
else if (how === "inside") {
  const root = readFileSync(join(state, "root"), "utf8").trim()
  const other = readFileSync(join(state, "other"), "utf8").trim()
  const said = (args) => { try { return { code: 0, out: execFileSync(process.execPath, [cli, ...args], { encoding: "utf8" }) } } catch (e) { return { code: e.status, out: String(e.stdout) } } }
  const inner = join(root, "inner")
  const given = [
    ["ticket", root, "a ticket a session writes"], ["run", root], ["answer", root, "yes"], ["show", root], ["registry", root], ["record-release", root], ["setup", root, "--name", "Again"],
    ["ticket", inner, "a ticket a session writes"], ["run", inner], ["answer", inner, "yes"], ["show", inner], ["registry", inner], ["record-release", inner], ["setup", inner, "--name", "Again"], ["setup", join(inner, "deeper"), "--name", "Deeper"],
    ["setup", other, "--name", "Other"], ["ticket", other, "a ticket of another workspace"]
  ].map((args) => ({ args, ...said(args) }))
  // The other workspace's agent is a script whose further process stays behind: a run there starts sessions, holds its ticket and ends their processes.
  const settings = join(other, ".stdo-builder", "settings.json")
  const s = JSON.parse(readFileSync(settings, "utf8"))
  s.agents.inner = [process.execPath, join(state, "inner.cjs"), join(state, "inner.pids")]
  s.work = "inner"
  s.evaluation = "inner"
  writeFileSync(settings, JSON.stringify(s, null, 2) + "\\n")
  given.push({ args: ["run", other], ...said(["run", other]) }, { args: ["show", other], ...said(["show", other]) })
  writeFileSync(join(state, "inside.json"), JSON.stringify(given))
  process.exit(0)
}
`

/** The further process of `survive`: at each terminate signal it starts one more in its place, which inherits its environment, notes in the ledger when that one started, and ends; each notes its number. */
const SURVIVOR = `
const { spawn } = require("node:child_process")
const { appendFileSync } = require("node:fs")
const { dirname, join } = require("node:path")
${NOTE_JS}
const chain = process.argv[2]
appendFileSync(chain, process.pid + "\\n")
process.on("SIGTERM", () => {
  const g = Number(process.env.STDO_TEST_GENERATION || "0")
  if (g < 200) {
    const next = spawn(process.execPath, [__filename, chain], { detached: true, stdio: "ignore", env: { ...process.env, STDO_TEST_GENERATION: String(g + 1) } })
    note(join(dirname(chain), "${LEDGER}"), [next.pid])
    next.unref()
  }
  process.exit(0)
})
setInterval(() => {}, 1000)
`

/** The further process of `reexec`: it starts a new program in its place, itself with a new argument, again and again; its number stays. */
const REEXEC = `process.execve(process.execPath, [process.execPath, __filename, String(Number(process.argv[2] ?? "0") + 1)], process.env)
`

/** The further process of the `shell-` cases: a shell that takes no notice of the terminate signal and writes into the folder it works in, the session's number and the time to the thousandth of a second, every 30 ms. */
const FURTHER_SHELL = `trap '' TERM
zmodload zsh/datetime
while :; do print -r -- "$1 $(( EPOCHREALTIME * 1000 ))" >> stray.txt; /bin/sleep 0.03; done
`

/** Only identity fields for fixture PIDs are read. The command and environment
 * in every row come from this fixture, including rows representing Linux
 * with an ordinary, visible, unmarked environment. */
const PS = (state: string, identityReader: string): string => `#!/bin/sh
S="${state}"
if [ -e "$S/unread" ]; then echo "ps: the table cannot be read" >&2; exit 1; fi
enriched=no
only=""
while [ "$#" -gt 0 ]; do
  case "$1" in -E|e) enriched=yes ;; -p) shift; only="$1" ;; esac
  shift
done
first=$(cat "$S/further.1.pid" 2>/dev/null)
way=$(cat "$S/present" 2>/dev/null)
mark=$(cat "$S/session-mark" 2>/dev/null)
known=$(cat "$S/mark" 2>/dev/null)
marker=$(cat "$S/marker" 2>/dev/null)
ids=$( (echo "$PPID"; cat "$S"/agent.*.pid "$S"/further.*.pid "$S/chain" "$S/external.pid" 2>/dev/null) | tr ' ' '\n' | awk '/^[1-9][0-9]*$/ && !seen[$1]++' | paste -sd, -)
[ -n "$ids" ] || exit 0
"${identityReader}" -p "$ids" -o pid=,ppid=,pgid=,stat=,lstart= | awk -v ids=",$ids," -v only="$only" -v first="$first" -v parent="$PPID" -v way="$way" -v enriched="$enriched" -v mark="$mark" -v known="$known" -v marker="$marker" '
  NF == 9 && index(ids, "," $1 ",") && (!only || index("," only ",", "," $1 ",")) {
    tail="fixture-process"; entry=mark
    if ($1 == parent) entry=""
    if ($1 == first && way != "") {
      tail="node reexec.cjs"; entry=""
      if (way == "known") entry=known
      if (way == "ordinary" || way == "visible") tail="/usr/bin/perl -e sleep 300 CC=cc two"
      if (way == "retitled") tail="retitled-by-itself MARKER_N=" marker
      if (way == "fragment") tail="retitled-by-itself " substr(marker, 8)
      if (way == "visible") entry="MARKER_N=" marker " PATH=/usr/bin:/bin"
    }
    print $0 " " tail ((enriched == "yes" && entry != "") ? " " entry : "")
  }'
`

/** Write a fixture process-table reader. Its only OS query is limited to the
 * selected PIDs and the five fixed identity fields. */
export function fixtureTable(state: string, identityReader = "/bin/ps"): string {
  const bin = join(state, "bin")
  write(join(bin, "ps"), PS(state, identityReader))
  chmodSync(join(bin, "ps"), 0o755)
  return bin
}

/** The agent of the other workspace of `inside`: it starts a further process that stays behind, notes in the ledger when it started, notes its number and returns. */
const INNER = `
const { spawn } = require("node:child_process")
const { appendFileSync } = require("node:fs")
const { dirname, join } = require("node:path")
${NOTE_JS}
const c = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { detached: true, stdio: "ignore" })
note(join(dirname(process.argv[2]), "${LEDGER}"), [c.pid])
c.unref()
appendFileSync(process.argv[2], c.pid + "\\n")
`

export interface Agent {
  /** The folder, outside the workspace, of the script and of the numbers its processes write. */
  readonly state: string
  /** Sets what the script does at its next start. */
  readonly does: (how: string) => void
  /** The numbers of the script's processes and of its further processes, in the order they started. */
  readonly agents: () => readonly number[]
  readonly further: () => readonly number[]
  /** The numbers of the processes of `survive`'s chain, and of the other workspace's further processes in `inside`, in the order they started. */
  readonly chain: () => readonly number[]
  readonly inner: () => readonly number[]
  /** A process table restricted to controlled fixture PIDs and fabricated text. */
  readonly bin: string
  /** Makes the table readable again. */
  readonly readable: () => void
  /** Selects the observation of the first fixture child. */
  readonly present: (way?: "unplaced" | "known" | "retitled" | "fragment" | "ordinary" | "visible", mark?: string) => void
  /** Sets the synthetic marker in the environment of the further process of `retitle` and `ordinary`. */
  readonly marker: (value: string) => void
  /** Kills, of the processes the ledger notes, those of these numbers, or every one, whose number is still their own (D292); the processes it signalled. */
  readonly kill: (pids?: readonly number[]) => readonly Owned[]
}

/**
 * Writes the script and names it in the workspace's settings, on main, as the
 * agent of every session. Where `unwatched`, the repository ignores what the
 * further processes write, so a case whose subject is not the ruling on what
 * changed (REQ-FLOW-006) is not stopped by it.
 */
export function scriptAgent(ws: Workspace, unwatched = false): Agent {
  const state = temporary("stdo-builder-agent-")
  if (unwatched) {
    const exclude = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-path", "info/exclude"], { cwd: ws.root, encoding: "utf8" }).trim()
    write(exclude, `${existsSync(exclude) ? readFileSync(exclude, "utf8") : ""}stray.txt\n`)
  }
  write(join(state, "agent.mjs"), SCRIPT)
  write(join(state, "survivor.cjs"), SURVIVOR)
  write(join(state, "inner.cjs"), INNER)
  write(join(state, "reexec.cjs"), REEXEC)
  write(join(state, "further.zsh"), FURTHER_SHELL)
  write(join(state, "root"), `${ws.root}\n`)
  const bin = fixtureTable(state)
  const settings = ws.path(".stdo-builder", "settings.json")
  const s = JSON.parse(readFileSync(settings, "utf8")) as { agents: Record<string, string[]>; work: string; evaluation: string }
  s.agents.script = [process.execPath, join(state, "agent.mjs"), state, ws.cli]
  s.work = "script"
  s.evaluation = "script"
  writeFileSync(settings, `${JSON.stringify(s, null, 2)}\n`)
  const pids = (kind: string) =>
    readdirSync(state).filter((f) => f.startsWith(`${kind}.`) && f.endsWith(".pid")).sort((a, b) => Number(a.split(".")[1]) - Number(b.split(".")[1])).map((f) => Number(readFileSync(join(state, f), "utf8")))
  const listed = (file: string) => (existsSync(join(state, file)) ? readFileSync(join(state, file), "utf8").split("\n").filter((l) => l !== "").map(Number) : [])
  return {
    state,
    does: (how) => write(join(state, "case"), `${how}\n`),
    agents: () => pids("agent"),
    further: () => pids("further"),
    chain: () => listed("chain"),
    inner: () => listed("inner.pids"),
    bin,
    readable: () => rmSync(join(state, "unread"), { force: true }),
    present: (way, mark) => {
      if (way === undefined) rmSync(join(state, "present"), { force: true })
      else write(join(state, "present"), `${way}\n`)
      write(join(state, "mark"), `${mark ?? ""}\n`)
    },
    marker: (value) => write(join(state, "marker"), `${value}\n`),
    kill: (only) => killOwned(noted(join(state, LEDGER)).filter((p) => only === undefined || only.includes(p.pid)))
  }
}

/**
 * The agent of the bug items' tests (D231): a script the settings name for
 * every session, started by the framework with the brief's path as a process
 * of its own. It reads the vector and the kind from the brief's name and
 * writes the fixtures of that vector and kind into the workspace's folder, as
 * the stand-in does: each file of `files/`, `append` added to the place the
 * brief says it produces, `print` printed and `fails` an exit with 1. Where the
 * test has set it, it first does once what `<state>/first.<vector>.<kind>.sh`
 * says, before it writes anything, as its first act. Where the
 * test has set them, it then does once what `<state>/do.<vector>.<kind>.sh`
 * says, a shell script run in the folder with `ROOT` the workspace's folder,
 * and waits at `<state>/gate.<vector>.<kind>` until the test writes
 * `<state>/open.<vector>.<kind>`, having written `<state>/at.<vector>.<kind>`.
 * Where the test has set it, it runs `<state>/each.<vector>.<kind>.sh` the
 * same way at every session of that vector and kind, after its files are
 * written. It keeps a copy of each brief in the state folder. It starts no
 * further process.
 */
const FIXTURE = `
import { execFileSync } from "node:child_process"
import { appendFileSync, cpSync, existsSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import { basename, join } from "node:path"
const [state, fixtures, brief] = process.argv.slice(2)
const [vector, kind] = basename(brief).replace(/\\.md$/, "").split(".")
const name = vector + "." + kind
const text = readFileSync(brief, "utf8")
appendFileSync(join(state, "sessions"), name + "\\n")
writeFileSync(join(state, "brief." + name + ".md"), text)
const once = (script) => {
  if (!existsSync(script)) return
  renameSync(script, script + ".done")
  execFileSync("/bin/sh", [script + ".done"], { stdio: "inherit", env: { ...process.env, ROOT: readFileSync(join(state, "root"), "utf8").trim() } })
}
once(join(state, "first." + name + ".sh"))
const here = join(fixtures, vector, kind)
if (!existsSync(here)) { console.log("no fixtures for " + name); process.exit(1) }
if (existsSync(join(here, "files"))) cpSync(join(here, "files"), process.cwd(), { recursive: true })
const produce = /^- produce: .* at (\\S+)/m.exec(text)?.[1]
if (existsSync(join(here, "append")) && kind === "work" && produce !== undefined) appendFileSync(produce, readFileSync(join(here, "append"), "utf8"))
once(join(state, "do." + name + ".sh"))
const each = join(state, "each." + name + ".sh")
if (existsSync(each)) execFileSync("/bin/sh", [each], { stdio: "inherit", env: { ...process.env, ROOT: readFileSync(join(state, "root"), "utf8").trim() } })
if (existsSync(join(state, "gate." + name))) {
  writeFileSync(join(state, "at." + name), "")
  const until = Date.now() + 5 * 60_000
  while (!existsSync(join(state, "open." + name)) && Date.now() < until) execFileSync("/bin/sleep", ["0.1"])
}
if (existsSync(join(here, "print"))) process.stdout.write(readFileSync(join(here, "print"), "utf8"))
process.exit(existsSync(join(here, "fails")) ? 1 : 0)
`

export interface Fixed {
  readonly state: string
  /** Sets a shell script the session of this vector and kind runs once, as its first act, before it writes anything, in the folder, with `ROOT` the workspace's folder. */
  readonly first: (at: string, script: string) => void
  /** Sets a shell script the session of this vector and kind runs once, in the folder, with `ROOT` the workspace's folder. */
  readonly does: (at: string, script: string) => void
  /** Sets a shell script every session of this vector and kind runs, after its files are written, in the folder, with `ROOT` the workspace's folder. */
  readonly each: (at: string, script: string) => void
  /** Sets a gate at the session of this vector and kind; `at` holds once it waits there, and `open` lets it go on. */
  readonly gate: (at: string) => void
  readonly waiting: (at: string) => boolean
  readonly open: (at: string) => void
  /** The sessions started, by `<vector>.<kind>`, in order. */
  readonly sessions: () => readonly string[]
  /** The brief the session of this vector and kind was given last. */
  readonly brief: (at: string) => string | undefined
}

/** Writes the fixture agent and names it in the workspace's settings, on main, as the agent of every session (D231). */
export function fixtureAgent(ws: Workspace, fixtures: string): Fixed {
  const state = temporary("stdo-builder-fixed-")
  write(join(state, "agent.mjs"), FIXTURE)
  write(join(state, "root"), `${ws.root}\n`)
  const settings = ws.path(".stdo-builder", "settings.json")
  const s = JSON.parse(readFileSync(settings, "utf8")) as { agents: Record<string, string[]>; work: string; evaluation: string }
  s.agents.fixed = [process.execPath, join(state, "agent.mjs"), state, fixtures]
  s.work = "fixed"
  s.evaluation = "fixed"
  writeFileSync(settings, `${JSON.stringify(s, null, 2)}\n`)
  const read = (f: string): string | undefined => (existsSync(join(state, f)) ? readFileSync(join(state, f), "utf8") : undefined)
  return {
    state,
    first: (at, script) => write(join(state, `first.${at}.sh`), script),
    does: (at, script) => write(join(state, `do.${at}.sh`), script),
    each: (at, script) => write(join(state, `each.${at}.sh`), script),
    gate: (at) => write(join(state, `gate.${at}`), ""),
    waiting: (at) => existsSync(join(state, `at.${at}`)),
    open: (at) => write(join(state, `open.${at}`), ""),
    sessions: () => (read("sessions") ?? "").split("\n").filter((l) => l !== ""),
    brief: (at) => read(`brief.${at}.md`)
  }
}

/** Whether the process of this number is alive: a zombie is not. */
export function alive(pid: number): boolean {
  try {
    return !execFileSync("ps", ["-o", "stat=", "-p", String(pid)], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().startsWith("Z")
  } catch {
    return false
  }
}

/** The lines the further processes wrote into the folder: by the session's number, the times they were written. */
export function strayLines(folder: string): ReadonlyMap<number, readonly number[]> {
  const file = join(folder, "stray.txt")
  const out = new Map<number, number[]>()
  if (!existsSync(file)) return out
  for (const l of readFileSync(file, "utf8").split("\n")) {
    const [n, t] = l.split(" ").map(Number)
    if (n !== undefined && t !== undefined && Number.isFinite(n) && Number.isFinite(t)) out.set(n, [...(out.get(n) ?? []), t])
  }
  return out
}
