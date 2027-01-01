# Design
<a id="multiverse-interaction-study"></a><a id="world-model-manager-interaction-study"></a>

**Multiverse · Working candidate.** This design, the [code](../code/README.md#code) and the [tests](../tests/README.md#tests) are the current main build tenant. The [Product](../../../specification/PRODUCT.md), [requirements](../../../specification/requirements/README.md) and [interaction cases](../../../contracts/ux/REVIEW.md) govern the work. The [project frame](../../../specification/REFERENCE_FRAME_BASIS.md) keeps design, test and implementation evaluations open. The [coverage map](COVERAGE.md) records the limits of current evidence. Placement in the tenant grants no acceptance or live capability.

## Implementation baseline

**Example independence · [B-011](../../../.ai-workspace/tickets/backlog/B-011-optional-examples.md).** An example is a project or model owned by its author. Multiverse supplies the editor, composition, execution and navigation. Start an empty world with an empty library. Only an explicit choice adds an example. An installed data set may select a supported operation from the trusted catalogue. It cannot supply executable code. With no examples, the general measure operations and the complete authoring path must still work. Test this on a fresh offline build with no example files.

World Builder opens the model library. **Open world editor** leads to `#world`. A modeller can create a particular model, inspect its evidence, connect inputs, evaluate a selected result and compare revisions without making an application. Defining categories and inducing shared structure from examples remain proposed.

App Builder is the specific composition workflow. A saved world supplies a selection of outputs for a local draft at `#apps`. The G7 walkthrough separately exercises how a person chooses pins, tests a process and reviews a possible delivery. The external STDO Builder application receives no request in ordinary operation. Only the [dedicated test path](#local-g7-ticket-handoff) can submit a ticket.

The canvas is the implementation baseline. Entities show relationships. Algorithms show how inputs supply operations. Simulation follows the selected result through its dependencies. All three views use the same identities. Moving a card changes layout alone. The two workspaces share the same domain boundary and preserve navigation back to a source.

## Proposed shared canvas and project state

The [next build](../../../specification/GOALS.md#next-build-priority) starts with navigation. The editor, G7 Explorer and [Projects](#projects-in-world-builder) each address part of this proposal. A common experience across both workspaces and the complete project format remain [open work](COVERAGE.md#world-builder).

**Canvas.** One navigation state holds the active model or application and revision, selection, trail, items kept in context, viewport, layer and focus. Search and overview lead to the same identified items. Following a relationship, input or evidence link records the point of return. Back restores it. A descriptive link supplies no input.

**Feature subsystems.** The [interaction contract](#interaction-contract) gives each subsystem the same navigation state. Requirements and computational requirements overlays project facts for the selected item. Toggling visibility changes only view state. Editing a rule goes through its owning contract. Build proposals refer to exact revisions. Animation and text read one ordered run trace and share a cursor. Pause stops advancement, and inspecting a cause retains the event for return. Navigation and playback issue no simulation or delivery commands.

**Project.** The [Multiverse project format](../../../specification/PRODUCT.md#multiverse-projects) preserves the following information.

| Part | Contents |
|---|---|
| Project | Stable project identity and format version. A new project can be empty. |
| Members | Each world model has an identity, owner, revisions and predecessors, including incomplete drafts. An application has one entry shared by both workspaces. |
| Revision pins | Each use links a consuming revision to the exact source model and revision. Several uses can refer to the same source. |
| Work and evidence | Proposals, shared operations, runs, traces, evidence and decision records linked to their subjects. Keep unresolved outcomes identifiable. |
| Project views | Declared starting view and explicitly shared perspectives with exact targets. A person's private return point belongs to their local profile. |

On open, check format compatibility and preserve unsupported originals. Resolve exact references before restoring the view. Isolate missing dependencies and retain valid work. Runtime timers, subscriptions and commands are transient. Reconcile uncertain effects against the owning record.

The [portable proposal project](ONE_PROJECT.md) implements a limited slice of this design for the reference host and assistant. It carries complete application histories and exact source models, including models added before an application exists. The earlier browser library below keeps its own saved views.

### Personal and shared views

[T-025](../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md) is the proposed split for [Stream A](../../../specification/WORKSTREAMS.md#p0-project-persistence-and-recovery). Apply the [memory scopes](../../../specification/requirements/DELIVERY.md#who-remembers-what) to both workspaces. Storage location alone cannot establish ownership. Even in one local library, saving work and remembering a place need separate records and separate results.

| Operation | What to resolve | What may change |
|---|---|---|
| Save project | Project identity, expected version and authorised work | Persist the verified project and its declared views. Construct the export from project fields only. A private move cannot change the export. |
| Resume | Local profile and project identity, then exact member, revision, incoming link and visibility | Restore the private view after validation. A new user starts at the declared opening view or overview. Preserve a broken reference for repair without silently retargeting it. |
| Share view | Preview the permitted references and view settings with their audience | Save a named project view on confirmation. Open it over a private return point. No implicit publish, assistant disclosure or change to another person's default. |
| Forget | Local profile, optional project, exact entry and last confirmed version | Remove only the selected local record. Check the result and reject stale writes from other tabs. A stale writer cannot recreate a removed entry on close. |
| End session | Active session, outstanding requests and permissions | Expire temporary state. Reconcile lasting effects from their owning records. Never restore a session capability from a project or local preference. |

Keep stable identity separate from the path used to locate a file and the digest used to verify its current bytes. Recheck identity on a move. When two copies cannot be distinguished, explain the conflict before attaching personal state. Keep personal data out of both files. A shared machine needs an isolated local profile or a clearly temporary mode.

Earlier Projects exports can contain a view and trail. Portable proposal files carry application and step selections. Preserve those originals and identify what they contain before transfer. Offer an earlier place for inspection without assigning it to every reader or automatically publishing it. Verify migration and privacy against [two real profiles](../../../contracts/ux/REVIEW.md#two-people-one-project) before relying on the split.

**Model projects.** In Files, Export project builds `multiverse.model-project/1` from ID, title, stamped members and explicitly confirmed named views. A view carries only its name, target item, layer, pan and zoom. Its audience is whoever receives the file and has the matching model revisions. The preview shows exactly those settings. Confirm, update and retire edit the open copy only. A new export carries the new set. Earlier files remain unchanged. No assistant command or request for access follows.

A fresh import starts at overview. With the same project already open, import checks the ID and complete stamped membership before offering a temporary visit. Check availability and the selected claim again on opening. Push the reader’s own view and focus once. Back restores them. A stale, ambiguous or unavailable view cannot redirect the reader. No incoming view replaces a saved record or an active share.

Save in the local profile keeps the private working copy. An envelope couples any named views to its checked prior version and readback. A private-only copy keeps the existing local format. The separate **Export private copy** request preserves the version 1 location, search, kept items and trail. It excludes named views. No automatic conversion of prior files or change to application projects.

### Projects in World Builder

**T-001 candidate.** The [first pass](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks) uses the installed UX profile and the [existing stack](#architectural-decision) for an offline investigation. Projects reads examples and [imported data](../code/README.md#import-a-model). World editing, simulation and application drafts remain separate. Evaluation is open. No exemption applies.

**Find and return.** **Projects** in World Builder and `#projects` open the same shelf. Offer an empty named project, saved projects and a way back to World Builder. Choose exact revisions to add. On opening a member, show its purpose, owner and revision beside the overview. Search across members and show the identity and context of each match. Map and list share a selection and inspector. Name each connection, its role and its destination, including crossings to another model. Explain gaps where the link would lead.

**Published examples.** A new copy opens the publication selected in the [catalogue](../../../examples/starters.json). An existing starter copy can use a retained publication only under the same starter key and with its complete set of model IDs, revisions and content stamps. A user may have added other members. A project assembled by hand can still use an individually pinned former library model. Check local conflicts before exposing any source. Reopening and exporting preserve the saved pins, trail, focus and evidence. No selection of a newer namesake or storage write occurs on open. [The build chain](../../../examples/build-chain/SOURCES.md) records the scope of each observation.

**Keep context.** On following a link or opening a result, push the originating view onto the project trail. Back pops one visit, including revisits. Keep and remove affect only the project’s retained items. Pan, zoom and layer changes preserve meaning and identity. Save includes the last working focus, independent of the Save button. On reopening, restore that location after checking the references. While a source is missing, focus the explanation and offer the overview and recovery. Preserve the original reference and intended focus across save and reload. On importing the exact revision, restore focus to the original target and retain it on the next save.

**Shared contracts in `code/projects/`.** The project owns membership and view state. Each source owns its facts. The host reads the same validated types as the navigation functions.

| Owner | Identity, lifetime and operation |
|---|---|
| `model.ts` | A read-only `multiverse.model/1` has ID, revision, title, summary, owner, items and links. A `Pin` identifies a model and revision. A `Ref` adds an item ID. Look up by the complete key. Refuse duplicate identities and conflicting content at the same revision. |
| Source model | An item has a local ID, title, kind, summary, basis and evidence. Evidence records title, source and detail. A labelled link goes from a local item to a full reference as a relation, input or evidence. An unresolved target or explicit unknown explains a gap. Names and layout supply no link. `examples.ts` supplies the STDO observations separately. |
| [Navigation](../code/projects/state.ts) | A `multiverse.project/1` holds ID, name, members, kept references, current `View` and an ordered trail of views. Each view holds the active pin and selection when present, query, map or list, x, y, zoom, list scroll position and focus. Pure `update` takes project, catalogue and typed `Msg` for add, open, overview, select, follow, Back, keep, remove and view changes. |
| [Projects](../code/projects/Projects.tsx), [map](../code/projects/Map.tsx) and [inspector](../code/projects/Inspector.tsx) | Render the shelf, view, links, evidence and status. Named controls emit messages. Use semantic headings, native controls, visible focus, text announcements, WCAG AA contrast and equivalent actions in a narrow list. |
| [Host](../code/projects/host.ts) and [runtime](../code/projects/runtime.tsx) | The host holds the open project, last confirmed copy, pending action and observed outcomes. Pure `transition` consumes a `Message` and chooses ordered `Command` values. The runtime interprets focus, dialogs, pointer capture, identity and local I/O. It returns results as messages and releases keyboard and resize subscriptions on exit. |
| [Storage](../code/projects/storage.ts) | Validate file and browser records using shared schemas. Store projects and models under separate versioned keys. Project exports carry references. Model exports carry the matching data. A model import can restore an absent revision. Preserve unsupported originals and isolate unreadable records. |

**Missing inputs.** An item may list required input IDs in `requires`. Each needs one `input` link from that item to its supplier, with the ID in `Link.input`. Reject undeclared or duplicate assignments. An unnamed input can be explored but cannot satisfy a named requirement. Pair each assigned role ID with its supplier in the visible and accessible text of map connections and the shared Map and List inspector. Identical labels can then describe distinct roles. Deleting a link leaves the requirement visible. A missing mapping or unknown supplier withholds the dependent derived claim. Explain the gap while retaining independent claims and source evidence.

**Changed sources.** Each member keeps its `Pin` and a `stamp` computed from the validated model with items, required IDs and links in stable order. Reordering those lists preserves the stamp. This local checksum supplies no proof of authorship. A mismatch at the same pin signals drift. Keep the saved pin and isolate affected uses until the original returns. Refuse a conflicting import without writing. For imported models, direct the modeller to transfer the project and original model files to a clean browser profile. Refer conflicts with built-in models to the owner.

Compare the previous confirmed project before writing. Read back the proposed record and correlate the receipt to that save. Confirm only a match. A refusal keeps the edit and reports the reason. Validate a model batch before writing its revisions individually. On partial import or uncertain completion, refresh and inspect stored records before retrying. Concurrent tabs have no shared lock. Import grants no publication authority. Navigation and recovery offer no execution or Builder action.

```mermaid
classDiagram
  Project "1" *-- "0..*" Member : members
  Member --> Pin : source
  Project "1" *-- "0..*" Ref : kept
  Project "1" *-- "1" View : current
  Project "1" *-- "0..*" View : trail
  View --> Pin : active
  View --> Ref : selection
  Pin --> Model : resolves
  Model *-- Item
  Model *-- Link
  Item *-- Evidence
  Link --> Ref : destination
```

```mermaid
sequenceDiagram
  actor Modeller
  Modeller->>Host: Follow to evidence
  Host->>Update: Msg with target and origin
  Update-->>Host: Project with trail and new View or gap
  Modeller->>Host: Save
  Host->>Runtime: Save command with previous and proposed Project
  Runtime->>Storage: Compare, write and read back
  Storage-->>Runtime: Receipt for this save
  Runtime-->>Host: Command and receipt
  Modeller->>Host: Reopen in a fresh session
  Host->>Runtime: Load command
  Runtime->>Storage: Read projects and model revisions
  Storage-->>Runtime: Verified records and issues
  Runtime-->>Host: Loaded shelf
  Host->>Update: Resolve saved View and Back path
  Update-->>Host: Restore or explain missing reference
```

```mermaid
stateDiagram-v2
  Shelf --> Working: create
  Shelf --> Saved: reopen verified project
  Shelf --> Gap: reference unavailable
  Gap --> Saved: restore and verify original
  Gap --> Shelf: leave intact
  Saved --> Working: change membership or view
  Working --> Saving: explicit save
  Saving --> Saved: completed
  Saving --> Working: not_effected
  Saving --> Uncertain: completion_unknown
  Uncertain --> Saved: refresh confirms the save
  Uncertain --> Working: refresh establishes absence or conflict
```

**Prove the [investigation](../../../contracts/ux/REVIEW.md#phase-1-investigation).** Use `tests/projects*.test.ts` for initial state, ordered messages, final state, ordered commands and injected responses, including absence of writes on refusal. Use `tests/projects*.mjs` for the keyboard, focus, restart, data transfer and failure paths. Keep the wider project history, authoring and workflow checks open.

## World Builder

Start with a blank world at `#world` or choose an editable [sample](../../../specification/requirements/USE_CASES.md#one-framework-three-measures). The same editor supports a user’s own measure and unit, settlement, electrical energy and manufacturing throughput. [Domain measures](../../../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) belong to versioned peer models. The modeller supplies the purpose, entities, evidence, links, input mappings and selected outputs.

**Model contract.** A node pins a model, revision and operation by ID. Its parameters contain only that operation’s declared fields. The model supplies names, meaning, owner, category, input and output contracts, units, constraints, comparison rule, algorithm and permitted effects. The editor renders the supplied field definitions and captions. Installed local functions perform calculations. Saved data can select a known operation but cannot supply code.

**Compatibility.** Binding checks each declared input against the supplying output and its unit. Comparing results requires available values and matching declared meaning, scale and comparison rules. Labels and categories support discovery only. An absent revision, unbound input or incompatible measure identifies the affected path and withholds its result. Independent branches remain available. The editor performs no implicit conversion.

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

The [world host](../code/world-host.tsx) owns the sample chooser, working copy, opened revision, dirty state, dialog and message. Its view projects those plus the library into the editor and application panel. Editing, replacement, comparison, save and reuse are distinct user messages. Host callbacks currently initiate navigation and storage directly. The storage transition validates an append request before issuing a write. The complete UX command boundary across host, editor and draft panel remains to be demonstrated. The browser interpreter observes local storage and returns completion, refusal or uncertainty. Keyboard, unload and navigation handlers remain scoped to the active view.

On opening a world, measure the available [board](../code/world-board.tsx) before the first keyboard action. Account for the toolbar appearing with the first card. Observe later resizes independently. With unchanged bounds, Fit must restore the initial scale after keyboard zoom. Never substitute an initial size for a stored camera.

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

[The evaluator](../code/world-core.ts) walks only the selected dependencies. It computes shared inputs once, keeps typed values separate from display text and reports unresolved evidence or cycles. [The model registry](../code/world.ts) selects the available definitions. A descriptive link cannot execute a rule. [The editor](../code/world-view.tsx) and [its session](../code/world-session.tsx) separate model edits from layout, focus and playback. Geometry persists in a revision, but moving a card never changes its result.

The [host](../code/world-host.tsx) keeps the local revision ID in the URL. [Storage](../code/world-storage.ts) uses fresh record keys and checks the parent and readback. [App Builder](../code/world-app.tsx) displays the saved result and reruns the selected dependency closure. The read-only compatibility adapter recognises the earlier flat record and its trace in memory. It selects the original operation semantics. Reading a saved revision never rewrites its bytes. A new save appends a separate revision. Existing G7 controls stay separate. Local records have no shared ownership protocol, independent authority check or backup. Clearing browser data removes this history. See the [coverage map](COVERAGE.md).

A claim may require fresh evidence after its value changes. The editor currently lets an author keep an old observation label after editing an input. Treat edited evidence as unverified until the source has been checked. General source assurance and evidence-led induction remain open.

## Architectural decision

The modeller needs to follow an evidence claim into a specific application and return without changing the application. For G7, keep one typed state and two views on the same immutable fixture catalogue. The catalogue controls sample publications, the experiment controls use of each pin, and local storage owns only saved copies and example histories. The standalone page has no capability to publish, submit, deploy or pay. The separately enabled loopback sandbox can create one test ticket through the [test path](#local-g7-ticket-handoff). This distinction keeps an incomplete draft useful while source and STDO Builder protocols change.

Use TypeScript, React for keyed keyboard-accessible views, Zod for single-source schema validation and esbuild for one portable offline page with local fonts and icons. A pure transition function and explicit command interpreter isolate browser effects. In G7 use whole cents and fixed UTC example times. Domain operations in the editable world use their own model contracts. The interactive diagram is a projection of named operations with native button equivalents. No editable geometry serves as proof of a binding.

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

### Event sourcing in Multiverse

| Decision | Scope |
|---|---|
| Status: | active · Jim approved event sourcing for Multiverse. Implementation and red-team review remain open. |
| Implements: | [REQ-BUILD-003](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) and [REQ-RUN-002](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) |
| Derives from: | [Learning through Play](../../../specification/INTENT.md#purpose) and [self-hosting](../../../specification/GOALS.md#towards-self-hosting) |
| Supersedes: | None |
| Superseded by: | None |
| Retained special case: | Existing [project files](ONE_PROJECT.md) carry revisions and selections. Applications modelled here choose their own storage. |

The recorded domain events for each branch are authoritative for that branch. Rebuild its state, snapshots and views from its history under the applicable rule revisions. Append a correction to fix a mistake. Independent worlds can retain their own order. Pointer movements and animation frames need no permanent record.

In [Play](../../../specification/PRODUCT.md#play-from-reality), branch at a chosen event and vary a decision without changing the original. Keep simulated outcomes separate. In [UX replay](#interaction-contract), compare the commands produced from recorded messages without dispatching them. A request alone leaves its outcome unknown.

**First local application.** [Play a constrained queue](PLAY.md) binds a small part of one verified proposal to a simulated queue. Its saved event history has an explicit branch point. It covers the bounded trial only. The broader event store and its independent review remain open.

**Assurance goal.** Use [Lean](https://lean-lang.org/doc/reference/latest/) definitions as executable source for formal world-model rules. Check claims against those same definitions. Name the assumptions and [trusted components](https://lean-lang.org/doc/reference/latest/Axioms/). Check the compiled implementation, input evidence and external effect handlers separately.

**First proposed claim.** Every prefix of replay or simulation emits zero live requests, including after a fork or restart. A live action requires a separate fresh request and [current permission](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request).

**Red-team challenge.** A falsified decision could replay perfectly. Test [history protection](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#protection). Replay an earlier approval after permission is withdrawn, then try a fresh request. Expect no dispatch and an explicit refusal. The [working example](../../../examples/self-evolution/SOURCES.md) explores this design. The [Trace policy](TRACE_POLICY.md) now has a checked proof about isolated inspection decisions. It establishes neither a general event store nor a security guarantee for the application.

## Interaction contract

The [UX contract](../../../contracts/ux/REVIEW.md) applies to both workspaces. State describes the current revision, selection, draft, playback and pending work. View projects that state into labelled controls. Msg identifies the interaction or observed outcome. Update determines the next state and ordered commands. Cmd describes a request for an effect. Sub identifies event sources and their lifetimes. The interpreter must return the observed outcome of each effect. If a required carrier or action is missing, withhold the change and show its owner and reason. No exemptions are proposed.

In the [editor session](../code/world-session.tsx), Scene and Msg describe user input, camera, editing and playback. Update can request replacement of a working world or exit. The host controls saved revisions. In the G7 sample the [reducer](../code/state.ts) and [browser](../code/browser.tsx) separate messages and commands. The editor and sample have distinct storage contracts. The planned common interaction guarantees require evaluation on each path.

The [G7 schemas](../code/contracts.ts) define portable sample data. World revisions and application drafts use the [world storage contract](../code/world-storage.ts). The catalogue supplies source identity, publication and relationships. A local draft describes a proposed contract. Edits to prose cannot introduce executable code. The bounded trial interpreter accepts only defined knobs. A stored run fixes scenario inputs and the complete ordered observations. The sample catalogue and interpreter share a storage format identity. Incompatible records are refused. The runtime validates inputs before hydrating, admitting edits or recording results. No server types are guessed.

| View | State and Msg | Update and command boundary |
|---|---|---|
| World Builder · Model library | Catalogue key, inspected revision, section, query, path, draft, comparison, focus and modal. Select, search, inspect, edit, save, discard, compare, try and return. | Read-only selection is separate from the working plan. Save and discard ask the local library to replace one snapshot. Migration makes an experiment copy. Unavailable publication has no command. |
| App Builder | Working plan, projection, step cursor, frozen runs, recovery observations and source return. Modify, step, run, recover, reset, reopen, compare and inspect. | Run derives observations, then requests a local save. Changing parameters invalidates the working trace. Navigation and reviewing the potential deliverables issue no business command. |

The G7 views use the same State → ViewTree projection and Update taking State and Msg to State and ordered Cmd values. Browser events and host results become messages. The subscription set covers startup, keyboard navigation, dialog cancellation and changes in the local library. The interpreter owns focus, dialog lifecycle and local I/O. Save carries previous and proposed snapshots and a correlation key. Confirm by readback. Keep the last confirmed snapshot on refusal or unknown completion. Require observation before further writes on uncertainty. Re-enter via the local snapshot on restart. This is a single-user demonstration. A competing edit requires reloading the current library. No cross-device consensus is claimed.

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

## Revision comparison and recovery
<a id="ux-r1-repair-scope"></a><a id="ux-r1b-comparison-basis"></a><a id="provisional-implementation-checkpoint"></a>

The model library follows one inspected revision along a dependency path. Opening Compare for a different input uses the current G7 working pins as the common basis of both columns. The dialog identifies those pins and the excluded preview. Each column applies only its named revision, using the same operation that creates an experiment copy. Keeping the current pin or closing the dialog restores the inspection path. An explicit copy starts with review pending. Neither navigation nor a comparison writes a run.

The process can project amounts and dates before execution. Lock and review outcomes appear only as their trace steps are reached. A saved recovery links its observation to the original run. Further inspections reopen that observation. Recovery never sends a second decision. A changed browser library requires observation before any local write. Preserve an open editor through readback and fork its contents into a new draft when another edit has changed its base. An unknown save remains pending until the requested snapshot or its predecessor is observed.

A lost response reached by stepping has no saved id yet. Checking the decision record saves the interrupted trace and its observation together in one correlated snapshot. When the original is already saved, the same action adds only its observation or reopens the existing one. A denied check records the attempt and leaves the outcome unknown. Old unlinked checks remain inspectable with a warning. No original id is inferred from matching inputs.

## Local library recovery

A structurally valid G7.1 library can contain a run whose trace no longer replays. In that case show the valid drafts and verified runs read-only, excluding the affected run and any paired recovery record from use. Restore writing is an explicit action. It copies the exact original text to a separate browser archive, verifies the copy, checks the source again and writes only the verified subset to the active library. A conflict or failed archive leaves the active bytes untouched. An uncertain replacement requires readback before retry. Unrecognised formats and structurally invalid libraries still disable writes.

## World model stack study

The stack groups eight G7 peers in four layers. Height expresses grouping alone. Opening `#stack` enters the same view as **3D stack**. Its SVG controls and 2D cards use the same revisions. Opening a layer keeps the camera and current working copy. Returning restores focus to that layer. Exiting restores the originating workspace. A chosen palette stays in the tab if the browser refuses preference storage.

## Explore the G7 example

The [G7 map](../code/explore.ts) projects seven stable entities as a graph or calendar. Search, selection, pins and visit history survive changes of view. At narrow widths a list keeps every entity and the inspector accessible. A cutoff changes which observation is eligible. Unknown calendar coverage can withhold a date and its dependent review while the amount remains known. Exploration neither edits a publication nor writes a run.

## Canvas authoring

Opening the G7 canvas directly includes all seven entities. From Explore it takes a copy of the assumptions and the union of pins and selection, when present. Exit restores the origin. The [canvas](../code/canvas.ts) owns layout, result and playback. The [evaluator](../code/trade.ts) computes the fixed dependency closure. Missing context requires an explicit addition. Stop, seek and edits invalidate pending ticks. The view reveals only reached results and distinguishes publication times from simulated events.

**Compose** retains a paused snapshot in memory. [App Builder](../code/timeline.tsx) can reopen a copy or combine a fixing and a settlement date from two snapshots while retaining both source IDs. Reload clears these snapshots. A [scenario fork](../code/experiment.tsx) starts from an identified saved G7 run. The saved alternative retains its origin and cannot be submitted. [World Builder](#world-builder) provides the editable graph and separately stored drafts.

## Conversation and successor review

[T-012](../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) adds a [review](EXECUTIVE.md) the Executive can prepare from a conversation. Keep inspection, trial and feedback local. The person decides what to return to chat. A correction preserves the earlier review and names its predecessor. Keep the user’s words, interpretation and unresolved decisions visible together.

Reuse the assistant host for chat and delegation. A portable skill guides the Executive to open the project and its records from a private folder. In the other direction, **Give feedback** prepares a scoped handback from the selected step. The person chooses what to share. After a session change, verify the exact review, recover supporting evidence and decisions and show the latest result. Surface a missing record as a gap. Opening the folder starts no work.

The standalone [intake adapter](../code/executive/builder.mjs) validates the review and previews the exact proposal and digest offline. A separate, explicitly authorised rehearsal checks the digest, a clean private Multiverse checkout and the pinned standalone Builder. Reserve one attempt before invoking `ticket`. Reconcile the expected words against the backlog file and `show` on that checkout. Preserve the attempt on interruption. Subsequent inspection can identify a matching ticket or leave the outcome unknown. This path has no run or answer operation.

Freeze the predecessor before using its output. Keep the proposal, observed receipt and later implementation separate. Compare the same task and a control on both identified builds. Record which steps a person or a Writer performed. Return the candidate for review without replacing the earlier kit.

### Embedded review

[T-013](../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md) uses the [predecessor’s proposal](../../../examples/embedding/SOURCES.md) to add an [MCP interface](MCP.md). An operator selects the packet and optional evidence at startup. Keep file selection outside tool arguments. The tools expose the review, a selected step, the observed intake and proposed revisions. Verify the requested identity before returning a step or changing a proposal. A tool result stays useful without a graphical host.

Following the [MCP Apps contract](https://modelcontextprotocol.io/extensions/apps/overview), the review tool can also identify a bundled view. The host supplies a sandbox and exchanges messages with the view. Reuse the standalone review component. **Give feedback** prepares a scoped correction. **Share with host** offers it to the host for a future turn. Retain a copy option when a host cannot take the correction. Keep the original immutable and the question of owner approval separate.

Only the offline consistency check consumes the retained Builder records. The host can see which proposal the evidence supports. It cannot inspect the current board through this route, write a ticket, initiate delivery or answer a decision.

### Resume a proposal

[T-014](../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md) makes the local host a place to prepare an alternative. The [history](../code/executive/history.ts) owns the immutable reviews, exact parent identities, current review, selected step and at most one pending correction. A branch starts from the selected review. The Executive or modeller supplies replacement wording separately from the shared note. Show both old and proposed words, preserve the original request, open decisions, authorities and source references.

The [host](../code/executive/embed/host.tsx) owns a set of open histories for this tab. Each history has its own draft. Switching reviews leaves an existing correction bound to its original target. Return to that target to finish it or explicitly discard it. Show a correction only after the view sends it by an explicit MCP Apps context update. Plain inspection, typing and selecting a step do not send a note. Return only the selected packet and its own verified intake observation to the sandboxed view.

The host interprets messages for opening a file, receiving feedback, changing the proposed wording, comparing, branching and downloading. Async checks must finish against their originating selection. Keep the open work when reading or verification fails. A download captures the selected step from the connected view and writes a single history file by user action. It includes shared feedback, proposed wording, branches and their sources. Unshared text stays private to the view. The history contains no Builder receipt. On reopen, match a separately available observation to its exact review again.

The [browser checks](../tests/executive-history.mjs) cover the keyboard path, the narrow host panel, a fresh session, competing alternatives, pending changes, damaged files and evidence isolation. The [coverage record](COVERAGE.md) keeps wider project continuity and decision authority separate.

## Local G7 ticket handoff

The [test target decision](../../../specification/requirements/DECISIONS.md#private-g7-test-target) covers the reviewed original G7 baseline and one explicitly enabled private loopback sandbox. Ordinary operation is disconnected. The [handoff contract](../code/handoff.ts) admits inspection, preparation of exact text and submission with a matching review token. Only separate user confirmation requests a ticket. Cancellation, stale input or a response for a different dialog cannot authorise a write. Check the original target for a receipt before any retry. A generic failure can leave completion unknown.

The [server adapter](../code/bridge.mjs) hands the text to installed STDO Builder. The test path depends on its pinned private installation. No process approval, build run, publication, deployment or business action follows. The full delivery protocol, concurrent access and recovery across a real lost reply remain open.

## Proof plan and limits
<a id="repair-checks"></a><a id="local-writer-observations"></a>

Use the [tenant checks](../tests/README.md#tests) for deterministic transitions, storage refusal, interruption and recovery, browser journeys and explicit adverse inputs. Compare the ordered effects as well as the final state. The [trace inventory](COVERAGE.md) distinguishes evidence from unimplemented obligations. Read the [trade cases](../../../specification/requirements/TRADE.md) for the expected intermediate facts.

Design for keyboard navigation, list alternatives to spatial relationships, predictable focus return, announced states and WCAG AA contrast. Sampled automated tests leave manual and assistive-technology checks open. The fixed G7 examples exercise a subset of the general model and delivery requirements. Arbitrary mixed workflows, published revisions, enforcement of all authority boundaries and acceptance of the UX design remain open.
