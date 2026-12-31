# T-040 · Offline viewport history evidence

[Open the private preview](../../../dist/multiverse-lab/viewport-history/index.html) · [Walkthrough and prerequisites](../README.md)

The operator ran the candidate offline in Chromium 145.0.7632.6 on 29 December 2026 from 01:45:41 to 01:46:01 UTC.
The private staging path in [browser.json](browser.json) is temporary. A fresh private build matched that candidate byte for byte.
The delivered HTML has SHA-256 `eaf66a0688ad3500dd6b72ee4f9795f119f4d929ee171046031648bfe6a0d9de`.
[Source hashes](source.sha256) cover 15 study files relative to the study directory.

The [prior snapshot](../reviews/integrated/subject.zip) preserves the earlier HTML and eight evidence files.
All nine matched the archive byte for byte before replacement. Reopen the same preview path in the same browser profile to access existing pins.

Compare the [four panes](workspace.png) with the [Layout filter in History](history.png).
Operational labels describe synthetic fixtures. The HUD records personal observations without changing a model or issuing operational commands.
This disposable study establishes no UX qualification or adoption.

## Read the recorded results

- [Browser comparison](browser.json) passed with T-039 single canvas and A/B Play as baselines. The walkthrough retained 40 events across five categories. Reload and restart hashes matched.
- [Gestures](gestures.json) records five successive event IDs for middle drag, scroll pan, Ctrl-wheel and two gesture directions.
- [Recovery](recovery.json) records two exact backups, one layout event for three divider key presses and 80 events including eight layouts after 84 actions. Recall, cancellation and removal succeeded with zero external requests and zero errors.
- [History tests](history.tap) passed 21 of 21, including backup reuse after a quota failure and refusal when stored bytes change. [Native tests](native.tap) passed 57 of 57.

## Repeat from `build_tenants/main`

Use the dependencies and earlier pages listed in the walkthrough. Keep `studies/world-canvas` available alongside
`studies/navigation-calculus-5`. Its `machine.mjs` imports the world-canvas workspace and candidate machine.
At 01:46:07 UTC the operator independently confirmed that rebuilding with the archived dataset produced identical HTML.
The browser comparison takes the directory containing the HTML. The other browser scripts take the file itself.

```sh
study=studies/viewport-history
native=studies/navigation-calculus-5
out=$(mktemp -d)
(cd "$study" && shasum -a 256 -c evidence/source.sha256)
node "$study/build.mjs" "$out"
cmp "$out/index.html" dist/multiverse-lab/viewport-history/index.html
node --test "$study/history.test.mjs"
node --test "$native/detail.test.mjs" "$native/geometry.test.mjs" \
  "$native/input.test.mjs" "$native/machines.test.mjs" "$native/navigation.test.mjs" \
  "$native/presentation.test.mjs" "$native/workspace.test.mjs"
node "$study/browser.mjs" "$out"
node "$study/gestures.mjs" "$out/index.html"
node "$study/recovery.mjs" "$out/index.html"
```
