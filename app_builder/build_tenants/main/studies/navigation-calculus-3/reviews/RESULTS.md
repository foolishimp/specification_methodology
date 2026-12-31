# Multiverse · one continuous map

[Open the offline map](../../../dist/multiverse-lab/navigation-calculus-3/index.html) · [Watch the tour](continuous-map.mp4) · [Read the controls](../README.md)

**Executive decision, 28 December 2026.** MV-NAV-03 delivered the bounded UX technical proof of concept after verified repairs. The [five-item v2 study](../../navigation-calculus-2/reviews/RESULTS.md) remains intact. No Product adoption, release or operational change followed.

Jim, try zooming into Harbour Works, selecting Supply entrance inside Energy terminal and dragging sideways to Energy audit. Pan back to see your choice return. Each exact route remembers its own selection, including a cleared choice, until reload. Zooming out highlights the child you just left. An offscreen choice appears in the inspector without moving the camera.

Auto pans on ambiguous fine scrolling. If your Mac wheel pans when you want zoom, choose **Mouse** beside Fit. **Trackpad** keeps scrolling as pan. The setting survives reload when the browser permits local storage.

## What was checked

Fable 5.2's [initial review](initial/REVIEW.md) of 2cf4ed72 found three failures. The Executive prioritised keyboard focus and fine wheel response with preference storage, then selection recall. The [bounded recheck](REVIEW.md) of 8b4b51b3 satisfied all three in scripted Chromium checks and found no regression in the journeys repeated. The [receipt](receipt.jsonl) records one denied Grep. Independent checks concluded.

The Executive's [full host replay](verify.log) returned zero with 47 tests, desktop and narrow browser journeys, and no reported axe violations. The [432 inputs](review-inputs.sha256) matched before and after. Extra checks covered [Playwright mouse input](host/input-host.log), [fine scrolling and focus](host/fine.log), [CDP browser-generated pinch](host/pinch.log) and [scripted DOM events in an offscreen macOS WKWebView](host/wk.log).

The atlas is finite. Wheel and pinch apply over the map area, excluding toolbar strips. Each crossing gesture adds one Back entry. Physical wheel acceleration, Safari behaviour, trackpad momentum and human comfort remain open. No action is required. An optional next step is to try the map on your usual Mac devices and judge the feel.

## Disposable replay

Use a disposable app_builder copy with matching dependencies. Run `node build_tenants/main/studies/navigation-calculus-3/verify.mjs` there. For the [host scripts](host/), run `swift build_tenants/main/studies/navigation-calculus-3/reviews/host/wk.swift` there. From build_tenants/main run `node --input-type=module - < studies/navigation-calculus-3/reviews/host/input.mjs`, substituting fine.mjs or pinch.mjs as needed.

For historical use only, extract the [12 original files](initial/changed.zip) over a separate disposable copy of the final inputs at app_builder and verify the [initial manifest](initial/review-inputs.sha256). Copy the matching [initial probes](initial/reviewer/) or [recheck probes](reviewer/) to build_tenants/main/reviewer/ in their respective snapshots before running them.
