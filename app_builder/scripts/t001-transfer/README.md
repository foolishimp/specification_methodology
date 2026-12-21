# T-001 transfer checks

Two reviewers from the same model family ran these advisory checks against the [candidate for review](../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#candidate-for-review). Neither worked on its implementation. Both knew the earlier findings. Jim [accepted the delivered first round](../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#first-round-accepted) on 22 December 2026. The [current ticket status](../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#evidence-for-closing-phase-1) records the remaining proof, including the unaided modeller trials.

## Replay

Start in `app_builder/build_tenants/main` with the frozen tenant and its dependencies. The review used Node 24.7.0, Playwright 1.58.2 and Chromium 145.0.7632.6. If needed, [build the page](../../build_tenants/main/code/README.md#code) with `npm run build`. Both probes check the page hash and open the local file with temporary browser profiles.

Run [transfer.cjs](fresh/transfer.cjs) beside [bells.json](fresh/bells.json) and [weaving.json](fresh/weaving.json). Copy **both** observatory scripts to a clean temporary directory before running them. Keep the tenant as the working directory.

```sh
set -e
checks=../../scripts/t001-transfer
work=$(mktemp -d /tmp/multiverse-transfer.XXXXXXXX)
node "$checks/fresh/transfer.cjs" > "$work/fresh.json"
cp "$checks/observatory/make-fixtures.mjs" "$checks/observatory/probe.mjs" "$work/"
node "$work/make-fixtures.mjs"
node "$work/probe.mjs"
printf 'Replay files in %s\n' "$work"
```

## Compare the evidence

- [Observatory](observatory/observations.json) records 256 passing checks, including 48 Back comparisons. Compare the 12 input digests, failures and advisory entries. Check the new screenshots under `observations-*` for the arrow placements. The four vertical layouts at 1360 × 890 had no label intersections. The reviewer confirmed the arrows. Both refused imports left storage unchanged.
- [Bell festival and weaving](fresh/observations.json) records eight cases and 64 Back visits after restart. The reviewer retained the festival cases and prepared weaving after the final freeze. Compare the original, reordered, redirected and missing input cases for each domain. The missing link withheld one conclusion and left the independent evidence readable.

Both reports recorded zero external requests and page errors. Compare outcomes and input digests across runs. Generated paths and project identifiers may vary.

## Continuity replay

From `app_builder/build_tenants/main` run `node ../../scripts/t001-transfer/continuity.ts` with Node 24.7.0. The UI implementer wrote [this replay](continuity.ts). It checks the frozen sources and supplies keyboard messages, focus observations and storage outcomes to the host. Both sessions replay from their message logs alone. The [browser test](../../build_tenants/main/tests/projects.mjs) exercises the actual controls separately.

The Executive reproduced 65 messages, 38 ordered commands, three explicit saves and nine Back states. Navigation and reopening caused no writes or execution. The author confirmed that the replay rejected four altered expectations covering reversed command order, changed pan in a saved view, an incorrect Back view and an extra load.

## Keyboard observations

The Executive ran a separate Playwright 1.58.2 check in headless Chromium 145.0.7632.6. The served page matched the offline file for `ca07ef92`. At 390 × 826 and 1344 × 826, use the light theme, reduced motion and keyboard input alone. The script used no pointer, locator focus or direct DOM activation.

1. Open **Projects** from World Builder. Name and save an empty project. Reopen it, choose **Select all** and **Add 2 models**, then press Ctrl+S.
2. In **List**, open **STDO Method** → **Authority to start**. Follow **applies to** and keep **Work intake**. Press Ctrl+K, type **Authority to start** and press Enter.
3. Follow **applies to** → **asks for** → **informs** → **uses** → **tested by**. Jump to the **Evidence** heading and press Ctrl+S.
4. Replace the Chromium process, carrying over only browser storage. Reopen via World Builder. From restored focus, count Tab presses until the project’s **Back** button has focus. Press Enter. Repeat for nine visits in total without saving. Repeat the journey using Shift+Tab to reach **Back**.

| Keys to reach Back | Presses for visits 1 to 9 | Total |
|---|---|---|
| Tab only | 5, 6, 6, 7, 7, 6, 18, 6, 17 | 78 |
| Shift+Tab only | 19, 23, 19, 19, 19, 18, 4, 18, 10 | 149 |

Two runs per direction at each width gave identical counts. All nine focus targets matched. There were no writes after restart and no page errors or outside requests. These counts describe the tested routes. The shortest path and the effort for a person remain unknown.

**Question for discovery.** Can a modeller go directly Back by keyboard and return to the prior item, view and focus without starting work?

**Contrast follow-up.** At **Choose a task**, the Executive sampled three text elements on each of six connections at 320, 390 and 1344 px wide by 826 px high, in both themes, at rest and on hover. The check read the computed foreground and opaque button background through an sRGB canvas and compared relative luminance. Minimum ratios rounded down were 5.49:1 in light and 7.86:1 in dark. The wrapped **compares names with … First by name** at 320 px reached at least 13.60:1 in both themes. The earlier axe result remains inconclusive. Manual and wider accessibility checks remain open.

## Record of copies

The scripts, input files and festival and weaving report are verbatim. The original observatory report had SHA-256 `fb7fd61f9f7af0a99f63fc28988700622d25f2853e998a1a19e9b1ad280310ae`. Only its local path prefixes changed. `${CHECKOUT_URI}` replaces the checkout file URI once and `${PROBE_RUN}` replaces the temporary output directory ten times. The retained report has SHA-256 `cc6d4d0136849db0b3c95f64fd061c60a75fe16525e1e2d1bbb3735cb518a04a`.
