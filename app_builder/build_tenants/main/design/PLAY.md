# Play a constrained queue

[T-026](../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md) starts with one question. Can a player change B’s eligibility by answering for A in a copy? The candidate applies [event sourcing](DESIGN.md#event-sourcing-in-multiverse) to a single finite experiment under [REQ-RUN-001 to 003](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) and [REQ-COMPOSE-006](../../../specification/requirements/COMPOSITION.md#req-compose-006-govern-nested-changes).

## What is actually known?

Bind the verified Builder review by content identity. Look up the exact step, actor kind, source model, revision, item and capacity input. A saved visit, identical title or later review cannot supply a missing binding. The extracted example assumes one active slot and a standing requirements answer. It assumes a successful check and all remaining conditions for simulated completion. The induction observed selection with a full and free slot separately. It did not observe this sequence, real elapsed time, a live decision or a real merge.

## Boundaries

| Owner | Consumes | Returns and refuses |
|---|---|---|
| Composition | Verified review and explicit mappings | A small data-only scenario. Refuse unknown capacity, wrong unit, missing input, role or revision. Never load code from the project. |
| Runner | Typed plan, prior state and one choice | At most one ordered event, its subject, actor and cause. Stop on a decision, bound or eligibility. Never start queued work. |
| History | Exact runner and plan, prefix, choices and events | Validate each transition on import, then restore paused. Fork from the selected event without later answers. Preserve the original. Reject incompatible pins or a changed prefix. |
| Projection | Permitted prefix only | Clock, capacity, visible state and ordered descriptions. Neither the map nor the list decides eligibility. A separate observation filter tests the time boundary on oil. |
| Interaction | Projected state | Run, pause, inspect, rewind, fork, try a choice and compare. A timer proposes one step only while playing. Hide, close and interruption stop playback. Reopening data never starts work. |

The capability needed is a deterministic transition under bounded resources. Reuse verified review identities, Zod validation, immutable data, React and the existing offline bundle. The world evaluator operates on calculation dependencies. G7’s review and price cases have domain-specific states. The visit player moves through views. None owns a resumable decision over a held slot. Use a small local state machine with no host, storage, random, network or wall-clock input. A general workflow service would add a second authority and lifecycle for this finite rule. The run records one event per logical tick. Its clock measures order only.

## One decision, two outcomes

Begin with one holder and one waiting item. Check work, request an answer, then wait. Withholding keeps the slot occupied. Fork before that choice. An owner answer in the copy permits simulated completion, then release, then eligibility in distinct ticks. A requirements edit invalidates the standing answer. A code edit retains that answer but repeats the check. An old product answer cannot survive either edit. A second slot can allow earlier selection. No timer counts as a decision.

The reference run and fork share a verified prefix. The first different event or missing suffix explains divergence. Exports carry data and explicit choices only. The receiver checks the source, plan, exact implementation and every event. This detects inconsistency, without establishing who made a decision. The standalone page offers explicit save and reopen. The embedded panel keeps all trial state local, with no share, handback, storage or file capability added.

## Two views of the same floor

Keep the accepted isometric view as the default. Offer a top-down floor plan with the same stations and directed connections. A local camera switch changes geometry only. Derive the station labels, status, selection and highlights once. Both renderers use the same inspection action. Use the current station as the zoom anchor in either layout.

[View continuity](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) includes the branch, event, overlay, zoom, selected station and inspections waiting in order. Keep the clock running or paused as it was. The camera sends no command to the runner, project or MCP host. A standalone `#top-down` link can select the initial view. Saved trials remain portable across both views.

### Reading a narrow board

Size the station names and values in screen pixels when a full floor would shrink them below 13 pixels. Measure the space given to the board, including inside a panel or beside the inspector. Anchor each name and its current value at the corresponding station, outside the event paths. Reserve space at the edges. A visible caption is a button with the same selection and Shift queue behaviour as the inspector. Keep its keyboard focus visible. While zoomed the selected station retains its own label. Show the event description below a small or magnified map.

The board receives only the four existing names, colours and visible values. Read no private scenario inputs to draw a caption. Reuse the current pick action. Observe both cameras with all four overlays in all three cases, including the reviewer before an entry is known. Compare with the inspector, the clock and the ordered record. Check station targets, event markers and text extents at phone and split widths.

## Independent changes

Hold the event and view contracts fixed. Compare the original runner with one carrying diagnostics and the original view with one showing spare capacity in all four combinations. Compare domain facts separately from implementation identities and optional diagnostics. Roll back either capability while keeping the other. Replay with the recorded implementation only. Refuse a missing revision or an unchanged label with different implementation bytes. A unit change requires a new plan and explicit reevaluation. Leave unrelated projects readable.

Use the [interaction evidence](../../../contracts/ux/REVIEW.md#required-design-evidence) for keyboard, reduced motion, restart and focus. This increment exercises a single resource, one holder and a queue head. General scheduling, cycle detection, external recovery, shared play sessions and independent evaluation remain open.

### Develop replay without the installed runners

Keep the public `queue/1` plan, `simulation/1` run and `play/1` file. A replay author needs the typed records and one deterministic example. Accept a runner explicitly. Resolve its exact identity on each append and on restore. Only the application's [history adapter](../code/simulation/history.ts) supplies defaults for existing callers. A saved file supplies data only. The local build checks the rule sources before binding a runner. The replay capability cannot prove the provenance of executable code a caller installs.

| Operation | Boundary |
|---|---|
| Create | Validate the plan and implementation identity. Start with an immutable empty prefix. |
| Append | Use a validated prefix. Refuse a missing or ambiguous runner and an exhausted budget before asking for a transition. Accept one event for the requested choice at the next tick with an earlier cause. The runner owns eligibility and meaning. |
| Fork and compare | Share only frozen records. Use the plan and ordered events to find the first difference. A change of diagnostic alone leaves domain facts equal. |
| Restore | For untrusted data check the saved shape, the expected plan, the exact locally supplied runner and every reconstructed event. A failed restore cannot substitute a new implementation or rewrite the source. |

Produce independent local modules for plan composition, replay, the two runners and the two views. Record the selected export, contributing source files and bundle digest. The check must import each module on its own without the application, host, workspace configuration or package dependencies on disk. Give replay an example transition first, then repeat the same decisions with each actual runner. Switch views without recomputing any events. Reopen the branch on its recorded runner after each rollback. Preserve the original application adapter, evidence and frozen file examples. This check covers the selected versions only. General publication rights, withdrawal across projects and changes of units remain separate.

Build each selection from its declared inputs alone. A replay-only checkout needs the contract, implementation, example and build tools. The older runner checks its own source digest without reading the newer diagnostic. The newer one adds that file. The views consume state through the same public event fold. The oil and handover checks use a source identity function that reads only the files selected by the caller. A missing unrelated file may prevent a complete application build, but cannot block an independent check.

## Shipment 42 and the cutoff

[The delivery exercise](../../../specification/requirements/USE_CASES.md#when-was-the-oil-delivered) changes the domain under the same two views. [Oil and power](../../../examples/oil-app/SOURCES.md) owns the application. [Shipment 42](../../../examples/oil-power/SOURCES.md) supplies a separate synthetic case. Verify the exact step, owner model and item before attaching the player. Bind each time by model, revision, item and evidence source. Explicitly check the retained example against the supplied records when building. No imported model provides executable code.

A clocked reconstruction needs ordered facts and knowledge by role. Reuse the existing evidence records, validation library, native controls, canvas geometry, cameras, stepper, visibility pause and bounded local files. Keep the specific queue rule and its saved pins intact. A shipment needs neither a worker slot nor a queue answer. A separate deterministic rule capability calculates which facts are visible, what event counts and whether a fresh decision can be made. Present only that permitted projection to the renderer. A local teaching role illustrates knowledge in the supplied fictional case. It provides no access control over the sample file itself.

| Time | Original | Change in the copy |
|---|---|---|
| 17:55 | Only the terminal operator sees transfer finish. | Keep the same finish. |
| 17:57 | The reviewer has no entry. | Rebind the entry time in the copy. Allow a new review only after availability and authority are explicitly supplied. |
| 18:00 | Pause. The reviewer cannot establish the transfer. | The recording rule passes with three minutes to spare. Acceptance remains unresolved without a fresh decision. |
| 18:07 | The service makes the 17:55 transfer visible to the reviewer. | Never import that later entry into the copy. |
| 18:15 | The original acceptance becomes visible. | Never copy the old acceptance. |

Use the same clock stops for both roles. Filter evidence before exposing text, station labels, timing, comparison or inspection. On rewind discard later knowledge from the projection. Preserve the original timeline and compare both at the same time. Show missing terms as unresolved. A changed entry invalidates all dependent review evidence. An explicit simulated acceptance records a new event with its own time and prerequisites. Never contact a service.

Keep the versioned local file separate from the project and the assistant. It records a checked, bounded experiment and its exact source and rule pins. Reopen paused. Refuse unknown pins, clocks outside the case, impossible answers, or an inconsistent history. Movement between scenarios must pause the inactive one and leave its trial recoverable. Check both standalone use and private play within the existing MCP review surface.

### Test a prediction about knowledge

At the [delivery cutoff](../../../specification/requirements/USE_CASES.md#when-was-the-oil-delivered) a player might predict that a reviewer can see the transfer immediately. That prediction concerns the start of visibility. A later receipt can establish an earlier error. The prediction itself supplies no observation.

Use a separate comparison capability for one occurrence on one local day. Give it just the current role’s permitted accounts for that occurrence and its recording, the clock position and an explicit prediction rule. The caller establishes the subject, role and access before the comparison. The capability has no access to the case, other roles, clock controls, stored trials or an MCP connection. A claim names its source, the time it describes and the instant at which the current role first knew the fact. Reject extra fields, future knowledge and invalid clocks without echoing rejected data.

| Situation | Result |
|---|---|
| Missing occurrence, or missing entry when the prediction uses recording | Name the missing evidence. Withhold a difference and a match. |
| Sources disagree on an occurrence, visibility or recording time, or describe an impossible order | Retain the permitted accounts. Report the conflict without choosing a winner. An operator can know of a transfer before it is recorded. |
| Prediction and first knowledge agree | Match for this observation only. |
| They differ | The first mismatch is the earlier of the two visibility changes. Separately name when the evidence needed to establish it became available. |

Check an immediate prediction before and after the reviewer receives the original entry. At the cutoff it is untestable. At 18:07 the first mismatch can be established retrospectively at 17:55. Recording in a copy at 17:57 changes the time of that discovery. Switching to the operator or rewinding must replace the explanation from the current projection. Keep this inspection local to the player. Changing a prediction starts no event and changes no saved file. Use separately labelled fixtures for contradictions. Never add an invented report to the source case.

## Try another runner in a copy

A player can reopen a saved Builder trial with its recorded implementation and explicitly try the other installed version. Keep the original bytes apart. Offer this experiment in the standalone player. Keep the assistant, generic MCP resource and package format unchanged.

Check the exact source plan, original, branch prefix, position and implementation first. The two known revisions share the same queue rules. The later version adds remaining event budget diagnostics. Reconstruct both timelines from their recorded choices under the requested implementation. Refuse any difference in the plan, event, cause or order. Check the resulting file again through ordinary restart. This permits a diagnostic change only. A changed decision rule needs a new binding and fresh answers.

Display the dependency path and the recorded identities. A change from one concurrent slot to one start per hour affects the Builder binding, queue plan, scheduling rule, replay and capacity display. A logical tick has no duration. Refuse migration until the rate has an explicit time window, clock mapping and supporting rules. Preserve independent cases. Restrict this impact check to the declared local consumers. Wider rights, withdrawal and nested publication checks in [governed change](../../../specification/requirements/COMPOSITION.md#req-compose-006-govern-nested-changes) remain separate.

Exercise upgrade and rollback with a rewound branch, then continue the copy and reopen it independently. Preserve the starting file even if the copy advances or discards its branch. Pause on every transition and reject stale timer messages. Keep the return action visible while working in a copy. Saving a copy has its own filename. Return before opening another run.

## Why did the handover stop?

[The G7 calculation](../code/trade.ts) already supplies an eligible price, amount, due date and two capacity estimates. The recorded review variants describe a circular wait or lost response from a named condition. To let a player change the condition and see the consequences, derive the stop from the actual tasks. Reuse the reviewed calculation outputs as checked data. Bind only the case revision, original cutoff, selected fixing, date, cents and resource estimates. Discard the example decision. Preserve the original G7 workbench, existing queue and shipment rules.

Use a separate, bounded, non-preemptive scheduler. A snapshot names resources, their exclusive holders, ordered tasks and a single current prerequisite per waiter. A lock creates an edge to its current holder. A reply creates an edge to the task that can send it. External input creates a human wait. Follow the edges to a repeated task for a cycle. Only the repeated segment belongs to it. Report independent ready work separately. A wait limit can expire without a cycle. Refuse incomplete references, competing owners and unsupported alternatives. This model covers exclusive resources and one mandatory dependency per task. It cannot establish a general deadlock with alternative release paths.

For [the handover exercise](../../../specification/requirements/TRADE.md#handover-and-recovery), acquire the G7 case while calculating. Keep the human clock separate from the machine deadline. Four workers meet the one-second budget. Three miss it by 102 ms. If the calculation retains the lock until the reply and the reviewer needs the lock to reply, show both edges. In a branch release the lock before putting the case in the queue. Make a new simulated review decision only when the reviewer can act. For an unavailable reviewer let time pass without inferring consent. Explicitly distinguish reaching the waiting limit from a proved cycle.

Keep the action log bounded. A lost response interrupts the calculation. Check a supplied simulated decision record for this exact case and revision at most once. Distinguish matching, inaccessible and wrong-revision evidence. Withhold the outcome and escalate if it cannot be established. No retry can issue a second decision. A copy recomputes from the first affected input, and carries no later decision across that boundary. Compare the first changed event and restore the original exactly. Use the same local shell, two cameras, clock controls and ordered text. No host is needed.

### Private entry from the workspace

Treat each opening as a new visit, including immediate re-entry while an earlier native close event is still pending. A late event may finish only its own visit. A reopened example starts at the initial queue, and an inspection starts at B with no earlier navigation. Preserve the paused underlying run when closing the inspector. Explicit keyboard focus taken after closing has priority over delayed focus restoration.

Offer the same local examples on the [workspace shelf](MCP.md#workspace-interchange). The entry must say **Play examples** and remain separate from an open project or live decision. Bundle the synthetic fixtures with the workspace. Never fetch one or pass the invitation, project, pairing session or host transport to a scenario. Withhold file controls and runner migration. The browser and MCP App have the same private interactions. Closing releases every trial and restores focus to the shelf. Existing verified review launches stay tied to the particular reviewed revision. The generic single-review resource remains independent of the examples shelf.

## Trace B to the source

The [queue requirement](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) calls for a path from a wait to its operation and back. Use a local inspection over the current event prefix. Keep the running record, view, zoom, highlighted station and queued inspections in place underneath. Opening pauses the clock. Back follows inspection history. Closing or Escape returns focus to the exact opener without changing the cursor, issuing work, sharing or discarding the branch.

Bind the material to the verified Builder revision and the specific source references of selection, standing requirements, checks, product decision and completion. Follow the capacity input through its named link. Keep the work assessment and authority references on their own proposal steps. Use an exact, bounded projection of the inducted project for offline examples. In a verified review, construct the same projection directly. Refuse missing, substituted or ambiguous sources. Keep retained example content out of the generic review resource.

Present the selection rule, observed functions, clock assumptions, human decision and admission authority separately. The measured W52B functions are distinct from the released STDO 3.3.5 Method. An evidence observation covers only its synthetic input. Neither the completed trajectory nor real parallel execution was observed. Use only recorded source text and references. Do not load or open target paths listed in evidence.

To test a capacity assumption, start a separate one-step selection from the initial state, using the same exact runner. One occupied slot keeps B waiting. Assuming two can make B eligible. A missing limit stops this calculation, while inspection and the original remain available. No context, previous decision, owner grant or live result crosses into the comparison. Verify that the saved trial bytes remain the same through every inspection and refusal.

## Follow the last event

Use the existing [two cameras](#two-views-of-the-same-floor) and the ordered record. A station changing colour can show current capacity without telling the player which message arrived. Give each scenario a presentation adapter. It supplies the current visible event, short label, source, destination and meaning. The floor owns coordinates, contrast and movement only. Neither a second timeline nor a renderer callback can choose work. The same event text must be available without motion.

Move an indicator once for a forward step, including a timed step, or a newly recorded choice. Keep the resulting marker readable after the movement ends. Stop movement on pause, inspection or interruption. A seek, view change, restored file, fresh fork or scenario switch must never present an event as newly issued. Keep reduced motion completely stationary. A cycle, a withheld answer, an exhausted budget and a lost response stay at the affected station. B receiving eligibility leaves B in the queue. A clock stop without visible evidence conveys no new fact. Never derive movement from a hidden oil record.

Test each camera, both motion preferences, replay, a stop while moving, branch changes and restoration. Compare the saved bytes and ordered text at matching events. Check the [workspace shelf](#private-entry-from-the-workspace) in the browser and panel. Retain one fresh, complete local package for the next walkthrough.

## One offline entry

Open directly on the playable challenge. In packaged copies only, **Projects** pauses the game and names the other destinations. Keep Play, the project shelf and proposal review distinct. Explain that Play in a proposal follows recorded visits, while Play simulation opens a private trial. A fixed relative link opens each available destination in an isolated tab on request. Preserve the paused game and return focus when the chooser closes. Do not transfer the run, a host invitation or local paths. No automatic navigation, discovery requests or links to a missing review. The ordinary single-file player and embedded panels have no such dependency.

The review, private workspace and player serve different tasks. Give the walkthrough one start file, `index.html`, with an offline example of each case. Add the workspace kit through its [existing packer](../code/executive/pack.mjs). Include the separate presented review only when the exact induction is supplied. Its input must have the recorded project digest and yield the retained inspection. Reuse the same data-only examples and ordinary file readers. Stop before writing on a changed trusted input. Refuse an existing destination. Keep the original induction and previous candidates readable. A local checksum manifest covers the result. These checks establish reproducibility and integrity against a known copy. They provide no publication or acceptance authority.

## Set up a Builder experiment

The presented review permits scripts only. Starting a local trial must work with the same sandbox policy as inspection. Use a local action, including keyboard activation, with no form submission, host call or navigation. Check the packaged review itself as well as the workspace host and standalone player.

The [first selection probe](../code/simulation/inspection/selection.ts) compares a single transition. For an authored trial, bind only the two explored slot counts and an inclusive limit of 1 to 64 logical events to the verified Builder revision. The original one-slot assumption and 24-event bound remain the default. Unknown capacity, a different unit, a changed source or a non-integer bound must stop composition. Preserve the unmodified queue rules and slot ownership. With two slots, B can be eligible on the first tick while A still holds its slot. The trial ends before dispatch.

Keep the starting run and its visible cursor apart from the new trial. A change at tick zero carries forward no later event or approval. Run the normal controls on the copy, including a fresh decision branch. Compare starting assumptions separately from event outcomes. Compare only prefixes visible on the two timelines. A missing next event can indicate a stopped or shorter prefix. Do not predict the outcome of an unseen choice. Reaching the event bound can stop after a recorded answer and before the next transition.

The standalone file keeps the starting run, chosen inputs and trial under a separate format. Check the original, rebuild the new plan and replay both histories with the exact same installed runner before replacing either view. Return paused. Keep runner substitution and changing assumptions distinct so each comparison varies one capability. A runner copy can be saved and reopened to try the same setup on that version. The sidecar and application review have the same local choices without file transfer or assistant messages.

## Compare stacks for G7

The [application](../../../specification/PRODUCT.md#simulate-an-application-on-alternative-stacks) is one pinned calculation from [the trade batch](../../../specification/requirements/TRADE.md#apply-a-computational-model). Start from Gas settlement in App Builder or choose the same example in Play. A changed draft is outside this binding. The independent human decision is always downstream. Comparing the calculation cannot grant it.

| Owner | Public exchange | Refusal or limit |
|---|---|---|
| G7 composition | Bind the ordered inputs, calculatePayable revision, clock, analyst role and application limits to a stack revision. | A mismatched workload, effect, revision or unit cannot supply results. |
| Resource model | Split the ordered batch into contiguous shares. Use per-item time plus once-only overhead, or a dated sample from the matching worker pool. | A sample supports only its measured configuration. Leave absent measurements unknown. |
| Runner | Produce a bounded history of input, allocation, calculation, checks and handover or stop. Retain each branch beside its parent. | Preserve the original. Rebuild and compare before reopening. A missing measurement cannot establish compliance. |
| Application | Check elapsed time, working space and worker count, then weight eligible results on fixed scales. | Changing preference leaves traces alone. Show a tie, failure or evidence gap explicitly. |
| Player | The existing React shell, board, keyboard and text history share the same position in both cameras. | No service call, deployment, approval, shared navigation or project change. |

The stack capability can change independently behind the same units and workload contract. Keep synthetic credits separate from cloud bills. Measure the existing local runtime in a separate, explicit offline exercise. Keep raw worker times, elapsed time, sample provenance and software identity. Process memory includes the runtime and cannot stand in for isolated working space.

### Interaction and recovery

```text
Application 1 ── 2 Stack bindings ── 2 Runs ── ordered Events
      │                                └── optional capacity branch
      └── Weighting ── Comparison reads both Runs
Trial ── cursor, generation, branch, selections, weight and two bindings
```

App Builder → Simulation → select an event and stack → inspect composition and requirement → inspect the exact world model → Back. Keep the opener, role, branch, station, camera, zoom and paused event. Both projections render a single state. Switching a binding starts a fresh comparison. Forking capacity leaves the two starting bindings recoverable. Changing weights changes only the explanation and ranking.

```text
Ready → Run → advancing → paused or complete
          Step → paused ↔ seek
paused → inspect → return paused
any position → change capacity in a copy → ready
saved trial → validate and replay → paused or refuse without replacement
```

The state and messages live with the stack trial. Its pure update consumes steps, seeks, binding choices, weight changes and generation-tagged ticks. Only advancing requests the existing clock subscription. Pause and restoration invalidate old ticks. The player shell owns explicit file commands and feeds validated state back. The private workspace supplies neither file controls nor any route from a trial to MCP. Closing it discards the trial. Test these paths against [the interaction obligations](../../../contracts/ux/REVIEW.md#required-design-evidence). Independent evaluation and general application binding remain open.

### Source and stack substitution

Each station resolves a pinned G7 publication. Follow its declared inputs from capacity to obligations, then the fixing or calendar back to the shared confirmation. An experimental overhead belongs to the stack binding. Keep the reference rule visible. The review station identifies the decision owner separately.

An optional EC2 profile supplies a second theoretical binding for the same ordered batch. The author declares one instance type, count, placement, software, slots per instance, per-item time, once-only overhead, working space and optional synthetic cost. Each instance has its own shared space. Sum the concurrent peaks across instances. Keep the source, date and revision with the assumptions. Applying the profile starts a fresh comparison against the first binding. The simulation cannot infer cloud performance or prices from a type name. A saved profile is user input even when its trace replays exactly.
