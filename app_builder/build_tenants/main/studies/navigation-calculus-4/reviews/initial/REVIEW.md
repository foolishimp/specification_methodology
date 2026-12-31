# STDO Review · MV-NAV-04 detailQA

**Verdict: `satisfied`** for the technical claims of this increment in the offline prototype. No finding; triage `not_applicable`. Human ease, visual legibility, physical devices and the phone layout are not established by this review and are not claimed by the candidate.

## Actor and authority
- **Reviewer:** Claude Fable 5.2, medium effort, sole assessing Reviewer under Jim's separate grant ("using fable as your reviwer between each stage using stdo 3.3.6").
- **Independence:** the Writer is a separate Codex actor and the Executive is Codex; I authored nothing in the subject.
- **Authority:** bounded evaluation only. No repair, priority, disposition, activation, publication, adoption or owner decision.

## Subject and basis
- **Subject:** frozen `build_tenants/main/studies/navigation-calculus-4/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-4/` on base `26f86e6c2e510811a04b2e603507971c92eb53d8`. The snapshot has no `.git`.
- **Input manifest:** `review-inputs.sha256` digest `736efeea8a2b05275f8a0150eb74eb15bb82c3882674658dff63f5b4c3b8086d`, identical before and after. All 436 entries returned OK before and after.
- **Page pins:** `index.html` is `505faa56…5178` and `dataset.json` is `d97514d8…dd16`, both recomputed by my probe. I did not rebuild; all browser evidence is from the pinned page.
- **Basis:** `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Manager `status --verify` returned `valid: true` with no failures.
- **Method reads:** both installed reader commands returned `checked`: EXECUTIVE_BASELINE "Derived Reviewer frame" and EVALUATION "Independent assessment".
- **Frame:** existing Project frame, disposable PoC under `contracts/POC.md`. No default or assessed index assumed.

## Claim, scope and exclusions
- **Claim:** the MV-NAV-04 increment as granted and as stated in `DELIVERY.md` and `README.md`.
  - Detail is independent of camera: Automatic, Minimal, Maximum, Hold, Custom, and Focus.
  - Real marks and relationships are drawn at distance.
  - The minimap locates, pins, navigates at fixed scale and collapses.
  - Named personal views are separate from machine and trial state.
  - Meaning, keyboard access and existing studies are preserved.
- **Excluded:** adoption, production, UX acceptance, unrelated domain studies, prior-stage acceptance, and the host's desktop and phone suites.

## Source-first expectations
These were derived from the grant, GOALS, INTENT, PRODUCT and UX/CANVAS_FLOWS before I opened the candidate.

| # | Expectation | Source |
|---|---|---|
| E1 | Display choices change only the view, never trial, layout, history or evidence | PRODUCT "Showing or hiding an overlay changes only the view"; GOALS "how someone looks" versus "what the organisation does"; UX "Keep personal display preferences local" |
| E2 | A detail, Focus or area change leaves camera and route fixed; Hold keeps the same structure through travel; Automatic remains v3 behaviour | Grant |
| E3 | Maximum at distance draws real placements and relationships from the data, not decoration | Grant; PRODUCT "artwork supplies no domain rules" |
| E4 | Custom holds several interests, the nearest override wins recursively, and one subject on two routes stays distinct | Grant; CANVAS_FLOWS same-name identity |
| E5 | Minimap pan keeps magnification, the pin persists, collapse sticks, one Back returns | Grant; UX REQ-UX-001 return |
| E6 | Named views restore camera, selection, overlay, detail, areas and minimap, keep the current trial, and survive reload | Grant; CANVAS_FLOWS Resume |
| E7 | Every new control works by keyboard with accessible names | UX REQ-UX-003 |
| E8 | The page is offline with no errors, and inherited checks still pass | Grant; POC |

## Evidence
I wrote three probes in `build_tenants/main/reviewer/` (`probe1.mjs`, `probe2.mjs`, `probe3.mjs`). The browser probes ran in Chromium 145, offline, at 1440 × 900.

**Structure is real (E3).**
- My own traversal of `dataset.json`, not using the candidate's code, reproduces every stated count: 748 subjects, 1,132 source links, 761 placements, 151 regions, 1,144 outgoing links, 482 local, 657 cross-region, 5 omitted.
- All 5 omissions are ambiguous repeated targets; none is a missing placement or a self link.
- At the zoom floor in Maximum, the SVG path data itself contains 761 dot segments, 482 local line segments and 657 cross-region segments, so the counters are not just attributes.

**Detail independent of camera (E2).**
- Seven mode switches, Focus and an area rule at an off-centre deep camera left camera and route unchanged.
- Hold showed the same interactive places as Automatic at the moment of selection.
- Hold kept an open set of 43 unchanged through six zoom-outs to the parent, keyboard pans, a drag and a wheel zoom into a sibling.

**Custom and aliases (E4).**
- The candidate's `expansion` matched my independent nearest-ancestor reference over 4,000 random rule sets, with 0 mismatches and every open set ancestor-closed.
- Maximum on one route never opened an alias route: 3 aliased surfaces, 18 pairs, 0 leaks.
- Custom choices survived a detour through Automatic, Hold and a saved view.

**Minimap (E5).**
- It opens at depth, collapses by keyboard, stays collapsed while travelling and reopens.
- A drag across to the sibling region in each of the five modes kept scale (drift 1.4e-16), held the scope during the drag, and one Back returned the exact camera.
- Arrows pan at fixed scale, Shift moves less (5.23 versus 0.87 units), and Enter centres the pinned "All worlds" scope at unchanged scale.
- The pin persists across travel and Back.

**Named views and trial (E1, E6).**
- A view saved before a trial change, opened after choosing "Faster", kept the current trial (`handover@1 … scenario: fast`).
- Layout and kept subjects were unchanged, exactly one Back entry was added, and arrival and inspection were clear.
- The stored bytes contain no trial, history or layout fields.
- A tampered stored item carrying `cases`, `via`, `mirror`, `back` and an unknown preference was stripped to the whitelist.
- Chained views (Hold, then Custom) each restored their detail; after a manual Maximum and a pan, Back unwound to Hold, then Automatic, at the original camera.
- 300 random reachable cameras across five window shapes all stored and reloaded, so the reload validator does not void a list for a position a user can reach.
- A view saved after a private move reopened after reload.

**Composition with existing behaviour (E2, E8).**
- Arrange disables Detail and hides the weave and minimap; leaving it restores the same Hold set.
- List and back to Map keeps detail.
- No page errors, console errors or non-local requests occurred across all journeys.
- The candidate's `detail.test.mjs` passed 9 of 9 and the inherited `navigation.test.mjs` passed 16 of 16. I read the detail tests' semantics rather than relying on the pass.

**Keyboard (E7).**
- The Areas dialog takes focus in its search field, the row select is reachable by Tab, and Escape closes it with focus back on "Areas".
- The minimap is in the tab order, 27 Tab presses from the brand button.

**Probe correction.** My first minimap composition check reported three failures. Probe 3 showed these came from my own exact float equality on scale; the behaviour is correct.

## Findings and counterexamples
None. No counterexample to a claimed property was reproduced.

## Adjacent observations
These are not findings; they are for the Executive and human trial.

1. **Relationship kind is not drawn outside Automatic.** At the same close camera inside Energy terminal, Automatic drew 3 curved, kind-styled, animated edges; Hold and Maximum drew 0 and showed 3 plain straight lines instead. Places were identical. The Writer discloses this ("Lines show connectivity. The inspector supplies direction and meaning"). UX REQ-UX-001 asks to distinguish descriptive relationships from computational bindings, and that distinction now sits only in the inspector for four of the five modes. Whether that is acceptable up close under Hold is a design and human question.
2. **Focus does not travel.** Focusing Trading desk while standing in Energy terminal left the camera in place, showing a collapsed summary with "Show in Automatic". The same summary can appear when a route lands outside a Hold set. It is consistent with the camera-independence rule, but a person may read it as "nothing happened".
3. **Label density at distance.** At 100% and at the floor in Maximum, only the 7 world labels were shown, with no overlaps and none blocked. Sub-regions are unlabelled marks until zoomed, as disclosed ("Tiny regions can remain unlabelled").

## Residuals and unperformed coverage
- **Human use:** not assessed. This covers recognising patterns across regions, legibility of fine lines and coinciding marks, the sense of smoothness, and ease of Areas with 151 rows.
- **Smoothness:** the only technical indication is headless frame gaps with a median of 8.3 ms and a maximum of 9.4 ms over 60 pan events in Automatic and in Maximum at 100%, floor and close range. That says nothing about real GPUs or devices.
- **Not exercised by me:**
  - the 390 × 844 phone layout and touch;
  - reduced motion;
  - contrast and accessibility scans;
  - the two-tab stale-list path and blocked storage in a browser, beyond reading the unit tests;
  - the remaining inherited test files and `browser.mjs`.
- **Native controls:** I did not drive the Detail select by keyboard; it is a native control.
- **Writer-disclosed limits, unchanged:** simultaneous writes can race in local storage; a pinned minimap can show the camera outside its scope; views need this dataset revision; detail preferences are not kept across reload outside named views.

## Uncertainty
- Confidence is high for the mechanical properties tested on the pinned page at one desktop viewport in one Chromium build.
- There is no confidence statement for human comprehension or for other browsers.

## Invalidation
This result no longer holds on any change to:
- the subject files, either pinned hash or the manifest digest;
- the dataset revision;
- the Product Definition or the 3.3.6 basis;
- the scope of the claim, for example any adoption, UX-acceptance or production claim;
- the declared independence, for example if the Writer and this Reviewer are found not to be separate.

## Re-entry
Return to the Executive (Codex) for Jim. Disposition, priority, the host desktop and phone suites, and any human trial remain with their owners. This review activates nothing further.