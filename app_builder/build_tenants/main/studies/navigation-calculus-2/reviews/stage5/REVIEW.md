# STDO REVIEW · MV-NAV-02 stage 5 of 5 · closed assessment

**Verdict: satisfied, as a bounded technical result. No findings.** On this exact build a person can do all four things asked, on the supplied offline page and on an unfamiliar subject I supplied. This is no proof of human usability, adoption, scale or production fitness.

One deviation to weigh first: I read `studies/navigation-calculus-2/DELIVERY.md` before testing, while looking for this stage's claims. It is the delivery log and summarises earlier review outcomes, so I did not meet "avoid reading the handoff log until after testing". I used none of its verdicts as evidence, but my cases were designed after seeing its list of declared limits. I did not open anything under `.ai-workspace/comments`.

## Actor, subject and basis

- **Reviewer:** Claude Fable 5.2, high effort, sole assessing Reviewer under Jim's separate grant. Executive and Writer are Codex. No authorship, repair, priority or disposition. Review date 2026-12-28.
- **Definition:** `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…3eba`, verified through the located manager (`valid: true`, no failures). Both installed reader commands returned `checked`.
- **Subject:** frozen `build_tenants/main/studies/navigation-calculus-2/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-2/` on base `26f86e6c…`.
- **Integrity:** `review-inputs.sha256` hashes to `c0eec6a4…64e2` with 445 entries, all OK before and after. The standalone page is `c9d2d124…0382`; the delivered `browser.mjs` rebuilt it to the same hash and dataset revision `2ed4ffac…0043`.
- **Claim assessed:** the log carries no Writer claim for stage 5, so the claim is the grant's question on this build.

## Expectations recorded from the governing source first

| # | Expectation | Source |
|---|---|---|
| E1 | Interface and engine are independent of any one subject; unfamiliar data works with the same controls. | GOALS Phase 1 and Four uses; PRODUCT Boundary; CANVAS_FLOWS Check transfer |
| E2 | Observed fact, assumption and simulated result stay distinct; unknown stays unknown; a missing source withholds its conclusion. | INTENT Constraints; PRODUCT How requirements evolve |
| E3 | A result can be followed to operation, inputs, evidence and machinery across models; return restores path, selection and focus. | PRODUCT One world many views; REQ-UX-001 |
| E4 | An alternative runs in a copy; the original replays unchanged; a copy cannot inherit a later recorded outcome; navigation starts no work. | REQ-RUN-002; PRODUCT Play from reality |
| E5 | The person returns to the same decision and revision with evidence intact; changing the view changes no result or authority. | INTENT Outcomes; REQ-UX-001 |
| E6 | Replaying the same messages gives the same state and refusals. | COMPUTATIONAL_PATTERNS; REQ-UX-004 |
| E7 | A disposable trial grants no acceptance; one trace establishes only the case explored. | contracts/POC.md; PRODUCT Behaviour of the whole system |

## Evidence

All commands were run from the project root. My probes are in `build_tenants/main/reviewer/`; no subject file was edited.

| Run | What it exercises | Result |
|---|---|---|
| Delivered `navigation`, `machines`, `identity`, `recovery` tests | Writer's own checks | 34 of 34 pass |
| Delivered `browser.mjs` | Writer's journey, both sizes, plus rebuild | Pass at 1440 and 390; 24 axe checkpoints clean; rebuild matches pins |
| `s5a.mjs` | My clinic case through the unmodified catalogue, reducer and runtime (Node) | 14 of 14 |
| `s5b.mjs` | The same organisation as three Product models through unmodified `model.ts` and `state.ts` | 7 of 7 |
| `s5c.mjs` | The **supplied page**, unmodified, offline, my own journey | 16 of 16 across both sizes |
| `s5d.mjs` | The unmodified reader sources bundled in memory with my machine, in Chromium 145 | 12 of 12 across both sizes |

Three probes failed on their first run through my own mistakes, each recorded in the file header and corrected without touching the subject:
- `s5b`: a Follow was requested with no selection.
- `s5c`: I changed a control without focusing it, so the page correctly restored the previously focused control.
- `s5d`: I compared an expanded disclosure with a collapsed one after reload, and clicked a world I had placed outside the phone frame.

**My unfamiliar case.** A clinic cold chain: "May vaccine batch V-17 be given at the 09:00 session?" It has a formal procedure, a fridge log that is only partly knowable at 08:30, a session register showing doses given without a recorded release, and three alternatives (door alarm, 30-minute rule, no log). All data is synthetic and mine (`s5case.mjs`).

**What was varied for it.** One extra trusted module was appended to the `domains` list in memory. That module's `prepare()` added six subjects, one overview placement and eight links. The other 748 subjects compared byte-equal to the pinned dataset, and 102 answers of the three delivered machines were identical with and without it. The `s5d` result belongs to that in-memory bundle, not to the supplied page.

### The four questions

1. **Formal, observed, hypothetical.**
   - Supplied page: the G7 decision read "Derived · synthetic G7", its calendar copy "Hypothetical · Calendar B", and the recovery run "Observed · local execution" turning to "Hypothetical · Edit transfer@1".
   - Clinic case: the procedure answer, the register entry and the copy appeared side by side with their own standing. The marking was the same on map, list, context strip, capture and kept place across 864 reads.
   - A copy never showed the original register entry ("Not carried into this copy").
   - Product machinery reported exactly one support gap, the unrecorded release.
2. **Trace into the implementation across contexts.** On the supplied page I went from the G7 copy into project recovery, edited the library, and followed three guarded hops to "Revision check". The excerpt shown (`model.ts` L54, 22 lines) and its SHA-256 matched the file on disk. The saved member stamp differed from the edited copy's.
3. **Isolated alternative.**
   - The "Original project" shown stayed equal to `examples/project-recovery/project.json` throughout.
   - A refused Follow left the trail at 7.
   - There were no storage writes before the explicit Save, and exactly one after.
   - In Product terms, omit, edit and newer-only libraries gave import, conflict and import, with the frozen project unchanged. A newer register revision was never substituted.
4. **Return with meaning intact.** After inspect, save, reload and resume, six Backs reached the evidence, one more the copy and one more the original decision. The panel text was identical each time, with case, viewing time and keyboard focus restored. A kept visit reopened the same decision later.

## Findings and triage

None. Triage is not applicable. I found no place where a case-dependent answer was shown without its standing.

## What transfers

- The navigation verbs, visit capture, Keep, save and restore worked on the new subject with no change to reducer, runtime or reader.
- The machine contract: typed controls (select, buttons, toggle), per-machine settings, seek edits in place, branch pushes, guarded hops refuse and leave the visit alone.
- The reader's presentation: panel, related answers, notes, implementation disclosure, strip, badges and ordered list.
  - No label overlaps at either size and no axe violations at the checked states.
  - Four standings have distinct colours: formal, observed, hypothetical, missing.
- The Product reducer and support check handled unfamiliar models, and `inspectTrace` accepted a trace model I wrote.

## What does not transfer (demonstrated)

| Boundary | Evidence |
|---|---|
| **Case registration.** The documented seam registers a machine over existing subjects. There is no documented way to add a subject; I used `prepare()` beyond its stated purpose. The offline page is a closed bundle. | `s5case.mjs`, `catalogue.mjs` |
| **Five fixed questions.** My machine supplied an "Authority" answer; the reader has no route to it. | `s5a` B1 |
| **Owner and Structure never reach the machine.** Owner shows the catalogue owner as "Formal · catalogue" even where the register shows someone else acted. | `s5a` B2 |
| **Standing is the module author's convention.** A trial I deliberately labelled "Observed" was displayed, captured and saved unchallenged. | `s5a` B3 |
| **The stage 4 adapter is bound to its fixture.** Another project is refused at "Unexpected recovery origin". | `s5a` B6 |
| **One roll-up per surface.** With my clinic world selected at All worlds, the strip still read "Harbour R7 … Held at close". On the supplied page an open G7 copy leaves no mark at All worlds (no G7 value is shown there either). | `s5d`, `s5c` |
| **Product vocabulary.** An item's basis cannot say formal or simulated; my hypothetical entry could only be "assumed". Closing the gap needed a new procedure revision as well as a new register revision. | `s5b` P5 |
| **Saved places are bound to one dataset revision.** Adding one case orphans every earlier saved place. | `s5a` B4 |
| **Back holds 128 visits.** After 141 pushes the original decision was gone from Back with no marker; Keep recovered it. (The probe's printed note says 12 dropped; the count is 13.) | `s5a` B5 |
| **Layout, skins and icons are authored.** My eighth world lay outside the 390-px map frame and was reachable from the ordered list. Derived, interpreted and assumed share the formal colour and differ only by text. | `s5d` |

## Adjacent observation

README line 31 says the machine sees its settings "without view, camera or arrival". `runtime.mjs:38` passes the arrival as a fourth argument, and the recovery machine uses it. The contract section also omits guarded links and the `arrival`, `details` and `trace` fields. I saw no user-visible effect; answers did not vary by arrival in any delivered machine. I record it without severity because it concerns an earlier documentation claim, not this stage's question.

## Residuals and uncertainty

- **"Observed" in the delivered build** means local execution of one Product reducer path, or an attributed source report. Nothing observes a real organisation. My clinic register is synthetic.
- **Not run:** `verify.mjs` and `render.test.jsx` (outside the permitted commands).
- **Not looked at by eye:** I took no screenshots. Visual checks are measured geometry, computed colour and axe.
- **Not exercised:** wheel and drag gestures on my case, storage failure, hostile or malformed private files, a throwing module, scale beyond one added machine.
- **Dependency outside the manifest:** `build_tenants/main/node_modules` is a symlink to a tree outside the snapshot. Playwright, esbuild, React and Zod are not covered by the 445 hashes.
- **Independence:** earlier reviews were by the same model family and are not inputs. See the deviation at the top.

## Invalidators

- Any change to an entry of the 445-file manifest, the page hash `c9d2d124…` or dataset revision `2ed4ffac…`.
- A change of definition, basis manifest, the symlinked dependencies or Chromium build.
- A change to my probe fixture.
- Widening the claim beyond a disposable local technical trial.

## Re-entry

Return to the Executive for disposition. If the README contract statement is taken up, it re-enters at the study's realisation with the Writer. The transfer boundaries above are design questions for the Product owner if the calculus is carried beyond this trial; I make no recommendation on priority or adoption.