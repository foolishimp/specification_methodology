# World canvas

Jim selected this local prototype’s [canvas experience as the foundation for Multiverse](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#experience-baseline). The same app can be explored as buildings, connected systems or a sequence of computations. Each application owns its inputs and has its own runs. The canvas can also hold multiple instances of the same model.

The [proposed architecture](ARCHITECTURE.md) separates each viewport from the simulation and explains which capabilities can run locally or in the cloud. This preview still runs in the browser.

The [STDO and Builder trial](viewport/README.md) exercises a separate local process with real reading lists, two independent viewports and the same bounded observations available through MCP.

The [Harbour Works trial](trial/README.md) runs a six-command schedule while panes follow, pin and reconnect. It also measures work and response size through the browser using the static Builder catalogue. See the [T-037 restart instructions](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#clean-restart) for the verified installation and open decisions.

The [editor checks](../../../../.ai-workspace/work/T-039-beta4/INTEGRATION.md) cover a bounded World and Systems view, a 16-step timeline, private split layouts, saved places, and the citation and Play journey in Projects. The [current record](trial/evidence-recursive-v4.0.0-beta.4.json) pins the changed sources. The [comparison](compare.mjs) still checks the answers from the [first editor](comparison-editor.json) and [original run](comparison.json).

## Open the canvas

From the repository root with the main tenant's existing dependencies, run

```sh
node app_builder/build_tenants/main/studies/world-canvas/build.mjs --serve
```

Open the printed loopback address in a browser. Choose **New world** or reopen a locally saved project. With the example models installed you can also choose **Harbour Works** or **Paired terminals**. Append `#harbour` or `#nested` for direct entry to a paused example. The preview lasts 12 hours or until Ctrl+C. Its link to the [earlier inspection experiments](../project-play/README.md) uses the separately built Project Play page. The canvas is also a self-contained offline file at `app_builder/build_tenants/main/dist/multiverse-lab/world-canvas/index.html`.

## Try one machine three ways

1. In **Harbour Works**, run **Energy terminal**. Its wind farm supplies the oil operation on Shipment 42. The other app, **Industrial park**, remains untouched.
2. Select **Systems → Expand operations**. Inspect **Electrical energy** and then **Power cost**. The coloured connection crosses the boundary between the two models. Follow the inputs in the inspector. Collapse to go back to the buildings.
3. Open **Timeline**. The columns are the evaluator's ordered steps. Each row belongs to one model instance. Select a step and return to **World**. The time control and inspector keep that position. Replay advances through the recorded results without invoking the evaluator again.
4. **Duplicate app** preserves the composition and gives the copy fresh identities. Run it, select its wind farm, change Power from 10 to 15 kW and run again. Use **Run history** to inspect the earlier revision. The original terminal retains its own run.
5. **Save as model** puts a snapshot of the application in the build tray. Create another app and place that model twice. Each placement retains the component identities, revisions, layout, inputs and wires. The old runs stay with the original application. Changing an input in one placement leaves the other alone.

## Open a world as a canvas

Choose **Paired terminals** and run the pair. Click the diagonal arrows
on **East terminal** to give it the entire pane. You can also open a model
from its heading or the area list. Pan, zoom and move **Electrical energy**
in East. Open **Oil P&L** the same way to work with its individual operations.
Drag operations freely or use **Arrange to fit** to group them by dependency.
Selecting one takes you to its step in the original run.

Use **Parent canvas** or Escape to go up one level. Use the path across the
top to jump to an ancestor or **Main canvas**. **Back** follows your visits.
Reopening East recalls its camera and layout. West and a second pane each
have their own view. **Save place** keeps these views between sessions.
Project downloads contain the model and runs without private placements.

Each entry starts a fresh coordinate system. You can repeat the same action
at every level of a finite composition. The depth of the inline preview
and the length of Back history do not limit entry. Available memory and
storage limit real projects. An application can contain up to 64 executable
operations across all its models.

## Tune a pane

Open the **Advanced systems** gear on the canvas toolbar in World or Systems.
Drag the title to move it or the corner to resize it. Leave the panel open
and try a spread on a model. Press Escape to close it.

* **Canvas** moves the full view around the pointer. **Under pointer** magnifies
  one occurrence about its centre. By default, start another gesture on a
  newly exposed child to magnify it. Blank space leaves this view alone.
* Point at the map and **tap Shift** to switch the zoom target in that pane.
  The button beside the zoom controls shows the target and switches it too.
  The choice stays in effect until you switch back. Local scales stay in
  place. Use **Clear local zoom** or **Fit all** to remove them.
* Roll **forward to zoom in** and **backward to zoom out** in both modes.
  Keep the pointer still to reverse a roll on the same model as it opens.
  Move to a child or pause for a moment to start a new roll on that child.
* **Hold Shift** during a pinch or wheel roll to use the other target once.
  Start the pinch with Shift down. The gesture keeps its target until it
  ends. Shift-wheel zooms in every input mode. Scroll sideways without
  Shift to pan. Shift with an arrow keeps its editing shortcut.
* **Levels** controls when a reveal begins, when the first model opens,
  when children open, how far to fit and how many levels may open. Percentages
  refer to the scale of each model. Raise Maximum detail, then Fit target,
  to allow higher thresholds. HUD detail overrides still take precedence.
* In **Levels**, turn on **Freeze parent and drill through** to continue
  the same gesture into the pointed child. Use Automatic detail. The first
  model stops at Enter model and each child stops at Drill through. A gap
  inside a parent chooses its nearest child. Zoom out to unwind the branch.
  Travel stops when the operations are visible or the drill depth is reached.
* **Speed** controls pinch, wheel, panning, step size, transition time,
  scroll device and motion. **Limits** sets minimum zoom, maximum detail
  and the margin around detail. Entering a model takes priority over the margin.
* **Reset tuning** restores this pane. **Save defaults** remembers the
  preferences in this browser for new canvases. **Save place** also remembers
  the view and individual magnifications. Project downloads contain none of these.

## Arrange to fit

| Control | What it does |
|---|---|
| **Fit all** or Home | Frame the current canvas and clear local magnifications. Keep private sizes and placements. |
| **Zoom percentage** | Reset zoom to 100%. |
| **Arrange to fit** in the toolbar | Separate the visible zones and their contents at this zoom. Run it again to repack after manual moves. |
| **Arrange to fit** in a heading | Repack just that composition and its children. |
| **Restore layout** | Clear private positions, sizes and tile order at the current zoom. The curved arrow in a heading restores that zone. |

**Resize a zone.** Drag the lower right corner of an open composition or
operations card. The zone grows around its centre. Focus the grip and use
arrows for small changes or Shift + arrows for larger changes. Press Enter
to return that zone to its default size. A split updates the available room.

**Move an element.** Drag a child building or an open card's heading to
move it within the frame. The first move engages the layout. Drop it near
the centre of a sibling to exchange places. On the main canvas, zoom in
and drag a model's heading to move it privately without first arranging
the pane. Moving an ordinary closed building in the main draft edits its
position. Wires follow the displayed placements.
Press Escape before releasing to cancel. With the building or heading
focused, use **Shift + arrows** to nudge. Add **Option** on Mac or **Alt**
to exchange with the previous or next child in layout order.

**Move an operation.** Drag one tile onto another inside an arranged card.
Use Shift + drag in an unarranged card. Shift + arrows also exchange tiles.
The recorded step numbers stay with their operations. Click a tile to
inspect it. Drag open space or use the middle button to pan.

**Back** revisits the previous view. **Save place** remembers this pane's
layout. The application, run and other panes stay unchanged.

## Zoom into a model

Point at a building and roll the wheel forward or spread two fingers. The
operations contributing to its outputs appear where the building stood.
Pan to a neighbour by dragging open space or using the middle button.
Reversing the zoom brings the buildings back. **Fit all** shows the overview.
Each pane has its own camera. The recorded step stays paused until you
select another step or play the trace.

Start **Paired terminals** or append `#nested` to the canvas URL. Run the
pair. Zoom through **East terminal** into **Electrical energy**. Drag from
there to **Oil P&L**. The run stays on West's step 36 until you select
an operation. Choose **Power cost**, then **From Electrical energy** in the
inspector to follow the actual supplier. In the **West terminal** inspector,
switch **Power cost · Energy** to East and run again. West's internal wire
disappears and following its power cost now leads to East. Switch back to
**Internal** to restore West's own supply.

Beside **Fit all**, choose the input for this pane. **Auto** starts with
wheel steps for zoom and fine scrolling for pan. Choose **Mouse** if a
fine wheel pans. Choose **Trackpad** for two-finger pan and pinch zoom.
Pinching zooms in every mode. The map uses the gesture midpoint as its
anchor. Physical macOS trackpad evaluation is still open.

For keyboard travel open **List** and choose a component under its parent.
On the map use **+** or **−** to zoom. **Fit region** or **0** fits the
open placement at the centre. **Drill up** fits its parent. **Fit all**
or **Home** returns to the project. **HUD → Detail** can hold the current
level while you move. The camera percentage is relative to the pane.

## Keep a visit

Open **Paired terminals**, choose **Run app** and enter **East terminal ›
Electrical energy** from **List**. Inspect **Interval**. Choose **HUD →
Location → Keep subject**. The view stays put. Hide the HUD, fit the project,
then open West from List. **Back** retraces the visits through the overview.
**Kept subjects** goes straight to East. A visit includes the camera, nested
placement, question, drawing and exact run occurrence. A missing revision
stops a return. If you undo an edit and take a different path, the new
draft gets a fresh revision. A visit to the discarded branch stays unavailable. **Save place** preserves each pane's kept visits and its
last 128 departures on this device.

## Choose detail by path

1. In **Paired terminals**, open **HUD → Areas**. Search for `east/port` and choose **Focus**. East opens down to Oil P&L. West and Electrical energy stay compact. The camera and playback step stay where you left them.
2. Clear the search. Set **West terminal › Electrical energy** to **Maximum** to compare both branches. A child set to **Inherit** uses its parent's rule. **Automatic** uses the actual zoom at that placement. **Minimal** keeps it compact unless an open descendant needs the path.
3. In **Detail**, choose **Hold** to keep the open paths while zooming. **Minimal** keeps the current route and folds the neighbours. **Clear area choices** restores automatic zoom transitions. **Back** restores the previous view.

## Arrange the HUD

Open **HUD** in either pane. Turn on **Minimap** and choose the arrow
beside its heading to detach it. Drag its title to move it and its lower
grip to resize. Both grips accept arrow keys. Hold Shift for one pixel.
Escape cancels a drag. Collapse keeps the size. Hide keeps the position
until you turn that instrument on again. Dock returns it to the tray.
Closing the tray leaves detached instruments visible. Narrow panes put
them back in the tray until there is space.

Use **HUD layouts** to name and save up to twelve instrument setups
in this browser. Pick a name to apply it in the current pane. The camera,
run, question, detail and private arrangement stay in place. **Reset HUD**
restores the initial tray, automatic motion and detail. Saved layouts,
places and pins survive. Use **Save place** for a whole visit.

**Location** follows the open path. **Activity** offers the last six
departures. Choose a **Minimap** marker to centre the map.
**Inspect this canvas** captures a visit alongside the running control
revision, selection, camera, pane and permitted window. Change the step
or move the map. **Close inspection** keeps your changes to the view.
**Return to visit** checks the captured address before going back.

## Compare one run in several panes

1. Choose **Split right** or **Split below**. A keeps the draft. B, C and D are independent comparisons. Each starts paused on the active pane's reading. Select a letter to focus that pane before splitting again.
2. Try **World** in A, **Systems** in B and **Timeline** in C. **Link subject** tracks the selected placement. **Follow live** follows the current project and time. **Pin here** holds the reading. Each camera stays private.
3. Drag the dotted divider. Release to keep the size or press Escape to cancel. With the divider focused, use the arrows along its axis. Home and End set the limits of 18% and 82%. Enter or double-click restores equal space. Narrow layouts scroll to keep every pane usable.
4. Choose **Save place** with all comparisons included. Reopen it from **Projects → My views** on the same device. The layout remembers each camera, detail setting and input choice. It cannot restore a withheld comparison. **Close pane** removes a comparison from this layout.

To compare a frozen result with live time, open **Harbour Works**, run the
app and select **Step 3 · Electrical energy** in Timeline. Return to World.
In **HUD → Observations**, enter a question and choose **Pin observation**.
The new pane starts at 30 kWh. Change Power in A to 15 kW and run again.
In B choose **Follow live** and expand **Observation**. The original
question, source revision and 30 kWh result stay beside the new reading.
**Return to pin** detaches B from live time. A keeps the changed project.

See [the control models and checks](../../design/editor/README.md#governing-the-canvas-controls)
and [the comparison with Navigation 5 and viewport history](../../design/editor/README.md#navigation-comparison).

Earlier files containing only flattened operations still open. To get a
component map for one of those models, save it again from the original
application containing the placements and wires. The old file alone cannot
identify the lost boundaries.

## Build your own

Choose **New world**. The tray starts empty. Select **New model** to build your own, then pick it from the tray and click a location. **Save as model** lets you place this application inside a second one.

To try the optional calculation, select **Add examples** and place **Electrical energy** and **Oil P&L** in the same application. In the oil inspector switch **Power cost · Energy** from the internal calculation to the other building. Placing the buildings nearby has no computational effect. Disconnecting returns to the local calculation. Move or rename instances independently.

Use **New model** to define a measure, addition, subtraction or ratio with a purpose and input unit. Place it from the tray and edit its inputs. Model operations, port checks and results come from [World Builder](../../code/world.ts). An incompatible input can block a result. The inspector shows the issue.

Drag open space to pan. Dragging a top-level building in the active draft edits its placement unless you arranged the pane for private moves. For private moves inside a model, use [Arrange to fit](#arrange-to-fit). Use the wheel in Mouse mode to zoom around the pointer. **Fit all** recovers the overview. The inspector’s model count opens a list for direct location. Focus the canvas for arrow keys, Shift + arrows to move the selection, plus and minus to zoom, Home to fit and Escape to cancel placement. Enter places the chosen model at the centre. The Inspector button opens the side panel on small screens.

## What is kept

**Save project** uses browser storage for this origin. Use **Download project** and **Open canvas file** to move between browser profiles or ports. Save or download before replacing an open project. Files use `multiverse.canvas-study/1` and include local models, layouts, inputs, bindings and saved runs. Treat their contents as project data. Reopening pauses and selects the current revision. Camera, playback position and undo stack are session state. Saved trace content is unverified. Opening a file never executes it. A new run starts a fresh undo history for draft edits.

## Evidence and boundaries

Run `node app_builder/build_tenants/main/studies/world-canvas/check.mjs` from the repository root. The [design](DESIGN.md), [candidate operations](candidate/machine.ts), [state checks](workspace.test.mjs), [machine checks](machine.test.mjs), [comparison](comparison.json) and [browser journeys](browser.mjs) describe the experiment. The [comparator](compare.mjs) checks exact candidate, supplying code and model data identities and compares the run with the original evaluation.

| Shipment 42 example | Power over three hours | Net P&L |
|---|---:|---:|
| Original internal calculation | 5 kW | $15,897 |
| Meter nearby, disconnected | 5 kW internally | $15,897 |
| Meter connected | 10 kW | $15,894 |
| Independently edited copy | 15 kW | $15,891 |

These are synthetic results. The existing evaluator allows 64 operations per assembled application. The camera has no fixed map edges. The timeline shows computation order and supplied evidence dates. A shared, continuous clock, business-time event replay, inter-app execution and production project migration remain open. This is a separate build with no live commands, desktop automation or changes to published models.
