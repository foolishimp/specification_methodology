# Code

This is the Multiverse working implementation under the [main design](../design/DESIGN.md#design). From the tenant root, use Node 22.18 or later, `npm ci`, `npm run build` and `npm start`. Open [the local workspace](http://127.0.0.1:4184/). Leave `STDO_G7_SANDBOX` unset for disconnected use. [preview.mjs](preview.mjs) builds and serves the page. [browser.tsx](browser.tsx) starts the workspace. The separate [tests](../tests/README.md#tests) exercise the candidate.

## Open the offline walkthrough

[Multiverse Play](simulation/WALKTHROUGH.md) starts with the player and all three local scenarios. The [package command](../tests/README.md#package-the-player) creates a fresh directory. Open its `index.html` to play. **Projects** pauses the game and offers the workspace and any included Builder review in separate tabs. **Open run** reads an experiment in the current scenario.

Each camera shows a marker for the last visible event. Narrow screens and zoomed views also show its route below the floor. A blocked event stays at its station. The same ordered evidence is available with reduced motion. Reopening or changing camera sends no new event.

## Play the Builder decision

For parallel development use the [standalone modules](simulation/modules/README.md) and [independent build checks](../tests/README.md#build-one-simulation-capability). The [replay code](simulation/replay.ts) imports the contract only. The [application adapter](simulation/history.ts) supplies installed runner defaults. The player and host use the same rules.

Run `npm run build` and open `dist/play.html` directly. With `npm start`, use [Play](http://127.0.0.1:4184/play.html). Select **Isometric** or **Top down** on the canvas. [Open the floor plan directly](http://127.0.0.1:4184/play.html#top-down) while the server is running. The camera stays local and preserves the selected station, zoom, overlay and playback.

Choose **Run**, **Withhold answer**, **Fork at decision**, **Accept in simulation**, then **Run**. Compare the two outcomes from tick 3. Rewind to inspect a cause. Select a station to see its rules or Shift-select several stations to inspect in order. **Save run** and **Open run** preserve the two tracks locally and resume paused.

The [scenario](simulation/builder.ts) retains the one-slot assumption from the inducted Builder review. In that verified revision, **Play simulation** opens the same experiment in memory. Closing the panel clears that trial. **Play** continues to replay visits. The [headless example](simulation/example.mjs) and [checks](../tests/README.md#simulation-checks) work without a browser. See the [capability boundaries](../design/PLAY.md#boundaries).

Select **Trace B** to pause and inspect the wait. Choose **Slot input** and try one slot, two or an unknown limit. Follow **Capacity rule**, **Owner decision** and **Method authority**. **Back one source** follows your inspection history. **Return to run** or Escape restores focus without advancing the clock. The [evidence](../design/PLAY.md#trace-b-to-the-source) distinguishes W52B function observations, assumptions, Builder requirements and the STDO 3.3.5 Method.

Use **Change setup** for [a fresh trial](../design/PLAY.md#set-up-a-builder-experiment). Change the slot count or the maximum number of events. Compare the settings and the first difference you can observe. Save the experiment before **Return to starting setup** if you want to keep the copy. In the review or sidecar, trials stay local and end when you close the player.

In the standalone player, open **Runner versions** to try another installed revision in a copy. The [copy check](simulation/upgrade.ts) replays each timeline before switching. Save the copy separately or return to the exact starting run. Change the unit to **Starts per hour** to see which consumers need a new plan.

## Reconstruct Shipment 42

Select **Oil delivery** in the player or open [Shipment 42](http://127.0.0.1:4184/play.html#oil) on the local server. Use `#oil-top-down` for its floor plan. Choose **Run** to pause at 18:00, compare **Operator** and **Reviewer**, then step through the later evidence. Try all three deal terms and the missing term. **Try earlier entry** forks at 17:57. A new simulated decision needs an available and authorised reviewer. Switch scenarios to pause and keep the other trial in memory. Open each saved file under its own scenario.

Use **Test a prediction** to compare knowledge at transfer with knowledge at service entry. Switch roles before and after the cutoff. Separate when an assumption first went wrong from when that could be established. The [comparison](simulation/modules/VISIBILITY.md) reads the current role’s visible evidence. Reopening a run clears the prediction.

The local workspace and [sidecar](executive/README.md) also offer this experiment for the verified delivery application in [the challenge project](../../../examples/self-evolution/challenge-project.json). The generic MCP review resource and its reference host omit the shipment example. The [evidence filter](simulation/delivery/run.ts) illustrates what each role knew in a fictional record. Saved files include the complete example.

## Trace a G7 handover

Select **G7 handover** or open [the review queue](http://127.0.0.1:4184/play.html#handover). Run the normal batch, make a simulated review decision, then step to deliver the response. Under **Change handover** change one input and fork. Compare three workers with four, keep the case lock until a reply, make the reviewer unavailable, or lose a reply. For an interrupted handover, **Check decision record** once. A restricted record or a different revision leaves the outcome unresolved. Use the [operating model](../design/PLAY.md#why-did-the-handover-stop) to interpret the waiting intervals.

From the sidecar workspace shelf choose **Play examples**. This gives a private local copy of all three examples in either MCP host. Closing clears the examples. The standalone player adds local files and the runner comparison. These exercises use synthetic data and perform no live review or payment.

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
