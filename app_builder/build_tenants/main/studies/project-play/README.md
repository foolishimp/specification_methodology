# Project Play

A local [T-036](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md#selected-event-and-exact-return--27-december-2026) experiment. Pick a project first. The [original blind trial](../one-world-play/README.md) remains separate.

From the repository root with the main tenant’s existing dependencies, run

```sh
node app_builder/build_tenants/main/studies/project-play/build.mjs --serve
```

Open the printed loopback URL in a browser. It serves one local document for 12 hours or until Ctrl+C. The generated file also works offline in a browser at `app_builder/build_tenants/main/dist/multiverse-lab/project-play/index.html`. No desktop integration, external request or live Builder connection is needed.

## Try the two projects

**G7 trade.** Inspect the bound application, models, stack and weights. Choose **Run simulation** to generate the original history once. The first view selects the 17:00 close as seen in the 17:32 record. Split the view. In B select **Controller** at 17:00 and compare the inbox with A. P&L was admitted, risk was missing at close and the later receipt preserves that decision.

In A select **P&L received**. There is no permitted producer link for that receipt. Select **Valuation begins** and **Follow producer**. Open Valuation and then Calculation. Back restores one prior visit at a time. B stays where you left it. Close B to return to one view.

**The build chain.** Search for **A session brief**. Follow **checks · Required reading**, then **tested by · Check each reply**. Inspect the source and go Back twice. The same interaction follows published references across models without running any process. The project includes STDO, Builder, shared computational patterns and Multiverse.

Project changes discard these visits. This slice has two packaged examples, a single G7 run configuration and two independent views. It does not import arbitrary projects, persist arrangements, switch stacks or replace the existing Play controls. The wider [UX study](../one-world-ux/README.md) retains linked views, cameras, playback and alternate trials.

## Reproduce the comparison

```sh
cd app_builder/build_tenants/main/studies/project-play
node check.mjs
node compare.mjs
node browser.mjs
```

The [design](DESIGN.md) sets the question and obligations. The [selection candidate](candidate/selection.ts) is plain TypeScript. The [project binding](session.mjs) owns Run and the [visit binding](visits.mjs) consumes only the permitted answers. [Assembly](stage.mjs) pins the candidate and builds in a temporary copy of the predecessor's verified inputs. The old study is a comparison subject. Its application code stays out of the new browser bundle.

**Result on 27 December 2026.** Build `project-play-38738591567b9819`. The [comparison](comparison.json) binds the selection and both adapters. Run [the comparator](compare.mjs) to check those identities and reproduce the counts. A changed pin requires review before relying on prior results.

| Observation | Result |
|---|---|
| Four readers at five New York times | 20 identical permitted answers |
| Visible event selections, counting the same event separately in each reading | 67 total. The new rule prevents 32 incorrect jumps, preserves 5 supported follows and leaves 30 unavailable. |
| [Build chain](../../../../examples/build-chain/SOURCES.md) | 7 pinned models, 40 items and all 54 outgoing links inspected and returned |
| New experiment | One simulated history in the comparison and zero commands from navigation |
| [Selection](selection.test.mjs) and [journeys](journey.test.mjs) | Strict candidate type check and 15 tests passed, including 341 finite ordered inputs |
| [Offline Chromium](browser.mjs) | Keyboard, pointer, split, close, reopen, colour switch and return passed. Ten layout and automated accessibility checks across 1280 px light and 390 px dark. |

**Decision for this experiment.** Keep the typed rule for further trials. The original fallback fails the selected-event requirement. No new shared pattern is proposed. The examples establish bounded navigation only. The G7 role filters and catalogue publication rules stay with their respective owners. Independent assessment, unaided player evidence, production adoption and release remain open.
