# STDO REVIEW · MV-NAV-02 Stage 3 · shared identity

**Verdict: `satisfied`** for the bounded Stage 3 claim. No findings; triage `not_applicable`. Two adjacent observations and the residuals below stay open and are not covered by this verdict.

## Subject, basis and actor

| | |
|---|---|
| Subject | Frozen `build_tenants/main/studies/navigation-calculus-2/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-2/`, base 26f86e6c2e510811a04b2e603507971c92eb53d8, snapshot without `.git` |
| Freeze | `review-inputs.sha256` = baaa719ece6a05c94b28bd74bb53791ef3b1da151ef0e57706df02414fcb627a, 441 entries, all OK before and after assessment |
| Page | `index.html` = d47270bba25c4acfa437c2ec35df485b4cab7c3788a8142a05adcd7357574a1b, matched in the manifest, in my probe and after rebuild |
| Dataset | file b7e5c37d…7ab2e0, revision 2d45da61…bf6ca9; both match the Writer's pins |
| Definition | `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest 1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba, `valid: true`, no failures |
| Frame | Existing Project frame (`specification/REFERENCE_FRAME_BASIS.md`); Derived Reviewer frame and EVALUATION Independent assessment read through the verified reader. No assumed default or assessed index. |
| Actor | Claude Fable 5.2, sole assessing Reviewer, medium effort, under Jim's separate grant. Writer is Codex. I authored nothing in the subject and made no repair, priority, disposition or activation. |
| Severity scale | None bound by the Product for this trial; none was needed. |

## Claim and scope

- **Claim 1.** A person can follow and recognise the same model revision and item across projects while keeping the original scope, evidence, placement and exact return.
- **Claim 2.** The 76 model records and 61 revisions are reconciled safely, including revision drift and conflict.
- **In scope.** The Stage 3 increment and its material interactions with Stage 1, 1b and 2 claims.
- **Excluded.** Re-assessment of earlier stages, Product or design acceptance, human comprehension, hostile private files, live data, adoption or release.

## Source-first expectations

I read GOALS, INTENT, PRODUCT, REFERENCE_FRAME_BASIS, the requirements README, MODELS, CANVAS_FLOWS and REQ-UX-001 before opening any candidate file. This return is the durable record of the expectations.

| # | Expectation | Source |
|---|---|---|
| E1 | Identity is the model ID plus revision (plus item ID), confirmed by content. A shared name, identifier or shape never authorises a join; same-name matches are told apart by context and identity. | MODELS-003, CANVAS_FLOWS "Find my place" |
| E2 | Each project copy keeps its own owner, source, evidence and scope. Recognising sameness grants no authority and replaces nothing. | INTENT constraints, PRODUCT projects, MODELS-003/004 |
| E3 | Following and returning restores the originating path, selection, camera, zoom and keyboard focus. One Back recovers the prior visit, and this survives reopening. | PRODUCT one canvas, REQ-UX-001 |
| E4 | Different revisions of one model stay distinct. A newer revision is never substituted and pins are preserved. | MODELS-004, CANVAS_FLOWS "Respect the source" |
| E5 | The same ID and revision with different content is flagged, never merged. Existing data is preserved. | CANVAS_FLOWS "Respect the source" / "Check transfer" |
| E6 | Reordered model data recovers the same references. Navigation and reopening start no work. | CANVAS_FLOWS "Check transfer" |
| E7 | Counts must be reproducible from the sources, not asserted. | EVALUATION, Reviewer frame |

## Evidence

The Reviewer probes are `s3probe1.mjs`, `s3probe2.mjs` and `s3probe3.mjs` in `build_tenants/main/reviewer/`. No candidate, test or input file was changed.

**Reconciliation (E1, E4–E7), `s3probe1.mjs`, Node only**
- **Counts.** I recounted from the raw example files with my own canonical form, without the Product's `content()`/`key()`. The result is 76 records, 61 pins and 151 appearances, with 14 shared pins in 29 records.
- **Dataset agreement.** Record addresses and every pin group equal the dataset's. The page's dataset deep-equals a fresh `catalogue()`.
- **Content.** Content agrees within every pin under my canonical form.
- **Wider population.** Across all 247 model objects under `examples/`, including six files the catalogue does not use, there is no same-pin content conflict.
- **Scope facts.** Every record and item node keeps its own scope, source file, owner, basis and evidence. History appearances match the raw reviews by review ID, project ID and proposal revision.
- **Links.** All 180 identity links join the same pin and same item in a different record. None crosses a revision.
- **No join by name.** 15 same-title groups span different pins (for example `calculus@1`/`@2`, and `oil-production@1`/`oil-supply@1`), and none is linked. Identical content under a different ID produced no link. A look-alike ID and a whitespace-variant revision stayed separate pins.
- **Refusals beyond the Writer's tests.** Six further same-pin mutations were refused: title, trailing whitespace, item added, item removed, link target revision and link kind. Conflict was refused in either arrival order, and a stale member stamp was refused.

**Follow and return (E2, E3)**
- **Reducer walks.** 400 seeded walks arrived by a non-identity relation where one exists, then changed camera, zoom, question, view, scroll and focus before following a peer. All reached the exact destination inside the peer record's own placement and kept the incoming edge. After a second hop, save and restore, Back returned a deep-equal origin state.
- **Frozen page, offline Chromium 145.0.7632.6, 1440 and 390 (`s3probe2.mjs`).** I ran the journey in the opposite direction to the Writer's, Oil and power → history, following the peer by keyboard.
  - Origin and destination each show their own collection, address and source file.
  - The destination names the incoming edge and lists all 7 source appearances with project and review IDs. It states "No authority or replacement follows".
  - After save, reload, resume and Back, the inspector text is identical to the origin's. The visit is restored and focus returns to the followed peer control.
  - A three-record ring creates distinct visits. Three Backs restore the first, with kept items and private layout untouched.
  - Search shows the five calculus records with five distinct captions.
  - No page errors or non-local requests.

**Candidate checks (mechanical evidence only)**
- `identity.test.mjs` 5/5, `navigation.test.mjs` 16/16, `machines.test.mjs` 8/8.
- `browser.mjs` rebuilt the page and dataset to exactly the pinned hashes and passed both sizes with 20 clean axe checkpoints.
- I read the test semantics. The all-peers return test and the Stage 2 edge digest test what they say. The digest's reference value is Writer-supplied; I could not compare it with the Stage 2 dataset, which is not in this snapshot.

**Prior-claim interaction.** I found no counterexample. Identity links are a separate kind and are excluded from the relationship list. The Stage 1b/2 guards pass on this subject. The seven `incomplete` records carry the gap by record metadata, not by ID.

**Probe mistakes (mine, not candidate faults)**
1. The first browser probe left the search dialog open and timed out.
2. One check required the Back origin to equal a visit saved before I moved focus. Only `focus` differed (`save` vs the peer link), which is correct behaviour.
3. One check matched "Single record" against CSS-uppercased `innerText`. The text and zero peers were confirmed in `s3probe3.mjs`.
4. An "evidence differs" note in probe 1 was object key order only; there are 0 differences once keys are sorted.

## Findings

None.

## Adjacent observations (not findings against this claim)

1. **Revision drift is kept safe but is not signposted.** At `build-chain/stdo-ux@2` the inspector says "Single record", while `stdo-ux@1` exists in two other records. At `calculus@2` the inspector does not mention `@1`. Thirteen model IDs have more than one revision. A person can find the other revision only by search. The Writer claimed no cross-revision route, so this does not falsify the stage. It bears on MODELS-001 "available revisions" and belongs to its owner.
2. **The reconciled population is the catalogue's 12 source files.** Six other example files hold further occurrences of the same pins. I checked them as content-consistent, but they are not shown as appearances. `ux-calculus@2` exists only outside the catalogue. So "76/61" describes the catalogue, not everything under `examples/`.

## Residuals and unperformed coverage

- **Conflict is handled only by build refusal.** No conflict exists in this population, so no person-facing conflict or recovery view was exercised or exists. The Writer's stated limit stands: a failed build can leave an older page on disk. CANVAS_FLOWS "explain how to recover" is unassessed.
- **Not run.** `verify.mjs`, `render.test.jsx` and `check-references` were outside the permitted commands. I did not independently assess reproducibility beyond the one rebuild, React static rendering, or page references in the study's README and DELIVERY.
- **Not assessed.** Human comprehension, pointer paths beyond those exercised, storage failure, hostile or edited private files, a general importer or reconciliation policy, and authority or publication semantics.
- **Carried over.** The history → `build-chain/rev-1` external link resolution and the brief-source first-scope resolution were not re-assessed. Both resolve by pin only, with content equality enforced among registered records.
- **Uncertainty.** Low on counts, link exactness and reducer return, which were checked exhaustively or reproduced independently. Moderate on browser behaviour, which rests on two journeys at two sizes.

## Invalidators

Any change to the study code, catalogue sources, example data, `code/projects/model.ts`, the generated page or dataset, the manifest, the selected basis or definition, the toolchain (Node, Playwright/Chromium, tenant modules), the claim scope, or the independence conditions invalidates this result. It does not transfer to Stage 4 or 5.

## Re-entry

Return to the Executive (Codex) for Jim. Disposition, priority and any next stage belong to the Executive and owner. The two adjacent observations and the conflict-presentation residual re-enter at their owning requirement or design step if taken up. No bug report is created.