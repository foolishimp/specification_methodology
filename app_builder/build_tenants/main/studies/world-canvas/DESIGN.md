# A world of working applications

[T-037](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md) is an experiment under the [shared canvas design](../../design/DESIGN.md#proposed-shared-canvas-and-project-state). [Model identity](../../../../specification/requirements/MODELS.md#req-model-002-propose-and-compare-revisions), [shared work](../../../../specification/requirements/COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects), [interaction](../../../../contracts/ux/REVIEW.md) and the [PoC return](../../../../contracts/POC.md#returning-computational-patterns) supply the tests.

## Observation and hypothesis

The existing [World Builder runtime](../../code/world-core.ts) evaluates one world, using a node ID once. Two copies of Electrical energy each have nodes called power, duration and energy. Concatenating the copies gives duplicate IDs. Merging by equal names instead would erase an independent meter. The earlier [project study](../project-play/README.md) supports inspection, with a fixed G7 run and a separate static catalogue.

Treat the canvas as a workspace for applications. An app owns the placements in its machine. A model can be instantiated again, an assembly can be saved as a reusable model and a complete app can be instantiated with fresh identities. A spatial move changes layout alone. Only an explicit compatible output reference replaces a local input. A run belongs to exactly one application revision.

## Induction and implementation boundary

Use the [permitted pattern proposal](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md) to test this expression.

1. **Map** each instance's pinned operations to unique local addresses. Retain the owner, original node identity and coordinates for expansion.
2. **Fold** the declared port replacements over that graph, checking source membership, type, unit, uniqueness and cycles. Use the existing runtime's compatibility decision. Two uses of one output retain its address. Unbound ports keep their local bindings.
3. **Evaluate** the requested outputs through the existing runtime on Run only. Record the graph revision and ordered trace. Preserve negative results. An edited input is an assumption and affects only that instance.
4. **Project** the selected application and run through spatial, systems and sequence views. Selecting a step changes the same cursor in all three. Pan and zoom transform model positions only for display. Animation reads the trace. Returning to a saved record does no execution.

```mermaid
flowchart LR
  Models -->|instantiate| Application
  Application -->|explicit bindings| Graph
  Graph -->|Run| Trace
  Trace --> Cursor
  Cursor --> World
  Cursor --> Systems
  Cursor --> Timeline
```

The candidate in `candidate/` has no UI, host, persistence or example-specific arithmetic. Project and view adapters own selection, camera, rendering and local files. A labelled local snapshot carries the exact instance inputs, models, placements, bindings and runs. Received files are data with unverified histories. Use no live or shared authority. Switching to a previous revision makes its composition read-only.

## Rejection cases

Reject a camera change that edits the machine, silent fallback on an incompatible edge, ID aliasing between applications, a second evaluation on a view switch, relabelling an old trace after a parameter edit or a missing source replaced by a similarly named building. Check fit and cursor-anchored zoom far beyond the origin. Check direct keyboard placement, movement, selection, run control, readable detail and reduced motion.

The existing evaluator has a 64-operation world bound. Apply it per compiled application. The viewport has no fixed scene edges. Steps are dependency-ordered evaluations, with supplied evidence dates where available. They do not constitute measured elapsed time or a distributed event log.
