# Multiverse
<a id="stdo-app-builder"></a>

Use **World Builder** to create a model, inspect its evidence and test a hypothesis. Use **App Builder** to assemble an application from selected model results. A world can stand on its own. Creating categories and inferring models from examples are [planned capabilities](specification/requirements/MODELS.md).

**STDO Builder** is the separate application that manages authorised delivery work. The local Multiverse build runs disconnected. Its simulations cannot publish, commission work, approve a payment or contact a live target.

The [private product manifest](package.json) holds the Multiverse version. The [engineering baseline](.ai-workspace/work/T-039-beta4/BASELINE.md) records the tested build, how to reproduce it and what remains open. Install dependencies and run commands in the Main tenant as shown below.

See the proposed [modules](specification/ROADMAP.md#modules) and [roadmap](specification/ROADMAP.md#roadmap) for how Multiverse could let you replay a real case in **Play** and design a system from business rules through to people, services and code.

## Start Multiverse
<a id="try-the-local-preview"></a>

Use Node.js 22.18 or later and npm. Start the local server from the Multiverse directory.

```sh
cd build_tenants/main
npm ci && npm run build && npm start
```

Open [Multiverse](http://127.0.0.1:4184/). **World Builder** opens the model library. Choose **Open world editor** to start on a blank [canvas](http://127.0.0.1:4184/#world). **Drafts** in the editor and **World drafts** in App Builder open your [saved drafts](http://127.0.0.1:4184/#apps). Stop the server with Ctrl+C.

### Start with your own application

Open the [canvas](http://127.0.0.1:4184/canvas.html) and choose **New world → New model**. Give it a purpose and unit, add it, then place it on the canvas. **Run app** evaluates it. **Save as model** lets another application use it. The tray starts empty. **Add examples** explicitly adds the available sample models to this project.

The [example projects](examples/starters.json) and [sample worlds](examples/worlds.json) are optional build inputs. Without the examples directory, Multiverse opens Projects and the canvas still works. The [isolation test](build_tenants/main/tests/independent-canvas.mjs) builds a separate copy without those files or their optional calculators.

### Follow a calculation on the canvas

Open [Harbour Works](http://127.0.0.1:4184/canvas.html#harbour). Choose
**Run app → Timeline → Step 3 · Electrical energy → World**. Zoom over the
wind farm to see the inputs and their result. Pan across to **Oil P&L**,
then zoom back out. The time control should still show step 3 and 30 kWh.
Use **Systems → Expand operations** to follow the connection to **Power cost**.

Open [Paired terminals](http://127.0.0.1:4184/canvas.html#nested) to try
two placements of the same saved model. Choose **Run app**, zoom into
**East terminal**, then zoom further into **Electrical energy**. Drag across
to **Oil P&L** and reverse the trip. **List** also opens each component by
name. Beside **Fit all**, choose **Mouse** for wheel zoom or **Trackpad**
for two-finger pan and pinch zoom. **Auto** recognises common wheel steps.

Choose **Split right** or **Split below**. Each new pane starts at the
same reading. Zoom independently and drag the divider. Escape cancels a
drag and double-click centres the divider. **Save place** keeps the view.
Use **HUD → Location → Keep subject** to keep a visit. **Back** returns
to the previous visit. **HUD → Observations** lets you pin a recorded
answer with its question and compare it with a new run.
See [what carries over from the PoC](build_tenants/main/design/editor/README.md#navigation-comparison).

Open [Projects](http://127.0.0.1:4184/#projects) and start **Canvas
controls** to trace [the rules behind these controls](build_tenants/main/design/editor/README.md#governing-the-canvas-controls).
Follow **What must stay true? → Realised by** to inspect the four inputs
to the application model. The example opens a private review copy.

### Explore a project

Open **World Builder → Projects** or go straight to [Projects](http://127.0.0.1:4184/#projects). Start **STDO investigation** to see who can authorise a task, **The build chain** to trace the effect rule to Play and Save, or **Sidecar calculus** to compare Follow with Show me. New copies open revision 2 on [STDO 3.3.5](examples/build-chain/SOURCES.md). Previously saved copies keep their pinned evidence. The standalone Builder example uses W52B.

To investigate why a requested task might wait in a project of your own, use the two library models.

1. Name your project and choose **Create project**. You can **Save** it empty. Select **STDO Method** and **STDO Builder** and choose **Add 2 models**.
2. Open either model on the **Map** or in the **List**. Explore an item, choose **Keep** and follow a named connection. Try **Search project** to find a familiar item. Compare its source with the evidence you reach in the other model.
3. Choose **Save** at the evidence. Wait for **Saved**, close the tab, reopen **Projects** and pick your saved project. Try **Back** to retrace the steps you took.

**Save** keeps your place and any named views in this browser profile and origin. For a personal backup, **Files → Export private copy** includes your search, kept items and trail. This older format omits named views.

To show someone one item, select it, choose **Files → Share view**, name the view and check the preview. Choose **Add to project**, then **Export project**. The file carries the project name, ID, exact model references and any views you added. Your private place stays out of the file. These steps send nothing to the assistant.

Choose **Export models** if the recipient needs the matching model data. In a fresh profile, use **Projects → Import JSON** for the models, then the project. Open it and choose **Files → Visit** beside a view. If you already have the same project open, use **Files → Import JSON** to preview incoming views. **Back** restores your place after a visit. You can also [bring your own model](build_tenants/main/code/README.md#import-a-model).

In Projects you can inspect examples and imported models. Use the [world editor](#build-a-world) separately to author a model, simulate it or create an App Builder draft. Exploring the STDO examples starts no work.

### Explore the living application

Open **The living application** in [Projects](http://127.0.0.1:4184/#projects).
Choose **Scenario → Try inputs** and raise **Work priority** from 1 to 3.
Recalculate to see how the same creature responds to the same reading when a
different need comes first. The [model and worked example](examples/living-application/README.md)
also open in [Review](http://127.0.0.1:4184/#review) and the world editor.

### Explore how Multiverse recovers a project

What travels with a saved project when you switch browsers? Explore Multiverse’s own recovery process in two linked models.

1. In **Projects**, choose **Import JSON** for [models.json](examples/project-recovery/models.json), then for [project.json](examples/project-recovery/project.json). Open **Project recovery**.
2. Start at **Missing evidence**. Follow **uses** to **Match the revision**, then **tested by** to **Letter in Box b**.
3. Under **Kept**, choose **The saved place**. Follow **proposal** to **A shortcut for Back**. Read the [keyboard observations](scripts/t001-transfer/README.md#keyboard-observations) behind this unrealised requirement. Importing the example adds data only.

To try recovery yourself, use a fresh browser profile. Import only **project.json** and open **Project recovery**. Read which revision is missing, then import **models.json** from that screen to restore the saved place.

### Explore the Multiverse roadmap

Search for **skin** in this data-only snapshot of the [Multiverse roadmap](specification/ROADMAP.md) to explore backgrounds and category icons. Skins and replay are proposed features.

1. In **Projects**, choose **Import JSON** for [models.json](examples/roadmap/models.json), then for [project.json](examples/roadmap/project.json). Open **Multiverse roadmap**.
2. From **Try direct Back**, follow **tests return in** to **Projects & canvas**.
3. Under **Kept**, choose **Replay a decision**. Follow **uses** to **Play and replay**.

The arrows show selected relationships. **Evidence** names all the modules that contribute to each step.

### Build a world
<a id="the-first-user-journey"></a>

On a blank canvas, give **Untitled world** a name and purpose. **Add to canvas** can add a **Measure** with your own unit. Record its claim, source and whether it is observed, assumed or unknown. You can save an incomplete world.

To try an example, start with a fresh [world editor](http://127.0.0.1:4184/#world).

1. Choose **Sample** → **Electrical energy**. In **Algorithms**, inspect how **Power** and **Interval** supply the result. The model uses 5 kW over 3 h. In **Simulation**, step through the calculation to **15 kWh**. Choose **Save** to keep the world on its own.
2. To reuse that result, choose **Use in App Builder**. Give the draft a name, keep **Electrical energy** selected and choose **Create draft**. This pins the original revision, inputs and result.
3. Choose **Open source R1**. Select **Power** → **Edit**, change **Value** to 4 and choose **Apply changes**. Choose **Save** and **Compare**. The new revision gives **12 kWh**.
4. Close the comparison. **Return to workspace** takes you back to the draft. **Rerun** still gives **15 kWh**. Expand **Inputs and operations** to see why.

Revisions and drafts belong to this browser profile and origin. Another port has separate storage. **Open** lists earlier revisions. If verification fails, use the named record to investigate. Verified items remain readable while writes are paused. Clearing site data removes local records.

### Try a research question

Use the [pilot protocol](contracts/POC.md) to choose a question and comparison, capture observations and decide what belongs in the main build. Follow the [handoff](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#canvas-decision) for an example of what the stack and canvas trials taught us.

### Explore the G7 example

The optional [G7 map](http://127.0.0.1:4184/#explore) shows one [gas delivery](specification/requirements/TRADE.md). Search for **Buyer B**, follow **receives** to **Delivery G7** and select **Pin**. Switch to **Calendar**. The same delivery stays in **My context**.

### Compose a payable

On the [G7 canvas](http://127.0.0.1:4184/#canvas), use **Algorithms** and **Compose** to save a **Price fixing** draft. Use **New canvas** for a **Settlement date** draft. **Combine** joins them on one delivery. **Simulation** shows how it feeds both results. Canvas drafts last only until reload or tab close.

### Compare saved runs
<a id="compare-the-two-previews"></a>

In **App Builder**, choose **Run & save** for the original scenario. Choose **Fork scenario**, record a hypothesis and change the cutoff. Save B, then **Reopen A**. **Runs** keeps both for comparison. To explore models by layer instead, choose **3D stack**.

## Explore alongside a conversation
<a id="explore-alongside-max"></a>

Start the [MCP interchange service](build_tenants/main/code/executive/README.md#pair-with-a-conversation) from a local stdio host. Ask it to open Multiverse. **Projects** opens in an MCP Apps panel or through a private browser link. The same app includes World Builder, App Builder, project investigations and application reviews. The conversation stays with its host. Open `dist/sidecar.html` for the local version without a connection.

**Try the project canvas.** Choose **The build chain**, then **Connect to conversation** and **Share selection**. Ask “Explain this.” Follow **depends on** to **Move one step** and change the zoom. The answer should still identify **Can replay change a saved project?** via **Observe storage**. Say “Show me” or choose **Follow** and then **Back**. Check the zoom, focus and item. Repeat with **Oil and power**, from **Application structure** via **Ledger proposal** to **Available stock**. Use a fresh link between projects.

**Inspect the computation.** Open **Sidecar calculus** from Projects. Start at **Local Follow** and press Back to compare **Show me**. Select **What can the two surfaces share?** under Kept. Follow the pattern comparison to the existing operations. The [study](examples/sidecar-calculus/README.md) explains the compression, counterexamples and limits.

**Try an application review.**

1. Ask your assistant to open Multiverse. In the panel or private browser link, open [Multiverse and oil](examples/self-evolution/challenge-project.json). Choose **Trace**, then **One record, two origins** → **Follow the layers** → **Ledger proposal**.
2. Choose **Share selection**. Ask “Explain this.” Go **Back** twice and reach **Ledger proposal** through **Go straight there**. Look for the original route on the evidence notice.
3. Say “Show me” or choose **Follow**. Check the Finance team's distinction between a proposal and a posting. Press **Back** once.
4. Close Trace. Switch applications to **Oil and power**. In **Review adjustments**, trace **Agree a credit**, share it, then go **Back** and inspect **Ledger proposal**. Follow the reply to see what a missed deadline can trigger. Return and **Disconnect**.

The assistant sees the shared item, its evidence and the exact visit identifiers. Further browsing, drafts and navigation logs stay in the tab. Withdrawal ends the share. The host may retain material it already received. A scripted MCP client has exercised the local candidate. A live session with an uncoached modeller remains open.

**Keep your own place.** For application reviews, use **Trace → Save place → Remember here**. Reopen the same file and choose **Resume**. To return across restarts, use the [dedicated browser address](build_tenants/main/code/executive/README.md#resume-a-private-trace) in your own profile. A panel, file page or temporary address keeps a place only until that page closes or reloads. **Forget place** leaves the project intact. Reconnect and share again to discuss a record.

## Run the checks
<a id="create-one-local-test-ticket"></a>

After `npm ci`, open a second terminal in `build_tenants/main/`. Install Playwright Chromium once or set `CHROMIUM_PATH` to an existing Chromium executable and skip the install.

```sh
npx playwright install chromium
tests/run.sh
```

The default suite builds the app and runs Node, disconnected browser and local loopback checks. See the [tests](build_tenants/main/tests/README.md) and [coverage map](build_tenants/main/design/COVERAGE.md) for the scope and outstanding cases.

**Review build** keeps **Submit to STDO Builder** unavailable. The [private ticket experiment](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#local-test-ticket) required the exact original installation. If a past response was uncertain, inspect the original board before any further action.

## Working in a checkout

For the next development round, start at [One world, many readers](build_tenants/main/parallel/ROUND.md). The [shared contract](.ai-workspace/tickets/backlog/T-028-one-world-contract.md) comes first. The previous parallel examples exercise version 2.

To pick up the current PoC, start with the [Multiverse handoff](.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#resume-multiverse) and the [sidecar walkthrough](.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#starting-point-for-the-next-session).

The [Product Definition](stdo_app_builder.json) selects the installed STDO basis. Leave `STDO_G7_SANDBOX` unset. The old bridge experiment requires its original private preview and test target.

From `app_builder/`, load the repository's development tools when present.
In a separate checkout without that helper, set `STDO_PREFIX` to the
private [STDO 4.0.0-beta.4 installation](https://github.com/foolishimp/specification_methodology/blob/05636ad79976871c72dd6fc279c7b616bf89dd98/betas/4.0.0-beta.4/installer/README.md).
The same Product pin applies to Codex
and Claude. Verify it before using either client.

```sh
if [ -f ../scripts/stdo-env.sh ]; then
    . ../scripts/stdo-env.sh
else
    export STDO_STORE="${STDO_PREFIX:?Set the STDO installation prefix}/store"
    export STDO_STATE="$STDO_PREFIX/state" PATH="$STDO_PREFIX/bin:$PATH"
fi
stdo status --definition stdo_app_builder.json --verify
setup-project plan stdo_app_builder.json both
```

For a new checkout, review the plan, run `setup-project install stdo_app_builder.json both`
and start a fresh client here. Setup verifies the installed Method and derives
both host receipts from the Skills package and matching Purpose Context.
If `STDO_BUILDER_PREFIX` is set, the checkout checks also verify the separately
recorded W52B Builder and read its registry.

```sh
python3.13 -B scripts/bind.py "$STDO_PREFIX"
stdo check-references --definition stdo_app_builder.json
python3.13 -B scripts/check_frames.py "$STDO_PREFIX"
```

For optional graph inspection with the pinned standalone Builder, use
`"$STDO_BUILDER_PREFIX/bin/stdo-builder" registry .` and
`"$STDO_BUILDER_PREFIX/bin/stdo-builder" show .`. Keep the protected Hello
profile and the old bridge separate.

For a checkout with existing 3.3.6 host receipts, use the beta installation's
`bin/stdo-migrate` with `plan "$PWD/stdo_app_builder.json" --to v4.0.0-beta.4`.
Review the scope, use `apply` with the same arguments and source the helper again.
Keep the installation and its private `state/migrations` backup.
The [migration record](.ai-workspace/work/T-039-beta4/README.md) describes
verification, rollback and historical replay. The original `.stdo-sdlc.local`
receipt pin belongs to the previous adapter. The published examples keep
their own store, located by `MULTIVERSE_EXAMPLE_STORE` when it differs
from the active one.

Use a dedicated clean checkout of the parent repository for any separately authorised Builder run. Builder switches branches and records commits. Triage the independent QA reports before dispatch. The [pending owner decision](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#managed-run) belongs to its original isolated checkout.

| Start here | What it covers |
|---|---|
| [Goals](specification/GOALS.md) · [Intent](specification/INTENT.md) · [Product](specification/PRODUCT.md) | What the two workspaces should accomplish |
| [Requirements](specification/requirements/README.md) · [Interactions](contracts/ux/REVIEW.md) · [Risk register](specification/requirements/DECISIONS.md) | Obligations and open decisions |
| [Project frame](specification/REFERENCE_FRAME_BASIS.md) · [Method guidance](STDO_ANSWERS.md) · [Design](build_tenants/main/design/DESIGN.md) | How the implementation is governed |
| [Pilot protocol](contracts/POC.md) · [Executive handoff](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md) | How to run a focused experiment and return the result to the main build |
