# Stage · Independent review of the Multiverse PoC audit, first closed cut (B, D, E, F, catalogue, checks)

`cb591e620c105b8159be40a514aafcbf82544ca50b43e024225a142764ca3359  INPUTS.sha256` (preserved as given; I had no shell to recompute it)

## Result

**Acceptable as an exploratory register; the three candidate groupings are not yet fit to formalise.** Row statuses, limits and refuted rows are honest, and it claims no conformance or adoption. The observer design is `indeterminate`: supported as a hypothesis to test, with the combined case correctly held open (`README.md:3`, `checks.md:48`). Paths below are relative to the audit folder unless rooted.

## Findings

**1 · Severity 2 · P15 conflates transfer with selection.** Its contract covers split, pin and link inside one HUD (`catalogue.json:568`). Rows tagged P15 include:
- a file crossing between clients, where "neither connection shared a selection" (`02-authoring.json:2069-2082`);
- separate grants per profile (`02-authoring.json:2200-2212`);
- reader-count invariance with no HUD at all (`04-canvas.json:662-675`).

The basis names only Play, the HUD and Harbour (`catalogue.json:567`). Export, consent and recipient return have no term.

**2 · Severity 2 · P09 conflates export filtering with a read at cutoff.** The contract requires observer, question, grant and cutoff (`catalogue.json:447`). Four tagged rows are draft exclusion at export or copy, with no cutoff or branch (`02-authoring.json:411-423`, `556-568`, `1441-1454`, `2053-2065`). Its run evidence is all one-world, outside this cut.

**3 · Severity 3 · P18 groups caps with scheduling.**
- Tagged rows are a cache miss, a history cap and a pin ceiling (`02-authoring.json:282-293`, `1357-1368`; `05-navigation.json:2013-2026`).
- The probe figures 850 and 1,102 ms are requirement arithmetic (`specification/requirements/TRADE.md:53,60`). Line 56 says no estimate establishes performance.
- The only schedule row is partial (`06-self-build.json:130-132`).
- One-world disclaims a general scheduler (`build_tenants/main/studies/one-world/README.md:69`).

**4 · Severity 3 · M13 states transfer as law; contrary runs are missing from its basis.**
- `catalogue.json:279` says "Transfer the question and comparison protocol".
- The source holds general transfer indeterminate (`build_tenants/main/studies/self-build/04-effects/README.md:36`).
- qa3 found one lab receiver and closed machine sets (`build_tenants/main/studies/self-build/reviews/qa3/review.md:13-17`).
- Meter-logic transfer is `refuted` in the register (`04-canvas.json:1351-1353`).
- `README.md:36` is worded accurately. `README.md:17` omits that navigation 1 was "Falsified for the claim as a whole" (`.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md:5`).

**5 · Severity 3 · Observer evidence is disjoint.**
- Harbour readers share one local grant with "no multi-tenant visibility model" (`build_tenants/main/studies/world-canvas/trial/README.md:78`).
- The HUD study is one person on fixed data (`build_tenants/main/studies/viewport-history/README.md:62`).
- T-025 profiles are scripted restarts (`.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:103`).
- No run backs the principal, observer and role distinctions in `README.md:26`. `catalogue.json:206` merges Harbour reader panes with HUD panes.

**6 · Severity 4 · Writer-authored proposals sit as PoC rows.** `05-navigation.json:2190-2198` cites `.ai-workspace/sprints/SPRINT-040-viewport-history.md:13`, which scopes "One user". `06-self-build.json:1579-1586` is a "proposed grouping". Mark both as audit-authored.

**7 · Severity 4 · Two observations hold by construction or cite instructions.**
- `05-navigation.json:2171-2177` records "issued no command, granted no access", but the sprint excludes commands and permissions (`SPRINT-040:14`). B-009-F1 named this defect (`.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md:191-193`).
- `README.md:16` cites Project Play "kept B in place" to try-it steps (`build_tenants/main/studies/project-play/README.md:13-21`), not the result rows (36-43).

**8 · Severity 4 · P06 hides a positive run.** The basis says queue "remains a proposed use" (`catalogue.json:386`). The register observed 56 inspection queues (`02-authoring.json:1236-1250`). Separate inspection queues from action dispatch.

## Challenge criteria

| Predicate | Result |
|---|---|
| Planned work not listed as run (T-012 rows rest on a dated account) | `satisfied` |
| Historical report distinguished from fresh reproduction (`checks.md:13,19`) | `satisfied` |
| No merging by shared name (C1, C2) | `falsified` for P09, P15, P18 |
| Closest manifest match challenged (C3) | `satisfied` for candidates |
| Record-family gaps preserved (`README.md:46-52`) | `satisfied` |

## Sampled and confirmed

- Harbour: zero, one and three readers; 3 calls, 54 steps; 4,009 centres.
- 55 traces and 244 steps; 25 trials and 245 transitions.
- Duration vectors `[1,7,24]` and `[25,7,0]`.
- Five Tabs on `ca07ef92` against six on `ed2828d2afb4`.
- The 1.1875 px falsification.
- Revocation blocking withdrawal.
- Manifest line counts 445, 432, 436, 447 and 24; 12 STDO 4 pins.

## Residuals

- I executed nothing; `checks.md` reruns are unreproduced.
- Unassessed: families A and C, the five-way comparison, `audit.md`, `features.csv`, the explorer, lab and ZIP counts in `coverage.md:104-105`, and human use. `features.txt` served as index only.
- I authored three reviews the subject cites (qa3, navigation 1, T-040 recheck). My agreement with those rows adds no independent evidence.
- Severities use your 1–5 scale; no Product scale exists.

## Inspected

Nine tool rounds.
- **Read fully:** `README.md`, `checks.md`, `coverage.md`, `catalogue.json`, `06-self-build.json`.
- **Sampled:** the other three JSON files.
- **Primaries:** Harbour trial, self-build 03 and 04, qa3, one-world and its review, platform return, viewport-history, Project Play, sidecar, TRADE, and tickets T-012, T-022, T-025, T-037, T-040 and B-009.

No repair, priority or disposition is made.
