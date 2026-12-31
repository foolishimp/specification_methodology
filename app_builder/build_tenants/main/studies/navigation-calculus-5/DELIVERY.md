# MV-NAV-05 · Interchangeable rendering and personal HUD

28 December 2026 · Codex Writer return to the Executive · PoCs 1 and 2

[Offline page](../../dist/multiverse-lab/navigation-calculus-5/index.html) · [Walkthrough](README.md) · [Dataset](../../dist/multiverse-lab/navigation-calculus-5/dataset.json) · [Checks and pins](evidence.json)

## Scope

Direct local trial under `contracts/POC.md` and the existing Multiverse Project frame at `specification/REFERENCE_FRAME_BASIS.md`. Verified `stdo_app_builder.json` against installed STDO 3.3.6. Base `26f86e6c2e510811a04b2e603507971c92eb53d8`. Effects confined to this study, its v5 offline output and disposable scratch. The recorded v4 study and output hashes still match. No Product change or adoption. The second assignment extends the working v5 page. Previous evidence stays separate.

## Design

The three drawings share the same atlas, navigation, trials and inspector. Terrain uses static landmarks and curved roads. Process routes arrows between available card edges. Operations draws readings from the current evidence or overlay and uses structural counts where appropriate. Selection and placement belong to each route. Drawing and motion live outside the visit in separate v5 presentation storage. The controls and card components in `renderers.jsx` consume the preferences and readings in `presentation.mjs`.

All seven worlds and 748 subjects remain available. Dense marks summarise connectivity. Closely spaced lines may coincide and compact cards shorten text. Use the inspector for provenance and link meaning. Personal storage depends on browser permission. No live telemetry or operational effects.

## Preflight repair

The host found low contrast on the Process Fit percentage, clipped phone readings and a Harbour heading behind cards. The [first record](evidence-preflight.json) preserves the original page pin 056e27295103. Fit now inherits the toolbar colour. Calculated contrast for the specified foreground colours exceeds 5.6 to 1 on white and the hover or focus fill. Compact cards favour counts or standing and omit long values. Automatic decorative headings yield to diagram cards. The phone journey checks reading overflow and Harbour caption clearance. Host replay remains pending.

## Personal workspace

The [PoC 1 record](evidence-rendering.json) identifies the separately frozen page c08c39323a37. Use its matching source copy to replay that stage. PoC 2 adds `workspace.mjs` for bounded layouts and observation replay, and `HUD.jsx` for the controls. The HUD shares the map’s minimap and travel actions. Floating panels avoid the toolbars and use a tray when placement runs out of room. A panel can cover map content. Collapse or move it to reveal the map.

Observation replay validates the dataset, address, camera and machine settings. It recomputes values from local inputs. A visit uses the current trial and private layout and clears incoming actions. The snapshot has no authority. Storage is local, unsigned and shared by tabs. Concurrent changes can overwrite each other. Use a single tab for editing. Activity is session only. Copilot is disconnected.

## Shared navigation repair

Fable 5.2 falsified the shared interaction claim narrowly on the frozen rendering build. F1 was low severity (4/5). The Executive prioritised it for repair. The [combined preview record](evidence-hud-preview.json) retains the preceding build b225ceb83ada.

All drawings now use the original atlas footprint to decide selectable points, captions, root labels, tab order and edge visibility. Painted cards and Process ports retain their own sizing. At the reported Harbour camera 2.3620803159973667, React output has the same 10 tabbable sites including regional/r9 under Maximum and Hold. Adjacent steps give 13 and 0. Additional checks compare Automatic fringes across seven worlds. The host journey includes the exact desktop interaction. The HUD journey explicitly finds Multiverse before recovery and drags the centre of the square resize grip. Host replay, independent recheck and owner adoption remain open.

## Replay

From the study directory, `node verify.mjs --node-only --record` created the current evidence. A repeat with `node verify.mjs --node-only` passed 67 tests, React static checks, identical consecutive builds and source readback. A disposable copy with 93 files and the existing tenant dependencies repeated the result. Recorded v4 and v5 study and output hashes matched. Dependency versions and selected inputs are pinned in the evidence.

For host verification use `node verify.mjs` in a disposable copy with matching paths, existing tenant dependencies and Chromium. This rebuilds and runs offline journeys at 1440 × 900 and 390 × 844. The earlier map view test explicitly restores automatic minimap mode after reload because the HUD now remembers manual choices. The new `workspace.browser.mjs` journey covers alias pins, trial isolation, Back, movement, keyboard placement, the phone tray, minimap input, saved layouts and reload.

Use **Personal HUD**, **Pin observation**, **Position Observations**, **Visible instrument**, **HUD layout name** and **Visit place**. Inspect `[data-instrument=pins]`, `.hHandle`, `.hGrip`, `.miniPlot` and `.sky[data-camera]`. The **Canvas renderer** group and **Camera motion** remain independent. Browser layout, accessibility, gesture feel and independent assessment remain open.

| File | SHA-256 |
| --- | --- |
| index.html | `06743d2a3853c0a76ee532e492672906d606a51d1bc61d79cad33d90c0de2796` |
| dataset.json | `12a0b23e8e73485c5c2cae2b2741fb8ea8a613c49324cbedd3741bb69acf0146` |
| evidence.json | `954238aca5cfc90876b80f7c8df359ffd230415f4062825ff2e932e732e18637` |
