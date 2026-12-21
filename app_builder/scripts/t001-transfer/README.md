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

## Record of copies

The scripts, input files and festival and weaving report are verbatim. The original observatory report had SHA-256 `fb7fd61f9f7af0a99f63fc28988700622d25f2853e998a1a19e9b1ad280310ae`. Only its local path prefixes changed. `${CHECKOUT_URI}` replaces the checkout file URI once and `${PROBE_RUN}` replaces the temporary output directory ten times. The retained report has SHA-256 `cc6d4d0136849db0b3c95f64fd061c60a75fe16525e1e2d1bbb3735cb518a04a`.
