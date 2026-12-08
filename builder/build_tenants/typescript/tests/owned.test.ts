/**
 * A test ends a process it started by that process's number only while the
 * number is still the process's: where the live process of the number started
 * when the test noted it (D292). Under the full check's load numbers come
 * round in under a minute, and a process that is given one later started
 * later. Each child here is the test's own, and is ended through its handle at
 * the end; each waits within a bound.
 *
 * @uses C14
 * @is REQ-VERIFY-002
 */
import { spawn, type ChildProcess } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, describe, expect, it, vi } from "vitest"
import { clean, temporary, until } from "./scenario_driver.js"
import { killOwned, LEDGER, NOTE_JS, noted, startsOf } from "./script_agent.js"

afterAll(clean)

/** A child of the test's own that waits until it is ended. */
const sleeper = (code = "setInterval(() => {}, 1000)"): ChildProcess => spawn(process.execPath, ["-e", code], { stdio: "ignore" })

/** The signal that ended this child, once it has ended, within a bound. */
const endedBy = (c: ChildProcess, seconds: number): Promise<NodeJS.Signals | null> =>
  new Promise((done, fail) => {
    if (c.exitCode !== null || c.signalCode !== null) return done(c.signalCode)
    const t = setTimeout(() => fail(new Error("waited too long")), seconds * 1000)
    c.once("exit", (_code, signal) => {
      clearTimeout(t)
      done(signal)
    })
  })

describe("D292 a test kills only a process it started", () => {
  it("a noted number whose start is not that of the live process of the number is not signalled; one whose start is, is killed", async () => {
    const kept = sleeper()
    const killed = sleeper()
    const spy = vi.spyOn(process, "kill")
    try {
      const [k] = startsOf([kept.pid ?? -1])
      const [d] = startsOf([killed.pid ?? -1])
      expect(k?.pid).toBe(kept.pid)
      expect(d?.pid).toBe(killed.pid)
      // As a number that has come round to another process: the number of a live process, with a start that is not its own.
      const other = { pid: kept.pid ?? -1, start: "Thu Jan 1 00:00:00 1970" }
      expect(other.start).not.toBe(k?.start)
      expect(killOwned([other])).toEqual([])
      expect(spy).not.toHaveBeenCalled()
      expect(kept.exitCode).toBeNull()
      expect(kept.signalCode).toBeNull()
      // The number with the start noted for it.
      expect(killOwned(d === undefined ? [] : [d])).toEqual([d])
      expect(spy.mock.calls).toEqual([[killed.pid, "SIGKILL"]])
      expect(await endedBy(killed, 30)).toBe("SIGKILL")
      expect(kept.exitCode).toBeNull()
      expect(kept.signalCode).toBeNull()
    } finally {
      spy.mockRestore()
      kept.kill("SIGKILL")
      killed.kill("SIGKILL")
    }
  })

  it("a stand-in notes its own process in the ledger before it writes its number, as those of `script_agent.ts` do: the kill by the ledger ends it, and once it has ended signals nothing", { timeout: 60_000 }, async () => {
    const state = temporary("stdo-builder-owned-")
    const ledger = join(state, LEDGER)
    const at = join(state, "pid")
    const c = sleeper(`${NOTE_JS}\nnote(${JSON.stringify(ledger)}, [process.pid])\nrequire("node:fs").writeFileSync(${JSON.stringify(at)}, String(process.pid))\nsetInterval(() => {}, 1000)`)
    const spy = vi.spyOn(process, "kill")
    try {
      await until(() => existsSync(at) && /^[0-9]+$/.test(readFileSync(at, "utf8")), 30)
      const own = noted(ledger)
      expect(own.map((p) => p.pid)).toEqual([c.pid])
      expect(own).toEqual(startsOf([c.pid ?? -1]))
      expect(killOwned(own)).toEqual(own)
      expect(await endedBy(c, 30)).toBe("SIGKILL")
      // Its number is released: the record names no live process that started then.
      expect(killOwned(own)).toEqual([])
      expect(spy.mock.calls).toEqual([[c.pid, "SIGKILL"]])
    } finally {
      spy.mockRestore()
      c.kill("SIGKILL")
    }
  })
})
