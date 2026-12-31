# T-039 · Why the reopened hosts differ

**The original 1344 × 826 comparison remains falsified.** The successor's keyboard hint makes the Back button taller. This changes the measured map height before anyone presses Back. Storage enumeration is a separate sensitivity. It does not explain either original hash.

## Evidence

The operator's run and my unchanged [04r comparison](../04r-browser/compare.mjs) failed at `B/1344/native-button/open` on `same reopened host`. My third run captured both hosts with native enumeration. Its exact JSON digests matched the two prior runs. All three runs used the same imported checkpoint. The operator retained hashes, so the raw captures here are fresh observations.

| SHA-256 input | Digest |
|---|---|
| Operator browser report | `c2c025a4ce2ca3e9b8d4f37a35ea8760a3c3348c3ffb762c4a2ade0e25a01a86` |
| My unchanged browser report | `c4960da57bf8433faf11f46e36675e3b75bd9545161f351d1f11a27638c17a7e` |
| Imported storage under the original comparison | `1d00cc13fd93aafcda572dfe3c3d780e5a7dc1c2c82ae63534e6adb5b13e8a4a` |
| Reopened project | `627a55c3635b853e10735b088051db64381a26b70b261f8fa330171bfc518a78` |
| A expected host | `be89ad993665d988924b6d48b03148e03e17dd50200218b3d01e77907d8183d2` |
| B actual host | `6c4d4ff66eb7073903703b936d8d0fbf19b8f3cdc51d67d0af10b8495e1313ae` |

[Replay](check.mjs) checks the full serialized host against the report, including the catalogue. The captured storage records match even in raw sequence. All 14 native keys, 15 card labels and 15 catalogue identities agree. In a separate offline prediction, giving A only B's measured height reproduces B's entire serialized host byte for byte. The reverse prediction recovers A's hash. This accounts for both hashes without guessing permutations. No prediction enters the tests.

| Measured at 1344 in CSS pixels | A | B |
|---|---:|---:|
| Back height | 38 | 39.1875 |
| Toolbar height | 61 | 62.1875 |
| Map top | 172 | 173.1875 |
| Map width | 967.6875 | 967.6875 |
| Map and inspector height | 654 | 652.8125 |
| Rendered map geometry height | 409.5 | 408.609375 |
| Inspector scroll offset | 349 | 350 |

The [recipe](../04r-recipe/compile.mjs) adds a grid and a second row. The text takes 18.1875 px, the gap 1, the hint 12, vertical padding 6 and borders 2. The total exceeds the [38 px minimum](../../../code/style.css). The [toolbar and work area](../../../code/projects/projects.css) share a fixed viewport with the 67 px header and 44 px kept strip. [ResizeObserver](../../../code/projects/runtime.tsx) reports the smaller map to [the host](../../../code/projects/host.ts), which stores it at `size.height`. [Map layout](../../../code/projects/Map.tsx) uses that height to fit the graph. Even with the same saved zoom, the rendered scale moved from 0.763993 to 0.762331. Focus and the saved location matched. The visual movement is measured. Its importance to a person is unknown.

At 1051 px the height difference persists. At 1050 px the existing media query hides the Back text span. Both buttons measure 38 px and both maps 660 px. The hint remains. The ordinary fixtures use a different reopened view. The imported map is the case that exposed the drift.

## Controlled comparisons

[Results](results.json) give UTC intervals, report hashes, case counts, host hashes and all failures. [Evidence](evidence.json.gz) holds each original report as a JSON string and each additional capture as a JSON string under its run name. The inputs are local study fixtures. Keep the archive local.

| Run | Equal imported viewport | Browser result |
|---|---|---|
| operator, native, observe-1344 | 1344 × 826 | Falsified at B open, 164 cases recorded |
| forward-1344, reverse-1344 | 1344 × 826 | Both falsified at B open, height alone differs within each pair |
| observe-1051 | 1051 × 826 | Falsified at B open |
| observe-1050, forward-1050, reverse-1050 | 1050 × 826 | Each satisfied all 166 cases in 30 sessions |
| split-1344 | 1344 × 826 | A button versus A key falsified at open on catalogue order alone |

At 1050 only the seed chord stayed inert. Both buttons and the successor chord produced the same returned host within each run. The saved trail went from four to three in the open project, with one focus command and no storage write. This narrower comparison cannot rescue the original claim. B's imported button and key actions at 1344 remain untested past the failed open.

[Storage](../../../code/projects/storage.ts) inserts the built-ins and then valid models into a Map in [browser key order](../../../code/workspace-store.ts). [Projects](../../../code/projects/Projects.tsx) renders that sequence under Available world models. In split, the first imported card changes from agency to workspace. The two built-ins stay first. The same A HTML gets forward order on the button run and reverse order on the key run. The full host check detects exactly that reversal before keydown. As A also occupies the B slot, four earlier B shortcut checks fail as expected. All five failures remain. This deliberate variation proves sensitivity. No spontaneous key reordering was observed on these reopens.

## Repeat from app_builder

Node 24.7.0, Playwright 1.58.2, headless Chromium 145.0.7632.6 on macOS arm64. Use installed dependencies and the operator's retained private directory. No server is needed. Each browser is offline with one intercepted document GET.

```sh
export TMPDIR=/private/tmp
unset STDO_G7_SANDBOX
S=build_tenants/main/studies/self-build
D=$S/05-enumeration
G=/private/tmp/mv-mission.X4qYIFhW
T=$(mktemp -d /private/tmp/mv-enum.XXXXXXXX)
(cd "$D" && shasum -a 256 -c SHA256SUMS)
node "$D/check.mjs" | cmp - "$D/results.json"
node "$S/04r-browser/compare.mjs" --seed "$G/pair/seed/index.html" \
  --candidate "$G/pair/successor/index.html" --out "$T/native"
for item in observe-1344 observe-1051 observe-1050 forward-1344 reverse-1344 forward-1050 reverse-1050 split-1344
do
  node "$D/run.mjs" "$G" "${item%-*}" "${item#*-}" "$T/$item"
  echo "$item exit $?"
done
node "$D/check.mjs" "$T" "$G"
```

Expect exit 1 for falsified comparisons and 0 for satisfied comparisons. The final checker expects the table, including the failures. Times and report hashes vary. To inspect a raw capture without the temporary tree, run the following.

```sh
node -e 'const d=JSON.parse(require("node:zlib").gunzipSync(require("node:fs").readFileSync(process.argv[1])))
console.log(d["observe-1344"].captures["B-native-button.json"])' "$D/evidence.json.gz"
```

[Run script](run.mjs) contains every insertion into disposable copies. It verifies the operator reports, both HTML files and the original script, source and fixture pins. It links code and dependencies for reading. It inserts imports, an installation call and two observation calls. Only for alternate widths does it set the common width before session creation for import and native reopens. All ordinary 1344 and 390 trials remain. No original line is removed. [Journey](../04r-browser/journey.mjs) and [probe](../04r-browser/probe.mjs) retain every check and instrument.

[Witness](witness.mjs) gives every added browser function. Observe adds no initialization script. Forward and reverse use Playwright before initialization to return the current local storage keys in ascending or descending UTF-16 order for valid integer indices. Other calls delegate to the native method. No stored values, host outputs, page markup, styles, events or assertions are changed. Only the original storage fingerprint uses a separate sorted record copy. Before open the witness reads keys and rendered labels. After open it records layout, storage and the same host passed to the original assertion.

## Direct Writer return

Jim's 29 December 2026 grant through the operator admits this bounded [T-039](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md) task 12 diagnosis and comparison only. The separate 06:27:14 ACDT order covers reversible assembly. I consumed its outputs. No new assembly, intake, Builder operation, application change, commit, owner decision or external effect. The sole durable scope is this directory. High effort went to exact host reconstruction and a breakpoint challenge under unchanged [Goals](../../../../../specification/GOALS.md), [design](../../../design/DESIGN.md) and [event contract](../04-spec/APP_SPECIFICATION.md). [Strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) and [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) retain their separate scope.

Verified [Multiverse](../../../../../stdo_app_builder.json) under [the project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) with STDO 3.3.6 manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Worker prototype returned `starter_not_selected`. Used installed sources directly, without an SDLC default or assessed context claim. [STDO 4](../../../../../specification/requirements/STDO_4.md) archive, embedded selection and 12 live pins verified. The [assembly](../04r-assembly/build.mjs) report hash is `091965f252dbcbcf1de33204a7d9aa4dd3f42c086c32d59b10edcc4201a4c8ed`. A is ed2828d2afb4 and B is 056abc17a932. Full HTML digests are bound by the operator report.

29 December ACDT. Started 06:28:52. First unchanged reproduction 06:30:18.065. First full host capture 06:31:20.431. An exploratory viewport sweep identified the breakpoint. Fresh independent sessions above checked it. Last browser result 06:35:00.611. Node syntax, evidence round trip and digest replay passed. A disposable capture with B height replaced by 654 was rejected. Return the diagnosis to the Executive. Re-enter the recipe's hint layout under separate scope, then repeat the unchanged comparison on a newly identified pair. Hold wider construction, independent review, human usability, OS and assistive technology, disclosure and owner decisions. QA4r's other limits remain.

**06:37:06 ACDT · Return prepared for the operator.** The live read-only reference check found zero breaches across 343 files, 240 notes outside this study and 22 unchecked destinations. Study links were checked separately. I used a disposable copy for names recording to keep all project writes here. The first copy omitted two referenced configuration files. I supplied those local copies for the repeat.
