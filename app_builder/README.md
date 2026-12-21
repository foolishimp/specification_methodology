# STDO App Builder

STDO App Builder lets a process owner define how people and software work together, try the process on a small example and decide what to build. **World Model Manager** exposes the algorithms and evidence of peer world models. **App Builder** combines them into a process, applies rules and compares ways of doing the work. The proposed Product uses one STDO Builder for both workflows.

**Pricing belongs to a world model.** The [Product](specification/PRODUCT.md#boundary) keeps the framework independent of the selected measure. [Three examples](specification/requirements/USE_CASES.md#one-framework-three-measures) test that boundary. The [local preview](contracts/preview/COVERAGE.md#measure-portability) reads each model’s units, fields and rules from its selected revision.

Start in [World Builder](#build-a-world) to author a model, simulate its outputs and reuse a saved revision in App Builder. The [canvas interaction design](ux-preview/DESIGN.md#implementation-baseline) is the implementation baseline. [Try the G7 example](#compose-a-payable) to turn a price and a settlement date into a proposed payment. The [local preview](#try-the-local-preview) also lets you [explore the evidence](#explore-the-g7-example) and compare saved scenarios. With the [optional test target](#create-one-local-test-ticket), review a saved G7 run and create one real STDO Builder backlog ticket. No build starts. All trade effects stay simulated.

The [delivery checkpoint](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#model-owned-measures) and [coverage map](contracts/preview/COVERAGE.md) distinguish the demonstration from the full Product. All 30 requirements remain active. The specification is proposed for owner review. The separate [managed run](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#managed-run) awaits the owner's decision on the work sequence.

| Read | Use it for |
|---|---|
| [Goals](specification/GOALS.md) and [intent](specification/INTENT.md) | The current delivery and the outcome it serves |
| [Product](specification/PRODUCT.md) and [requirements](specification/requirements/README.md) | Ownership, user journeys, constraints and scenarios |
| [STDO's answers to the four modelling questions](STDO_ANSWERS.md) | How the installed Method applies to this independent Product |
| [Peer models and hierarchies](specification/requirements/COMPOSITION.md) | Which changes alter the result and which only change the view |
| [Risk and ambiguity register](specification/requirements/DECISIONS.md) | One record per issue for this build, including its owner, consequence, decision, treatment and evidence |
| [Industry cases](specification/requirements/USE_CASES.md) | Follow capital, production, trading, delivery and settlement across seven pillars |
| [Project frame](specification/REFERENCE_FRAME_BASIS.md) and [UX review cases](contracts/ux/REVIEW.md) | Evidence expected from design, implementation and evaluation |
| [Preview design](ux-preview/DESIGN.md) | The provisional interaction design, local storage and evidence limits |
| [Bootstrap record](.ai-workspace/comments/codex/BOOTSTRAP.md) and [tool findings](.ai-workspace/comments/codex/FINDINGS.md) | Earlier setup, limits and reproductions |

## Try the local preview

From `app_builder/`, use Node.js 22.18 or later with npm. Offline mode needs no STDO installation.

```sh
cd ux-preview
npm ci
npm run build
unset STDO_G7_SANDBOX
PORT=4183 npm start
```

Open [World Builder](http://127.0.0.1:4183/#world) or select **World Builder** in the ordinary manager. Stop the server with Ctrl+C when finished. For offline use, open the generated `ux-preview/dist/index.html` and add `#world` to the address.

### Build a world

1. Start with a blank canvas. Edit **Untitled world** to give it a name and purpose. Use **Add to canvas** to add records, quantities or dates. Enter a claim and source, then mark the basis as observed, assumed or unknown. You can save incomplete models.
2. For a worked example choose **Sample** and **Gas delivery G7**. Select **Amount** and check **Model output**. Do the same for **Due date**. In **Algorithms**, follow both calculations into **Payment review**. In **Simulation**, play the sequence or step through the available evidence.
3. Choose **Save**, then **Use in App Builder**. Name the draft and choose which results to keep. **Create draft** pins that revision and its inputs. Use **Rerun** and expand **Inputs and operations** to inspect the calculation.
4. Choose **Open source R1**. Select **Contract price**, choose **Edit** and change the rate to 3.60. Save again and choose **Compare**. The amount rises from $4,250 to $4,500 and the due date stays 10 March. The [original application draft](http://127.0.0.1:4183/#apps) still uses R1.

Try **Electrical energy** or **Manufacturing throughput** in the same sample chooser. Changing power from 5 to 4 kW changes the energy used over three hours from 15 to 12 kWh. Changing accepted pieces from 90 to 75 over 1.5 operating hours changes throughput from 60 to 50 pieces per hour. Save and compare, then open **Drafts** and rerun the original. You can also add a **Measure** with a unit of your own on a blank canvas.

**World revisions and application drafts stay in this browser profile at this address.** Use **Open** to find an earlier revision. Reload a saved revision to reopen it. If a record cannot be verified, check the named item in **Open** or **Drafts**. Verified items remain available to inspect and rerun. Saving pauses while the library is read-only. Clearing site data removes local records. These simulations cannot submit build requests, approve work or pay anyone. The [earlier World Builder](http://127.0.0.1:4182/#world) and [G7 canvas](http://127.0.0.1:4181/#canvas) have separate browser storage.

### Compose a payable

Open the [G7 canvas](http://127.0.0.1:4183/#canvas) for the earlier fixed example.

1. In **Entities**, drag a card or move it with the arrow keys. In **Algorithms**, set **Result** to **Price fixing**. Choose **16:10**, then **Compose**. Name it *Late quote* and choose **Create draft**.
2. In App Builder under **Canvas drafts**, choose **New canvas**. Select **Settlement date** and calendar **B**. Compose it as *Monday open*.
3. Choose **Combine** for those two drafts. In **Simulation**, choose **Play** or move the slider to the end. One G7 confirmation supplies both branches. The payable is $4,500 due Monday 9 March.
4. Switch the cutoff to **16:00** and replay. The amount falls to $4,250 and Monday stays the same. Compose a third draft or choose **App Builder** to return without keeping the change. **Reopen** either source to check its original inputs.

**Canvas drafts last only until you reload or close this tab.** They cannot create tickets. You can also choose **Open canvas** in [Explore](#explore-the-g7-example) to start from your pins, selected entity and assumptions. With no pins or selection you get all seven entities. Use **Add required** for missing inputs. **Exit canvas** returns to the originating view.

### Compare saved runs

Open the [ordinary workspace](http://127.0.0.1:4183/). Model drafts and saved runs use browser storage for this address and profile. Use the local server if the browser restricts storage for local files.

1. In **World Model Manager**, open **Price fixings** at revision A. Inspect the publication times in **Evidence**.
2. In **App Builder**, choose **Run & save** at the original 16:00 UTC cutoff. Look for USD 4,250.00 due Tuesday 10 March. Follow the fixing back to the manager.
3. Change the cutoff to 16:10 UTC and run again. Use **Compare runs** to find the first difference and **Runs** to reopen the original. The later correction adds USD 250.00. The due date stays the same.

If a saved run fails replay in a readable library, drafts remain available read-only. **Restore writing** archives the original in this browser and keeps verified records active. Unknown formats still disable writes.

### Explore the G7 example

Select **Explore** in the header or open [the G7 map](http://127.0.0.1:4183/#explore). This read-only example starts from the original inputs, even if you were editing a different scenario. **Exit explorer** returns to that work.

1. Search for **Buyer B** with Ctrl+K or ⌘K. Follow **receives** to **Delivery G7** and select **Pin**. Follow **priced by** to **Price fixing**. Inspect **Algorithm** and **Evidence**.
2. Switch from **Map** to **Calendar**. The same delivery stays in **My context**. At 16:00 UTC, FX-01 gives $4,250 due Tuesday 10 March. The 16:05 correction was too late.
3. Change **Knowledge cutoff** to 16:10 for $4,500. Choose **Calendar revision B** for Monday 9 March. Select **Monday coverage unknown** to see the date become unknown and review stop. The amount stays $4,500.

### Compare the two previews

Open [A · original cards](http://127.0.0.1:4178/) and [B · world model stack](http://127.0.0.1:4177/#stack) side by side. A is the `poc/app-builder-a` fork at `6ba318f9d`. B comes from `poc/app-builder-b-stack` and preserves the stack and scenario comparison before Explore. The [earlier Explore study](http://127.0.0.1:4180/#explore) at `754d04b10` predates canvas authoring. Each address has its own browser storage.

With dependencies installed, these commands start B from the root of its worktree.

```sh
cd app_builder/ux-preview
unset STDO_G7_SANDBOX
PORT=4177 npm start
```

Use `PORT=4178 npm start` in a separate terminal in A’s `app_builder/ux-preview` with the sandbox unset. Both previews run locally with Builder disconnected.

- In B, select **Trade inputs**, drag the stack to rotate it and choose **Open in 2D**. Select **Price fixings**, inspect **Evidence** and try the 16:10 cutoff. **Back to 3D stack** keeps the angle, selection and new amount. **Exit stack** returns to your workspace. With a layer focused, use ↑ ↓ to select, ← → to rotate and Enter to open. Escape goes back one view.
- To compare scenarios inside B, open **App Builder**, set the original 16:00 cutoff and choose **Run & save**. Choose **Fork scenario**, add an optional hypothesis and switch to 16:10. The amount increases by USD 250 and the date stays the same. Choose **Run & save** to keep B before **Reopen A**. Forks are simulations only.

In VS Code, follow [the browser entry](ux-preview/src/browser.tsx), [stack controls](ux-preview/src/stack.tsx), [scene](ux-preview/src/scene.tsx) and [scenario comparison](ux-preview/src/experiment.tsx).

### Create one local test ticket

The offline page and ports 4177, 4178, 4180, 4181, 4182 and 4183 stay disconnected. The earlier service on 4176 has a [separate private target](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#local-test-ticket). **Only the original private installation at `specification_methodology-3.3-candidates/app-builder-bootstrap/preview`, or a byte-identical copy, qualifies for this handoff and its tests.** A clean install at a fresh prefix can pass its own checks and still fail the preview’s installation check.

Use the existing target only for its intended test. The launch example below assumes port 4176 is free. From `ux-preview/` outside a managed session, select the [verified private installation](.ai-workspace/comments/codex/BOOTSTRAP.md#selected-installation) and a **new absolute directory path** outside Git, Builder workspaces and the installation. Its parent must exist. Leave the directory itself absent for the server to create.

```sh
export STDO_PREFIX=/absolute/path/to/private/preview
export STDO_G7_SANDBOX=/absolute/path/to/new-g7-sandbox
PORT=4176 npm start
```

1. Open [the local target](http://127.0.0.1:4176/) with browser storage enabled. In **App Builder**, use **Reset scenario** if you made changes. Choose **Run & save** on the original 16:00 UTC scenario. Only this baseline is eligible.
2. Choose **Review build**. Check the target path, run and exact request. **Cancel** leaves the backlog empty.
3. Reopen **Review build** and choose **Create test ticket**. Check the returned ticket ID. Close the review, reload and reopen it to see the same receipt. Restart with the same prefix and sandbox path to recover it again.
4. A generic failure can mean that a check failed before submission or that the outcome is unknown. Check the original board independently with `"$STDO_PREFIX/bin/stdo-builder" show "$STDO_G7_SANDBOX"`. Do not submit again. A stale review requires a fresh read. The preview cannot approve work, start a build, publish a model or issue a payment.

### Run the checks

From `ux-preview/` after `npm ci`, run the offline suite without a server. Install Playwright Chromium once with `npx playwright install chromium` if needed. To use an existing Chromium executable, set `export CHROMIUM_PATH=/absolute/path/to/chrome-headless-shell` in the shell running the checks.

```sh
npm run build && npm test && npm run test:browser && node --test tests/repair.mjs tests/manager.mjs tests/stack.mjs tests/theme.mjs tests/experiment.mjs tests/explorer.mjs tests/canvas.mjs tests/world-host.mjs tests/world-view.mjs
```

For the opt-in tests, keep `STDO_PREFIX` set as above and run `node --test tests/bridge.mjs tests/handoff-browser.mjs`. These tests create separate disposable workspaces under the system temporary directory.

The [first review](.ai-workspace/comments/codex/20261220T163038_REVIEW_ux-r1.md) found four problems. The [first recheck](.ai-workspace/comments/codex/20261220T163930_REVIEW_ux-r1b.md) confirmed those repairs and found a comparison that changed two inputs. The [comparison recheck](.ai-workspace/comments/codex/20261220T164422_REVIEW_ux-r1c.md) passed on the repaired preview. Full accessibility and managed evaluation remain open.

## The first user journey

The first demonstration follows a buyer's payable across both surfaces. The optional handoff ends when Builder confirms the reviewed request in the private backlog.

```mermaid
flowchart TD
  M["World Model Manager<br/>Inspect published models, evidence and revisions"]
  A["App Builder<br/>Choose the buyer's payable as the outcome"]
  G["Confirmed delivery<br/>1,250 MMBtu"]
  F["Eligible fixing<br/>USD 3.40 per MMBtu"]
  C["Next open day<br/>Tuesday 10 March"]
  O["Proposed payable<br/>USD 4,250.00 due Tuesday"]
  P["Compare machine capacity<br/>Four workers normally, three when degraded"]
  R["Compare manual and automated preparation<br/>Trace the handover to a reviewer"]
  T["Simulate the process<br/>Inspect delays, deadlock and recovery"]
  D{"Owner reviews the revision"}
  B["Create one reviewed test ticket"]
  M --> A --> G
  G --> F --> O
  G --> C --> O
  O --> P --> T
  O --> R --> T
  T --> D
  D -->|Revise| A
  D -->|Eligible baseline| B
```

In the [gas trade](specification/requirements/TRADE.md) the machine can calculate a whole batch within the deadline while one case waits indefinitely for a reviewer. The owner can examine the same revision by outcome or by responsibility, inspect the reason for the delay and leave without commissioning work. All trade effects stay simulated.

## Working in a checkout

The [definition](stdo_app_builder.json) selects the installed STDO Method. Use the private SDLC installation in the [bootstrap record](.ai-workspace/comments/codex/BOOTSTRAP.md) for Builder, Skills and Purpose Context. It is separate from sibling development sources.

Run these commands in this directory with `STDO_PREFIX` set to the absolute installation prefix. The first command installs checkout-local Skills on a fresh checkout, or verifies the existing receipt. Keep the prefix and receipt local.

```sh
export PATH="${STDO_PREFIX:?select the private installation}/bin:$PATH"
python3 -B scripts/bind.py "$STDO_PREFIX"
stdo status --definition stdo_app_builder.json --verify
stdo-sdlc doctor .
stdo check-references --definition stdo_app_builder.json
python3 -B scripts/check_frames.py "$STDO_PREFIX"
stdo-builder registry .
stdo-builder show .
```

Use a clean, dedicated checkout of the parent repository for a managed run. Builder switches the repository branch and records commits. Do not start setup again in this directory. Ticket `261220-135643-6e41-i-want-to-build` contains the original request. Locate its current lane with `stdo-builder show .` in the relevant checkout. The [delivery checkpoint](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#managed-run) identifies the current isolated subject. The earlier bootstrap trial predates the mixed organisation proposal. Decisions belong to the owner and apply only to the subject presented in that history.
