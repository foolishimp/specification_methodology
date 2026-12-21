# Multiverse interaction study
<a id="world-model-manager-interaction-study"></a>

## Implementation baseline

**Multiverse** has two workspaces. **World Builder** covers the model library and authoring. From the library, **Open world editor** leads to `#world`. The editor and the model library share one workspace name. Category induction remains a Product goal outside this preview. **App Builder** assembles applications and reopens saved drafts at `#apps`. **STDO Builder** is a separate application for authorised delivery. Only the optional test target can receive a request here.

The workspace label and browser title follow the active view. Compact screens keep the product name and both workspace choices visible. Navigation preserves the existing addresses, stored identities, internal messages and focus targets. Changing a label never migrates saved work or grants access.

The Product owner selected the canvas for implementation. Users build one navigable context on an unbounded canvas. The **Entities** layer shows how people, places and records relate. The **Algorithms** layer shows operations, inputs and results. Switching layers keeps each item’s identity and evidence intact and shows the user where they are. Moving cards leaves their meaning and execution unchanged.

**Simulation** shows how a bounded selection of operations unfolds over time. Authors explicitly combine views in App Builder. Shared dependencies keep one identity across those views.

The G7 example, fixed price and date pairing, tab-only drafts and preview technology stack illustrate the approach. The long-term storage design remains open.

This local [Multiverse study](../.ai-workspace/tickets/backlog/261220-135643-6e41-i-want-to-build.md) remains provisional. Formal owner acceptance of the [project frame](../specification/REFERENCE_FRAME_BASIS.md) remains unconfirmed. Design evaluation remains open. The frame proposes DESIGN_MODULE and UX. Apply UX to both views with no exemptions. Keep this study outside the managed build tenant pending independent evaluation. Retire or migrate it when the managed implementation replaces it.

## World Builder

Start with a blank world at `#world` or choose an editable [sample](../specification/requirements/USE_CASES.md#one-framework-three-measures). The same editor supports a user’s own measure and unit, settlement, electrical energy and manufacturing throughput. [Domain measures](../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) belong to versioned peer models. The modeller supplies the purpose, entities, evidence, links, input mappings and selected outputs.

**Model contract.** A node pins a model, revision and operation by ID. Its parameters contain only that operation’s declared fields. The model supplies names, meaning, owner, category, input and output contracts, units, constraints, comparison rule, algorithm and permitted effects. The editor renders the supplied field definitions and captions. Installed local functions perform calculations. Saved data can select a known operation but cannot supply code.

**Compatibility.** Binding checks each declared input against the supplying output and its unit. Comparing results requires available values and matching declared meaning, scale and comparison rules. Labels and categories support discovery only. An absent revision, unbound input or incompatible measure identifies the affected path and withholds its result. Independent branches remain available. The preview performs no implicit conversion.

**Local revision contract.** Save appends one identified world snapshot with its predecessor. New, Sample, Open and Exit guard unsaved changes. Compare uses stable node identities, reports changed definitions and contrasts named results with the predecessor or another revision. The browser stores records separately from the G7 library. An unreadable library, changed source or uncertain write cannot silently replace a record. Confirm a save only after reading the exact record back.

**Use in App Builder.** Choose outputs from one saved revision and give the application draft a name. Keep the source identity, inputs, selected outputs and ordered simulation trace together. Rerun uses that snapshot. Show the operations and their shared inputs, preserve the earlier result and provide a return to the exact source. A later revision never changes an existing draft. A local simulation cannot publish, pay, approve or submit a build.

**Workspace and comparison.** Sample lists the examples offered by the installed models. The user chooses one. The standalone draft view at `#apps` shows pinned results, source revisions and rerun controls. It has no domain sidebar or controls from the earlier workspace. A return from a source restores focus to the draft. Compare uses declared field labels and comparison rules. It reports unavailable or incompatible values without computing a difference. Both views identify layout changes separately from changes in meaning.

**Read and recovery.** Each record must match its storage key. Verify revisions in dependency order, then verify each draft against its source, selection and replay. Interpret known older records in memory and retain their original bytes. A missing model revision, invalid predecessor, changed trace or damaged record isolates that record and dependent uses. Identify unavailable records by key and any readable name. Keep verified revisions openable and verified drafts rerunnable. The library stays read-only while integrity is unresolved. Check the current record again before reuse. An uncertain write requires observation before another attempt.

```mermaid
classDiagram
  World "1" *-- "*" WorldNode
  WorldNode --> Operation : pinned ID
  ModelRevision "1" *-- "*" Operation
  Operation *-- Field
  Operation *-- Port
  Editor --> Operation : descriptors
  Evaluator --> Operation : typed inputs
  Revision "1" *-- "1" World
  Revision --> Revision : parent
  WorldApp --> Revision : source
  WorldApp *-- WorldTrace
  WorldTrace *-- WorldStep
```

The host owns the sample chooser, working copy, opened revision, dirty state, dialog and message. Its view projects those plus the library into the editor and application panel. Editing, replacement, comparison, save and reuse are distinct user messages. The storage transition validates a typed append request before issuing a write. The browser interpreter observes local storage and returns completion, refusal or uncertainty. Keyboard, unload and navigation handlers remain scoped to the active view.

```mermaid
sequenceDiagram
  participant Builder as App Builder
  Modeller->>Editor: Choose outputs and save
  Editor->>Store: Append world revision
  Store-->>Editor: Read back or explain failure
  Modeller->>Editor: Name a draft and select outputs
  Editor->>Store: Append pinned draft after evaluation
  Store-->>Builder: Confirmed local draft
  Builder->>Builder: Rerun saved inputs
  Builder->>Editor: Open exact source revision
```

```mermaid
stateDiagram-v2
  Blank --> Editing : change or sample
  Editing --> Saved : verified append
  Editing --> Editing : refused save or cancelled navigation
  Saved --> Editing : revise
  Saved --> Draft : use selected outputs
  Draft --> Saved : open source
  Draft --> Draft : rerun
```

[The evaluator](src/world-core.ts) walks only the selected dependencies. It computes shared inputs once, keeps typed values separate from display text and reports unresolved evidence or cycles. [The model registry](src/world.ts) selects the available definitions. A descriptive link cannot execute a rule. [The editor](src/world-view.tsx) and [its session](src/world-session.tsx) separate model edits from layout, focus and playback. Geometry persists in a revision, but moving a card never changes its result.

The [host](src/world-host.tsx) keeps the local revision ID in the URL. [Storage](src/world-storage.ts) uses fresh record keys and checks the parent and readback. [App Builder](src/world-app.tsx) displays the saved result and reruns the selected dependency closure. The read-only compatibility adapter recognises the earlier flat record and its trace in memory. It selects the original operation semantics. Reading a saved revision never rewrites its bytes. A new save appends a separate revision. Existing G7 controls stay separate. Local records have no shared ownership protocol, independent authority check or backup. Clearing browser data removes this history. See the [walkthrough](../README.md#build-a-world) and [coverage](../contracts/preview/COVERAGE.md#world-builder).

## Architectural decision

The modeller needs to follow an evidence claim into a specific application and return without changing the application. For the original G7 study, keep one typed state and two views on the same immutable fixture catalogue. The catalogue controls sample publications, the experiment controls use of each pin, and local storage owns only saved copies and example histories. The standalone page has no capability to publish, submit, deploy or pay. The separately enabled loopback sandbox can create one test ticket as described below. This distinction keeps an incomplete draft useful while source and STDO Builder protocols change.

Use TypeScript, React for keyed keyboard-accessible views, Zod for single-source schema validation and esbuild for one portable offline page with local fonts and icons. A pure transition function and explicit command interpreter isolate browser effects. Use whole cents and fixed UTC example times. The interactive diagram is a projection of named operations with native button equivalents. No editable geometry serves as proof of a binding.

```mermaid
classDiagram
  Catalogue "1" *-- "8" Publication
  Publication "1" --> "1..*" Claim
  Publication "1" --> "1..*" Entity
  Draft --> Publication : optional base
  Plan --> Publication : exact pins
  Run *-- Plan : frozen inputs
  Library *-- Draft
  Library *-- Run
  State *-- Library
  State *-- Plan : working copy
  State --> Publication : inspect
  Update --> State
  Update --> Cmd
  Runtime --> Update : Msg
  Runtime --> Cmd : interpret
  Runtime --> Storage : read and write local library
  View --> State : read
```

## Interaction contract

The shared schemas in `src/contracts.ts` own all portable data. The catalogue supplies source identity, publication and relationships. A local draft describes a proposed contract. Edits to prose cannot introduce executable code. The bounded trial interpreter accepts only defined knobs. A stored run fixes scenario inputs and the complete ordered observations. The sample catalogue and interpreter share a storage format identity. Incompatible records are refused. The runtime validates inputs before hydrating, admitting edits or recording results. No server types are guessed.

| View | State and Msg | Update and command boundary |
|---|---|---|
| World Builder · Model library | Catalogue key, inspected revision, section, query, path, draft, comparison, focus and modal. Select, search, inspect, edit, save, discard, compare, try and return. | Read-only selection is separate from the working plan. Save and discard ask the local library to replace one snapshot. Migration makes an experiment copy. Unavailable publication has no command. |
| App Builder | Working plan, projection, step cursor, frozen runs, recovery observations and source return. Modify, step, run, recover, reset, reopen, compare and inspect. | Run derives observations, then requests a local save. Changing parameters invalidates the working trace. Navigation and reviewing the potential deliverables issue no business command. |

Both use the same State → ViewTree projection and Update taking State and Msg to State and ordered Cmd values. Browser events and host results become messages. The subscription set covers startup, keyboard navigation, dialog cancellation and changes in the local library. The interpreter owns focus, dialog lifecycle and local I/O. Save carries previous and proposed snapshots and a correlation key. Confirm by readback. Keep the last confirmed snapshot on refusal or unknown completion. Require observation before further writes on uncertainty. Re-enter via the local snapshot on restart. This is a single-user demonstration. A competing edit requires reloading the current library. No cross-device consensus is claimed.

```mermaid
sequenceDiagram
  actor Modeller
  participant View
  participant Update
  participant Runtime
  participant Storage
  Modeller->>View: Inspect fixing from a process path
  View->>Update: Inspect exact model revision
  Update-->>View: Source, evidence and return path
  Modeller->>View: Save an edited copy
  View->>Update: Save draft
  Update-->>Runtime: Save correlated snapshot
  Runtime->>Storage: Compare, write and read back
  Runtime->>Update: Completed, absent or unknown
  Update-->>View: Confirmed draft or recovery route
```

```mermaid
sequenceDiagram
  actor Author
  participant Library as World Builder
  participant Process as App Builder
  participant Simulation
  Author->>Library: Try a different pin
  Library->>Process: Change working copy only
  Author->>Process: Run
  Process->>Simulation: Bound inputs and supplied responses
  Simulation-->>Process: Trace with eligible facts and gaps
  Author->>Process: Inspect evidence
  Process->>Library: Open exact branch with return path
```

```mermaid
stateDiagram-v2
  [*] --> Inspect
  Inspect --> Editing: new or derive
  Editing --> Saving: valid local snapshot
  Saving --> Inspect: confirmed
  Saving --> Editing: refused
  Saving --> Uncertain: readback unavailable
  Uncertain --> Inspect: reload confirmed records
  Inspect --> Experiment: try copy
  Experiment --> Experiment: revise inputs or step
  Experiment --> Saving: store trace
  Experiment --> Inspect: follow source
```

## Proof plan and limits

Use deterministic message replay in `tests` for selection, model changes, local refusal, uncertain results and observation, plan changes, run identity and source restoration. Inject keys through state, dates and responses through example inputs. No wall clock, network responses or randomness participate in the calculation. Browser checks cover the built views, keyboard navigation, focus return, persisted copies, refusals, narrow layouts and automated accessibility checks. Use WCAG AA, landmarks, ordered headings, labelled native controls, dialog focus containment, visible focus, live status and text for all states. The [review cases](../contracts/ux/REVIEW.md) and [trade walkthrough](../specification/requirements/TRADE.md) define the comparison. Owner decisions, evaluation, runtime performance and any actual external action remain open.

## Provisional implementation checkpoint

The local Writer works from ticket `261220-135643-6e41-i-want-to-build` under installed STDO 3.3.2 and the owner's admitted local study `59f3bb742ad25a03b26da3c37d84b21fb50c94fac8813ecb29b702d71c0f942a`. The design decision here applies only to the preview. Requirements, the managed design, external protocols and owner decisions remain unchanged. The SDLC default was not adopted. No assessed context coverage is claimed.

The process can project amounts and dates before execution. Lock and review outcomes appear only as their trace steps are reached. A saved recovery links its observation to the original run. Further inspections reopen that observation. Recovery never sends a second decision. A changed browser library requires observation before any local write. Preserve an open editor through readback and fork its contents into a new draft when another edit has changed its base. An unknown save remains pending until the requested snapshot or its predecessor is observed.

The local carriers cover catalogue inspection and comparison, draft editing, G7 pin and input changes, the two views, preparation estimates, review delays, lock contention, decision recovery, saved trace comparison and a read-only build review. The sample graph has fixed branches. Arbitrary composition, publication and withdrawal, allocation of competing claims, real staffing, measurements, external requests and STDO Builder observation remain outside this experiment. The owner and independent evaluator retain their decisions. The browser library has no server journal. Only successfully stored records survive a page reload.

### Local Writer observations

At the provisional checkpoint the TypeScript build produced a standalone page. Chromium exercised the current quote after the cutoff change, a lost response and repeated observation, library refresh during editing, save and focus return to the exact price branch. The page fitted 320, 375 and 1280 CSS pixels in the sampled states. Automated accessibility checks reported no violations in the sampled overview, editor, revision comparison, process and build review. These observations do not establish full keyboard or WCAG conformance. The scenario and replay suite is a separate contribution under `tests`. Its final merged results and independent assessment remain with the coordinator.

## UX-R1 repair scope

The four findings in the local UX-R1 review re-enter this study under the original G7 grant. The change keeps the existing typed browser library and simulated scenario inputs. The model owner retains the catalogue claim. Eligibility and availability in a particular run are separate observations. In the model library a single alternate revision follows the inspection path until the author returns to the application, explicitly selects a revision of that model or starts another comparison. Only migration changes the working pin. A comparison never inherits a saved approval.

A lost response reached by stepping has no saved id yet. Checking the decision record saves the interrupted trace and its observation together in one correlated snapshot. When the original is already saved, the same action adds only its observation or reopens the existing one. A denied check records the attempt and leaves the outcome unknown. Old unlinked checks remain inspectable with a warning. No original id is inferred from matching inputs.

### Repair checks

From `app_builder/ux-preview`, use the locked dependencies and run the following commands. Set `CHROMIUM_PATH` to a local Chromium executable when the Playwright browser is unavailable.

```sh
npm run build
npm test
npm run test:browser
node --test tests/repair.mjs
```

The Writer repeated all 12 focused cases in `tests/repair.mjs` against the original G7 preview and the repaired preview. All 12 exposed a failure on the original and passed on the repair. Cases cover denied access after reopening, missing evidence at both cutoffs, incompatible and disconnected prices, cycles, both revision branches, recovery from a stepped loss, interrupted readback and preservation of an older G7.1 observation without an original run ID. The repaired build also passed 38 automated cases and 9 existing browser journeys. The browser checks use fresh offline contexts. Automated contrast was inconclusive for some nodes, with supplementary palette checks in the existing browser suite. Manual accessibility review and independent disposition remain open.

## UX-R1b comparison basis

The model library follows one inspected revision along a dependency path. Opening Compare for a different input uses the current G7 working pins as the common basis of both columns. The dialog identifies those pins and the excluded preview. Each column applies only its named revision, using the same operation that creates an experiment copy. Keeping the current pin or closing the dialog restores the inspection path. An explicit copy starts with review pending. Neither navigation nor a comparison writes a run.

The same repair command now runs the original 12 cases and 16 cases for UX-R1b-01. To isolate this finding after the build, run `node --test --test-name-pattern=UX-R1b-01 tests/repair.mjs`. The new cases exercise both inspection orders, all four pairs of working pins and both cutoffs. On the preceding preview 12 cases showed a wrong amount or date. In four later-cutoff comparisons the values happened to agree and the basis was missing. All 16 now pass, including cancellation, focus return, migration of the offered side and preservation of the saved run. The build, 38 non-browser tests, 9 existing browser journeys and original 12 repairs passed again. This is local Writer verification. Independent recheck remains separate.

## Local G7 ticket handoff

The Executive's UX-W6 activation at portable checkpoint `8994eb8e8b05dd27ee9370e319cd549577f70301` admits one local handoff for this study under the installed STDO 3.3.2 basis. The original checkpoint `ae8cbedefb50eedda8fa3c9897297427511ccbbf` belonged to the scratch clone in `ux-prototype.OEVb1A9c/parent`. Its Product tree matches that portable revision. The [test target decision](../specification/requirements/DECISIONS.md#private-g7-test-target) extends the earlier read-only review solely for a dedicated empty sandbox. The installed STDO Builder owns the test ticket. No managed checkout, publication, decision, build run, deployment or business effect is authorised. The standalone page and ordinary server retain the earlier disabled behaviour.

The shared `src/handoff.ts` contract admits inspection, preparation of a saved baseline G7 run and submission with its returned review token. The reducer owns these commands, their correlation, their receipts and the separate confirmation. The browser interpreter posts only to the explicitly enabled loopback target. Opening a review observes the target and may prepare the exact proposed text without creating a ticket. Cancellation leaves the target unchanged. A stale run, mismatched review or uncertain outcome cannot authorise submission. Reopen or inspect the sandbox to obtain the original ticket identity and text. A response from a previous dialog cannot enable a new one.

## Local library recovery

A structurally valid G7.1 library can contain a run whose trace no longer replays. In that case show the valid drafts and verified runs read-only, excluding the affected run and any paired recovery record from use. Restore writing is an explicit action. It copies the exact original text to a separate browser archive, verifies the copy, checks the source again and writes only the verified subset to the active library. A conflict or failed archive leaves the active bytes untouched. An uncertain replacement requires readback before retry. Unrecognised formats and structurally invalid libraries still disable writes.

## World model stack study

For REQ-MODEL-001 and REQ-UX-001, the [B preview](../README.md#compare-the-two-previews) groups eight peer models into four layers to make relationships easier to inspect. Height expresses grouping only. Execution and authority still come from the underlying process. The interactive SVG and the selected layer’s cards use the same inspected revisions. The camera, selected layer and return path live in memory. The normal page opens the model library. An initial `#stack` sends the same typed message as **3D stack** after startup.

Opening a layer uses the existing model library, its evidence tabs and the same G7 working copy. **Back to 3D stack** restores the camera and focuses that layer. **Exit stack** restores the originating workspace and focus. A changed cutoff survives the return. Saved runs stay unchanged. Navigation can request focus only. For REQ-UX-003, the keyboard theme switch follows the system until the user chooses a palette. Its preference is separate from model storage and stays in the tab if persistence fails.

For REQ-RUN-001 and REQ-RUN-002, the [scenario comparison](src/experiment.tsx) gives a saved G7 run a separate working copy. A remains the reference. Saving B records its origin so the pair can be reopened. Build review is unavailable for a fork. These local scenarios are independent of the two source branches used for the UI comparison.

After building, run `node --test tests/stack.mjs tests/theme.mjs tests/experiment.mjs`. The [stack checks](tests/stack.mjs) cover the direct link, both palettes, camera and keyboard return, all eight sources, an alternate revision and mobile layouts. Automated checks leave some text over the scene unassessed for contrast. Full accessibility and design acceptance remain open.

## Explore the G7 example

**Working hypothesis.** Rearranging the same pinned entities may help a user distinguish where a value comes from, what was known at a cutoff and which calendar assumption sets a date. Switching between Map and Calendar must preserve identity, selection and results. Only changing the inputs should change the answer. The study tests this behaviour. Whether people find it clearer remains open.

[Explore](../README.md#explore-the-g7-example) starts a separate G7 example for REQ-MODEL-001, REQ-COMPOSE-004 and REQ-UX-001. The [model](src/explore.ts) gives seven entities stable IDs. Both views project the same publications, revisions and calculation. Eight directed links form the map. At 640 pixels and below, a compact list keeps the same entities and inspector available. The inspector also connects the buyer to the payable and the hub to the price. Following the links from either end reaches the same record. G7 identifies the confirmation and G7-PAY the derived calculation.

The [state transition](src/state.ts) keeps the selection, back and forward trail, pins, view, query and sample plan together. The [view](src/explorer.tsx) sends typed messages. Navigation can request focus only. Opening `#explore` defers the model library read until exit. Leaving discards the exploration and restores the original workspace. The tour never edits a model, saves a run or contacts STDO Builder. No persistence policy for future workspaces is decided here.

The cutoff controls which fixing is eligible. Changing the calendar leaves the price alone. Unknown Monday coverage prevents a due date and review while retaining the amount. Review is a requirement for later action. No approval is observed. See the [coverage and remaining checks](../contracts/preview/COVERAGE.md#explore-the-g7-example).

## Canvas authoring

Can an author assemble a payable by choosing the result, seeing its dependencies and trying the sequence before keeping a draft? The [canvas](../README.md#compose-a-payable) uses the same seven G7 entities as Explore. A fresh canvas includes all seven. Entry from Explore copies the current assumptions and uses the union of pinned and selected entities when present. Exiting restores the originating view. The [canvas view](src/canvas-view.tsx) keeps pan, zoom and card positions separate from identity and connections.

**Entities** shows the sample evidence. **Algorithms** traces the chosen result through fixed mappings. Buyer and hub are inputs. Delivery, price, date, payable and review are runnable results. Missing context requires an explicit addition. The [evaluator](src/trade.ts) runs only the required branches. A payable shares one delivery. Review adds capacity and handover when reached. Missing Monday coverage preserves the amount and blocks the date and dependent review.

**Simulation** reveals results through the cursor. The [model](src/canvas.ts) asks the [browser](src/browser.tsx) for one 900 ms playback tick at a time. Stop, seek and edits invalidate queued ticks. Layout changes preserve the trace. The delivery at 15:30 UTC and eligible fixing at 15:55 or 16:05 come from publications. The available reviewer’s 16:25 decision is simulated. Other events follow operation order without an invented time.

**Compose** captures a named, paused snapshot with revisions, ordered operations, mappings, inputs, cursor and layout in memory. [App Builder](src/timeline.tsx) can reopen a copy or combine a G7 price fixing and settlement date. The new payable takes pricing from the first draft and calendar coverage from the second. It retains both source IDs. The original drafts, saved runs and test ticket remain separate. Reload clears the drafts. Use [World Builder](#world-builder) for editable graphs and persistent local drafts. Publication remains open. See [coverage](../contracts/preview/COVERAGE.md#canvas-authoring).
