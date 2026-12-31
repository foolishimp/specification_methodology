# STDO REVIEW · MV-NAV-05 skinQA5 · PoC 1 interchangeable rendering

## Verdict

**`falsified`**, narrowly: one finding against the claim that the three drawings share the same navigation. Everything else I probed on the typical journey held: route, subject, camera, selection, overlay, trial, storage and Back stayed put across the three drawings in all seven worlds.

Whether the finding matters for the exploration is the Executive's and Jim's call; I assign no priority or disposition.

## Actor, grant and scope

- **Reviewer:** Claude Fable 5.2, medium effort, sole assessing Reviewer under Jim's separate grant, returning to Jim via the Executive (Codex). I authored nothing in the subject and made no repair.
- **Independence:** authorship is separate from the Codex Writer. The basis does not declare cross-family independence for semantic judgment, and I do not assert it beyond that.
- **Claim reviewed:** this stage only. Three meaningfully different drawings (Terrain, Process, Operations) over the same v4 data scope across seven worlds, as a presentation-only change with no fabricated live feed or action.
- **Excluded:** PoC 2 (personal HUD), earlier navigation, the full suite, mobile, visual inspection and gesture paths (host-covered), adoption and release.

## Subject and basis

| Item | Result |
|---|---|
| Definition | `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…3eba`, `valid: true`, no failures |
| Manager | located by `decision.py --manager`; `status --verify` and both skill reads returned `checked` |
| `review-inputs.sha256` | digest `4a91bf17…fa80` before and after; all 441 entries OK before and after |
| `index.html` | `c08c3932…f574`, recomputed inside the probe |
| Subject | frozen `studies/navigation-calculus-5/` and `dist/multiverse-lab/navigation-calculus-5/` on stated base `26f86e6c…` (no `.git`, so the base is not independently checkable) |

The only files I added are `build_tenants/main/reviewer/probe.mjs` and `probe2.mjs`, outside the manifest.

## Source-first expectations

Recorded from the governing sources before opening the candidate.

1. **Switching preserves the view.** Switching a skin keeps pan, zoom, selection, kept items, focus, trail and any paused run. It leaves categories, status, visibility, authority and inputs unchanged and starts no work (UX REQ-UX-001; PRODUCT, Skins).
2. **Same route and actions.** A skin switch should leave "the same event, view position, keyboard route and available actions" (UX skin trial text).
3. **Return works.** Back restores path, selection, camera, zoom and focus, and a switch adds no history entry.
4. **Standing stays visible.** Observed, assumed and simulated results remain distinguishable, and a toy run implies no live authority (INTENT, Constraints). An "operations" look must not read as a live feed.
5. **Overlays are presentation.** They leave underlying results unchanged, and the same subject gives the same answer in every drawing.
6. **Same scope.** Seven worlds and the same subjects are reachable in each drawing, and drawn relations correspond to stored links.
7. **Disposable.** No Product meaning changes; the page is offline and local (POC contract).

## Evidence

Probes ran on the pinned offline page in Chromium, offline, at 1440 × 900 with Smooth motion. The Writer's own browser journey switches only under Instant, so Smooth was the untested path.

- **Seven worlds (1, 5, 6).** At the overview and inside each world, the three drawings gave identical camera, surface, heading, place set, place centres (within 1 px), labels and selection.
- **Process arrows (6).** Drawn arrows matched stored local links in endpoints, direction and kind in every world: Harbour 6/6, Multiverse 7/7, Capital to crops 9/9, Oil 1/1, Trading 1/1, none where none are stored.
- **Mid-flight switch (1, 3).** I entered Harbour Works and clicked Process then Operations while the camera was still moving. Arrival matched an unswitched trip exactly. One Back returned to the overview camera with Multiverse selected, so switching added no history.
- **Storage (1).** A switch wrote only `multiverse.navigation.study5.presentation`; visit, layout and saved-place keys were untouched.
- **Investigation (1, 5).** At Energy terminal with the Faster trial, Evidence overlay and a selected place, Automatic detail showed no difference across drawings at four zoom steps. No reading differed between drawings under Evidence.
- **No fabricated feed (4).** Operations sat idle for 2.5 s with stable text and only colour transitions running. Readings carry their standing (for example "Simulated · synthetic timing", "Derived · synthetic G7", "Hypothetical · example"), and the hint reads "Local data · Evidence and catalogue".
- **Page health.** No page errors and no non-file requests.
- **Unit test.** `presentation.test.mjs` passed 5 of 5. I treat this as corroboration only.

## Finding F1 · selectable places depend on the drawing under expanded detail

- **Violated property:** expectation 2, and the Writer record's statement that the drawings share the same navigation. The walkthrough's "select a compact symbol for its details" at intermediate scales is not qualified by drawing.
- **Counterexample:** enter Harbour Works, set Detail to Maximum (or Hold), select Energy source, press Zoom out once. At the identical camera (`…,2.3620803159973667`) and surface:

  | Drawing | Selectable, tabbable places |
  |---|---|
  | Terrain | 10 |
  | Operations | 9 (`regional/r9` absent) |
  | Process | 0 |

  One step closer all three offer 13; one step further all three offer 0. This reproduced identically under Maximum and Hold.
- **What survives:** camera, surface, inspector subject and the selection ring are the same in all three. Switching back to Terrain restores the 10 places, so no state is lost.
- **Cause (high confidence, from source and the reproduction):** `box()` in `presentation.mjs` gives each drawing different card dimensions. `measure()` in `Map.jsx` (lines 202–216) uses those dimensions for the cut-off below which a place is a non-interactive point. The Process and Operations cards are smaller, so they cross that cut-off at a closer zoom than Terrain.
- **Blast radius:** non-Automatic detail modes only (Maximum and Hold observed; Custom and Minimal by code reading), in a band of about one zoom step. I observed it in Harbour Works only; the code path is world-independent, but other worlds were not exercised. Automatic detail is unaffected.
- **Severity:** low. I found no Product-bound severity scale in my inputs; on the review flow's 1-highest to 5-lowest convention, if adopted, this is a 4. It does not corrupt or lose state.
- **Workaround:** zoom in one step, use Terrain, area labels, List or search.
- **Repair complexity and regression risk:** likely small and local (a drawing-independent threshold). The risk is to compact-card layout and the Writer's clipping and caption checks. I do not prescribe the repair.
- **Diagnosis class:** realisation. No requirement or design change is implied.

## Adjacent observations (not findings)

- **Operations under Structure shows more than the other two.** It surfaces evidence-derived readings while Terrain and Process show none (per-world counts 0 / 0 / all), with the Overlay control still reading Structure. The walkthrough and on-map hint disclose this and standing is labelled. Whether that still counts as presentation-only is an owner judgment.
- **Renderer buttons take focus.** After a switch, focus sits on the pressed renderer button, which is ordinary. I did not test keyboard return to the selected place.

## Residuals and unperformed coverage

- **Phone width:** not assessed. My 390 × 844 run found no selectable places at Maximum in Harbour and stopped there; mobile is host-covered.
- **Not run:** `browser.mjs` (per grant), the other unit tests, accessibility checks, visual and gesture review.
- **Not exercised by me across drawings:** reload persistence, the List pivot, Arrange, named views, kept subjects, and the recovery and settlement trials. Those rest on the Writer's journey and the host replay.
- **Not verified:** `evidence.json` pins and the DELIVERY replay figures (62 tests, identical consecutive builds).
- **F1 extent:** exact per-world and per-viewport range is not measured.
- **"Meaningfully different":** I confirmed three structurally distinct drawings (landmarks and curved roads, routed directed arrows, reading cards). The perceptual judgment is the host's and Jim's.

## Invalidators

This result lapses on any change to the subject files or pins (`index.html` `c08c3932…`, manifest digest `4a91bf17…`), the definition or v3.3.6 basis, the claim scope, the browser, viewport or motion configuration used, or the adoption of a different severity scale.

## Re-entry

F1 returns to the Executive for priority and disposition under its own grant; any repair belongs to a granted Writer and needs its own recheck. Closed; stopping here.