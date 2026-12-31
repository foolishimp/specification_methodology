# MV-NAV-03 · Writer handoff

Jim requested continuous spatial travel between the existing drill-down sections. The Executive granted one disposable Multiverse study under the existing Project frame and contracts/POC.md. Separate Codex Writer, high effort for geometry and interaction. Basis rechecked via the companion manager and status --verify against stdo_app_builder.json. Installed STDO 3.3.6 valid, manifest 1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba, base 26f86e6c2e510811a04b2e603507971c92eb53d8. No Builder, ticket, Git change, installation, network, Product edits, publication or adoption. No UX proof exemption claimed.

[Entry and walkthrough](README.md) · [Page](../../dist/multiverse-lab/navigation-calculus-3/index.html) · [Writer evidence](evidence.json)

## Change and decision

The earlier wheel handler replaced a surface at a threshold and temporarily ignored wheel input. Here every placement has a centre and scale in one atlas. Parent and child coordinates project through one camera even when the active address changes. Mixed layers use actual subjects and relationships. Preview art yields pointer control to the resolved layer. Separate entry and exit thresholds and a small preference for the current region reduce boundary oscillation. Offscreen subtrees are skipped. Private moves change the corresponding placement transform. A single outer gesture records its initial visit once when a boundary is crossed. Wheel events within 700 ms share history without blocking input.

The catalogue still has 748 subjects, 753 placements, 145 surfaces and 1,132 links. Expanding shared interiors produces 761 placed sites plus the root and 151 surface occurrences. Back and Keep retain the path and local camera. Explicit flights widen for distant moves and respect reduced motion. The original machine reads, source standing, 76 records across 61 pins, List and recursive project example remain in the study.

Only the new navigation-calculus-3 study and matching dist/multiverse-lab/navigation-calculus-3 output were written under build_tenants/main, plus disposable replay staging. Seeded from the previous implementation and tests only. Added geometry.mjs, geometry.test.mjs and canvas.browser.mjs. Adapted Map.jsx, app.jsx, style.css and navigation.mjs for interaction, build.mjs, catalogue.mjs and recovery.mjs for paths and inputs, and browser.mjs, render.test.jsx and verify.mjs for replay. README, this record and evidence.json are new. The earlier implementation and output hashes still match their evidence.

## Input revision

Host preflight on 484204a01a27 found two Back targets, overlapping labels, vertical pixel zoom on WebKit, absent native pinch and a desktop audit return partway through the zoom. Operation names now distinguish map subjects and the journey scopes Back to navigation. Only the resolved layer presents labels and controls. Clipped edges retain inert art. Dense names can truncate, with detail available in List and the inspector.

input.mjs handles map-local wheel and Safari gestures. Auto infers the device from deltas, with Mouse and Trackpad overrides for ambiguous devices. Middle drag captures the pointer and bypasses Arrange. The audit journey sends four wheel events without waiting for each animation and checks the total scale and exact original camera after save, reload and Back. The 700 ms grouping uses event timestamps. Longer gaps can start a new visit.

input.test.mjs exercises event cancellation, momentum, delayed wheel events, overrides, shortcut bypass and cumulative pinch with moving centroid and duplicate wheel suppression. The host journey adds middle drag including Arrange and blur, input modes, synthetic gesture events and label and target checks. These browser assertions await host replay.

## Fable canvasQA follow-up

Fable 5.2 narrowly falsified page 2cf4ed729f0260e62f8b8778fa82d89293abb62213952ef577f6c059d4b3c27d on keyboard continuity, scroll preference and fine-wheel response, and free return. Its Chromium probes supported seam geometry. Physical Mac deltas were unmeasured. Executive disposition and affected browser replay remain separate.

- F1. Map.jsx tracks the focused button through clipping and reveal. When it disappears and focus falls to the body, the map takes focus unless Back has pending restoration. Pointer clicks also cover Safari's body-focus case.
- F2. App state holds the validated scroll mode across views. input.mjs stores it separately from visits when allowed. Mouse zoom increases smoothly from tiny motions to about 8% at four pixels and matches normal gain from 100 pixels. Auto still pans fine input.
- F3. The app remembers departing selections by exact placement path until reload. Free return can recall null. Explicit picks and ascent to a parent take precedence. cameraStep leaves camera, saved schema and gesture history rules intact. Existing revision checks still apply to older saves.

Added unit checks for blocked storage, gain, aliases and return. Extended canvas.browser.mjs for keyboard continuation before and after crossing, settings focus, preference persistence, fine-wheel anchoring and lateral recall. Syntax checked only here.

## Local proof

Ran node verify.mjs --node-only --record and replayed node verify.mjs --node-only in a temporary tree. All 34 inherited, eight geometry and five input tests passed. React static checks include mixed detail and live controls in multiple regions. The focused checks cover inverse projection at two sizes, continuous anchor and scale through a boundary, reversal, simultaneous sibling contents during 120 pan increments, hysteresis, centroid motion, deep paths, one history origin, exact reopen and return, flights and arrangement. An initial test confused the gate placement with its substation subject. The corrected test checks the three actual routes. The rendering check identifies preview semantics independently of HTML attribute order.

The two builds and clean replay matched. To reproduce in a disposable app_builder tree, preserve the paths under sources from evidence.json, the listed study and tenant files, evidence.json and stdo_app_builder.json. These 81 distinct files plus a link to the existing tenant node_modules sufficed. Run from the study directory. The temporary tree was removed.

| Object | SHA-256 |
| --- | --- |
| evidence.json | b3a832520f5c68b5895a4a4664e634660eebe1ec6ad896b7977fe8259f5a5f2e |
| index.html | 8b4b51b3ddf1074feeeaaabf8c434097db1398a6528612fd1aba28682e66380f |
| dataset.json file | 80498adcb557a6da09675680aae1100b3663b28612fa1632daca0b7b4c74d3f9 |
| Dataset revision | 38f95d1735c9959b1336c24a70f1cc7da9c6d77356b92280acdf0bcbbe93305b |

## Hold for host and Fable

Writer syntax-checked browser.mjs and canvas.browser.mjs. Chromium is blocked here. On a frozen host copy, node verify.mjs includes the inherited journeys and the new real wheel, drag, keyboard, nested return and mobile Chromium touch dispatch checks. Browser events, layout, smoothness, frame rate, axe and human ease remain unverified here. Reject the interaction if a seam displaces the anchor, drag needs a click to reach a sibling, a trial changes on travel or Back loses its origin.

The atlas is finite with bounded zoom and pan. Tiny previews defer labels. Extreme zoom into gaps can leave only a directional cue. Dense overlays, unusual aspect ratios, device-specific wheel deltas, real touch hardware and arbitrary private arrangements need host attention. Back retains 128 visits and inspection retains eight captures. Saved places require this exact dataset. Trusted authored modules and previous domain limits still apply. Return for Executive freeze and separate assessment only.
