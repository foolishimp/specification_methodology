# STDO REVIEW · MV-NAV-02 Stage 4 · recursive self-representation

**Verdict: `satisfied`** for the bounded Stage 4 claims, with no findings. The page does run Multiverse's own project reducer and shows its real messages and states; the bounds on what "through Multiverse" means are set out under the direct answer below.

## Subject, actor and basis

| Element | Value |
|---|---|
| Reviewer | Claude Fable 5.2, sole assessing Reviewer, high effort, under Jim's separate grant. No authorship, repair, priority or disposition. |
| Writer / Executive | Codex (separate Writer) / Codex Executive. Return goes to Jim via the Executive. |
| Product | `urn:stdo:product-definition:stdo-app-builder`, `stdo_app_builder.json`, definition sha256 `279a115d…1723f`. |
| Method basis | `stdo://releases/v3.3.6/`, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Manager status returned `valid: true`, `installed: true`, no failures. |
| Frame | Existing Project frame `specification/REFERENCE_FRAME_BASIS.md` and `contracts/POC.md`. No assumed default or assessed index. No Product-bound severity scale is adopted. |
| Subject | Frozen snapshot on base `26f86e6c…`: `build_tenants/main/studies/navigation-calculus-2/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-2/`. |
| Freeze | `review-inputs.sha256` = `c0eec6a4…7464e2`, 445 entries, all OK before, after the rebuild, and after the last command. |
| Page | `index.html` = `c9d2d124…570382`; `dataset.json` = `13e6b03d…f5774e4`; dataset revision `2ed4ffac…6a0043`; `evidence.json` = `b2dd38e2…3b9b11`. All match the Writer's Stage 4 table. |
| Review time | 2026-12-28, Node on the provided packages, offline Chromium 145.0.7632.6. |

Both installed reader commands returned `checked` (EXECUTIVE_BASELINE "Derived Reviewer frame", EVALUATION "Independent assessment").

## Claim and scope

The claim is the Writer's "Stage 4 · local recursive investigation" return in `DELIVERY.md` and the README walkthrough "Run project recovery":

1. The page executes the unmodified Product reducer (`code/projects/state.ts`, `model.ts`) on the supplied project-recovery inputs, afresh for each setting.
2. Only supplied-library results carry local-execution standing; the three library alternatives are hypothetical.
3. Each result feeds a generated seven-item Product Model, which a fresh Product Project navigates by add, select and follow; a guarded lab Follow needs the matching inner arrival.
4. The lab shows the Product messages, both project states, the generated records, and source excerpts with line numbers and full-file hashes.
5. The 12-combination outcome table.
6. Nothing persists before an explicit save; resume recomputes; return is exact.

Excluded: production telemetry, self-hosting, human acceptance, hostile private files, Stages 1–3 and 5, and any adoption, release or owner decision.

## Source-first expectations (recorded before opening the candidate)

| # | Expectation | Source |
|---|---|---|
| E1 | What is presented as running must be computed at view time and kept distinct from authored description. "A supplied answer alone cannot establish that the application computed it." | INTENT Constraints; CANVAS_FLOWS; PRODUCT Boundary |
| E2 | From a decision, follow named relationships to the operation, inputs, rule and evidence, and return along the path taken. | PRODUCT Refinement; REQ-MODEL-001; GOALS item 4 |
| E3 | An alternative runs in a copy; the original replays unchanged; a branch is marked as such. | REQ-RUN-002; UX interaction calculus, Return |
| E4 | Back restores path, selection, question, camera and focus; inspecting advances no run. | REQ-UX-001; PRODUCT One world, many views |
| E5 | Self-representation uses the same engine as other subjects and has a stopping rule. | GOALS Phase 1; PRODUCT How peer models compose |
| E6 | No submission, network or persistence beyond a deliberate save; journey works by keyboard. | REQ-UX-003/004; REQ-RUN-002 |
| E7 | Gaps and limits are visible; no self-hosting claim. | GOALS Scope limit |
| E8 | Passing tests are not proof; test semantics are inside the review. | EVALUATION; Derived Reviewer frame |

## Evidence

Three independent probes in `build_tenants/main/reviewer/`, plus the candidate's own checks.

**Probe 1 (`s4probe1.mjs`, Node).** I called the Product reducer directly with hand-built messages, bypassing the study's adapter.
- The embedded project and models equal the example files; the three source fingerprints equal the frozen files; all six excerpts are the exact file text at the stated lines.
- The dataset carries no precomputed outcome.
- All 12 library × action results match my source-derived expectation and the Writer's table.
- The lab's displayed "Returned project" and "Original project" equal direct Product execution in all 12 cases.
- The generated Model and inner Project agree with direct Product calls on 8 hops in each of two cases; eight lab Backs restore the exact originating state.
- An invented guarded hop (in-memory dataset copy) is refused.

**Probe 2 (`s4probe2.mjs`, frozen `file://` page, offline, 1440×900 and 390×844 reduced motion).** All 55 checks passed at each size on the first run.
- Decision reached by keyboard, then outcome, mechanism and admission. The mechanism excerpt is `state.ts` L161 with the full-file hash; the admission excerpt is `model.ts`.
- Messages, returned project and stamps equal direct Product execution.
- The "Edit transfer@1" alternative is marked Hypothetical, not Observed. Its library stamp is recomputed (`7c5e9514…` against the saved `741e178b…`), and it gives Recovery · conflict with the Product's own refusal text.
- Product Back inside the alternative gives gap · 6. A hop inside the alternative runs on runtime pin `<dataset>/changed/back`.
- Three Backs restore the pre-alternative inspector text, question and map selection. Further Backs unwind to the starting view with focus on the link taken and then the shortcut.
- "Inspect this trace" reaches the reader item; "Inspect the lab reducer" reaches an authored page labelled "Formal · reader design"; "Inspect this canvas" captures the real visit, labelled "Observed · local reader snapshot".
- Zero Web Storage writes until the explicit save. The save holds one private key with addresses and settings only (about 3.2 kB, no project state). Reload and resume recompute to the same Product result.
- No network request and no page error.

**Probe 3 (`s4probe3.mjs`, discriminating).** I served the frozen page from memory with one edit inside the bundled Product code each time; nothing was written to disk and all other requests were aborted.

| Edit in the bundle | Predicted if executed | Observed |
|---|---|---|
| None (control) | Trail 6 → 7 → 8, selection `place` | As predicted |
| `"edge-"` → `"EDGE-"` in `connectionPlace` | Messages and the two pushed trail entries carry `EDGE-`; the six supplied entries do not; the inner generated Project hop also carries it | As predicted |
| `trail:[...t,k]` → `[...t,k,k]` in `update` | Trail 6 → 8 → 10; Product Back gives match · 9 | As predicted |
| Refusal string in `explain` | Omit transfer shows the edited string | As predicted |

A canned display could not follow these edits. The shown states are produced by the bundled reducer at view time.

**Candidate checks.**
- `recovery.test.mjs` 5/5, `navigation.test.mjs` 16/16, `machines.test.mjs` 8/8, `identity.test.mjs` 5/5: 34 pass, matching the Writer's count. I read the recovery tests; their oracle is also direct Product calls.
- `browser.mjs` rebuilt the page from the frozen sources to the pinned hash `c9d2d124…` and revision `2ed4ffac…`, then passed both sizes with 24 clean axe checkpoints. The rebuild is what ties the bundle to the excerpted source files.

## Direct answer to the grant's question

**Yes, at the level of the Product's project reducer and model module.** A person sees real Product messages, before and after states, refusals and stamps, recomputed on each read. They can change one library assumption in an isolated copy and return exactly.

**"Through Multiverse" holds only in a narrow sense.**
- The presenting surface is the study lab (`app.jsx`, `navigation.mjs`), not the Product's Projects canvas. Only `state.ts` and `model.ts` are bundled from the Product.
- The Product's part in the recursion is a one-hop reconstruction: add, select, follow on a generated Model, rebuilt per read. The lab owns the trail, Keep and longer Back. The Writer states this.
- The lab's own reducer is shown as authored description plus a real captured visit, not as executed-and-traced computation.

## Findings

None. Triage: `not_applicable`.

## Adjacent observations (not findings; no severity assigned)

1. **Excerpts are text, not attestation.** Under the double-push edit the page still showed the unedited `trail:[...trail,origin]` excerpt, the original `233e6168…` hash and "Observed · local execution". Nothing at run time ties the executing code to the displayed source; the binding is the deterministic build, which I reproduced. This matters only for a page that is not the pinned one.
2. **The decision-to-mechanism map is authored.** Which excerpt accompanies which trace item is a static table in `recovery.mjs`. "Returned state" always shows the Back case (L193), even when the chosen action was a Follow whose state came from `visit()` at L168–175. The text is true source; it is not a trace of the lines that ran.
3. **Generated Model basis is coarse.** Every item is `observed` (supplied library) or `assumed` (alternatives), including the authored titles and summaries and the self-describing "reader" item. The lab surface keeps the two apart ("Formal · runtime design" on the node, "Observed · local execution" on the reading); the generated record does not. I judged this a labelling limit in a disposable, unpublished record rather than a breach of claim 2. A consumer that relies on that record's `basis` would change that judgement.
4. **Two guards cannot fire in the frozen subject.** The lab links and the generated Model's links come from the same `edges` constant, so the arrival guard only trips on a divergent dataset. The inner `gaps()` check is vacuous because all generated links are `relation` and no basis is `derived` or `unknown`.
5. **"Observed" means local execution on an example fixture.** The supplied project is authored example data, not a recorded session. The README says so.

## Residuals and unperformed coverage

- `verify.mjs` and `render.test.jsx` were outside my named commands and were not run. I did not open `evidence.json`; I checked only its hash.
- How the dataset revision digest is composed in `catalogue.mjs` was not inspected; only its reproduction by rebuild.
- The browser equality checks covered the supplied library, "Edit transfer@1" and "Omit transfer". "Only transfer@2" was covered in Node only.
- My browser return check compared inspector text, question, map selection and focus. Camera and scroll exactness rest on the Node state equality and the Writer's journey.
- Not assessed: hostile or edited private files, storage failure, pointer paths beyond those run, screen-reader announcements, human comprehension, and any behaviour of the real Multiverse application or its storage.
- Two mistakes in my first probe were mine, not the candidate's: a key-order-sensitive comparison, and a string match that hit a carried source excerpt. `s4probe1b.mjs` confirmed both.

## Invalidators

Any change to the frozen subject, manifest digest `c0eec6a4…`, page `c9d2d124…`, `state.ts`, `model.ts`, `recovery.mjs`, the project-recovery example inputs, the Product Definition or 3.3.6 manifest, the Node or Chromium toolchain, the claim's scope, or the independence conditions. This result does not transfer to Stage 5 or to any earlier stage.

## Re-entry

Return to the Executive for the existing disposition. The observations go to the Writer or owner only if the Executive chooses; none is a repair obligation. My five probe files remain in `build_tenants/main/reviewer/` (`s4probe1.mjs`, `s4probe1b.mjs`, `s4probe2.mjs`, `s4probe3.mjs`), outside the manifest; nothing else was created or changed.