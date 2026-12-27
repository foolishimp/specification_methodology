# Multiverse Play · UX consistency pass

This is a presentation candidate for the [T-036 Play study](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md#ux-consistency-pass--27-december-2026). The frozen Play page and the default Product entry remain available. For an uncoached session, use the [original blind task](../one-world-play/README.md#a-blind-player-task) before reading the workflow below.

## Open the page

From the repository root, with the main tenant's existing dependencies installed, run

```sh
node app_builder/build_tenants/main/studies/one-world-ux/build.mjs --serve
```

Open [the browser preview](http://127.0.0.1:56575/) in a browser. This avoids opening the HTML source in an editor. The preview serves the captured page on loopback for up to 12 hours. Stop it with Ctrl+C. If that port is in use, set `MV_UX_PORT=0` for an available port and use the printed URL. Run without `--serve` to build just the offline `dist/multiverse-lab/one-world-ux/index.html` in the main tenant.

The two previews have separate browser storage because they run on different ports. Use **Arrangement → Download arrangement** on the old page and **Arrangement → Open arrangement** here to move a layout. Downloaded records also contain private notes and the prediction. Opening one restores the arrangement only. Evidence stays closed until you explicitly reopen it. Local browser storage contains the saved layout and display preference, never the prediction or note.

## Follow the controls

- Record a prediction or skip it. **Task & notes** keeps that choice, the original task, your private trial note and export together.
- The letter next to playback identifies the active visit. Click a visit or focus its controls to target it. Play, step, drag or jump through the recorded history. Both local clocks show the same instant.
- **Split view** starts a comparison. **Pin this view** protects its position, role and trial from the other visit. You can still move it directly. **Pinned · Edit** or the sliders button opens the separate time and subject settings. **Inspect independently** selects the record reader and keeps its changes local.
- **Read as** changes the reader. The record inspector can change trial or policy, or open the static Builder exercise. Use the same Journey, Systems, Responsibility, camera and zoom controls in either pane. Choose a mark to inspect it. **Follow producer** is available when the reader supplies that relationship. **Back** or **Alt+Left** retraces that visit.
- **Visit settings** also contains isolated projection and evidence refresh. It uses a browser worker. The page performs no live operation, deployment or desktop automation.

## Reproduce the checks

From `app_builder/build_tenants/main`, run

```sh
node studies/one-world-ux/browser.mjs
node studies/one-world-ux/compare.mjs
```

The first command builds and exercises the offline page in headless Chromium with Playwright and axe. The second compares it to the existing frozen Play HTML. If the older output is absent, pass the absolute path to a copy of the original HTML as the last argument. A separate disposable checkout can reproduce it with `node studies/one-world-play/build.mjs` from its main tenant. The comparison rejects a different baseline digest.

## Local Writer receipt · 27 December 2026

The [design](DESIGN.md) uses the original study and the Product's theme component on installed STDO 3.3.5. Build `ux-149f46d8cf1c7aff` is 399,545 bytes, SHA-256 `ea7296fb86a263ada7b826df8669b116acf77812e01ffeb2fae951ebb2ada63e`. The browser address returned the identical page. The earlier page remained SHA-256 `1171607a0ada15a61bdb549175a77ff298bd549a729c5d88151bc7ff1d4b2292`.

| Check | Observed result |
|---|---|
| Direct before/after comparison | 147 matches for ordered record, outcome, selectable event labels and relationship actions. Six trials × two policies × four readers × three times, two Builder positions and a prior exported arrangement reopened in this UI. |
| Controls and recovery | Both themes passed playback, keyboard return, link modes, pinning, comparison, cameras, zoom, isolated projection, lease expiry, failed refresh, recovery, refused input, paused restore and private export. Denied storage kept a tab-only theme and page-only arrangement. |
| Layout and accessibility | The default chart and decision inputs fit together at 1280 × 800. Checked widths from 320 to 1920 pixels. Automated axe WCAG A/AA scans on sampled screens returned no violations. Reduced motion and keyboard focus were exercised. The offline suite reported zero network requests or browser errors. |
| Frozen controls | Disposable copy of 4d3ca0baa passed the 60 Play tests, 12 original browser checks and the separate 72 + 20 + 4 verification checks. These sets overlap. |

These are Writer checks in Chromium. They do not establish cross-browser support, independent assessment, an unaided player result, host acceptance or release readiness. T-036 remains open.
