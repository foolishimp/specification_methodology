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

## Continuous inspection

[Navigation 5](../navigation-calculus-5/README.md#try-one-continuous-trip) showed a modeller entering a region at the pointer, travelling sideways and reversing the gesture. The [Product](../../../../specification/PRODUCT.md#one-world-many-views) permits refinement only along a declared composition. Apply [UX-001](../../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) and the [adopted World Model contract](../../../../specification/requirements/STDO_4.md#world-models), particularly *Inspect without acting*. The distinction matters when two copies have identical outputs or when the camera passes over a neighbour while an earlier run is paused.

Keep each placement in project coordinates. In World and Systems, scale reveals a placement's contributing operations in its own footprint. The enclosing application supplies the placement and its exact bound operations through the same expansion that draws the Systems graph. Adjacency supplies no bindings. A view may show several interiors together. The observer owns the camera and route. Moving it never selects a different instance or seeks a run. Choosing an operation explicitly follows its recorded occurrence when available. Keep the selected run, step and producer visible independently of camera position.

The editor owns the gesture mapping. STDO owns the meanings of subject, representation, evidence and authority. Inspecting the canvas needs no Method catalogue. The [selection model](../../design/editor/Selection.lean) checks the invariant for one open history. Check the running editor separately by crossing a boundary in a single pane of a split view, reversing course and comparing the project bytes, camera positions and paused step.

Follow the [original input controls](../navigation-calculus-5/README.md#controls).
Show the input choice beside Fit on each map. Start with Auto. A fine mouse
wheel and trackpad scroll can send identical deltas. Mouse makes vertical
scroll zoom at the pointer and Trackpad makes it pan. Both allow pinch zoom.
Use the atlas classifier, gain, geometry and preference. The main choice
is a browser preference. Pinned and saved panes keep their own choice.
Direct gestures follow the fingers without a trailing camera animation.

The [Canvas application](../../design/editor/Controls.lean) composes
Selection, Navigation, Workspace and Window. A placement and its contents
share a frame. At half reveal, input transfers to the contents. The
outgoing drawing cannot take a second click. Resolve the centred region
through the actual placement path. Fit that region or its parent without
changing the inspected event.

Each pane keeps its centre and relative zoom. A divider changes the
available pixels. A split copies a permitted reading into a free pane.
Commit the proposed size only on release. Cancelling restores the initial
ratio. A, the draft owner, survives every close. See the
[requirements, control choices and disproofs](../../design/editor/README.md#governing-the-canvas-controls).

The [shared input handler](../../code/map-input.mjs) binds a non-passive
wheel listener to the drawing. Control-wheel zooms the map. For a native
gesture delivered to the document, resolve the starting point to a single
map. Use consecutive cumulative scales to measure each increment. Ignore
wheel echoes while that native gesture is active. A gesture outside the map
retains the host's normal behaviour. Projects, World Builder, the authoring
canvas and World Canvas all use this binding. Each retains its coordinate
system and zoom limits.

[Visits](visits.mjs) belong to one pane of the open project. Keep leaves
the camera and selection alone. Back must resolve the application revision,
placement path and recorded event under current access before consuming
the prior address. Preserve the open draft even when a visit shows an older
run. Project files carry the model and runs. The [private layout](places.mjs)
alone carries kept addresses, questions and view settings. A pin holds a
recorded answer in a comparison. Follow live changes what that pane shows
while the original question and source stay addressable.

## Reusing a machine

In the original Harbour Works experiment, saving Energy terminal as a model kept all four output values. Eleven of the eighteen steps changed position. The power and oil placements and their connection disappeared from view. For [COMPOSE-003 and 004](../../../../specification/requirements/COMPOSITION.md#req-compose-003-define-and-reuse-a-combined-operation) a saved assembly must retain its source application revision, component revisions, placements, local inputs and directed bindings. The saved model owns a snapshot. It has no live reference to the source project and includes no run. Existing single-world files keep their recorded meaning. A flat file supplies no missing component structure.

Derive the evaluation graph from that snapshot. Each operation has one executor address and a route of placement identities ending in its original node ID. Prefix the route at each enclosing placement. A cross-component input must resolve to the exact supplying occurrence. Preserve the evaluator's ordering of tied operations inside a placement by ranking its original addresses before giving them new scoped IDs. Different placements may interleave. Test order within each, all four outputs, each step's status, input edges and the effect of changing one copy. Inspecting or reopening a nested application never runs the child.

On the map a composition opens into its own layout. A local translation and uniform scale fit the components inside the parent. The enclosing camera transforms the whole structure. Each descendant reveals its own interior at the same local scale. A user may cross a sibling, reverse the gesture or select a specific recorded operation. The selected step belongs to the enclosing run. The graph, timeline and inspector use the same route. A view in another pane keeps its own position.

## Rejection cases

Reject a camera change that edits the machine, silent fallback on an incompatible edge, ID aliasing between applications, a second evaluation on a view switch, relabelling an old trace after a parameter edit or a missing source replaced by a similarly named building. Check fit and cursor-anchored zoom far beyond the origin. Check direct keyboard placement, movement, selection, run control, readable detail and reduced motion.

The existing evaluator has a 64-operation world bound. Apply it per compiled application. The viewport has no fixed scene edges. Steps are dependency-ordered evaluations, with supplied evidence dates where available. They do not constitute measured elapsed time or a distributed event log.
