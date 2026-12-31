# T039 disposable rehearsal

Open the generated file directly. It opens the saved T039 project once. Evidence should have keyboard focus under **Recorded checks**, with **Trail · 9**. Tab to **Back** and press Enter to return to **Choose a task**. **Restart** throws away the frame and its memory. **Study** goes to the adjacent `./index.html`. Keep that name for the study landing page.

This is a navigation aid separate from the canvas, original kits and comparison evidence. Alt+Shift+Left (Option+Shift+Left on Mac) is the proposed successor shortcut. Only the supplied app handles keys. Treat even a successful Save as disposable.

## Operator commands

From `app_builder`, use trusted standalone inputs and a new absolute output path. The generator refuses to overwrite a file.

```sh
demo=build_tenants/main/studies/self-build/demo
seed=/private/tmp/mv-mission.X4qYIFhW/seed-check/index.html
node "$demo/make.mjs" --app "$seed" --out "${study:?Set study to an absolute directory}/seed-demo.html" --label seed
node "$demo/test.mjs" "$seed"
```

Set `study` to the absolute assembly directory first. After separate QA, use the same generator with the delivered successor path, another output name and `--label successor`. Append its absolute input path as the second argument to the same test command for both pages. The operator verifies successor identity separately. The label selects a caption and supplies no behaviour.

[Generator](make.mjs) pins the seed and both [wide](../01-observation/results/1344-storage.json) and [narrow](../01-observation/results/390-storage.json) records by SHA-256. Each start selects narrow at 760 CSS pixels or less. The frame has an opaque origin. It installs a private Map before parsing the original bytes and stops if it cannot replace localStorage. It enters Projects and clicks the native Open button. The header occupies its own space, so the app viewport differs from the observation.

## Writer return to the operator

Jim's 29 December direct Writer assignment covers only this directory and private scratch copies. I used the existing model and focused effort on isolation and browser checks. The [definition](../../../../../stdo_app_builder.json) verified against installed 3.3.6 manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The worker reader reported `starter_not_selected`. I used the installed direct procedure and [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) without an SDLC default. The [STDO 4 baseline](../../../../../specification/requirements/STDO_4.md#check-the-baseline) archive, embedded selection and all 12 working pins matched. [Goals](../../../../../specification/GOALS.md), [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) and [Evidence before a successor](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor) keep this exercise separate from formal assessment.

Times are UTC on 28 December 2026, the morning of 29 December in Adelaide.

- 19:42:19 started. At 19:44:13 the first working seed probe reached Evidence with trail 9. Earlier probes exposed frame loading and accessible button matching issues.
- 19:45:18 and 19:45:19 final [Playwright checks](test.mjs) passed at 1344 × 826 and 390 × 826 in separate fresh offline Chromium profiles. Seed SHA-256 was `9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3`.
- The test extracted the embedded page byte for byte, checked the digest and exact memory entries, one Open click per start, visible keyboard focus, header separation, native Back to trail 8 with prior focus, restart after clearing memory and Study navigation to a temporary landing page. No native storage getter access, DOM storage mutation, unexpected request or dialog was observed. Locking the storage property prevented app startup.
- Outstanding work belongs to assembly and QA. No successor was supplied or generated. Other browsers, real landing page navigation, human usability and shortcut behaviour remain unassessed. No Stage 5 result or delivery decision follows.
- 19:45:49 returned the generator, checks and notes to the operator.
