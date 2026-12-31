# STDO REVIEW · MV-NAV-02 Stage 1b · bounded repair recheck of F-1

## Verdict

**`satisfied`** for the rechecked claim — F-1 is repaired on this subject. No finding; triage `not_applicable`.

The Original synthetic timing now carries a simulated standing in every representation I exercised, and it is distinct from retained evidence. Missing answers have their own kind. Unrelated subjects no longer inherit the terminal decision. R9 is independent of the R7 branch in text and behaviour. The tests now assert the repaired standing.

## Subject, actor, basis

| | |
|---|---|
| Actor | Claude Fable 5.2, sole assessing Reviewer, medium effort, same separate grant. No authorship, repair, priority or disposition. The repair is the Writer's; my stage 1 return gave a counterexample and no repair direction. |
| Subject | Frozen `build_tenants/main/studies/navigation-calculus-2/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-2/` in the stage1b snapshot. Base `26f86e6c…` is as stated in the grant; the snapshot has no `.git`. |
| Input manifest | `review-inputs.sha256` digest `301f354a…d90c`, 433 entries, all OK before and after. |
| Page | `index.html` sha256 `9177e02c…981d`, matching the pin after the permitted rebuild. |
| Dataset | Revision `c0fbdda4…396d`. |
| Definition and basis | `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…3eba`; `status --verify` valid, installed, no failures. |
| Method members | Both installed reads returned `checked`, with the same member and section digests as stage 1. |
| Frame | Existing Project frame. No default or assessed index assumed. |

## Scope

- **In scope:** F-1 only — Original-timing standing across representations, distinction from retained evidence, missing and unrelated subjects, R9 independence, and the test expectations.
- **Excluded:** personal untrusted place files, other stages, and every stage 1 claim F-1 did not invalidate. The place-fidelity result from stage 1 is not re-established here beyond a regression guard, because it was bound to the old subject.

## Source-first record

The stage 1 record is reused. INTENT Constraints, MODELS discover-and-inspect and the CANVAS_FLOWS first-pass checks are present unchanged at the same lines. I fixed these recheck expectations before opening the repaired files:

| # | Expectation |
|---|---|
| R1 | Original timing on synthetic subjects carries a simulated or synthetic standing, never observed, in map badge, list row, inspector, context strip, kept row, capture and accessible description. |
| R2 | A retained run record is distinguishable from the authored Original timing. |
| R3 | An absent value is typed missing, not observed. |
| R4 | A subject the decision is not about does not show the decision as its own answer. |
| R5 | R9's text and behaviour agree. If it is branch-independent, it carries no branch mark. |
| R6 | Tests assert the repaired standing. Hypothetical marking, no-future-knowledge and representation invariance do not regress. |

## Evidence

| Check | Result |
|---|---|
| Writer's `navigation.test.mjs` | 16 of 16 pass, including two new F-1 tests. The old `Observed · recorded fixture` assertion is replaced by `Simulated · synthetic timing`. |
| Writer's `browser.mjs` | Passes at 1440×900 and 390×844, offline. It is byte-identical to stage 1 by the Writer's statement and asserts nothing about Original standing, so it is not proof of the repair. |
| My `reviewer/recheck1.mjs` (Node) | Exhaustive projection over all subjects, questions, branches, roles, times and inbox states. |
| My `reviewer/recheck2.mjs` (Playwright, pinned page, both sizes) | Rendered text and `data-kind` for the discriminating subjects. No problems flagged. |

**Against each expectation:**

- **R1 — held.**
  - The Energy terminal answer on Original reads `Simulated · synthetic timing / Held at close` with `data-kind="simulated"`.
  - The map badge, its accessible description, the list row, the overview badge, the context strip, the kept row and the capture all carry the same standing, at both sizes.
  - The capture is unchanged across save and resume.
  - No subject with a synthetic, example, scenario, timing or hypothetical basis carries observed, recorded or retained wording in any state.
  - The inspector's three labels now agree in direction: `SURFACE · SYNTHETIC`, `Assumed · synthetic case`, `Simulated · synthetic timing`.
- **R2 — held.**
  - `run0` reads `Observed · retained run / $6.00`; the Original timing reads `Simulated · synthetic timing`. Label, kind and origin all differ.
  - Retained-run answers do not vary with the Harbour case.
- **R3 — held.**
  - R7 before receipt reads `Simulated · synthetic timing · Missing / Value unknown` with kind `missing`.
  - Every absent value across the catalogue is kind `missing`.
  - With an incomplete inbox before receipt, the decision, cost and risk read unknown rather than asserting a hold.
- **R4 — held.**
  - Only Harbour, Energy terminal and Power cost carry settlement wording.
  - M2 and R8 read `Formal · catalogue / Excluded`.
  - Supply, substation, service, capacity, pricing service and cost attribution read `No case evidence`, kind `missing`.
  - R7 shows the terminal consequence separately, labelled "Energy terminal · effect on charge".
- **R5 — held.**
  - R9 reads `Simulated · fixed R9 timing / 30 kWh`, identical on all three branches in every state, in the model and in the page.
  - Its summary now says its receipt time is the same across all R7 branches.
  - The regional total is decoupled from R7: with R9's receipt moved to 12:05:01 in a clone, Original gives a partial 30 kWh while R7 is still unreceived.
- **R6 — held.**
  - No branch-dependent answer lacks a Hypothetical mark.
  - No future-knowledge leak.
  - No answer varies with view, camera, path or arrival.
  - 150 seeded walks with captures save and reopen exactly.

## Residuals and retained limits

- **Wording only, not findings:**
  - The plain gap standing renders as `Missing · Missing`.
  - The gap text reads `Receiver unknown` when the Receiver role itself has an incomplete inbox; it is also qualified `Incomplete inbox`.
- **Carried from stage 1, outside this recheck:** subjects whose source basis is unknown but that have attached evidence read `Unknown · source / 1 sources` with kind `missing`.
- **Unperformed:** `verify.mjs`, `build.mjs` byte-reproducibility and `render.test.jsx`; pointer and wheel beyond the Writer's script; human comprehension.
- **Stage 1 residuals stand as returned:** personal place files remain trusted local state without consistency or authenticity checks.
- **Severity scale:** no Product-bound scale is in this frame. None was needed.

## Invalidators

Any of these invalidates the result:

- a change to a manifest entry, the page or the dataset;
- a change to the definition, basis or Project frame;
- a change to the Node, Playwright or Chromium toolchain;
- a change to the claim scope.

## Re-entry

Return to Jim via the Executive. F-1 is closed on this subject by this recheck. Disposition and any next stage are the Executive's and owner's. No bug report is written.