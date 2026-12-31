# STDO REVIEW · MV-NAV-02 Stage 1 of 5 · Observation model

## Verdict

**`falsified`** — one finding, on the first claim only.

- **Claim 1 (standing preserved wherever a question is answered): falsified in part.** The standing of synthetic evidence is not preserved on the Original branch. Formal, hypothetical and missing standing held in every case I tested.
- **Claim 2 (exact meaning and place across representations, inspect, save/reopen and return): no counterexample found** within the tested population.

## Subject, actor, basis

| | |
|---|---|
| Actor | Claude Fable 5.2, sole assessing Reviewer, medium effort, under Jim's separate grant. No authorship, repair, priority, disposition or activation. |
| Executive / Writer | Codex / separate Codex Writer. No shared authorship. |
| Subject | Frozen `build_tenants/main/studies/navigation-calculus-2/` and `build_tenants/main/dist/multiverse-lab/navigation-calculus-2/` on base `26f86e6c2e510811a04b2e603507971c92eb53d8`. The snapshot has no `.git`, so the base is as stated in the grant, not independently checked. |
| Input manifest | `review-inputs.sha256` digest `793a74ec…a89fa5`, 433 entries, all OK before and after the assessment. |
| Page | `index.html` sha256 `088fb20a…e978a`, matching the pin after the permitted rebuild. |
| Dataset | Revision `d627d9b9…059c8`. |
| Definition and basis | `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…3eba`; `status --verify` returned `valid: true`, `installed: true`, no failures. |
| Method members read | EXECUTIVE_BASELINE §Derived Reviewer frame and EVALUATION §Independent assessment, both through the verified reader with status `checked`. |
| Frame | Existing Project frame `specification/REFERENCE_FRAME_BASIS.md`. No default or assessed index assumed. Purpose Context was not constructed. |

## Scope and exclusions

- **In scope:** this stage's two claims only.
- **Out of scope:** machine separation, shared identity, the actual Multiverse runtime, transfer to unfamiliar subjects, full self-hosting, visual redesign and human usability proof.
- **Standing of the subject:** a disposable local trial with no live data and no production authority.

## Source-first record

I derived these expectations from the Product and Method before opening the candidate.

| # | Expectation | Source |
|---|---|---|
| E1 | Each answer keeps observed fact, assumption and simulated result distinct. Synthetic material never reads as an observation of the world. | INTENT Constraints; MODELS discover-and-inspect ("Mark absence explicitly. Distinguish observed evidence, supplied assumptions and derived values") |
| E2 | Absence is marked at the answer. A missing source does not leave a conclusion standing. A supplied answer is not presented as computed or established. | CANVAS_FLOWS first-pass checks; PRODUCT How requirements evolve |
| E3 | A trial branch is marked hypothetical even when its outcome equals the original. It inherits no later original outcome. A role sees nothing before it could know it. | PRODUCT Play from reality; DELIVERY REQ-RUN-002 |
| E4 | Map and ordered text give the same answer and standing. Changing view, overlay or camera changes no fact. | REQ-UX-001; UX accessibility; PRODUCT One canvas |
| E5 | Return restores path, selection, position, zoom and focus. Each pane keeps its own path, scale, camera and focus. | REQ-UX-001; PRODUCT One world, many views |
| E6 | Save and reopen restore the same place against the exact revisions. Reopening starts no execution. A mismatched or unsupported file is refused and the current place is kept. | PRODUCT Multiverse projects; DELIVERY Who remembers what |
| E7 | The assessment reads the frozen subject, not the Writer's summary. Passing tests are not sole proof. | EVALUATION Independent assessment |

## Evidence

| Check | Result |
|---|---|
| Writer's `navigation.test.mjs` | 14 of 14 pass. |
| Writer's `browser.mjs` | Passes at 1440×900 and at 390×844 with reduced motion, offline Chromium 145. No unexpected requests, page errors or axe violations. This closes the Writer's declared browser limit for these scripted journeys only. |
| My `reviewer/probe1.mjs` (Node) | Exhaustive projection over all 740 subjects × 5 questions × 3 branches × 3 roles × 4 times × inbox state. 400 seeded random walks (15,788 accepted transitions). Altered place files. |
| My `reviewer/probe2.mjs` (Playwright, pinned offline page) | Answer text as rendered. A nine-step investigation recorded before each travelling step, then replayed after save/reload/resume and in a fresh profile from the exported file only. |

**Held (E2–E6):**

- **Branch marking.** No branch-dependent answer lacks a Hypothetical mark, and trial answers equal to the original are still marked.
- **Scope of the mark.** No answer outside Evidence, Cost and Risk on the Harbour subjects carries a branch mark.
- **Future knowledge.** No leak for Receiver or Reviewer before receipt.
- **Representation.** No answer varies with view, camera, focus, scroll, path or arrival.
- **Save and reopen.** `restore(save(s))` deep-equals `s` on all 400 walks, and every unwound Back visit and its answer match. The catalogue is unchanged.
- **In the page.** Resume equals the place at save across heading, standing, context strip, view, overlay, zoom, selection, trail, meter and nested capture. All nine Backs equal the recorded visits, with focus on the originating control. The fresh-profile file open equals the place at save.
- **Kept visits.** A kept visit equals the visit at Keep, and one Back returns to the caller.
- **Refusals.** A wrong dataset revision, wrong format, inconsistent capture and unknown overlay are refused with the open place preserved.
- **Zoomed out.** At 42% the site badge is hidden and the context strip still carries standing and value.

## Finding F-1 · the Original branch presents authored synthetic material as "Observed · recorded fixture"

**Violated property:** E1.

**Entry and state:** the default first state. Any Harbour subject under Evidence, Cost or Risk on the Original branch, in the map badge, list row, inspector, context strip, kept row and capture.

**What the user reads.** At the Energy terminal the inspector shows three standings for one subject:

- `SURFACE · SYNTHETIC`
- `Formal · fixture design`
- the answer `Observed · recorded fixture / Held at close`, with `data-kind="observed"`

The overview badge and the list show only the last. The word "synthetic" or "simulated" appears in none of the 1,008 Original-branch case answers.

**Causal path.**

- `observation.mjs` `caseContext` returns `kind:'observed'`, label `Observed · recorded fixture` and source `R7 fixture record` whenever the scenario is `original`.
- `navigation.mjs` `observe` computes that outcome at render from a hard-coded `service=360`. Its own comment calls the schedule "a fixture assumption".
- The subjects are declared `basis:'Synthetic'` in `cases.mjs`.
- The catalogue states that the retained runs "are separate from the late-reading exercise", so no retained record of the Original late-reading case exists.

**Discriminating counterexamples.**

1. **Two different standings share one label.** `run0` is a genuinely retained run record from `evidence-v3.3.6.json`. It shows exactly the same `Observed · recorded fixture` as the authored Original timing, so a reader cannot tell a retained record from an authored assumption.
2. **The decision is attached to subjects it is not about.** M2 is the excluded namesake meter. Its Evidence answer is `Observed · recorded fixture · Held at close`. The same happens on ten other Harbour subjects.
3. **A missing value is typed observed.** R7 at 12:05 reads `Observed · recorded fixture · Missing / Value unknown` with `data-kind="observed"`. The gap is in the text; the kind and colour say observed.

**Proof masking.** The Writer's F1 test asserts `kind==='observed'` and `/Observed · recorded fixture/` for Original. The passing test encodes the defect rather than detecting it.

**Mitigation present.** The Places and dataset dialog says "No real-world events are verified". That is one dialog away from the answer. The claim under review is "wherever it answers a question".

**Triage.**

| Field | Assessment |
|---|---|
| Severity | Not assigned. This frame binds no Product severity scale and adopts no Executive baseline profile. |
| Consequence | Material to this stage's purpose. Later stages that reuse `caseContext` or the label inherit the collapse. |
| Cause | Realisation: a classification choice in `observation.mjs`. It is not a requirement or design gap. Confidence high. |
| Blast radius | The Original branch on 18 Harbour subjects across three questions and every representation; and the label shared with the three retained runs. Non-Harbour subjects are unaffected. |
| Workaround | Read the kicker or the dataset dialog. |
| Repair complexity | Appears low and local. |
| Regression risk | Low to moderate. The Writer's tests and the browser script assert the current strings. |
| Promotion | Whether this blocks the next stage is the Executive's and owner's decision. |

## Residuals and unperformed coverage

- **Place-file consistency (not a finding).** `restore` accepts some internally consistent rewrites:
  - an incoming edge swapped for another edge of the same source that leads elsewhere;
  - a free-text arrival label;
  - a capture whose branch and context are both rewritten to Original;
  - a mirror surface with no capture;
  - extra top-level fields.
  
  The Writer declares personal files trusted local state without authenticity guarantees. If place files are ever shared or treated as evidence, this belongs to that owner.
- **Edge-target check.** `checkVisit` verifies that an incoming edge exists on its source but not that it leads to the current subject. Normal use cannot reach this.
- **Not exercised:**
  - `verify.mjs`, `build.mjs` byte-reproducibility and `render.test.jsx` — outside the named commands;
  - my own probes at 390×844;
  - pointer drag and wheel beyond the Writer's script;
  - storage failure paths;
  - the 128-visit and eight-capture bounds in the page;
  - human comprehension.
- **Probe artefacts.** My probes sit in `build_tenants/main/reviewer/`, outside the manifest. One line in `probe2` reports DIFFER because my probe expected the heading "All worlds" on a fresh load; the page's home selects Multiverse. That is a probe error, not a candidate difference.

## Adjacent observations

- **R9 text and behaviour disagree.** R9's summary says its receipt "follows a separate schedule on each branch". The code uses one receipt time (12:06) on all branches, and still labels the unchanged 30 kWh `Hypothetical · Faster` or `Hypothetical · Queued`. This over-qualifies, which is the safe direction.
- **Unreachable coupling.** `readings()` gates every reading on R7's receipt flag. With the fixed times it cannot produce a wrong total.
- **Schedule line.** The meter panel shows "Fixture schedule · 6 min service" at 12:05 from the Receiver standpoint. It is labelled as schedule, not as role knowledge.

## Invalidators

Any of these invalidates the result:

- a change to a manifest entry, the page or the dataset;
- a change to the definition, basis or Project frame;
- a change to the Node, Playwright or Chromium toolchain;
- a change to the claim scope;
- a Product-bound severity scale being adopted;
- place files gaining shared or evidential standing.

## Re-entry

Return to Jim via the Executive. F-1 re-enters at the Writer's realisation under unchanged law. A repair needs its own bounded recheck of the Original-branch standing, including the test assertions that currently encode it. No bug report is written here; this return is the carrier.