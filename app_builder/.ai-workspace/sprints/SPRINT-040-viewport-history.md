# SPRINT-040 · Recover independent views

- id — SPRINT-040
- title — Recover independent views
- status — closed
- freeze — 2026-12-29T01:46:06Z. Iteration stopped when the technical question was answered. Review and evidence reconciliation only. HTML SHA-256 `eaf66a0688ad3500dd6b72ee4f9795f119f4d929ee171046031648bfe6a0d9de`.
- opened_at — 2026-12-29T01:21:46Z
- updated_at — 2026-12-29T01:49:44Z
- included_tickets — [T-040](../tickets/completed/T-040-viewport-history.md) only
- authority_refs — Jim’s T-040 grant, [Intent](../../specification/INTENT.md), [One world, many views](../../specification/PRODUCT.md#one-world-many-views), [REQ-UX-001](../../specification/requirements/UX.md), [interaction cases](../../contracts/ux/REVIEW.md), ticket design and basis, [PoC guide](../../contracts/POC.md). Apply installed SPEC_METHOD Sprint execution boundary, TICKETS Sprint rules and UX sprint compliance escrow.
- goal — Can someone recover an unplanned comparison after exploring further? Expect exact recovery with zero required saves or names and no lost later events.
- expected_change_classes — T-040 local `realization_refactor` only. Stop and return any governing change to its owner for standalone triage and re-entry.
- scope — One disposable variant V1 under `build_tenants/main/studies/viewport-history/` with new offline output in `build_tenants/main/dist/multiverse-lab/viewport-history/`. One user, isolated local browser profile, fixed packaged data and private temporary copies.
- excluded_boundaries — Preserve prior work and all inputs. No model writes, domain commands, restored permissions, external systems, live Builder, production generation, commits, publication or deployment. No changes to Product, design, public formats, runtime contracts, provenance, evidence or closure rules.
- deferred_compliance — None. No UX exemption.

## Read-only baseline

Paths below start at `build_tenants/main/`. Verify SHA-256 before use. For the source set, hash the concatenated UTF-8 lines `<lowercase file SHA-256>  <basename>` with two spaces and LF, sorted by basename.

| Input | SHA-256 |
|---|---|
| `studies/navigation-calculus-5/` all 41 top-level .jsx, .mjs and .css files | `649542b1ee9be827a1b20386b02dd27fec758927b1d444b3aeb1d6bc4eaa0ecd` |
| `dist/multiverse-lab/self-build/world/dataset.json` | `3e11d404ecaeda4a3d09c479997eceaef50c286116c51e32abbc4fdefad39422` |
| `dist/multiverse-lab/self-build/world/index.html` | `52db0a64006d784d35ae424f70d176a92f4ec0a573344760e6bb00096afbfccc` |
| `dist/multiverse-lab/one-world/index.html` | `1171607a0ada15a61bdb549175a77ff298bd549a729c5d88151bc7ff1d4b2292` |

V1 uses the unchanged navigation source and packaged dataset. [Play](../../build_tenants/main/studies/one-world-play/README.md) offers A/B inspection and manual arrangement reopen paused with fresh access required. [Navigation](../../build_tenants/main/studies/navigation-calculus-5/README.md) has one map, automatic HUD preferences and manual named instrument layouts separate from saved visits. Compare interaction steps on each fixture, marking unavailable steps and data differences.

## Proof and closure

- proof_surface — Walk each once. Arrange two contrasting views, change one, resize, move on, recover the earlier arrangement and revisit the later one. Count manual saves, names, events and state differences. For V1 split at selection from one to four simultaneous native canvases, nest horizontal and vertical splits, drag both borders and close panes. Compare tree, ratios, active pane and each instance’s path, Back, focus, camera, representation, visible selection, overlay and available local case/time. Exercise Back after restore.
- Verify one categorised whole workspace per meaningful action, one per drag or zoom burst. Recall appends without truncation. Pin current or historical state unnamed, name later, recall, unpin and check offline reload and reopen. Check keyboard, reduced motion and ordered text. Challenge a fifth pane, cancelled gestures, damaged history and denied storage. Require safe recovery or visible limits. Cross-pane drift, lost events, forced saving, false persistence or any domain effect defeats the relevant claim.
- Retain local browser positive and negative evidence, state and effect traces, commands, versions, hashes, timings and gaps in the study. Record each iteration here. Separate observations, interpretation and human decisions. Require independent Fable 5.2 QA on the frozen subject without self-repair.
- closure_trigger — Freeze at the first of 60 minutes from opening, answered question, unsafe uncertainty, revoked authority or boundary drift.
- closure_law — Enter `closing`, compare once, review every row and changed surface under TICKETS Close review. Record keep, revise or discard with reasons and limits. Return to T-040. Recheck any reuse against current main separately.
- paydown_policy — Classify each item as accepted within scope, local_paydown, design_reframe, requirement_reprice, product_reprice or remove. Account for each debt as accepted, ticketed, repriced or removed with authority, owner, destination and next action.
- non_closure_conditions — Missing durable proof or QA, unresolved findings, unclassified work, missing follow-ups or unaccounted profiles, processes, ports, temporary copies, dependencies or outputs. Supersede a wrong boundary with a linked replacement.

## Iterations

| UTC and ID | Variant and inputs | Delta | Evidence and counterexamples | Close classification |
|---|---|---|---|---|
| 01:19:09 E | Brief and UX | [Source-first expectations](../../build_tenants/main/studies/viewport-history/reviews/expectations/review.md) before candidate exposure | Returned 01:19:33 | accepted |
| 01:21:46 A | Pinned inputs above | Admit T-040 | One private variant | accepted |
| 01:23:52 B | Exact one-world and self-build HTML above | [Operator walk](../../build_tenants/main/studies/viewport-history/baseline/README.md) to 01:23:54 | T-039 saved HUD and view separately, listed both after reload, recall untested. Play A held 17:00 while B reached 17:32. Drag left both widths unchanged. Manual reopen matched sampled fields only | accepted |
| 01:26:45 V1 | Navigation and dataset above | Native panes, splits, history and pins | Separate scratch runs below. Restored List selection initially offscreen, corrected by pane Writer | accepted |
| 01:29:22 Q | [Frozen interaction inputs](../../build_tenants/main/studies/viewport-history/reviews/interaction/inputs.sha256) | [Read-only review](../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md) to 01:32:51 | F1–F5 from source and tests. No reviewer execution or repair | accepted |
| 01:32:20 V1a | V1 opening and disclosure | Operator diagnostic and independently Fable F2 found first close lost the opening pair. Seed one opening event. Align F1 disclosure with the still-active assertion | Five regression failures before opening repair, 14 tests passed after. Operator recheck below | accepted |

### Direct work through this checkpoint

29 December 2026 UTC. Times are reported assignment/start, first runnable or stated proxy, and return. Overlapping Writer intervals span 14m13s from first intake to guide return. These are elapsed observations, not human hours. The sprint clock starts at admission. Each row describes its own private run under `studies/viewport-history/`.

| Assignment | Start | First | Return | Effect and limit |
|---|---|---|---|---|
| Intake | 01:19:40 | — | 01:22:14 | Ticket and sprint only |
| Engine | 01:20:40 | 01:24:34 | 01:30:17 | history.mjs and history.test.mjs, 12 tests passed, browser blocked |
| Shell | 01:20:58 | 01:26:45 | 01:32:29 | app.jsx and shell.css, 46 steps, 37 events in single-process Chromium |
| Panes | 01:21:15 | 01:27:14 | 01:32:34 | Pane.jsx and pane.css, first render then integrated build 01:27:27. Four panes reloaded, five isolated gesture checks |
| Pack | 01:21:26 | 01:22:31 | 01:22:53 | build.mjs, scratch build 01:22:40 with probe entry, identical loose and archived data builds |
| Exercise | 01:22:38 | 01:27:55 | 01:31:07 | browser.mjs, first pass 01:28:33, expanded pass 01:30:49, 37 events, seven scratch sessions |
| Gestures | 01:24:53 | 01:26:23 | 01:27:08 | gestures.mjs syntax, preview 01:26:46, Chromium blocked for this Writer. Preserved baseline files |
| Opening | 01:31:25 | 01:32:20 | 01:32:32 | Engine and tests, opening survives immediate close without duplicate reload writes |
| Opening test | 01:31:51 | 01:32:38 | 01:33:02 | browser.mjs, opening → close → pair → single, pass 01:32:59 |
| Guide | 01:32:13 | 01:32:53 | 01:33:53 | README.md, scratch build, links and 14 tests, no browser run |

Anthropic Claude Fable 5.2 reviewed across OpenAI Codex Writers under a separate direct read-only grant to challenge recoverability and effect boundaries. The first two review folders retain original reports and receipts. Interaction inputs and context hashes identify the interim snapshot for reconstruction. No prompts or session transcripts retained here.

### Interim automated comparison

Operator `pre5.json` (temporary, outside the study), 01:32:47–01:32:57 UTC. HTML SHA-256 `39473c1816cd902c68de2af24380b758ac757956cde6eab0836cd706dea6a167`. Seven offline Chromium sessions including fresh process restart passed with 40 events across five categories, matching reload and restart digests and no unexpected activity. F1 checked personal disclosure and F2 restored the opening pair after first close. T-039 used one HUD save and name, Play one arrangement save and no name, V1 neither. The first baseline drag alone cannot exclude other resize paths.

Repeat from `build_tenants/main` with `s=studies/viewport-history` and a fresh private output directory in `$out`. Run `node --test "$s/history.test.mjs"`, `node "$s/build.mjs" "$out"`, `node "$s/browser.mjs" "$out"` and `node "$s/gestures.mjs" "$out/index.html"`. Bind new results to their own hashes. At this checkpoint the team kept F3 recovery from session-only mode, F4 loss of the triggering write or burst and F5 shared eviction and last-copy unpin open for repair and final independent assessment. Physical trackpad behaviour, human benefit and adoption remain unassessed.

## Close review

On 29 December 2026 the Executive authorized **keep as research evidence** for T-040 alone. The technical comparison answered the question in 24m20s from admission to freeze. All iteration classifications cover the observations and retained research materials only. Earlier failed states remain counterexamples. The first ten Writer rows above are accepted within E through V1a for their stated scope. The table below continues that record in UTC. First means first runnable or the named check.

| Work | Start | First | Return | Surface and result | Classification |
|---|---|---|---|---|---|
| Durable | 01:33:52 | 01:37:05 | 01:38:58 | History engine and tests, F3–F5, 18 passed. Occupied backup still blocked recovery | accepted |
| Recovery UI | 01:34:09 | 01:35:25 | 01:35:34 | Shell and CSS, warning, recovery and last-copy confirmation. Engine integration followed | accepted |
| Finder | 01:34:39 | 01:35:30 | 01:36:24 | Pane and guide, ambiguous Enter focuses a choice without navigating | accepted |
| Limits | 01:34:49 | 01:36:43 | 01:37:42 | Recovery script, launch blocked here, operator ran it below | accepted |
| Checkpoint | 01:35:22 | 01:36:39 written | 01:37:01 | Ticket and sprint interim results | accepted |
| Integrated QA | 01:39:42 | — | 01:42:35 | [Fable review](../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md) of [first candidate](../../build_tenants/main/studies/viewport-history/reviews/integrated/README.md) | accepted |
| Delivery | 01:40:05 | 01:40:49 | 01:41:14 | Private HTML, reports, captures and guide, 24 inputs | accepted |
| R1 | 01:43:24 | 01:43:51 | 01:44:17 | Engine and tests, 21 passed at 01:44:09, simulated storage | accepted |
| R2 | 01:43:36 | 01:44:39 | 01:45:31 | Shell and recovery script, reproduced first-down write then checked repair in single-process Chromium | accepted |
| Archive | 01:43:51 | 01:44:27 checked | 01:44:57 | Integrated archive and both guides | accepted |
| Final QA | 01:46:06 | — | 01:47:10 | [Targeted Fable recheck](../../build_tenants/main/studies/viewport-history/reviews/recheck/review.md), source and evidence only | accepted |
| Replacement | 01:46:30 | 01:47:16 | 01:47:59 | Rebuild, same preview path at 01:47:30, evidence and guide | accepted |
| Records | 01:47:06 | 01:47:33 closing | see updated_at | Medium effort, two records, verified review and replay copies | accepted |

### Comparison and replay

The operator ran the first integrated candidate at 01:39:19–01:39:37 and directly from the preview at 01:40:50–01:41:08. Browser, gesture and recovery passes did not exercise the later R1/R2 counterexamples. The [archive](../../build_tenants/main/studies/viewport-history/reviews/integrated/subject.zip) preserves all 24 originals including HTML `85217b18fcf6b187fcce2c11d07ed30caa2dd2c647295077e52b4b73e4549305`, captures and 18 history and 57 native passes.

For the frozen digest above the operator reported a quota fault retry at 01:45:03 with one identical backup and three panes. [Staged evidence and repeat commands](../../build_tenants/main/studies/viewport-history/evidence/README.md) cover 01:45:41–01:46:01, 21 history and 57 native passes. A repeat build at 01:46:07 with the loose dataset absent matched using the retained T-039 ZIP and tenant dependencies including world-canvas.

At 01:47:31–01:47:50 the operator ran the three browser scripts directly against delivered HTML without extra flags, offline in Chromium 145.0.7632.6 with Node 24.7.0. Worker launch failures are superseded for these cases only.

- [Browser](../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json) — seven sessions, 49 steps, no unexpected activity. T-039 saved and named a HUD once. Recall kept G7 and Back recovered regional. Play saved once without naming, reopened paused with fresh access required and needed manual time selection. V1 required neither operation. Different fixtures and one baseline drag leave relative ease and other resize paths unknown.
- V1 retained 20 Layout, 10 Navigation, four Representation, two Investigation and four Simulation events. Recall of 20 appended 34, Back worked at 35 and recall of 33 appended 36 with the same four-pane state as 33. Earlier and current pins worked unnamed with optional later naming and removal. Both runs matched reload to restart internally. Timestamp differences preclude comparing their digests directly.
- [Gestures](../../build_tenants/main/studies/viewport-history/evidence/delivered/gestures.json) — five successive events for drag, pan, wheel zoom and two simulated gesture directions. [Recovery](../../build_tenants/main/studies/viewport-history/evidence/delivered/recovery.json) — three downs then release produced one 56% layout. Escape and blur cancelled. Two exact backups survived. After 84 actions, 80 events included eight layouts. Last-copy cancellation and removal passed with zero errors or external requests.
- Both review receipts matched their reports and manifests. All 24 ZIP members and [24 live inputs](../../build_tenants/main/studies/viewport-history/reviews/recheck/inputs.sha256) verified. Run `shasum -a 256 -c build_tenants/main/studies/viewport-history/reviews/recheck/inputs.sha256` from app_builder. Context hashes describe the pre-close records. Only browser JSON embeds the build hash among the three reports. The operator bound the other two to the same run.

### Debt and limits

Under the Executive’s T-040 grant the study Writers removed these defects locally. Their destination is the frozen study and its tests. Retain the regressions with the evidence. No paydown or repricing remains for this question.

- **Removed** — offscreen List selection, ambiguous Finder navigation, F1 severity 2 disclosure mismatch and F2 severity 3 missing opening workspace. The final walk checks disclosure, opening and Back. Recovery checks ambiguous selection.
- **Removed** — F4 severity 4 warning now includes the triggering change and later session changes. F5 severity 4 now protects eight recent layouts and confirms last-copy removal. Integrated QA confirmed F1, F2, F4 and F5.
- **Removed** — F3 severity 3 originally had no recovery exit. The first repair worked once. R1 severity 4 now skips occupied different backups and reuses verified identical bytes. R2 severity 4 now waits for keyup. Final independent review found both repaired and no new material counterexample.
- **Accepted limits** — Executive, private study only. Severity 5 residuals include reload after failed recovery with loss of session changes, accumulating backups that may require manual storage clearance, and separate taps that can fill protected slots. Denied storage stays session-only. No worst-case quota, concurrent writer or other browser guarantee. Burst titles follow the last sample. Active pane differs from DOM focus. Keyboard, ordered text and reduced motion coverage stops at scripted cases. No hardware, live data or human test.

The operator accounted for the preview, study, archives and reports as retained private research. Tests removed disposable profiles. No lasting test process or temporary URL is needed. No new ports, dependencies or worktrees. Prior inputs, installation, user profiles and Git index stayed untouched. The operator owns removal of isolated scratch copies and logs after record verification. No outstanding compliance deferral or required follow-up. Jim may try the [walkthrough](../../build_tenants/main/studies/viewport-history/README.md) now. Benefit, UX approval and adoption remain his decisions. Recheck any proposed reuse against current main under separate authority.
