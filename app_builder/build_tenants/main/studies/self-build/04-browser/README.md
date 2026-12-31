# T-039 · Browser comparison for Projects Back

**Task 11 test contract.** The [seed](seed.json.gz) passed the local preflight. [A supplied as B](same.json.gz) failed all five proposed shortcut cases and the distinct HTML check. No successor exists in this test. Return this subject to the Executive for independent challenge before connection. This evidence concerns browser behaviour only.

## Run from app_builder

Use the trusted existing tenant modules and Playwright Chromium. Tested with Node 24.7.0, Playwright 1.58.2 and Chromium 145.0.7632.6 on Darwin arm64. No install, local server or Builder is needed. Use trusted local single-page builds only. Check the [frozen directory digest](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#stage-1-writer-return--29-december-2026) before executing the [restore tool](../01-baseline/baseline.py).

```sh
export TMPDIR=/private/tmp
unset STDO_G7_SANDBOX
s=build_tenants/main/studies/self-build
d=$s/04-browser
t=$(mktemp -d "$TMPDIR/t039-browser.XXXXXXXX")
a=$t/seed/app_builder/build_tenants/main/dist/index.html
python3.13 -IB "$s/01-baseline/baseline.py" verify &&
python3.13 -IB "$s/01-baseline/baseline.py" restore "$t/seed" &&
python3.13 -IB "$s/01-baseline/baseline.py" check "$t/seed" &&
node "$d/compare.mjs" --seed "$a" --out "$t/seed-final"
```

Negative control below. Expect exit 1 and exactly the six failures above. A launch or setup error does not count.

```sh
node "$d/compare.mjs" --seed "$a" --candidate "$a" --out "$t/same-final"
```

For the later trial set B to the independently supplied candidate index.html. Expect exit 0 only if all controls and both returns agree and only B handles the eligible chord.

```sh
node "$d/compare.mjs" --seed "$a" --candidate "$B" --out "$t/comparison"
```

[Runner](compare.mjs) requires a new absolute directory under the system temp directory with an existing parent. It creates it privately and writes report.json once. Each session launches fresh headless Chromium with single process, no zygote and GPU disabled. CHROMIUM_PATH can select a trusted executable. The runner blocks service workers, sockets and other requests, serves one intercepted document GET at the original loopback URL and verifies the response bytes. Browser storage comes only from this study. Contexts run offline. The report contains hashes, key metadata, timings, counts, focus and scroll measurements. It omits projects, storage values, paths supplied by the operator and browser error text. Read the retained full reports with the commands below. Their timestamps vary on repetition.

```sh
gzip -dc "$d/seed.json.gz" | shasum -a 256
gzip -dc "$d/same.json.gz" | shasum -a 256
gzip -dc "$d/same.json.gz" | python3.13 -IB -c 'import json,sys
for failure in json.load(sys.stdin)["failures"]:
    print(failure["step"], failure["label"])'
```

## Cases that would defeat the proposal

To address [QA3 finding 3](#writer-return), this test joins the [current observation](../03-evidence/README.md) with the [Projects design](../../../design/DESIGN.md#projects-in-world-builder) and [interaction requirements](../../../../../specification/requirements/UX.md). The [journeys](journey.mjs) test the [native controls](../../../code/projects/Projects.tsx) and [runtime](../../../code/projects/runtime.tsx).

- Reopen each exact [wide](../01-observation/results/1344-storage.json) and [narrow](../01-observation/results/390-storage.json) snapshot at height 826. Start on Evidence for Recorded checks. Six trusted Tabs must reach Projects, Feedback, Files, Save, Dark mode and Back in order. Enter must restore Choose a task and focus the tested by link. Nine visits become eight. Five Tabs was a different build.
- Check a separate in-memory variant at each width changing only the previous camera to x 41, y −7 and zoom 125%. List has no visible map. This distinguishes a reset without changing the retained observations.
- Import the [13 models](../02-model/models.json) and [actual project](../02-model/project.json) through the file chooser at 1344. Check each stored record. Pan left and up, zoom in, follow trace the button, pan right and down, zoom out, jump to evidence and save with Ctrl+S. Compare exact stored values between builds. Restart both from the same snapshot. Return from apps/return at (48, 48), 75% to multiverse/back at (−48, −48), 125% with four visits becoming three. Verify rendered map position and zoom. Focus Back directly for this Enter control.
- In a separate restart use Alt+Shift+ArrowLeft (Option Shift Left Arrow on Mac) from the focused Evidence heading. A must leave it alone. B must consume it during keydown, without a click. Check again on key release. The proposed interpretation reserves focused controls including Back for their own actions. Existing map handling consumes Left as a 48 pixel pan, even with these modifiers. Search still takes Ctrl+K.
- At each width check outside Projects, the shelf, extra Ctrl or Meta, each missing modifier, auto-repeat, composition, prior consumption, text selection, a stale event target, focus lost during keydown, blurred focus, search, textarea, contenteditable, select, Save, Back, Keep and Files, Feedback and Play dialogs. No Projects transition, focus call or click is due. A separate empty-trail copy must keep focus, disable Back, skip it on Tab and ignore the chord. The forced empty [host](../../../code/projects/host.ts) control must emit no command.

The [probe](probe.mjs) extends [the original observer](../01-observation/observe.mjs). It reads committed React 18 props and uses the DevTools dispatcher reference to wrap the Projects reducer in memory. It calls the original reducer once per evaluation and records its messages and ordered output, including transient evaluations during each measured action. It separately observes browser focus calls and the commands present then. The HTML bytes and application files stay unchanged. A changed React binding, new host shape or different runtime can invalidate this observation. No recipe path or generated implementation is consulted.

Expect exactly one navigate/back, one focus command with the recorded place and list offset, and one interpreted focus. Compare the complete project directly with the saved prefix and popped view, the full host with the allowed changes and separately with the source transition. Compare both buttons and B's chord across builds. Check named controls, current row, heading, layer, query, trail, focus centre, focus indicator and announced dirty state. The confirmed copy stays saved. Back drops the departed view and leaves unsaved changes. A later explicit save could persist the pop. Recovery here means reopening the unchanged checkpoint. There is no Forward guarantee.

Setup permits only 13 model imports, one project import and one explicit save. After restart any Web Storage method write, DOMStorage mutation, changed storage snapshot, extra request, download or observed browser fault defeats the case. The tests cover the measured host path and browser events through session close. They cannot exclude arbitrary hidden work or delayed effects. The observer counts reducer evaluations even if React discards one. The composition flag and stale target use synthetic events. Repeat uses Chromium input dispatch. The three standalone editor fixtures are temporary DOM controls. No operating-system key routing, IME session, screen reader, contrast certification, human benefit or shortest path is established.

## Writer return

Jim's explicit 29 December 2026 grant through this operator admits this direct Codex Writer for [T-039](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md), stage 4 task 11 browser tests and return only. High effort covers independent expectations, guard conflicts and observation across restart. The durable checkpoint is this directory plus disposable private checks. The controlling qa3/review.md read in full had SHA-256 c305efa41166c2eed6aa853688b979441747422ebc580978ace87237633215a7. Re-entry is at the missing browser evidence in F3 under unchanged [Goals](../../../../../specification/GOALS.md), [Product](../../../../../specification/PRODUCT.md), requirements and design. Preserve [coverage gaps](../../../design/COVERAGE.md#project-investigation), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md), [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) and the [stage plan](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor).

The [definition](../../../../../stdo_app_builder.json) and [actual frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) select STDO 3.3.6, verified manifest 1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba. The worker prototype read returned starter_not_selected. Applied installed stdo-work and bootstrap sources directly. Purpose Context catalog 8e37b6b1a94d3fcb67552804cad0b9b3264ef7ef2466f9acb3698058b32e9a97 offers no adopted SDLC default or relevant Python refactoring coverage here. Whole-host context fit remains indeterminate. The [STDO 4 contract](../../../../../specification/requirements/STDO_4.md) snapshot, embedded selection and twelve live pins matched.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH" GIT_OPTIONAL_LOCKS=0
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

| 29 December 2026 ACDT | Observed result |
|---|---|
| 06:01:53 | First host timestamp after assignment. The default Git shim required an Xcode licence. Existing Command Line Tools Git worked. |
| By 06:02:52 | First recovery result. Nine-file digest matched the ticket. All 1,376 files verified. Seed ed2828d2afb4 matched SHA-256 9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3. |
| 06:05:43–06:06:24 | First browser run exposed an omitted empty IndexedDB array. Fixed comparison, observer recursion and loss of undefined host fields during JSON conversion. Both widths passed. |
| By 06:08:00 | Native import, non-default camera, guard and empty cases passed. Added keydown timing and a second distinct map camera for the final checks. |
| 06:10:05–18 | Seed only satisfied, exit 0. 59 cases across 15 sessions in 12.855 seconds. Decompressed report SHA-256 9e76b2aa7ebae0084e9e70699f624fe39e4bfdfb7fe4ce7bc8219a8088f346cd. |
| 06:10:22–48 | Same HTML in both slots falsified, exit 1. 30 sessions in 25.762 seconds. All five B keydowns showed zero messages, focus calls and clicks. Decompressed report SHA-256 cf54653781a957e5055a75a69610b3f7ad92a6ca2ae5f9d8786e7c9de3b7c3fc. |
| By 06:11:01 | Existing output, relative output and incorrect seed refused. Prior report hash unchanged. Restored seed reverified. Checked both reports against scripts, session counts, effects and compressed round trips. |

Observed zero post-restart writes or mutations and one intercepted GET per session, with no page faults. At 1344 the exact button journey moved inspector scroll from 337 to 349. At 390 window scroll moved from 815 to 810. List offset stayed zero. These incidental screen offsets are reported separately from model view equality.

Hold B, interpretation, independent review, recipe consumption, construction attribution and owner decisions. The next falsifier is the same test on an independently supplied successor. Recheck affected observations on any input, guard or host change. The Executive retains coordination. No change to the original app, source studies, ticket, model or live data. No independent examiner, empowered decider or finite remedy deadline was supplied. Withhold disclosure and preserve lawful duties. No conformance, acceptance, release, connection, deployment, commit or live Builder action.

**06:12:32 ACDT · Writer return to the operator.** Node syntax checks passed. On a disposable copy the installed manager's record-names with --write reported current and matched the checkout. Check-references found zero breaches across 343 files, 240 advisory notes and 22 unchecked destinations. The manager excludes this study from authored surfaces. Checked its local links separately. The test contract and seed controls are returned. Successor behaviour remains unassessed.
