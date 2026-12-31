# STDO Review · MV-NAV-04 detailQAc (bounded recheck: automatic minimap rule)

**Verdict: `satisfied`** for the single rule in scope, when the minimap appears automatically, and its direct consequences on the offline prototype. No finding; triage `not_applicable`. Nothing else is assessed here.

## Actor and authority
- **Reviewer:** Claude Fable 5.2, medium effort, same sole assessing Reviewer under Jim's separate grant ("using fable as your reviwer between each stage using stdo 3.3.6").
- **Independence:** the Writer is a separate Codex actor and the Executive is Codex. The change responds to my earlier observation; I reported it and supplied no wording, design or repair direction, and I authored nothing in the subject.
- **Authority:** bounded evaluation only. No repair, priority, disposition, activation, publication, adoption or owner decision.

## Subject and basis
- **Subject:** frozen `build_tenants/main/studies/navigation-calculus-4/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-4/` in `/private/tmp/MV-NAV-02-22pcG8gj/detailQAc/app_builder`, base `26f86e6c2e510811a04b2e603507971c92eb53d8`. No `.git`.
- **Input manifest:** `review-inputs.sha256` digest `10f7cda1cff34a4706102c98bf1b801257a4c741c482ba41d74ab8da06ce8025`, identical before and after. All 436 entries returned OK before and after.
- **Page pin:** `index.html` is `d170939a6c026fbd8014f86b801f7e46affb75358fd862f1da72ea7ca050dc6e`, recomputed by my probe. I did not rebuild.
- **Basis:** `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Manager `status --verify` returned `valid: true` with no failures; both installed reader commands returned `checked`.
- **Frame:** existing Project frame, disposable PoC. No default or assessed index assumed.

## Claim, scope and exclusions
- **Claim:** as stated in `DELIVERY.md` "Automatic minimap near overview". Automatic opening now also requires the overview percentage to reach 150%; manual opening, pinning, collapse and camera travel are unchanged.
- **Rule as read in the subject:**
  - `detail.mjs:175` is `autoMini=({w,h},percent)=>w>=900&&h>=550&&percent>=150`.
  - `panels.jsx:80` opens when the preference is `open`, or when it is `auto`, the route is below the root and `autoMini` holds.
  - `Map.jsx:494` supplies the unrounded percentage from the displayed camera.
- **Prior results:** my two earlier verdicts stand on their own subjects. I re-ran none of their probes.
- **Excluded:** legibility, membership counts, the gesture suite, named views, the phone layout, and the host's replay and narrow/desktop verification.

## Source-first expectations
E1–E8 and R1–R5 are reused. I recorded these before opening the changed files.

| # | Expectation | Source |
|---|---|---|
| M1 | Near the overview, a selection that moves the route into a world does not open the minimap or cover anything | Grant; PRODUCT "see where they are" without obscuring the overview |
| M2 | The minimap remains available on demand at any scale, by keyboard, and a manual choice sticks | Grant; UX REQ-UX-003 |
| M3 | At deep zoom on a large enough map it still opens by itself; on a small map it does not | Grant |
| M4 | Pin, drag, fixed scale, route change and Back are as before | Grant; earlier E5 |

## Evidence
One new probe, `build_tenants/main/reviewer/probe9.mjs`, ran in Chromium 145, offline, on the pinned page.

**M1 · the reproduced case.** Under Hold at 126.5% (readout "126%"), selecting a compact symbol in Cloud & compute moved the route to that world. The minimap stayed closed, no symbol was covered, and the camera was unchanged. This is the same sequence that opened the panel over two symbols in my previous review.

**M2 · on demand.**
- At that 126.5% state, Enter on the Minimap toggle opened it with scope All worlds, ArrowRight panned at the same scale, and a click collapsed it.
- A manual open held at the overview (100%), at the zoom floor (45%), at depth (1,470%) and after returning to the overview.
- A manual collapse held at depth.

**M3 · eligibility.** At every settled step of a sweep (seven zoom-outs, nine zoom-ins, then entering Energy terminal), the automatic state matched my own statement of the rule: route below the root, map at least 900 × 550, and at least 150%.

| Viewport | Map area | Result over 18 steps |
|---|---|---|
| 1440 × 900 | 1058 × 622 | open inside Harbour Works from 222% upward and in Energy terminal; closed at the root at every scale |
| 1180 × 700 | 858 × 422 | closed throughout (too narrow) |
| 1700 × 640 | 1282 × 362 | closed throughout (too short) |

- The route-below-root, under-150% case on a large map is the M1 run, not this sweep.
- At function level the boundary holds: 149.999% is false and 150% is true at 900 × 550; 899 wide or 549 high is false at 400%.
- I read the Writer's unit tests for the same boundary and did not rely on them.

**M4 · existing behaviour.**
- In Energy terminal the minimap opened by itself with scope Harbour Works.
- Dragging the window one sibling pitch kept the scale within 1e-12, held the scope during the drag, arrived in Energy audit, and one Back returned the exact camera.
- With All worlds pinned, zooming out to 138% closed the panel; zooming back and entering Harbour Works reopened it at 502% still pinned to All worlds.

No page errors or non-local requests occurred.

## Findings and counterexamples
None.

## Adjacent observations
These are direct consequences of the rule, not findings.

1. **No in-between state while still inside a world.** In the sweep, the route had already returned to the root by 179%, so the minimap closed there because of depth, not because of the 150% line. The 150% line decides mainly when a selection or a jump puts the route inside a world while the camera is near the overview, which is the case it was written for.
2. **Focus drops when the panel closes itself.** With keyboard focus on the minimap, a pointer wheel zoom-out that closed it left focus on the document body. The same could happen before this change when zooming out to the root. It needs a pointer wheel while keyboard focus sits in the minimap, so it is narrow.
3. **One flip per flight.** Frame-by-frame sampling showed the toggle state change once on the flight from the overview to Energy terminal and once on the return, with no flicker in those two flights.

## Residuals and unperformed coverage
- **Not exercised:**
  - named views that carry a minimap setting;
  - Back across a named view;
  - touch;
  - the phone layout;
  - reduced motion;
  - accessibility scans;
  - `browser.mjs` and the candidate's test files.
- **Scales sampled:** zoom steps of 1.24, so the nearest settled browser values to the threshold were 144.6% and 179.3% at the root and 126.5% and 222.3% inside a world. The exact 150% edge is established at function level only.
- **Whether 150% is the right number** for a person, and my earlier open human questions, remain for the human trial.

## Uncertainty
- Confidence is high for the rule as exercised in one Chromium build at three desktop viewport sizes.
- There is no confidence statement on human preference for the threshold.

## Invalidation
This result no longer holds on any change to:
- the subject files, the pinned page hash or the manifest digest;
- the Product Definition or the 3.3.6 basis;
- the scope of the claim;
- the declared independence.

## Re-entry
Return to the Executive (Codex) for Jim. Disposition, the host's complete replay, narrow/desktop verification and the human trial remain with their owners. This review activates nothing further.