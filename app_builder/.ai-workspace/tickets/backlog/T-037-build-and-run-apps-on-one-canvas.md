# T-037 Build and run applications on one canvas

| Field | Value |
|---|---|
| id | T-037 |
| title | Build and run applications on one canvas |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Place several working models in one space, compose them into a machine, run it and inspect the same run through multiple views. |
| change_intent | Exercise reusable models and independent application instances on a shared spatial canvas. |
| change_class | `design_reframe` |
| re_entry_point | [One world, many views](../../../specification/PRODUCT.md#one-world-many-views), [model instances](../../../specification/requirements/MODELS.md#req-model-002-propose-and-compare-revisions) and [composition](../../../specification/requirements/COMPOSITION.md#req-compose-003-define-and-reuse-a-combined-operation) |
| affected_boundary | Local World Builder and Play experiment, separate from shared publications and production formats |
| intake_source | Jim’s 27 December request for a city-like infinite canvas followed by his clarification that each layered application is its own simulation with several views. |
| priority | Next local PoC following [T-036](T-036-compare-linked-views-in-play.md) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-27T15:39:23+10:30 |
| created_at | 2026-12-27T15:39:23+10:30 |
| updated_at | 2026-12-28T01:46:01+10:30 |

## Clean restart

**28 December 2026.** Jim confirmed the upgrade and requested a ticketed local check-in before restarting. Direct Writer scope covers the Multiverse handoff, preserving both original review posts and the migration, binding the observation adapter to the selected release and rerunning affected checks. Use deterministic checks and the existing project frame. No push, live Builder dispatch, review assignment, lane change or acceptance.

**Where we are.** The [World canvas](../../../build_tenants/main/studies/world-canvas/README.md) remains Jim’s selected experience. The [nine checks](../../../build_tenants/main/studies/world-canvas/trial/README.md) use the same machine in a separate read-only pane. The owner commits a six-command schedule while readers attach. Each individual Run is synchronous. Real Builder reading lists provide static inspection data only.

| Checkpoint | What it preserves |
|---|---|
| `0ec39664c` | T-036, World canvas, static viewport and the original [B-009](B-009-independent-qa-review-9.md) |
| `6d2feaa0c` | The nine tests, original 3.3.5 results and [Claude’s proposed controls](../../comments/claude/20261227T214524_REVIEW_viewport-trial-that-could-fail.md). The [T-028 post](../../comments/claude/20261226T231647_REVIEW_t028-contract-candidate-independent-qa.md) is also archived unchanged. |
| `7a8d09834` | Multiverse changes from the migration session. Construction now uses 3.3.6 and W52B. Published examples retain their own 3.3.5 pins. |
| [3.3.6 evidence](../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json) | The Git command below identifies the exact check-in that added this file, including the adapter fix, test harness and tickets. This local check-in supersedes the earlier uncommitted status. |

**28 December · Writer return.** The installed reader returned a 3.3.6 citation where the adapter required 3.3.5. The adapter now uses the verified release for its reader, citation checks and browser labels. The first upgraded trial then stopped in the test harness when a reader missed command 1 during control 2. That attempt supplies no result. The test now selects saved command 1 explicitly and allows 250 ms between owner pulses. The owner still proceeds without any reader acknowledgement.

All nine checks passed and rejected their respective faults. With zero, one and three readers, the same six commands produced three evaluations and 54 steps. All 338 responses matched replay across positions 0–6. The faulty status first diverged at position 1. At 39 through 100,039 placements the browser received 3,941 bytes for 13 controls, reading 13 rows in 16 cells. The three boundary and six static viewport tests passed. The new evidence has SHA-256 `4ae57b58c8ce7e4e9b07cb0c7d71825602fd29d2625ab58746e3cfacf678f26d`. All 34 source hashes matched. The [3.3.5 record](../../../build_tenants/main/studies/world-canvas/trial/evidence.json) remains intact.

### Start in the Multiverse checkout

Open the next Codex or Claude client in `app_builder/`. From there load the repository helper, which selects the private installation. The absolute manager must agree with the one returned by the installed host. Use the Claude path under `.claude/` when applicable. On this Mac the system Git shim prompted for the Xcode licence. The first line selects the working command-line tools for this shell only.

```sh
export PATH="/opt/homebrew/bin:/Library/Developer/CommandLineTools/usr/bin:$PATH"
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
test "$STDO" = "$STDO_PREFIX/bin/stdo" || exit 1
"$STDO" status --definition stdo_app_builder.json --verify
"$STDO" bootstrap --definition stdo_app_builder.json --check
git status --short -- .
git log -1 --diff-filter=A --format='%H %s' -- build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json
cd build_tenants/main/studies/world-canvas/trial
node check.mjs --verify
node --test boundary.test.mjs
node preview.mjs
```

If the shared environment helper is absent, follow the [checkout instructions](../../../README.md#working-in-a-checkout) with the published 3.3.6 installation and standalone W52B. The host bindings and installed prefixes are local. Stop on a different definition or digest. The manager verified manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba` and both managed startup blocks. The optional 3.3.6 starter returned `starter_not_selected` and the SDLC index declined the default. Follow [the existing project frame](../../../specification/REFERENCE_FRAME_BASIS.md) and the installed sources. Keep the original work and owner authority. A new session grants no adoption of a starter.

Use the newly printed private address. The link expires when the server stops or after 12 hours. Compare command 6 in A with command 3 in B. In A choose **Show copy**. For Builder use `node preview.mjs --builder`. For the authoring canvas use `node ../build.mjs --serve`. Saved browser projects belong to their original origin. Keep private exports out of Git. The other session’s root and sibling work is outside this Product.

### Pending decisions and work

1. **Independent QA.** First check [B-009](B-009-independent-qa-review-9.md) for a later return. If still pending, the next QA task is one separately authorised read-only recheck against the exact canvas commit returned above, the [design](../../../build_tenants/main/studies/world-canvas/trial/DESIGN.md) and the retained controls. The reviewer records the return in B-009. Keep any lower-severity follow-ups as tickets. A Writer pass does not close the review.
2. **Experience and ownership.** Jim retains the Harbour Works walkthrough, acceptance and decisions on saved positions, summary meaning and the shared read interface. F1–F5 have new experimental evidence only. [T-038](T-038-bring-bounded-reads-to-the-authoring-canvas.md) carries F6–F7 and the proposed editor integration. No shared contract change is approved.
3. **Separate Build chain issue.** [B-010](B-010-reconcile-build-chain-ux-evidence.md) describes the one changed UX source. Do not replace historical hashes to turn the full comparison green. [T-036](T-036-compare-linked-views-in-play.md), live sidecar evaluation and the [earlier Phase 1 decisions](T-001-build-the-phase-1-multiverse-prototype.md#earlier-phase-1-checkpoints) remain separate. Keep desktop automation off and use MCP interchange for pairing.

## Question for this experiment

Can a modeller place different world models, supply one from another, instantiate the resulting application twice, change one and explain the result without losing the other? Keep [the earlier navigation study](T-018-explore-a-layered-canvas.md), [Play foundations](T-026-play-a-system-on-the-canvas.md) and [historical reconstruction](T-019-rebuild-and-branch-from-events.md) separate.

**Target.** A named application owns its composition, input choices, runs and selected step. Views share those references. An explicit, type-compatible binding supplies an input. Proximity alone has no computational effect. Changing a camera cannot run, revise or duplicate a computation.

**Check.** Give two consumers a shared source and give two independent instances equal inputs. Check their identities, results and trace counts. Edit one, return to the previous run, switch views, navigate beyond the starting area and restore a saved project paused. Try a missing source and a mismatched port. Retain the commands, failing controls and limits.

## Experience baseline

On 27 December 2026 Jim selected the [World canvas](../../../build_tenants/main/studies/world-canvas/README.md) experience in `canvas-eb49be3a3ec94ab5` as the foundation for Multiverse. In his words, “this is the foundational experience to build on”.

1. Choose or create a project. Place reusable world models on one continuous canvas and explicitly connect compatible outputs to inputs.
2. Run the assembled application as its own simulation. Make an independent copy to try a change, or reuse the whole assembly as a building block in a larger application.
3. Zoom into the machine or change perspective. World (isometric or top down), Systems and Timeline show the same application, revision, run and selected step. Changing perspective never repeats the computation.

Carry this experience forward across STDO, STDO Builder, Multiverse and business examples. Use Harbour Works to check it. Change only the copy’s wind power, trace the effect on power cost in Systems, find that step in Timeline and return to World. The step should still be selected and the original application and its run should be unchanged.

The decision sets the direction for future implementations. Code promotion, independent review, unaided usability and release remain open. The prototype’s 64-operation limit and step-based timeline are implementation limits.

## Local work

**15:39 ACDT.** After Executive intake I resume as the directly assigned Multiverse Writer for Jim’s next canvas PoC. Retain the prior studies and context. Write only this record, `build_tenants/main/studies/world-canvas/`, its separate generated preview and scratch checks. Use installed 3.3.5 on `4d3ca0baa`, the Product frame and owning requirements. The SDLC index does not match the selected frame defaults. Direct checks first, current model, high effort where selectable for composition, state and replay. Applied effort is unknown. Return here. No live host, Builder dispatch, shared Method change, production adoption, Git operation or acceptance.

**15:41 ACDT · First result.** The first six [machine checks](../../../build_tenants/main/studies/world-canvas/machine.test.mjs) reproduced the ID collision in a naive merge, then distinguished repeated instances from two references to one supplied output. The [design](../../../build_tenants/main/studies/world-canvas/DESIGN.md) uses the existing model runtime as the sole evaluator.

**15:55 ACDT · Local Writer return.** [World canvas](../../../build_tenants/main/studies/world-canvas/README.md), build `canvas-eb49be3a3ec94ab5`, binds one selected step across World, Systems and Timeline. The [comparison](../../../build_tenants/main/studies/world-canvas/comparison.json) retains the 18-step energy and oil calculation and the independent change. The old unbound result stayed $15,897. The connected app produced $15,894 and the separate copy $15,891. Checks passed for the TypeScript candidate, 14 local cases, reproducible comparison and offline Chromium journeys including six automated accessibility checks. The served file matched the tested output. The earlier inspection study remains separate and reachable.

Keep the candidate for a player trial. Ask a modeller to explain the change from the expanded computation and get back to the same step in the original app. This return establishes local composition and ordered replay only. Each assembled app still inherits the 64-operation bound. Independent QA, unaided use, richer temporal and cross-app behaviour and product adoption remain open. No lane change or acceptance.

**16:40 ACDT · Architecture follow-up.** Jim asked how a bounded viewport can observe an independently running system on this machine or in the cloud. After Executive intake I resume as the same direct Writer for this design clarification. Retain the verified installed 3.3.5 basis, the canvas result and the earlier reader studies. Use the governing sources directly under the existing frame limits. High effort for execution and observation boundaries, deterministic local checks for the current behaviour. Write only this record, the canvas study’s architecture note and its README link. Return here. No runtime, host, cloud, Product adoption or Git changes.

**16:43 ACDT · Writer return.** The [proposed architecture](../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md) separates execution, bounded observation and deployment. The first static render check at 16:40 showed 4, 24 and 204 building controls as distant copies increased. Stacking all 100 copies at the same location also produced 204 controls. Each trace matched the original 18 steps. The four earlier process and worker checks passed in their own staged study. The next proof is one local run with zero, one and multiple bounded readers. Runtime separation, scaling, remote deployment and independent review remain open.

**16:45 ACDT · Reuse check.** Jim asked which existing tools can supply the proposed capabilities. Resume direct Writer work on the same basis and architecture note. Compare primary documentation against the current React and Node.js stack and use a disposable in-memory check before recommending a dependency. Moderate effort for selection. Return here, with no dependency installation, deployment or runtime change.

**16:47 ACDT · Reuse return.** [Tool choices and local check](../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#existing-tools-to-reuse) preserve the current evaluator and UI for the first trial. SQLite R*Tree returned exactly the four original identities with 100,000 distant rectangles. A second 100,000 at the terminal triggered the detail limit. Both documented probes reproduced. The Node SQLite binding reported experimental status. The other candidates were assessed from their documentation. Integration, dense summaries and load tests remain open. No packages installed or services deployed.

**16:51 ACDT · Real-data viewport trial.** Jim asked to prove the bounded-view hypothesis against STDO and STDO Builder. After Executive intake I resume as the directly assigned Multiverse Writer, same context and verified 3.3.5 basis. Use the installed W52B pure projection and verified section reader as read-only inputs. Preserve the earlier study and record source drift. Write only here, the study README, its separate `viewport/` experiment and disposable checks. No dispatch, live effects, desktop, cloud, installed file, Git or adoption changes. High effort for source fidelity and process isolation. Compare against full reads with zero and multiple observers, inject an omission in memory and return here.

**17:00 ACDT · Writer return.** The [real data trial](../../../build_tenants/main/studies/world-canvas/viewport/README.md) ran installed W52B methodOf over 13 verified Multiverse frames and checked every referenced STDO 3.3.5 heading. The first run produced 176 references to 26 sections. Omitting one input in a work-frame copy left 175 and preserved evaluation. Six tests passed, including the bounded index comparison, process, browser and MCP checks. The 1,712-byte spatial result stayed identical with 100,000 synthetic distant positions. No new projection ran on observation. The older whole-project check still flags specification/requirements/UX.md. Preserve the source distinction and local limits. Continuous and cloud execution, independent review and any adoption remain open.

## Testing a running project and bounded reads

**22:26 ACDT · Direct Writer entry.** Jim requested the nine checks and working negative controls proposed in Claude’s 21:45 follow-up to [B-009](B-009-independent-qa-review-9.md). Executive intake ends here. I take the separate local Writer assignment for this record, the World canvas study’s new `trial/` directory, its documentation links, local preview and disposable test processes. Return results here. Retain checkpoint `0ec39664c`, the verified STDO 3.3.5 definition, the project frame and the original experiment. The SDLC index declined this frame’s defaults. Use the owning sources. Direct deterministic checks first, high effort for concurrency and falsification where selectable, actual effort unknown. No shared contract, installed file, live Builder, desktop, cloud, Git, review disposition, acceptance or lane change.

**Scope correction.** The 17:00 result is static inspection. All 26 projections finish before listening. The 176 entries declare reading lists. Only the rectangle index saw the 100,000 extra items. The older process comparison also supplies precomputed histories. Neither establishes execution independence. I reproduced the seven probes and all six tests still passed with a full scan. In a browser a window containing 34 of 3,900 placements got totals for all 3,900.

Address F2 and F5 first through the actual served pane. F1 needs a scheduled Harbour Works project with live reads. For F3 and F4 the trial uses saved positions, stable identities and local spatial summaries after access checks. F6 uses the existing authorised read with a local window and budget extension. For F7 reuse the selected canvas’s machine and visual assets. The separate authoring canvas remains a comparison. These are experiment choices. Keep the independent findings and their severity intact.

**22:31 ACDT · First result.** The [browser checks](../../../build_tenants/main/studies/world-canvas/trial/spatial.test.mjs) rejected all four spatial controls. At 39, 390, 3,900 and 100,039 placements, the pane visited 13 rows in 16 cells. Scanning every row returned identical visible data and failed the work check. The two dense cases each covered 4,009 centres inside the requested rectangle. Removing Types refused its saved address and kept Constitutional chain. Execution checks follow on the same read path.

**22:40 ACDT · Local Writer return.** [Nine checks and controls](../../../build_tenants/main/studies/world-canvas/trial/README.md) ran twice. The [evidence](../../../build_tenants/main/studies/world-canvas/trial/evidence.json) has SHA-256 `62616caa8544fb154bb1a3541de17c696aa3ce9137073cb8362e3ff65b584ae8`. Every deliberately faulty version failed its named check. The final Builder pane displayed 13 controls in 3,941 bytes at all four scales, with only the revision value changing. This measures the browser response to the fixed window, excluding headers. Builder supplies a static catalogue.

The [Harbour Works owner](../../../build_tenants/main/studies/world-canvas/trial/owner.mjs) committed identical six-command histories with zero, one and three readers. All three used three evaluator calls and 54 steps. One stalled delivery left five notices coalesced. An initial hostile reader stopped on a frozen row. Returning copies let it change every reply and verify six subsequent intact answers. Replay matched 180 answers on the recorded run and 183 on verification. Three additional grant, budget and browser checks passed, as did the 14 earlier machine and workspace tests and six original static viewer tests. A fresh preview advanced from position 3 to 6 while connected. A second pane could inspect position 3.

The schedule advances between synchronous runs. This local adapter uses the existing platform read for one record scope. It does not change the original editor or establish continuous evaluation, distributed operation or production capacity. The next independent recheck can use the recorded subjects and instructions. B-009 findings, owner decisions, ticket lane, experience assessment and adoption remain open. No commit or publication.
