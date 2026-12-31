# STDO REVIEW · MV-NAV-03 canvasQAb · bounded recheck of F1–F3

## Verdict

**`satisfied` for F1, F2 and F3 on the repaired subject, under script evidence.** No new finding and no regression in what I reran. How the repair feels on real desktop macOS hardware and in Safari remains separate and unassessed.

## Subject, actor, basis

- **Reviewer:** Claude Fable 5.2, medium effort, same sole assessing Reviewer and same grant terms. No authorship, repair, priority or disposition. My original canvasQA review stands unchanged.
- **Subject:** frozen `build_tenants/main/studies/navigation-calculus-3/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-3/` in `/private/tmp/MV-NAV-02-22pcG8gj/canvasQAb/app_builder`, base `26f86e6c…`, no `.git`.
- **Integrity:** `review-inputs.sha256` digest `063a4723…7900`, 432 entries, all OK before and after. Standalone HTML `8b4b51b3…380f` matched when loaded by the probe.
- **Basis:** `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…3eba`, `status --verify` valid with no failures. Both installed reader commands returned `checked`.
- **Scope:** F1, F2, F3 and their invalidators only. The earlier seam, ownership and bounds results are reused, with a regression rerun.

## Expectations recorded before opening the repair

Reused from the first review (REQ-UX-001/003, PRODUCT one canvas), plus the Executive's two stated decisions:

1. **F1:** after a pointer gesture removes the focused place, the map keeps keyboard control. Focus is never taken from a control elsewhere, and Back still restores its own focus.
2. **F2:** an explicit Mouse or Trackpad choice makes ambiguous pixel input work. The choice survives List/Map and reload, and stays personal, outside the saved place and dataset. Auto, pinch and horizontal pan are unchanged.
3. **F3:** each route remembers its own selection while roaming, including a deliberate empty selection and separately for the same placement on different routes. Zooming out still points at the child left. Back, trial settings and the saved-place shape are untouched.

## Evidence

All browser evidence is script evidence: Playwright in offline Chromium 145 at 1440×900 with trusted synthetic events. I reran my original `probe.mjs` and `probe4.mjs` and wrote `probe5.mjs` and `probe6.mjs` in `build_tenants/main/reviewer/`. Candidate `input.test.mjs` (5/5), `geometry.test.mjs` (8/8) and `navigation.test.mjs` (16/16) pass; I did not rely on them.

**F1 · repaired.**
- Click Trading desk, pinch across the boundary: focus moves from the place to the map; ArrowRight pans 62 px and `+` zooms 1.24×. The original failing case (Harbour) now behaves the same.
- Click a place, then drag it toward the edge: arrows still pan.
- With focus on the Overlay selector, a pinch crossing on the map leaves focus on Overlay.
- After a crossing, Alt+← returns to the exact home camera with selection and focus back on the original place. Tab from the map reaches the first place.

**F2 · repaired as the Executive framed it.**
- Mouse mode, fine 4.0002 px step: 7.7 % per event (was 0.94 %). Eleven events enter Trading desk, with 0.00 px anchor displacement and an exact reversal to the home camera.
- The gain rises smoothly with no step at the join: 1.2 % at 0.5 px, 7.7 % at 4 px, 22.6 % at 37.5 px, 26.5 % at both 99 and 100 px; 120 and 200 px are unchanged from before.
- In Mouse mode pinch (1.094×), horizontal pan (30 px) and Shift-wheel pan (25 px) still work. In Trackpad mode a coarse 120 px step pans 120 px and pinch still zooms.
- Auto is unchanged: a fine step pans 4 px and 120 px zooms 1.326×. Auto still pans a fine-delta wheel mouse, by design; the explicit option is the remedy.
- The choice survives List → Map and reload for both Mouse and Trackpad. It is stored under its own key; saved-place and visit fields are unchanged. An invalid stored value falls back to Auto.
- With storage denied, the choice still spans List/Map, falls back to Auto on reload, and raises no page error.

**F3 · repaired per the Executive's decision.**
- Select Supply entrance in Energy terminal, pan to Energy audit (arrives with nothing selected), select a place there, pan back: Supply entrance is selected again with the same inspector heading and an exact camera. Pan again: the audit selection returns.
- Both routes use a placement with the same id (`gate`) and stayed separate.
- Clearing the selection in audit, leaving and returning recalls the empty selection.
- Zooming out of audit selects Energy audit in Harbour; zooming back in recalls the audit selection.
- Back still steps to the prior gesture's start. Saved-place keys, trial settings and private positions are unchanged. Reload forgets the memory; Resume saved place still restores correctly.
- One behaviour to know: a recalled selection whose place is off-screen shows in the inspector heading but has no highlighted place on the map until it scrolls into view.

**Regression rerun (`probe.mjs`).** Results are identical to the first review for seam accuracy, sibling and neighbour-world crossing, middle-button and drag ownership, inspector scrolling, trial settings across travel, bounds, hysteresis, and no network requests or page errors.

## Residuals and unperformed coverage

- Real macOS trackpad, wheel mouse and Magic Mouse behaviour, including whether 7.7 % per fine step feels right at the acceleration a physical wheel produces. The 4 px figure is still my assumption about such devices, not a measurement.
- Safari and WebKit, including the Safari body-focus path added in the repair: the WebKit executable is not installed.
- The candidate's `browser.mjs` journey was not replayed, since it rebuilds the subject.
- Touch at 390 px, reduced motion, axe, frame rate.
- Earlier adjacent observations are unchanged and outside this recheck: Back grows one entry per crossing gesture, and the toolbar strips do not own wheel or pinch.

## Invalidators

Any change to the two subject directories, the HTML or dataset pins, `review-inputs.sha256`, the Product Definition or v3.3.6 manifest, the browser engine or version, or the Executive's two design decisions (per-route selection memory; explicit Mouse/Trackpad option for ambiguous input). A physical-device observation that contradicts the assumed fine deltas reopens F2's device judgement only.

## Re-entry

Returned to Jim via the Executive. Disposition, any hardware trial and the next stage are theirs. No bug report was written; there are no findings.