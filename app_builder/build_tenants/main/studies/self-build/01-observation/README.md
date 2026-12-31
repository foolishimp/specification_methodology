# T-039 · Measuring Projects Back

On build `ed2828d2afb4`, reaching **Back** from reopened **Evidence** took **6 Tabs** or **20 Shift+Tabs**, then **Enter** to activate it. Both widths gave the same counts in two runs per direction. Back returned to **Choose a task** and focused **tested by → Recorded checks**. The list returned to its recorded offset. **The focused link moved down the screen** compared with the moment before following it.

## What changed on the route

| Direction | Keys to focus Back on visits 1 through 9 | Total before activations |
|---|---|---|
| Tab | 6, 7, 7, 8, 8, 8, 19, 8, 20 | 91 |
| Shift+Tab | 20, 24, 20, 21, 21, 20, 5, 20, 11 | 162 |

Count one Shift+Tab chord as one step. Exclude setup, reopening and all nine Enter activations. The first forward route was **Projects → Feedback → Files → Save → Dark mode → Back**. The first reverse route passed through the incoming connection, Evidence jump, Keep, six list rows, two Kept controls, Add models, List, Map, Search, Play, Trail, active model, Overview and Back. See each `visits[].stops` in the [observations](results/observations.json).

The [historical report](../../../../../scripts/t001-transfer/README.md#keyboard-observations) gives 5 and 19 on a different subject. The current [header and toolbar](../../../code/projects/Projects.tsx) put [Feedback](../../../code/projects/feedback/Feedback.tsx) on the forward route and [Play](../../../code/projects/play/Play.tsx) on the reverse route. Removing one stop arithmetically would match each historical first count. The old report lacks a stop list. These observations cannot isolate the cause of every difference. No historical count was used as an expected value.

## What Back restored

- **Satisfied on this sample.** World Builder → Projects reopened the saved Evidence heading on Recorded checks (`stdo-builder` revision 2, `probe`). The first Back consumed the final visit, from 9 to 8. The selected item became `take-up` on the same revision. List remained pressed, search was empty and Work intake remained kept. The focused link matched the recorded origin including direction, label and target. The visible list row, inspector heading and keyboard focus agreed with the prior visit.
- **Satisfied for stored view fields.** The pre-link view, reopened view and return all had x and y at 0, zoom 1 and list offset 0. The test read the committed project through React 18 props. List displays no map. These are default camera values, so a reset to defaults could pass. Every return matched the saved trail prefix and popped view, with Back disabled at zero. Empty-trail shortcut behaviour remains untested.
- **Falsified for exact screen position.** The inspector or page offset differed from the pre-link reading at both widths. The link's centre remained visible. [View and visit handling](../../../code/projects/state.ts) store one scroll value. The [list](../../../code/projects/Inspector.tsx) reports it. The [runtime](../../../code/projects/runtime.tsx) applies it to the list, focuses the target and scrolls it into view. The inspector and window offsets have no independent fields here. The values below are CSS pixels. List offset stayed at zero throughout the first return.

| Viewport | Measured surface | Before following | Saved and reopened | After Back | Link top before → after |
|---|---|---|---|---|---|
| 1344 × 826 | Inspector | [610](results/1344-prior.png) | [337](results/1344-reopened.png) | [349](results/1344-back.png) | 454 → 715 |
| 390 × 826 | Window | [1014](results/390-prior.png) | [815](results/390-reopened.png) | [810](results/390-back.png) | 522 → 726 |

**Observed effects.** Each setup made three explicit writes to one synthetic project key. The second and third saves used Ctrl+S. After restart there were zero observed Web Storage writes, storage mutations, external requests, downloads, WebSockets or page errors. The storage snapshots were unchanged. Each browser received only the intercepted document GET. On each Back, the [host](../../../code/projects/host.ts) command list sampled at focus contained one `focus` with the prior place and scroll value. No domain work was evident. A focus-time sample cannot account for every transient command or unobserved effect. Complete ordered command replay remains open.

## Repeat or compare

From `app_builder` use the local dependencies and installed Playwright Chromium. [run.mjs](run.mjs) makes a fresh private copy, runs `npm run build` offline there and prints the temporary directory. [observe.mjs](observe.mjs) loads those exact HTML bytes by intercepting the local preview URL. It starts no server. Each width starts clean, saves through the keyboard and closes Chromium. Only Playwright storage crosses into new processes. The test uses light mode, reduced motion and keyboard input alone. It reads the DOM and React props without setting focus. It observes storage methods and Chromium DOM storage events. Single-process headless Chromium worked inside the sandbox after normal multi-process startup failed on macOS process registration and escalation was unavailable.

```sh
study=build_tenants/main/studies/self-build/01-observation
(cd "$study" && shasum -a 256 -c SHA256SUMS)
shasum -a 256 -c "$study/results/sources.sha256"
node "$study/compare.mjs"
node "$study/run.mjs"
node "$study/run.mjs" --replay
```

Fresh setup creates new project IDs. For paired comparisons use `--replay` in each checkout with the same probe and [desktop](results/1344-storage.json) and [narrow](results/390-storage.json) storage files. Each contains only the generated test project. Run `node "$study/compare.mjs" "$lab/results"` with `lab` set to the directory printed by that replay. [compare.mjs](compare.mjs) checks the button routes against the retained runs, ignoring timestamps. It reports build and source identity differences separately. Failure on a changed stop, view, focus, scroll, observed command or write calls for inspection. A disposable change of the first returned x from 0 to 17 failed comparison with exit 1.

The [build record](results/build.json) binds the probe, tools, dependency tree and output. [Source hashes](results/sources.sha256) cover all 284 copied source and example files relative to the Product root, including the [build recipe](../../../code/preview.mjs), [model selection](../../../code/projects/examples.ts) and [revision 2 data](../../../../../examples/stdo/models.json). The runner compared copied inputs before and after, including 8,297 local dependency files and links. Both builds produced HTML SHA-256 `9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3`. [Repeat build](results/replay/build.json) and [replay observations](results/replay/observations.json) matched the first run on all four reopened routes and 36 visits. The two storage files, source lists and four repeated screenshots compared byte for byte. The [study checksums](SHA256SUMS) cover both runs.

## Assignment

Jim's 29 December 2026 grant, applied through the operator's direct T-039 stage 1 instruction, admits this bounded observation. Codex is the separately assigned Multiverse Writer. Return checks, timings and gaps to the coordinating Executive here. Jim retains decisions. High effort covers independent keyboard replay, a process restart and comparison of rendered and stored state. The first recorded clock reading was 2026-12-28 18:59:03 UTC (29 December in Adelaide).

Re-enter at the [Projects investigation](../../../design/DESIGN.md#projects-in-world-builder) to add evidence only. Measure [the recorded route](../../../../../scripts/t001-transfer/README.md#keyboard-observations) against a fresh build, preserve a synthetic save and test one visit per Back, focus, view, scroll, storage and requests. Return differences or missing observations explicitly. Historical claims retain their own scope. No changes to Product, design, application, other studies, tickets or Git. Only this study and private temporary copies are writable. No user records, services, live dispatch or publication.

The [active ticket](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md) carries the broader work. This return covers the separately granted observation only. Apply the [current goal](../../../../../specification/GOALS.md#current-decision), [interaction requirements](../../../../../specification/requirements/UX.md), [investigation](../../../../../contracts/ux/REVIEW.md#phase-1-investigation) and [coverage limits](../../../design/COVERAGE.md). [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) retains the successor and intake questions. [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) retains the shared reader contract.

The [definition](../../../../../stdo_app_builder.json) verified as Multiverse on installed STDO 3.3.6, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Direct stdo-work used [the project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) and installed bootstrap, ACTIVATION intake and admission, TICKETS carrier rules and UX replay limits. The worker projection returned `starter_not_selected`. No SDLC default or assessed index coverage was assumed. The [STDO 4 working contract](../../../../../specification/requirements/STDO_4.md) snapshot, embedded selection and all 12 live input hashes verified. The example models refer to an earlier Method. They supply navigation data only.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH"
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
"$STDO" check-references --definition stdo_app_builder.json
```

## Return to the Executive

Times are UTC on 28 December 2026. The exploratory build finished at 19:00:11. The first desktop return was observed at 19:01:48.035. The retained fresh run lasted 14.43 seconds from 19:02:58.013. The clean replay lasted 10.61 seconds from 19:03:17.647. These are machine timings. Product reference checks exited zero. The manager excludes this study from authored surfaces, so check its links separately.

**Bounded observation complete.** For [the proposed comparison](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), keep screen offset distinct from saved list state. Challenge with nonzero camera and list offsets and compare exact commands and empty history under the next grant. A different result on these same inputs reopens the affected claim. The [shortcut](../../../../../specification/ROADMAP.md#1-try-direct-back) remains hypothetical. Shortest path and human effort are indeterminate. Independent review, unaided trials, accessibility in use, construction from a rule, disclosure authority and acceptance were not assessed. No private activity should be shared on this evidence.

Writer return prepared at 19:05:24 UTC for this operator. All recorded results are local.
