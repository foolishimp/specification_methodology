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

## Finishing the task

The [interaction review](../../../contracts/ux/REVIEW.md#completing-an-interaction) applies to both workspaces. Begin with the intended outcome, rights and consequences. Trace every available choice forward to completion or a safe way out, including what happens after a return. In the read-only sidecar the person manages access to a file, a session and an evidence visit. They can leave each independently. Reviewing a project confers no authoring or deletion rights.

The [project launcher](../code/executive/sidecar/launcher.ts) owns the local choice. Its state separates the current verified project, a proposed replacement, the last file reference and a private invitation. Its pure update accepts user intentions and correlated outcomes. The browser interprets picker, read, pair and session changes. An obsolete result cannot open a project. The view offers the same choices by keyboard and pointer. A fresh invitation in this tab is an input, never an instruction to disclose a record. See [transport](MCP.md#local-sidecar).

Apply the installed DESIGN_MODULE, **Entity and lifecycle completeness** and DQ-42, to each identity in this interaction. The modeller chooses and releases each local reference. The browser owns file access, the local session admits a fingerprint and the modeller alone decides what to share or follow.

| Subject and identity | Enter | Inspect | Change or recover | End |
|---|---|---|---|---|
| Saved project, exact file digest | Choose a file or the fixed example | Verify histories and show the saved application and revision | Recheck on return. Deliberately select changed bytes. Editing the source is outside the viewer's authority. | Close or replace the view. Source retirement belongs to its owner. |
| Last file in this tab, reference and digest | Remember a verified file on entry | Show the file name after closing | Reopen, locate again, or replace by opening another verified file | Forget, reload or leave. Browser folder history belongs to the browser. |
| Invitation and session, separate one-use key and session token | Host issues a key. User selects the project or confirms reconnection. | Indicate local, connected, refused or uncertain | A mismatch permits another choice. A lost session requires fresh verification. | Consume or expire the key. Disconnect or expire the session. |
| Share, unique ID and exact incoming visit | Share selection | Confirm the original route and citation | Browse independently. To change the disclosure withdraw and share again. | Withdraw, close Trace, change review or disconnect. Already disclosed text can remain with the host. |
| Evidence visit, share and cited index | Follow or approve a guided move | Read the original source over the current visit | Revisit locally after Back. A new guided move requires a new share. | Back or Escape restores the underlying visit. Withdrawal removes the marker. |

```mermaid
classDiagram
  Desk "1" --> "0..1" Verified : current
  Desk "1" --> "0..1" Verified : candidate
  Desk "1" --> "0..1" Recent : last chosen file
  Desk "1" --> "0..1" Job : current operation
  Verified --> Workspace : verified histories
  Verified --> Source : exact bytes
  Recent --> Source : local reference
  Session "1" --> "0..1" Active : current share
  Active "1" --> "1" Point : original visit
```

```mermaid
sequenceDiagram
  actor Person
  participant Desk
  participant Browser
  participant Session
  Person->>Desk: Open or reopen
  Desk->>Browser: Pick or read the reference
  Browser-->>Desk: Cancel, failure or verified project with digest
  alt Existing project and verified replacement
    Desk-->>Person: Preview before switching
    Person->>Desk: Cancel or confirm
    opt Confirm
      Desk->>Session: Disconnect if connected
      Desk-->>Person: New local view
    end
  else Invitation and verified project
    Desk->>Session: Key and digest only
    Session-->>Desk: Accept, refuse or leave outcome unknown
    Desk-->>Person: Connection status or local choice
  else Local access
    Desk-->>Person: Review or actionable reason
  end
```

```mermaid
stateDiagram-v2
  [*] --> Start
  Start --> Check: Choose or reopen
  Check --> Start: Cancel or cannot verify
  Check --> Review: Open locally or pair successfully
  Check --> Choice: Pairing refused or uncertain
  Choice --> Review: Explore locally
  Choice --> Check: Choose again
  state Review {
    [*] --> Inspect
    Inspect --> Manage: Project
    Manage --> Manage: Cancel picker or cannot verify
    Manage --> Inspect: Cancel
    Manage --> Preview: Verified replacement
    Preview --> Inspect: Cancel or confirm local switch
  }
  Manage --> Start: Close project
  Preview --> Start: Close project
```

Keep the current review mounted until confirmation. Closing discards the unsaved view and navigation log. [Remember here](MCP.md#private-trace-recovery) keeps a private place separately. The single reopen shortcut lasts only in this tab. Confirm the shortcut or place before removing either one. On reopen compare the file digest before trusting it. A different file needs a deliberate new selection. A file picker can remember its own directory independently. Reopening cannot authorise a share.

### Projects beside the conversation

Start with the Projects shelf. **Create project**, **Import JSON** and **Saved projects** handle model investigations. **World Builder** returns to the model library and App Builder. The separate application file controls open a verified review. Its project menu returns to the shelf. Choosing a sample is optional. The same application renders in a narrow embedded panel and in a browser.

For a model investigation, choosing a starter or opening a project permits local navigation. **Connect to conversation** verifies its member revisions and sends a fingerprint. A missing revision has to be restored first. **Share selection** sends one item with evidence. The selected route stays fixed through local navigation. The same strip, citation dialog and return behaviour serve Trace. Closing an investigation or changing its members ends pairing. Closing Trace or changing an application withdraws its share. Reconnection never restores a disclosure.

## Guided evidence

This candidate applies STDO UX and DESIGN_MODULE to [a delayed answer](../../../contracts/ux/REVIEW.md#a-delayed-answer) under [REQ-UX-001 through 004](../../../specification/requirements/UX.md). The [sidecar contract](MCP.md#local-sidecar) owns transport. The optional Trace control has no authority in the embedded or manual viewer.

```mermaid
flowchart LR
  Project[Verified project] --> Review --> Trace
  Trace -->|Explicit projection| Share
  Share -->|Session message| Broker
  Broker -->|Receipt| Marker
  Marker -->|Follow once| Evidence
  Evidence -->|Back| Trace
  Trace -->|Revisit retained citation locally| Evidence
```

- **State and messages.** Keep the private Trace, exact selected projection and one pending, cited, viewing or returned share separate. Recover the incoming choice from actual trace events, including a queued visit, rewind and Back. Never infer a link from the target's name. A share carries a new identity, application and review pin, model revision, item, incoming link and that item's evidence. A later visit emits nothing about its destination.
- **Update and effects.** File selection and verification, pair, share, withdraw, observation, explicit follow, Back, review change, loss and disconnect drive typed transitions. Use the existing React host with a separate effect adapter for File, fetch, timers, identity supply and modal focus. Correlate observations with the live share and sequence. Clear locally before asking the server to withdraw. Drop results after supersession. Never retry an uncertain write. No domain command is available here.
- **Reading and return.** Reserve space for a polite text marker with the original title and incoming origin. Leave the current view mounted. On consent show a temporary evidence diagram and the original source text. Back or Escape closes that view and restores the previous control without reconstructing the canvas from an item ID. Keep queue, branch, reader scroll, zoom and draft intact. Use labelled native controls, visible focus, text alternatives and no required animation.
- **Disproof.** Replay the message sequence and compare commands. Exercise the actual stdio tools and browser on both routes with motion off. Check a same-item collision, queued origin, bad receipt, withdrawal, revision change, loss and reconnect. Compare the observed projection and state before and after return. Independent evaluation, live host consent and the uncoached trial remain separate.

## Navigation log

[T-023](../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md) helps a modeller answer “where did I get stuck?” after backing out. **Log** opens **Navigation log** from the review and from inside **Trace**. Both use the same short, chronological record for the verified review.

- **State and updates.** The mounted review owns the [journal](../code/executive/trace/journal.ts). Keep up to 48 entries and a preview of at most 8 KiB. Use sequence numbers and elapsed time. Group consecutive camera movements and show when older entries were omitted. Record completed choices, returns and refused attempts in order, with identifiers to distinguish visits. Include the original step and actual destination when known. Back and rewind append observations. An invalid restore leaves the current visit intact. Closing Trace preserves the log. Clear, a different review or a fresh page removes the previous history.
- **Privacy.** Format only allowed fields from known actions and verified context, including short labels, exact identifiers where available and an optional build ID. Use stable reasons for refusals. Exclude pasted text, raw places, drafts, prompts, event payloads and model content. Warn that identifiers can be sensitive. The log is outside the project, review, place, replay and MCP results. No network, storage or automatic handback.
- **View and effects.** Give **Log** the accessible name **Navigation log**. Offer selectable **Log text** before **Copy log**. Write only that preview to the clipboard on explicit request. If blocked, leave the text available for manual copying. **Clear log** leaves the inspected visit alone and invalidates pending copy notices. Clearing cannot retract an earlier copy. **Close log** or Escape returns focus to the invoking control, including inside Trace. Keep the same route on a narrow keyboard layout.

[Exercise both surfaces](../tests/executive-navigation-log.mjs). Put a unique phrase in feedback and another in a refused place. Neither may appear in the preview or copied text. Switch revisions that share a step and check that the prior route is gone.
