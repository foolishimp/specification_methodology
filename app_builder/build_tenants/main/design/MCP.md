# A Multiverse review inside an assistant

The [recorded request](../../../examples/embedding/ticket.md) proposes an embedded view and a tool interface. Its [portable review](../../../examples/embedding/review.json) was made with the earlier [conversation tools](EXECUTIVE.md). Keep the assistant in its existing host. Use one selected packet, one local process and no outgoing connections.

## Who chooses the subject

An operator starts the [stdio server](../code/executive/mcp/server.mjs) on a named packet or explicitly chooses the packaged example. The server reconstructs that packet, checks an optional expected digest and verifies any supplied [Builder observation](../../../examples/embedding/receipt.json) against the proposal and ticket bytes. A mismatch stops startup. Without that pair of records, intake is unavailable. A matching record establishes an earlier backlog entry. It cannot establish current board status, execution or approval.

The assistant can read the selected review, name a step, propose an edit and return the exact new packet to its host. Each call is confined to this session. The tools accept no disk paths, workspace selectors, credentials or executable code. Text in the brief or source is data. Only the operator can select another stored review by starting another process.

## Tool contract

| Tool | Input | Result |
|---|---|---|
| `multiverse_review` | Omit `expected` for the original or give a full known digest | A readable overview, complete verified packet and its own intake status |
| `multiverse_step` | `expected` and `step` ID | The selected action, role and its cited sources with evidence |
| `multiverse_builder_status` | `expected` | Recorded backlog evidence or its absence for this exact review |
| `multiverse_propose` | `expected`, `step`, `feedback`, replacement `action` and a fresh `revision` | A new packet with that predecessor and one corrected action |
| `multiverse_create` | A first `brief` | A new proposal, optionally using exact publications already selected by the operator |

The review engine supplies the same native model and project in the viewer, CLI and tools. Keep generated packets in memory for explicit readback by full digest. Refuse disputed reuse of a revision. An earlier receipt stays with its own identity. Only a deliberate host export keeps a new packet after disconnect. Resume using that packet and its expected ID. There is no Builder command in the tool set.

## Optional display

Negotiate the MCP Apps extension. An eligible host receives `ui://multiverse/review.html` on review results. The HTML resource contains the shared component and styles. It obtains the selected data from the tool result. A tools-only host receives the same text and structured data without a resource link. The offline demonstration uses real client results over a linked pair of in-memory transports. It demonstrates the display contract without claiming installation in any external assistant.

## Check the successor

Use the [official SDK client over stdio](../tests/executive-mcp.mjs) from outside the kit. Compare source identities with the seed, follow a cited input, correct one action and reopen both versions. Reject a stale digest, unknown step, changed ticket, substituted model or client-supplied path. Repeat with a second subject and no receipt. Verify that no file changes and only the selected data reach the host. Keep [manual interaction and evaluation](../../../contracts/ux/REVIEW.md#required-design-evidence) open.
