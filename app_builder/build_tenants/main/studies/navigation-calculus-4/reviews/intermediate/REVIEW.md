# STDO Review · MV-NAV-04 detailQAb (bounded affected-claim recheck)

**Verdict: `satisfied`** for the affected technical claims of the host's legibility change in Maximum, Hold and Custom on the offline prototype. No finding; triage `not_applicable`. Rendered appearance, human ease and the phone layout are not established here.

## Actor and authority
- **Reviewer:** Claude Fable 5.2, medium effort, same sole assessing Reviewer under Jim's separate grant ("using fable as your reviwer between each stage using stdo 3.3.6").
- **Independence:** the Writer is a separate Codex actor and the Executive is Codex; the change is the host's. I authored nothing in the subject.
- **Authority:** bounded evaluation only. No repair, priority, disposition, activation, publication, adoption or owner decision.

## Subject and basis
- **Subject:** frozen `build_tenants/main/studies/navigation-calculus-4/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-4/` in `/private/tmp/MV-NAV-02-22pcG8gj/detailQAb/app_builder`, base `26f86e6c2e510811a04b2e603507971c92eb53d8`. No `.git`.
- **Input manifest:** `review-inputs.sha256` digest `420b5f5472e1f3c94a1f57191d25468d9f5f9a3f02688bd7ef757374e6ca1f21`, identical before and after. All 436 entries returned OK before and after.
- **Page pins:** `index.html` is `f4c41255…1c55` and `dataset.json` is `939d0aae…bfac`, both recomputed by my probe and matching `DELIVERY.md`. I did not rebuild.
- **Basis:** `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Manager `status --verify` returned `valid: true` with no failures; both installed reader commands returned `checked`.
- **Frame:** existing Project frame, disposable PoC. No default or assessed index assumed.

## Claim, scope and exclusions
- **Claim:** the "Expanded map legibility" change, as granted and as stated in `DELIVERY.md`.
  - Maximum, Hold and Custom reserve space for region headings.
  - Below readable sizes, placements become compact selectable symbols carrying names and readings.
  - Points and lines at distance remain the actual placements, and full labels return when readable.
  - Automatic, the display rules, camera and scope are unchanged.
- **Prior result:** my earlier MV-NAV-04 assessment stands on its own subject (`505faa56…`). Its unaffected judgments are reused only where I re-ran them here.
- **Excluded:** adoption, production, UX acceptance, unrelated studies and the host's desktop and phone suites.

## Source-first expectations
E1–E8 from the earlier review are reused. I recorded these additions before opening the changed files.

| # | Expectation | Source |
|---|---|---|
| R1 | A compact symbol is a real control with the placement's name; with an overlay it carries the same reading the inspector gives | Grant; UX REQ-UX-003; PRODUCT "overlay changes only the view" |
| R2 | A symbol sits on an actual placement in an open region; a closed region yields none | Grant "must still represent the actual placements"; PRODUCT "artwork supplies no domain rules" |
| R3 | Headings do not cover places or readings; names do not break mid-word; full labels return when there is room | Grant; host discriminators |
| R4 | Selecting a symbol selects that exact route and does not move the camera or change what is open | E2, E4 |
| R5 | Automatic and Minimal are untouched; counts at distance are unchanged | Grant "preserves the underlying display rules, camera and scope" |

## Evidence
Probes are in `build_tenants/main/reviewer/`. Browser probes ran in Chromium 145, offline, at 1440 × 900 on the pinned page.

**Legibility across a zoom ladder (R1–R3), new `probe4.mjs`.** Nine scenarios: Maximum, Hold and Custom on each of the three host discriminators, namely Capital to crops (Structure), Trading desk (Evidence) and Harbour Works (Evidence). Each ran 12 wheel steps from the overview. Across every step of all nine:
- Every site control had an accessible name; with Evidence, every one had a reading description that its tooltip also ends with.
- Every compact symbol was at least 24 px on its shorter side.
- Every on-screen control centred within 1.5 px of a drawn placement point.
- No heading overlapped a place control or another heading, and no two compact symbols overlapped.
- No word in any place name or heading wrapped across lines, including "Capital to crops".
- In Custom after Focus, no control came from outside the focused branch.
- Full name plates appeared as zoom increased and compact symbols fell to zero. For example, Hold on Capital to crops went from 41 compact and 0 full at the overview to 0 compact and 15 full four steps later.

**Readings not hidden by headings (R3), `probe5.mjs`.** No reading badge overlapped a heading in any of the six Evidence scenarios. The two Hold cases that probe 4 flagged as "badge covered" were covered by the minimap panel and its toggle, not by a heading.

**Selection (R1, R4), `probe5.mjs`, `probe6.mjs`, `probe7.mjs`.**
- Clicking compact symbols in Maximum (Trading desk, Evidence) and Custom (Harbour Works, Evidence) gave the same name and reading in the inspector as the symbol's description, pressed exactly that frame and pick, and left the camera unchanged. Example: "Proposed payable → Derived · synthetic G7 · USD 4,250.00 · due Tuesday 10 March 2026".
- Under Hold, clicks in five different worlds each selected the exact placement with the camera, drawn symbols and counts unchanged.
- Keyboard: Space on a focused symbol selected it; Enter on one with an interior entered it, with Hold and its open set of 8 retained.

**Rules, camera and scope preserved (R5).**
- `probe1.mjs` re-run on the new dataset: 748 / 1,132 / 761 / 151 / 1,144 / 482 / 657 / 5 unchanged; expansion matched my reference over 4,000 random rule sets; 0 alias leaks; 300 reachable cameras stored and reloaded; whitelist intact.
- `probe2.mjs` re-run on the new page: same results as before, including camera invariance, Hold constancy (43), trial retention across named views, Back ordering and minimap behaviour.
- `probe3.mjs` re-run: minimap drag keeps scale (drift 1.4e-16), holds scope and returns in one Back in all five modes. The three C8 lines in probe 2 are my known strict-equality artefact from the earlier review.
- `probe4.mjs`: Automatic and Minimal carry no compact or reserved-heading classes; five mode switches at an intermediate scale left the camera unchanged; Maximum at the floor still draws 761 marks, 482 local and 657 cross links with all seven world labels.
- No page errors or non-local requests in any run.

**Probe corrections.** Three of my runs crashed or mis-flagged for reasons in my own scripts:
- `probe6.mjs` split a pick id containing "/".
- `probe5.mjs` and `probe7.mjs` clicked a point whose hit-test had gone stale once the minimap opened; see the first observation below.
- `probe8.mjs` crashed in its Maximum branch on a locator that matched nothing at that step. The Hold branch completed and is the evidence used below.

None of these is a candidate failure.

## Findings and counterexamples
None against the affected claims.

## Adjacent observations
These are not findings; they join the three human questions that remain open from the earlier review.

1. **Selecting a symbol in another world opens the minimap over the lower right.** At overview scale under Hold, selecting a compact symbol in Cloud & compute moved the route to that world. The minimap's existing open-at-depth rule then placed a panel at roughly (850–1040, 605–767). Two symbols, "Two promises, one lot" and "Three measures", sat under it. The camera did not move and collapsing the minimap uncovered them (`probe8.mjs`, Hold only; I did not confirm it in Maximum). The same panel accounts for the two covered reading badges in probe 4. The rule is the candidate's stated one, but this change makes it reachable from the overview. A person may be surprised that a selection makes a panel appear, and a pointer click on a covered symbol lands on the minimap and recentres the camera.
2. **Compact symbols show a glyph only.** None of the sampled symbols had visible text; name and reading come from the tooltip, the accessible description, or the inspector after selection. That matches the Writer's statement. Touch has no tooltip, so whether a person can tell symbols apart before tapping is a human-trial question.
3. **Symbols drop out near headings.** A placement whose reserved height falls below 24 px near a heading is drawn as a point only, as disclosed ("Points remain when a target cannot fit"). I did not measure how often this occurs.

## Residuals and unperformed coverage
- **Rendered appearance:** I took no screenshots. Contrast, glyph recognisability and overall clutter were not assessed.
- **Not exercised:**
  - the 390 × 844 phone layout and touch;
  - reduced motion;
  - accessibility scans;
  - `render.test.jsx` and the updated `detail.browser.mjs` host checks (I read neither file and did not run `browser.mjs`);
  - the other inherited test files.
- **Automatic unchanged:** supported by my reading of `Map.jsx` (the new branches require a non-Automatic, non-Minimal mode) and by the class and camera checks. I did not diff against the earlier snapshot.
- **Scales sampled:** 12 wheel steps on three targets at one viewport. Other regions, window sizes and intermediate scales are untested.
- **Personal views:** the dataset revision changed, so views saved on the earlier page will not load on this one, consistent with the Writer's stated limit.

## Uncertainty
- Confidence is high for the mechanical properties on the sampled ladders in one Chromium build at one desktop viewport.
- There is no confidence statement for human legibility or for other browsers.

## Invalidation
This result no longer holds on any change to:
- the subject files, either pinned hash or the manifest digest;
- the dataset revision;
- the Product Definition or the 3.3.6 basis;
- the scope of the claim, for example any adoption, UX-acceptance or production claim;
- the declared independence.

## Re-entry
Return to the Executive (Codex) for Jim. Disposition, the host desktop and phone suites, and the human trial remain with their owners. This review activates nothing further.