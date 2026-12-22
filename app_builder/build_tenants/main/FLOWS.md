# Upgrade one part of Projects

Open **World Builder → Projects** or go straight to `#projects`. Choose an example or create an empty project.

## Keep several applications together

In the local preview choose **Projects → Assistant workspace** or open [Multiverse and oil](http://127.0.0.1:4184/embed.html#project). Offline, open `embed.html`, choose **Projects** and **Try example project**. The [example](../../examples/one-project/SOURCES.md) brings three proposals into one project.

1. Under **World models**, open **stdo-ux · Rev 1** and **The effect boundary**. Follow its uses in the two Multiverse proposals. Both cite the same revision. **Work streams** is a separate model added to the project.
2. In **Keep applications in one project**, select **Follow a shared source**. Use **Give feedback** and **Share with host**. Leave the proposed wording unfinished.
3. In **Oil and power**, compare A and B under **Revision history**. A holds the batch. B isolates the disputed delivery. Leave B selected and choose **Download project**.
4. Open a fresh host and choose **Open file**. Check that oil B is active. Return to the first application and find its pending note. Finish the wording, create a revision and check that the oil alternatives remain intact.

For your own work choose **New project**, give it a name and choose **Create project**. Add models first or start with an application. **Download history** keeps one application. **Download project** includes the others, their shared drafts and source material. Keep that file private. Open it with the [assistant tools](code/executive/README.md) only when the whole project can be shared.

## From a request to a proposed flow

The [fourth application](../../examples/one-project/SOURCES.md#develop-the-fourth-application) develops Jim’s request to upgrade parts of Multiverse in parallel. Open the four-application project. In **Upgrade Multiverse in parallel**, start at **Compare both versions**. Choose **Changes**. Inspect the five proposed steps and the sources for each. Reopen revision 1 under **Revision history** to see the request before anyone chose a process. Return to revision 2 to compare the checks. The adoption question stays open.

## Return to work you delegated

Open **Review** from Projects, or go to `#review`. The [conversation review](design/EXECUTIVE.md) opens on a proposal for the next Multiverse. Its second revision demonstrates a possible correction. The feedback in that example is illustrative.

1. Compare **Your request** with the **Executive interpretation**. Check the assumptions and the question waiting for you. **Changes** shows the previous revision and the correction that led to this one.
2. Choose a step in **Flow and sources**. Check who decides, what the program does and which exact source supports the step. **Play** follows the proposed route. Open the [Map](design/REVIEW_MAP.md) and follow **informed by** into the source. Read its evidence, use **Back** and close the map to give feedback on the original step.
3. In **Builder proposal** inspect the scope, checks still due and exact proposed text. This page cannot lodge a ticket, start work or accept a result.
4. Select **Give feedback**, write a correction and copy the note into the conversation with the Executive. It names the review, revision and selected step. Nothing is sent automatically. Draft notes live only on this page.
5. Use **Download review** to keep the review and its predecessor together. **Open review** checks the supplied JSON before replacing the current view. A standalone review HTML file opens its embedded review directly. The page leaves the Projects library unchanged.

Choose **Oil and power** in the examples menu to follow the same route for a fictional business design. Open its separate **Scenario** to try a change in the supplied simulation. The recorded design and original values stay intact.

## Review a change inside a host

Open [the local host](http://127.0.0.1:4184/embed.html) or open `dist/embed.html` offline. The host loads the same [review](code/executive/ui/ReviewView.tsx) as the standalone page, inside an isolated MCP App. The examples use tool results recorded at build time. Choose **Resume a proposal after restart** under **Review in host** to explore this change itself. The host and view exchange the selected result and feedback through the MCP Apps SDK. Neither an assistant account nor a Builder connection is needed.

1. Expand **Builder record**. Match the proposed change and exact revision to the recorded backlog ticket. That observation grants no permission to run, approve or release.
2. Under **Flow and sources** choose **Check the Builder record**. The [same map](../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md) works here. Open **Map** and follow **A lost reply**. Close the map to return to your selected step.
3. Choose **Give feedback** and type a correction. Inspect the note. Only **Share with host** updates **Host context**. It carries the review identity, revision, selected step and correction for a future turn. This example keeps the note on the page. It cannot send a chat message or change the review. If sharing is unavailable use **Copy note** or select the text manually.
4. Change **Review in host** to **Oil and power**. Check that the new review inherits neither the earlier ticket nor the note. Return to the first review to continue with the note you shared.

The [view resource](code/executive/embed/app.tsx) contains no example data. It receives a review only after the host connects and checks its identity and cited sources before display. A changed ticket digest or different revision withholds the observation. A failed review check leaves the work pane unavailable. Opening a view requests no storage or Builder operation.

### Resume a proposal after restart

Use **Download history** before leaving. Keep the resulting `history.json` or attach it to your conversation with the Executive. This file includes every branch of the current proposal, the selected step, source material, shared feedback and draft wording. Only share it with someone who may see those details. The host keeps no automatic copy.

1. After **Share with host**, close the note. On a phone open **Host context**. Check the original wording and enter **Proposed wording**. Your feedback remains separate. Choose **Create revision** and read the change in **Changes**.
2. Go **Back to revision 1** and try another correction. For a change to the whole proposal, use **Give feedback** in **Overview**. For a step, use it in **Flow and sources**. The **Revision history** selector lets you revisit either alternative. A pending correction stays with the revision you started from.
3. Use **Download history**, open the host in a fresh tab and choose **Open file**. Select your history. Check the chosen step or revision, the shared note, its alternatives and the questions still open. A matching Builder record appears only on its original revision.
4. **Open file** also accepts a standalone `review.json`. A review whose earlier ancestors are missing remains readable. Obtain the complete history to continue from that point.

## Compare two designs

Start **The build chain** to inspect the real software, or **Oil and power** to explore a fictional application from production to accounting. Each card shows the route through its own models. Try the same actions on both.

| Action | The build chain | Oil and power |
|---|---|---|
| Search and inspect | Find **Can replay change a saved project?** | Find **On-demand P&L**. |
| Follow an input | Follow **storage-check** to **Observe storage**. | Follow **valuation** to its supplying operation. |
| Compare a choice in Play | At **Keep the project intact**, choose **Save a project**. | At **Sale terms**, choose **Open exposure**. |

Open **Sources** to pause. Check what supports the step, compare the first changed visit, then close Play. On the working project, open **Evidence**, save and reopen. **Back** should return to the input you followed.

## Try a shipment inside the design

**Oil and power** opens at **Application structure**. Use **Play** to inspect the [design](../../examples/oil-app/SOURCES.md). It needs a quantity for each shipment. A particular number of barrels belongs to a scenario.

1. Choose **Scenario** beside Play. **Simulation record · Shipment 42** opens a supplied, read-only example. Follow [the shipment](../../examples/oil-power/SOURCES.md) through the pump readings, valuation, customer credit and proposed ledger batch. The order follows an investigation. Check the evidence for event times.
2. Choose **Try inputs**. Change the price index from 78 to 79 and recalculate. The [separate calculation](../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#try-it) should raise the shipment contribution from $15,897 to $16,097. Open **Calculation steps** to see how the sale and hedge leave 200 barrels exposed.
3. Choose **View record** to discard the trial. Close the record to resume the design. **Save** and **Files** in the design preserve its own members and visits. No entry is posted.

The [catalogue](../../examples/starters.json) pairs this starter with a specific record and calculation sample. A saved starter copy needs the [same binding](../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md) and exact design revisions to offer **Scenario**. If those sources change, the design remains readable. Ordinary imports remain standalone and cannot establish a new binding. To read the example separately, import its [models](../../examples/oil-power/models.json) and [project](../../examples/oil-power/project.json). The [journal](../../examples/oil-power/subledger.json) is evidence.

## Follow the build chain

Can replay change a saved project? Start **The build chain** to follow a Method rule through STDO Builder to Multiverse and the code that moves a replay one step. The question opens at the end of the investigation.

1. Open **Play** and step along the original route from **The effect boundary**. On a phone, **Steps** jumps to the list. Inspect the active step and open its sources to pause and check the evidence.
2. At **5 · Keep the project intact**, follow **choose Save → Save a project**. Compare step 6 with **Replay a trail**. Follow **requests → Request a write** and **checks → Confirm the save**. These visits describe a write. They leave the saved record alone.
3. Switch to **Original** and seek the final step. Close Play and choose **Save** in the project to keep your copy. Choose **Back** to inspect **Observe storage**. Return to **Projects**, discard the unsaved move and reopen your saved copy to check the original question, selection and trail.

For another investigation, start Play again and choose **4 · UX routes**. Select **Which frames include the rule?** under the incoming **checks** connection. Compare its evidence with the [source notes](../../examples/build-chain/SOURCES.md).

The [trace requirement](../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks) calls for an investigation that crosses models while retaining source identities and evidence. The [starter catalogue](code/projects/starters/catalogue.ts) validates the [project](../../examples/build-chain/project.json) and [model revisions](../../examples/build-chain/models.json) before opening a fresh copy through the existing `start` action. Reading a Builder operation here gives no authority to perform it.

### Inspect a larger project

Choose **Overview** on the [map](code/projects/Map.tsx). Three or more models use an ordered grid, so increasing the number of links cannot place labels over models. Open a numbered model to inspect its items. Below the grid, **Connections between models** lists each relationship once, from the source item to its exact target. Repeated and reverse links have separate rows. Select either available end to inspect it. **Back** restores the previous view and control. A missing revision retains its identity and cannot supply another model’s title. Panning and zooming affect the grid. The list of connections keeps a readable size.

Crowded model overviews use the [same layout](code/projects/ModelOverview.tsx) for items and **Connections within this model**. This separates links that skip a level or share endpoints. Open an item to see its immediate neighbourhood, including its links to other models. Simple paths and selected items keep their existing layout.

## Try three parts together

| Owner and ticket | Try it | Module and interface |
|---|---|---|
| A · [T-002 Starters](../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md) | Choose **Project recovery**. The copy opens at **Missing evidence**. Save to keep it. | [Starters](code/projects/starters/Starters.tsx) takes `send` and `disabled`. It sends `start` with a [catalogue](code/projects/starters/catalogue.ts) key. |
| C + E · [T-004 Feedback](../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md) | Choose **Feedback**, write a note and close it. The draft stays in this tab until cleared or reloaded. | [Feedback](code/projects/feedback/Feedback.tsx) reads `s: Host`. Its [draft](code/projects/feedback/note.ts) retains the build and original references. |
| B · [T-003 Trail](../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md) | Choose **Trail → Project file only** two steps back. Later visits leave the trail. Reopen **Feedback** and check the note still refers to **Missing evidence**. | [Trail](code/projects/trail/Trail.tsx) takes a `Panel` and requests `retrace` by step count in [project state](code/projects/state.ts). |

Review the preview, choose **Copy feedback** and paste into chat yourself. **Clear draft** starts a note at the new visit.

## Try a branch in Play

1. Open a fresh **Project recovery** copy. Choose **Play** beside **Trail**. Use **Next step** or select **5 · Project file only**. On a phone, **Steps** takes you to the list.
2. Follow **preserves → The saved place**. Steps 1–5 match. Compare step 6 with **Open the project** on the original. Follow **proposal → A shortcut for Back**. Switch between **Original** and **Branch** at step 7. The first difference stays at step 6.
3. From the branch, open **Feedback** to pause. If an earlier note is present, copy it before clearing it. Write a note, then close Feedback and Play. The project still shows **Missing evidence**. **Back** returns to **Open the project**. The note still identifies the branch.

Play compares destinations by exact revision and item. A shorter route or missing source leaves a separate explanation. Closing Play discards the branch. The trail records visits only. [Simulating real work](../../specification/PRODUCT.md#play-from-reality) remains future work.

| Owner and ticket | Module and interface |
|---|---|
| A + H · [T-005 Replay](../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md) | [route.ts](code/projects/play/route.ts) starts a `Replay` with `begin(project)`. `step` applies an action against the catalogue. |
| B · [T-006 Play controls](../../.ai-workspace/tickets/backlog/T-006-try-another-route.md) | [Play](code/projects/play/Play.tsx) takes a `Panel`, shows visits and choices and cancels timers on pause or close. |
| C + E · [T-007 Comparison](../../.ai-workspace/tickets/backlog/T-007-compare-project-routes.md) | [Compare](code/projects/compare/Compare.tsx) takes `s`, `replay` and `pause`. It shows the [first difference](code/projects/compare/compare.ts) and shares the Feedback draft. |

## Return a checked upgrade

Each owner changes their module and its tests together. A integrates the [host](code/projects/Projects.tsx), shared navigation, browser effects, stylesheets and test registration. Send A a failing example first if a shared interface needs to change.

For each shared change, run the [paired investigation](../../specification/requirements/CANVAS_FLOWS.md#check-both-cases-after-a-shared-change) and test unfamiliar data. The [common browser journey](tests/projects-portability.mjs) imports the two designs, the separate simulation record and an unregistered museum archive with different keys. Withhold one source and offer a newer namesake. Check the gap, a separate answer, recovery with the exact revision and the unchanged records from earlier cases. Keep subject rules and quantities in model data or their owning calculation contracts.

From `build_tenants/main` with [dependencies and Chromium ready](tests/README.md#tests), build in your own copy and run the checks for your part. The Play pair covers both the route and controls.

```sh
unset STDO_G7_SANDBOX
npm run build
node --test tests/projects-starters.test.ts tests/projects-starters.mjs
node --test tests/projects-chain.test.ts tests/projects-chain.mjs
node --test tests/projects-portability.test.ts tests/projects-portability.mjs
node --test tests/projects-oil-app.test.ts tests/projects-oil-power.test.ts tests/projects-oil-book.test.ts
node --test tests/projects-run.test.ts tests/projects-run.mjs
node --test tests/projects-feedback.test.ts tests/projects-feedback.mjs
node --test tests/projects-trail.test.ts tests/projects-trail.mjs
node --test tests/projects-play.test.ts tests/projects-play.mjs
node --test tests/projects-compare.test.ts tests/projects-compare.mjs
```

Return the changed files, build label from Feedback, example, expected and actual result, test results and remaining limits. A runs `node --test tests/projects-upgrade.mjs tests/projects-play-joint.mjs` on the combined build to check missing sources and replay over an earlier project. Run `npm test` for the offline suite.

Before replacing a build, **Save** in the earlier version. Under **Files** export models and project. Import both in that order in a clean profile on the candidate. Reopen the saved visit and compare exact revisions, selection, kept items, view, focus and Back. Keep the previous build and exports if anything differs unexpectedly.

## Where the next work fits

Of the [seven flows](../../specification/requirements/CANVAS_FLOWS.md), Projects supports **1** create and browse, **2** find, **3** trace evidence, **4** investigate across linked models and **7** resume. **5** deriving a model from evidence and **6** comparing a changed draft remain future work. Feedback captures an observation only.

Use the [workstream boundaries](../../specification/WORKSTREAMS.md#what-each-stream-owns) for independent next checks.

| Stream | Next deliverable |
|---|---|
| A and B | A restores a saved view. B checks recognition with and without category icons at the same visit. |
| C and E | C links a note to its source. E drafts a testable requirement and leaves adoption open. |
| H · Play | Compare two standalone [return traces](../../specification/WORKSTREAMS.md#first-joint-check) from one saved visit. Report the first skipped step. |
| D · Composition | Remove a G7 fixing and withhold only the affected amount. |
| F · Calculus | Map three confirmations and keep the missing middle price visible. |
| G · Realisation | Compare two service locations against a supplied location rule. |
| I · Build | Reconcile a missing reply against sample receipts. Leave live submission separate. |
