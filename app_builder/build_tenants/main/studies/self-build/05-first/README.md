# T-039 · First local comparison

**Falsified.** The [original browser comparison](browserProof/report.json.gz) stopped at `B/1344/native-button/open`. The reopened host must match exactly. At width 967.6875 the seed measured 654 high and the successor 652.8125. That 1.1875 pixel loss alone defeats equality. Later checks remain unproved.

## Evidence

All times here are UTC on 28 December 2026, 29 December in Adelaide. The operator supplied the records from `/private/tmp/mv-mission.X4qYIFhW`. Paths below mirror that directory before gzip compression.

| Run | Start to finish | Observation |
|---|---|---|
| [Assembly](pair/report.json.gz) | 19:57:16.379 to 19:57:47.364 | A B B A, revisions 1 2 2 1. Each revision reproduced its output. |
| [First comparison](browserProof/report.json.gz) | 19:57:47.643 to 19:58:10.534 | Same reopened host failed |
| [Repeat](browser2/report.json.gz) | 19:58:41.443 to 19:59:03.699 | Same step and digests |
| [Diagnostic](diags/observed/report.json.gz) | 19:59:10.331 to 19:59:32.295 | Same step and digests with [logging](diags/journey.diff) |

The assembly report retains commands, timings, inputs, changes and all four `runs[].output` records. The original kits were in `pair/seed` and `pair/successor`. Only their [seed](pair/seed/manifest.json) and [successor](pair/successor/manifest.json) manifests are retained here. Each lists file hashes. Browser subjects were their respective `index.html` files.

| Subject | Build | index.html SHA-256 |
|---|---|---|
| A | ed2828d2afb4 | `9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3` |
| B | 056abc17a932 | `76508ca8a971edc54bebc0924ca51bd1ee3a03956a5ec76b5284c8567376ff3f` |

[Raw SHA-256 values](RAW.sha256) cover all eight uncompressed records. The [check](check.mjs) hashes Node's complete `JSON.stringify(host)` from [A](diags/A-button.json.gz) and [B](diags/B-button.json.gz) against all three failure records. Only after proving inequality does it isolate the difference. All 14 storage key names match in order. Every other captured field matches including width. This says nothing about uncaptured state.

The operator traced the lost height to the [hand-written recipe](../04r-recipe/compile.mjs) placing the Back hint on a second grid row. The earlier qa4r source review anticipated a layout shift from the taller button, specifically a risk to visibility or focus ring. Its SHA-256 was `cb13282720fd724159d6098bbdc2e420575d992bdff7c2e3c7d564ba87e079ee`. The records establish the height difference. Isolating its cause experimentally still needs a fresh comparison.

Both supplied regression logs report 48 + 351 + 265 = 664 passes with zero failures, skips, cancellations or todos. These tests did not catch the stricter [browser](../04r-browser/README.md) failure. Only summaries and original log hashes are retained.

| Log | Reported durations in ms | SHA-256 |
|---|---|---|
| testseed | 629.610584, 14432.877916, 96937.459584 | `b952b4cd3f3c0783dc18f43de49c99bc19259b9b6ed994b653fa5dd41ac4ada5` |
| testcand | 670.451417, 14120.880542, 96123.038083 | `a17f7534a7df6b30ed3fad2cb6f9e0b03db65438146488412c5dbf01c0bed1a1` |

## Offline recheck

From this directory run the following. Success confirms preservation of the failure. The original kits and regression logs are unnecessary.

```sh
shasum -a 256 -c SHA256SUMS && node check.mjs
```

## Historical reproduction only

Use the original checkout and installed dependencies described in [assembly](../04r-assembly/README.md) and the browser guide. The reports identify macOS arm64, Node 24.7.0 and Playwright 1.58.2. From app_builder use the [four-file proof and independent receipt pin](../05-intake/README.md) and [reviewed packet](../04-spec/packet/review.json). Expect comparison failure. Inspect the new report for the exact step and hashes. A setup error cannot reproduce this result.

```sh
set -e
s="$PWD/build_tenants/main/studies/self-build"
t=$(mktemp -d /private/tmp/mv-first.XXXXXXXX)
mkdir -m 700 "$t/proof"
cp "$s/05-intake/proof/"* "$t/proof/"
node "$s/04r-assembly/build.mjs" --proof "$t/proof" \
  --receipt-sha 60e03fc154e7d2a78ec8c2f5b39ada8a67c2c80449101f2c7f43fbe24d84eaf4 \
  --review-sha 2e116fe954e271ce2e24d0c5265eb9a265dc3840b6072f436986036470f49218 \
  --out "$t/pair"
node "$s/04r-browser/compare.mjs" --seed "$t/pair/seed/index.html" \
  --candidate "$t/pair/successor/index.html" --out "$t/browserProof"
```

## Writer return

Jim's 29 December grant via the Executive assigned the direct Writer to preserve this first failure under 05-first only. Start 20:00:16, first state comparison 20:00:47, offline digest confirmation 20:01:28. Targeted deterministic checks suffice for byte preservation. No build or trial was run here.

Applied the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md), [goals](../../../../../specification/GOALS.md), [working contract](../../../../../specification/requirements/STDO_4.md), T-028 and T-012 under [Evidence before a successor](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor). The verified 3.3.6 manifest was `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The direct reader returned `starter_not_selected`. Used installed sources directly without a default SDLC workflow.

```sh
# From app_builder
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB .agents/stdo-skills/decision.py --role worker --prototype
python3.13 -IB scripts/check_stdo4.py
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

Definition, archived snapshot and 12 working pins verified. Independent 05-enumeration remains in progress elsewhere. Return for Fable review. Keep this failure intact. A separate attempt must hold the native proposal, reviewed model, ticket and tests fixed across one revised hand-written recipe and a fresh comparison. No acceptance, activation or release follows.

Returned to the operator for independent review at 20:02:57 UTC on 28 December 2026.
