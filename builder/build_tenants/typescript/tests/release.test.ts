/**
 * The release and its install (REQ-INTERFACE-003): the release is built from
 * the source by one script, holds the instructions for users and installs by
 * one command into the folder the user names, and nowhere else. Scenario S1
 * on the installed product is run in `s1.scenario.test.ts`.
 *
 * @uses C14
 * @is REQ-INTERFACE-003 REQ-VERIFY-002
 */
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync } from "node:fs"
import { dirname, isAbsolute, join, relative, resolve } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { clean, installCommand, installed, temporary, tenant, type Installed } from "./scenario_driver.js"

let made: Installed
let instructions = ""

beforeAll(() => {
  made = installed()
  instructions = readFileSync(join(made.release, "INSTRUCTIONS.md"), "utf8")
}, 120_000)

afterAll(clean)

const linksOut = (root: string): string[] => {
  const out: string[] = []
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry)
      const stat = lstatSync(path)
      if (stat.isSymbolicLink()) {
        const target = readlinkSync(path)
        if (isAbsolute(target) || relative(root, resolve(dirname(path), target)).startsWith("..")) out.push(path)
      } else if (stat.isDirectory()) walk(path)
    }
  }
  walk(root)
  return out
}

describe("REQ-INTERFACE-003 the product is installed from a release, with instructions for users", () => {
  it("the release is one folder, named by the version and the commit it was built from, built by one script", () => {
    const release = JSON.parse(readFileSync(join(made.release, "RELEASE.json"), "utf8")) as { name: string; version: string; commit: string }
    const version = (JSON.parse(readFileSync(join(tenant, "package.json"), "utf8")) as { version: string }).version
    expect(release.version).toBe(version)
    expect(release.name.startsWith(`stdo-builder-${version}-${release.commit}`)).toBe(true)
    expect(made.release.endsWith(release.name)).toBe(true)
    for (const f of ["install.sh", "INSTRUCTIONS.md", "RELEASE.json", "lib/package.json", "lib/src/programs/cli.js", "lib/src/library/library.js", "lib/src/method/graph.json", "lib/src/method/registry.json"]) {
      expect(existsSync(join(made.release, f)), f).toBe(true)
    }
    expect((JSON.parse(readFileSync(join(made.release, "lib", "package.json"), "utf8")) as { type: string }).type).toBe("module")
  })

  it("the release holds no source and no test of the product, and no link to anything outside it", () => {
    expect(linksOut(made.release)).toEqual([])
    const built = readdirSync(join(made.release, "lib", "src"), { recursive: true }).map(String)
    expect(built.filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts"))).toEqual([])
    expect(existsSync(join(made.release, "lib", "tests"))).toBe(false)
  })

  it("the instructions say how to install it, set up a product, write a ticket, start a run, give an answer, see where the work stands and list the registry", () => {
    expect(installCommand(instructions)).toEqual(["sh", "<release>/install.sh", "<folder>"])
    for (const command of ["setup", "ticket", "run", "answer", "show", "registry"]) expect(instructions, command).toContain(`stdo-builder ${command} <workspace>`)
  })

  it("the instructions assume no knowledge of the framework's source", () => {
    for (const word of ["src/", ".ts", "pnpm", "tsc", "vitest", "build_tenants/typescript", "scenario_driver", "Effect"]) expect(instructions, word).not.toContain(word)
  })

  it("one command installs it into the folder the user names, and writes nothing else there", () => {
    expect(made.said).toContain(`is installed in ${made.place}`)
    expect(readdirSync(made.place).sort()).toEqual(["bin", "lib"])
    expect(readdirSync(join(made.place, "bin"))).toEqual(["stdo-builder"])
    expect(linksOut(made.place)).toEqual([])
    expect(relative(tenant, made.place).startsWith("..")).toBe(true)
    const version = spawnSync(join(made.bin, "stdo-builder"), ["--version"], { cwd: "/", encoding: "utf8" })
    expect(version.status, version.stderr).toBe(0)
  })

  it("the install refuses when no folder is named, and installing again replaces what it installed", () => {
    const none = spawnSync("sh", [join(made.release, "install.sh")], { encoding: "utf8" })
    expect(none.status).toBe(2)
    expect(none.stderr).toContain("Name the folder to install into")
    const again = execFileSync("sh", [join(made.release, "install.sh"), made.place], { encoding: "utf8" })
    expect(again).toContain(`is installed in ${made.place}`)
    expect(readdirSync(join(made.place, "lib", "stdo-builder"))).toHaveLength(1)
    const other = temporary("stdo-builder-install-")
    execFileSync("sh", [join(made.release, "install.sh"), join(other, "a", "b")], { encoding: "utf8" })
    expect(existsSync(join(other, "a", "b", "bin", "stdo-builder"))).toBe(true)
  }, 60_000)
})
