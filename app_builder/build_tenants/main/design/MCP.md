# A Multiverse review inside an assistant

The [recorded request](../../../examples/embedding/ticket.md) proposes an embedded view and a tool interface. Its [portable review](../../../examples/embedding/review.json) was made with the earlier [conversation tools](EXECUTIVE.md). Keep the assistant in its existing host. Use one selected packet or history, one local process and no outgoing connections.

## Who chooses the subject

An operator starts the [stdio server](../code/executive/mcp/server.mjs) on a named project, packet or history or explicitly chooses the packaged example. The server reconstructs that packet, checks an optional expected digest and verifies any supplied [Builder observation](../../../examples/embedding/receipt.json) against the proposal and ticket bytes. A mismatch stops startup. Without that pair of records, intake is unavailable. A matching record establishes an earlier backlog entry. It cannot establish current board status, execution or approval.

The assistant can read the selected review, name a step, propose an edit and return the exact new packet to its host. Each call is confined to this session. The tools accept no disk paths, workspace selectors, credentials or executable code. Text in the brief or source is data. Only the operator can select another stored review by starting another process.

## Tool contract

| Tool | Input | Result |
|---|---|---|
| `multiverse_review` | Omit `expected` for the original or give a full known digest | A readable overview, complete verified packet and its own intake status |
| `multiverse_step` | `expected` and `step` ID | The selected action, role and its cited sources with evidence |
| `multiverse_builder_status` | `expected` | Recorded backlog evidence or its absence for this exact review |
| `multiverse_propose` | `expected`, `step`, `feedback`, replacement `action` and a fresh `revision` | A new packet with that predecessor and one corrected action or proposal text |
| `multiverse_history` | Optional review `expected` and `step` | One portable history with all known branches and the selected cursor |
| `multiverse_create` | A first `brief` | A new proposal, optionally using exact publications already selected by the operator |

The review engine supplies the same native model and project in the viewer, CLI and tools. Keep generated packets in memory for explicit readback by full digest. Refuse disputed reuse of a revision. An earlier receipt stays with its own identity. Keep the history through a deliberate host export before disconnecting. A packet alone carries at most one predecessor. There is no Builder command in the tool set.

## Read-only project trace

In project mode, [`multiverse_trace`](../code/executive/mcp/tools.mjs) binds `app`, the full `expected` review ID and the opening `step` or application overview. Each [call](../code/executive/mcp/session.mjs) starts fresh or restores the supplied `place` with the [Trace reducer](REVIEW_MAP.md#trace-an-inspection). Process an optional `action` (`back`, `next` or `cancel`), then up to 16 ordered `route` keys and finally preview up to eight sibling `queue` keys. Use only exact keys from available choices. A title alone cannot distinguish two incoming links.

Return the selection, record and evidence when present, choices, queue and updated place. The caller carries the place separately from any project export. A failed [inspection](../tests/executive-mcp.mjs) cannot publish a partial visit. The [kit guide](../code/executive/README.md#trace-evidence) describes the browser handoff.

## Local sidecar

[T-024](../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md) adds an opt-in `--sidecar` mode to the same stdio entry. Use the existing Node and MCP SDK for one process per conversation. The same React and TypeScript application supplies the browser workspace and embedded panel, including the verified application reader and Trace. This keeps a private draft out of the host and avoids adding a second chat. The other modes retain their own tool sets and disconnected pages.

| Tool | Binding and effect |
|---|---|
| `multiverse_sidecar_open` | Issue a short-lived single-use loopback link. Refuse a second connected viewer. The person chooses a project in the browser or embedded workspace. |
| `multiverse_sidecar_selection` | Read only the active share. Treat item text as data. The returned identity binds one visit, including the original link. |
| `multiverse_sidecar_cite` | Accept the current share ID and one evidence index from that record. Return the citation receipt. Answer the person in the conversation only on success. |
| `multiverse_sidecar_show` | Only on a separate explicit request, use the current share and receipt to request one guided view. A local Follow consumes the same opportunity. |

The process owns the session and validated share, the browser owns the verified model and private navigation, and the conversation host owns its words. A tool result can establish that the process accepted a request. Only the browser can establish display. A trusted local host must honour consent, surface refusals and suppress a withdrawn pending answer. No tool can retract data already read or control unrelated host output.

```mermaid
sequenceDiagram
  participant H as Conversation
  participant S as Session
  participant V as Standalone Trace
  H->>S: Open
  V->>S: Pair using one-use link and verified file digest
  V->>S: Share selection A
  H->>S: Read A
  S->>V: Check live share
  V->>S: Confirm request and share ID
  S-->>H: Return the selected evidence
  V->>V: Explore B privately
  H->>S: Cite A
  S-->>V: Correlated marker
  V->>S: Confirm request and share ID
  S-->>H: Citation receipt
  H->>S: Show on request
  S-->>V: One guided visit
  V->>S: Confirm request and share ID
  V->>V: Back to B
```

Listen only on IPv4 loopback on an ephemeral port by default. An explicit port can retain the browser origin. Require exact Host and browser Origin, bounded JSON, a single-use fragment and then a fresh session capability. No file endpoint, cross-origin access, remote resources, service persistence or arbitrary commands. The launch link is private. The operator can require the exact file SHA-256. The browser verifies the project and its histories before pairing. A monotonic sequence orders share changes. Reject older operations, invalid citations and expired or superseded capabilities. Poll only for correlated state. Expire inactive sessions, drop on disconnect and close with stdio. A lost response stops further use of that connection. Reopen and verify the saved file for a fresh session. Pending commands never cross sessions.

The opening link expires after two minutes and a quiet session after 30 seconds without a heartbeat. The lease alone cannot confirm a live share. For each tool read, citation or guided request, challenge the tab with a fresh ID and await its acknowledgement of that specific request and share. Allow only one in flight. A withdrawal or disconnect rejects the pending result. After four seconds without acknowledgement, drop the session and withhold the result. Even a positive acknowledgement establishes receipt in the tab only. The person may already have moved on.

The standalone sidecar also runs without an invitation. Its example is the exact, fixed [challenge project](../../../examples/self-evolution/challenge-project.json) bundled at build time. The same local verifier reads both paths. No filesystem endpoint serves a project. A file reference, file name and directory stay in this tab or its browser picker. Use a dedicated picker identity and the last chosen handle where supported. Browser directory recall is scoped by origin and can lapse, including when a new process chooses a different port.

An initial private link plus a deliberate project choice permits one pairing attempt. A project mismatch leaves the invitation usable for the correct file. A stale link or uncertain response requires a new invitation. Offer local inspection in every case. While disconnected, a new link in this tab offers explicit reconnection with a fresh check against the open bytes. Replacing the project disconnects the old session. Revisit after Back is a local display transition only. It cannot rearm the server receipt.

### Workspace interchange

One browser build supplies the normal preview, private browser page and an MCP Apps resource at `ui://multiverse/workspace.html`. The host negotiates UI support before advertising it. The browser posts to loopback. The sandbox calls an app-only exchange tool through its host bridge. Both carry the same closed pair and session messages to one in-memory exchange. The fallback URL and the app compete for one invitation. The first verified pairing consumes it. The embedded resource has no loopback network access. A tools-only client gets the four conversation operations. The app host must be trusted to relay the session messages.

For Projects, hash the project identity and the verified member contents in stable order. Never hash browsing state into this binding. A review instead uses the file digest. A model selection has no invented proposal. Resolve the incoming edge against the actual published connections before including it. A direct visit has no edge. Both use the same exchange, refusal rules and guided visit. Project persistence stays in the local application. Pairing credentials and the share never enter a project.

### Private Trace recovery

[T-024](../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md) uses the conversation capabilities negotiated over MCP. No participant name, desktop integration, account or particular assistant is required. Pairing, sharing a selection and guiding a visit each have their own consent. A new process has no session to restore.

For the first [T-025](../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md) journey use one [private place](DESIGN.md#personal-and-shared-views) per application project in an isolated browser profile. A dedicated operator-selected loopback port gives the profile a repeatable origin. Reserve that address for Multiverse. Anyone using that profile and origin can read its records. Across other surfaces, including a file, a temporary port or an embedded panel, offer memory for the open document only. Keep manual Trace text available. Never send a private record to a host or include one in a project.

1. Reopen and verify the project normally. Look up its stable project ID. Verify the file digest separately before resolving the application, exact review and original step through Trace replay. A moved, unchanged file works. Byte-identical copies with that ID cannot be distinguished. Explain this before remembering or resuming. Refuse a changed file or damaged record and retain the earlier place for recovery or deliberate removal.
2. **Save place** captures the inspection before the save panel opens. **Remember here** explicitly writes the checked Trace place and reader state. Preserve the actual route, camera, kept set, panel, scroll and logical focus. An inspection queue is inert. Transient previews, movement, feedback, the session log, sidecar permissions and messages stay outside the record. Earlier portable file selections remain the declared start. No file migration occurs.
3. **Resume** rechecks the record and opens a read-only Trace over the current review. Back retraces the original visits. Closing returns to the review without switching the underlying application or discarding a draft. Start a fresh log. A resumed visit cannot trigger sharing, guiding, Play or Builder.
4. **Forget** names the affected private record and allows cancellation. No automatic writes occur on movement, close or restart. Forgetting a file shortcut and forgetting a place are separate choices.

The place reducer owns the last observation, pending command, removal confirmation, open visit and outcome. A check, resume, remember or confirmed removal issues one local operation. The browser adapter serialises access under a same-origin Web Lock, compares the observed record before mutation and reads back the result. A stale tab must check again. Retain failures, conflicting observations and unknown outcomes separately. Recheck before retrying an uncertain effect. No unavailable store silently becomes an empty profile. Test with two isolated profiles, a clean recipient, a stale tab, a changed file, interrupted writes and a new MCP process. Shared project views and the model investigation store retain their own obligations.

## Optional display

Negotiate the MCP Apps extension. An eligible host receives `ui://multiverse/review.html` on review results. The HTML resource contains the shared component and styles. It obtains the selected data from the tool result. A tools-only host receives the same text and structured data without a resource link. The offline demonstration uses real client results over a linked pair of in-memory transports. It demonstrates the display contract without claiming installation in any external assistant.

## Check the successor

Use the [official SDK client over stdio](../tests/executive-mcp.mjs) from outside the kit. Compare source identities with the seed, follow a cited input, correct one action and reopen both versions. Reject a stale digest, unknown step, changed ticket, substituted model or client-supplied path. Repeat with a second subject and no receipt. Verify that no file changes and only the selected data reach the host. Keep [manual interaction and evaluation](../../../contracts/ux/REVIEW.md#required-design-evidence) open.

## History across sessions

Start with one explicitly selected `--history` file. The operator can name its expected SHA-256 and current review. The server verifies the [history](EXECUTIVE.md#resume-one-proposal) before opening the session. A supplied ticket and receipt must verify against the exact review they name. The history itself has no ticket field.

- `multiverse_review` returns the selected packet or a named retained review. Its display data stays scoped to that packet.
- `multiverse_history` returns one proposal's full history as structured content. Use the optional `expected` review and `step` to choose the reopening point. The tool does not write files. Keep the returned history to carry the alternatives, selected step and pending note into a new session.
- `multiverse_propose` takes a step ID for one action or `null` for the whole proposal. It checks the pending note and returns an ordinary successor packet. The earlier result and its receipt remain available under their own identity.
- The earlier `--packet` route can inspect an incomplete pair. Missing ancestors prevent a full export. Other proposals created in the session have separate histories.

A retained file is portable work. An open connection alone keeps drafts only until that process exits. Check a fresh process on a saved file, then try an incorrect predecessor, modified evidence and a branch that attempts to reuse a revision.

### Named application views

Keep the verified application project and its pairing digest unchanged. In Trace, **Project views** opens a separate local tool over the current inspection. It owns a list for this open project, grouped by exact application review. Closing the project or reloading ends the list. For a durable copy, download one selected view as a companion file. It is separate from the original application project, which may already contain an opening step. Changing or retiring a name affects only the open copy. File custody stays with the contributor. Never claim that a download succeeded or revoked a reader’s copy.

1. Preview the exact name, project ID and digest, application, review, selected model revision and item, layer, pan, zoom and audience. Confirm or cancel before adding or replacing a view. A companion carries only these identifiers and camera settings. Omit the incoming route, history, personal place, evidence, review content and session. A name is public to file recipients.
2. Read a bounded, strict versioned file into a temporary preview only. Check the open project bytes, application and review, then resolve the exact target and evidence against the reader’s verified catalogue. Repeat at Visit. Refuse any mismatch without changing the open list. A companion supplies neither records nor permission. Keep an imported view separate from the contributor’s list, even for identical names.
3. On Visit, show the record from the reader’s review with the requested camera and no inferred incoming link. Keep the original Trace mounted behind it. One Back or Escape restores the reader’s panel, route, position and focus. Opening, previewing and returning have no private storage, assistant or Builder effects. The separate **Share selection** command keeps its original meaning.

### Private bookmarks and appearance

An embedded host can allow scripts without granting form submission or downloads. Keep local actions usable in that host. Enter in a name field or activating its button performs the same one local action. Preview must work even if the host cannot export a file. No extra host call, transport or permission is needed. Check a temporary bookmark, a named view, navigation and the absence of any selection in that sandbox.

Keep three independent local keys under the same [profile boundary](#private-trace-recovery). On a dedicated browser origin use the isolated local profile and one lock per key. In temporary surfaces use the current document only. There is no account or server store. Do not write initial values on launch or close. Check the expected version under the lock and read back every change. If the result is unknown, check again before any new change. Refusing or losing one key leaves the others alone.

- **Resume** keeps the existing single private return point and format.
- **Bookmarks** belong to this person in one project. Each explicit name holds an existing private Trace record. Validate the project ID and digest before displaying names. On Open, recheck the stored list and replay the chosen record against the verified workspace. Allow distinct names for different routes to the same record. Reject duplicate names and preserve the original. Always confirm a removal. Do not let one unreadable visit block the opening of a different valid one.
- **Appearance** belongs to this person across application projects. Offer a plain Trace background alongside the usual terrain. Reset removes only the appearance choice. The diagram, links, camera and timing remain unchanged. The display preference never changes the project skin or a shared view.

Nothing from these keys travels in an application file, companion, pairing or conversation. Opening a bookmark starts a fresh local inspection over the current review. Closing it returns to that review without changing its application, draft or selection.
