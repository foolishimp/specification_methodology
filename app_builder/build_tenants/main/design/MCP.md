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
