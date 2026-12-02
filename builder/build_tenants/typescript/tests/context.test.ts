/**
 * The pure parts of a brief's context and start (REQ-ALG-007, D261): the
 * standing of a context from what the provider's public select and check
 * said, against this session's inputs; and where the work starts, from the
 * step's inputs alone. The same inputs give the same output, and nothing is
 * read but the inputs.
 *
 * @uses C14 H1 H4
 * @is REQ-ALG-007
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { contextLines, delivered, standing, startLines, wanted, type ContextGiven } from "../src/algorithms/context.js"
import { productBinding, tenant } from "./scenario_driver.js"

/** Words that name a path with a line after it, which the packet must take as the path: they cite a line on purpose, so they are kept among the fixtures (D273). */
const WITH_LINES = JSON.parse(readFileSync(join(tenant, "tests", "fixtures", "context", "wanted.json"), "utf8")) as { readonly ticket: string; readonly findings: string }

/** The method release the cases are worked out on, as the package manifest binds it for the tests (D271, D273). */
const METHOD = productBinding().tests.case_release
const SESSION = { frame: "write-build", revision: 1, kind: "work" as const, method: METHOD }
const MATCHES = { binding: true, catalog: true, family: "true", method: true, public_manifest: true, purpose: true, query_purpose: true, source: true }

/** A context whose provider's checks each hold, for a query on the findings, the product and a grant. */
const given = (change: Partial<ContextGiven> = {}): ContextGiven => ({
  binding: "/b/binding.json",
  provider: { name: "Purpose Context", here: true },
  result: ".stdo-builder/local/context/write-build.work.json",
  entry: {
    frame: "write-build", revision: 1, kind: "work", place: "/b/delivery/CONTEXT.md", whole: "/b/delivery/CONTEXT.json", readable: true,
    facts: { finding_present: { input: "findings kept" }, target_product: { input: "product definition" }, grant: { left: true }, action: { input: "kind of session" } }
  },
  select: { status: "selected", matches: MATCHES, method: { uri: METHOD.uri, manifest_sha256: METHOD.manifest }, index_id: "i", index_sha256: "a".repeat(64), query_sha256: "b".repeat(64) },
  check: { status: "content_verified", semantic_coverage: "supported", covered: true, markdown_sha256: "c".repeat(64) },
  query: { id: "q", facts: { finding_present: false, target_product: "urn:p", grant: "Answer the governing workflow question for Writer intake only; concrete outcomes, subjects and all write permissions come from the activation.", action: "work" } },
  gaps: 0,
  ...change
})

const inputs = (change: Readonly<Record<string, unknown>> = {}): ReadonlyMap<string, unknown> =>
  new Map(Object.entries({ "findings kept": false, "product definition": "urn:p", "kind of session": "work", ...change }))

describe("the standing of a context (REQ-ALG-007)", () => {
  it("with every check holding and the assessment supporting the answer, it is reused; a session whose grant alone differs, the binding leaving it to each session, is given it as reused too", () => {
    const s = standing(given(), SESSION, inputs())
    expect(s.reused).toBe(true)
    expect(standing(given(), SESSION, inputs({ grant: "write the code" })).reused).toBe(true)
  })

  it("the same inputs give the same output", () => {
    expect(standing(given(), SESSION, inputs())).toEqual(standing(given(), SESSION, inputs()))
  })

  it("REQ-ALG-007-A17: with the method release the provider attests not the one the definition file selects, the provider's check of the method fails, and no earlier answer stands", () => {
    const s = standing(given(), { ...SESSION, method: { ...METHOD, manifest: "0".repeat(64) } }, inputs())
    expect(s.reused).toBe(false)
    expect(s.provider).toContainEqual(["the method release against the definition file's", false])
    expect(contextLines(given(), s, { definition: "stdo_p.json", rests: "the assets this session rests on" }, "work")[1]).toContain("No earlier answer of this context stands for this work.")
  })

  it("a digest that matches verifies the bytes and no more: with no assessment accepted, the bytes stand verified and the answer unassessed", () => {
    const s = standing(given({ check: { status: "content_verified", semantic_coverage: "unassessed", covered: false } }), SESSION, inputs())
    expect([s.bytes, s.assessed, s.reused]).toEqual([true, false, false])
    expect(contextLines(given(), s, { definition: "d", rests: "r" }, "work")[1]).toContain("its bytes are verified, with an unassessed answer")
  })

  it("REQ-ALG-007-A22: a fact the binding names no input for is unresolved, and a fact whose input differs is named with both values; the context then carries no coverage", () => {
    const g = given({ query: { id: "q", facts: { finding_present: false, target_product: "urn:p", grant: "g", action: "work", review_in_scope: false } } })
    const s = standing(g, SESSION, inputs({ "findings kept": true }))
    expect(s.unresolved).toEqual(["review_in_scope"])
    expect(s.differs).toEqual([{ fact: "finding_present", query: "false", session: "true", input: "findings kept" }])
    expect(s.reused).toBe(false)
  })

  it("a value the binding states as holding for every session that is not the query's is a difference, not a constant", () => {
    const g = given({ entry: { ...(given().entry as NonNullable<ContextGiven["entry"]>), facts: { ...given().entry?.facts, finding_present: { holds: true } } } })
    expect(standing(g, SESSION, inputs()).differs.map((d) => d.fact)).toEqual(["finding_present"])
  })

  it("REQ-ALG-007-A18: the query naming another product, or a binding naming no fact for the product, fails the framework's own check of the product, though the provider's checks hold", () => {
    const s = standing(given(), SESSION, inputs({ "product definition": "urn:other" }))
    expect(s.own).toContainEqual(["the product the query names against the definition file's", false])
    expect(s.provider.every(([, h]) => h)).toBe(true)
    const none = given({ entry: { ...(given().entry as NonNullable<ContextGiven["entry"]>), facts: { finding_present: { input: "findings kept" }, grant: { left: true }, action: { input: "kind of session" }, target_product: { holds: "urn:p" } } } })
    expect(standing(none, SESSION, inputs()).own).toContainEqual(["the product the query names against the definition file's", false])
  })

  it("a binding naming the context for another revision or kind of session, or changed since the settings recorded it, fails the framework's own check", () => {
    expect(standing(given(), { ...SESSION, revision: 2 }, inputs()).own).toContainEqual(["its revision", false])
    expect(standing(given(), { ...SESSION, kind: "evaluation" }, inputs()).own).toContainEqual(["the kind of session", false])
    expect(standing({ binding: "/b/binding.json", withheld: "changed", provider: { name: "Purpose Context", here: false } }, SESSION, inputs()).own).toEqual([["the binding against the identity the settings record", false]])
  })

  it("REQ-ALG-007: a context not given, the binding changed or unreadable or, for an evaluating session, named for another kind, has no place, no provider's check and no coverage; its lines name the gap, the owners by place and that no earlier answer stands", () => {
    const owners = { definition: "stdo_p.json", rests: "the assets it is judged against, at specification/requirements" }
    for (const withheld of ["changed", "unreadable", { kind: "work", revision: 1 }] as const) {
      const g: ContextGiven = { binding: "/b/binding.json", withheld, provider: { name: "Purpose Context", here: false } }
      const s = standing(g, { ...SESSION, kind: "evaluation" }, inputs())
      expect([s.provider, s.bytes, s.assessed, s.reused]).toEqual([[], false, false, false])
      const lines = contextLines(g, s, owners, "evaluation")
      expect(lines).toHaveLength(3)
      expect(lines.join("\n")).not.toContain("CONTEXT")
      expect(lines[1]).toContain("Checks made for this brief: none of the provider;")
      expect(lines[1]).toContain("No earlier answer of this context stands for this work.")
      expect(lines[2]).toContain("what the context would have covered falls to its owner, each by its place")
      expect(lines[2]).toContain("to stdo_p.json, the authorities and the local constitution it names, and the assets it is judged against, at specification/requirements")
    }
    const kind = standing({ binding: "/b/binding.json", withheld: { kind: "work", revision: 1 }, provider: { name: "Purpose Context", here: false } }, { ...SESSION, kind: "evaluation" }, inputs())
    expect(kind.own.filter(([, h]) => !h)).toEqual([["the kind of session", false]])
  })

  it("REQ-ALG-007-A16: a reused context stands for its query's question alone, and its lines name the owners of what lies outside it, each by place", () => {
    const s = standing(given(), SESSION, inputs())
    const lines = contextLines(given(), s, { definition: "stdo_p.json", rests: "the assets this session rests on, at specification/requirements" }, "work")
    expect(lines[1]).toContain("for the question of the query q and no other")
    expect(lines[2]).toBe("- context owners: the prepared result lists 0 gaps, at /b/delivery/CONTEXT.json. What lies outside the covered question falls to its owner, each by its place: the method's law to the sections of the method release this packet names; the product's, and any other law the definition file adopts, to stdo_p.json, the authorities and the local constitution it names, and the assets this session rests on, at specification/requirements; the context's own standing to the provider's public check, at .stdo-builder/local/context/write-build.work.json; a fact to the workspace as it is now.")
  })

  it("REQ-ALG-007: with the query's task bound to the ticket the assessment admits, a session under another ticket faces another question, though every other check holds; under that ticket, with another write grant left to the session, the context is reused", () => {
    const g = given({
      entry: { ...(given().entry as NonNullable<ContextGiven["entry"]>), facts: { ...given().entry?.facts, task: { input: "ticket", was: "261126-145142-7d74-add-an-option-name" } } },
      query: { id: "q", facts: { ...given().query?.facts, task: "For an already activated working session on the trial ticket for the --name option, which workflow constraints apply?" } }
    })
    const other = standing(g, SESSION, inputs({ ticket: "261126-163236-3d31-hello-is-a-command" }))
    expect(other.reused).toBe(false)
    expect(other.differs).toEqual([{ fact: "task", query: "the text at the query q, fact task", session: "\"261126-163236-3d31-hello-is-a-command\"", input: "ticket" }])
    expect([...other.provider, ...other.own].every(([, h]) => h)).toBe(true)
    expect(standing(g, SESSION, inputs({ ticket: "261126-145142-7d74-add-an-option-name", grant: "write the tests" })).reused).toBe(true)
  })

  it("REQ-ALG-007: an evaluating session given a context its binding names for the session's own frame, revision and kind, whose query was prepared for a working session, has every check made and named, and the action differing, so no coverage; it is given no place of the context, of its whole result or of the provider's results, and is otherwise as with no binding", () => {
    const evaluation = { ...SESSION, frame: "judge-build", kind: "evaluation" as const }
    const g = given({ result: ".stdo-builder/local/context/write-build.evaluation.json", entry: { ...(given().entry as NonNullable<ContextGiven["entry"]>), frame: "judge-build", kind: "evaluation" } })
    const s = standing(g, evaluation, inputs({ "kind of session": "evaluation" }))
    expect([...s.provider, ...s.own].every(([, h]) => h)).toBe(true)
    expect(s.differs).toEqual([{ fact: "action", query: "\"work\"", session: "\"evaluation\"", input: "kind of session" }])
    expect([s.bytes, s.assessed, s.reused, delivered(g, s, "evaluation")]).toEqual([true, true, false, false])
    const lines = contextLines(g, s, { definition: "stdo_p.json", rests: "the assets it is judged against, at specification/requirements" }, "evaluation")
    expect(lines).toHaveLength(3)
    for (const place of ["CONTEXT", "/b/", ".stdo-builder/local/context"]) expect(lines.join("\n")).not.toContain(place)
    expect(lines[0]).toBe(`- context: the binding names a context for this frame, of revision ${SESSION.revision}, for an evaluating session, and it carries no coverage for this session; so it is not given to this session, neither its place nor the place of its provider's results is named, and it is no evidence.`)
    expect(lines[1]).toContain("- context standing: no coverage, whatever the standing of its bytes: its bytes are verified, and its answer does not stand for this work. Checks made for this brief: the provider's public select and check: selection,")
    expect(lines[1]).toContain("the assessment accepted for the exact query: each holds; the framework's own: the product the query names against the definition file's, the frame, its revision, the kind of session, the binding against the identity the settings record, the context's place, where the session may read: each holds. Facts: action differs (in the query \"work\"; in this session's inputs \"evaluation\", as kind of session). No earlier answer of this context stands for this work.")
    expect(lines[2]).toContain("what the context would have covered falls to its owner, each by its place: the method's law to the sections of the method release this packet names; the product's, and any other law the definition file adopts, to stdo_p.json, the authorities and the local constitution it names, and the assets it is judged against, at specification/requirements; a fact to the workspace as it is now.")
  })

  it("REQ-ALG-007: an evaluating session given a context reused for its own frame, revision and kind is given its place and its standing, as a working session is; a working session given one that carries no coverage still has its place, as verified bytes whose answer does not stand", () => {
    const evaluation = { ...SESSION, frame: "judge-build", kind: "evaluation" as const }
    const g = given({ entry: { ...(given().entry as NonNullable<ContextGiven["entry"]>), frame: "judge-build", kind: "evaluation" }, query: { id: "q", facts: { ...given().query?.facts, action: "evaluation" } } })
    const s = standing(g, evaluation, inputs({ "kind of session": "evaluation" }))
    expect([s.reused, delivered(g, s, "evaluation")]).toEqual([true, true])
    expect(contextLines(g, s, { definition: "d", rests: "r" }, "evaluation")[0]).toContain("- context: /b/delivery/CONTEXT.md")
    const work = standing(given(), SESSION, inputs({ "findings kept": true }))
    expect([work.reused, delivered(given(), work, "work")]).toEqual([false, true])
    expect(contextLines(given(), work, { definition: "d", rests: "r" }, "work")[0]).toContain("- context: /b/delivery/CONTEXT.md")
  })

  it("a long text of the query is named by its place in the query, and no line of the context is copied", () => {
    const g = given({ entry: { ...(given().entry as NonNullable<ContextGiven["entry"]>), facts: { ...given().entry?.facts, grant: { input: "ticket", was: "t1" } } } })
    const s = standing(g, SESSION, inputs({ ticket: "t2" }))
    expect(s.differs).toEqual([{ fact: "grant", query: "the text at the query q, fact grant", session: "\"t2\"", input: "ticket" }])
    expect(contextLines(g, s, { definition: "d", rests: "r" }, "work").join("\n")).not.toContain("write permissions come from the activation")
  })
})

describe("where the work starts (REQ-ALG-007)", () => {
  const may = ["build_tenants/main/design", "build_tenants/main/tests", "build_tenants/main/code", "specification/requirements"]

  it("a ticket that names no path and no requirement, with a check whose command names the test file it runs, gives that file; with no such check, nothing is known and no file of the asset is named", () => {
    const words = "Add an option --name to the existing hello command, and cover it in the existing tests."
    expect(wanted({ may, ticket: words, commands: [["sh", "build_tenants/main/tests/run.sh"]], single: [], traced: [] }).paths).toEqual([{ path: "build_tenants/main/tests/run.sh", by: ["check"] }])
    const none = wanted({ may, ticket: words, commands: [], single: [], traced: [{ pattern: "REQ-[A-Z]+-[0-9]+", from: ["specification/requirements"] }] })
    expect(none).toEqual({ paths: [], names: [] })
    expect(startLines({ at: [], unfound: [] }, "build_tenants/main/design, build_tenants/main/tests and build_tenants/main/code")).toEqual(["- start: the file where the work starts is not known from the step's inputs; the asset is at build_tenants/main/design, build_tenants/main/tests and build_tenants/main/code."])
  })

  it("a path the last findings and a check's command both name is given once, with each that names it", () => {
    const w = wanted({ may, findings: "sh build_tenants/main/tests/run.sh exited with 0", commands: [["sh", "build_tenants/main/tests/run.sh"]], single: [], traced: [] })
    expect(w.paths).toEqual([{ path: "build_tenants/main/tests/run.sh", by: ["findings", "check"] }])
    expect(startLines({ at: w.paths, unfound: [] }, "the asset")).toEqual(["- start: build_tenants/main/tests/run.sh (the last findings name it and a check's command names it)."])
  })

  it("a path the ticket names outside what the session may open is not taken; a requirement name is looked for where the traced check reads from", () => {
    const w = wanted({ may, ticket: WITH_LINES.ticket, commands: [], single: [], traced: [{ pattern: "REQ-[A-Z]+-[0-9]+", from: ["specification/requirements"] }] })
    expect(w.paths).toEqual([{ path: "build_tenants/main/code/hello.sh", by: ["ticket"] }])
    expect(w.names).toEqual([{ name: "REQ-HELLO-001", in: ["specification/requirements"] }])
  })

  it("preserves explicit spaced and Unicode findings and rejects traversal in a check argument", () => {
    const w = wanted({ may: ["src"], findings: WITH_LINES.findings, commands: [["sh", "src/../outside", "src/tests.sh"]], single: [], traced: [] })
    expect(w.paths.map((p) => p.path)).toEqual(["src/read me.ts", "src/other file.ts", "src/résumé.ts", "src/tests.sh"])
  })

  it("the last findings name a path where it lies in what the session may open, and the asset's file where the whole asset is a single file", () => {
    const w = wanted({ may: [".ai-workspace/tickets/active/t.md"], findings: "build_tenants/main/tests/run.sh exited with 1", commands: [], single: [".ai-workspace/tickets/active/t.md"], traced: [] })
    expect(w.paths).toEqual([{ path: ".ai-workspace/tickets/active/t.md", by: ["asset"] }])
  })
})
