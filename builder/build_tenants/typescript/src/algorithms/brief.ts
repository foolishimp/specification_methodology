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
 * Every packet but that of the session that inducts the ticket says that the
 * asset holds what the ticket's work needs and no part the ticket does not ask
 * for, and that such a part is a ground for no. The packet for inducting the
 * ticket lists the entries of the registry its term may name, the induction's
 * own among them, each with the nodes it writes, what it rests on and what it
 * is for, and gives the check of the term in its form, with the nodes each node
 * depends on. Where the run has reached
 * an induction entry of the term, it names that entry's stretch, and the term
 * is written in the entry's place; it names the ticket the user confirmed by
 * the identity git holds it under, so a session after a failed attempt reads
 * the confirmed term there (REQ-METHOD-006, REQ-ALG-007).
 *
 * Of the method, a packet admits only the sections its frame names, and gives
 * where the release is installed only then (D103, D104).
 *
 * Both give what the graph says the asset must be: the results each node it
 * writes declares (for the first vector, the ticket's, which it declares), its
 * checks and the checks of other vectors that take part and run or read a node
 * it writes, each once (D96, D98, D168). A working packet names the
 * findings of a verdict of no that stands (D95). The asset is every node the
 * vector writes, and what it rests on every node those depend on that it does
 * not write; an evaluation judges it against every node its verdict stands on
 * that the vector does not write (REQ-METHOD-006, D169).
 *
 * @uses C2 C4 C5 C6 H1 H3 H6
 * @is REQ-ALG-007 REQ-METHOD-006
 */
import { withPaths } from "../kit/path_in_command.js"
import { covers } from "../kit/place_containment.js"
import { holdsWhiteSpace } from "../kit/white_space.js"
import { listing, type Listed } from "../graph/registry.js"
import { ATTEMPTS, MINUTES, pathsOf, type Frame, type Run, type Vector } from "../graph/terms.js"
import { carries, nodesOf, vectorsOf } from "../graph/walk.js"
import { ASKED, factsOf, TICKET, type Snapshot } from "./facts.js"
import { takesPart } from "./next.js"
import { changed } from "./open.js"
import { against, recordAt, recordsOf, standsFor, TERM } from "./passes.js"
import { guarded, type FrameworkPlaces } from "./trespass.js"
import { placedOf, type WellFormed } from "./well_formed.js"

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

/** A check in its exact form: its name, and when it says yes; for a check of another vector, that vector's name (D96). */
export interface CheckForm {
  readonly name: string
  readonly yes: string
  readonly of?: string
}

interface Shared {
  readonly vector: string
  /** The frame the vector declares for this kind of session, where it declares one. */
  readonly frame?: Frame
  /** The branch's ticket, the only ticket a brief names. */
  readonly ticket?: Asset
  readonly basis: Basis
  /** The places the session may write, and those it must not change (REQ-ALG-008). */
  readonly write: readonly string[]
  readonly guarded: readonly string[]
  /** Who decides on the asset, in words. */
  readonly decision: string
  readonly minutes: number
  /** What the graph says the asset must be: the results of the nodes it writes, the vector's checks, and the checks of other vectors that run or read it (D96, D98, D168). */
  readonly result: readonly string[]
  readonly checks: readonly CheckForm[]
  readonly others: readonly CheckForm[]
}

export interface WorkBrief extends Shared {
  readonly kind: "work"
  /** The nodes the vector writes, or for the first vector the ticket. */
  readonly produce: readonly Asset[]
  /** What the asset rests on: the nodes those it writes depend on that it does not write. */
  readonly rests: readonly Asset[]
  /** Where what the checks last found is kept. */
  readonly found?: string
  /** Where the findings of a verdict of no that stands are kept (D95). */
  readonly findings?: string
  /** Where the user's answer of no, with its reason, is kept. */
  readonly answer?: string
  /** The assets an evaluating session judges the asset against, where the vector declares an evaluation. */
  readonly judgedAgainst?: readonly string[]
  /** The session may change the branch's ticket: it is the first vector's asset. */
  readonly ownTicket: boolean
  /** For the first vector: the entries of the registry the ticket's term may name, each with what it rests on (REQ-METHOD-006). */
  readonly registry?: readonly Listed[]
  /** For the first vector, where the run has reached an induction entry of the term: its stretch, to which the session is bound (REQ-METHOD-006). */
  readonly stretch?: { readonly enters: string; readonly ends: string }
  /** With a stretch: the identity git holds the ticket under as the user confirmed it, by which the session reads the confirmed term (REQ-ALG-007). */
  readonly confirmed?: string
  readonly attempts: number
}

export interface EvaluationBrief extends Shared {
  readonly kind: "evaluation"
  readonly judge: readonly Asset[]
  readonly against: readonly Asset[]
  readonly findings: string
  readonly verdict: string
}

export type Brief = WorkBrief | EvaluationBrief

/** A word of a command as a user would type it: quoted where it holds white space. */
const shown = (word: string): string => (holdsWhiteSpace(word) ? `"${word}"` : word)

/** When a check says yes, in words, from what the graph declares of it and the paths of the assets; `own`, the places of the nodes the vector writes. */
function yesWhen(run: Run, own: readonly string[], places: ReadonlyMap<string, readonly string[]>): string {
  const at = (name: string): string => (places.get(name) ?? [name]).join(", ")
  switch (run.kind) {
    case "exists":
      return own.length === 1 ? `${own.join("")} holds a file` : `each of ${listed(own)} holds a file`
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

/** The check runs or reads the asset: a command names its place, a `traced` check reads from it or into it, or a check of the ticket reads the ticket (D96). */
function reads(run: Run, asset: string): boolean {
  switch (run.kind) {
    case "command":
      return run.argv.some((word) => word.includes(`{${asset}}`))
    case "traced":
      return run.from === asset || run.into === asset
    case "ticket_field":
    case "ticket_kept":
      return asset === TICKET
    case "exists":
      return false
  }
}

/** The brief, or undefined for an evaluating session on a vector that declares no evaluation. */
export function brief(graph: WellFormed, vector: Vector, kind: "work" | "evaluation", snapshot: Snapshot, basis: Basis): Brief | undefined {
  const nodes = nodesOf(graph.graph, graph.registry)
  const paths = new Map(nodes.map((n) => [n.name, pathsOf(n)]))
  const ticket = snapshot.ticket === "simplest" ? undefined : snapshot.ticket
  const assetOf = (name: string, isChanged = false): Asset => {
    const place = name === TICKET ? (ticket?.path ?? "") : (paths.get(name) ?? []).join(", ")
    return isChanged ? { name, place, changed: true } : { name, place }
  }
  // What a vector writes: the nodes of its graph function; for the first vector, the ticket.
  const writes = (v: Vector): readonly string[] => (v.first === true ? [TICKET] : placedOf(graph, v).writes)
  const produced = writes(vector)
  const vectors = vectorsOf(graph.graph, graph.registry)
  const top = new Set(graph.graph.vectors)
  const differs = new Set(changed(graph, vector, snapshot))
  const own = produced.map((name) => assetOf(name).place)
  const placesOf = (v: Vector): readonly string[] => writes(v).map((name) => assetOf(name).place)
  const fenced = guarded(graph, vector, kind, basis.places)
  const kept = keptAt(recordsOf(graph, vector, "decision"), produced)
  const checks = vector.checks.map((c) => ({ name: c.name, yes: yesWhen(c.run, own, paths) }))
  // Two checks are alike where they have one name and say yes alike.
  const alike = (a: CheckForm, b: CheckForm): boolean => a.name === b.name && a.yes === b.yes
  const shared = {
    vector: vector.name,
    basis,
    guarded: fenced.fixed.filter((place) => !fenced.free.some((free) => covers(free, place))),
    decision: vector.decision === undefined
      ? "none by the user"
      : `the user says yes or no to ${listed(produced)} once its checks pass${vector.evaluation === undefined ? "" : " and its verdict says yes"}${kept === undefined ? "" : `; the answer is ${kept}`}`,
    minutes: vector.minutes ?? MINUTES,
    // What must be true of each node it writes is that node's; the ticket's, which no node declares, the first vector's (D168).
    result: vector.first === true ? (vector.result ?? []) : produced.flatMap((name) => nodes.find((n) => n.name === name)?.result ?? []),
    checks,
    // The checks of other vectors that take part and run or read a node this one writes, each in its form, with that vector's own places (D96);
    // none the vector itself declares, and each that two vectors declare alike once.
    others: vectors.filter((v) => v.name !== vector.name && takesPart(graph, v, snapshot, top.has(v))).flatMap((v) =>
      v.checks.filter((c) => produced.some((name) => reads(c.run, name))).map((c) => ({ name: c.name, yes: yesWhen(c.run, placesOf(v), paths), of: v.name })))
      .filter((c, i, all) => !checks.some((o) => alike(o, c)) && all.findIndex((o) => alike(o, c)) === i)
  }
  if (kind === "evaluation") {
    const evaluation = vector.evaluation
    if (evaluation === undefined) return undefined
    const frame = vector.frames?.evaluation
    return {
      kind,
      ...shared,
      ...(frame === undefined ? {} : { frame }),
      ...(ticket === undefined ? {} : { ticket: assetOf(TICKET) }),
      write: fenced.free,
      // The nodes it judges are those its verdict is recorded at (D164).
      judge: recordsOf(graph, vector, "evaluation").map((name) => assetOf(name)),
      against: against(graph, vector).map((name) => assetOf(name)),
      findings: evaluation.findings,
      verdict: evaluation.verdict
    }
  }
  const facts = factsOf(snapshot, vector.name)
  // A no the user gave, named by where it and its reason are kept, whether or not it stands; and the ticket the user confirmed, by its identity.
  const no = recordsOf(graph, vector, "decision").map((at) => recordAt(at, "decision", snapshot)).find((g) => g?.says === "no")
  const yes = vector.first === true ? recordAt(vector.name, "decision", snapshot) : undefined
  const confirmed = yes?.says === "yes" ? yes.on.get(TICKET) : undefined
  const frame = vector.frames?.work
  // The first vector has one outcome beside its declared checks: the ticket's term is well formed (REQ-METHOD-006). Where the run has
  // reached an induction entry of the term, the packet is bound to its stretch: the term written in its place obeys the law there.
  const inducts = carries(vector) ?? vector.name
  const stretch = ticket?.inducting
  const [enters, ends] = stretch === undefined ? ["the node the field enters names", "the node the field ends names"] : [stretch.enters, stretch.ends]
  // The edges the work is read by: each node with the nodes it depends on (REQ-GRAPH-003).
  const edges = nodes.filter((n) => (n.depends ?? []).length > 0).map((n) => `${n.name} on ${listed(n.depends ?? [])}`).join("; ")
  const composing = vector.first === true
    ? [{ name: TERM, yes: `the ticket's field term, read from a line "- term: value", is a reference to an entry of the registry listed here, or a sequence of such references, where a reference to ${inducts} is an induction entry that names its stretch, {"term": "reference", "name": "${inducts}", "enters": "<node>", "ends": "<node>"}, writes the work of that stretch, less than the work it lies in, and is never the term's first entry; ${stretch === undefined ? "" : `the term is the one the user confirmed with the induction entry over ${stretch.enters} to ${stretch.ends} alone replaced, and every other line of the ticket is as the user confirmed it; `}the term ${stretch === undefined ? "" : "in that entry's place "}composes: each entry rests on nodes an entry before it writes, or that are accepted as they now stand and written by no entry of the term, and no node is written twice; it writes exactly the work from ${enters} to ${ends}: those two nodes and every node that depends on the first and on which the second depends, where the nodes depend so: ${edges}; and the vector of its first entry declares an evaluation or a decision` }]
    : []
  return {
    kind,
    ...shared,
    ...(frame === undefined ? {} : { frame }),
    ...(ticket === undefined ? {} : { ticket: assetOf(TICKET, differs.has(ASKED)) }),
    write: [...own, ...fenced.free],
    produce: produced.map((name) => assetOf(name)),
    rests: placedOf(graph, vector).rests.map((name) => assetOf(name, differs.has(name))),
    checks: [...shared.checks, ...composing],
    ...(facts.found === undefined ? {} : { found: facts.found }),
    ...(vector.evaluation !== undefined && standsFor(graph, vector, "evaluation", snapshot)?.says === "no" ? { findings: vector.evaluation.findings } : {}),
    ...(no?.at === undefined ? {} : { answer: no.at }),
    ...(vector.evaluation === undefined ? {} : { judgedAgainst: against(graph, vector) }),
    ownTicket: vector.first === true,
    ...(vector.first === true ? { registry: listing(graph.registry, nodes) } : {}),
    ...(vector.first === true && stretch !== undefined ? { stretch } : {}),
    ...(vector.first === true && stretch !== undefined && confirmed !== undefined ? { confirmed } : {}),
    attempts: vector.attempts ?? ATTEMPTS
  }
}

/** What every packet but the induction's says the asset holds, and what is a ground for no (REQ-ALG-007). */
export const PROPORTION = "- work: the asset holds what the ticket's work needs and no part the ticket does not ask for; a part it does not ask for is a ground for no."

/** Names joined as a person writes a list: "a, b and c". */
export const listed = (names: readonly string[]): string =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1] ?? ""}`

/** Where the user's answer is kept, where that is not every node asked about: at the nodes a decision accepts, each for itself and the nodes it depends on (D164). */
export const keptAt = (at: readonly string[], asked: readonly string[]): string | undefined =>
  at.length === asked.length ? undefined : `kept at ${listed(at)}, for ${at.length === 1 ? "it and the nodes it depends" : "each and the nodes each depends"} on`

/** The brief as the lines a session reads: Markdown, under the six headings of the method's minimal activation binding. */
export function lines(b: Brief): readonly string[] {
  const asset = (a: Asset): string => `${a.name} at ${a.place}${a.changed === true ? " (changed)" : ""}`
  const own = b.kind === "work" ? b.produce : b.judge
  const named = listed(own.map((a) => a.name))
  const { places, release, limits } = b.basis
  const work = b.kind === "work" ? b : undefined
  const frame = b.frame === undefined ? "- frame: none declared in the graph for this session." : `- frame: ${b.frame.name}, revision ${b.frame.revision}.`
  const ticket = b.ticket === undefined ? [] : [`- ticket: ${b.ticket.place}${b.ticket.changed === true ? " (changed)" : ""}`]
  // A frame that names no term of the method gets the release by its identity alone (D104). Where it names terms
  // and the release could not be found on this machine, the packet says so and points to no section of it (D100).
  const terms = b.frame?.method ?? []
  const sections = release?.path === undefined ? [] : terms
  const basis = [
    `- definition: ${places.definition}`,
    release === undefined
      ? "- method release: none named in the definition file."
      : terms.length === 0
      ? `- method release: ${release.uri}, manifest sha256 ${release.manifest}.`
      : release.path === undefined
      ? `- method release: ${release.uri}, manifest sha256 ${release.manifest}. It could not be found on this machine, so judge by this packet alone.`
      : `- method release: ${release.uri}, manifest sha256 ${release.manifest}, installed at "${release.path}"`,
    ...sections.map((m) => `- method term ${m.term}: section "${m.section}" of ${m.file} in the method release.`)
  ]
  const results = b.result.map((r) => `- result: ${r}`)
  const checks = b.checks.map((c) => `- check "${c.name}": yes where ${c.yes}.`)
  // The checks of other vectors on this asset grow with the graph, so they are one line (D88, D96).
  const others = b.others.length === 0
    ? []
    : [`- checks of other vectors on ${named}: ${b.others.map((c) => `check "${c.name}" of ${c.of ?? ""}: yes where ${c.yes}.`).join(" ")}`]
  const write = `- write: ${listed(b.write)}. Work in this folder only.`
  const limit = limits?.sessions !== undefined && limits.minutes !== undefined
    ? `at most ${limits.sessions} sessions and ${limits.minutes} minutes`
    : limits?.sessions !== undefined
    ? `at most ${limits.sessions} sessions`
    : limits?.minutes !== undefined
    ? `at most ${limits.minutes} minutes`
    : undefined
  const fenced = `- must not change: ${b.guarded.join(", ")}; nor the tickets in ${listed(places.lanes)} that were there at the start${work?.ownTicket === true ? ", but for the ticket above" : ""}.`
  // Of the method, the packet admits the sections it names and nothing else (D103).
  const exclusions = `- do not read: the framework's installation, ${places.graph}, ${places.registry}, ${places.settings} and the event log; nor anything of the method${sections.length === 0 ? "" : " but the sections named in this packet"}.`
  const evidence = "- evidence: the files of this folder. The event log is no evidence."
  const run = limit === undefined ? "- run: the settings set no limit on a run." : `- run: ${limit}, as the settings set.`
  if (b.kind === "evaluation") {
    // What each verdict means, one line each (D98).
    return [
      `# Reference-Frame Activation: ${b.vector}, evaluating session`, "",
      "## Frame", frame,
      `- evaluation: judge ${named}${b.against.length === 0 ? "" : ` against ${listed(b.against.map((a) => a.name))}`}.`,
      `- verdict: write ${b.verdict} holding exactly {"verdict": "yes"}, {"verdict": "no"} or {"verdict": "cannot"}.`,
      `- yes means: ${named} ${own.length === 1 ? "is" : "are"} what the results below say ${own.length === 1 ? "it" : "they"} must be.`,
      `- no means: ${named} ${own.length === 1 ? "goes" : "go"} back to be written again, with the findings as the reason.`,
      "- cannot means: this session could not judge, and the findings say why. It stops the run for the user.",
      `- findings: write why at ${b.findings}.`,
      "- return: the session ends, and the framework reads the verdict. It stands only for the content this session judged.",
      PROPORTION, "",
      "## Subject And Basis", ...b.judge.map((a) => `- judge: ${asset(a)}`), ...ticket, ...basis, "",
      "## Attention Surface", ...results, ...b.against.map((a) => `- against: ${asset(a)}`), exclusions, "",
      "## Actor And Authority", write, fenced,
      "- may run: any command, in this folder. What a run leaves that git does not ignore counts as a change.",
      `- decision: ${b.decision}.`, "",
      "## Evidence And Relations", ...checks, ...others, evidence, "",
      "## Stop And Change", `- time: up to ${b.minutes} minutes.`, run, "- stop: where this session cannot judge, write cannot and stop."
    ]
  }
  return [
    `# Reference-Frame Activation: ${b.vector}, working session`, "",
    "## Frame", frame,
    `- evaluation: the checks below judge what this session leaves at ${named}. Each says yes, no, or cannot where it cannot be run.`,
    "- return: the session ends, and the framework runs the checks on what it left.",
    // The session that inducts the ticket chooses what its work is (REQ-METHOD-006).
    ...(b.ownTicket ? [] : [PROPORTION]), "",
    "## Subject And Basis", ...b.produce.map((a) => `- produce: ${asset(a)}`), ...ticket, ...basis, "",
    "## Attention Surface",
    ...results,
    ...b.rests.map((a) => `- rests on: ${asset(a)}`),
    // The registry grows with the graph, so it is one line (D88).
    ...(b.registry === undefined ? [] : [`- registry: ${b.registry.map((e) => `${e.name} (writes ${e.writes.length === 0 ? "no node" : listed(e.writes)}; rests on ${e.rests.length === 0 ? "nothing" : listed(e.rests)}): ${e.purpose}`).join(" ")}`]),
    // An induction bound to a stretch writes the term for it in the place of the entry the run has reached (REQ-METHOD-006).
    ...(b.stretch === undefined ? [] : [`- stretch: the run has reached the induction entry over ${b.stretch.enters} to ${b.stretch.ends} in the term the user confirmed. Write the term for the work from ${b.stretch.enters} to ${b.stretch.ends} in its place: the field term is that term with this entry alone replaced, and every other line of the ticket is as the user confirmed it.${b.confirmed === undefined ? "" : ` The ticket as the user confirmed it is the blob ${b.confirmed} in git: \`git cat-file blob ${b.confirmed}\`.`}`]),
    ...(b.found === undefined ? [] : [`- last found: ${b.found}`]),
    ...(b.findings === undefined ? [] : [`- findings of the verdict of no: ${b.findings}`]),
    ...(b.answer === undefined ? [] : [`- answer of no: ${b.answer}`]),
    exclusions, "",
    "## Actor And Authority",
    write,
    fenced,
    "- commits: the framework commits every file git does not ignore. What the work or its build leaves that is no part of the product, such as compiled output, is listed in the .gitignore at the top of this folder.",
    `- decision: ${b.decision}.`, "",
    "## Evidence And Relations",
    ...checks,
    ...others,
    ...(b.judgedAgainst === undefined ? [] : [`- judged: then an evaluating session judges ${named}${b.judgedAgainst.length === 0 ? "" : ` against ${listed(b.judgedAgainst)}`}.`]),
    evidence, "",
    "## Stop And Change",
    `- attempts: ${b.attempts}, each session of up to ${b.minutes} minutes.`,
    run,
    // What the session needs reaches the user through what it printed, which the framework keeps and names (D81, D97).
    `- stop: where the work needs a change this session may not make, say what change and why in what you print, and stop without writing ${listed(b.produce.map((a) => a.place))}.`
  ]
}
