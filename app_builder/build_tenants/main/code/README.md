# Code

This is the Multiverse working implementation under the [main design](../design/DESIGN.md#design). From the tenant root, use Node 22.18 or later, `npm ci`, `npm run build` and `npm start`. Open [the local workspace](http://127.0.0.1:4184/). Leave `STDO_G7_SANDBOX` unset for disconnected use. [preview.mjs](preview.mjs) builds and serves the page. [browser.tsx](browser.tsx) starts the workspace. The separate [tests](../tests/README.md#tests) exercise the candidate.

## Import a model

In [Projects](../../../README.md#explore-a-project), choose **Import JSON**. Supply one [model](projects/model.ts), a nonempty array of distinct model revisions or a single [project](projects/state.ts) exported by Multiverse. Imports enter this browser’s library. Add a model to a project to explore it. A project file keeps references to its revisions. Transfer the model file separately. If the project ID already exists, open the saved project.

Save this example as `room.json`. The model supplies the conclusion. The viewer traces its supporting observation.

```json
{
  "format": "multiverse.model/1",
  "id": "room", "revision": "A", "title": "Reading room",
  "owner": "Library", "summary": "Can another reader sit down?",
  "items": [
    {"id": "seat", "title": "Seat availability", "kind": "Conclusion",
     "summary": "One more reader can sit down.", "basis": "derived",
     "requires": ["vacancies"], "evidence": []},
    {"id": "count", "title": "Empty chairs", "kind": "Observation",
     "summary": "Three chairs were free.", "basis": "observed",
     "evidence": [{"title": "Room check", "source": "Desk log", "detail": "Three free chairs at noon."}]}
  ],
  "links": [
    {"from": "seat", "kind": "input", "input": "vacancies", "label": "depends on",
     "to": {"model": "room", "revision": "A", "item": "count"}}
  ]
}
```

Use the fields shown. Text must be nonblank, including string IDs and revisions. Give each item a unique local ID. Its `basis` is `observed`, `interpreted`, `assumed`, `derived` or `unknown`. Evidence and links can be empty arrays. Each link starts at a local item and names the exact target, which may belong to another model. Use `relation` for description, `evidence` for support or `input` for a dependency.

Only `requires` on an item and `input` on an input link are optional fields. Each required ID needs one matching input link from the dependent item. Keep these role IDs stable even when several links have the same label. Duplicate or undeclared assignments are refused. To see a missing mapping, change the revision to `B`, set `"links": []` and import this second model. Add both revisions to the project. Revision B withholds the conclusion and keeps the count readable.

If a revision is missing, import the exact model file. If different content already occupies that ID and revision, the import is refused. Keep the existing library intact. For an imported model, choose **Files → Export private copy** to recover your own place or **Export project** to recover the named views. Obtain the original model files from their owner or a backup, then open Multiverse in a clean browser profile. Import the original models and the chosen copy there. For a conflict with a built-in example, contact the model owner.

## Implementation trace

These are entry points for partial behaviours. The [capability map](../design/COVERAGE.md#requirements) pairs each with outstanding work. The code and interaction contracts still require evaluation.

| Entry | Current behaviour | Requirements in scope |
|---|---|---|
| [Projects](projects/Projects.tsx), [navigation](projects/state.ts), [host](projects/host.ts) | Trace claims across read-only models, keep context and restore a saved view | REQ-MODEL-001, REQ-MODEL-003, REQ-MODEL-005, REQ-BUILD-003, REQ-UX-001, REQ-UX-002, REQ-UX-003, REQ-UX-004 |
| [World editor](world-view.tsx), [revision store](world-storage.ts), [library](library.tsx) | Inspect local evidence, save revisions and compare pinned consumers | REQ-MODEL-001, REQ-MODEL-002, REQ-MODEL-003, REQ-MODEL-004 |
| [Model catalogue](world-models/index.ts), [world operations](world-core.ts) | Resolve declared fields, units and bindings. Detect cycles and unknown inputs | REQ-MODEL-005, REQ-FLOW-002, REQ-COMPOSE-001, REQ-COMPOSE-005 |
| [Drafts](world-app.tsx), [canvas](canvas.ts), [state transitions](state.ts) | Use saved outputs and retain pins. Join two views of G7, track shared inputs and change hierarchies | REQ-FLOW-001, REQ-COMPOSE-002, REQ-COMPOSE-003, REQ-COMPOSE-004, REQ-COMPOSE-006, REQ-COMPOSE-007 |
| [Trade scenario](trade.ts) | Compare service and human work, resources, risk and access rules. Explain waits and recovery limits | REQ-COMPUTE-001, REQ-COMPUTE-002, REQ-COMPUTE-003, REQ-RISK-001, REQ-OVERLAY-001, REQ-OVERLAY-002, REQ-RUN-003 |
| [Playback](timeline.tsx), [scenario copies](experiment.tsx), [local history](storage.ts) | Step through a simulation, retain baselines and inspect damaged records | REQ-RUN-001, REQ-RUN-002, REQ-BUILD-003 |
| [Reviewed request](handoff.ts), [private bridge](bridge.mjs) | Only the eligible original G7 example can create a test ticket on an explicitly enabled target. No approval or dispatch | REQ-BUILD-001, REQ-BUILD-002 |
| [World host](world-host.tsx), [browser](browser.tsx), [state transitions](state.ts) | Return to a source, preserve focus and distinguish refusals from uncertain outcomes | REQ-UX-001, REQ-UX-002, REQ-UX-003, REQ-UX-004 |
