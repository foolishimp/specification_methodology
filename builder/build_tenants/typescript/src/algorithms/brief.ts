/**
 * `brief`: what a session is given for a step, by name and by path only: the
 * activation packet of the reference frame the vector declares for that kind
 * of session (D88). It holds the minimum of the method's REFERENCE_FRAME
 * standard, section 11: the frame and its closed result, the subject and the
 * basis, the attention surface, the actor's authority and territory, the
 * evidence and relations, and the conditions to stop. Nothing in it is a line
 * of an asset; what it takes from the graph, such as a check's form, is the
 * graph's. Tickets are named by lane, so it does not grow with tickets done.
 *
 * Both kinds of packet say whether the ticket was confirmed as small work:
 * placed as small, with the user's answer of yes on the placing standing
 * (REQ-FLOW-004). For small work they say that the asset is to cover what the
 * ticket asks and no more, and that it is judged on that alone.
 *
 * @uses C2 C4 C5 C6 H1 H3 H6
 * @is REQ-ALG-007
 */
import { withPaths } from "../kit/path_in_command.js"
import { covers } from "../kit/place_containment.js"
import { holdsWhiteSpace } from "../kit/white_space.js"
import { ATTEMPTS, MINUTES, pathsOf, type Check, type Frame, type Run, type Vector } from "../graph/terms.js"
import { nodesOf, vectorsOf } from "../graph/walk.js"
import { factsOf, TICKET, type Snapshot } from "./facts.js"
import { changed } from "./open.js"
import { ENTERS, entryOf, standing } from "./passes.js"
import { guarded, type FrameworkPlaces } from "./trespass.js"
import type { WellFormed } from "./well_formed.js"

/** The method release the definition file selects: its identity, and where the method keeps it installed, where that is known (D89). */
export interface Release {
  readonly uri: string
  readonly manifest: string
  readonly path?: string
}

/** What a packet is bound to beside the graph and the workspace: the framework's places, the method release and the limits the settings set on a run. */
export interface Basis {
  readonly places: FrameworkPlaces
  readonly release?: Release
  readonly limits?: { readonly sessions?: number; readonly minutes?: number }
}

export interface Asset {
  readonly name: string
  readonly place: string
  readonly changed?: true
}

/** A check in its exact form: its name, and when it says yes. */
export interface CheckForm {
  readonly name: string
  readonly yes: string
}

interface Shared {
  readonly vector: string
  /** The frame the vector declares for this kind of session, where it declares one. */
  readonly frame?: Frame
  /** The ticket was confirmed as small work. */
  readonly small: boolean
  /** The branch's ticket, the only ticket a brief names. */
  readonly ticket?: Asset
  readonly basis: Basis
  /** The places the session must not change (REQ-ALG-008). */
  readonly guarded: readonly string[]
  /** Who decides on the asset, in words. */
  readonly decision: string
  readonly minutes: number
}

export interface WorkBrief extends Shared {
  readonly kind: "work"
  readonly produce: Asset
  readonly needs: readonly Asset[]
  readonly result: readonly string[]
  readonly checks: readonly CheckForm[]
  /** Where what the checks last found is kept. */
  readonly found?: string
  /** Where the user's answer of no, with its reason, is kept. */
  readonly answer?: string
  /** The assets an evaluating session judges the asset against, where the vector declares an evaluation. */
  readonly judgedAgainst?: readonly string[]
  /** The session may change the branch's ticket: it is the first vector's asset. */
  readonly ownTicket: boolean
  readonly attempts: number
}

export interface EvaluationBrief extends Shared {
  readonly kind: "evaluation"
  readonly judge: Asset
  readonly against: readonly Asset[]
  readonly findings: string
  readonly verdict: string
}

export type Brief = WorkBrief | EvaluationBrief

/** A word of a command as a user would type it: quoted where it holds white space. */
const shown = (word: string): string => (holdsWhiteSpace(word) ? `"${word}"` : word)

/** When a check says yes, in words, from what the graph declares of it and the paths of the assets. */
function yesWhen(run: Run, own: string, places: ReadonlyMap<string, readonly string[]>): string {
  const at = (name: string): string => (places.get(name) ?? [name]).join(", ")
  switch (run.kind) {
    case "exists":
      return `${own} holds a file`
    case "command":
      return `\`${withPaths(run.argv, places).map(shown).join(" ")}\` exits with 0, run in this folder`
    case "ticket_field": {
      const holds = run.is !== undefined ? `is ${run.is}` : run.is_not !== undefined ? `is not ${run.is_not}, or is not given` : "is given"
      return `the ticket's field ${run.field}, read from a line "- ${run.field}: value", ${holds}`
    }
    case "ticket_kept":
      return "every line the user wrote in the ticket, as main holds it, is still in it"
    case "traced": {
      const others = run.others === undefined || run.others.length === 0
        ? ""
        : `; the names of the families ${run.others.join(", ")} in ${at(run.into)} are another product's, and are left out`
      return `every name matching \`${run.pattern}\` that ${at(run.from)} states is named in ${at(run.into)}, unless the section that states it says \`${run.deferred}\`; and ${at(run.into)} names none that ${at(run.from)} does not state${others}`
    }
  }
}

/** The brief, or undefined for an evaluating session on a vector that declares no evaluation. */
export function brief(graph: WellFormed, vector: Vector, kind: "work" | "evaluation", snapshot: Snapshot, basis: Basis): Brief | undefined {
  const paths = new Map(nodesOf(graph.graph, graph.registry).map((n) => [n.name, pathsOf(n)]))
  const ticket = snapshot.ticket === "simplest" ? undefined : snapshot.ticket
  const assetOf = (name: string, isChanged = false): Asset => {
    const place = name === TICKET ? (ticket?.path ?? "") : (paths.get(name) ?? []).join(", ")
    return isChanged ? { name, place, changed: true } : { name, place }
  }
  const produced = vector.first === true ? TICKET : (vector.produces ?? TICKET)
  const vectors = vectorsOf(graph.graph, graph.registry)
  // Confirmed as small work: placed as small, and the user's answer of yes on the placing stands.
  const placing = vectors.find((v) => v.first === true)
  const small = ticket?.small === true && placing !== undefined && standing(factsOf(snapshot, placing.name).answer, placing, snapshot)?.says === "yes"
  const differs = new Set(changed(vector, snapshot))
  const own = assetOf(produced).place
  const when = vector.decision?.when
  const shared = {
    vector: vector.name,
    small,
    basis,
    decision: vector.decision === undefined
      ? "none by the user"
      : `${when === undefined ? "" : `where ${yesWhen(when.run, own, paths)}, `}the user says yes or no to ${produced} once its checks pass${vector.evaluation === undefined ? "" : " and its verdict says yes"}`,
    minutes: vector.minutes ?? MINUTES
  }
  const fenced = guarded(graph, vector, kind, basis.places)
  const protectedPlaces = fenced.fixed.filter((place) => !fenced.free.some((free) => covers(free, place)))
  if (kind === "evaluation") {
    const evaluation = vector.evaluation
    if (evaluation === undefined) return undefined
    const frame = vector.frames?.evaluation
    return {
      kind,
      ...shared,
      ...(frame === undefined ? {} : { frame }),
      ...(ticket === undefined ? {} : { ticket: assetOf(TICKET) }),
      guarded: protectedPlaces,
      judge: assetOf(produced),
      against: evaluation.against.map((name) => assetOf(name)),
      findings: evaluation.findings,
      verdict: evaluation.verdict
    }
  }
  const facts = factsOf(snapshot, vector.name)
  const frame = vector.frames?.work
  // The first vector has one outcome beside its declared checks: the node its ticket enters at (REQ-FLOW-004).
  const enters: readonly Check[] = vector.first === true
    ? [{ name: ENTERS, run: { kind: "ticket_field", field: "enters" } }]
    : []
  const allowed = [...new Set(vectors.flatMap((v) => (v.produces === undefined ? [] : [v.produces])))].filter((node) => entryOf(vectors, node).result === "yes")
  return {
    kind,
    ...shared,
    ...(frame === undefined ? {} : { frame }),
    ...(ticket === undefined ? {} : { ticket: assetOf(TICKET, differs.has(TICKET)) }),
    guarded: protectedPlaces,
    produce: assetOf(produced),
    needs: vector.needs.map((name) => assetOf(name, differs.has(name))),
    result: vector.result,
    checks: [
      ...vector.checks.map((c) => ({ name: c.name, yes: yesWhen(c.run, own, paths) })),
      ...enters.map((c) => ({ name: c.name, yes: `the ticket's field enters names one of ${allowed.join(", ")}` }))
    ],
    ...(facts.found === undefined ? {} : { found: facts.found }),
    ...(facts.answer?.says === "no" && facts.answer.at !== undefined ? { answer: facts.answer.at } : {}),
    ...(vector.evaluation === undefined ? {} : { judgedAgainst: vector.evaluation.against }),
    ownTicket: vector.first === true,
    attempts: vector.attempts ?? ATTEMPTS
  }
}

/** What a brief says of small work: whether the ticket was confirmed as such, and for small work what the asset is to cover. */
export const SMALL = "- work: confirmed as small work. The asset is to cover what the ticket asks and no more, and it is judged on that alone."
export const NOT_SMALL = "- work: not confirmed as small work."

/** Names joined as a person writes a list: "a, b and c". */
const listed = (names: readonly string[]): string =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1] ?? ""}`

/** The brief as the lines a session reads: Markdown, under the six headings of the method's minimal activation binding. */
export function lines(b: Brief): readonly string[] {
  const asset = (a: Asset): string => `${a.name} at ${a.place}${a.changed === true ? " (changed)" : ""}`
  const { places, release, limits } = b.basis
  const work = b.kind === "work" ? b : undefined
  const frame = b.frame === undefined ? "- frame: none declared in the graph for this session." : `- frame: ${b.frame.name}, revision ${b.frame.revision}.`
  const ticket = b.ticket === undefined ? [] : [`- ticket: ${b.ticket.place}${b.ticket.changed === true ? " (changed)" : ""}`]
  const basis = [
    `- definition: ${places.definition}`,
    release === undefined
      ? "- method release: none named in the definition file."
      : `- method release: ${release.uri}, manifest sha256 ${release.manifest}${release.path === undefined ? "" : `, installed at ${release.path}`}`,
    ...(b.frame?.method ?? []).map((m) => `- method term ${m.term}: section "${m.section}" of ${m.file} in the method release.`)
  ]
  const limit = limits?.sessions !== undefined && limits.minutes !== undefined
    ? `at most ${limits.sessions} sessions and ${limits.minutes} minutes`
    : limits?.sessions !== undefined
    ? `at most ${limits.sessions} sessions`
    : limits?.minutes !== undefined
    ? `at most ${limits.minutes} minutes`
    : undefined
  const fenced = `- must not change: ${b.guarded.join(", ")}; nor the tickets in ${listed(places.lanes)} that were there at the start${work?.ownTicket === true ? ", but for the ticket above" : ""}.`
  const exclusions = `- do not read: the framework's installation, ${places.graph}, ${places.registry}, ${places.settings} and the event log; nor any of the method but the release named above.`
  const evidence = "- evidence: the files of this folder. The event log is no evidence."
  const run = limit === undefined ? "- run: the settings set no limit on a run." : `- run: ${limit}, as the settings set.`
  const backlog = places.lanes[0] ?? ""
  const small = b.small ? SMALL : NOT_SMALL
  if (b.kind === "evaluation") {
    return [
      `# Reference-Frame Activation: ${b.vector}, evaluating session`, "",
      "## Frame", frame,
      `- evaluation: judge ${b.judge.name} against ${listed(b.against.map((a) => a.name))}.`,
      `- verdict: write ${b.verdict} holding exactly {"verdict": "yes"}, {"verdict": "no"} or {"verdict": "cannot"}. Cannot says that this session cannot judge.`,
      `- findings: write why at ${b.findings}.`,
      "- return: the session ends, and the framework reads the verdict. It stands only for the content this session judged.",
      small, "",
      "## Subject And Basis", `- judge: ${asset(b.judge)}`, ...ticket, ...basis, "",
      "## Attention Surface", ...b.against.map((a) => `- against: ${asset(a)}`), exclusions, "",
      "## Actor And Authority", `- write: ${b.findings} and ${b.verdict}. Work in this folder only.`, fenced, `- decision: ${b.decision}.`, "",
      "## Evidence And Relations", evidence, "",
      "## Stop And Change", `- time: up to ${b.minutes} minutes.`, run, "- stop: where this session cannot judge, the verdict says cannot, and the findings say why."
    ]
  }
  return [
    `# Reference-Frame Activation: ${b.vector}, working session`, "",
    "## Frame", frame,
    `- evaluation: the checks below judge what this session leaves at ${b.produce.name}. Each says yes, no, or cannot where it cannot be run.`,
    "- return: the session ends, and the framework runs the checks on what it left.",
    small, "",
    "## Subject And Basis", `- produce: ${asset(b.produce)}`, ...ticket, ...basis, "",
    "## Attention Surface",
    ...b.result.map((r) => `- result: ${r}`),
    ...b.needs.map((a) => `- need: ${asset(a)}`),
    ...(b.found === undefined ? [] : [`- last found: ${b.found}`]),
    ...(b.answer === undefined ? [] : [`- answer of no: ${b.answer}`]),
    exclusions, "",
    "## Actor And Authority",
    `- write: ${b.produce.place}. Work in this folder only.`,
    `- may add: a new ticket in ${backlog}.`,
    fenced,
    "- commits: the framework commits every file git does not ignore. What the work or its build leaves that is no part of the product, such as compiled output, is listed in the .gitignore at the top of this folder.",
    `- decision: ${b.decision}.`, "",
    "## Evidence And Relations",
    ...b.checks.map((c) => `- check "${c.name}": yes where ${c.yes}.`),
    ...(b.judgedAgainst === undefined ? [] : [`- judged: then an evaluating session judges ${b.produce.name} against ${listed(b.judgedAgainst)}.`]),
    evidence, "",
    "## Stop And Change",
    `- attempts: ${b.attempts}, each session of up to ${b.minutes} minutes.`,
    run,
    `- stop: where the work needs a change this session may not make, add a ticket to ${backlog} that says what and why, and stop.`
  ]
}
