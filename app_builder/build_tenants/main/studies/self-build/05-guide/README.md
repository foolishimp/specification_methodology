# T-039 · Offline guide handover

Jim’s 29 December 2026 grant and the operator’s native intake assign the direct Multiverse Writer this supporting design only. Medium effort covered static layout, input boundaries and browser checks. Writes stay here and in private temporary storage. Return to the coordinating operator for packaging after QA.

## Packaging

From app_builder run the following with absolute paths. The packaging Writer supplies a prepared parent directory and a new index.html. Keep the [template](index.html) beside [render.mjs](render.mjs) in source. Only the rendered HTML goes in the package root.

```sh
node build_tenants/main/studies/self-build/05-guide/render.mjs --pair ABS_DIR --next ABS_DIR --out ABS_NEW_INDEX_HTML
```

The two ABS_DIR arguments respectively identify the pair and next roots. Node reads seed/manifest.json and successor/manifest.json for 12 lowercase hex build labels. It checks the next packet/review.json format, 64-digit lowercase hex review ID, brief slug and single-line title and revision against the three opening lines of packet/proposal.txt. Only the build labels and first 12 review digits enter HTML. The page uses fixed links, inline CSS and SVG and no scripts or network. Existing destinations fail exclusive creation. Neither npm nor Playwright is needed to render.

The packaging Writer must check the actual subjects, native hashes, distinct builds, browser evidence and destination contents separately. Copy readable source bytes to files/specification.txt, files/proposal.txt and files/next-proposal.txt. Keep the original review in files/application.json. The [test](test.mjs) lists all 16 relative targets. See the [repair record](CHANGE.md) for the exact changes and new checks. Confirm those files open in Chrome and both rehearsals return here. No live pair, next packet, actual result or packaged navigation was assessed. No Builder, commissioning, owner action, publication, deployment or commit.

The two review links need offline pages supplied later by packaging. With S set to the study source root and the verified kit launchers, project hashes and fresh destination paths supplied by packaging, the intended commands are

```sh
node "$pair/seed/proxy.mjs" present --project "$S/04-spec/project.json" --expect-project "$first_sha" --out "$package/review"
node "$pair/successor/proxy.mjs" present --project "$S/05-next/project.json" --expect-project "$next_sha" --out "$package/next"
```

Check that review/index.html shows the first review and next/index.html shows both proposals. These pages are separate from the model investigation imported into Projects. The guide renderer neither generates nor reads them.

## Basis and reading path

The manager verified the [definition](../../../../../stdo_app_builder.json) on installed 3.3.6 manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Direct stdo-work returned `starter_not_selected` for worker with prototype. Used installed bootstrap and owning sources directly under the [frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) with no SDLC default or assumed index coverage. [STDO 4 checks](../../../../../specification/requirements/STDO_4.md#check-the-baseline) verified the snapshot, embedded selection and 12 retained inputs. Live pin checks reported no mismatch.

[Goals](../../../../../specification/GOALS.md), [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) and [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) bound the question. The [canvas](../02-canvas/README.md) and [investigation](../02-model/README.md) explain the relationship. The [count](../03-evidence/README.md) distinguishes the historical observation. The [specification](../04-spec/APP_SPECIFICATION.md), [compiler](../04-recipe/README.md), [trial](../demo/README.md) and [browser contract](../04-browser/README.md) supply expected behaviour and limits. No general reader contract, human benefit or delivery decision follows.

## Reproduce layout checks

Use tenant Playwright with installed Chromium and Node 24.7.0. Optional SHOTS retains screenshots in the private directory.

```sh
scratch=$(mktemp -d /private/tmp/guide.XXXXXXXX)
TMPDIR="$scratch" SHOTS="$scratch" node build_tenants/main/studies/self-build/05-guide/test.mjs
```

Times below are UTC on 28 December 2026, morning of 29 December in Adelaide.

- 19:51:58 started. At 19:54:21 macOS denied default Chromium port registration. Escalation requests failed. At 19:54:37 the first desktop fixture passed using the study’s single-process launch. Reusing the browser failed, so each viewport now has a fresh process and render.
- 19:54:46 first four-size pass. At 19:55:16 the revised guide passed Chromium 145.0.7632.6 at 1440 × 900, 1024 × 768, 390 × 844 and 320 × 640. Both primary actions fit the first viewport. All 16 anchors received Tab focus in order. Four downloads, exact target set, no horizontal overflow and only the local document request were checked. Desktop and phone screenshots were inspected.
- Fixture checks rejected a mismatched proposal, invalid build, relative output and overwrite. A script-like title stayed outside the page. These temporary labels prove no build or shortcut result. Physical Mac conflicts, assistive technology and human use remain open.
- 19:55:53 returned the template, CLI, test and notes to the operator. All 17 local handover link paths resolved. Only study files changed within this assignment.
