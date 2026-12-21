# Code

This is the Multiverse working implementation under the [main design](../design/DESIGN.md#design). From the tenant root, use Node 22.18 or later, `npm ci`, `npm run build` and `npm start`. Open [the local workspace](http://127.0.0.1:4184/). Leave `STDO_G7_SANDBOX` unset for disconnected use. [preview.mjs](preview.mjs) builds and serves the page. [browser.tsx](browser.tsx) starts the workspace. The separate [tests](../tests/README.md#tests) exercise the candidate.

## Implementation trace

These are entry points for partial behaviours. The [capability map](../design/COVERAGE.md#requirements) pairs each with outstanding work. The code and interaction contracts still require evaluation.

| Entry | Current behaviour | Requirements in scope |
|---|---|---|
| [World editor](world-view.tsx), [revision store](world-storage.ts), [library](library.tsx) | Inspect local evidence, save revisions and compare pinned consumers | REQ-MODEL-001, REQ-MODEL-002, REQ-MODEL-003, REQ-MODEL-004 |
| [Model catalogue](world-models/index.ts), [world operations](world-core.ts) | Resolve declared fields, units and bindings. Detect cycles and unknown inputs | REQ-MODEL-005, REQ-FLOW-002, REQ-COMPOSE-001, REQ-COMPOSE-005 |
| [Drafts](world-app.tsx), [canvas](canvas.ts), [state transitions](state.ts) | Use saved outputs and retain pins. Join two views of G7, track shared inputs and change hierarchies | REQ-FLOW-001, REQ-COMPOSE-002, REQ-COMPOSE-003, REQ-COMPOSE-004, REQ-COMPOSE-006, REQ-COMPOSE-007 |
| [Trade scenario](trade.ts) | Compare service and human work, resources, risk and access rules. Explain waits and recovery limits | REQ-COMPUTE-001, REQ-COMPUTE-002, REQ-COMPUTE-003, REQ-RISK-001, REQ-OVERLAY-001, REQ-OVERLAY-002, REQ-RUN-003 |
| [Playback](timeline.tsx), [scenario copies](experiment.tsx), [local history](storage.ts) | Step through a simulation, retain baselines and inspect damaged records | REQ-RUN-001, REQ-RUN-002, REQ-BUILD-003 |
| [Reviewed request](handoff.ts), [private bridge](bridge.mjs) | Only the eligible original G7 example can create a test ticket on an explicitly enabled target. No approval or dispatch | REQ-BUILD-001, REQ-BUILD-002 |
| [World host](world-host.tsx), [browser](browser.tsx), [state transitions](state.ts) | Return to a source, preserve focus and distinguish refusals from uncertain outcomes | REQ-UX-001, REQ-UX-002, REQ-UX-003, REQ-UX-004 |
