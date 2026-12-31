# Multiverse · choose your detail

[Open the offline lab](../../../dist/multiverse-lab/navigation-calculus-4/index.html) · [Walkthrough](../README.md) · [Silent tour, 19.56 seconds](detail-tour.mp4) · [Overview](overview.png) · [Custom areas](custom.png)

**Executive decision for Jim, 28 December 2026.** MV-NAV-04 delivered a bounded local technical proof of concept for a human trial. The Executive verified the Multiverse definition against installed STDO 3.3.6 under the existing Project frame. Earlier studies remain intact. UX acceptance, adoption and release remain undecided. The examples use local data. Physical devices and live telemetry were outside the trial.

## Try it

- **Distance and detail.** Choose Maximum, zoom out four steps and look across all seven worlds. Choose Hold and zoom back in. The same areas stay open. Automatic shows relationship types. Manual modes show connections. The inspector explains direction and meaning. Some points coincide. Five ambiguous link destinations are omitted from the drawing and remain inspectable.
- **Personal interests.** In Areas, Focus on Harbour Works, then set Trading desk to Maximum. Focus changes detail in place. If you are elsewhere, return to the overview to see both. Try Minimal on one branch and save the combination in My views. Views depend on the dataset and local browser storage. Blocked storage limits changes to the session. A stale list requires a retry. Simultaneous writes can still race.

## Three independent assessments

Fable 5.2 reported **satisfied** with no findings on each frozen build within its own scope.

- [Initial · 505faa56](initial/REVIEW.md) covered detail, interests, minimap and personal views. Distant subregions can be unlabelled. A route outside Hold can show a collapsed summary. The reviewer traced apparent scale failures to an exact floating-point comparison.
- [Intermediate · f4c41255](intermediate/REVIEW.md) covered the host-approved legibility change in Maximum, Hold and Custom. Compact symbols keep real positions under headings. Tight spaces retain points alone. Touch users may need to select a symbol to identify it. Some exploratory scripts encountered stale click targets, a split identifier or a missing locator. Probe 8 established the Hold observation only.
- [Final · d170939a](REVIEW.md) covered automatic minimap opening and its direct effects. The host [reproduced](intermediate/host/occlusion.log) two covered Trading desk marks after selecting a Cloud & compute symbol in Hold at 126%. The Executive chose automatic opening inside a region from 150% on maps at least 900 × 550 pixels. [Final host checks](host/dynamic.log) showed clear shallow selections in Hold and Maximum. The reviewer saw one toggle per sampled flight. Returning to the root can close the panel before reaching 150%.

**Open for trial.** A wheel zoom that automatically closes a keyboard-focused minimap can leave focus on the page body. The Executive accepted this low-priority issue for the trial. Use the manual toggle to keep the panel open or collapse it at any scale. An explicitly opened panel can cover marks. Jim can optionally try the threshold and gesture feel on his own hardware.

## Evidence and replay

The Executive's [full replay](verify.log) passed 57 tests and 28 axe checkpoints. All [436 final inputs](review-inputs.sha256) matched before and after. Additional [desktop](host/axe.log) and [phone](host/axePhone.log) checks covered 10 more axe checkpoints. Host evidence includes [phone navigation](host/miniPhone.log), [browser-generated pinch and two-touch input in Hold](host/gesture.log) and [scripted DOM gestures in an offscreen Mac WebKit view](host/mac.log).

Use disposable app_builder copies with matching dependencies. Run `node build_tenants/main/studies/navigation-calculus-4/verify.mjs` or `swift build_tenants/main/studies/navigation-calculus-4/reviews/host/mac.swift` there. From build_tenants/main use `node --input-type=module - < studies/navigation-calculus-4/reviews/host/NAME.mjs` with a [host script](host/).

For each older build, overlay its [initial](initial/changed.zip) or [intermediate](intermediate/changed.zip) archive on a separate final copy at app_builder. Verify the matching [initial](initial/review-inputs.sha256) or [intermediate](intermediate/review-inputs.sha256) manifest. Copy the matching [initial](initial/reviewer/), [intermediate](intermediate/reviewer/) or [final](reviewer/) probes into build_tenants/main/reviewer/ and run them from app_builder. Follow each report's scope and probe corrections.
