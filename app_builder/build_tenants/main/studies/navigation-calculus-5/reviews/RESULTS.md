# Multiverse · One map and a personal workspace

**Executive decision for Jim · 28 December 2026**  
MV-NAV-05 delivered both bounded local technical PoCs for a human trial under the existing Multiverse Project frame and verified STDO 3.3.6. Earlier studies are preserved. UX acceptance, adoption and release remain open.

[Open the offline lab](../../../dist/multiverse-lab/navigation-calculus-5/index.html) · [Walkthrough](../README.md) · [38-second silent tour](workspace-tour.mp4) · [Overview](overview.png) · [Workspace](workspace.png)

## Try it

Find **Regional energy**, choose **R7 · audit** and select **Evidence**. Leave Original and Receiver selected. Compare the unknown value at 12:05 with 30 kWh at 12:07. Switch between **Terrain**, **Process** and **Operations** during the task. Operations also projects evidence under Structure. Check the standing and source when interpreting a reading. Original uses simulated timing. There is no live feed.

Press **Pin** at 12:07. Find **Proposed payable** in Trading desk and compare it with the frozen Harbour reading. **Visit place** uses the current trial. **Back** returns you to the desk. Try moving Observations and saving two layouts under **HUD**. **Save place** handles the visit separately.

Pins replay inputs against this dataset. The browser can keep 20 pins and 12 layouts locally. Blocked storage limits changes to the session. Tabs can overwrite each other. Copilot and agent seats are disconnected placeholders.

## What changed

[Fable 5.2’s first review](initial/REVIEW.md) falsified the interchangeable rendering claim on page `c08c39323a37`. F1 was low severity, 4/5. One zoom step out in Harbour left 10 tabbable places in Terrain, nine in Operations and zero in Process. The Executive prioritised shared selection geometry. The Writer also enlarged the resize grip hit area and corrected the host journey to select Multiverse before recovery.

[The second review](REVIEW.md) found the personal HUD satisfied on `06743d2a3853`, confirmed F1 resolved and raised no new findings. All three drawings retained ten places. Fable probed Chromium desktop paths. The host covered phone and broader replay separately.

**Points for Jim’s trial** include the extra Operations readings and focus staying on the drawing button after switching. The Executive accepted three adjacent observations for this trial with no further PoC work.

- **O1** Keyboard Back after Visit place returns focus to the inspector heading.
- **O2** The first pin can cover R7 · terminal. Move or collapse Observations, or use List.
- **O3** An Origin visit pin freezes the reading. The captured inspection visit is omitted.

## Checks and replay

The Executive verified all [441 initial inputs](initial/review-inputs.sha256) and [447 final inputs](review-inputs.sha256) before and after the [first](initial/verify.log) and [final](verify.log) offline runs. The final run passed 67 Node tests. Host checks covered [42 target comparisons across seven worlds](host/parity.log), [continuous camera travel](host/transit.log), [15 HUD viewport sizes](host/hudGeometry.log), [storage recovery](host/workspace.log), [export boundaries](host/exchange.log) and a [direct file roundtrip](host/roundtrip.log) with two observations, layouts and a separate saved place.

Additional axe coverage included 24 renderer views per stage across [desktop](host/renderAxe.log) and [phone](host/renderAxePhone.log), plus 18 HUD checks across [desktop](host/hudAxe.log) and [phone](host/hudAxePhone.log). The first offscreen macOS WebKit probe timed out during parallel runs. A [longer rerun](host/mac.log) passed with the docked minimap and scripted DOM gestures. [Browser-generated input](host/gesture.log) also ran. Physical gesture feel awaits human judgement.

Use disposable app_builder copies with matching dependencies. For the earlier subject, take only its manifest paths from the final copy and overlay [17 original files](initial/changed.zip) at app_builder. Verify the matching manifest. Run `node verify.mjs` from the study. Copy the matching [initial](initial/reviewer/) or [final probes](reviewer/) into `build_tenants/main/reviewer/` and run them with Node from app_builder. Historical probes document their own builds.

From build_tenants/main run `node --input-type=module - < studies/navigation-calculus-5/reviews/host/parity.mjs`. Substitute other host scripts as needed. From app_builder run `swift build_tenants/main/studies/navigation-calculus-5/reviews/host/mac.swift`. Use [initial host scripts](initial/host/) for the first build.
