# Can a viewport stay small while a real machine runs elsewhere?

This [T-037](../../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md) experiment tests the [proposed separation](../ARCHITECTURE.md) in the [shared canvas](../../../design/DESIGN.md#proposed-shared-canvas-and-project-state). Preserve [one world, many views](../../../../../specification/PRODUCT.md#one-world-many-views), [replay](../../../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) and [keyboard and recovery cases](../../../../../contracts/ux/REVIEW.md). Keep the existing offline canvas intact.

## Hypothesis

With a fixed camera and detail budget, adding distant placements leaves the visible identities and payload unchanged. With too much local detail, return indexed summaries. An application can execute once without a viewer and serve two independent observers. Changing a viewport, tracing a relationship or reconnecting leaves the recorded output and execution count unchanged.

Use the real Multiverse Builder graph and the standalone Builder's pure methodOf projection. Verify each named section with the installed STDO reader. Compare projected lists with the original graph by ordered term, member and heading. Inspect a single omission in a copied work frame. Updating the copy cannot change the original or the evaluation frame. Never dispatch a session. Frame order is the order of this probe, with no claim about a real build schedule, evaluator behaviour or a business clock.

## Ownership

```mermaid
flowchart LR
  Graph -->|verified frames| Builder
  Method -->|verified sections| Builder
  Builder -->|frozen observations| Index
  Index -->|bounded queries| Reader
  Reader --> Browser
  Reader --> MCP
```

The source adapter checks the actual graph, installed members, definition, settings and reader. A local Node process owns the observations. SQLite indexes spatial rectangles and references. Positions and artwork are display choices. Each repeated use is an edge to the same section. A frame's inclusion of a heading supplies no proof that the agent used it. Only the small response crosses the reader boundary. Neither transport receives source bodies, user paths, a command to start a build or the whole graph.

Reuse React, the canvas artwork, keyboard controls and theme. Each pane owns its branch, camera, focus, page and return path. Selection survives a pivot. Invalidate stale replies on change or failure. Back recovers the previous visit. Start with the prepared observations. The only changes in the UI are local navigation.

## Falsifiers

- Any missing or changed required source silently resolves, or the historical T-025 comparison is assumed current. The earlier full-source check reports drift in specification/requirements/UX.md. Leave it unchanged. That file supplies no observations here.
- A second reader changes a run, a delayed response changes a different visit, a selection needs the complete dataset, or a detail answer grows past its budget.
- The bounded and full spatial queries disagree. A crowded query drops facts without marking a summary. The opposite direction of a binding cannot recover its source, or the omission changes any other frame.
- Browser and MCP disagree, or the page needs desktop access. Exercise actual loopback requests, keyboard and narrow layout in isolated headless checks.

This is a local inspection experiment on one access scope. Remote scheduling, shared tenancy, active event streaming, wider Build behaviour and independent UX evaluation remain open.
