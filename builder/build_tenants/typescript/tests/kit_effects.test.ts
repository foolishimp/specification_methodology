/**
 * The kit modules that act on the world, each tested by its law, as section 1
 * of the design states it: content addressing (C1), the supervised child
 * (C12), the three-way merge (C13), the append-only log (C10), the exclusive
 * hold (C11) and create if absent (C15). Every git repository here is a new
 * one in a temporary folder outside this repository.
 *
 * @uses C1 C10 C11 C12 C13 C15
 * @is REQ-VERIFY-004 REQ-ALG-001
 */
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import { append, exists, fold } from "../src/kit/append_only_log.js"
import { identitiesOf } from "../src/kit/content_addressing.js"
import { createIfAbsent } from "../src/kit/create_if_absent.js"
import { held, holding } from "../src/kit/exclusive_hold.js"
import { supervise } from "../src/kit/supervised_child.js"
import * as Lines from "../src/kit/three_way_merge.js"

const on = <A, E>(effect: Effect.Effect<A, E, NodeServices.NodeServices>): Promise<A> => Effect.runPromise(effect.pipe(Effect.provide(NodeServices.layer)))

const made: string[] = []
const folder = (): string => {
  const f = realpathSync(mkdtempSync(join(tmpdir(), "stdo-builder-kit-")))
  made.push(f)
  return f
}
afterAll(() => {
  for (const f of made) rmSync(f, { recursive: true, force: true })
})

/** A new repository, with one line of work named main. */
const repository = async (): Promise<string> => {
  const f = folder()
  await on(Lines.makeRepository(f, "main"))
  return f
}

describe("C1 content addressing", () => {
  it("REQ-ALG-001 acceptance 1: a file changed by one byte has another identity; changed back, it has the first again", async () => {
    const f = await repository()
    const index = join(folder(), "index")
    writeFileSync(join(f, "a.txt"), "hello\n")
    const first = (await on(identitiesOf(f, index))).identities.get("a.txt")
    writeFileSync(join(f, "a.txt"), "hellp\n")
    const second = (await on(identitiesOf(f, index))).identities.get("a.txt")
    writeFileSync(join(f, "a.txt"), "hello\n")
    const third = (await on(identitiesOf(f, index))).identities.get("a.txt")
    expect(first).toBeDefined()
    expect(second).not.toBe(first)
    expect(third).toBe(first)
  })

  it("REQ-ALG-001 law 1: two contents have the same identity only when they are the same; a folder's identity covers all it holds", async () => {
    const f = await repository()
    const index = join(folder(), "index")
    mkdirSync(join(f, "x"))
    mkdirSync(join(f, "y"))
    writeFileSync(join(f, "x", "a.txt"), "same\n")
    writeFileSync(join(f, "y", "a.txt"), "same\n")
    writeFileSync(join(f, "y", "b.txt"), "other\n")
    const ids = (await on(identitiesOf(f, index))).identities
    expect(ids.get("x/a.txt")).toBe(ids.get("y/a.txt"))
    expect(ids.get("y/b.txt")).not.toBe(ids.get("y/a.txt"))
    expect(ids.get("x")).not.toBe(ids.get("y"))
    writeFileSync(join(f, "x", "b.txt"), "other\n")
    const again = (await on(identitiesOf(f, index))).identities
    expect(again.get("x")).toBe(again.get("y"))
  })

  it("files git is set to ignore are no part of an asset; the content is not copied, only named", async () => {
    const f = await repository()
    const index = join(folder(), "index")
    mkdirSync(join(f, "x"))
    writeFileSync(join(f, "x", "a.txt"), "kept\n")
    const before = (await on(identitiesOf(f, index))).identities.get("x")
    writeFileSync(join(f, ".gitignore"), "*.log\n")
    writeFileSync(join(f, "x", "noise.log"), "ignored\n")
    const got = await on(identitiesOf(f, index))
    expect(got.identities.get("x")).toBe(before)
    expect(got.files).not.toContain("x/noise.log")
    expect(got.files).toContain("x/a.txt")
  })
})

describe("C12 supervised child", () => {
  it("gives exactly one outcome: returned, with its code and what it printed", async () => {
    const got = await on(supervise({ command: "sh", args: ["-c", "echo out; echo err >&2; exit 3"], cwd: folder(), deadline: 10_000 }))
    expect(got).toEqual({ outcome: "returned", code: 3, output: "out\n", errors: "err\n" })
  })
  it("could not start", async () => {
    const got = await on(supervise({ command: "no-such-program-stdo-builder", args: [], cwd: folder(), deadline: 10_000 }))
    expect(got.outcome).toBe("could not start")
  })
  it("ran over, and the child is stopped", async () => {
    const f = folder()
    const began = Date.now()
    const got = await on(supervise({ command: "sh", args: ["-c", "sleep 1; touch late"], cwd: f, deadline: 200 }))
    expect(got).toEqual({ outcome: "ran over" })
    expect(Date.now() - began).toBeLessThan(1_000)
    await new Promise((r) => setTimeout(r, 1_500))
    expect(existsSync(join(f, "late"))).toBe(false)
  })
  it("starts the child without the variables the caller has set for git, as C1 and C13 ask", async () => {
    const f = folder()
    const got = await on(supervise({ command: "sh", args: ["-c", "echo ${GIT_DIR-unset}"], cwd: f, deadline: 10_000, env: { GIT_DIR: undefined } }))
    const before = process.env.GIT_DIR
    process.env.GIT_DIR = join(f, "elsewhere.git")
    try {
      const again = await on(supervise({ command: "sh", args: ["-c", "echo ${GIT_DIR-unset}"], cwd: f, deadline: 10_000, env: { GIT_DIR: undefined } }))
      expect(again).toMatchObject({ outcome: "returned", output: "unset\n" })
    } finally {
      if (before === undefined) delete process.env.GIT_DIR
      else process.env.GIT_DIR = before
    }
    expect(got).toMatchObject({ outcome: "returned", output: "unset\n" })
  })
  it("takes its input when one is given", async () => {
    const got = await on(supervise({ command: "cat", args: [], cwd: folder(), deadline: 10_000, input: "given\n" }))
    expect(got).toEqual({ outcome: "returned", code: 0, output: "given\n", errors: "" })
  })
})

describe("C13 three-way merge", () => {
  it("merges lines that change different files, and leaves a conflict as git leaves it, naming the file", async () => {
    const f = await repository()
    writeFileSync(join(f, "a.txt"), "one\n")
    writeFileSync(join(f, "b.txt"), "one\n")
    const base = await on(Lines.commit(f, "base"))
    expect(base).toBeDefined()
    expect(await on(Lines.commit(f, "nothing changed"))).toBeUndefined()
    const checkout = join(f, "..", `${f.split("/").pop()}-line`)
    made.push(checkout)
    await on(Lines.checkoutOf(f, "stdo/t", "main", checkout))
    writeFileSync(join(checkout, "a.txt"), "two\n")
    await on(Lines.commit(checkout, "on the line"))
    writeFileSync(join(f, "b.txt"), "two\n")
    await on(Lines.commit(f, "on main"))
    expect(await on(Lines.holdsAll(checkout, "main"))).toBe(false)
    const taken = await on(Lines.merge(checkout, "main", "take main in", true))
    expect(taken).toEqual({ merged: "yes", changed: true })
    expect(await on(Lines.holdsAll(checkout, "main"))).toBe(true)
    expect(readFileSync(join(checkout, "b.txt"), "utf8")).toBe("two\n")

    writeFileSync(join(checkout, "a.txt"), "three\n")
    await on(Lines.commit(checkout, "line again"))
    writeFileSync(join(f, "a.txt"), "four\n")
    await on(Lines.commit(f, "main again"))
    const clash = await on(Lines.merge(f, "stdo/t", "merge the line", false))
    expect(clash).toEqual({ merged: "conflict", files: ["a.txt"] })
    expect(readFileSync(join(f, "a.txt"), "utf8")).toContain("<<<<<<<")
    expect(await on(Lines.linesNamed(f, "stdo"))).toEqual(["stdo/t"])
  })
  it("works on the folder it is given, whatever the caller's git variables point at", async () => {
    const f = folder()
    const elsewhere = join(folder(), "elsewhere.git")
    const before = process.env.GIT_DIR
    process.env.GIT_DIR = elsewhere
    try {
      await on(Lines.makeRepository(f, "main"))
      writeFileSync(join(f, "a.txt"), "one\n")
      expect(await on(Lines.commit(f, "first"))).toBeDefined()
    } finally {
      if (before === undefined) delete process.env.GIT_DIR
      else process.env.GIT_DIR = before
    }
    expect(existsSync(join(f, ".git"))).toBe(true)
    expect(existsSync(elsewhere)).toBe(false)
  })
  it("names the files a line changed, with their lines", async () => {
    const f = await repository()
    writeFileSync(join(f, "a.txt"), "one\n")
    const first = (await on(Lines.commit(f, "first"))) ?? ""
    writeFileSync(join(f, "a.txt"), "one\ntwo\nthree\n")
    const second = (await on(Lines.commit(f, "second"))) ?? ""
    expect(await on(Lines.changedLines(f, first, second))).toEqual([{ path: "a.txt", lines: 2 }])
  })
})

describe("C10 append-only log", () => {
  it("a fold sees every entry in the order added, and passes over a partial last line", async () => {
    const file = join(folder(), "log", "events.log")
    expect(await on(exists(file))).toBe(false)
    expect(await on(fold(file, [] as string[], (r, e) => [...r, e]))).toBeUndefined()
    await on(append(file, "one"))
    await on(append(file, "two"))
    writeFileSync(file, readFileSync(file, "utf8") + "thr", { flag: "w" })
    expect(await on(fold(file, [] as string[], (r, e) => [...r, e]))).toEqual(["one", "two"])
  })
})

describe("C11 exclusive hold", () => {
  it("at most one holds it; a second is refused while the first holds; it is released at the end", async () => {
    const file = join(folder(), "holds", "t")
    const inner = await on(holding(file, holding(file, Effect.succeed("inner"))))
    expect(inner).toEqual({ done: "held" })
    expect(await on(held([file]))).toEqual([])
    expect(await on(holding(file, Effect.succeed(1)))).toEqual({ done: 1 })
  })
  it("a hold whose holder has ended is taken", async () => {
    const file = join(folder(), "t")
    writeFileSync(file, "999999999\n")
    expect(await on(held([file]))).toEqual([])
    expect(await on(holding(file, Effect.succeed("taken")))).toEqual({ done: "taken" })
  })
})

describe("C15 create if absent", () => {
  it("writes a file that is not there, and never changes one that is", async () => {
    const file = join(folder(), "a", "b.txt")
    expect(await on(createIfAbsent(file, "first\n"))).toBe("written")
    expect(await on(createIfAbsent(file, "second\n"))).toBe("there")
    expect(readFileSync(file, "utf8")).toBe("first\n")
  })
})
