/**
 * On interruption a command check must not outlive the run and write later.
 * @uses C12 C14
 * @is REQ-ALG-004 REQ-ALG-008 REQ-FLOW-003
 */
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { setTimeout as wait } from "node:timers/promises"
import { afterAll, expect, it } from "vitest"
import { build, clean, fixturesLike, S1_FIXTURES, S1_TICKET, temporary, Workspace, write } from "./scenario_driver.js"

afterAll(clean)
it("stops an interrupted check and its process group before returning", async () => {
  const folder = temporary("stdo-check-signal-")
  const marker = join(folder, "started")
  const late = join(folder, "late")
  const children = join(folder, "children")
  const tests = join("build_tenants", "main", "tests", "run.sh")
  const script = join("write-build", "work", "files", tests)
  const text = readFileSync(join(S1_FIXTURES, script), "utf8")
    .replace("\nfailed=0\n", () => `\n(trap '' TERM; touch '${marker}'; sleep 4; touch '${late}') &\necho "$$ $!" > '${children}'\nwait\nfailed=0\n`)
  const fixtures = fixturesLike((f) => write(join(f, script), text))
  const ws = new Workspace(build())
  await ws.setup()
  write(ws.path(tests), text)
  await ws.ticket(S1_TICKET)
  await ws.run(fixtures)
  await ws.answer("yes")
  await ws.run(fixtures)
  await ws.answer("yes")
  expect(existsSync(marker)).toBe(false)
  const job = ws.start(["run", ws.root, "--stand-in", fixtures])
  const ready = await Promise.race([job.ended.then(() => false), (async () => {
    for (let i = 0; i < 600 && !(existsSync(marker) && existsSync(children)); i++) await wait(50)
    return existsSync(marker) && existsSync(children)
  })()])
  expect(ready).toBe(true)
  expect(job.pid).toBeGreaterThan(1)
  const pids = readFileSync(children, "utf8").trim().split(" ").map(Number)
  expect(pids).toHaveLength(2)
  const groupOf = (pid: number): number => Number(execFileSync("ps", ["-o", "pgid=", "-p", String(pid)], { encoding: "utf8" }).trim())
  const group = groupOf(pids[0]!)
  expect(Number.isSafeInteger(group) && group > 1).toBe(true)
  expect(groupOf(pids[1]!)).toBe(group)
  expect(groupOf(job.pid)).not.toBe(group)
  expect(process.kill(-group, 0)).toBe(true)
  const sessions = () => ws.log().filter((row) => row.event === "session started").length
  const count = sessions()
  process.kill(job.pid, "SIGTERM")
  const result = await job.ended
  // Signal zero observes existence without delivering a signal.
  let groupGone = false
  try { process.kill(-group, 0) } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error
    groupGone = true
  }
  const surviving = pids.filter((pid) => {
    if (!Number.isSafeInteger(pid) || pid <= 1) throw new Error("Invalid child process number")
    try { process.kill(pid, 0); return true } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error
      return false
    }
  })
  await wait(4400)
  expect(surviving).toEqual([])
  expect(groupGone).toBe(true)
  expect(sessions()).toBe(count)
  expect(existsSync(late), result.out).toBe(false)
  expect(result.code, result.out).toBe(143)
}, 180_000)
