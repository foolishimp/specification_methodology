# World canvas

Jim selected this local prototype’s [canvas experience as the foundation for Multiverse](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#experience-baseline). The same app can be explored as buildings, connected systems or a sequence of computations. Each application owns its inputs and has its own runs. The canvas can also hold multiple instances of the same model.

The [proposed architecture](ARCHITECTURE.md) separates each viewport from the simulation and explains which capabilities can run locally or in the cloud. This preview still runs in the browser.

The [STDO and Builder trial](viewport/README.md) exercises a separate local process with real reading lists, two independent viewports and the same bounded observations available through MCP.

The [Harbour Works trial](trial/README.md) runs a six-command schedule while panes follow, pin and reconnect. It also measures work and response size through the browser using the static Builder catalogue. See the [T-037 restart instructions](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#clean-restart) for the verified installation and open decisions.

## Open the canvas

From the repository root with the main tenant's existing dependencies, run

```sh
node app_builder/build_tenants/main/studies/world-canvas/build.mjs --serve
```

Open the printed loopback address in a browser. It offers **New world**, **Harbour Works** and locally saved projects. Append `#harbour` for direct entry to the example. It starts paused. The preview lasts 12 hours or until Ctrl+C. Its link to the [earlier inspection experiments](../project-play/README.md) uses the separately built Project Play page. The canvas is also a self-contained offline file at `app_builder/build_tenants/main/dist/multiverse-lab/world-canvas/index.html`.

## Try one machine three ways

1. In **Harbour Works**, run **Energy terminal**. Its wind farm supplies the oil operation on Shipment 42. The other app, **Industrial park**, remains untouched.
2. Select **Systems → Expand operations**. Inspect **Electrical energy** and then **Power cost**. The coloured connection crosses the boundary between the two models. Follow the inputs in the inspector. Collapse to go back to the buildings.
3. Open **Timeline**. The columns are the evaluator's ordered steps. Each row belongs to one model instance. Select a step and return to **World**. The time control and inspector keep that position. Replay advances through the recorded results without invoking the evaluator again.
4. **Duplicate app** preserves the composition and gives the copy fresh identities. Run it, select its wind farm, change Power from 10 to 15 kW and run again. Use **Run history** to inspect the earlier revision. The original terminal retains its own run.
5. **Save as model** puts a snapshot of the entire application in the build tray. Create another application and place that model to use the composition as one block. This freezes the assembled operations and input choices in a local draft.

## Build your own

Choose **New world**. Pick a model in the bottom tray and click a location. Place **Electrical energy** and **Oil P&L** in the same application. In the oil inspector switch **Power cost · Energy** from the internal calculation to the other building. Placing the buildings nearby has no computational effect. Disconnecting returns to the local calculation. Move or rename instances independently.

Use **New model** to define a measure, addition, subtraction or ratio with a purpose and input unit. Place it from the tray and edit its inputs. Model operations, port checks and results come from [World Builder](../../code/world.ts). An incompatible input can block a result. The inspector shows the issue.

Drag open space to pan or a building in the active app to move it. Scroll to zoom around the pointer. **Fit all** recovers the overview. The inspector’s model count opens a list for direct location. Focus the canvas for arrow keys, Shift + arrows to move the selection, plus and minus to zoom, Home to fit and Escape to cancel placement. Enter places the chosen model at the centre. The Inspector button opens the side panel on small screens.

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
