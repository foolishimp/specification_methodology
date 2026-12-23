/**
 * T-039 v1. Decisions over finite observations. This module has no ambient
 * state and is also installed with the standalone Skill. Commands cannot
 * provide their own authority, alternative set or host capability.
 *
 * @uses C8
 * @is REQ-ALG-007 REQ-FLOW-005 REQ-PARAM-003
 */
import { envelope, exact, fields, fit, hold, natural } from "../graph/envelope.js";
// Inspect only the command. Do not read settings files, select profiles or
// decide which of two sources a client would prefer.
function competingSettings(program, argv) {
    if (program === "claude")
        return argv.some(a => /^--(settings|setting-sources|fallback-model|agent|agents)(=|$)/.test(a));
    return argv.some((a, i) => {
        if (/^(--profile(=|$)|-p)/.test(a))
            return true;
        const separate = a === "-c" || a === "--config";
        const value = separate ? argv[i + 1] ?? "" : a.match(/^(?:--config=|-c=?)(.+)$/s)?.[1];
        if (value === undefined)
            return false;
        // Allow other plain keys (e.g. agents.enabled). Only the separate,
        // canonical effort assignment is consumed by the choice check below.
        const key = value.match(/^[ \t]*([\w.-]+)[ \t]*=/)?.[1];
        if (!key || /[\r\n]/.test(value) || key === "model" || key === "profile")
            return true;
        return key === "model_reasoning_effort" && !(separate && value.startsWith("model_reasoning_effort="));
    });
}
// For a real command neither installed host has yet demonstrated control of
// complete active input on every request. Never infer it from a caller flag.
export function commandStop(frame, argv) {
    if (!fields(frame) || !envelope(frame.envelope))
        return hold("missing-or-invalid-envelope");
    if (!natural(frame.revision) || !frame.revision || typeof frame.name !== "string" || !frame.name.trim())
        return hold("invalid-frame");
    // A prompt after the option terminator cannot supply a choice.
    const end = argv.indexOf("--");
    if (end !== -1)
        argv = argv.slice(0, end);
    if (argv.some(a => ["resume", "fork", "--resume", "--continue", "--fork-session"].includes(a.split("=")[0] ?? "")))
        return hold("fresh-session-required");
    const program = argv[0]?.split("/").at(-1);
    if (program !== "claude" && program !== "codex")
        return hold("unverified-command");
    // Claude uses -c to continue. Codex uses it to set the effort.
    if (program === "claude" && argv.some(a => /^-(c|r)(=|$)/.test(a)))
        return hold("fresh-session-required");
    if (competingSettings(program, argv))
        return hold("conflicting-command-settings");
    // Model identity may come from the client. Effort must come from the
    // assignment or explicit configuration, never from an ambient profile.
    const required = frame.envelope.models?.[program];
    const models = argv.filter(a => a === "--model" || (program === "codex" && a === "-m"));
    const model = models[0] === undefined ? undefined : argv[argv.indexOf(models[0]) + 1];
    if ((required !== undefined && !models.length) ||
        (models.length && !model?.match(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/)))
        return hold("explicit-model-required");
    if (models.length > 1 || (required !== undefined && model !== required) ||
        argv.some(a => /^(--model=|-m.+|model\s*=|--config=model\s*=)/.test(a)))
        return hold("frame-model-mismatch");
    const efforts = program === "claude"
        ? argv.flatMap((a, i) => a === "--effort" ? [argv[i + 1]] : [])
        : argv.flatMap((a, i) => (a === "-c" || a === "--config") && argv[i + 1]?.startsWith("model_reasoning_effort=")
            ? [argv[i + 1]?.match(/^model_reasoning_effort="([a-z]+)"$/)?.[1]] : []);
    if (efforts.length > 1 || argv.some(a => /^(--effort=|--config=model_reasoning_effort=)/.test(a)) ||
        (efforts.length && !efforts[0]?.match(/^(low|medium|high|xhigh|max)$/)) ||
        (frame.envelope.effort !== undefined && efforts[0] !== frame.envelope.effort))
        return hold("explicit-frame-effort-required");
    if (!efforts.length)
        return hold("effort-choice-required");
    return hold("whole-request-control-unverified");
}
// Closed private catalogue T-039/1. The operator supplies the selected
// grant separately from the proposal. A printed plan carries no authority.
const context = ["basis", "authority", "frame", "command", "evidence", "target", "expected"];
function isPlan(x) {
    if (!fields(x) || !exact(x, ["work", "attempt", "effect", "limit"]) ||
        !natural(x.work) || !natural(x.attempt) || !natural(x.limit))
        return false;
    const e = x.effect;
    return fields(e) && exact(e, context) && context.every(k => typeof e[k] === "string" && !!e[k].trim()) &&
        (e.command === "replace-exact" || e.command === "offline-response" || e.command === "offline-coordinate");
}
function samePlan(x, p) {
    return isPlan(x) && x.work === p.work && x.attempt === p.attempt && x.limit === p.limit &&
        context.every(k => x.effect[k] === p.effect[k]);
}
export function operatorAdmission(route, grant, x) {
    if (!fields(x) || !exact(x, ["need", "proposal", "observed", "measured"]) ||
        (x.proposal !== null && typeof x.proposal !== "string"))
        return hold("invalid-input");
    // A proposal cannot narrow the table or overrule required independence.
    switch (x.need) {
        case "independent-review": return hold("independent-assessment-required");
        case "reserved": return hold("owner-decision-required");
        case "exact-change":
        case "local-protocol":
        case "local-coordinate": break;
        default: return hold("unresolved-obligation");
    }
    if (!isPlan(grant))
        return hold("invalid-plan");
    if (!samePlan(x.observed, grant))
        return hold("stale-or-different-facts");
    const command = x.need === "exact-change" ? "replace-exact"
        : x.need === "local-coordinate" ? "offline-coordinate" : "offline-response";
    if (grant.effect.command !== command)
        return hold("wrong-effect");
    if (command === "offline-response" && route !== "builder")
        return hold("builder-required");
    const units = command === "replace-exact" ? 1 : x.measured;
    if (!natural(units) || units === 0 || units > grant.limit)
        return hold("insufficient-allowance");
    return { kind: "checked", judgment: "satisfied", plan: grant };
}
// The selected Executive frame is a coordination relation. Its owner
// resolves authority and current facts outside the requesting actor.
const coordinates = ["work", "actor", "productDefinition", "method", "frame", "mandate", "outcome", "authority",
    "checkpoint", "subject", "evidence", "capability", "route", "workspace"];
export function executive(route, grant, q) {
    if (!fields(grant) || !exact(grant, [...coordinates, "maxInputTokens"]) ||
        !coordinates.every(k => typeof grant[k] === "string" && !!grant[k].trim()) ||
        !natural(grant.maxInputTokens) || grant.maxInputTokens === 0)
        return hold("missing-executive-grant");
    if (!fields(q) || !exact(q, ["event", "current", "action", "inputTokens"]) ||
        !["entry", "resume", "return", "continue"].some(k => q.event === k))
        return hold("invalid-intake");
    if (q.action !== "coordinate")
        return hold("requires-separate-activation");
    const current = q.current;
    if (route !== grant.route || !fields(current) || !exact(current, coordinates) ||
        !coordinates.every(k => current[k] === grant[k]))
        return hold("executive-reentry-required");
    if (!natural(q.inputTokens) || q.inputTokens === 0)
        return hold("executive-fit-unknown");
    return fit(grant.maxInputTokens, q.inputTokens, q.inputTokens);
}
// This read-only comparison grants neither settlement nor retry.
function reconcile(plan, observation) {
    if (!isPlan(plan))
        return hold("invalid-plan");
    if (observation === null)
        return { kind: "checked", judgment: "indeterminate" };
    if (!fields(observation) || !exact(observation, ["starts", "reported", "actual", "used"]) ||
        !Array.isArray(observation.starts) || typeof observation.reported !== "string" ||
        typeof observation.actual !== "string" || !natural(observation.used))
        return hold("invalid-observation");
    const corresponds = observation.starts.length === 1 && samePlan(observation.starts[0], plan) &&
        observation.reported === observation.actual && observation.actual === plan.effect.expected &&
        observation.used > 0 && observation.used <= plan.limit;
    return { kind: "checked", judgment: corresponds ? "satisfied" : "falsified" };
}
// JSON readers keep the last of two equal field names. Compare the number
// of separators outside string literals with the number of decoded fields.
// The input here is a parsed JSON tree, so the traversal is finite.
export function question(route, source, decoded) {
    const separators = source.replace(/"(?:[^"\\]|\\.)*"/g, "").split(":").length - 1;
    const stack = [decoded];
    let keys = 0;
    while (stack.length) {
        const value = stack.pop();
        if (fields(value))
            keys += Object.keys(value).length;
        if (typeof value === "object" && value !== null) {
            for (const child of Object.values(value))
                stack.push(child);
        }
    }
    return keys === separators ? decide(route, decoded) : hold("duplicate-field");
}
// Closed catalogue for this build. The subject is the obligation, not a
// caller-supplied list of possible ways of discharging it.
export function decide(route, x) {
    if (!fields(x))
        return hold("invalid-question");
    switch (x.obligation) {
        case "executive":
        case "admit": return hold("operator-grant-required");
        case "token-fit":
            if (!exact(x, ["obligation", "envelope", "lowerTokens", "upperTokens"]) || !envelope(x.envelope))
                return hold("invalid-input");
            return fit(x.envelope.maxInputTokens, x.lowerTokens, x.upperTokens);
        case "reconcile":
            if (!exact(x, ["obligation", "plan", "observation"]))
                return hold("invalid-input");
            return reconcile(x.plan, x.observation);
        case "delegate":
            if (route !== "builder")
                return hold("builder-required");
            if (!exact(x, ["obligation", "frame", "argv"]) || !Array.isArray(x.argv) ||
                !x.argv.every(a => typeof a === "string"))
                return hold("invalid-input");
            return commandStop(x.frame, x.argv);
        default: return hold("unresolved-obligation");
    }
}
