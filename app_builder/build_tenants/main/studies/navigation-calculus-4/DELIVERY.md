# MV-NAV-04 · Writer handoff

[Open the lab](../../dist/multiverse-lab/navigation-calculus-4/index.html) · [Walkthrough](README.md) · [Writer evidence](evidence.json)

Jim authorised this disposable UX study under the existing Multiverse Project frame and contracts/POC.md. Direct Executive assignment, separate Codex Writer, high effort. The companion manager verified stdo_app_builder.json against installed STDO 3.3.6, manifest 1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba. Baseline 26f86e6c2e510811a04b2e603507971c92eb53d8. Only this study, its matching dist output and disposable scratch were written. The v3 study and output pins still match. No Product, ticket, Git, installation, publication or adoption effects.

## Question and choices

Can someone see structure across seven worlds, keep distant interests visible and return to an exact route without disturbing a trial? Reject the result if a detail change moves the camera, a choice leaks across aliases, a minimap drag changes scale or a named view brings back an old trial.

Seeded from the v3 implementation and tests. Map.jsx and geometry.mjs keep the continuous camera. detail.mjs resolves route choices before clipping. Hold records the open side of the automatic reveal midpoint across the atlas, or the current manual pattern. Minimal opens only the route to the current region. Deep exceptions open their ancestors. Focus replaces other choices. Global modes bypass Custom.

Maximum uses fine SVG paths and points at distance. The 748 subjects and 1,132 source relationships yield 761 placements below the root across 151 region occurrences. Of 1,144 outgoing links on those placements, 482 have local endpoints and 657 link across regions. Five links to repeated targets have no unique destination and are omitted from the drawing. Lines show connectivity. The inspector supplies direction and meaning.

panels.jsx and app.jsx add Areas, My views and a collapsible minimap. The miniature holds its enclosing frame during a drag. Named views carry only a placement route, selection, local camera, overlay and display choices. Current cases and layout stay in force. Inspection and arrival context start clear. Back retraces visits. Browser storage uses separate v4 keys.

## Host preflight follow-up

On page 16e93944 the Executive found minimap coverage at 1024 × 768, inert small labels, immediate deletion, stale-tab resurrection and missing presentation recovery. Automatic opening now requires a map at least 900 × 550. Compact Maximum labels use the same entry buttons as larger ones. Tiny regions can remain unlabelled.

Deletion names the view and scope before confirmation. A stale list causes a refresh and explicit retry. The two-tab test checks a completed deletion followed by an outdated save. Simultaneous writes can still race because local storage has no atomic compare and write. Blocked writes stay session-local. Back restores display choices only at a named jump in this session. Ordinary history and the saved visit format remain unchanged.

Updated host journeys check label targets, cancellation, confirmed deletion and Back. Earlier host results apply to the earlier page. This revision awaits browser replay.

## Expanded map legibility

On 505faa56 host captures showed mid-word breaks in Capital to crops and headings obscuring Trading desk readings. Maximum, Hold and Custom now reserve space for headings. Map.jsx and style.css use compact selectable symbols below readable sizes, with names and readings available through accessible descriptions and tooltips. Points remain when a target cannot fit. Automatic and the underlying geometry are unchanged.

render.test.jsx checks compact controls in all three modes. detail.browser.mjs adds host overlap checks at the overview and in Trading desk and Harbour Works with Evidence. The rendered appearance awaits host replay on this page.

## Automatic minimap near overview

On f4c41255 a child selection at about 126% opened the minimap over Trading desk. Automatic opening now also requires the existing unrounded overview percentage to reach 150%. Tests cover 126%, 149.99% and 150%. Manual opening, pinning, collapse and camera travel are unchanged. Host replay remains pending for these bytes.

## Checks and limits

Ran `node verify.mjs --node-only --record` then `node verify.mjs --node-only`. All 57 tests passed including the 47 inherited checks. React static checks, identical consecutive builds and source readback passed. A disposable replay from 85 files and a link to the existing tenant node_modules matched. The files are the sources, study and tenant entries from evidence.json plus evidence.json and stdo_app_builder.json at their original paths.

| File | SHA-256 |
| --- | --- |
| index.html | d170939a6c026fbd8014f86b801f7e46affb75358fd862f1da72ea7ca050dc6e |
| dataset.json | 4d0ae092810e9daac43f698bf5fa7a6f1c8cb70b45f93272a7e61f7b11233843 |
| evidence.json | 522a63b6ae97544c86d216097ddefa165fcab2d000cfdaba82fb3319400cf389 |

Host replay from a disposable copy uses `node verify.mjs`. browser.mjs includes the inherited journeys and detail.browser.mjs for both viewport sizes, including floor density, overrides, Hold, minimap drag, touch, keyboard, view updates and trial continuity. Browser scripts were syntax checked only here. Browser behaviour, accessibility, overlap, smoothness, physical devices and human ease await host and separate assessment. The atlas has finite bounds. Small marks can coincide, a pinned miniature can show the camera beyond its scope and personal views need this dataset revision. No operational or UX acceptance claim.
