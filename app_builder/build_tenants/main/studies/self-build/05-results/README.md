# T-039 task 12 · Revised local comparison

**Satisfied for this local comparison.** Both builds returned one visit on Back. Only the successor returned on Alt+Shift+Left at the Evidence heading. Selecting the empty rule again reproduced the seed exactly on the measured outputs. The [first comparison](../05-first/README.md) stays **falsified**. QA5 and Jim's decisions remain open.

## Operator evidence

Times are UTC on 28 December 2026, 29 December in Adelaide. The [assembly](raw/pair.json), [unmodified browser run](raw/browser.json) and [diagnostic](raw/diagnostic.json) are exact records. [Operator hashes](operator.sha256) identify originals relative to the private run root. [Input pins](inputs.sha256) resolve from self-build. The [computed summary](summary.json) gives the joins.

| Operator interval | What happened |
|---|---|
| 19:57:16.379–19:58:10.534 | Earlier 04r assembly and first browser test. B `056abc17a932` failed at native button reopen, 654 versus 652.8125 px. Repeat and diagnostic failed too. Keep [their times and bytes](../05-first/README.md) separate. |
| 20:02:25.381–25.483 | Operator Chromium ran the detached fragment before the sizing Writer's [20:02:45 return](../04s-assembly/README.md). Chromium failed in that Writer's sandbox. |
| 20:05:09.315–41.207 | Fresh assembly after revised QA4s and separate operator authorisation. Runs A 10.061–17.418, B 17.418–24.803, B 24.803–32.073, A 32.073–39.218 within that minute. |
| 20:05:16.227–16.322 | Operator [layout rerun](raw/layout2.txt) after Writer return, during A1. |
| 20:05:41.540–20:06:05.401 | Main comparison using [04r-browser](../04r-browser/compare.mjs) unchanged. |
| 20:05:43.758–20:06:06.830 | Overlapping diagnostic, same subjects, separate [logging addition](raw/journey.diff). |

| Rule | Kit | index.html SHA-256 |
|---|---|---|
| 1 · empty | [ed2828d2afb4](raw/seed.json) | `9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3` |
| 2 · Back | [e5845170a37c](raw/successor.json) | `d41359e95740b5034e8aad7d4040bacff817069e4aee911aad19a189ba05b6fa` |

### What determined the difference

1. The specification Writer [authored](../04-spec/recreate.mjs) the brief, source joins and assumed alternatives. The seed generated the proposal model and route, validated and rendered the review. The [application project](../04-spec/project.json) carries the history. The [investigation](../02-model/project.json) and [13 models](../02-model/models.json) are separate. No automatic trail conversion or unaided authoring was shown.
2. The intake Writer manually prepared the private case and grant, previewed and submitted once, inspected and sealed it. The [acknowledged historical export](../05-intake/README.md) matches all 3,881 proposal bytes. The ticket omits model bodies and specification. Its receipt neither authenticates the issuer nor renews authority. The operator supplied the external pins, rechecked inputs and selected the local comparison. There was no further board right.
3. Writers supplied a strict [reader](../04s-recipe/mapping.mjs) for assumed evidence text, [template](../04s-recipe/keys.ts.in), [compiler](../04s-recipe/compile.mjs), guard policy, hint sizing, assembly, browser fixtures and probes. The operator ran those tools. The [assembly](../04s-assembly/build.mjs) checks the packet, native ID, specification, history, project, ticket and both cited details before selection. Running apply alone loses checks. No general model compiler or Builder translation from ticket to implementation exists here.
4. Each run restored the [1,376-file archive](../01-baseline/README.md), moved archived dist aside, copied trusted dependencies, applied one revision, ran `npm run build`, packed and verified and resumed packet and project. See `before`, `after`, `subject`, `commands` and `runs` in the assembly for full tool, source, receipt, model, delta and page hashes, paths, argv, times and exits. All 36 recorded commands exited zero. [Recheck](assembly.mjs) reconstructs stdout hashes, including fresh read-only source proxy answers.
5. A1 equals A4 and B2 equals B3 on trace, changes and output. Across revisions the generated binding, Projects integration and CSS change. Index, embed, review and sidecar HTML change. Play and other packed files match. Only index received the browser comparison. The [synthetic controls](../04s-recipe/trial.txt) moved identical data to pin 1 and separately changed key or message. Only the latter changes altered keys.ts. Together these support data selection within this handwritten implementation. Guards, Back semantics and policy remain authored. Two repeats cannot exclude every source of variation.

These reconstructed entry points identify the subjects. Only the assembly child commands have recorded argv. The call forms are for identification only. No new build or board access is authorised.

```text
node 04s-assembly/build.mjs --proof S/05-intake/proof --receipt-sha pair.inputs.receipt --review-sha pair.inputs.review --out G/finalPair
node 04r-browser/compare.mjs --seed G/finalPair/seed/index.html --candidate G/finalPair/successor/index.html --out G/finalBrowser
node 04s-recipe/layout.mjs
```

Here S denotes self-build and G the private operator root. The assembly reports Darwin arm64, Node 24.7.0, npm 11.5.1 and Python 3.13.7. Executable pins describe that run. Offline recheck needs local source, dependency bytes and modes. It cannot prove the original environment, all intermediates or absence of unrecorded intervention.

### Browser observations

[Independent report checks](browser.mjs) join both HTML digests to 30 sessions and 166 cases on Chromium 145.0.7632.6 and Playwright 1.58.2. Every session completed with one intercepted document request and no reported faults. The two import sessions each recorded two choosers and 15 local writes for 13 models, project and deliberate save. All 28 others recorded zero storage calls or mutations and equal initial and final storage hashes.

| Reopened evidence | Button in both builds and chord in B |
|---|---|
| Exact 1344 and 390 × 826 lists | probe → take-up, 9 → 8, focus on tested by, camera (0, 0, 1), list offset 0 |
| Same lists with edited last visit | Same return with stored (41, −7, 1.25). This tests stored fields in list view. |
| Imported map at 1344 × 826 | apps/return → multiverse/back, 4 → 3, focus on trace the button. Camera (48, 48, 0.75) → (−48, −48, 1.25). |

On the lists the harness checked six trusted Tabs through Projects, Feedback, Files, Save, Dark mode and Back, then Enter. The map trial focused Back directly before Enter. Each Enter recorded one button click. The chord recorded Alt, Shift, ArrowLeft, zero clicks and on B a cancelled arrow with one transition and one focus call before release. A stayed inert. Each successful route produced one navigate/back and one ordered focus command with the saved place and scrollY, visible focus with ring, dirty state and no observed domain work. At 390 the window ended at 810 px for buttons and 815 for B's key. **Screen equality is falsified** despite equal saved target and focus.

Each of four guard sessions covered 35 cases including focused inspector controls, modifiers, repeat, editing, selection, dialogs, consumption, simulated composition and stale focus. The imposed location focus produced one notice, no command. The map owned its pan. Four empty sessions kept zero visits and the chord inert. Disabled Back and Tab skipping are harness assertions. The reports retain summaries and trace hashes. Full live assertions depend on the trusted [journey](../04r-browser/journey.mjs) and [probe](../04r-browser/probe.mjs).

The diagnostic matches every main session after removing timestamps. All four native captures match [one retained byte stream](raw/reopened.json) including key order and host size 967.6875 × 654. Its host digest matches all four main reopens. No sorting of host state. [Enumeration sensitivity](../05-enumeration/README.md) remains possible.

### Review and limits

Fable 5.2 QA4 raised focused-control and weak negative cases. QA4r found the revisions addressed those within limits. QA4s found no blocker to this attempt. These were source reviews without execution. QA4s covered the handwritten title and CSS repair after the first failure. It established no independent runtime result. Overlapping vetoes, incomplete widget and overlay coverage, the search trial's trail prerequisite and real OS, IME and assistive behaviour remain limits.

For QA4s A the [context entries](raw/layout-context.sha256) bind the first log and [two source identities](raw/layout.sha) separately from the reviewed input list. Only timestamps changed on rerun. For B and C the old fragment discriminates only at 1344, by 1.1875 px. The new geometry and fit assertions cover three labels, four widths and two themes. They print no individual new rows. The 0.90625 px minimum calculated gap leaves glyph ink, alignment, title, contrast and real toolbar coverage open. D was intentional. The [old red](../04r-recipe/red.txt) and [original hashes](../04r-recipe/originals.sha256) remain under 04r.

Operator regression logs each end with 48 + 351 + 265 passes and zero failures, cancellations, skips or todos. Seed durations were 629.610584, 14432.877916 and 96937.459584 ms. Final durations were 672.907625, 14694.073584 and 96555.963416 ms. The operator reports `cp -Rp` of the candidate to a separate private duplicate and `npm test` in its main tenant. Log hashes are retained. Counts alone cannot identify the tested tree or establish accessibility.

## Replay without commissioning

From app_builder use Node 24.7.0 and the trusted installed tenant dependencies. The checks read current pinned sources, compile strings in memory and use offline verification and resume only. No ticket, build, browser launch or original case access is needed.

```sh
set -eo pipefail
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH"
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
"$STDO" record-names --definition stdo_app_builder.json
"$STDO" check-references --definition stdo_app_builder.json
r=build_tenants/main/studies/self-build/05-results
(cd "$r" && shasum -a 256 -c SHA256SUMS)
node "$r/verify.mjs" | cmp - "$r/summary.json"
node "$r/challenge.mjs"
node "$r/refuse.mjs"
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

With an existing authorised pair add `--pair /absolute/path/to/pair` to [verify](verify.mjs) for report and full kit checks. With the original authorised evidence root add `--operator /private/tmp/mv-mission.X4qYIFhW` for private log, capture and review hashes and terminal totals. Neither option executes the kits. The [challenges](challenge.mjs) bypass outer hashes in memory and reject five assembly changes, 16 session changes and a shortened host. The [refusal check](refuse.mjs) uses disposable proof copies and restricts the assembly launcher to preview and historical verification. [Eight refusals](refusals.txt) reached zero runs and no Builder effect. Original export and clean control matched.

## Writer return

Jim's 29 December grant via the Executive admits this direct Codex Writer for [T-039](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md) task 12 evidence only in 05-results and private scratch. High effort for the coupled identity and event checks. No Product change or supersession. Applied [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md), [Goals](../../../../../specification/GOALS.md), [frame](../../../../../specification/REFERENCE_FRAME_BASIS.md), [working contract](../../../../../specification/requirements/STDO_4.md), [design](../../../design/DESIGN.md) and [gaps](../../../design/COVERAGE.md). The [definition](../../../../../stdo_app_builder.json) verified on installed STDO 3.3.6, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Worker prototype returned `starter_not_selected`. Used installed sources directly, no SDLC default or assessed context coverage. Whole-host fit indeterminate. Snapshot and all 12 working pins matched.

Writer times on the same UTC clock are separate from the runs above. Started 20:06:42. First result by 20:07:13 confirmed all three supplied reports. At 20:10:21 assembly replay matched. At 20:11:42 the browser joins passed. Proof controls ran 20:12:10.852–13.359. By 20:13:55 all mutation checks, both actual kit inventories and original log checks passed. The untouched earlier failure rechecked by 20:15:41.

F_D supports the measured comparison. F_P supports limited causation under trusted local inputs, tools and reports. This Writer performed no fresh build or UI trial. F_H choices stay with Jim. Human effort, shortest route, benefit, remount, deliberate post-return save and lost-response recovery remain unproved here. Hold disclosure under [the duty gaps](../04-spec/APP_SPECIFICATION.md) including independent examination, impartial correction, custodianship and finite deadlines. Preserve evidence, duties and recourse. No signer credential, publication, signup, general self-hosting, live commissioning, acceptance or release follows.

Return to the Executive for Fable QA5 against these exact bytes. Challenge rule substitution, unsupported effects and stale evidence. Any mismatch withholds the affected claim. The [next proposal and seed recovery](../05-next/README.md) have a separate Writer return. [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) remains the shared reader contract. [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) B-006-F2 and [Builder delivery](../../../../../specification/requirements/DELIVERY.md) remain open.

**Writer return prepared 2026-12-28 20:16:41 UTC.** Names dry run current. No Product page or names file changed. Reference check found zero breaches across 343 files, 240 notes and 22 unchecked destinations outside this study. All 52 study links resolved separately. The operator receives this directory and the SHA-256 of its checksum list for QA5.
