/**
 * Frame allocation and comparison in its declared unit. A fit of supplied
 * material alone does not establish the boundary of a whole session.
 * @uses C8
 * @is REQ-GRAPH-002 REQ-PARAM-003
 */
import { firstMatch } from "../kit/first_match.js";
export const hold = (cause) => ({ kind: "hold", cause });
export const natural = (x) => typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
export const fields = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
export const exact = (x, keys) => Object.keys(x).length === keys.length && keys.every(k => Object.hasOwn(x, k));
export function envelope(x) {
    if (!fields(x))
        return false;
    const keys = ["tier", "maxInputTokens"];
    if (Object.hasOwn(x, "effort")) {
        keys.push("effort");
        if (!["low", "medium", "high", "xhigh", "max"].some(value => value === x.effort))
            return false;
    }
    if (Object.hasOwn(x, "models")) {
        keys.push("models");
        const m = x.models;
        if (!fields(m) || !Object.keys(m).length ||
            !Object.keys(m).every(k => k === "codex" || k === "claude") ||
            !Object.values(m).every(id => typeof id === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(id)))
            return false;
    }
    return exact(x, keys) &&
        (x.tier === "routine" || x.tier === "complex" || x.tier === "evaluation") &&
        natural(x.maxInputTokens) && x.maxInputTokens > 0;
}
// These are responses to bounded questions, never authorisation to launch.
// An upper end of null means unknown. Bytes are outside this domain.
export function fit(capacity, lower, upper) {
    if (!natural(capacity) || capacity === 0 || !natural(lower) ||
        (upper !== null && (!natural(upper) || upper < lower)))
        return hold("invalid-token-range");
    return firstMatch([
        { holds: n => lower > n, gives: () => ({ kind: "checked", judgment: "falsified" }) },
        { holds: n => upper !== null && upper <= n, gives: () => ({ kind: "checked", judgment: "satisfied" }) }
    ], capacity, () => ({ kind: "checked", judgment: "indeterminate" }));
}
