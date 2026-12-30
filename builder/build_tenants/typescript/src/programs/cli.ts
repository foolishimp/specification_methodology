#!/usr/bin/env node
/**
 * The command-line program (REQ-INTERFACE-001): it reads a command and its
 * inputs, passes them to the library, prints the words the library gives back
 * and exits with its exit code. It holds no check, no decision and no step of
 * a run. Its commands: set up, triage, write a ticket, run, answer, show, list the
 * registry, and record the release that builds the product (REQ-FLOW-010).
 * A command it does not know, or one not given what it needs, it ends with
 * the usage and the code 2.
 *
 * @uses C14
 * @is REQ-INTERFACE-001 REQ-FLOW-010
 */
import * as NodeRuntime from "@effect/platform-node/NodeRuntime"
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Effect from "effect/Effect"
import { Argument, CliError, Command, Flag } from "effect/cli"
import * as Library from "../library/library.js"

const workspace = Argument.String("workspace").pipe(Argument.withDescription("The workspace, by its path or file: URI"), Argument.withDefault("."))
const given = (value: string): string | undefined => (value === "" ? undefined : value)
// The command is not cut short by the runtime's own handling of a signal: the run binds its signals itself (REQ-FLOW-003, D214).
const say = (said: () => Promise<Library.Said<unknown>>) =>
  Effect.uninterruptible(Effect.promise(said)).pipe(Effect.flatMap((s) => Effect.sync(() => {
    console.log(s.words)
    process.exitCode = s.exitCode
  })))

const setup = Command.make("setup", {
  workspace,
  name: Flag.String("name").pipe(Flag.withDescription("A name for the product")),
  release: Flag.String("release").pipe(Flag.withDescription("The method release, by its URI"), Flag.withDefault(Library.RELEASE.uri)),
  manifest: Flag.String("manifest").pipe(Flag.withDescription("The sha256 of the release's manifest"), Flag.withDefault(Library.RELEASE.manifest)),
  context: Flag.String("context").pipe(Flag.withDescription("A context binding, by its path"), Flag.withDefault(""))
}, (c) => {
  const context = given(c.context)
  return say(() => Library.setup(c.workspace, { name: c.name, release: { uri: c.release, manifest: c.manifest }, ...(context === undefined ? {} : { context }) }))
})

const guide = Command.make("guide", {
  workspace,
  profile: Flag.String("profile").pipe(Flag.withDescription("sdlc, worldmodel or combined. Omit to list."), Flag.withDefault("")),
  request: Flag.String("request").pipe(Flag.withDescription("Workspace JSON request for new, inspect or maintain"), Flag.withDefault("")),
  at: Flag.String("at").pipe(Flag.withDescription("Authoritative time of this inspection"), Flag.withDefault("")),
  reader: Flag.String("reader").pipe(Flag.withDescription("Assigned reader"), Flag.withDefault("")),
  pin: Flag.String("pin").pipe(Flag.withDescription("Independent authority digest"), Flag.withDefault(""))
}, c => say(() => Library.guide(c.workspace, c)))

const triage = Command.make("triage", {
  workspace,
  find: Flag.String("find").pipe(Flag.withDescription("Find ticket references by path or text"), Flag.withDefault("")),
  words: Argument.String("words").pipe(Argument.withDescription("The intended outcome"))
}, c => say(() => Library.triage(c.workspace, c.words, c.find)))

const ticket = Command.make("ticket", {
  admission: Flag.String("admission").pipe(Flag.withDescription("The current decision from triage"), Flag.withDefault(undefined)),
  workspace,
  words: Argument.String("words").pipe(Argument.withDescription("What you want, in your words"))
}, (c) => say(() => Library.ticket(c.workspace, c.words, c.admission)))

const run = Command.make("run", {
  workspace,
  ticket: Flag.String("ticket").pipe(Flag.withDescription("The ticket to work on"), Flag.withDefault("")),
  standIn: Flag.String("stand-in").pipe(Flag.withDescription("A folder of the stand-in agent's fixtures"), Flag.withDefault(""))
}, (c) => {
  const ticket = given(c.ticket)
  const standIn = given(c.standIn)
  return say(() => Library.run(c.workspace, { ...(ticket === undefined ? {} : { ticket }), ...(standIn === undefined ? {} : { standIn }) }))
})

const answer = Command.make("answer", {
  workspace,
  says: Argument.Literals("answer", ["yes", "no"]),
  reason: Flag.String("reason").pipe(Flag.withDescription("Why, for an answer of no"), Flag.withDefault("")),
  ticket: Flag.String("ticket").pipe(Flag.withDescription("The ticket the answer is for"), Flag.withDefault("")),
  ruling: Flag.String("ruling").pipe(Flag.withDescription("A ruling that binds every later session of the ticket"), Flag.withDefault(""))
}, (c) => {
  const reason = given(c.reason)
  const ticket = given(c.ticket)
  const ruling = given(c.ruling)
  return say(() => Library.answer(c.workspace, c.says, { ...(reason === undefined ? {} : { reason }), ...(ticket === undefined ? {} : { ticket }), ...(ruling === undefined ? {} : { ruling }) }))
})

const show = Command.make("show", { workspace }, (c) => say(() => Library.show(c.workspace)))
const registry = Command.make("registry", { workspace }, (c) => say(() => Library.registry(c.workspace)))
const recordRelease = Command.make("record-release", { workspace }, (c) => say(() => Library.recordRelease(c.workspace)))

const program = Command.make("stdo-builder").pipe(Command.withSubcommands([setup, guide, triage, ticket, run, answer, show, registry, recordRelease]))

// A command that is not known, or is not given what it needs, has had the usage printed by the time it fails here; it ends with 2, the code the instructions give for it (REQ-INTERFACE-001, D251).
Command.run(program, { version: "0.0.0" }).pipe(
  Effect.catchIf(CliError.isCliError, () => Effect.sync(() => {
    process.exitCode = Library.NOT_GIVEN
  })),
  Effect.provide(NodeServices.layer),
  NodeRuntime.runMain
)
