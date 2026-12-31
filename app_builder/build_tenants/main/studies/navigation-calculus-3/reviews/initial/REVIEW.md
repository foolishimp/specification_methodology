# STDO REVIEW · MV-NAV-03 canvasQA · continuous navigation UX

## Verdict

**`falsified`, narrowly.** The continuous-space geometry and reversible navigation held under every scripted browser probe I ran. Three reproduced findings sit against "usable input ownership" and "meaningful return"; none touches the seam geometry. Whether it is convincing on a real macOS trackpad, mouse or Safari is **indeterminate**: no physical device or WebKit was exercised.

## Subject, actor, basis

- **Reviewer:** Claude Fable 5.2, medium effort, sole assessing Reviewer under Jim's separate grant. No authorship, repair, priority or disposition. Executive and Writer are Codex.
- **Subject:** frozen `build_tenants/main/studies/navigation-calculus-3/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-3/` on base `26f86e6c…`, snapshot without `.git`.
- **Integrity:** `review-inputs.sha256` digest `ad9a475f…33c8`, 432 entries, all OK before and after assessment. Standalone HTML `2cf4ed72…c27d` matched when loaded by the probe.
- **Basis:** `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…3eba`, `status --verify` valid with no failures. Both installed reader commands returned `checked` (Derived Reviewer frame; Independent assessment). Existing Project frame; no assumed default or assessed index.
- **Scope:** this stage's continuous pan/zoom, wheel button, macOS gesture handling, region crossing, return, bounds. Disposable offline trial only. No production, import or adoption claim assessed.

## Expectations recorded before opening the candidate

From GOALS, INTENT, PRODUCT (one canvas; infinite canvas), UX REQ-UX-001/003, CANVAS_FLOWS and the owner's two quoted requests:

1. Nested sections and neighbouring regions read as one space: the point under the pointer stays put through a boundary, with no scene swap or blocked input.
2. Wheel-button drag pans on the canvas; two-finger scroll pans; pinch/spread zooms; the browser's own scroll, zoom and middle-click actions are suppressed on the canvas only.
3. Panels keep their own scrolling; drag or middle-click never selects or enters.
4. Return restores path, selection, position, zoom and keyboard focus; Back retraces actual visits.
5. Travel is view-only: trial settings, private layout and domain meanings unchanged.
6. Everything works from the keyboard with predictable focus.
7. Bounded and recoverable; offline.
8. Script evidence is kept separate from human or device experience.

## Evidence

All browser evidence is **script evidence**: Playwright in offline Chromium 145 with trusted synthetic mouse, wheel and Ctrl-wheel events, at 1440×900 and partly 390×844. My probes are `build_tenants/main/reviewer/probe.mjs`, `probe2.mjs`, `probe3.mjs` and `probe4.mjs`. Candidate `input.test.mjs` (3/3) and `geometry.test.mjs` (7/7) pass; I did not rely on them.

| Expectation | Independent probe | Result |
|---|---|---|
| 1 seam | 60 irregular pinch steps at an off-centre pointer into Trading desk → G7, Harbour → terminal → substation → m1, and Cloud & compute, at two viewport sizes | Anchor displacement 0.00 px; region element within 0.02 px of the atlas prediction; largest step ratio 1.15; no input blocked |
| 1 siblings | Trackpad-style pan from G7 settlement to G7 close | Both regions' places live midway; zoom unchanged; exact camera on panning back |
| 1 neighbour worlds | Pan from Trading desk to Oil & power | Direct crossing; Back restores the exact starting camera |
| 2, 3 | Middle-click on a place; left-drag starting on a place; wheel during drag; middle-drag released over the inspector; wheel over the inspector | No select or enter; pans without selecting; wheel ignored during drag; tracked 720 px with no stuck drag; inspector scrolls and the map stays still |
| 4 Back | One deep zoom burst, then Back | One Back entry; exact home camera and original selection `mv` restored |
| 5 | Set the **Faster** trial at the terminal, pan to Energy audit, save | Trial settings identical; private positions empty; arrival recorded as "Canvas" |
| 6 keyboard | Fourteen `+` then fourteen `-` with the map focused | Entered a nested region and returned to the exact camera and selection |
| 7 | Extreme zoom-out, far pan, gutter zoom | Floor at 0.45× overview; pan clamped with four places still visible; `0` returns home exactly; gutter zoom stops at 9.2× with one place visible |
| 7 offline | Request and page-error listeners | No non-file requests, no page errors |

My first pass showed 24–35 px of anchor drift. That was my own probe passing fractional pointer coordinates, which the browser rounds; the corrected run is the 0.00 px above.

## Findings

Severity uses the review flow's 1 highest–5 lowest convention. I did not confirm a Product-bound scale, so treat the numbers as provisional.

**F1 · Keyboard focus is dropped when a pointer gesture crosses a region — severity 3, high confidence.**
- Reproduced: click Harbour Works, then pinch in until the surface becomes `harbour`. The focused place unmounts, `document.activeElement` becomes `BODY`, and ArrowRight and `+` do nothing (0 px, ratio 1).
- Violates expectation 6 (REQ-UX-003, move focus predictably).
- Cause: place buttons are replaced at the reveal threshold, and focus is restored only for Back and entry, not for camera crossings (`app.jsx:209`, `Map.jsx:270`).
- Blast radius: any click-then-zoom or pan crossing; map shortcuts and assistive-technology focus. Window-level Alt+← and Escape still work.
- Workaround: click empty map or Tab back. Repair looks small; regression risk low to moderate because it touches the existing focus-restore logic.

**F2 · On a macOS wheel mouse, rolling the wheel likely does not zoom usefully, and the remedy does not stick — severity 3, mixed confidence.**
- Reproduced (script): the **Scroll input** choice resets to Auto after List → Map and after reload. It is component state in `MapView`, which unmounts on List.
- Reproduced (script): a fine pixel delta of 4.0002 in Auto pans 4 px and does not zoom. In **Mouse** mode the same delta zooms 0.94 % per event, about 80 events to reach the 2.13× entry threshold. Deltas of 100 or 120 zoom normally.
- Not verified: that Jim's mouse actually emits such fine deltas. That is my understanding of Chrome and Safari on macOS, not something I measured. Smooth-scrolling mice behave as trackpads, which is fine.
- Conflicts with the README's "Roll the wheel to zoom at the pointer" for that device class. The candidate's browser journey uses deltas of 100–200, which favour zoom and mask this.
- Middle-drag pan, pinch and two-finger pan are unaffected.

**F3 · Selection is not retained when I leave a region and pan back by hand — severity 4, high confidence.**
- Reproduced: select Energy terminal, drag away across neighbouring worlds and back to Harbour. Selection is empty and the inspector heading is "Harbour Works".
- Back does restore it. Cause: a crossing sets the pick from the path only (`navigation.mjs:119`).
- Weakens "meaningful return" for free roaming; contained to selection and inspector context. Whether roaming should remember per-region selection is an owner or design question.

## Adjacent observations (not findings)

- Back gains one entry per separate crossing gesture: three in/out oscillations at one threshold left six entries. This is consistent with "retraces actual visits" but will be long after free roaming; the cap is 128. Hysteresis held, entering at 2.13× and leaving at 1.81×.
- The toolbar strip (top 45 px) and tools/hint strip (bottom 43 px) of the board do not own wheel or pinch. Wheel there did nothing in the probe; a real pinch there would probably zoom the page. Unverified.
- Reversing a zoom request that overran the zoom-in clamp ends at the 0.45× floor rather than the start. This is expected from bounded zoom; in-range reversal was exact.
- At maximum depth only one or two live places remain on screen.

## Residuals and unperformed coverage

- Real macOS trackpad, Magic Mouse, wheel mouse and touch hardware; momentum and smoothness; frame rate; swipe-back interference.
- Safari and WebKit native gesture events: the Playwright WebKit executable is not installed. The candidate's gesture path is covered only by its own synthetic events.
- The candidate's `browser.mjs` host journey was not replayed, since it rebuilds the subject; its claims were probed independently instead.
- Reduced motion, axe, touch at 390 px, Arrange interplay, Save/Resume across crossings beyond the candidate's own script.
- `navigation`, `identity`, `machines` and `recovery` tests were not run; they are outside this change.
- Unaided human judgement of "feels like one canvas" belongs to Jim.

## Invalidators

Any change to the two subject directories, the HTML or dataset pins, `review-inputs.sha256`, the Product Definition or v3.3.6 manifest, the browser engine or version, the severity scale, or the scope of the claim. A physical-device observation that contradicts F2's assumed deltas revises F2 only.

## Re-entry

Returned to Jim via the Executive. Priority, repair or deferral of F1–F3 and any device trial are the Executive's and owner's to decide. No bug report was written; none was granted.