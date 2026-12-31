# STDO REVIEW · MV-NAV-05 hudQA5 · PoC 2 personal HUD, plus skinQA5 F1 recheck

**Verdict: `satisfied`** for this stage's delivered claims within its declared limits. No finding, so triage is `not_applicable`. **skinQA5 F1 does not survive** on these bytes. Three adjacent observations and the residuals are listed below.

## Actor, authority and independence
- Assessing Reviewer: Claude Fable 5.2, medium effort, sole assessor under Jim's separate grant, returning to Jim via the Executive (Codex).
- Authority is bounded technical evaluation only. I authored nothing in the subject and made no repair, priority, disposition or activation decision.
- I added four probe files of my own under `build_tenants/main/reviewer/` (`f1.mjs`, `hud.mjs`, `hud2.mjs`, `focus.mjs`); nothing else was written.
- Evidence is my own probes against the frozen offline page. I did not run `browser.mjs` or the Writer's tests, and the Writer's summary was not used as evidence.

## Subject and basis
- **Definition:** `urn:stdo:product-definition:stdo-app-builder`, basis `stdo://releases/v3.3.6/`, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The manager at the located launcher reported `valid: true` with no failures.
- **Method reads:** both installed reader commands returned `status: checked` (EXECUTIVE_BASELINE "Derived Reviewer frame"; EVALUATION "Independent assessment").
- **Frame:** existing Project frame `specification/REFERENCE_FRAME_BASIS.md`, with `contracts/POC.md` for the disposable sprint. No default or assessed index was assumed.
- **Subject:** frozen `build_tenants/main/studies/navigation-calculus-5/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-5/` on base `26f86e6c2e510811a04b2e603507971c92eb53d8` (snapshot, no `.git`).
- **Freeze:** `review-inputs.sha256` digest is `f09c4020…0484` with 447 entries, all `OK` before and after probing. The manifest entry for `index.html` is `06743d2a…2796` and for `dataset.json` is `12a0b23e…0146`.
- **Scale:** 1 highest to 5 lowest, as used for the earlier F1.

## Source-first expectations
I derived these from INTENT, GOALS, PRODUCT, UX and CANVAS_FLOWS before opening the candidate.

| # | Expectation | Source |
|---|---|---|
| E1 | Preferences and private instruments belong to the person; they persist across renderers, worlds and reload, and stay local and out of shared or exported carriers. | PRODUCT "remembers the person's preferences across projects and their private place"; UX "Keep personal display preferences local" |
| E2 | Changing presentation (renderer, HUD layout, minimap) changes no trial, selection, camera, status or input and starts no work. | UX skins clause |
| E3 | A pinned reading keeps the evidence of the earlier point. Observed, assumed and simulated standing stay distinct and labelled, and unknown is not shown as a value. Pinning does not alter the active trial. | INTENT constraints; PRODUCT panes and Evolution |
| E4 | Occurrences of one subject at different places stay distinguishable by route and identity, not by name alone. | UX-001; PRODUCT shared operation and current path |
| E5 | Jumping to a pin is travel: one Back restores the preceding place, camera and focus, and no trial is reissued. | UX-001; UX "Restoring focus … must not reissue a consequential command" |
| E6 | Every HUD action works from the keyboard, with names, text announcements and predictable focus. | UX-003 |
| E7 | Forgetting is explicit and does not reappear on restart; damaged state does not invent content. | UX forgetting clause |
| E8 | A toy run carries no authority; agent positions must not imply connection. | INTENT constraints |
| E9 | For F1, the three drawings offer the same keyboard-reachable places at the same camera. | UX-001 consistency; UX-003 |

## Claim and scope
- **Claim assessed:** PoC 2 as delivered in `DELIVERY.md` and `README.md`:
  - frozen observations kept separately from the active trial, with honest labels and evidence;
  - visiting a pin as travel with the current trial;
  - configurable, movable and resizable instruments, with a shared minimap;
  - persistence across renderer, world and reload;
  - material interaction with the three drawings.
- **Also assessed:** the narrow skinQA5 F1 recheck.
- **Excluded by the grant:** PoCs 3 to 8, connected agents, broad reruns of inherited tests, full verification, desktop/phone coverage, gestures, density, human review, the 42 drawing and camera states, and `browser.mjs`.

## Evidence

All probes ran in offline Chromium at 1440×900 against the pinned `index.html`. No page errors and no non-file requests occurred in any scenario.

**F1 recheck (`f1.mjs`).** Enter Harbour Works, set Maximum or Maximum then Hold, select Energy source, zoom out. The tabbable place set and camera were identical across Terrain, Process and Operations in every cell:

| Zoom-outs | Camera k | Tabbable places (all three drawings, both modes) |
|---|---|---|
| 0 | 2.9290 | 13 |
| 1 (original case) | 2.3621 | 10, same set including `regional/r9` |
| 2 | 1.9049 | 0 |

The original 10 / 9 / 0 divergence is gone.

**HUD (`hud.mjs`, `hud2.mjs`, `focus.mjs`).**
- **Pin after a guarded route (E3, E5).** I pinned Fixings, revision A reached through `payable#1` under the "later" case, a path the Writer's journey does not pin.
  - The card matched the inspector at pin time (USD 3.60 · 16:05, "Hypothetical · 16:10 copy") and stored `edge: payable#1`.
  - It was unchanged after the trial returned to "original".
  - Visit place showed the current reading (USD 3.40 · 15:55, "Derived") with the notice "At pinned place · using current trial".
  - Back restored the exact camera, and the case stayed "original".
- **Second guarded route (E3).** Reading R7 via `port#0` at 12:07 gave a card of 30 kWh, "Simulated · synthetic timing", with "Via port#0" and its case rows under Source and path. Both pins survived reload with no damage notice.
- **Alias placements (E4).** R7 · audit pinned at 12:07 and R7 · terminal at 12:05 gave two cards with distinct placement codes.
  - The terminal card read "Value unknown · Missing", not a number.
  - Re-pinning the same snapshot did not duplicate.
  - After reload, each Visit landed on its own placement (`audit-copy`, `terminal-copy`), not its twin, with Knowledge time left at the current 300.
- **Recovery trace pinned from List (E2, E3).** The card kept "Hypothetical · Omit transfer · Refused" after the live trial returned to "Observed · local execution". Visit opened Map with the library still "original", and Back returned to List.
- **Layout travel (E1, E2).** A floating, large Observations pane kept the same box (694,389,352,375) and the same card text across the three drawings, another world, List and reload. Camera and trial were unchanged by drawing switches, and the stored bytes were identical across reload.
- **Removal (E7).** A removed pin stayed removed after reload.
- **Minimap.** Arrow keys on the HUD minimap moved the camera. Hide persisted as `closed` across reload. Reset HUD kept one pin and one layout and returned the minimap to automatic. Recalling a layout restored its saved minimap choice.
- **Damaged storage (E7).** One injected unresolvable pin produced the notice "Saved HUD incompatible or damaged · using defaults…", with no crash and the stored bytes untouched until the next change, as the README states.
- **Narrow window.** At 820×700 the instruments moved to the single tray with no horizontal overflow, and returned to the map zone at 1440.
- **Keyboard (E6).** Visit place works with Enter, position and size are settable through the settings selects, and Alt+← returns.
- **Copilot (E8).** Source reading shows "Copilot · disconnected … No chat or execution" as static text, with Activity held in session state only.

## Findings and counterexamples
None against the stage's claims. Triage is `not_applicable`.

**Reusable judgment, F1:** on subject `06743d2a…`, the three drawings offer the same tabbable places at the reported camera. A probe showing differing sets at any Maximum or Hold camera would revise it.

## Adjacent observations
These are not findings, and I assign no priority.

- **O1 · Focus after Back from a HUD visit.** After Visit place by keyboard and then Alt+←, place and camera are restored but focus lands on the inspector heading, not the Visit place control. HUD controls carry no `data-focus` key, so the return falls back to the heading. This sits against UX-001 and UX-003 focus restoration, and inside the accessibility scope `DELIVERY.md` leaves open. It is low consequence (about 5/5 if taken up), cause is realisation, and it is contained because the outcome is deterministic and announced.
- **O2 · The first pin opens Observations docked left over the map.** In Regional energy it covered the twin placement R7 · terminal until moved or collapsed; an ordinary click was blocked. `DELIVERY.md` discloses that a panel can cover map content, and List and the settings remain available.
- **O3 · A pin taken on the inspection canvas ("Origin visit") freezes the Evidence reading but not the captured visit.** The card matched the inspector ("Missing · No attached evidence"), and Visit shows no capture. This is consistent with "Pins freeze the selected question, route and trial inputs", but a reader could expect the capture to be kept.

Pin removal is immediate and named but unconfirmed, while layout deletion asks for confirmation; this was read from source only.

## Residuals and unperformed coverage
- **Not tested:** phone viewport, touch and pointer drag or resize feel, density, axe and contrast, the Writer's node tests, the build and rebuild pins, and the named-view-against-minimap Back path. The host covers most of these separately.
- **Disclosed limits accepted as stated and not probed:** unsigned local storage shared by tabs with last-writer-wins; blocked storage; the 20-pin and 12-layout limits.
- **Readings are recomputed from this build.** A pin is a replay of inputs, not a stored value, so it holds only for the same dataset revision.
- **Independence across machines.** Storage is per browser and the HUD stays out of both exports, so "personal workspace independent of the machine" is shown only as independence from world and renderer. It is not portable between devices; that is an owner-level matter and was not assessed.
- **Zero tabbable places at two zoom-outs under Maximum** is consistent across drawings and belongs to PoC 1 coverage; List remains the equivalent.

## Uncertainty
Confidence is high for the probed paths on Chromium desktop. It is moderate for unprobed composition with named views and Arrange, where I read the source only; frame spans do not depend on arranged positions, so I found no path to a failed pin replay.

## Invalidators
- Any change to the subject bytes, `review-inputs.sha256`, dataset revision, basis or manifest.
- A change to scope, severity scale or independence conditions.
- Host results that contradict these observations.

## Re-entry
Return to the Executive for disposition. O1 to O3 re-enter, if taken up, at realisation in `HUD.jsx` and `app.jsx` under the sprint's escrow. The original skinQA5 assessment stands on its earlier bytes.