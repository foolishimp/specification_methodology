# Inspect a proposal on the map

[T-015](../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md) applies the [shared canvas](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) to the [review](EXECUTIVE.md). A modeller deciding whether to correct a step can follow its sources before replying.

## Enter and return

**Open map** opens a read-only dialog from the selected step. From the whole proposal it opens the proposal model. The map and the inspector show the same selected item. Follow **informed by** into a source and inspect its named relationships, assumptions and evidence. **Models** shows the supplied revisions. **List** gives a non-spatial route. On a narrow screen jump directly to **Details**.

**Back** retraces visits, restoring the view and originating control. Closing returns focus to **Open map**. **Give feedback** retains the original step or whole proposal, even after visiting another model.

## Boundary

`ReviewMap({review, step})` receives the verified review and a zero-based step index, or −1 for the whole proposal. Reuse the matching view from the proposal trail. Start a separate empty navigation trail. Resolve only the supplied project members and models by exact pin and item. An unavailable link stays visible with its reason. Missing support still withholds the affected conclusion.

Use Projects’ map, item list, read-only inspector and pure navigation. The dialog handles focus, size, pointer capture and local view changes. Ignore other messages. It has no library, imports, persistence, starter registry or host commands. Closing or switching revisions discards the temporary view. A visit cannot alter a pending correction, start work or share feedback.

## Proof

Run `node --test tests/executive-review-map.mjs` after building. Check the [standalone and embedded surfaces](../tests/executive-review-map.mjs) with keyboard navigation, exact source and return focus, an absent revision, unrelated inputs and explicit feedback. Check that the map causes no storage write, request or handback. External host evaluation and owner acceptance remain open.

## Trace an inspection

[T-022](../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md) tries a separate **Trace** from the shared step and its source list. A modeller can follow evidence and ask “how did I get here?” in either review surface. Retain Map, Play and the original feedback target. The [paper examples](../../../examples/self-evolution/interaction-study.md) supply the negative cases.

**Ownership.** The review owns the verified packet and launch step. The typed [trace reducer](../code/executive/trace/trace.ts) owns visits, kept items, queue, cursor and branch. It uses Projects navigation over only the supplied revisions. The browser owns focus and presentation. The project MCP tool calls the same reducer without browser state. No live capability enters a trace.

```mermaid
classDiagram
  Review "1" --> "0..1" Trace : supplies origin
  Trace --> Project : projects visits
  Trace --> TraceEvent : replays prefixes
  Trace --> Choice : previews links
  Trace --> Trace : forks from a prefix
```

- **State.** Bind application ID, review digest and original step ID (or the proposal). A visit identifies the model, revision, item, direction and actual link used. Keep each occurrence and its return control. A title, current focus or shared target cannot identify that visit. Kept items belong to the trace independently of the visit stack.
- **Msg and Update.** Start with `begin(review, step)`. Use `choices` and `update` for named inspections. Only validated inspection events enter the ordered history. Back retraces a visit. Rewind rebuilds a prefix, including Keep. Trying another route from there creates a branch. Discarding the branch recovers the original. Returning to an old position never implies a retry.
- **Cmd and Sub.** Domain commands and external subscriptions are empty from initialisation through restore, refusal, replay and branch. Use the existing React review surface for local keyboard, focus and reduced motion handling. Present place text on explicit request. Keep files, project writes, outside handlers and Builder unavailable. Treat any unexpected command, even a deferred one, as failure.
- **View.** Direct list is the first route. Cinematic movement illustrates the same transition. Frames add no visits. Keep the path, evidence, unavailable targets, selected and kept identities legible on a narrow screen. Offer named keyboard controls, visible focus and textual feedback. Closing destroys the trace and returns focus to its launcher.

### Selection and recovery

1. Start at the chosen step or follow its exact source. Show the destination before queuing. Shift and a labelled control can append eligible inspections. Step through the preview in order. Recheck origin, link and target before each. Sibling choices keep their own origin. Limit the preview to eight choices. Cancel drops pending choices. Stop on ambiguity, stale identity or missing evidence without changing an unrelated selection.
2. `savePlace` returns portable JSON for deliberate copying. Treat it as untrusted data. Limit the text to 256 KiB, with at most 128 events per route and one optional branch. Validate both complete routes, including events after a paused cursor. Before applying a place, `openPlace` must validate its shape, review and original step, then replay supported events from the verified origin in isolation. Refuse invalid history without disturbing the current view. A place establishes no identity, permission or proof that a service acted.
3. In [project mode](MCP.md#read-only-project-trace), `multiverse_trace` requires the application and exact review. It can follow a step, a place or advertised route keys. Inspect only that review and return the current item, applicable sources, choices and a place. A failed read leaves the project and other histories untouched.

```mermaid
stateDiagram-v2
  [*] --> Inspect : verified origin
  Inspect --> Inspect : visit, keep, Back
  Inspect --> Preview : queue
  Preview --> Inspect : consume or cancel
  Inspect --> Earlier : rewind
  Earlier --> Branch : try another route
  Branch --> Earlier : discard
  Inspect --> Inspect : validate and replay place
  Inspect --> [*] : close
```

**Try to disprove it.** Start away from the target on each route. Compare exact steps, citations and empty domain commands for an upgrade and an oil adjustment. Reach the same ledger rule from two steps and check each return focus. Vary only Kept, replay with a bad link, then offer an otherwise valid place to a sibling review. Refuse the wrong subject. Closing must leave feedback addressed to the launching step. The [Lean rule](TRACE_POLICY.md) covers which operations the reducer admits under its assumptions. Host isolation, external authorisation, lost service replies and [wider UX evaluation](../../../contracts/ux/REVIEW.md#required-design-evidence) stay open.
