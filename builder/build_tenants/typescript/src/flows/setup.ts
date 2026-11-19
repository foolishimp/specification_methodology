/**
 * Set-up (REQ-FLOW-002): the user names a workspace, a name for the product
 * and a method release, and set-up asks for nothing else. It puts the
 * workspace under git, writes the definition file the method requires and has
 * the method's release manager install and verify that release, writes the
 * page that says how work is done, the settings, the governing graph and its
 * registry, and the product's commands in the agent instruction files; over a
 * system with no specification it writes a first ticket. Then it commits what
 * it wrote and adds to the event log.
 *
 * Every file is written only where there is none (C15), in its one written
 * form (C14). A file that was there is reported and left as it is; the agent
 * instruction files only gain the product's block. Run again, set-up changes
 * nothing but the event log.
 *
 * @uses C15 C14 C13 C1
 * @is REQ-FLOW-002
 */
import * as Effect from "effect/Effect"
import { list, literal, optional, record, text, write } from "../kit/lossless_encoding.js"
import { Files } from "../services/files.js"
import { Git, GitRefused } from "../services/git.js"
import type { Flow } from "../services/services.js"
import { committed } from "./commit.js"
import { note } from "./events.js"
import { writeTicket } from "./ticket.js"
import { at, defaultSettings, IGNORE, PLACES, SettingsShape, type Fault } from "./workspace.js"

/** A method release, by its exact identity. */
export interface Release {
  /** For example `stdo://releases/v3.1.0-rc.2/`. */
  readonly uri: string
  readonly manifest: string
}

export interface SetUp {
  /** The paths it wrote. */
  readonly wrote: readonly string[]
  /** The paths it found there and left as they were. */
  readonly there: readonly string[]
  /** What the method's release manager said, or why it refused. */
  readonly method: { readonly installed: string } | { readonly refused: string }
  /** The first ticket, over an existing system with no specification. */
  readonly ticket?: string
}

const Ref = record({ basis: text, uri: text })
const DefinitionShape = record({
  $schema: text,
  kind: literal("stdo.product-definition"),
  product: record({ definition_id: text, name: text, source_project: text, bounded_context: record({ id: text, definition: text }) }),
  constitution: record({
    stdo: record({ source: record({ repository: text }), selector: text, basis: record({ uri: text, manifest_sha256: text }) }),
    additional_authorities: list(text),
    entrypoints: list(Ref),
    agent_bootstrap: record({ entrypoint: text, targets: list(text) })
  }),
  local_constitution: record({ axioms: list(text), overrides: list(text), disambiguations: list(text) }),
  reference_frame_bases: list(record({ uri: text, authority: list(text), applies_to: list(text) })),
  what: record({ intent: text, product: text, specification: list(text) }),
  how: record({ common: list(text), build_tenants: list(record({ id: text, root: text, design: list(text), implementation: list(text) })) }),
  ticketing: record({
    goals: text,
    tickets: record({ root: text, lanes: record({ backlog: text, active: text, completed: text }) }),
    comments: record({ root: text }),
    sprints: optional(record({ root: text }))
  }),
  composition: list(text)
})

/** The label of a product's name: its letters and digits, the rest joined by `_`. */
export const labelOf = (name: string): string =>
  name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w !== "").join("_") || "product"

/** `system`: over an existing system, the places where its files already are, from the workspace's own folder. */
const definitionOf = (name: string, label: string, release: Release, system: readonly string[] | undefined) => {
  const id = `urn:stdo:product-definition:${label.replaceAll("_", "-")}`
  const urn = label.replaceAll("_", "-")
  const line = /v(\d+\.\d+\.\d+)/.exec(release.uri)?.[1] ?? "0.0.0"
  return write(DefinitionShape, {
    $schema: `${release.uri}standards/schemas/product-definition.schema.json`,
    kind: "stdo.product-definition",
    product: { definition_id: id, name, source_project: "./", bounded_context: { id: `urn:${urn}:bounded-context:main`, definition: "./specification/PRODUCT.md" } },
    constitution: {
      stdo: {
        source: { repository: "https://github.com/foolishimp/specification_methodology.git" },
        selector: `stdo://channels/${line}`,
        basis: { uri: release.uri, manifest_sha256: release.manifest }
      },
      additional_authorities: ["./specification/INTENT.md", "./specification/PRODUCT.md"],
      entrypoints: [
        { basis: "#/constitution/stdo/basis", uri: "standards/frames/bootstrap.md" },
        { basis: "#/constitution/stdo/basis", uri: "standards/SPEC_METHOD.md" },
        { basis: "#/constitution/stdo/basis", uri: "standards/REFERENCE_FRAME.md" }
      ],
      agent_bootstrap: { entrypoint: "#/constitution/entrypoints/0", targets: PLACES.agentFiles.map((f) => `./${f}`) }
    },
    local_constitution: { axioms: [], overrides: [], disambiguations: [] },
    reference_frame_bases: [{ uri: `./${PLACES.frame}`, authority: ["./specification/PRODUCT.md"], applies_to: [id] }],
    what: { intent: "./specification/INTENT.md", product: "./specification/PRODUCT.md", specification: ["./specification/requirements/"] },
    how: {
      common: [],
      build_tenants: [{
        id: `urn:${urn}:build-tenant:main`,
        root: system === undefined ? "./build_tenants/main/" : "./",
        design: ["./build_tenants/main/design/"],
        implementation: system === undefined ? ["./build_tenants/main/"] : system.map((place) => `./${place}`)
      }]
    },
    ticketing: {
      goals: "./specification/GOALS.md",
      tickets: {
        root: "./.ai-workspace/tickets/",
        lanes: { backlog: `./${PLACES.lanes.backlog}/`, active: `./${PLACES.lanes.active}/`, completed: `./${PLACES.lanes.done}/` }
      },
      comments: { root: "./.ai-workspace/comments/" }
    },
    composition: []
  })
}

const FRAME = `# How work on this product is done and accepted

Work on this product is done by STDO Builder, under the governing graph at
\`${PLACES.graph}\` and its registry at \`${PLACES.registry}\`. The graph fixes
where the agent can be in the work and where it can go next. A vector is closed
when its checks pass against the workspace as it is now. Where the graph calls
for a decision, the user makes it with the product's command for an answer.

The framework's own record is its event log, at \`${PLACES.log}\`, outside the
history. It records the framework's events and is never proof of the work.
`

const START = "<!-- STDO_BUILDER_START -->"
const END = "<!-- STDO_BUILDER_END -->"
const BLOCK = `${START}
## STDO Builder

This product is built under STDO Builder. Its commands, given in this folder:

- Write a ticket: \`stdo-builder ticket . "<what you want, in your words>"\`
- Start a run: \`stdo-builder run .\`
- Give an answer: \`stdo-builder answer . yes\`, or \`stdo-builder answer . no --reason "<why>"\`
- Show where the work stands: \`stdo-builder show .\`
- List the registry: \`stdo-builder registry .\`
${END}
`

const FIRST_TICKET = "Write the intent and the product definition of the system that is here, as it is, for the user to accept.\n"

/** Sets up a governed product at `root`. `graph` and `registry` are the written forms of the governing graph to put in place. */
export const setUp = (root: string, name: string, release: Release, graph: string, registry: string): Flow<SetUp, Fault> =>
  Effect.gen(function*() {
    const files = yield* Files
    const git = yield* Git
    const before = (yield* files.list(root)).filter((f) => f !== ".git")
    if (!(yield* git.isRepository(root))) yield* git.makeRepository(root, "main")
    const line = yield* git.currentLine(root)
    if (line === undefined) return yield* Effect.fail(new GitRefused(root, "the workspace's own folder is on no line of work; check one out there first"))

    const wrote: string[] = []
    const there: string[] = []
    const put = (path: string, written: string) =>
      files.create(at(root, path), written).pipe(Effect.map((got) => (got === "written" ? wrote : there).push(path)))

    const label = labelOf(name)
    const definition = `stdo_${label}.json`
    // An existing system: files were there, none of them a specification or this product's definition file.
    const hasSpecification = (yield* files.exists(at(root, "specification/INTENT.md"))) || (yield* files.exists(at(root, "specification/PRODUCT.md")))
    const existing = before.length > 0 && !before.includes(definition) && !hasSpecification
    // Over an existing system, the definition file names the places where its files already are (REQ-FLOW-002):
    // each file and folder at the top that holds a file git does not ignore, but the agent instruction files.
    const held = existing ? new Set((yield* git.listed(root, line)).read.map((path) => path.split("/")[0])) : undefined
    const system = held === undefined ? undefined : before.filter((f) => held.has(f) && !(PLACES.agentFiles as readonly string[]).includes(f))
    yield* put(definition, definitionOf(name, label, release, system))
    const method = yield* files.installMethod(at(root, definition), root)
    yield* put(PLACES.frame, FRAME)
    yield* put(PLACES.settings, write(SettingsShape, defaultSettings(definition)))
    yield* put(PLACES.ignore, IGNORE)
    yield* put(PLACES.graph, graph)
    yield* put(PLACES.registry, registry)
    for (const file of PLACES.agentFiles) {
      const now = yield* files.read(at(root, file))
      if (now === undefined) yield* put(file, BLOCK)
      else if (now.includes(START)) there.push(file)
      else {
        yield* files.write(at(root, file), `${now}${now.endsWith("\n") ? "" : "\n"}\n${BLOCK}`)
        wrote.push(file)
      }
    }
    let ticket: string | undefined
    if (existing) {
      const got = yield* writeTicket(root, FIRST_TICKET)
      if ("written" in got) {
        ticket = got.written
        wrote.push(`${PLACES.lanes.backlog}/${got.written}.md`)
      }
    }
    const commit = wrote.length === 0 ? undefined : yield* committed({ root, folder: root, line }, `set up ${name} under STDO Builder`, { paths: wrote })
    yield* note(root, { event: "set-up", files: wrote, ...(commit === undefined ? {} : { commit }), why: "refused" in method ? `the method release was not installed: ${method.refused}` : `the method release ${release.uri} is installed and verified` })
    if (commit !== undefined) yield* note(root, { event: "commit made", commit, why: "set-up" })
    return { wrote, there, method, ...(ticket === undefined ? {} : { ticket }) }
  })
