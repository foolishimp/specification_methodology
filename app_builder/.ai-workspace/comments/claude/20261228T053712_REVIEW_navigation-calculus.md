# REVIEW · MV-NAV-01 · Multiverse Navigation Lab (navigation-calculus study) · final with environment correction

- **Actor** Claude Fable 5.2, sole assessing Reviewer, same session and scope as my first return. I authored nothing in the subject. Codex is Writer and coordinating Executive. Independence across the two model families is by Jim's selection.
- **Review** MV-NAV-01-QA 20261228T053712. This return completes the checks the first environment blocked and applies them to the existing findings. My technical conclusions are unchanged except where stated.
- **Result** **Falsified** for the claim as a whole. Navigation, placement identity and exact return are supported and now observed in the browser on the pinned page. Findings F1 to F5 are confirmed by execution. F6 is withdrawn as a reproducibility finding: it was an issuer staging error. Human comprehension is indeterminate.
- **Not given** No repair, acceptance, priority, publication, ticket or release judgement.

## Answer for the decision owner

1. **The navigation core does what it claims.** One small set of operations locates an exact appearance, enters nested surfaces, follows relationships across all seven worlds and returns to the exact prior visit. I ran my own journey on the pinned page: terminal, Faster, Inspect, the five-step self cycle, Inspect again, then seven Backs. It restored the same selection, 124% zoom, Cost overlay and hypothetical branch, and one more Back restored the original with focus on the control I had used.
2. **The three forms are shown for one case only.** Time, standpoint and "what if" work on 18 of 740 subjects, all in the Harbour meter case. For every other case the alternatives are sentences inside summaries (F3).
3. **Multiverse is not yet presented through Multiverse.** The lab reader presents itself and Multiverse's existing self-models. The Multiverse product is neither the thing shown nor the thing showing. The README's word "self-description" is accurate.
4. **Two presentations mislead where navigation, case truth and self-view meet.** A hypothetical result appears unmarked at the overview (F1), and the self-view cannot tell a hypothetical visit from the original (F2). Both are now observed on screen.
5. **The saved page reproduces.** With the tenant `tsconfig.json` present, the rebuild is byte-identical to the pin.

## Environment correction and subject integrity

- `review-inputs-complete.sha256` hashes to `f07c35bf…af0025` as stated. All 166 entries verified OK before and after `browser.mjs`.
- `browser.mjs` built page `6be92d63…da5b` and dataset `1cd8b571…a4d5`, both equal to the pins. Both journeys passed at 1440 and 390, with no unexpected request, page error or axe violation at eight checkpoints.
- My probes are `probe1.mjs` to `probe4.mjs` in `build_tenants/main/reviewer/`. They are read-only and all ran. The browser probe opened the restored pinned page (hash confirmed in its output) before the rebuild, at 1440 wide only.
- **Issuer error versus reproducibility.** The first run's page mismatch (`cbeaf94f…`) is attributable to the missing `tsconfig.json`: nothing else differed between the two runs. I did not inspect the mechanism. The page reproduces at a different absolute path with dependencies reached through a symlink, so I found no path sensitivity.
- **Residual, evidence completeness only.** `evidence.json` does not list `build_tenants/main/tsconfig.json` among its sources, although its absence changes the page bytes. It also records no version for four packages embedded in the page; I observed react-dom 18.3.1, scheduler 0.23.2, lucide-react 0.552.0 and the Geist font 5.2.8. I saw no behavioural effect: the journeys passed on both builds.

## Findings

Technical severity is in words; no scale is bound. All are executed unless marked.

### F1 · A hypothetical result is shown unmarked away from the case
- **Reproduce:** Harbour Works, Energy terminal, click **Faster**, click the Multiverse brand, set Overlay with nothing selected.
- **Expected:** the standing of a simulated value is shown where the value is used (INTENT: keep observed, assumed and simulated distinct).
- **Actual (pinned page):** the Harbour Works badge changes as below, with no meter panel and no hypothetical marker on screen. Save place, reload and Resume keep "Approval open" with no marker. The marker appears only after selecting Harbour Works. The List row carries the value and no standing.

| Overlay | Original | After Faster |
|---|---|---|
| Cost | No eligible charge | $6.00 eligible |
| Evidence | Held at close | Eligible · $6.00 |
| Risk | Settlement held | Approval open |

- **Where:** `navigation.mjs` 59–64 and 218–238; `Map.jsx` 266 and 289; `app.jsx` 92–95.
- **Consequence:** after one "what if", the overview reports a simulated eligibility as the state of Harbour Works, under the word "Evidence".
- **Triage:** moderate. Cause is realisation. It affects the overview badge and list row in three overlays, and saved places. Workaround: select a Harbour subject, or press Back. Repair looks small and regression risk low; I have not established either.

### F2 · The self-view cannot tell a hypothetical visit from the original
- **Reproduce:** at Energy terminal choose **Inspect**; go Back, click **Faster**, Inspect again; repeat as Supplier at 12:07.
- **Expected:** README says the reader "takes a snapshot of the preceding visit", so visits with different answers give different self-views.
- **Actual (pinned page):** all three cards read identically: "Energy terminal · Surface Harbour Works · Placement terminal · Via Harbour Works · Spatial map · Cost · 0, 0 · 124% · Depth 1". No meter panel and no marker exist inside the self-view. `capture()` keeps 10 of the visit's 17 fields and drops time, standpoint, branch, inbox completeness and the route.
- **Test gap:** the retained test "inspection records the current visit" asserts subject, zoom and overlay only.
- **Consequence:** when Multiverse shows itself looking at a "what if", it omits the fact that makes the answer hypothetical.
- **Triage:** moderate for the self-presentation claim. Cause is realisation. Blast radius is every Inspect from the 18 clocked subjects. No workaround inside the self-view.

### F3 · Time, standpoint and branch belong to one case, and its rules live in the navigation engine
- **Evidence:**
  - 18 of 740 subjects carry the case clock. Seek and branch are refused at the G7 payable ("Invalid clock or role", "Unavailable trial").
  - `observe`, `readings` and `projection` hard-code subject ids, the $0.20 rate, the service and wait times and the 12:05:00 close. `inspect` hard-codes subject `mirror`.
- **My discriminating example:** a five-subject dataset with unfamiliar ids.
  - Enter, follow, find and up work.
  - On a clocked subject, seek and branch are accepted, but every answer throws at `regional.children`, including the Owner overlay.
  - Inspect throws "Unavailable subject".
- **Correction to my first return:** I had said seek and branch are not subject-independent. More exactly, the transitions accept them and the answer computation fails.
- **Expected:** GOALS says "Keep the interface and engine independent of these subjects" and "The product must work without any one of these examples installed". The study's own `cases.mjs` header says "The examples own their business semantics."
- **Actual:** machine separation holds for the two Harbour applications, whose results are fixed at build. It does not hold for the meter case, whose answers are computed in the reader at view time.
- **Disclosure:** the README says most cases are browsable evidence. The gap is against the deciding question's "one set of operations … answer … across all these subjects".
- **Triage:** significant as a bound on the principal claim; low as a defect of a disclosed first pass. Cause is design scope plus a realisation shortcut.

### F4 · The same model revision is a separate, unlinked subject in each collection
- **Evidence:** 14 model revisions appear in more than one collection, one of them in three. All are content-equal; `workstreams@1` differs only in JSON key order. No relationship joins any pair. The 76 counted models are 61 distinct revisions.
- **Example:** `history/oil-accounts@1/batch`, the README's "one exact ledger target", has a twin `oil-app/oil-accounts@1/batch` in the Oil & power world.
- **Expected:** PRODUCT says "Two applications can share a model revision".
- **Actual:** ids are scoped by source folder, and the conflict check runs only inside the history bundle.
- **Consequence:** a question cannot be carried from Multiverse's proposal into the application that uses the same revision, and the retained counts include the twins.
- **Triage:** moderate for cross-world investigation; low for integrity, since nothing is wrongly merged. Cause is a disclosed design choice.

### F5 · Keep stores the subject, while the reader describes it as an exact address
- **Reproduce:** Find `regional`, select "R7 · audit", Keep. Select "R7 · terminal". From the overview open Kept subjects and choose Reading R7.
- **Expected:** return to Regional energy; the registered rule reads "Keep an exact address for another visit."
- **Actual (pinned page):** the other appearance already shows as kept, and the revisit lands at Harbour Works, Supply, West substation, West meter.
- **Wider point (source reading):** the six self-description parts and the 15 rule texts are authored prose. Only operation names and file hashes are derived from the implementation.
- **Triage:** low to moderate. Cause is realisation. Workaround: use Back.

### F6 · Withdrawn
The page mismatch was a staging error by the issuer. The only remainder is the evidence-completeness residual above.

## What is demonstrated

- **Exact return.** All 931 relationships follow and return to a deep-equal state (retained test, passed). My own journey returned exactly at reducer level and on the pinned page, including focus.
- **Self-view by keyboard.** Enter Multiverse, enter Inside this canvas, follow Canvas renderer to Working applications, Alt+Left returns to the originating link.
- **Placement identity.** Two appearances of R7 move independently; the shared substation keeps one interior across two entrances.
- **No future knowledge.** No receipt at 12:05, late receipt at 12:07, original hold preserved. Regional total is 60 kWh after both receipts, not 90 or 30.
- **Case truth where I checked against USE_CASES and TRADE.** G7, measures, oil cutoff, Shipment 42, two promises, futures and liquidity, and FX all match. All nine USE_CASES sections and the four first-class subjects are present.
- **Three forms, once.** Harbour's planned calculation ($6.00), the case at close (held) and the faster handover ($6.00 eligible) are reachable. They are joined by two links and are not offered as a lens.

## Untested

- Whether a person comprehends anything: no unaided modeller, and no map-versus-list comparison.
- My own probes at 390 wide, by pointer wheel, or with reduced motion.
- The Multiverse product presenting itself; a second dataset through the page.
- The 12:05:00 against 12:05:01 boundary through a case.
- `check-references` on the study's two pages: not a granted command.

## Source-first record

Derived from the Product, requirements, design and Method before I opened the candidate, and unchanged from my first return.

1. A claim names its subject, property and falsifier; presence and counts do not substitute.
2. Back restores a visit and is distinct from undo, rewind and branch.
3. Design, case and trial stay distinct, as do observed, assumed and simulated.
4. Case numbers match their owning case and are not shared across cases.
5. Moving work to a machine confers no approval.
6. Multiverse is a first-class subject through the same interfaces, with no self-hosting claim.
7. Interface and engine are independent of the subjects.
8. A compression that loses an observable difference fails.
9. Scripted checks are separate from human observation.

For the Method's Claims section I relied on its opening paragraphs.

## Subject, basis, scope

- **Definition** `urn:stdo:product-definition:stdo-app-builder`, `stdo://releases/v3.3.6/`, manifest `1ba01845…33eba`, verified in the first pass.
- **Subject** snapshot at baseline `26f86e6c…`, 14 study files, pinned page `6be92d63…` and dataset file `b3e2de35…`, plus `tsconfig.json` `f7737c0a…`. Evidence file `16f63623…`.
- **Exclusions** production, authorisation infrastructure, self-hosting, the earlier strategy review, B-009, T-038 and any Product adoption.

## Adjacent observations

- The Reviewer standpoint equals Receiver in every time and branch.
- Back after entering a placement other than the selected one returns with the entered placement selected.
- A private place file is accepted with an incoming-route label that names no relationship, or with an altered self snapshot. This is display only and outside the declared threat model.
- "Original hold preserved" also appears in the Queued hypothetical branch.
- Study-authored links render the same as links owned by source models (source reading).
- The 128-visit trail limit is disclosed; older origins drop without notice.

## Residuals, uncertainty, invalidation, re-entry

- **Residual:** `evidence.json` omits `tsconfig.json` and four embedded package versions.
- **Uncertainty:** the cause of the first mismatch is inferred from the single staged difference.
- **Invalidators:** any change to the 14 study files, `tsconfig.json`, the page or dataset pins; a different basis; a bound severity scale; a different definition of the three forms from Jim; different installed dependencies.
- **Re-entry:** to the Executive for Jim. F1, F2 and F5 sit with realisation; F3 and F4 with the study's design scope; the residual with evidence. No bug report was created.