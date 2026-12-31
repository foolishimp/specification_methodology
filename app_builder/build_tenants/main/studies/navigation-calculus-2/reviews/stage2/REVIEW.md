# STDO REVIEW · MV-NAV-02 stage 2 of 5 · machine separation

**Verdict: `satisfied`** for the bounded Stage 2 claim, within the tested population. No finding; triage `not_applicable`. Three limits of the extension seam are recorded as adjacent observations and do not sit inside the verdict.

## Subject, actor, basis

| | |
|---|---|
| Reviewer | Claude Fable 5.2, sole assessing Reviewer, medium effort, under Jim's separate grant. No authorship, repair, priority or disposition. |
| Writer / Executive | Codex (separate Writer) / Codex Executive. Different actor family; I authored nothing in the subject. |
| Definition | `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…833eba`. `status --verify` returned `valid: true`, `failures: []`. |
| Frame | Existing Project frame, `specification/REFERENCE_FRAME_BASIS.md` and `contracts/POC.md`. No default or assessed index assumed. |
| Subject | Frozen `build_tenants/main/studies/navigation-calculus-2/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-2/` on base `26f86e6c…`, snapshot without `.git`. |
| Freeze | `review-inputs.sha256` = `66c058b2…1023b`, 439 entries, all `OK` before and after the review, including after the one rebuild. |
| Page | `index.html` = `e2cd086f…d99e2`; dataset revision `31b60269…965f`. Both reproduced by the rebuild. |
| Method reads | Manager locator, `status --verify`, and the two installed reader commands (`Derived Reviewer frame`, `Independent assessment`) each ran separately and returned `valid`. |

## Claim, scope, exclusions

**Claim.** Domain computations are separate from navigation and presentation. The same renderer and navigation primitives investigate Harbour Works and a genuinely different G7 calculation. Each keeps the meaning of its observation, its evidence and an isolated alternative. The Writer's own defeaters are a changed original, a future price, an accepted unsupported action, a borrowed answer or a lost address.

**Excluded.** Shared revision identity, the actual Multiverse runtime, the recursive machine, Stages 3–5, human comprehension, hostile private files, adoption and release. The Stage 1 and 1b judgments were not reused.

## Source-first expectations

Derived from README, GOALS, INTENT, PRODUCT, REQ-MODEL-004/005, REQ-UX-001, REQ-RUN-002 and POC before opening the candidate. TRADE.md was read after exposure, only to check the transcription and to build an oracle.

| # | Expectation | Source |
|---|---|---|
| E1 | Navigation and presentation hold no domain types, rules or formatting, even as a default; a new domain needs only a model definition. | PRODUCT Boundary; REQ-MODEL-005 |
| E2 | Dependencies point at the model interface; a model knows nothing of screens or observers. | PRODUCT Boundary |
| E3 | The same select, follow, refine, seek, branch and return work on each subject; return restores path, selection, camera and focus. | PRODUCT One world, many views; REQ-UX-001 |
| E4 | Each answer keeps value, owner, revision, evidence and standing; observed, assumed and simulated stay distinct; a label supplies no rule. | INTENT Constraints; REQ-MODEL-005 |
| E5 | An alternative runs in a copy; the original replays unchanged; no later knowledge or earlier approval is inherited; a view change cannot advance anything. | REQ-RUN-002; PRODUCT Play |
| E6 | An unsupported action stays unavailable and says what is missing; no link is invented from a display label. | GOALS First demonstration; REQ-MODEL-004 |
| E7 | The reader works without any one example installed. | GOALS Four first-class uses |
| E8 | A disposable trial has no live effect and no authority. | POC; INTENT |

## Evidence

**Writer checks, rerun.**
- `machines.test.mjs` passed 8 of 8 and `navigation.test.mjs` passed 16 of 16.
- `browser.mjs` passed at 1440 and 390 in offline Chromium 145.0.7632.6: 16 axe checkpoints clean, no page errors, no non-local requests.
- I read the test semantics; they are not relied on alone.

**Code reading.**
- `app.jsx`, `Map.jsx`, `navigation.mjs` and `runtime.mjs` contain no Harbour or G7 identifier, value or format.
- `harbour.mjs` and `settlement.mjs` import only `observation.mjs`.
- The reader reaches a module only through `runtime.mjs` (`binding`, `changeCase`, `machineView`, `projection`).

**Probe 1** (`reviewer/probe1.mjs` with `reviewer/third.mjs`, Node). It exercises the frozen modules, then a second in-memory module graph in which a resolve hook replaces only the registry. No candidate file changed.

| Check | Result |
|---|---|
| A. Cross-machine isolation (E3, E5) | 72 Harbour × 42 G7 settings; 432 pairs compared in full across all 26 bound subjects, 5 overlays and panels. Each machine's answers depend only on its own settings. |
| B. Standing (E4) | 4,896 answers: none `observed`; no alternative that differs from its original lacks `Hypothetical`. |
| C. G7 oracle written from TRADE.md, independent of `calculate()` (E5) | All 42 settings agree on payable value, blocking and due day. No machine view before 16:05 carries the correction, 3.60 or 4,500. |
| D. Origin (E5) | Two nested G7 alternatives with a seek between them return to the exact 16:05 original after save and restore. Dataset bytes unchanged. |
| E. Unsupported actions (E6) | 400 case actions on 80 sampled unbound subjects all refused with `Unsupported machine action`; state unchanged. |
| F. Third domain (E1, E7) | A manufacturing-throughput module, with control keys `time` and `scenario` colliding on purpose, was added by registry entry and binding alone. Seek, branch, Back, Keep, nested Inspect, save and restore all worked with no edit to navigation, runtime or renderer. |
| F. Non-interference | Every other subject, placement and link is identical to the frozen catalogue. Harbour and G7 answers are unchanged. Foreign values on a shared key are refused in every direction, including in a tampered place. |
| H. One domain down or faulty (E7) | Unavailable: its answer is `Machine unavailable`, its case actions refuse, and traversal, Harbour and G7 are unaffected. A `read()` that throws surfaces only on its own subjects. |

**Probe 2** (`reviewer/probe2.mjs`, Playwright, pinned page, both sizes, no issues).
- Both cases render through the one `section.machinePanel`. Structural differences come only from declared control types.
- At 15:54 and 16:04 the whole page shows no correction, 3.60 or 4,500; at 16:05 the correction appears and the original stays at USD 4,250.00.
- The 16:10 copy shows `Hypothetical · 16:10 copy USD 4,500.00` in the panel, the list row, the context bar and the Trading desk roll-up.
- Four Backs restore the original selection, case and value. Harbour still reads `Simulated · synthetic timing · Held at close`.
- `g7-close`, `vary1`, `run0` and `corrected` offer no case panel or selects.
- A saved place asking G7 for a Harbour alternative is refused visibly: `Could not open place. Invalid machine settings`.

Two slips in my own probe 2, neither a candidate behaviour:
- I issued a fifth Back and compared it against the wrong panel; the fourth Back had already restored the original correctly.
- My "future publication" text match hit only the viewing-time option labels (15:55, 16:05).

## Findings and counterexamples

None against the claim. Each defeater was searched for directly and not found: changed original, future price, accepted unsupported action, borrowed answer, lost address.

## Adjacent observations

These are limits of the claimed seam measured against E1, not findings. No Product severity scale is bound, so none is assigned.

1. **The questions are fixed and two are domain-flavoured.**
   - `navigation.mjs` fixes `['Structure','Evidence','Cost','Risk','Owner']`. `runtime.projection` reads catalogue fields `amount` and `risk`. `app.jsx` names `Cost`, `Risk` and `Evidence` for the roll-up.
   - A module cannot declare its own measure as a question: my module's `Throughput` answer was refused with `Unknown question`.
   - A model with no price or risk is still asked Cost and Risk. It answers honestly with a missing `No cost mapping`, so nothing is borrowed.
   - The README does not claim more, so the claim stands. REQ-MODEL-005's "no domain-specific types… including defaults" is not met by this seam; that matters once a measure other than cost or risk has to be a first-class question.

2. **Some subject-specific rules remain in shared modules** (read, not exercised).
   - `observation.mjs` marks seven hard-coded subject IDs as `Incomplete` (`inputs`, `samples`, `bins`, `monte`, `store`, `seal`, `lost`). Any future subject reusing one of those IDs would inherit the gap.
   - `Map.jsx` picks icons by matching words in `kind` (cost, charge, price, risk and so on).
   - `catalogue.mjs` holds icon and suggestion tables keyed by Harbour and G7 IDs.
   - None computes a domain result. All are display or standing conventions that the Product Boundary places with the owning model.

3. **A surface has one roll-up.**
   - All worlds summarises only Harbour. While the G7 copy was active, the Trading desk tile read `Missing · No attached evidence`.
   - No unmarked value is shown, but an active G7 alternative is invisible at the top level.

Lesser notes:
- Before cutoff, "provisional" appears only in the value text while standing stays `Derived · synthetic G7` with no gap (read, not exercised).
- Under in-memory unavailability, a saved place carrying a setting for the unavailable machine is refused whole. This is unreachable on the pinned dataset.
- No UI error boundary was seen for a throwing module. This is consistent with the disclosed trusted-module assumption.

## Residuals and unperformed coverage

- `render.test.jsx` and `verify.mjs` were not run; neither is in the granted command set. Determinism rests on the single `browser.mjs` rebuild matching both pins.
- The third domain was exercised at reducer and runtime level only. It was never rendered in the page, because that would require changing the candidate registry.
- Extended pointer paths, storage failure, hostile private files, arbitrary external modules, human comprehension and legal or operational meaning of the synthetic G7 case were not assessed.
- Cross-pair isolation was sampled at every seventh pair. Per-machine references and the G7 oracle were exhaustive.
- Two activations of one Reviewer model family across stages are not declared independent by the basis. No earlier judgment was reused here.
- Reviewer files left in `build_tenants/main/reviewer/`: `third.mjs`, `probe1.mjs`, `probe2.mjs`. They are outside the manifest.

## Uncertainty

Confidence is high for isolation, standing, the G7 values, refusal and return on the frozen subject. It is moderate for presentation neutrality beyond the two installed cases, where the support is code reading plus a non-rendered third domain.

## Invalidators

This result is invalid on any change to:
- the 439 pinned inputs or the page and dataset pins;
- the definition or the 3.3.6 manifest;
- the registry (`domains.mjs`) or either domain module;
- the Node, Playwright or Chromium 145.0.7632.6 toolchain, for the browser evidence;
- the claim or scope, or the Reviewer's independence.

Nothing here transfers to Stages 3–5.

## Re-entry

Returned to Jim via the Executive. The observations re-enter, if their owner chooses, at the study's realisation (question vocabulary, shared-module conventions, roll-up) or at requirement level for REQ-MODEL-005 fit. Priority, repair and the next stage are the Executive's and the owner's.