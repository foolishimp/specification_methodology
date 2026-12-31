<a id="top"></a>
# Multiverse proofs of concept

[Executive synthesis](README.md) · [Explore offline](index.html) · [Comparison](comparison.md) · [Checks](checks.md) · [Feature CSV](features.csv) · [Source hashes](sources.sha256)

**84 study entries · 770 feature rows · 303 cited files**

**Design question**  Can independent observers use the same models, keep a personal display (HUD) and inspect event history across multiple instances without changing the shared run?

[Observer knowledge](#M06) · [Personal HUDs](#M10) · [Event history](#P08) · [Machine instances](#M04) · [Independent views](#P15)

The 84 study entries group related work. The run count cannot be inferred from this total. 82 entries include at least one observed row. C24 (World model layers and two-desk close) is an implemented discussion page with no recorded interaction result. D07 (Bounded reads in the authoring editor) is a proposal to integrate bounded reads into the editor.

Features are evidence rows. Several rows can describe the same capability, and a row can carry several tags. Counts measure neither unique abstractions nor readiness.

The groupings and tests are proposals for discussion. A tag records relevance, including counterevidence. It confers no adoption or qualification.

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="guide"></a>
## Reading guide

### Evidence status

- **Observed** — A retained result or documented run shows the behaviour. This includes tested refusals.
- **Partial** — The evidence covers part of the claim or gives mixed results. Check the limit.
- **Implemented** — Code or tests exist without a preserved result for this claim.
- **Proposal** — A proposed behaviour awaits a run.
- **Refuted** — A concrete failure or later finding overturns the claim.

Of 624 observed rows, 223 cite only Markdown. The observed category includes reported results. See checks.md for the targeted checks the Executive independently reran for this audit.

### Citation type

Citation type groups each row by file extension alone. “Markdown sources only” means every reference ends in .md before the line number. “Also cites other files” means at least one file has another extension. It could be code, a fixture or configuration. Neither label grades the evidence. Check the claim and the limits of its sources.

### Pattern standing

- **Reuse** — Direct match to a proposed manifest or UX entry.
- **Composition** — Combination or specialisation of existing entries.
- **Candidate** — Possible extension to challenge with a new test.

Each feature links to the proposed model and pattern registers. Tags appear in order of relevance. Each register links back to the individual rows.

Links open local sources. Use the printed line number if your viewer ignores line anchors. The hashes identify the cited bytes. They cannot establish what a run proved.

<a id="map"></a>
## Journey through the studies

The six families group related questions. They can overlap in time. T-039 preceded T-040. Ticket links record scope and do not imply a successful run.

| Family | Studies | Rows | Evidence |
|---|---:|---:|---|
| [A · Foundations](#A) | 19 | 126 | 110 observed · 8 partial · 3 proposal · 5 refuted |
| [B · Authoring and review](#B) | 20 | 123 | 107 observed · 2 partial · 2 implemented · 7 proposal · 5 refuted |
| [C · Play and one world](#C) | 24 | 195 | 160 observed · 2 partial · 11 implemented · 8 proposal · 14 refuted |
| [D · Canvas and first navigation](#D) | 9 | 107 | 84 observed · 6 partial · 2 implemented · 4 proposal · 11 refuted |
| [E · Navigation and viewport history](#E) | 4 | 116 | 85 observed · 6 partial · 5 implemented · 2 proposal · 18 refuted |
| [F · Multiverse builds Multiverse](#F) | 8 | 103 | 78 observed · 10 partial · 5 implemented · 2 proposal · 8 refuted |
| **All** | 84 | 770 | 624 observed · 34 partial · 25 implemented · 26 proposal · 61 refuted |

<a id="A"></a>
### A · Foundations

- [A01 · Builder induction and private G7 intake](#A01) (6 rows) — Could the prototype enter managed work or submit a confirmed test request?
- [A02 · G7 payable and interrupted decisions](#A02) (11 rows) — Which evidence, capacity and reviewer choices change the simulated payable or stop review?
- [A03 · Cards, stack and Explorer](#A03) (8 rows) — Could different readings of G7 retain the current working context?
- [A04 · G7 authoring canvas](#A04) (6 rows) — Can an author combine selected outputs without changing the sources?
- [A05 · World editor and pinned applications](#A05) (11 rows) — Can one editor author different measures and keep an earlier calculation reproducible?
- [A06 · Projects and the STDO investigation](#A06) (12 rows) — Can a modeller trace authority across models and resume at the evidence?
- [A07 · Transfer and missing-source recovery](#A07) (7 rows) — Could unfamiliar models expose false agreement or a lost return target?
- [A08 · Question-led starters](#A08) (4 rows) — Can a fresh investigation reuse only the sources belonging to its copy?
- [A09 · Trail jumps](#A09) (3 rows) — Can a user jump to an earlier occurrence and continue Back?
- [A10 · Feedback in context](#A10) (4 rows) — Can a note stay attached to the original item while the author moves?
- [A11 · Replay a recorded trail](#A11) (5 rows) — Can Play reconstruct visits and enumerate alternatives without redoing work?
- [A12 · Try another route](#A12) (4 rows) — Can a person leave the recorded path and recover its ending?
- [A13 · Compare and annotate routes](#A13) (3 rows) — Can comparison retain the earliest divergence after the paths meet again?
- [A14 · Trace the build chain](#A14) (7 rows) — Does following a Save explanation actually write the project?
- [A15 · Upgrade pinned publications](#A15) (6 rows) — Can new starters use a later Method while older projects keep their evidence?
- [A16 · Two constructions through one interface](#A16) (6 rows) — Can the same navigation and source checks handle a different domain?
- [A17 · Shipment 42 investigation](#A17) (8 rows) — What could each observer know about delivery, energy, stock and the proposed ledger?
- [A18 · Editable oil P\&L](#A18) (8 rows) — Can an author change an oil assumption and still rerun the saved original?
- [A19 · Construction, record and temporary trial](#A19) (7 rows) — Can a design bind a case and vary inputs without absorbing transaction history?

<a id="B"></a>
### B · Authoring and review

- [B01 · Frozen seed and private intake](#B01) (9 rows) — Could the Executive turn a request into a reproducible proposal and inspect intake?
- [B02 · Embedded review and host fallback](#B02) (7 rows) — Could the same proposal work inside a host and on its own?
- [B03 · Portable correction history](#B03) (7 rows) — Could someone reopen competing edits after a restart?
- [B04 · Review map and return](#B04) (3 rows) — Can a modeller inspect a source without redirecting feedback?
- [B05 · Several applications in one project](#B05) (7 rows) — Can histories share sources and still change independently?
- [B06 · Requirement to proposed flow](#B06) (4 rows) — Can an empty request acquire reviewable steps without losing its questions?
- [B07 · Multiverse models its next change](#B07) (6 rows) — Could the kit develop and challenge its own proposed upgrade?
- [B08 · The way back](#B08) (4 rows) — Can a destination identify which route to restore?
- [B09 · Replay and recovery counterexamples](#B09) (5 rows) — What state must a replay preserve to distinguish two histories?
- [B10 · Executable inspection policy](#B10) (5 rows) — Which part of a no dispatch claim can a rule establish?
- [B11 · Contextual Select and Inspect](#B11) (3 rows) — Would pointer, keyboard and conversation act on the same choice?
- [B12 · Trace an inspection](#B12) (10 rows) — Can a reader plan, replay and branch a visit without issuing work?
- [B13 · Share a navigation log](#B13) (8 rows) — Can a reader show where a visit went wrong after leaving Trace?
- [B14 · Paired evidence beside a conversation](#B14) (5 rows) — Can a delayed citation still refer to A while the modeller explores B?
- [B15 · Workspace in browser and panel](#B15) (7 rows) — Can both surfaces start from Projects and exchange a selected item?
- [B16 · Sidecar calculus comparison](#B16) (5 rows) — Which message sequences share a form across five subjects?
- [B17 · Private Trace after restart](#B17) (8 rows) — Can two observers resume distinct places over identical project bytes?
- [B18 · Named views in model projects](#B18) (7 rows) — What can a second observer receive without the first person’s private state?
- [B19 · Application Trace view exchange](#B19) (5 rows) — Can a recipient visit one named perspective while retaining their own route?
- [B20 · Private bookmarks and appearance](#B20) (8 rows) — Can an observer separately forget a resume point, a bookmark and a display choice?

<a id="C"></a>
### C · Play and one world

- [C01 · Builder queue and cameras](#C01) (6 rows) — What frees B and what survives a camera change?
- [C02 · Shipment and G7 recovery](#C02) (9 rows) — Can a player distinguish delayed evidence from a stopped handover?
- [C03 · Trace B and change the setup](#C03) (7 rows) — Can a player follow the cause, change an assumption and return?
- [C04 · Standalone Play capabilities](#C04) (5 rows) — Can replay and presentation change independently of scheduling?
- [C05 · Private player and narrow panel](#C05) (6 rows) — Can repeated visits and small layouts preserve the trial?
- [C06 · Visibility prediction](#C06) (5 rows) — When can a reviewer prove a prediction wrong?
- [C07 · G7 stack comparison](#C07) (10 rows) — How do resource limits and weights affect the same batch?
- [C08 · Failed worker map](#C08) (12 rows) — Can the player diagnose a missed deadline on the floor?
- [C09 · Trade lifecycles and category time](#C09) (5 rows) — What held up a close and what was knowable then?
- [C10 · Shared examples and adapter checks](#C10) (7 rows) — Could independent implementations pass without doing the work?
- [C11 · One-world v3 contract](#C11) (6 rows) — Do the checks distinguish recorded decisions from guesses?
- [C12 · Provider and calculation bindings](#C12) (6 rows) — Can users inspect a provider without a consumer and count real work?
- [C13 · Branch owner and replay](#C13) (6 rows) — Which facts survive restart, corrections and forks?
- [C14 · Delay diagnosis](#C14) (4 rows) — How far can an explanation follow permitted evidence?
- [C15 · Independent readers](#C15) (4 rows) — Can a reader lose contact or change authority without changing history?
- [C16 · Linked visit state](#C16) (5 rows) — Which coordinates follow another visit and which stay local?
- [C17 · Views of one subject](#C17) (5 rows) — Can several renderings retain the same authorised meaning?
- [C18 · One-world headless integration](#C18) (13 rows) — Can multiple readers explain the same decisions without changing the owner log?
- [C19 · Independent QA and supplemental controls](#C19) (10 rows) — Did the proof actually challenge each adapter and the consumer?
- [C20 · One-world Play and A/B visits](#C20) (16 rows) — Can a player hold the original decision while investigating another perspective or trial?
- [C21 · Play UX consistency](#C21) (5 rows) — Did the revised controls and themes preserve the original evidence?
- [C22 · Project Play and selected-event return](#C22) (8 rows) — Can the same selection rule follow a permitted event or catalogue reference and return exactly?
- [C23 · Induct STDO Builder as an application](#C23) (22 rows) — Can a reader trace why a ticket waits from a proposed application to exact model evidence?
- [C24 · World model layers and two-desk close](#C24) (13 rows) — Which dependencies and time rules explain a settlement or a late close?

<a id="D"></a>
### D · Canvas and first navigation

- [D01 · Harbour Works authoring and replay](#D01) (18 rows) — Can a modeller assemble independent applications and explain the effect of a connection in three views?
- [D02 · Authoring canvas growth probe](#D02) (3 rows) — Does the authoring renderer limit work to the visible scene?
- [D03 · SQLite rectangle probe](#D03) (2 rows) — Can a local index find visible buildings and signal overflow?
- [D04 · Static Builder viewport](#D04) (8 rows) — Can independent browser panes and an MCP client inspect two fixed reading lists without regenerating them?
- [D05 · Harbour Works scheduled readers](#D05) (11 rows) — Can an owner commit a schedule independently of delayed, concurrent and hostile readers?
- [D06 · Builder grid and fault controls](#D06) (4 rows) — Can a browser window bound actual work and payload while preserving identity under catalogue change?
- [D07 · Bounded reads in the authoring editor](#D07) (4 rows) — Can the full editor keep authoring responsive while independently reading a running project?
- [D08 · Navigation calculus 1 · seven-world reader](#D08) (24 rows) — Can one reader follow placements, computations and evidence across worlds and return to the exact visit?
- [D09 · Navigation calculus 2 · independent machines and recovery](#D09) (33 rows) — Can a shared reader preserve evidence, exact visits and common revisions across distinct machines and inspect its own recovery decisions?

<a id="E"></a>
### E · Navigation and viewport history

- [E01 · Continuous travel across sections](#E01) (24 rows) — Can a pointer stay anchored while zooming or dragging across nested sections and neighbouring worlds, then return to the starting visit?
- [E02 · Detail, minimap and named views](#E02) (23 rows) — Can a reader hold several interests at different depths, steer from a miniature and revisit a presentation without rewinding a trial?
- [E03 · Three drawings and a personal HUD](#E03) (25 rows) — Can three renderers preserve interaction on one atlas, then carry frozen questions and movable tools between worlds?
- [E04 · Automatic split workspace history](#E04) (44 rows) — Can one person recover an unplanned comparison after changing, resizing and closing panes without naming or saving it first?

<a id="F"></a>
### F · Multiverse builds Multiverse

- [F01 · Recover the working seed](#F01) (12 rows) — Stage 1, tasks 1–3. Can we recover the dirty build, identify what it can do and trace the dependencies behind those claims?
- [F02 · Measure Projects Back](#F02) (6 rows) — Stage 1 task 2, revisited in Stage 3. What does keyboard return actually restore across builds and widths?
- [F03 · Trace Multiverse through itself](#F03) (16 rows) — Stage 2 tasks 4–6. Can a native project explain its own Back action across model boundaries and reopen it?
- [F04 · Seven worlds and eight UX boundaries](#F04) (20 rows) — Stage 3 tasks 7, 9 and 10. Which typed operations transfer when the world, viewer, clock or placement changes?
- [F05 · Return, replay and delegated effects](#F05) (16 rows) — Stage 3 tasks 8 and 10. Can we replay ordered commands, recover an interrupted save and preserve protective duties when permission ends?
- [F06 · Specify one keyboard binding](#F06) (11 rows) — Stage 4 task 11. Can the seed produce a reproducible native proposal and a guarded input rule for the existing Back operation?
- [F07 · Build and exercise the successor](#F07) (16 rows) — Stage 5 task 12. Did the selected mapping change a real build while preserving one-visit return and the original work?
- [F08 · Use the successor to propose another study](#F08) (6 rows) — Stage 5 task 12 continued. Can the successor turn a measured discrepancy into another review and still recover the original?

<a id="tickets"></a>
### Ticket index

- **T-001**  [A01](#A01) · [A02](#A02) · [A03](#A03) · [A04](#A04) · [A05](#A05) · [A06](#A06) · [A07](#A07)
- **T-002**  [A08](#A08) · [A10](#A10) · [A15](#A15)
- **T-003**  [A09](#A09) · [A10](#A10)
- **T-004**  [A10](#A10)
- **T-005**  [A11](#A11) · [A12](#A12) · [A13](#A13)
- **T-006**  [A12](#A12) · [A13](#A13)
- **T-007**  [A13](#A13)
- **T-008**  [A14](#A14) · [A15](#A15)
- **T-009**  [A16](#A16) · [A17](#A17) · [A19](#A19)
- **T-010**  [A17](#A17) · [A18](#A18) · [A19](#A19)
- **T-011**  [A17](#A17) · [A19](#A19)
- **T-012**  [B01](#B01) · [B02](#B02) · [B07](#B07)
- **T-013**  [B01](#B01) · [B02](#B02)
- **T-014**  [B03](#B03)
- **T-015**  [B04](#B04) · [B07](#B07) · [B08](#B08) · [B11](#B11)
- **T-016**  [B05](#B05) · [B06](#B06) · [B07](#B07)
- **T-017**  [B06](#B06) · [B07](#B07)
- **T-018**  [B08](#B08) · [B12](#B12)
- **T-019**  [B09](#B09) · [B12](#B12)
- **T-020**  [B10](#B10)
- **T-021**  [B11](#B11) · [B12](#B12)
- **T-022**  [B10](#B10) · [B12](#B12) · [B13](#B13) · [B14](#B14)
- **T-023**  [B13](#B13)
- **T-024**  [B14](#B14) · [B15](#B15) · [B16](#B16) · [B17](#B17)
- **T-025**  [B17](#B17) · [B18](#B18) · [B19](#B19) · [B20](#B20)
- **T-026**  [C01](#C01) · [C02](#C02) · [C03](#C03) · [C04](#C04) · [C05](#C05) · [C06](#C06) · [C09](#C09) · [C10](#C10) · [C23](#C23)
- **T-027**  [C07](#C07) · [C08](#C08) · [C24](#C24)
- **T-028**  [C09](#C09) · [C10](#C10) · [C11](#C11)
- **T-029**  [C12](#C12) · [C18](#C18)
- **T-030**  [C13](#C13) · [C18](#C18)
- **T-031**  [C14](#C14) · [C18](#C18)
- **T-032**  [C10](#C10) · [C15](#C15) · [C18](#C18)
- **T-033**  [C16](#C16) · [C20](#C20)
- **T-034**  [C11](#C11) · [C17](#C17) · [C20](#C20)
- **T-035**  [C18](#C18) · [C19](#C19)
- **T-036**  [C20](#C20) · [C21](#C21) · [C22](#C22)
- **T-037**  [D01](#D01) · [D02](#D02) · [D03](#D03) · [D04](#D04) · [D05](#D05) · [D06](#D06) · [E01](#E01) · [E02](#E02) · [E03](#E03)
- **T-038**  [D07](#D07) · [D08](#D08) · [D09](#D09) · [E03](#E03)
- **T-039**  [F01](#F01) · [F02](#F02) · [F03](#F03) · [F04](#F04) · [F05](#F05) · [F06](#F06) · [F07](#F07) · [F08](#F08)
- **T-040**  [E04](#E04)

## Study records

<a id="A01"></a>
### A01 · Builder induction and private G7 intake

[Foundations](#A) · T-001

**Question**  Could the prototype enter managed work or submit a confirmed test request?

**Lineage**  T-001 inherited the original prototype request and the earlier QA findings. Induction and the browser adapter used separate private targets.

**Limit**  Historical test targets only. No current submission, build, owner answer or delivery follows.

**Study evidence**  [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:188](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L188) · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:35](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L35) · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:39](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L39)

**6 feature rows**  3 observed · 2 partial · 1 refuted

<a id="A01-01"></a>
#### A01-01 · Select the installed manager

**Partial** — The first worker chose the wrong manager. An isolated role workaround passed eight induction checks but the managed run stopped at 897310127.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:35](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L35)

<a id="A01-02"></a>
#### A01-02 · Cancel before submission

**Observed** — Cancellation left the disposable browser backlog empty.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:39](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L39)

<a id="A01-03"></a>
#### A01-03 · Confirm one baseline and recover receipt

**Observed** — Confirmation created ticket 261220-165328-e54a-implement-the-g7-gas. Restart recovered its receipt. The separate user target was empty on inspection.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:39](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L39)

<a id="A01-04"></a>
#### A01-04 · Use an equivalent fresh installation

**Refuted** — The reviewed bridge depended on the original installation or identical bytes. A clean installation failed.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:51](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L51) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:204](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L204)

<a id="A01-05"></a>
#### A01-05 · Diagnose failed dispatch

**Partial** — A generic response could mean refusal before dispatch or uncertain delivery. The board needed independent inspection before retry.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:205](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L205) · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:39](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L39)

<a id="A01-06"></a>
#### A01-06 · Keep ordinary preview disconnected

**Observed** — The migration preserved page bytes and the ordinary build had no ticket endpoint. The private checks used disposable workspaces.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:57](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L57) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:220](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L220)

[Next study](#A02) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A02"></a>
### A02 · G7 payable and interrupted decisions

[Foundations](#A) · T-001

**Question**  Which evidence, capacity and reviewer choices change the simulated payable or stop review?

**Lineage**  The early gas case underlies Explorer and canvas. The named suite results below come from the later models-335 regression run.

**Limit**  The capacity numbers are scenario outputs. Neither a real payment nor a measured service or human approval was established.

**Study evidence**  [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:28](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L28) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:233](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L233) · [build\_tenants/main/tests/trade.test.ts:12](../../../../build_tenants/main/tests/trade.test.ts#L12)

**11 feature rows**  10 observed · 1 partial

<a id="A02-01"></a>
#### A02-01 · Select a fixing by cutoff

**Observed** — One confirmed 1,250 MMBtu delivery yielded $4,250 at 16:00 and $4,500 at 16:10. The calendar result stayed fixed.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M06 Observer, question, knowledge and time](#M06) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:233](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L233) · [build\_tenants/main/tests/trade.test.ts:14](../../../../build_tenants/main/tests/trade.test.ts#L14)

<a id="A02-02"></a>
#### A02-02 · Keep the independent due date

**Observed** — Missing price, wrong units and a cycle blocked pricing while preserving the date.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:234](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L234) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:236](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L236) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:238](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L238)

<a id="A02-03"></a>
#### A02-03 · Withhold a calendar decision

**Observed** — Unknown Monday preserved the amount and blocked review. Calendar B changed the date branch before the join.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:239](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L239) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:76](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L76)

<a id="A02-04"></a>
#### A02-04 · Constrain compute

**Observed** — Four workers took a simulated 850 ms and 12 MiB. Degradation, insufficient memory and losing the only worker exposed distinct limits.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:240](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L240) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:242](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L242) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:243](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L243) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:244](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L244) · [build\_tenants/main/tests/trade.test.ts:54](../../../../build_tenants/main/tests/trade.test.ts#L54)

<a id="A02-05"></a>
#### A02-05 · Substitute a reviewer

**Observed** — Manual and service preparation kept the case. Absence led to waiting, a substitute could approve and unverified authority stayed unknown.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:245](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L245) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:246](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L246) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:247](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L247) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:248](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L248) · [build\_tenants/main/tests/trade.test.ts:69](../../../../build_tenants/main/tests/trade.test.ts#L69)

<a id="A02-06"></a>
#### A02-06 · Enforce independence and detect circular wait

**Observed** — The same preparer could not approve. Explicit refusal and a lock blocking review produced different stops.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:249](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L249) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:250](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L250) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:251](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L251) · [build\_tenants/main/tests/trade.test.ts:71](../../../../build_tenants/main/tests/trade.test.ts#L71)

<a id="A02-07"></a>
#### A02-07 · Reconcile a lost response

**Observed** — Observation extended the trace once across restart. Denied access retained the conflict.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:254](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L254) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:218](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L218) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:219](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L219)

<a id="A02-08"></a>
#### A02-08 · Inspect and migrate a copy

**Observed** — Inspecting B kept A. Calendar migration ran on a copy and restored the original. Malformed pins could not migrate.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:215](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L215) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:216](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L216) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:301](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L301)

<a id="A02-09"></a>
#### A02-09 · Recover interrupted runs

**Observed** — Cold restart reopened the same trace without writing. Altered traces and invalid recovery links were rejected.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:217](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L217) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:229](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L229)

<a id="A02-10"></a>
#### A02-10 · Salvage the G7 library

**Partial** — The repair restored writing after an unverifiable run and preserved originals on lost reply. A malformed draft could still hide sound drafts.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:203](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L203) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:202](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L202) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:205](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L205)

<a id="A02-11"></a>
#### A02-11 · Protect a stale draft

**Observed** — Restart retained the saved draft. Uncertain effects blocked dependent work until readback. A stale edit forked without overwriting the concurrent draft.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:209](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L209) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:211](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L211) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:212](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L212)

[Next study](#A03) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A03"></a>
### A03 · Cards, stack and Explorer

[Foundations](#A) · T-001

**Question**  Could different readings of G7 retain the current working context?

**Lineage**  The A card and B stack trials explored inspection. The main tenant retained stack navigation and a separate Explorer. Detailed checks cite the later models-335 suite.

**Limit**  These are alternate readings for one workspace. Independent simultaneous observers and personal HUD histories were outside these trials.

**Study evidence**  [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:28](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L28) · [build\_tenants/main/design/COVERAGE.md:123](../../../../build_tenants/main/design/COVERAGE.md#L123) · [build\_tenants/main/design/COVERAGE.md:128](../../../../build_tenants/main/design/COVERAGE.md#L128)

**8 feature rows**  8 observed

<a id="A03-01"></a>
#### A03-01 · Inspect a model card

**Observed** — Both previews presented the same example. The later eight 2D cards exposed procedure and evidence and returned to the same run.

**World models**  [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:28](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L28) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:523](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L523)

<a id="A03-02"></a>
#### A03-02 · Unwind stack layers

**Observed** — Keyboard navigation kept selection, angle, cutoff and origin. Escape unwound one view and invalid navigation was refused.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:521](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L521) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:522](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L522)

<a id="A03-03"></a>
#### A03-03 · Choose a palette

**Observed** — Keyboard choice survived restart and left G7 intact. Denied storage retained a session choice. Dark 3D contrast remained inconclusive.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:531](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L531) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:532](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L532) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:533](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L533) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:529](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L529)

<a id="A03-04"></a>
#### A03-04 · Find and reverse a relation

**Observed** — Name and evidence keys resolved a canonical entity in either direction. The guide follows Buyer B to Delivery G7.

**World models**  [M02 World structure, entities and relationships](#M02) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:74](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L74) · [README.md:80](../../../../README.md#L80)

<a id="A03-05"></a>
#### A03-05 · Carry pins across views

**Observed** — History kept visits separately from entities. Pinned context and assumptions survived changes. Leaving Explorer restored the query and scenario without approval.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:75](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L75) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:77](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L77)

<a id="A03-06"></a>
#### A03-06 · Reject hindsight

**Observed** — The current fixing alone could not reconstruct the earlier decision. The pinned evidence remained reachable.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:310](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L310)

<a id="A03-07"></a>
#### A03-07 · Save and reset a comparison

**Observed** — A named fork survived restart alongside its source. Reset returned B to its checkpoint and an interruption kept the comparison.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:69](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L69) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:71](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L71) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:73](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L73)

<a id="A03-08"></a>
#### A03-08 · Limit branch authority

**Observed** — Even a matching fork could not qualify for intake. Invalid provenance was refused and damaged ancestry quarantined descendants.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:70](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L70) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:72](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L72) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:79](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L79)

[Next study](#A04) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A04"></a>
### A04 · G7 authoring canvas

[Foundations](#A) · T-001

**Question**  Can an author combine selected outputs without changing the sources?

**Lineage**  The 20 December canvas followed the inspection trials. The owner selected it as a foundation. Detailed replay evidence comes from the later models-335 suite.

**Limit**  The only demonstrated combination here was the G7 price and settlement date. Drafts lasted one tab session.

**Study evidence**  [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:26](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L26) · [build\_tenants/main/design/COVERAGE.md:128](../../../../build_tenants/main/design/COVERAGE.md#L128) · [README.md:84](../../../../README.md#L84)

**6 feature rows**  6 observed

<a id="A04-01"></a>
#### A04-01 · Select a dependency closure

**Observed** — Explorer supplied the pinned context separately from the working plan. A selected result ran only its dependencies with one shared confirmation.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P02 Compose and bind](#P02) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:10](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L10) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:11](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L11) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:312](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L312)

<a id="A04-02"></a>
#### A04-02 · Require the missing cards

**Observed** — Playback and composition stopped until the author repaired context. Invalid messages and background commands could not escape the canvas.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:12](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L12) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:15](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L15)

<a id="A04-03"></a>
#### A04-03 · Move without recalculating

**Observed** — Dragging, panning and zooming preserved payable and selection. Reopening recovered camera and layout across the tested journey.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:313](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L313) · [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:26](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L26)

<a id="A04-04"></a>
#### A04-04 · Reveal a simulation step

**Observed** — Dates and results appeared when reached. Waiting supplied no recorded decision time.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:13](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L13) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:314](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L314)

<a id="A04-05"></a>
#### A04-05 · Expire playback callbacks

**Observed** — Tick, pause, edit, reset and exit expired earlier tokens. Changed assumptions cancelled stale observations.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:14](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L14) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:314](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L314)

<a id="A04-06"></a>
#### A04-06 · Combine two named drafts

**Observed** — Reopening made a copy. Compatible price and date drafts yielded one editable payable and preserved both sources.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:16](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L16) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:17](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L17) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:315](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L315)

[Next study](#A05) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A05"></a>
### A05 · World editor and pinned applications

[Foundations](#A) · T-001

**Question**  Can one editor author different measures and keep an earlier calculation reproducible?

**Lineage**  World Builder separated model authoring from App Builder. The December QA findings refer to named earlier builds. The models-335 suite supplies later functional witnesses.

**Limit**  No general category authoring or induction result. A readable draft can coexist with blocked writes.

**Study evidence**  [.ai-workspace/comments/codex/20261220T163034\_HANDOFF\_executive-ux.md:19](../../../../.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#L19) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:195](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L195) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:311](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L311)

**11 feature rows**  8 observed · 3 partial

<a id="A05-01"></a>
#### A05-01 · Start a blank world

**Observed** — Keyboard entry supported typed inputs, separate relationships and bounded playback. Replacement prompted a warning.

**World models**  [M02 World structure, entities and relationships](#M02) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:565](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L565) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:550](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L550)

<a id="A05-02"></a>
#### A05-02 · Distinguish layout from meaning

**Observed** — Search and layer changes retained identity. Moving a card affected layout alone in comparison, reopening and the pinned draft.

**World models**  [M02 World structure, entities and relationships](#M02) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:566](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L566) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:563](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L563)

<a id="A05-03"></a>
#### A05-03 · Switch measure models

**Observed** — Settlement, electrical energy and manufacturing used shared descriptors, compared revisions and replayed their original pins.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:86](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L86) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:87](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L87) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:88](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L88) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:89](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L89)

<a id="A05-04"></a>
#### A05-04 · Extend the measure vocabulary

**Observed** — A custom measure supported explicit compatible operations. A separate model added units, formatting and a rule without changing the graph engine.

**World models**  [M02 World structure, entities and relationships](#M02) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:92](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L92) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:95](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L95)

<a id="A05-05"></a>
#### A05-05 · Check quantity compatibility

**Observed** — Same names did not make incompatible quantities comparable. Missing interval evidence preserved power and remained distinct from zero.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:90](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L90) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:91](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L91) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:562](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L562)

<a id="A05-06"></a>
#### A05-06 · Save incomplete revisions

**Observed** — Incomplete work survived restart. A stale append was refused and truncated readback left the original readable with an uncertain outcome.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:264](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L264) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:266](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L266) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:271](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L271)

<a id="A05-07"></a>
#### A05-07 · Pin selected outputs

**Observed** — A local draft could take amount and due date or a subset. Later source edits left its original dependencies and outputs intact.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P02 Compose and bind](#P02) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:555](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L555) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:556](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L556) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:265](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L265)

<a id="A05-08"></a>
#### A05-08 · Read legacy records safely

**Observed** — Older untagged records opened without rewriting. Changed outcome, storage address or source invalidated draft replay.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:94](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L94) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:268](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L268) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:272](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L272)

<a id="A05-09"></a>
#### A05-09 · Isolate a damaged record

**Partial** — Verified records remained usable for reads and reruns. On kit 050afcb49c80 a bad record still disabled Save and Compose even for fresh manufacturing work.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:209](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L209) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:215](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L215) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:561](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L561)

<a id="A05-10"></a>
#### A05-10 · Detect removed rules

**Partial** — Checks caught stale numbers, changed sources and truncated reads. Missing input binding and leaving unsaved work through an address change still escaped detection.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:210](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L210)

<a id="A05-11"></a>
#### A05-11 · Repeat keyboard zoom reset

**Partial** — The width assertion failed after four zooms and reset. Five isolated repeats and a full browser repeat passed unchanged. Cause remained unknown.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:219](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L219) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:221](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L221)

[Next study](#A06) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A06"></a>
### A06 · Projects and the STDO investigation

[Foundations](#A) · T-001

**Question**  Can a modeller trace authority across models and resume at the evidence?

**Lineage**  Projects added an investigation without an application. The 2528ef4d checkpoint preceded the ca07ef92 first round accepted on 22 December.

**Limit**  Acceptance covered this round only. Concurrent saves were non-atomic. Human understanding and discovery remained open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:46](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L46) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:64](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L64) · [scripts/t001-transfer/README.md:37](../../../../scripts/t001-transfer/README.md#L37)

**12 feature rows**  8 observed · 3 proposal · 1 refuted

<a id="A06-01"></a>
#### A06-01 · Create an empty project

**Observed** — The keyboard journey saved and reopened the empty project, selected both STDO models and saved again.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P02 Compose and bind](#P02)

**Sources** · Markdown sources only · [scripts/t001-transfer/README.md:39](../../../../scripts/t001-transfer/README.md#L39) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:92](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L92)

<a id="A06-02"></a>
#### A06-02 · Search while keeping context

**Observed** — Overview and List led to Authority to start. Search returned there while Work intake stayed kept.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [scripts/t001-transfer/README.md:40](../../../../scripts/t001-transfer/README.md#L40) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:92](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L92)

<a id="A06-03"></a>
#### A06-03 · Follow a decision to evidence

**Observed** — The journey crossed into Builder and saved at Evidence. The scoring key contrasts limits one and two with a held ticket. The actual limit remains unknown.

**World models**  [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [scripts/t001-transfer/README.md:41](../../../../scripts/t001-transfer/README.md#L41) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:92](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L92) · [build\_tenants/main/tests/README.md:154](../../../../build_tenants/main/tests/README.md#L154)

<a id="A06-04"></a>
#### A06-04 · Recover a full visit after restart

**Observed** — After a 48 px pan and 125% zoom, a fresh process restored identities, query, layer, camera, focus and remaining trail through nine Back steps.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:92](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L92) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:64](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L64)

<a id="A06-05"></a>
#### A06-05 · Replay host effects

**Observed** — 65 messages yielded 38 ordered commands and nine Back states. Only three explicit saves wrote. Navigation and reopen started no work.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:162](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L162)

<a id="A06-06"></a>
#### A06-06 · Resolve lost save receipts

**Observed** — Readback avoided a duplicate write. Refusal preserved the previous record. Later regression tied delayed receipts to their own commands.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:92](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L92) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:127](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L127)

<a id="A06-07"></a>
#### A06-07 · Measure keyboard effort

**Observed** — Nine matching focus returns took 78 forward Tab presses or 149 reverse presses at both widths. No post-restart writes occurred.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [scripts/t001-transfer/README.md:46](../../../../scripts/t001-transfer/README.md#L46) · [scripts/t001-transfer/README.md:47](../../../../scripts/t001-transfer/README.md#L47) · [scripts/t001-transfer/README.md:49](../../../../scripts/t001-transfer/README.md#L49)

<a id="A06-08"></a>
#### A06-08 · Create during a delayed import

**Refuted** — Holding the file read open exposed discarded models and stolen name focus despite five unchanged isolated passes.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:122](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L122) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:124](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L124)

<a id="A06-09"></a>
#### A06-09 · Wait for file completion

**Observed** — The later suite confirmed creation and resumption waited for the receipt. Closing Files prevented late data entering another project.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:124](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L124) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:129](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L129) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:132](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L132)

<a id="A06-10"></a>
#### A06-10 · Unaided shelf trial

**Proposal** — Allow three minutes to create, reopen and identify both revisions. No unaided outcome was recorded.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/tests/README.md:144](../../../../build_tenants/main/tests/README.md#L144) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:178](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L178)

<a id="A06-11"></a>
#### A06-11 · Unaided discovery trial

**Proposal** — Allow three minutes for overview, search, keeping context and explaining who chooses the request.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/tests/README.md:145](../../../../build_tenants/main/tests/README.md#L145) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:178](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L178)

<a id="A06-12"></a>
#### A06-12 · Unaided explanation trial

**Proposal** — Allow five minutes to explain the possible wait, distinguish recorded checks from live authority and retrace after restart.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/tests/README.md:146](../../../../build_tenants/main/tests/README.md#L146) · [build\_tenants/main/tests/README.md:154](../../../../build_tenants/main/tests/README.md#L154) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:170](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L170)

[Next study](#A07) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A07"></a>
### A07 · Transfer and missing-source recovery

[Foundations](#A) · T-001

**Question**  Could unfamiliar models expose false agreement or a lost return target?

**Lineage**  Reviewers supplied new graph shapes after freezes. Reading room exercised import recovery. Observatory, Bell festival and weaving varied labels, order, links and missing roles.

**Limit**  Scripted advisory results from related reviewers leave dense graphs and unaided use open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:97](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L97) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:115](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L115) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:69](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L69)

**7 feature rows**  5 observed · 2 refuted

<a id="A07-01"></a>
#### A07-01 · Read equal role labels

**Refuted** — Swapping suppliers changed targets while both visible and accessible descriptions stayed identical on the first checkpoint.

**World models**  [M02 World structure, entities and relationships](#M02) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:99](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L99)

<a id="A07-02"></a>
#### A07-02 · Recover Reading room evidence focus

**Refuted** — Importing A restored Empty chairs but moved focus to BODY. The next save recorded location instead of evidence.

**World models**  [M07 Visits, navigation and return](#M07) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:103](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L103)

<a id="A07-03"></a>
#### A07-03 · Explain an occupied revision

**Observed** — The first refusal suggested retrying a blocked import. The repaired case recovered in a clean profile and distinguished conflict from absence.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:101](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L101) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:115](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L115) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:480](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L480)

<a id="A07-04"></a>
#### A07-04 · Restore roles and readable branches

**Observed** — Role IDs and evidence focus returned. An intermediate 14.3 px overlap disappeared in four final vertical cases. Observatory passed 256 checks.

**World models**  [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:115](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L115) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:118](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L118) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:68](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L68)

<a id="A07-05"></a>
#### A07-05 · Withhold only Line fit

**Observed** — Missing anchor blocked Line fit and left Frame tally readable. L4 could not replace L3. Restoring L3 recovered evidence, focus and result.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:174](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L174) · [scripts/t001-transfer/observatory/observations.json:15](../../../../scripts/t001-transfer/observatory/observations.json#L15)

<a id="A07-06"></a>
#### A07-06 · Redirect festival margins

**Observed** — Two equal titles shared one slot. Original, reordered, redirected and deleted-role variants passed twice with eight Back visits each.

**World models**  [M02 World structure, entities and relationships](#M02) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:116](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L116) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:69](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L69)

<a id="A07-07"></a>
#### A07-07 · Follow a weaving allowance

**Observed** — Reordering kept iris and card-x. Redirecting reached rose and card-y despite identical Selvage allowance labels. Missing mappings spared independent evidence.

**World models**  [M02 World structure, entities and relationships](#M02) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:166](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L166) · [scripts/t001-transfer/fresh/observations.json:226](../../../../scripts/t001-transfer/fresh/observations.json#L226) · [.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md:69](../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#L69)

[Next study](#A08) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A08"></a>
### A08 · Question-led starters

[Foundations](#A) · T-002

**Question**  Can a fresh investigation reuse only the sources belonging to its copy?

**Lineage**  Four cards added entry to the existing Projects shelf. Later catalogue checks in models-335 distinguish new publications from original copies.

**Limit**  An exported project alone can lack sources. The user still needs the exact model files.

**Study evidence**  [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:31](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L31) · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:53](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L53) · [examples/starters.json:19](../../../../examples/starters.json#L19)

**4 feature rows**  4 observed

<a id="A08-01"></a>
#### A08-01 · Open four investigations

**Observed** — Keyboard checks covered fresh copies, restoration and export for STDO investigation, Project recovery, Multiverse roadmap and Parallel work.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:53](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L53) · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:31](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L31) · [examples/starters.json:20](../../../../examples/starters.json#L20) · [examples/starters.json:73](../../../../examples/starters.json#L73)

<a id="A08-02"></a>
#### A08-02 · Reject accidental source adoption

**Observed** — An older imported project still reported missing sources. Later checks refused conflicting or duplicate revisions and did not activate sources by name alone.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:55](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L55) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:174](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L174) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:176](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L176)

<a id="A08-03"></a>
#### A08-03 · Separate shelf and save controls

**Observed** — The narrow header initially overlapped. After adjustment Projects and Save remained separate at 320 px.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:53](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L53)

<a id="A08-04"></a>
#### A08-04 · Reopen the previous publication

**Observed** — Recorded checks reopened with Work intake and both revision 1 references. Seven keyboard Back stops restored focus and List without writing.

**World models**  [M07 Visits, navigation and return](#M07) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:59](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L59)

[Next study](#A09) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A09"></a>
### A09 · Trail jumps

[Foundations](#A) · T-003

**Question**  Can a user jump to an earlier occurrence and continue Back?

**Lineage**  Trail replaced repeated single returns for this task and used the existing visit history.

**Limit**  Emulated sizes and automated scans cannot establish physical device or assistive technology usability.

**Study evidence**  [.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md:53](../../../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md#L53) · [.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md:55](../../../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md#L55)

**3 feature rows**  3 observed

<a id="A09-01"></a>
#### A09-01 · Select an occurrence

**Observed** — Four distances restored the expected remainder. The later repeated-visit test restored the latest search while retaining the older occurrence.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md:55](../../../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md#L55) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:455](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L455)

<a id="A09-02"></a>
#### A09-02 · Recover map, list and search

**Observed** — Return recovered 125% zoom at offset (48, −48). Back reached a list scrolled 72 px. Another return recovered search.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md:56](../../../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md#L56)

<a id="A09-03"></a>
#### A09-03 · Preserve a blocked visit

**Observed** — A conflicting revision showed an unavailable location without writes. The later test displayed the pin without disclosing replacement content.

**World models**  [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md:55](../../../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md#L55) · [.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md:56](../../../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md#L56) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:456](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L456)

[Next study](#A10) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A10"></a>
### A10 · Feedback in context

[Foundations](#A) · T-004, T-002, T-003

**Question**  Can a note stay attached to the original item while the author moves?

**Lineage**  Feedback shared build 2d228122d1b2 with starters and Trail. The joint check crossed module boundaries.

**Limit**  Clipboard doubles leave real device copying open. The draft was local and supplied no submission authority.

**Study evidence**  [.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md:49](../../../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md#L49) · [.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md:51](../../../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md#L51) · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:55](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L55)

**4 feature rows**  4 observed

<a id="A10-01"></a>
#### A10-01 · Capture build and destination

**Observed** — The preview identified the build and exact item. Missing evidence stayed attached after two returns and another starter until Clear draft selected the new context.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md:49](../../../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md#L49) · [.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md:51](../../../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md#L51)

<a id="A10-02"></a>
#### A10-02 · Contain shortcuts

**Observed** — Ctrl+S and Ctrl+K stayed inside the note. Escape restored the trigger.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md:49](../../../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md#L49)

<a id="A10-03"></a>
#### A10-03 · Copy deliberately

**Observed** — Doubles exercised success, denial and absence. Later replay required an explicit copy and ignored a stale response.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md:49](../../../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md#L49) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:125](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L125) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:126](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L126)

<a id="A10-04"></a>
#### A10-04 · Keep feedback across a trail jump

**Observed** — The joint check retained the original target. An Authority to start draft survived Parallel work and returns through Evidence and Constraints without storage changes.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:55](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L55) · [.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md:59](../../../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md#L59)

[Next study](#A11) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A11"></a>
### A11 · Replay a recorded trail

[Foundations](#A) · T-005

**Question**  Can Play reconstruct visits and enumerate alternatives without redoing work?

**Lineage**  Trail jumped within a working project. Play read its recorded visits separately on integrated build 1492a2c3fbca. Detailed reducer checks also survive in models-335.

**Limit**  These are visit prefixes. They do not establish replay of machine effects, personal histories across users or independent running instances.

**Study evidence**  [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:54](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L54) · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:62](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L62) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:151](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L151)

**5 feature rows**  5 observed

<a id="A11-01"></a>
#### A11-01 · Reconstruct a visit prefix

**Observed** — Both overviews retained their prior focus and prefix. Repeated destinations remained separate visits.

**World models**  [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:151](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L151) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:154](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L154)

<a id="A11-02"></a>
#### A11-02 · Enumerate alternate next steps

**Observed** — Across recovery, roadmap and Parallel work, 58 choices gave 33 different destinations, 22 shorter routes and three full matches. Every original returned intact.

**World models**  [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P06 Sequence, choice and queue](#P06)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:54](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L54)

<a id="A11-03"></a>
#### A11-03 · Disambiguate links

**Observed** — Equal labels and destinations initially obscured different links. Direction, kind and role distinguished them. Original next identified only a destination.

**World models**  [M02 World structure, entities and relationships](#M02) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:58](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L58) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:156](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L156)

<a id="A11-04"></a>
#### A11-04 · Bound overview verification

**Observed** — A 640-item overview first read sources 641 times. One check per catalogue reduced choice generation from roughly 227 to 0.8 ms locally. Replacement triggered revalidation.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:56](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L56) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:157](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L157)

<a id="A11-05"></a>
#### A11-05 · Suppress unavailable targets

**Observed** — A conflicting source supplied neither replacement title nor action. Only verified readings carried supported content.

**World models**  [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:155](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L155) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:150](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L150)

[Next study](#A12) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A12"></a>
### A12 · Try another route

[Foundations](#A) · T-006, T-005

**Question**  Can a person leave the recorded path and recover its ending?

**Lineage**  T-006 added the Play dialog and timer to the route engine. The comparison panel came from T-007.

**Limit**  The dark 320 px footer check remained inconclusive despite a 10.05 to 1 targeted reading. Branching changed visits only.

**Study evidence**  [.ai-workspace/tickets/backlog/T-006-try-another-route.md:50](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L50) · [.ai-workspace/tickets/backlog/T-006-try-another-route.md:52](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L52) · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:64](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L64)

**4 feature rows**  3 observed · 1 partial

<a id="A12-01"></a>
#### A12-01 · Fork from Project file only

**Observed** — Five visits matched. Visit six changed from Open the project to The saved place and continued to A shortcut for Back. Switching restored Missing evidence.

**World models**  [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-006-try-another-route.md:52](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L52) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:153](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L153)

<a id="A12-02"></a>
#### A12-02 · Pause and invalidate timers

**Observed** — Controlled deliveries exercised seek, hide, switching, close and reopen. Later checks confirmed single consumption. The integrated check also used the real clock.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-006-try-another-route.md:53](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L53) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:152](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L152) · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:64](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L64)

<a id="A12-03"></a>
#### A12-03 · Close back to the investigation

**Observed** — Focus returned to Play and Back reached Open the project. Playback caused no storage writes or outside requests.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-006-try-another-route.md:52](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L52) · [.ai-workspace/tickets/backlog/T-006-try-another-route.md:53](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L53)

<a id="A12-04"></a>
#### A12-04 · Read a narrow route

**Partial** — The narrow dialog offered Steps. The footer was reachable at sampled points but the automated dark contrast result stayed inconclusive.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-006-try-another-route.md:54](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L54) · [.ai-workspace/tickets/backlog/T-006-try-another-route.md:56](../../../../.ai-workspace/tickets/backlog/T-006-try-another-route.md#L56)

[Next study](#A13) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A13"></a>
### A13 · Compare and annotate routes

[Foundations](#A) · T-007, T-005, T-006

**Question**  Can comparison retain the earliest divergence after the paths meet again?

**Lineage**  T-007 consumed the two routes and reused Projects Feedback. The integrated Balcony fixture challenged equal titles across revisions.

**Limit**  These views compare navigation identities. Clipboard behaviour on real devices and nested dialog contrast still need evaluation.

**Study evidence**  [.ai-workspace/tickets/backlog/T-007-compare-project-routes.md:47](../../../../.ai-workspace/tickets/backlog/T-007-compare-project-routes.md#L47) · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:64](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L64)

**3 feature rows**  3 observed

<a id="A13-01"></a>
#### A13-01 · Remember a difference after rejoining

**Observed** — Balcony retained the step four difference despite matching titles and a later rejoin. Changing revision 11 blocked comparison at step three instead of using 12.

**World models**  [M07 Visits, navigation and return](#M07) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md:64](../../../../.ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md#L64)

<a id="A13-02"></a>
#### A13-02 · Show both destinations

**Observed** — At 320 px both destinations were visible before further choices.

**World models**  [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-007-compare-project-routes.md:47](../../../../.ai-workspace/tickets/backlog/T-007-compare-project-routes.md#L47)

<a id="A13-03"></a>
#### A13-03 · Freeze the comparison in a note

**Observed** — Feedback paused playback. The step six difference survived step seven, route switching and closing Play. Escape restored focus without project writes.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-007-compare-project-routes.md:47](../../../../.ai-workspace/tickets/backlog/T-007-compare-project-routes.md#L47) · [.ai-workspace/tickets/backlog/T-007-compare-project-routes.md:49](../../../../.ai-workspace/tickets/backlog/T-007-compare-project-routes.md#L49)

[Next study](#A14) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A14"></a>
### A14 · Trace the build chain

[Foundations](#A) · T-008

**Question**  Does following a Save explanation actually write the project?

**Lineage**  The seven-model starter linked Method, reader, Builder and Multiverse. Its first imports preceded visit explanations and the larger overview.

**Limit**  The tested path separates explanation from execution. It establishes no authority to run Builder or verify later source changes.

**Study evidence**  [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:60](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L60) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:62](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L62) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:72](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L72)

**7 feature rows**  7 observed

<a id="A14-01"></a>
#### A14-01 · Reverse the graph order

**Observed** — Reordering 40 items and 54 links including 19 cross-model links preserved identities, next visits and differences across 32 choices and nine visits.

**World models**  [M02 World structure, entities and relationships](#M02) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:60](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L60)

<a id="A14-02"></a>
#### A14-02 · Trace reader selection

**Observed** — The section check covered 13 UX sections in each of eight projections. Three actual calls checked effects, transitions and replay.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P03 Traverse, refine and follow](#P03)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:62](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L62)

<a id="A14-03"></a>
#### A14-03 · Remove one revision

**Observed** — Replacing the Method rule, reader or Builder computation blocked only the section finding. Replacing Multiverse computation blocked only Play. Exact reimport restored each result.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:64](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L64)

<a id="A14-04"></a>
#### A14-04 · Inspect Sources during Play

**Observed** — Keyboard opening paused the real timer beyond its tick. A new visit folded details. Neither operation wrote.

**World models**  [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:66](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L66)

<a id="A14-05"></a>
#### A14-05 · Navigate a larger overview

**Observed** — The overview separated model choices from directed links. Back restored the originating control from all 108 endpoints in Chromium and WebKit.

**World models**  [M07 Visits, navigation and return](#M07) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:72](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L72) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:74](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L74)

<a id="A14-06"></a>
#### A14-06 · Separate Save explanation from command

**Observed** — Visiting Save wrote nothing. Explicit Save after closing Play wrote once. Separate data checks refused stale writes.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:62](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L62) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:72](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L72)

<a id="A14-07"></a>
#### A14-07 · Compare storage independent of key order

**Observed** — One of 14 repeats reordered keys without changing values. Sorted raw pairs and write observation passed eight repeats followed by a clean integrated run.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:76](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L76) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:78](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L78)

[Next study](#A15) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A15"></a>
### A15 · Upgrade pinned publications

[Foundations](#A) · T-008, T-002

**Question**  Can new starters use a later Method while older projects keep their evidence?

**Lineage**  The binding checkpoint used 3.3.3. The 3.3.5 refresh covered STDO investigation, the chain, interaction calculus and sidecar sources. The current construction basis is separate.

**Limit**  B-010 remains open. A historical publication cannot establish the current linked-pane requirements.

**Study evidence**  [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:92](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L92) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:104](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L104) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:106](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L106) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:112](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L112)

**6 feature rows**  4 observed · 1 partial · 1 refuted

<a id="A15-01"></a>
#### A15-01 · Check installation and project bindings

**Observed** — W52B listed nine functions on a named branch. Detached HEAD failed. Older settings and definition failed separately and restoration passed without dispatch.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:92](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L92)

<a id="A15-02"></a>
#### A15-02 · Distinguish component checks from project verification

**Partial** — The earlier 14-file snapshot reproduced. At 9deb75b61 the example and bindings passed but changed project inputs withheld verification.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:94](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L94)

<a id="A15-03"></a>
#### A15-03 · Verify the refreshed inputs

**Observed** — Sixteen digests matched 73f969125. The reader resolved 22 headings and the frame check resolved 26 routes. Older models and a damaged archive were refused.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:104](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L104)

<a id="A15-04"></a>
#### A15-04 · Retain publication identity

**Observed** — New chain, STDO and sidecar copies opened revision 2. Old copies reopened and exported their original models and project.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:106](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L106) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:178](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L178) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:179](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L179) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:180](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L180) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:450](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L450)

<a id="A15-05"></a>
#### A15-05 · Check the revised admission reference

**Observed** — Browser and panel exposed the selected source. A client followed once and lost access on withdrawal. The related comparison reproduced 245 transitions across 25 trials.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:106](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L106) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:543](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L543) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:544](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L544)

<a id="A15-06"></a>
#### A15-06 · Apply the snapshot to changed UX

**Refuted** — The December 28 comparison found one changed file among 22. The linked-pane paragraph broke the whole-project match even though retained example checks passed.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md:24](../../../../.ai-workspace/tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md#L24) · [.ai-workspace/tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md:26](../../../../.ai-workspace/tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md#L26) · [.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md:112](../../../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#L112)

[Next study](#A16) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A16"></a>
### A16 · Two constructions through one interface

[Foundations](#A) · T-009

**Question**  Can the same navigation and source checks handle a different domain?

**Lineage**  The build chain and Oil and power used the same Projects controls. Shipment 42 supplied a separate record and a museum archive tested unfamiliar data.

**Limit**  Shared controls and fixtures do not prove arbitrary domain transfer. Human trials and independent G7 portability remained open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:58](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L58) · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:66](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L66) · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:76](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L76)

**6 feature rows**  6 observed

<a id="A16-01"></a>
#### A16-01 · Reverse three example pairs

**Observed** — Each browser passed 40 visits, 50 source checks and 37 Back returns after reversing model, item and link order. Only imports wrote.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:58](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L58)

<a id="A16-02"></a>
#### A16-02 · Check each missing source

**Observed** — A separate traversal agreed on 446 outcomes. Withheld and supported counts were 6 and 8 for chain, 35 and 61 for design and 100 and 236 for shipment.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:58](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L58) · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:62](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L62) · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:63](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L63) · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:64](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L64)

<a id="A16-03"></a>
#### A16-03 · Require an explicit mapping

**Observed** — Later checks in all three cases refused to infer a missing mapping from an identical input label.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:160](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L160) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:161](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L161) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:162](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L162)

<a id="A16-04"></a>
#### A16-04 · Transfer to a museum archive

**Observed** — Fresh names, identifiers and revisions supported missing-input recovery, branching, saving, reopening and Back on desktop and phone.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:66](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L66) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:438](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L438)

<a id="A16-05"></a>
#### A16-05 · Pair optional examples

**Observed** — An unrelated pair worked without a calculation. A self-link, unsafe folder or absent record could not prevent reading the design.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:66](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L66) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:177](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L177)

<a id="A16-06"></a>
#### A16-06 · Detect a changed scenario

**Observed** — Changing the registered index from 78 to 79 withheld Scenario on the old copy. A new copy could open it. Restoring the files restored the binding without changing saved bytes.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:68](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L68)

[Next study](#A17) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A17"></a>
### A17 · Shipment 42 investigation

[Foundations](#A) · T-010, T-009, T-011

**Question**  What could each observer know about delivery, energy, stock and the proposed ledger?

**Lineage**  The worked shipment retained its trail when the design acquired a separate identity. These detailed results cite the later models-335 suite and the fictional source record.

**Limit**  Twenty visits inspect a supplied record. No live clearance, posting, private observer workspaces or counterfactual reviewer decision was established.

**Study evidence**  [examples/oil-power/SOURCES.md:5](../../../../examples/oil-power/SOURCES.md#L5) · [.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md:27](../../../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md#L27) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:142](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L142)

**8 feature rows**  8 observed

<a id="A17-01"></a>
#### A17-01 · Distinguish observer knowledge

**Observed** — The operator saw completion at 17:55. Recording reached the reviewer at 18:07 after the 18:00 cutoff. Acceptance at 18:15 answered a different question.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:143](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L143) · [examples/oil-power/SOURCES.md:11](../../../../examples/oil-power/SOURCES.md#L11)

<a id="A17-02"></a>
#### A17-02 · Try another reporting rule

**Observed** — Alternative rule and power routes preserved the original. A hypothetical 17:57 entry allows three minutes but cannot establish the reviewer’s decision.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:148](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L148) · [examples/oil-power/SOURCES.md:18](../../../../examples/oil-power/SOURCES.md#L18)

<a id="A17-03"></a>
#### A17-03 · Trace the same pump

**Observed** — Both investigations identified P3. Three hours at 5 or 4 kW reproduced 15 or 12 kWh. Throughput remained unknown.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:142](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L142) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:144](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L144) · [examples/oil-power/SOURCES.md:12](../../../../examples/oil-power/SOURCES.md#L12)

<a id="A17-04"></a>
#### A17-04 · Reconcile custody

**Observed** — Reservation moved no stock. Removing 30 bbl of water from 1,050 left 1,020. Loading 1,000 left 20 in the tank.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:145](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L145) · [examples/oil-power/SOURCES.md:13](../../../../examples/oil-power/SOURCES.md#L13)

<a id="A17-05"></a>
#### A17-05 · Keep regulatory clearance open

**Observed** — A twelve-minute delay exceeded the five-minute rule. The filing receipt supplied no clearance.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:147](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L147) · [examples/oil-power/SOURCES.md:13](../../../../examples/oil-power/SOURCES.md#L13)

<a id="A17-06"></a>
#### A17-06 · Freeze the 14:00 forecast

**Observed** — Changing later observations did not change the planned $15,597 contribution. Later fixing data could not fill a forecast gap.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:137](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L137) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:140](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L140) · [examples/oil-power/SOURCES.md:14](../../../../examples/oil-power/SOURCES.md#L14)

<a id="A17-07"></a>
#### A17-07 · Reconcile contribution

**Observed** — Separate sale and swap left residual exposure. The $800 gain after hedging and $500 service credit moved contribution to $15,897.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:136](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L136) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:138](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L138) · [examples/oil-power/SOURCES.md:15](../../../../examples/oil-power/SOURCES.md#L15)

<a id="A17-08"></a>
#### A17-08 · Balance a proposed batch

**Observed** — Only C42 offset the invoice. Six pairs balanced at $144,103 per side with a stable identity and account map. Approval and posting remained open.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:139](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L139) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:141](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L141) · [examples/oil-power/SOURCES.md:16](../../../../examples/oil-power/SOURCES.md#L16)

[Next study](#A18) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A18"></a>
### A18 · Editable oil P\&L

[Foundations](#A) · T-010

**Question**  Can an author change an oil assumption and still rerun the saved original?

**Lineage**  World Builder executed the case using peer operations and the existing measure editor. This is separate from following Shipment 42 links.

**Limit**  Fictional arithmetic and local simulation only. Two later changes moved cards. Dense diagrams needed zoom or inspector support.

**Study evidence**  [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:73](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L73) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:75](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L75) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:77](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L77)

**8 feature rows**  8 observed

<a id="A18-01"></a>
#### A18-01 · Remove hidden scenario defaults

**Observed** — Initial probes exposed an implicit cap and missing accepted quantity. Revised operations took the cap from the case and new entities had blank terms.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:73](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L73) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:255](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L255) · [build\_tenants/main/tests/world-oil.test.ts:28](../../../../build_tenants/main/tests/world-oil.test.ts#L28)

<a id="A18-02"></a>
#### A18-02 · Share Index X

**Observed** — One index fed D42 and H42. The $80,000 sale and separate negative $1,600 swap left $79,500 receivable after credit and 200 bbl exposed.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:257](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L257) · [build\_tenants/main/tests/world-oil.test.ts:60](../../../../build_tenants/main/tests/world-oil.test.ts#L60) · [build\_tenants/main/tests/world-oil.test.ts:65](../../../../build_tenants/main/tests/world-oil.test.ts#L65) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:56](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L56)

<a id="A18-03"></a>
#### A18-03 · Separate accepted from shipped volume

**Observed** — Accepting 900 bbl gave a $72,000 invoice while cost stayed $60,000 and exposure stayed 200 bbl. Excess acceptance blocked contribution.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:256](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L256) · [build\_tenants/main/tests/world-oil.test.ts:41](../../../../build_tenants/main/tests/world-oil.test.ts#L41) · [build\_tenants/main/tests/world-oil.test.ts:46](../../../../build_tenants/main/tests/world-oil.test.ts#L46) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:59](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L59)

<a id="A18-04"></a>
#### A18-04 · Change the cover limit

**Observed** — At 900 firm barrels the 720 bbl limit flagged 80 excess against the 800 bbl hedge independently of earnings.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:259](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L259) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:60](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L60) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:75](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L75) · [build\_tenants/main/tests/world-oil.test.ts:91](../../../../build_tenants/main/tests/world-oil.test.ts#L91)

<a id="A18-05"></a>
#### A18-05 · Recalculate pump cost

**Observed** — At 4 kW the contribution rose from $15,897 to $15,897.60 on both widths. Checks covered rounding once at the half-cent boundary.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:77](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L77) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:260](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L260) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:58](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L58)

<a id="A18-06"></a>
#### A18-06 · Check independent arithmetic

**Observed** — Signed integer cents agreed across 225 combinations. Five unknown-input probes complemented invalid units, negative contribution and excessive acceptance.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P04 Map, filter and fold](#P04)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:76](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L76) · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:75](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L75)

<a id="A18-07"></a>
#### A18-07 · Rerun a pinned result

**Observed** — The host pinned the baseline, changed X to 79, compared revisions, reloaded and reran the original pin. Unsaved runs left storage empty.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P10 Branch and simulate](#P10)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:77](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L77)

<a id="A18-08"></a>
#### A18-08 · Isolate an optional sample

**Observed** — Removing shipment initially broke compilation. A declared file list restored startup. Missing, malformed, mismatched, duplicate and shadowing records left three earlier samples available.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md:78](../../../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#L78)

[Next study](#A19) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="A19"></a>
### A19 · Construction, record and temporary trial

[Foundations](#A) · T-011, T-009, T-010

**Question**  Can a design bind a case and vary inputs without absorbing transaction history?

**Lineage**  Oil and power became the eight-model construction. Shipment 42 retained the earlier record. Try inputs evaluated a temporary calculation alongside both.

**Limit**  One local design and supplied scenarios establish neither a complete executable application nor shared multi-user state. Dark contrast remained inconclusive.

**Study evidence**  [.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md:27](../../../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md#L27) · [.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md:47](../../../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md#L47) · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:76](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L76)

**7 feature rows**  7 observed

<a id="A19-01"></a>
#### A19-01 · Inspect transaction-free construction

**Observed** — Eight revisions, 21 items and 36 links described peers and contracts. Play could follow exposure from sale terms without embedding a shipment.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P02 Compose and bind](#P02) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md:47](../../../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md#L47) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:133](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L133) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:134](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L134)

<a id="A19-02"></a>
#### A19-02 · Refuse a guessed binding

**Observed** — A matching name or partial design could not grant a scenario. Missing valuation rules withheld dependent explanations and left custody readable.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:135](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L135) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:175](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L175)

<a id="A19-03"></a>
#### A19-03 · Keep investigation histories separate

**Observed** — The simulation record stayed outside construction search, saved pins, history and export at both tested widths. Only explicit Save wrote.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md:76](../../../../.ai-workspace/tickets/backlog/T-009-two-domains-one-interface.md#L76) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:448](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L448) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:449](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L449)

<a id="A19-04"></a>
#### A19-04 · Inspect trial calculation steps

**Observed** — Moving X from 78 to 79 changed gross sale from $80,000 to $81,000 and net contribution from $15,897 to $16,097 without altering the supplied record.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md:47](../../../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md#L47) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:163](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L163)

<a id="A19-05"></a>
#### A19-05 · Distinguish zero from missing

**Observed** — Trial pairs required unique typed inputs. Blank or invalid entries blocked only dependent results and zero remained supplied.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:25](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L25) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:164](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L164)

<a id="A19-06"></a>
#### A19-06 · Clear temporary results

**Observed** — Editing cleared the previous answer. Keyboard reset and close at 320 and 1280 px left the design and record intact without storage writes.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md:47](../../../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md#L47) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:443](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L443) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:444](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L444)

<a id="A19-07"></a>
#### A19-07 · Reuse the trial driver

**Observed** — Electricity and manufacturing ran through the same driver with different model fields, rate units and outputs.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md:47](../../../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md#L47) · [build\_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log:165](../../../../build_tenants/main/dist/multiverse-lab/models-335/evidence/suite.log#L165)

[Next study](#B01) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B01"></a>
### B01 · Frozen seed and private intake

[Authoring and review](#B) · T-012, T-013

**Question**  Could the Executive turn a request into a reproducible proposal and inspect intake?

**Lineage**  Adds human interpretation to supplied construction examples. The seed proposes embedding its own review.

**Limit**  The original board was temporary. Saved copies cannot authenticate intake or establish current status.

**Study evidence**  [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:67](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L67) · [examples/embedding/SOURCES.md:5](../../../../examples/embedding/SOURCES.md#L5) · [build\_tenants/main/dist/multiverse-lab/request/review.json:1](../../../../build_tenants/main/dist/multiverse-lab/request/review.json#L1)

**9 feature rows**  8 observed · 1 refuted

<a id="B01-01"></a>
#### B01-01 · Prepare a successor brief

**Observed** — The Executive interpreted Jim’s words. The seed constructed revision 1 and its ticket text.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P02 Compose and bind](#P02)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:73](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L73) · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:68](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L68)

<a id="B01-02"></a>
#### B01-02 · Recover review without chat

**Observed** — A fresh session recovered five steps, eight references, checks and the unresolved host choice. Submission stayed unknown without the receipt.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:49](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L49)

<a id="B01-03"></a>
#### B01-03 · Copy a scoped seed correction

**Observed** — Chromium and WebKit displayed the same digest and five steps. Copied feedback named its step. Altered input left the review unchanged and no writes were recorded.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:49](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L49)

<a id="B01-04"></a>
#### B01-04 · Preview reviewed bytes

**Observed** — The disconnected adapter suite covered hashing the proposal and checking both sides of a correction.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:63](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L63) · [build\_tenants/main/tests/executive-builder.test.ts:67](../../../../build_tenants/main/tests/executive-builder.test.ts#L67)

<a id="B01-05"></a>
#### B01-05 · Guard rehearsal targets

**Observed** — Adapter cases cover stale digests, dirty, linked or remote workspaces and the real checkout. A missing write or changed review cannot establish success.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:63](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L63) · [build\_tenants/main/tests/executive-builder.test.ts:127](../../../../build_tenants/main/tests/executive-builder.test.ts#L127) · [build\_tenants/main/tests/executive-builder.test.ts:138](../../../../build_tenants/main/tests/executive-builder.test.ts#L138)

<a id="B01-06"></a>
#### B01-06 · Read back one private ticket

**Observed** — The rehearsal recorded one backlog item. A new process read an identical receipt from the original board. No work started.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:73](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L73) · [build\_tenants/main/dist/multiverse-lab/evidence/receipt.json:3](../../../../build_tenants/main/dist/multiverse-lab/evidence/receipt.json#L3)

<a id="B01-07"></a>
#### B01-07 · Recover without another write

**Observed** — Adapter checks substituted Git and Builder operations for lost replies. This was a disconnected exercise.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:63](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L63)

<a id="B01-08"></a>
#### B01-08 · Check retained records

**Observed** — An offline rebuild matched the pair and refused an altered ticket or missing receipt.

**World models**  [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:51](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L51) · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:75](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L75)

<a id="B01-09"></a>
#### B01-09 · Infer submission from copies

**Refuted** — Matching saved files establish consistency only. They cannot identify who made the entry.

**World models**  [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:75](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L75) · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:104](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L104)

[Next study](#B02) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B02"></a>
### B02 · Embedded review and host fallback

[Authoring and review](#B) · T-013, T-012

**Question**  Could the same proposal work inside a host and on its own?

**Lineage**  The successor adds a view and five local MCP tools to the frozen review.

**Limit**  Local SDK hosts only. Keeping edits after disconnect required export.

**Study evidence**  [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:57](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L57) · [examples/embedding/SOURCES.md:46](../../../../examples/embedding/SOURCES.md#L46)

**7 feature rows**  7 observed

<a id="B02-01"></a>
#### B02-01 · Compare seed and successor

**Observed** — The build added embedding while preserving the standalone proposal and exact ticket text.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:57](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L57)

<a id="B02-02"></a>
#### B02-02 · Read with or without Apps

**Observed** — A stdio client read the packet and eight references without a view and retrieved the display resource with Apps.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P02 Compose and bind](#P02) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:61](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L61)

<a id="B02-03"></a>
#### B02-03 · Hand back a correction

**Observed** — AppBridge produced revision 2 from selected feedback. Hosts lacking handback offered copying. Three modes agreed on a fresh library case too.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:63](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L63)

<a id="B02-04"></a>
#### B02-04 · Reject stale revision reuse

**Observed** — An early build reused revision 1 after reopening 2. The fix refused reuse and allowed 3. Only 1 recovered its receipt.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:61](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L61) · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:63](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L63)

<a id="B02-05"></a>
#### B02-05 · Keep review local

**Observed** — Keyboard and host checks saw no site writes or external requests. Both GET and POST to the old handoff returned 404.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:65](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L65)

<a id="B02-06"></a>
#### B02-06 · Fit the host selector

**Observed** — WebKit initially expanded narrow pages to 377 px. After repair the selector retained focus without page scrolling across the width checks.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:69](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L69)

<a id="B02-07"></a>
#### B02-07 · Rebuild disconnected

**Observed** — A missing cached dependency stopped the first attempt. With the cache populated all 16 files matched.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md:67](../../../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md#L67)

[Next study](#B03) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B03"></a>
### B03 · Portable correction history

[Authoring and review](#B) · T-014

**Question**  Could someone reopen competing edits after a restart?

**Lineage**  The previous host kept an immediate predecessor. Its own restart request became the input for portable branching.

**Limit**  One proposal per history. No external account or new submission.

**Study evidence**  [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:29](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L29) · [examples/continuation/SOURCES.md:5](../../../../examples/continuation/SOURCES.md#L5) · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:65](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L65)

**7 feature rows**  6 observed · 1 refuted

<a id="B03-01"></a>
#### B03-01 · Rely on an open session for continuity

**Refuted** — The predecessor confirmed seven references via CLI and MCP but lost the shared step note on reload in both browsers. No history export existed.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:29](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L29)

<a id="B03-02"></a>
#### B03-02 · Carry a pending correction

**Observed** — WebKit exported the pending note and the CLI reopened it. Chromium passed the resulting history to a fresh process.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:49](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L49)

<a id="B03-03"></a>
#### B03-03 · Fork by feedback scope

**Observed** — The SDK client made a step edit and a whole proposal alternative. Neither acquired the original receipt.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:49](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L49)

<a id="B03-04"></a>
#### B03-04 · Retain parent chains

**Observed** — Ten edits on each of five subjects including a museum loan and an empty flow preserved eleven revisions apiece and passed duplicate checks.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:47](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L47)

<a id="B03-05"></a>
#### B03-05 · Protect current edits

**Observed** — Failed input and a late response left current work intact.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:47](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L47)

<a id="B03-06"></a>
#### B03-06 · Resume disputed oil delivery

**Observed** — Open restored B at adjust. A held the batch and B isolated one delivery. A fresh assistant recovered both options and the open policy question.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M07 Visits, navigation and return](#M07) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P10 Branch and simulate](#P10)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:55](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L55) · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:57](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L57)

<a id="B03-07"></a>
#### B03-07 · Exclude unshared drafts

**Observed** — The packaged clients retained pending shared words and both alternatives in both directions. Private text stayed out and only the original could display the matching receipt.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:53](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L53)

[Next study](#B04) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B04"></a>
### B04 · Review map and return

[Authoring and review](#B) · T-015

**Question**  Can a modeller inspect a source without redirecting feedback?

**Lineage**  Adds a temporary investigation to the selected proposal and its existing history.

**Limit**  No external host assessment or manual accessibility verdict.

**Study evidence**  [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:38](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L38) · [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:42](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L42)

**3 feature rows**  3 observed

<a id="B04-01"></a>
#### B04-01 · Restore keyboard focus

**Observed** — WebKit lost focus on pointer close. Releasing the modal first restored Open map at four widths. Back recovered the connection.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:38](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L38)

<a id="B04-02"></a>
#### B04-02 · Distinguish duplicate names

**Observed** — Both browsers retraced two museum links despite two Permission labels. Missing evidence stayed unavailable and a zero step proposal opened.

**World models**  [M02 World structure, entities and relationships](#M02) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:40](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L40)

<a id="B04-03"></a>
#### B04-03 · Keep feedback on its step

**Observed** — Feedback kept the original selection. Private text stayed out of download and a shared note produced one revision.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:40](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L40) · [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:42](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L42)

[Next study](#B05) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B05"></a>
### B05 · Several applications in one project

[Authoring and review](#B) · T-016

**Question**  Can histories share sources and still change independently?

**Lineage**  Composes earlier review and oil histories with further applications in one portable file.

**Limit**  The CLI index needed further reads to locate exact uses. Legacy member identity remained untested.

**Study evidence**  [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:65](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L65) · [examples/one-project/SOURCES.md:11](../../../../examples/one-project/SOURCES.md#L11) · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:77](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L77)

**7 feature rows**  7 observed

<a id="B05-01"></a>
#### B05-01 · Disambiguate applications

**Observed** — Earlier identical titles obscured identity. IDs distinguished matching cards, picker entries and citations in both browsers.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:53](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L53)

<a id="B05-02"></a>
#### B05-02 · Alternate edits across apps

**Observed** — Twenty four edits across four applications retained earlier reviews and unaffected histories.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:55](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L55)

<a id="B05-03"></a>
#### B05-03 · Check inactive content

**Observed** — Verification rejected 144 damaged inputs including edits to inactive applications.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:55](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L55)

<a id="B05-04"></a>
#### B05-04 · Transfer selected work

**Observed** — Both browser directions via CLI and MCP kept the unfinished shared note, other step and oil B. The private oil note stayed out.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P04 Map, filter and fold](#P04)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:63](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L63)

<a id="B05-05"></a>
#### B05-05 · Play a portable project

**Observed** — The standalone page reopened Compare both versions, played the flow and preserved oil alternatives.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P06 Sequence, choice and queue](#P06)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:61](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L61) · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:63](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L63)

<a id="B05-06"></a>
#### B05-06 · Find another consumer

**Observed** — A fresh session traced the proof item to embed-review step return using scoped reads beyond the model index.

**World models**  [M02 World structure, entities and relationships](#M02) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P04 Map, filter and fold](#P04)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:65](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L65)

<a id="B05-07"></a>
#### B05-07 · Recheck contrast in view

**Observed** — All 19 uncertain results passed on retest in the sampled light and dark views.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:67](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L67)

[Next study](#B06) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B06"></a>
### B06 · Requirement to proposed flow

[Authoring and review](#B) · T-017, T-016

**Question**  Can an empty request acquire reviewable steps without losing its questions?

**Lineage**  Uses the fourth application in the shared project to compare upgrade proposals.

**Limit**  The flow describes work. Upgrade and execution remain undecided.

**Study evidence**  [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:38](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L38) · [examples/one-project/SOURCES.md:50](../../../../examples/one-project/SOURCES.md#L50) · [build\_tenants/main/dist/multiverse-lab/parallel-upgrades.json:1](../../../../build_tenants/main/dist/multiverse-lab/parallel-upgrades.json#L1)

**4 feature rows**  4 observed

<a id="B06-01"></a>
#### B06-01 · Add five steps

**Observed** — Two MCP clients reproduced the move from zero steps to five with the adoption question, other histories and separate model intact.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P02 Compose and bind](#P02) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:38](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L38)

<a id="B06-02"></a>
#### B06-02 · Compare responsibility and order

**Observed** — Two steps moved and one changed owner. Sources and earlier checks stayed visible. Comparison initially omitted rows before passing narrow and wide checks.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:40](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L40)

<a id="B06-03"></a>
#### B06-03 · Reject invalid revisions

**Observed** — Wrong identity, edited request, missing question, repeated revision and bad citation each failed.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:40](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L40)

<a id="B06-04"></a>
#### B06-04 · Match CLI and MCP selection

**Observed** — Create and revise agreed across clients. Selecting replay matched export and both browsers showed all cited sources.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:42](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L42)

[Next study](#B07) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B07"></a>
### B07 · Multiverse models its next change

[Authoring and review](#B) · T-012, T-017, T-016, T-015

**Question**  Could the kit develop and challenge its own proposed upgrade?

**Lineage**  A fifth application grows through event, assurance and interaction revisions, then adds a challenge model.

**Limit**  The proposal preserved open choices. Ten inherited descriptive links still led outside revision 5.

**Study evidence**  [examples/self-evolution/SOURCES.md:19](../../../../examples/self-evolution/SOURCES.md#L19) · [examples/self-evolution/SOURCES.md:52](../../../../examples/self-evolution/SOURCES.md#L52) · [examples/self-evolution/SOURCES.md:74](../../../../examples/self-evolution/SOURCES.md#L74) · [examples/self-evolution/SOURCES.md:110](../../../../examples/self-evolution/SOURCES.md#L110)

**6 feature rows**  5 observed · 1 partial

<a id="B07-01"></a>
#### B07-01 · Revise from Jim’s own words

**Observed** — The first four reviews grew from zero to six, eight and nine steps. Parent IDs, earlier questions and separate interpretation survived.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P06 Sequence, choice and queue](#P06)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:46](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L46) · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:55](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L55) · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:51](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L51) · [.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md:52](../../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md#L52)

<a id="B07-02"></a>
#### B07-02 · Resume revision four

**Observed** — Five apps, eleven reviews and sixteen source revisions reproduced. The export selected interaction and preserved earlier histories.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md:71](../../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#L71)

<a id="B07-03"></a>
#### B07-03 · Inspect candidate and adjustment

**Observed** — Both routes led to What must match? Both browsers inspected a stale target, returned and played nine proposal and four oil steps.

**World models**  [M07 Visits, navigation and return](#M07) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P06 Sequence, choice and queue](#P06)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:46](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L46)

<a id="B07-04"></a>
#### B07-04 · Compare selection routes

**Observed** — Pointer, Enter and MCP exports matched within each starting case. The comparison step exposed three sources and the oil review exposed two.

**World models**  [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md:48](../../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md#L48)

<a id="B07-05"></a>
#### B07-05 · Audit challenge links

**Partial** — The fifth review preserved all eleven predecessors. All 126 direct references and 20 new links resolved. Ten inherited descriptive links remained outside the project.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P03 Traverse, refine and follow](#P03)

**Sources** · Markdown sources only · [examples/self-evolution/SOURCES.md:110](../../../../examples/self-evolution/SOURCES.md#L110)

<a id="B07-06"></a>
#### B07-06 · Preserve an unsent preview

**Observed** — Both Map and List returned focus and retained the original step and revision 5 in feedback. Downloads matched before and after.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [examples/self-evolution/SOURCES.md:86](../../../../examples/self-evolution/SOURCES.md#L86)

[Next study](#B08) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B08"></a>
### B08 · The way back

[Authoring and review](#B) · T-018, T-015

**Question**  Can a destination identify which route to restore?

**Lineage**  Compares a direct list and layered canvas using the existing viewer and a separate paper layout.

**Limit**  The paused event and unaided route comparison were proposed only.

**Study evidence**  [.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md:39](../../../../.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md#L39) · [.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md:41](../../../../.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md#L41)

**4 feature rows**  2 observed · 1 proposal · 1 refuted

<a id="B08-01"></a>
#### B08-01 · Use one return address per source

**Refuted** — Oil A and B reached the same rule from the same step ID with different instructions. A destination key loses the origin.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md:39](../../../../.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md#L39) · [examples/self-evolution/SOURCES.md:84](../../../../examples/self-evolution/SOURCES.md#L84)

<a id="B08-02"></a>
#### B08-02 · Retrace four origins

**Observed** — Eight keyboard returns restored focus across Map and List with reduced motion. Close discarded the trail. MCP refused the wrong application and absent step.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P03 Traverse, refine and follow](#P03)

**Sources** · Markdown sources only · [examples/self-evolution/SOURCES.md:84](../../../../examples/self-evolution/SOURCES.md#L84) · [.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md:39](../../../../.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md#L39)

<a id="B08-03"></a>
#### B08-03 · Fit the layered sketch

**Observed** — Ten Chromium widths and six WebKit widths showed no clipping, label overlap or horizontal overflow.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md:41](../../../../.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md#L41)

<a id="B08-04"></a>
#### B08-04 · Compare pauses on both routes

**Proposal** — The proposed human trial would check drift in time, selection and focus and ask when to save a place.

**World models**  [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md:41](../../../../.ai-workspace/tickets/backlog/T-018-explore-a-layered-canvas.md#L41)

[Next study](#B09) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B09"></a>
### B09 · Replay and recovery counterexamples

[Authoring and review](#B) · T-019

**Question**  What state must a replay preserve to distinguish two histories?

**Lineage**  Combines an ordinary imported visit with three paper challenges. Later Trace covers inspection alone.

**Limit**  No executed shipment fork, faulty shortcut or service reconciliation here.

**Study evidence**  [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:37](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L37) · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:39](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L39) · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:41](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L41)

**5 feature rows**  1 observed · 4 proposal

<a id="B09-01"></a>
#### B09-01 · Walk saved history

**Observed** — After importing two models and a visit both browsers went from 7 through 6 to 5 with saved focus. Storage stayed unchanged with no further requests.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:37](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L37)

<a id="B09-02"></a>
#### B09-02 · Detect a skipped visit

**Proposal** — A paper shortcut goes straight to 5 instead of 6. A second comparison needs equal visits with different Kept sets.

**World models**  [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:39](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L39) · [examples/self-evolution/replay-study.md:24](../../../../examples/self-evolution/replay-study.md#L24) · [.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md:121](../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#L121)

<a id="B09-03"></a>
#### B09-03 · Append a correction

**Proposal** — The proposed second claim cites the first. Reading through each cutoff should distinguish the initial report from the correction.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Markdown sources only · [examples/self-evolution/replay-study.md:25](../../../../examples/self-evolution/replay-study.md#L25) · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:39](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L39)

<a id="B09-04"></a>
#### B09-04 · Fork Shipment 42

**Proposal** — On paper three hours at 5 versus 4 kW gives 15 versus 12 kWh. Throughput stays unknown and later approval must stay outside the fork.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P04 Map, filter and fold](#P04)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:30](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L30) · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:39](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L39) · [examples/self-evolution/replay-study.md:38](../../../../examples/self-evolution/replay-study.md#L38)

<a id="B09-05"></a>
#### B09-05 · Reconcile a missing Q7 reply

**Proposal** — Require isolation before restoration and matching owner evidence before resolving Q7. Even confirmed absence of effect requires a new retry decision.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md:39](../../../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md#L39) · [examples/self-evolution/replay-study.md:56](../../../../examples/self-evolution/replay-study.md#L56)

[Next study](#B10) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B10"></a>
### B10 · Executable inspection policy

[Authoring and review](#B) · T-020, T-022

**Question**  Which part of a no dispatch claim can a rule establish?

**Lineage**  A paper challenge led to four Lean claims and a generated Trace decision table.

**Limit**  Requires correct inputs, prior isolation and an empty live queue. No proof of external handlers, history authenticity or general service recovery.

**Study evidence**  [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:39](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L39) · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:47](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L47) · [build\_tenants/main/code/executive/trace/Policy.lean:18](../../../../build_tenants/main/code/executive/trace/Policy.lean#L18)

**5 feature rows**  3 observed · 1 proposal · 1 refuted

<a id="B10-01"></a>
#### B10-01 · Infer safety from handler silence

**Refuted** — A paper counterexample leaves a retry in the live queue while a disconnected handler receives zero calls.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:37](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L37)

<a id="B10-02"></a>
#### B10-02 · Challenge history and permission

**Proposal** — The proposed checks seek independent evidence for a consistent false approval and fresh permission before a direct effect after withdrawal.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:30](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L30) · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:31](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L31)

<a id="B10-03"></a>
#### B10-03 · Exclude live operations at each prefix

**Observed** — Lean 4.24.0 checked four claims with no reported axiom dependencies. The rule admits isolated inspection and excludes live requests and retries.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:45](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L45) · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:47](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L47) · [build\_tenants/main/code/executive/trace/Policy.lean:41](../../../../build_tenants/main/code/executive/trace/Policy.lean#L41)

<a id="B10-04"></a>
#### B10-04 · Inspect an unanswered request

**Observed** — The checked restart case allows inspection without settling the outcome or allowing a retry.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:47](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L47) · [build\_tenants/main/code/executive/trace/Policy.lean:57](../../../../build_tenants/main/code/executive/trace/Policy.lean#L57) · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:45](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L45)

<a id="B10-05"></a>
#### B10-05 · Regenerate the decision table

**Observed** — Generated TypeScript matched byte for byte. The input matrix covers 192 cases with 28 allowed and 164 refused.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md:47](../../../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md#L47) · [build\_tenants/main/code/executive/trace/Policy.lean:87](../../../../build_tenants/main/code/executive/trace/Policy.lean#L87) · [build\_tenants/main/tests/trace-policy.test.ts:6](../../../../build_tenants/main/tests/trace-policy.test.ts#L6)

[Next study](#B11) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B11"></a>
### B11 · Contextual Select and Inspect

[Authoring and review](#B) · T-021, T-015

**Question**  Would pointer, keyboard and conversation act on the same choice?

**Lineage**  Six paper paths use upgrade and oil. Viewer checks separately exercised selection and return.

**Limit**  The earlier viewer had no proposed queue. T-022 later binds inspection links only.

**Study evidence**  [.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md:39](../../../../.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md#L39) · [.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md:41](../../../../.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md#L41) · [.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md:43](../../../../.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md#L43) · [examples/self-evolution/interaction-study.md:18](../../../../examples/self-evolution/interaction-study.md#L18)

**3 feature rows**  1 observed · 1 proposal · 1 refuted

<a id="B11-01"></a>
#### B11-01 · Detect a missing Select

**Refuted** — Both files already selected the desired step. Seeing the correct evidence could pass even if Select did nothing.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md:39](../../../../.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md#L39) · [examples/self-evolution/SOURCES.md:88](../../../../examples/self-evolution/SOURCES.md#L88)

<a id="B11-02"></a>
#### B11-02 · Start from another step

**Observed** — Across revisions 4 and 5 pointer and Enter changed only the step. Fresh MCP exports agreed and Back restored the source link.

**World models**  [M07 Visits, navigation and return](#M07) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [examples/self-evolution/SOURCES.md:88](../../../../examples/self-evolution/SOURCES.md#L88)

<a id="B11-03"></a>
#### B11-03 · Preview and recheck a plan

**Proposal** — Paper routes bind Select, Inspect and Compare. Move focus or withdraw access between cards and stop on ambiguity or changed permission.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [examples/self-evolution/interaction-study.md:27](../../../../examples/self-evolution/interaction-study.md#L27) · [.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md:39](../../../../.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md#L39) · [.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md:41](../../../../.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md#L41)

[Next study](#B12) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B12"></a>
### B12 · Trace an inspection

[Authoring and review](#B) · T-022, T-018, T-019, T-021

**Question**  Can a reader plan, replay and branch a visit without issuing work?

**Lineage**  Converts selected paper cases into a temporary viewer and portable place scoped to a review and step.

**Limit**  Finite local inspection only. The project travels separately. Domain replay and human evaluation remain open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:40](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L40) · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:48](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L48) · [build\_tenants/main/design/COVERAGE.md:143](../../../../build_tenants/main/design/COVERAGE.md#L143)

**10 feature rows**  9 observed · 1 implemented

<a id="B12-01"></a>
#### B12-01 · Admit or refuse transitions

**Observed** — Across twelve reviews the reducer admitted 634 of 840 actions and refused 206 without changing inspected state.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:42](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L42)

<a id="B12-02"></a>
#### B12-02 · Traverse pinned sources

**Observed** — Checks covered 56 steps, 126 citations and returns, including two empty reviews. Both incoming routes survived.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:56](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L56) · [build\_tenants/main/tests/executive-trace.test.ts:62](../../../../build_tenants/main/tests/executive-trace.test.ts#L62)

<a id="B12-03"></a>
#### B12-03 · Queue inspections

**Observed** — The Executive checked 56 queues. Both browsers compared oil sources and restored their queue.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:56](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L56) · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:58](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L58) · [build\_tenants/main/tests/executive-trace.test.ts:187](../../../../build_tenants/main/tests/executive-trace.test.ts#L187)

<a id="B12-04"></a>
#### B12-04 · Cancel and revalidate choices

**Observed** — The candidate suite covered keeping completed moves on cancel and rejecting substituted origins, targets or relations.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:48](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L48) · [build\_tenants/main/tests/executive-trace.test.ts:104](../../../../build_tenants/main/tests/executive-trace.test.ts#L104) · [.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md:43](../../../../.ai-workspace/tickets/backlog/T-021-compose-contextual-actions.md#L43)

<a id="B12-05"></a>
#### B12-05 · Stop cinematic motion

**Observed** — The browser suite covered cancelling motion before a delayed visit could land.

**World models**  [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:48](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L48) · [build\_tenants/main/tests/executive-trace.mjs:233](../../../../build_tenants/main/tests/executive-trace.mjs#L233)

<a id="B12-06"></a>
#### B12-06 · Keep targets after focus moves

**Observed** — The queue case advanced one item then cancelled, leaving the remaining targets unvisited.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:48](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L48) · [build\_tenants/main/tests/executive-trace.mjs:166](../../../../build_tenants/main/tests/executive-trace.mjs#L166)

<a id="B12-07"></a>
#### B12-07 · Fork with independent Kept items

**Observed** — The browsers exercised kept records and a restored branch. The reducer case separates Kept from the visit trail.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:56](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L56) · [build\_tenants/main/tests/executive-trace.test.ts:81](../../../../build_tenants/main/tests/executive-trace.test.ts#L81)

<a id="B12-08"></a>
#### B12-08 · Transfer a place

**Observed** — The reducer made 120 save and restore trips. Both browsers exchanged places with MCP in both directions and exercised pan and zoom.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:56](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L56) · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:42](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L42)

<a id="B12-09"></a>
#### B12-09 · Reject a mismatched restoration

**Observed** — Switching revisions blocked restoration. Twelve retries were refused, exports stayed unchanged and monitors saw no extra requests or storage writes.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:56](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L56) · [build\_tenants/main/tests/executive-trace.test.ts:142](../../../../build_tenants/main/tests/executive-trace.test.ts#L142)

<a id="B12-10"></a>
#### B12-10 · Reserve room for cancellation

**Implemented** — The test fills a 128 event history, refuses further movement and checks seeking to the beginning after restore.

**World models**  [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/tests/executive-trace.test.ts:157](../../../../build_tenants/main/tests/executive-trace.test.ts#L157)

[Next study](#B13) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B13"></a>
### B13 · Share a navigation log

[Authoring and review](#B) · T-023, T-022

**Question**  Can a reader show where a visit went wrong after leaving Trace?

**Lineage**  Adds an optional journal alongside the existing place and manual feedback routes.

**Limit**  Controlled clipboards and local browsers only. Titles and IDs can disclose details. Recipient comprehension remains open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:40](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L40) · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:54](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L54) · [build\_tenants/main/design/COVERAGE.md:145](../../../../build_tenants/main/design/COVERAGE.md#L145)

**8 feature rows**  8 observed

<a id="B13-01"></a>
#### B13-01 · Retain failed attempts

**Observed** — Back and refused restore remained visible. Journal checks tracked the queue target, cursor, branch and stop after close.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:42](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L42) · [build\_tenants/main/tests/navigation-log.test.ts:42](../../../../build_tenants/main/tests/navigation-log.test.ts#L42)

<a id="B13-02"></a>
#### B13-02 · Record interrupted movement

**Observed** — Wide and phone previews covered motion stop, queue, branch, Map and place refusal from the wrong step.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:52](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L52)

<a id="B13-03"></a>
#### B13-03 · Bound the preview

**Observed** — The log retained 48 of 57 actions and reported nine omissions. Journal checks group camera changes within an 8 KiB preview.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:52](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L52) · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:40](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L40) · [build\_tenants/main/tests/navigation-log.test.ts:99](../../../../build_tenants/main/tests/navigation-log.test.ts#L99)

<a id="B13-04"></a>
#### B13-04 · Filter before copying

**Observed** — Standalone and embedded checks excluded private drafts and pasted input with controlled clipboards.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:42](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L42) · [build\_tenants/main/tests/navigation-log.test.ts:78](../../../../build_tenants/main/tests/navigation-log.test.ts#L78)

<a id="B13-05"></a>
#### B13-05 · Clear without moving

**Observed** — Clear preserved selection and camera and invalidated a late copy notice.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:52](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L52) · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:42](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L42)

<a id="B13-06"></a>
#### B13-06 · Keep project export stable

**Observed** — The packaged MCP regression checked nine pins and three queues with unchanged project export.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P06 Sequence, choice and queue](#P06)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:50](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L50)

<a id="B13-07"></a>
#### B13-07 · Recover from denied clipboard access

**Observed** — The embedded browser check kept exact text selectable after a blocked copy. Clearing preserved the visit.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:42](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L42) · [build\_tenants/main/tests/executive-navigation-log.mjs:137](../../../../build_tenants/main/tests/executive-navigation-log.mjs#L137)

<a id="B13-08"></a>
#### B13-08 · Clear a route on revision change

**Observed** — The browser checks covered dropping the old route on a switch between revisions with identical titles.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md:42](../../../../.ai-workspace/tickets/backlog/T-023-share-a-navigation-log.md#L42) · [build\_tenants/main/tests/executive-navigation-log.mjs:166](../../../../build_tenants/main/tests/executive-navigation-log.mjs#L166)

[Next study](#B14) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B14"></a>
### B14 · Paired evidence beside a conversation

[Authoring and review](#B) · T-024, T-022

**Question**  Can a delayed citation still refer to A while the modeller explores B?

**Lineage**  Adds a paired session to manual Trace transfer. Scripted SDK calls stood in for the assistant.

**Limit**  Uncoached recognition, actual conversational consent and what a live host says after withdrawal remain unknown.

**Study evidence**  [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:139](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L139) · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:152](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L152) · [build\_tenants/main/design/COVERAGE.md:147](../../../../build_tenants/main/design/COVERAGE.md#L147)

**5 feature rows**  5 observed

<a id="B14-01"></a>
#### B14-01 · Limit a paired grant

**Observed** — The scripted suite exercised one use permissions, superseded messages, changed revision, disconnect and fresh pairing.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:139](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L139) · [build\_tenants/main/tests/executive-sidecar.mjs:85](../../../../build_tenants/main/tests/executive-sidecar.mjs#L85) · [build\_tenants/main/tests/executive-sidecar.mjs:274](../../../../build_tenants/main/tests/executive-sidecar.mjs#L274)

<a id="B14-02"></a>
#### B14-02 · Identify the incoming ledger link

**Observed** — The notice named Follow the layers over Go straight there at the same record. One Back recovered the direct route, pan, 120% zoom, scroll and canvas focus.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:143](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L143)

<a id="B14-03"></a>
#### B14-03 · Follow the credit citation

**Observed** — The notice retained Agree a credit while Ledger proposal stayed selected. Follow showed the commercial decision. Back restored the ledger, camera, scroll and keyboard focus.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:144](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L144)

<a id="B14-04"></a>
#### B14-04 · Withhold a stale answer

**Observed** — Loss originally produced an obsolete acknowledgement. Per request checks withheld replies on loss and withdrawal during a request.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:146](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L146)

<a id="B14-05"></a>
#### B14-05 · Reverify a fresh link

**Observed** — Reusing a tab first stranded the disconnected page. New links restarted verification. Corrected pointer probes checked the focused element on both journeys.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:146](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L146)

[Next study](#B15) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B15"></a>
### B15 · Workspace in browser and panel

[Authoring and review](#B) · T-024

**Question**  Can both surfaces start from Projects and exchange a selected item?

**Lineage**  Extends the paired application trial to standalone opening and model investigations in a sandboxed AppBridge host.

**Limit**  Native picker responses were controlled. Real folder retention after restart remains unknown.

**Study evidence**  [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:121](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L121) · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:59](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L59) · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:61](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L61)

**7 feature rows**  6 observed · 1 partial

<a id="B15-01"></a>
#### B15-01 · Open the example locally

**Observed** — The original page failed direct opening. Packaged checks subsequently covered the example offline. Limiting Escape to the evidence dialog kept Trace open.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:121](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L121) · [build\_tenants/main/tests/executive-sidecar.mjs:316](../../../../build_tenants/main/tests/executive-sidecar.mjs#L316)

<a id="B15-02"></a>
#### B15-02 · Replace a project deliberately

**Observed** — The packaged cases covered a wrong project, pin retry, cancellation, switching and forgetting.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:121](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L121) · [build\_tenants/main/tests/executive-sidecar.mjs:335](../../../../build_tenants/main/tests/executive-sidecar.mjs#L335)

<a id="B15-03"></a>
#### B15-03 · Remember a verified folder

**Partial** — Controlled picker cases covered cancellation, changed bytes and lost access. Jim initially saw Downloads. Actual restart behaviour remains open.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:121](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L121) · [build\_tenants/main/tests/executive-sidecar.mjs:398](../../../../build_tenants/main/tests/executive-sidecar.mjs#L398)

<a id="B15-04"></a>
#### B15-04 · Start on the project shelf

**Observed** — The old service landed on a review. Rechecks covered the neutral shelf, creation and visible evidence after narrow scrolling hid the notice.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:61](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L61)

<a id="B15-05"></a>
#### B15-05 · Browse during a model answer

**Observed** — The delayed citation left both model investigations at visit two. Back recovered that visit after following.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:59](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L59)

<a id="B15-06"></a>
#### B15-06 · Revalidate a model share

**Observed** — Save retained pairing. Changing the model set revoked the share. Host fallback kept a browser invitation available.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:59](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L59)

<a id="B15-07"></a>
#### B15-07 · Work without host storage

**Observed** — The sandbox blocked saving at first. Session fallback checks passed and the panel saved a world revision and reran a draft without interchange traffic.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:59](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L59) · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:61](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L61)

[Next study](#B16) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B16"></a>
### B16 · Sidecar calculus comparison

[Authoring and review](#B) · T-024

**Question**  Which message sequences share a form across five subjects?

**Lineage**  Revision 2 compares the earlier interaction cases with existing build chain patterns using controlled time.

**Limit**  Only finite recordings were compared. Transient IDs were omitted from the retained comparison. Application permission and expiry remain local.

**Study evidence**  [examples/sidecar-calculus/README.md:3](../../../../examples/sidecar-calculus/README.md#L3) · [examples/sidecar-calculus/README.md:7](../../../../examples/sidecar-calculus/README.md#L7) · [examples/sidecar-calculus/README.md:25](../../../../examples/sidecar-calculus/README.md#L25) · [examples/sidecar-calculus/README.md:27](../../../../examples/sidecar-calculus/README.md#L27)

**5 feature rows**  4 observed · 1 implemented

<a id="B16-01"></a>
#### B16-01 · Factor repeated transitions

**Observed** — Twenty five trials yielded 245 transitions in five forms. The in memory recording took 231236 bytes versus 37583 for expressions and arguments.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:63](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L63) · [examples/sidecar-calculus/README.md:11](../../../../examples/sidecar-calculus/README.md#L11) · [examples/sidecar-calculus/comparison.json:11](../../../../examples/sidecar-calculus/comparison.json#L11)

<a id="B16-02"></a>
#### B16-02 · Compare ordered expansions

**Observed** — The comparison marked pure update, command routing, replay, ordered traversal and decision after reading as matches for these cases.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P08 Record events, fold and replay](#P08) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [examples/sidecar-calculus/comparison.json:15](../../../../examples/sidecar-calculus/comparison.json#L15) · [examples/sidecar-calculus/README.md:9](../../../../examples/sidecar-calculus/README.md#L9)

<a id="B16-03"></a>
#### B16-03 · Distinguish local and guided moves

**Observed** — Host guidance used three acknowledgements. Local Follow used two and a separate action. Both returned without another command.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [examples/sidecar-calculus/README.md:23](../../../../examples/sidecar-calculus/README.md#L23) · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:63](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L63)

<a id="B16-04"></a>
#### B16-04 · Keep ignored inputs in replay

**Observed** — Trials included withdrawal, loss and rejected receipts. A late Show after loss produced no visit.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [examples/sidecar-calculus/README.md:7](../../../../examples/sidecar-calculus/README.md#L7) · [examples/sidecar-calculus/README.md:19](../../../../examples/sidecar-calculus/README.md#L19) · [examples/sidecar-calculus/comparison.json:11](../../../../examples/sidecar-calculus/comparison.json#L11)

<a id="B16-05"></a>
#### B16-05 · Bound outstanding work

**Implemented** — The documented service allows one pending request, 128 KiB messages, two minute invitations, a 30 second lease and four second confirmation.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [examples/sidecar-calculus/README.md:25](../../../../examples/sidecar-calculus/README.md#L25) · [examples/sidecar-calculus/comparison.json:4](../../../../examples/sidecar-calculus/comparison.json#L4)

[Next study](#B17) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B17"></a>
### B17 · Private Trace after restart

[Authoring and review](#B) · T-025, T-024

**Question**  Can two observers resume distinct places over identical project bytes?

**Lineage**  Extends independent place values to separate local browser profiles with a clean third profile.

**Limit**  The dedicated origin supports local persistence. File and restricted panel places are temporary. No concurrent HUD or account isolation claim.

**Study evidence**  [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:117](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L117) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:45](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L45) · [.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md:44](../../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md#L44)

**8 feature rows**  8 observed

<a id="B17-01"></a>
#### B17-01 · Restore independent ledger views

**Observed** — One profile recovered Layers with Sources at 120%. The other recovered the direct path with Path at 80%. Back reached different origins.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:103](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L103) · [build\_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/ledger-one.json:5](../../../../build_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/ledger-one.json#L5) · [build\_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/ledger-two.json:5](../../../../build_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/ledger-two.json#L5)

<a id="B17-02"></a>
#### B17-02 · Restore independent oil selections

**Observed** — Credit and ledger each returned to Review adjustments. Focus, scroll, pan, kept count and review ID matched.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M13 Concrete domain models and fixtures](#M13) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:103](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L103) · [build\_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/oil-one.json:6](../../../../build_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/oil-one.json#L6) · [build\_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/oil-two.json:6](../../../../build_tenants/main/dist/multiverse-lab/t024-t025-recovery/evidence/chromium/recovery/oil-two.json#L6)

<a id="B17-03"></a>
#### B17-03 · Restart with fresh disclosure

**Observed** — Logs contained only opening events. Old requests failed. Only a fresh share disclosed a point.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:103](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L103)

<a id="B17-04"></a>
#### B17-04 · Keep a draft behind another revision

**Observed** — Opening an earlier review preserved feedback on the review behind it.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:103](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L103) · [build\_tenants/main/tests/sidecar-recovery.mjs:250](../../../../build_tenants/main/tests/sidecar-recovery.mjs#L250)

<a id="B17-05"></a>
#### B17-05 · Resolve a moved project

**Observed** — A moved copy resumed. Changed bytes failed and a different project with the same name started clean.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:105](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L105)

<a id="B17-06"></a>
#### B17-06 · Separate removal from shortcuts

**Observed** — Cancellation and removing a shortcut retained the place. A stale tab could not recreate it. Confirmed removal cleared a damaged place and saving worked again.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:105](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L105)

<a id="B17-07"></a>
#### B17-07 · Identify a resumed record

**Observed** — Narrow captures exposed low contrast on the ID and a save control without visible fill. Both checks passed after styling changed.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:107](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L107)

<a id="B17-08"></a>
#### B17-08 · Detect denied storage

**Observed** — Retrying an unchanged value hid failure. Moving the camera before denial made the readback distinguishable.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:107](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L107) · [build\_tenants/main/tests/sidecar-recovery.mjs:210](../../../../build_tenants/main/tests/sidecar-recovery.mjs#L210)

[Next study](#B18) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B18"></a>
### B18 · Named views in model projects

[Authoring and review](#B) · T-025

**Question**  What can a second observer receive without the first person’s private state?

**Lineage**  Adds confirmed views to model project export. Model data and the older personal copy travel separately.

**Limit**  A downloaded copy remains with its reader. No remote withdrawal follows from editing future exports.

**Study evidence**  [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:83](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L83) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:91](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L91)

**7 feature rows**  7 observed

<a id="B18-01"></a>
#### B18-01 · Distinguish project formats

**Observed** — Model and application readers rejected one another’s format even with matching IDs. The first browser build needed replacement.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:83](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L83) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:87](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L87)

<a id="B18-02"></a>
#### B18-02 · Confirm a view for export

**Observed** — Cancellation left export unchanged. Private movement and search after confirmation also preserved the file.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:85](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L85)

<a id="B18-03"></a>
#### B18-03 · Visit from another client

**Observed** — Build chain and oil files crossed from browser to sandboxed App. Back restored the private copy and saved status. Neither connection shared a selection and both requests failed.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:85](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L85)

<a id="B18-04"></a>
#### B18-04 · Return to overview after reload

**Observed** — A new STDO investigation retained the chosen view across reload and returned to overview on Back.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:85](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L85)

<a id="B18-05"></a>
#### B18-05 · Reject unsupported edits

**Observed** — Replay rejected stale edits, changed stamps and unsupported evidence. Another project ID led back to the shelf without writing.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:87](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L87)

<a id="B18-06"></a>
#### B18-06 · Reconcile a model save

**Observed** — Failed writing retained the previous record. Lost replies required reading the private place and names together.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:87](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L87)

<a id="B18-07"></a>
#### B18-07 · Check source substitutions

**Observed** — The source check passed 22 inputs, eight frames, 15 publication files and 22 reader responses. Copies with older host or storage failed.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:87](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L87)

[Next study](#B19) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B19"></a>
### B19 · Application Trace view exchange

[Authoring and review](#B) · T-025

**Question**  Can a recipient visit one named perspective while retaining their own route?

**Lineage**  Application views use a separate companion file with a name, selection and camera alongside the verified project.

**Limit**  Scripted profiles needed separate grants. No remote revocation, migration or transfer of simulation runs was shown.

**Study evidence**  [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:53](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L53) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:59](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L59) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:45](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L45)

**5 feature rows**  5 observed

<a id="B19-01"></a>
#### B19-01 · Transfer one named view

**Observed** — Two packaged transfer observations matched companion digests. Outside polling each party sent only a pairing request.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P02 Compose and bind](#P02) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:59](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L59) · [build\_tenants/main/dist/multiverse-lab/t025-application-views-evidence/chromium/ledger-view.json:4](../../../../build_tenants/main/dist/multiverse-lab/t025-application-views-evidence/chromium/ledger-view.json#L4)

<a id="B19-02"></a>
#### B19-02 · Validate companion scope

**Observed** — Extra fields, missing evidence, stale scope and a removed model failed. A wrong application could neither open nor replace a confirmed view.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:55](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L55)

<a id="B19-03"></a>
#### B19-03 · Separate profile grants

**Observed** — An active connection blocked the initial attempt. A fresh MCP process between profiles separated the grants.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:55](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L55)

<a id="B19-04"></a>
#### B19-04 · Return through the recipient’s path

**Observed** — After correcting a hidden duplicate in the probe both cases restored the visible 80% view. Another Back recovered the direct or adjustment origin. A clean profile used its opening.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:55](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L55)

<a id="B19-05"></a>
#### B19-05 · Hold a share across a visit

**Observed** — Browser and panel retained the ledger share while visiting credit. Only Follow used the original citation.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:55](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L55)

[Next study](#B20) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="B20"></a>
### B20 · Private bookmarks and appearance

[Authoring and review](#B) · T-025

**Question**  Can an observer separately forget a resume point, a bookmark and a display choice?

**Lineage**  Builds local preferences and multiple routes on the earlier single place and companion tests.

**Limit**  Two browser engines and a restricted test panel only. Real client accessibility and independent evaluation remain open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:67](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L67) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:73](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L73) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:125](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L125)

**8 feature rows**  8 observed

<a id="B20-01"></a>
#### B20-01 · Keep distinct private routes

**Observed** — Dedicated profiles restored different routes. Changed files and stale access were rejected.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:67](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L67) · [build\_tenants/main/tests/sidecar-recovery.mjs:427](../../../../build_tenants/main/tests/sidecar-recovery.mjs#L427)

<a id="B20-02"></a>
#### B20-02 · Remove only the chosen memory

**Observed** — The packaged cases cover cancelling removal, deleting one bookmark and forgetting Resume while retaining Private direct and plain appearance.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:73](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L73) · [build\_tenants/main/tests/sidecar-recovery.mjs:494](../../../../build_tenants/main/tests/sidecar-recovery.mjs#L494) · [build\_tenants/main/tests/sidecar-recovery.mjs:508](../../../../build_tenants/main/tests/sidecar-recovery.mjs#L508)

<a id="B20-03"></a>
#### B20-03 · Reset display independently

**Observed** — The reset case removes plain appearance while retaining bookmark storage and leaving the other profile unchanged.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:73](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L73) · [build\_tenants/main/tests/sidecar-recovery.mjs:519](../../../../build_tenants/main/tests/sidecar-recovery.mjs#L519)

<a id="B20-04"></a>
#### B20-04 · Recover uncertain bookmark operations

**Observed** — Denied removal preserved the good record. Lost readback recovered without a second write.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:67](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L67)

<a id="B20-05"></a>
#### B20-05 · Exclude private markers

**Observed** — Temporary clients kept a local marker out of both the companion and the MCP share.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:67](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L67) · [build\_tenants/main/dist/multiverse-lab/t025-private-places-evidence/chromium/oil-view.json:4](../../../../build_tenants/main/dist/multiverse-lab/t025-private-places-evidence/chromium/oil-view.json#L4)

<a id="B20-06"></a>
#### B20-06 · Read results on a narrow panel

**Observed** — Light text on white and a clipped result prompted colour and visibility checks in both engines.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:67](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L67)

<a id="B20-07"></a>
#### B20-07 · Name items in a restricted panel

**Observed** — Bookmark and preview failures reproduced independently. A local control passed under unchanged scripts only permissions without sending a selection.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:125](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L125)

<a id="B20-08"></a>
#### B20-08 · Measure the board before keyboard use

**Observed** — With the first resize notice withheld both starting dimensions were wrong. Immediate measurement passed both keyboard checks and 40 further starts.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:125](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L125)

[Next study](#C01) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C01"></a>
### C01 · Builder queue and cameras

[Play and one world](#C) · T-026

**Question**  What frees B and what survives a camera change?

**Lineage**  The first isometric trial used the inducted Builder example. The second added a top-down camera.

**Limit**  One active and one waiting item. Oil had only a headless witness here.

**Study evidence**  [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:99](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L99) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:107](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L107) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:111](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L111)

**6 feature rows**  6 observed

<a id="C01-01"></a>
#### C01-01 · Reproduce the decision

**Observed** — Fresh extraction and retained bindings produced identical saved comparisons.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:99](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L99)

<a id="C01-02"></a>
#### C01-02 · Fork at the request

**Observed** — After the tick 2 request, withholding and accepting diverged at tick 3. Completion, release and eligibility followed at ticks 4 through 6.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P06 Sequence, choice and queue](#P06)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:99](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L99)

<a id="C01-03"></a>
#### C01-03 · Check saved history

**Observed** — Altered records and unavailable implementations were rejected.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P08 Record events, fold and replay](#P08)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:99](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L99)

<a id="C01-04"></a>
#### C01-04 · Swap runner and display

**Observed** — Diagnostics and spare capacity varied across four pairs. The trace and eligibility held and restoring the old runner recovered the original.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:105](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L105)

<a id="C01-05"></a>
#### C01-05 · Switch cameras in place

**Observed** — After a collapsed canvas was repaired, paused, timed and restart checks passed with identical exported history.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:115](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L115)

<a id="C01-06"></a>
#### C01-06 · Rewind without leaking the future

**Observed** — The later T-027 suite checked JSON restore, ignored stale timers, rejected invented parents and protected the shared prefix. Rewind hid later choices and evidence.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:288](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L288) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:289](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L289) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:291](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L291)

[Next study](#C02) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C02"></a>
### C02 · Shipment and G7 recovery

[Play and one world](#C) · T-026

**Question**  Can a player distinguish delayed evidence from a stopped handover?

**Lineage**  The lab added oil to both cameras. Handover then added a scheduler and a recorded decision.

**Limit**  The handover uses one non-preemptive lane. An unaided explanation of the stops remained open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:123](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L123) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:135](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L135) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:139](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L139)

**9 feature rows**  9 observed

<a id="C02-01"></a>
#### C02-01 · Hide a late entry

**Observed** — The oil reviewer could not see the later entry at cutoff.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:123](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L123)

<a id="C02-02"></a>
#### C02-02 · Change a runner in a copy

**Observed** — Both runners reproduced both timelines. Changing units to starts per hour was refused with consumer paths.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:123](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L123)

<a id="C02-03"></a>
#### C02-03 · Check early acceptance

**Observed** — The later T-027 regression run confirmed the three-minute window, reviewer availability and permission, paused restore and rejection of inconsistent history.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:21](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L21) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:22](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L22) · [build\_tenants/main/tests/delivery-play.test.ts:63](../../../../build_tenants/main/tests/delivery-play.test.ts#L63)

<a id="C02-04"></a>
#### C02-04 · Change the handover lock

**Observed** — The later T-027 suite distinguished worker loss before review from circular dependency. Releasing the lock enabled fresh review.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P10 Branch and simulate](#P10)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:88](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L88) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:89](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L89) · [build\_tenants/main/tests/handover.test.ts:36](../../../../build_tenants/main/tests/handover.test.ts#L36)

<a id="C02-05"></a>
#### C02-05 · Distinguish timeout from deadlock

**Observed** — The later T-027 controls separated the cycle from feeders and ready work. Human delay supplied neither a cycle nor consent.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:90](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L90) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:267](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L267) · [build\_tenants/main/tests/schedule.test.ts:13](../../../../build_tenants/main/tests/schedule.test.ts#L13)

<a id="C02-06"></a>
#### C02-06 · Recover the G7 decision

**Observed** — Restart used the record made at decision time. A wrong or inaccessible record required escalation.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:135](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L135)

<a id="C02-07"></a>
#### C02-07 · Exercise scheduler paths

**Observed** — Graph checks covered 625 reply patterns on four tasks. Both choices ran across 48 plans with restoration after every new branch event.

**World models**  [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:137](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L137)

<a id="C02-08"></a>
#### C02-08 · Enter from the shelf

**Observed** — The private examples entry opened from the sidecar and extracted examples and MCP checks passed in two engines.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:135](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L135) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:137](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L137)

<a id="C02-09"></a>
#### C02-09 · Avoid repeating a decision

**Observed** — The later T-027 suite verified the saved cursor, fork and events. Recovery required the exact case, revision, reviewer and outcome without another decision.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:91](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L91) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:93](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L93) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:94](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L94)

[Next study](#C03) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C03"></a>
### C03 · Trace B and change the setup

[Play and one world](#C) · T-026

**Question**  Can a player follow the cause, change an assumption and return?

**Lineage**  Trace extended the queue. The event cue covered the floor and setup started fresh copies.

**Limit**  Slot experiments are local. Some contrast checks stayed inconclusive.

**Study evidence**  [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:147](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L147) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:155](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L155) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:173](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L173)

**7 feature rows**  6 observed · 1 refuted

<a id="C03-01"></a>
#### C03-01 · Inspect the source path

**Observed** — Trace B opened eleven items separating Method controls, Builder observations and assumptions. Missing and ambiguous references failed.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:147](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L147) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:149](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L149)

<a id="C03-02"></a>
#### C03-02 · Resume the paused branch

**Observed** — Keyboard return restored camera, zoom, station, inspection queue, focus and saved bytes.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:149](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L149)

<a id="C03-03"></a>
#### C03-03 · Track a visible event

**Observed** — Both cameras showed a marker. Narrow and magnified layouts also showed the route below the floor.

**World models**  [M09 Representation, overlays and motion](#M09) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:155](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L155)

<a id="C03-04"></a>
#### C03-04 · Keep inspector focus

**Observed** — A late close stole a new selection in both inspectors. Three repeats passed after repair. An overlapping Trace run timed out before the solo pass.

**World models**  [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:157](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L157)

<a id="C03-05"></a>
#### C03-05 · Start via form in restricted host

**Refuted** — The standalone examples worked but script-only embedding silently left the original active.

**World models**  [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:169](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L169)

<a id="C03-06"></a>
#### C03-06 · Set slots and event budget

**Observed** — Across 256 setups missing capacity withheld computation. Two slots made B eligible immediately and three events stopped before release. Corrected examples and offline return passed.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P18 Schedule computation within resource limits](#P18)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:173](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L173) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:181](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L181)

<a id="C03-07"></a>
#### C03-07 · Offer only available destinations

**Observed** — Both engines checked the shelf and conditional project review across 16 widths with no automatic request, opener or referrer.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:181](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L181)

[Next study](#C04) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C04"></a>
### C04 · Standalone Play capabilities

[Play and one world](#C) · T-026

**Question**  Can replay and presentation change independently of scheduling?

**Lineage**  Extracted composition, replay, two queues and two views from the Builder exercise.

**Limit**  Headless module checks cover a trusted local example. They establish no player assessment.

**Study evidence**  [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:195](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L195) · [build\_tenants/main/dist/multiverse-lab/play-capabilities/README.md:17](../../../../build_tenants/main/dist/multiverse-lab/play-capabilities/README.md#L17)

**5 feature rows**  5 observed

<a id="C04-01"></a>
#### C04-01 · Replay without queue code

**Observed** — The recorded example passed alone. A first event numbered two was refused.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:193](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L193) · [build\_tenants/main/dist/multiverse-lab/play-capabilities/README.md:18](../../../../build_tenants/main/dist/multiverse-lab/play-capabilities/README.md#L18)

<a id="C04-02"></a>
#### C04-02 · Separate rule checks

**Observed** — Early imports pulled in both queues. Later oil and handover checks ran without them and changing oil broke only its own check.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:191](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L191) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:193](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L193)

<a id="C04-03"></a>
#### C04-03 · Rebuild and roll back a view

**Observed** — Partial trees reproduced six outputs. Display two rolled back alone. All four pairs retained divergence at three and eligibility at six.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:193](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L193) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:195](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L195)

<a id="C04-04"></a>
#### C04-04 · Bound composition

**Observed** — The exported setup contract allows one or two slots and an event bound from one to 64. The later T-027 suite checked empty starts at every allowed bound on both runners.

**World models**  [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/play-capabilities/README.md:17](../../../../build_tenants/main/dist/multiverse-lab/play-capabilities/README.md#L17) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:239](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L239)

<a id="C04-05"></a>
#### C04-05 · Guard each append

**Observed** — In the later T-027 suite, out-of-order and unrelated events failed before advancement. Ambiguous or exhausted runners could emit nothing.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:248](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L248) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:249](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L249) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:250](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L250)

[Next study](#C05) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C05"></a>
### C05 · Private player and narrow panel

[Play and one world](#C) · T-026

**Question**  Can repeated visits and small layouts preserve the trial?

**Lineage**  The player consolidated earlier cases and added a narrow board. Its saved-run pilot failed before repair.

**Limit**  Scripted sidecar evidence leaves actual host use and manual assessment open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:199](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L199) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:225](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L225) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:256](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L256)

**6 feature rows**  4 observed · 2 refuted

<a id="C05-01"></a>
#### C05-01 · Reopen in the same turn

**Refuted** — A second opening timed out. Both the frozen package and current source lost it.

**World models**  [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:199](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L199)

<a id="C05-02"></a>
#### C05-02 · Identify each dialog visit

**Observed** — An opening identity isolated delayed closes. The later frozen suite passed.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:201](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L201) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:209](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L209)

<a id="C05-03"></a>
#### C05-03 · Read small station controls

**Observed** — The 320 pixel check exposed absent buttons. Both camera layouts gained role-filtered controls and the repaired board passed.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:219](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L219) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:235](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L235)

<a id="C05-04"></a>
#### C05-04 · Restore the pilot floor

**Refuted** — Three saved-run checks failed and reopening produced a two-pixel canvas despite matching builds.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:221](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L221)

<a id="C05-05"></a>
#### C05-05 · Measure the reopened board

**Observed** — Direct measurement and resize observation passed all three restarts and the later packaged checks.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:223](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L223) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:225](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L225) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:235](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L235)

<a id="C05-06"></a>
#### C05-06 · Check packaged isolation

**Observed** — Both engines passed 50 sidecar checks each and the induction remained byte-identical.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:256](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L256)

[Next study](#C06) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C06"></a>
### C06 · Visibility prediction

[Play and one world](#C) · T-026

**Question**  When can a reviewer prove a prediction wrong?

**Lineage**  A separate comparison module received only visible shipment events and the clock. The player added rewind and reopen.

**Limit**  One observer, one event and service record on one local day. The caller scopes the reports.

**Study evidence**  [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:233](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L233) · [build\_tenants/main/dist/multiverse-lab/visibility-1/README.md:19](../../../../build_tenants/main/dist/multiverse-lab/visibility-1/README.md#L19) · [build\_tenants/main/dist/multiverse-lab/visibility-1/README.md:30](../../../../build_tenants/main/dist/multiverse-lab/visibility-1/README.md#L30)

**5 feature rows**  5 observed

<a id="C06-01"></a>
#### C06-01 · Classify a prediction

**Observed** — The isolated checker returned agreement, difference, missing evidence and conflict.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:233](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L233) · [build\_tenants/main/dist/multiverse-lab/visibility-1/README.md:25](../../../../build_tenants/main/dist/multiverse-lab/visibility-1/README.md#L25)

<a id="C06-02"></a>
#### C06-02 · Reject invalid reports

**Observed** — Forged fields, future knowledge and unsupported clocks failed without echoing the payload.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:233](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L233)

<a id="C06-03"></a>
#### C06-03 · Separate divergence from discovery

**Observed** — At cutoff judgement was withheld. The 17:55 divergence became provable at 18:07 or at 17:57 in the earlier-entry copy.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P10 Branch and simulate](#P10)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:237](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L237)

<a id="C06-04"></a>
#### C06-04 · Rewind private knowledge

**Observed** — Rewind hid later evidence. Reopen cleared the prediction without changing saved bytes. Both local MCP cases stayed private.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:237](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L237)

<a id="C06-05"></a>
#### C06-05 · Reorder reports safely

**Observed** — Later T-027 controls preserved conflicting accounts and earliest usable support regardless of order. Role and time changes revealed no later entry.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:332](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L332) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:334](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L334) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:335](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L335)

[Next study](#C07) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C07"></a>
### C07 · G7 stack comparison

[Play and one world](#C) · T-027

**Question**  How do resource limits and weights affect the same batch?

**Lineage**  Adds alternative realisations to Play with a separate measured sample and an estimated cloud configuration.

**Limit**  One ordered synthetic batch. The warm pool provides neither isolated space nor cost. Independent review and preference identity remained open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:84](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L84) · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:92](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L92) · [build\_tenants/main/design/COVERAGE.md:28](../../../../build_tenants/main/design/COVERAGE.md#L28) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:285](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L285)

**10 feature rows**  8 observed · 1 partial · 1 refuted

<a id="C07-01"></a>
#### C07-01 · Bind and run two stacks

**Observed** — A.1 finished at 850 ms and B.1 at 950 ms. Separately built capacity, execution and weighting modules reproduced the comparison.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:84](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L84)

<a id="C07-02"></a>
#### C07-02 · Substitute a compatible stack

**Observed** — The same runner accepted compatible substitutions and refused invalid units, scope or missing fields. EC2 checks kept per-instance limits explicit.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:295](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L295) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:298](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L298)

<a id="C07-03"></a>
#### C07-03 · Rank feasible alternatives

**Observed** — Reweighting reversed 0.60 and 0.40. Equal weights tied at 0.50. Reweighting preserved both traces without rerunning them. Raw durations retained differences lost to rounding.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:84](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L84) · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:293](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L293)

<a id="C07-04"></a>
#### C07-04 · Remove a worker

**Observed** — The A.1 copy stopped at 1,102 ms. The original remained available.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:84](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L84)

<a id="C07-05"></a>
#### C07-05 · Measure four Node workers

**Partial** — All outputs matched G7 for 1,000 repeated confirmations in 58.45 ms on one warm pool. Memory and price stayed unknown.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:76](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L76) · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:86](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L86)

<a id="C07-06"></a>
#### C07-06 · Apply an EC2 estimate

**Observed** — A local button worked in both engines after restricted forms failed. Missing cost withheld a ranking when cost mattered.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:86](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L86)

<a id="C07-07"></a>
#### C07-07 · Follow a source and return

**Observed** — A nested close initially lost the outer trial. After repair the application routes restored event, camera, zoom, station and keyboard focus.

**World models**  [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:78](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L78) · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:84](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L84) · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:88](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L88)

<a id="C07-08"></a>
#### C07-08 · Identify weight and location semantics

**Refuted** — One preference name covered different weights. No rule read location. The recorded scores cannot establish either capability.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md:466](../../../../.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md#L466) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:285](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L285)

<a id="C07-09"></a>
#### C07-09 · Protect a saved trial

**Observed** — The retained offline run covered paused reload, stale timers and forged history, revision, settings and branch.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log:297](../../../../build_tenants/main/dist/multiverse-lab/t027-stacks-evidence/offline.log#L297) · [build\_tenants/main/tests/stacks.test.ts:93](../../../../build_tenants/main/tests/stacks.test.ts#L93)

<a id="C07-10"></a>
#### C07-10 · Open saved comparisons privately

**Observed** — Both engines opened four examples and passed five packaged interchange and isolation probes.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:88](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L88)

[Next study](#C08) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C08"></a>
### C08 · Failed worker map

[Play and one world](#C) · T-027

**Question**  Can the player diagnose a missed deadline on the floor?

**Lineage**  A separate map opened a paused failure from the frozen stack comparison with both options visible.

**Limit**  Labels and shortcuts remained hypotheses for an unaided trial.

**Study evidence**  [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/Study.md:3](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/Study.md#L3) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/Study.md:7](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/Study.md#L7)

**12 feature rows**  8 observed · 4 implemented

<a id="C08-01"></a>
#### C08-01 · Focus the failed station

**Observed** — Scripted inspection exposed the 102 ms overrun. Focus, zoom and eight widths passed.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/last:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/last#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:599](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L599) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium#L1)

<a id="C08-02"></a>
#### C08-02 · Queue inspections and recover

**Observed** — The check covered queue, priority, original and source path with no outgoing requests. Preference switched between B.1 and A.1.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/last:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/last#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:571](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L571)

<a id="C08-03"></a>
#### C08-03 · Inspect privately in MCP

**Observed** — The two engines passed inspection and return. The scripted path checked WM-05, Workers at event five and zero share or follow messages.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium:2](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium#L2) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-webkit:2](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-webkit#L2) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:606](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L606) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:615](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L615)

<a id="C08-04"></a>
#### C08-04 · Return from a rule to the same camera

**Observed** — Workers showed 334 × 3 ms. Zoom exposed WM-05 and Back retained Top down at event five. Right-clicking Limits also exposed WM-05.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/last:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/last#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:550](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L550) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:554](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L554) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:557](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L557) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:564](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L564)

<a id="C08-05"></a>
#### C08-05 · Inspect stations in order

**Observed** — Shift-clicks queued Batch then Review. Next selected Batch and Clear removed Next. The MCP route separately queued Workers before visiting Limits.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/last:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/last#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:558](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L558) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:563](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L563) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium:2](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium#L2) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-webkit:2](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-webkit#L2) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:603](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L603)

<a id="C08-06"></a>
#### C08-06 · Keep station comparisons

**Implemented** — Ctrl or Command toggles station pins. Shift-Enter adds an inspection and duplicate queue entries are suppressed. The scripted queue result does not establish pin behavior.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:242](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L242) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:291](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L291) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:311](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L311)

<a id="C08-07"></a>
#### C08-07 · Reset local inspection state

**Implemented** — Replay seeks zero and starts playback. Transport, stack card changes and switching to the worker-loss branch clear zoom, pins and pending inspections. Escape requests focus return outside an open proof.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P14 Capture, return and restore](#P14) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:216](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L216) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:225](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L225) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:251](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L251) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:285](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L285) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:330](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L330)

<a id="C08-08"></a>
#### C08-08 · Test priority against a hard deadline

**Observed** — Favour cost left the 102 ms miss in view. Returning to four workers kept event five and showed B.1 preferred. Favour speed switched preference to A.1.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/last:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/last#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:567](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L567) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:573](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L573)

<a id="C08-09"></a>
#### C08-09 · Find the first divergence

**Observed** — First difference moved to event three. Step advanced to four.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/last:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/last#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:574](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L574)

<a id="C08-10"></a>
#### C08-10 · Read both options as evidence arrives

**Implemented** — Cards expose elapsed time from event three and peak memory from four, distinguish unknown cost and defer scoring. A slider and equal weights supplement the two tested presets.

**World models**  [M09 Representation, overlays and motion](#M09) · [M05 Evidence, provenance, claims and verification](#M05) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:329](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L329) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:333](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L333) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:336](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L336) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:339](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L339)

<a id="C08-11"></a>
#### C08-11 · Rebind the original setup

**Implemented** — The map retains stack selectors and an EC2 model editor. Duplicate choices are disabled and setup edits are disabled on the copy. The map checks do not establish a fresh EC2 trial.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:342](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L342) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:345](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L345) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:348](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L348) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:350](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L350)

<a id="C08-12"></a>
#### C08-12 · Keep project selection private

**Observed** — Browser and embedded checks found no file input in Play and rejected the selection query after returning to Projects.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-chromium#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-webkit:1](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/ux-webkit#L1) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:600](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L600) · [build\_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch:616](../../../../build_tenants/main/dist/multiverse-lab/t027-map-study-notes/study.patch#L616)

[Next study](#C09) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C09"></a>
### C09 · Trade lifecycles and category time

[Play and one world](#C) · T-026, T-028

**Question**  What held up a close and what was knowable then?

**Lineage**  The initial read-only timeline and Systems pivot gained a receipt policy switch before the parallel round.

**Limit**  Single subject and UTC day with synthetic timings. No book aggregation or trader walkthrough.

**Study evidence**  [build\_tenants/main/studies/lifecycles/README.md:46](../../../../build_tenants/main/studies/lifecycles/README.md#L46) · [build\_tenants/main/studies/lifecycles/README.md:48](../../../../build_tenants/main/studies/lifecycles/README.md#L48) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:289](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L289) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:22](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L22)

**5 feature rows**  4 observed · 1 refuted

<a id="C09-01"></a>
#### C09-01 · Trust the initial dependency diagram

**Refuted** — Drawn dependencies did not control the first close and a missing result appeared ready. The later category-time repair changed the decision logic.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P02 Compose and bind](#P02)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md:417](../../../../.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md#L417)

<a id="C09-02"></a>
#### C09-02 · Compare three closes

**Observed** — G7 waited for risk, N4 for P\&L and W2 had both by 17:00. G7 receipt came at 17:32 and ledger output at 18:28.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/lifecycles/README.md:44](../../../../build_tenants/main/studies/lifecycles/README.md#L44)

<a id="C09-03"></a>
#### C09-03 · Pivot to producer and back

**Observed** — The journey followed work and output between lanes and Systems. Dashed dependencies distinguished missing inputs and Back recovered the cycle.

**World models**  [M02 World structure, entities and relationships](#M02) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/lifecycles/README.md:44](../../../../build_tenants/main/studies/lifecycles/README.md#L44) · [build\_tenants/main/studies/lifecycles/README.md:48](../../../../build_tenants/main/studies/lifecycles/README.md#L48)

<a id="C09-04"></a>
#### C09-04 · Move the time window

**Observed** — Both engines exercised cutoff, rewind, date, zoom, selection, case switching and playback. A clock edge was rerouted around calculators.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Markdown sources only · [build\_tenants/main/studies/lifecycles/README.md:48](../../../../build_tenants/main/studies/lifecycles/README.md#L48) · [build\_tenants/main/studies/lifecycles/README.md:9](../../../../build_tenants/main/studies/lifecycles/README.md#L9)

<a id="C09-05"></a>
#### C09-05 · Switch the close rule

**Observed** — Waiting opened the packet at 17:32. Receipt by 17:00 excluded the late result. Both engines passed the policy switch.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:282](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L282) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:289](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L289) · [build\_tenants/main/studies/lifecycles/model.test.mjs:77](../../../../build_tenants/main/studies/lifecycles/model.test.mjs#L77)

[Next study](#C10) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C10"></a>
### C10 · Shared examples and adapter checks

[Play and one world](#C) · T-026, T-028, T-032

**Question**  Could independent implementations pass without doing the work?

**Lineage**  The category-time rehearsal revised the original comparison before v3 added typed decisions and permissions.

**Limit**  Shared checks and copy rehearsals support handoff only. The concurrent browser suite remained unreliable.

**Study evidence**  [.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md:38](../../../../.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md#L38) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:280](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L280) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:103](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L103) · [.ai-workspace/comments/codex/20261227T004943\_HANDOFF\_t028-independent-recheck.md:7](../../../../.ai-workspace/comments/codex/20261227T004943_HANDOFF_t028-independent-recheck.md#L7)

**7 feature rows**  5 observed · 1 partial · 1 refuted

<a id="C10-01"></a>
#### C10-01 · Trust the first joint result

**Refuted** — The example lacked causes, a second time and rule provenance. Six adapters computing nothing passed.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md:78](../../../../.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md#L78) · [.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md:278](../../../../.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md#L278)

<a id="C10-02"></a>
#### C10-02 · Reject constants in version two

**Observed** — All six constant adapters failed once causes, source identities, role timing and changed inputs were represented. A missing mapping stayed unresolved.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:280](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L280)

<a id="C10-03"></a>
#### C10-03 · Preserve a return across shared changes

**Observed** — A watched ticket edit had blocked returns. Revised checkpoints tracked 407 inputs and 15 controls separately, allowing original-copy returns while refusing stale joins.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md:320](../../../../.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md#L320) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:281](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L281)

<a id="C10-04"></a>
#### C10-04 · Check the platform copy

**Observed** — The original private base could not run. A later coordinator rerun passed 17 checks on the T-032 copy after CLI loopback failed. Desktop behaviour remains unknown.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/B-008-independent-qa-review-8.md:278](../../../../.ai-workspace/tickets/backlog/B-008-independent-qa-review-8.md#L278) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:283](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L283) · [build\_tenants/main/studies/one-world-review/README.md:81](../../../../build_tenants/main/studies/one-world-review/README.md#L81)

<a id="C10-05"></a>
#### C10-05 · Challenge the reference checker

**Observed** — Constant outputs, a false delivery cause, calendar offset errors and an unmapped receipt triggered distinct refusals.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:86](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L86) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:88](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L88) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:90](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L90)

<a id="C10-06"></a>
#### C10-06 · Require actual adapters

**Observed** — A blank copy refused the headless command and identified all four missing implementations.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:92](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L92)

<a id="C10-07"></a>
#### C10-07 · Recheck concurrent timeouts

**Partial** — 253 of 265 passed together. All twelve failures passed serially but a different page timed out and passed alone.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:103](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L103) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:160](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L160)

[Next study](#C11) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C11"></a>
### C11 · One-world v3 contract

[Play and one world](#C) · T-028, T-034

**Question**  Do the checks distinguish recorded decisions from guesses?

**Lineage**  Initial controls and a first repair still admitted shortcuts. A further independent recheck passed the kit for handoff.

**Limit**  Two-input trade mechanism only. Three other catalogues lacked equivalent typed relationships.

**Study evidence**  [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:145](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L145) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:154](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L154) · [.ai-workspace/comments/codex/20261227T004943\_HANDOFF\_t028-independent-recheck.md:7](../../../../.ai-workspace/comments/codex/20261227T004943_HANDOFF_t028-independent-recheck.md#L7)

**6 feature rows**  5 observed · 1 refuted

<a id="C11-01"></a>
#### C11-01 · Vary navigation independently

**Observed** — A rule-based two-answer stub passed 13 checks. Varying camera, perspective and pin rejected it and a command-driven substitute passed.

**World models**  [M07 Visits, navigation and return](#M07) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:125](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L125) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:131](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L131)

<a id="C11-02"></a>
#### C11-02 · Validate actual history

**Observed** — False parents, changed revisions and manufactured packets passed early checks. Revised controls tested path, chronology, audience and consumption.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:126](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L126) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:127](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L127) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:131](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L131)

<a id="C11-03"></a>
#### C11-03 · Reject relabelled evidence

**Observed** — Later facts under earlier headers and regressing confirmations exposed gaps. The revised missing-receipt case returned unresolved.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:128](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L128) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:129](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L129) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:131](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L131)

<a id="C11-04"></a>
#### C11-04 · Infer admission from start or name

**Refuted** — Both guesses passed the earlier 13 pairs and failed new late and within-cutoff cases.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:151](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L151)

<a id="C11-05"></a>
#### C11-05 · Read the declared policy

**Observed** — A scratch simulator passed 17 pairs per seed. Changed operations, audiences and a P-only policy exercised declarations.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:151](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L151) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:153](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L153) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:160](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L160)

<a id="C11-06"></a>
#### C11-06 · Test responsibility separately

**Observed** — The old test rewarded a repeated timeline. The revised check accepted grouped responsibility and rejected that unchanged timeline.

**World models**  [M09 Representation, overlays and motion](#M09) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:152](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L152) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:160](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L160)

[Next study](#C12) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C12"></a>
### C12 · Provider and calculation bindings

[Play and one world](#C) · T-029

**Question**  Can users inspect a provider without a consumer and count real work?

**Lineage**  The models lane returned 26 tests and 17 comparator pairs. Its private results preceded integration.

**Limit**  Catalogue inspection preserves unresolved links. Trade execution semantics do not automatically transfer.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:70](../../../../build_tenants/main/studies/one-world-review/README.md#L70) · [.ai-workspace/tickets/backlog/T-029-compile-models-and-bindings.md:23](../../../../.ai-workspace/tickets/backlog/T-029-compile-models-and-bindings.md#L23)

**6 feature rows**  6 observed

<a id="C12-01"></a>
#### C12-01 · Inspect publications alone

**Observed** — Standalone inspection retained typed paths without a consumer or forecast. Four catalogues preserved unresolved references.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:16](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L16) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:17](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L17) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:41](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L41)

<a id="C12-02"></a>
#### C12-02 · Distinguish reference from performance

**Observed** — Two references cost once and separate calls cost twice. Weights and a new perspective left work and provider intact.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:18](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L18) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:19](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L19) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:7](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L7)

<a id="C12-03"></a>
#### C12-03 · Bind declared actors

**Observed** — New policy, operation and actor came from declarations. Ambiguous owners and unmapped audiences failed.

**World models**  [M02 World structure, entities and relationships](#M02) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:20](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L20) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:38](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L38) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:39](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L39)

<a id="C12-04"></a>
#### C12-04 · Keep display outside the provider

**Observed** — Camera, consumer dependency and stale mark were refused without mutation.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:21](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L21) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:22](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L22) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:23](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L23)

<a id="C12-05"></a>
#### C12-05 · Validate operands and clocks

**Observed** — Ambiguous input, incompatible units and incorrect timezone offset failed without mutation.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:25](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L25) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:27](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L27) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:30](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L30)

<a id="C12-06"></a>
#### C12-06 · Validate scheduled work

**Observed** — Duplicate performance, unavailable starting input and negative duration failed.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:33](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L33) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:36](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L36) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:37](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L37)

[Next study](#C13) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C13"></a>
### C13 · Branch owner and replay

[Play and one world](#C) · T-030

**Question**  Which facts survive restart, corrections and forks?

**Lineage**  The simulation lane passed 18 private checks. Tied receipt ordering needed an integration repair.

**Limit**  These are simulated inbox decisions. Imported events retain their own clocks and carry no execution grant.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:71](../../../../build_tenants/main/studies/one-world-review/README.md#L71) · [.ai-workspace/tickets/backlog/T-030-record-and-replay-one-branch.md:23](../../../../.ai-workspace/tickets/backlog/T-030-record-and-replay-one-branch.md#L23) · [build\_tenants/main/studies/one-world/FINDINGS.md:10](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L10)

**6 feature rows**  6 observed

<a id="C13-01"></a>
#### C13-01 · Decide from receipts

**Observed** — Late delivery left hard close blocked. Waiting distinguished withheld from delayed work. Optional P could remain unused.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:67](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L67) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:68](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L68) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:70](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L70)

<a id="C13-02"></a>
#### C13-02 · Rebuild from JSON

**Observed** — Minute steps matched full runs. Restored prefixes reproduced the block without future evidence and fresh processes needed no caches.

**World models**  [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:71](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L71) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:72](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L72) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:84](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L84)

<a id="C13-03"></a>
#### C13-03 · Refuse unsupported history

**Observed** — A missing seal left absence unproved. Broken causes or edited past schedules failed even when references looked valid.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:73](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L73) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:79](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L79) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:80](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L80)

<a id="C13-04"></a>
#### C13-04 · Append corrections

**Observed** — A correction preserved the earlier effective time and existing packet.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:75](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L75)

<a id="C13-05"></a>
#### C13-05 · Fork before delivery

**Observed** — The prefix survived while dependent delivery moved. Concealed plan changes were refused.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:76](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L76) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:82](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L82)

<a id="C13-06"></a>
#### C13-06 · Read observed history

**Observed** — Five oil stops were retained without simulation or guessed clock conversion.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:78](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L78) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:83](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L83)

[Next study](#C14) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C14"></a>
### C14 · Delay diagnosis

[Play and one world](#C) · T-031

**Question**  How far can an explanation follow permitted evidence?

**Lineage**  The analysis lane compared trials before the integration check separated effective time from knowledge.

**Limit**  An incomplete chain can support an early difference without supporting total duration.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:72](../../../../build_tenants/main/studies/one-world-review/README.md#L72) · [.ai-workspace/tickets/backlog/T-031-explain-a-delay-from-evidence.md:23](../../../../.ai-workspace/tickets/backlog/T-031-explain-a-delay-from-evidence.md#L23) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:15](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L15)

**4 feature rows**  4 observed

<a id="C14-01"></a>
#### C14-01 · Separate participant and record

**Observed** — Equal arrivals supported different explanations only during record inspection. Invisible forecasts left participant diagnosis unchanged.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:1](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L1) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:2](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L2) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:13](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L13)

<a id="C14-02"></a>
#### C14-02 · Stop at the first gap

**Observed** — Later records could not bridge a missing middle link. A supported decision survived incomplete delivery evidence.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:4](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L4) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:5](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L5) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:9](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L9)

<a id="C14-03"></a>
#### C14-03 · Distinguish incomplete evidence

**Observed** — Withheld delivery, missing proof, unmapped time and conflict differed. Neither exclusion without seal nor readiness without accessible cause was certified.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:6](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L6) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:7](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L7) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:8](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L8)

<a id="C14-04"></a>
#### C14-04 · Compare compatible revisions

**Observed** — Incompatible bindings failed. Partial receipts did not establish equality or full durations.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:11](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L11) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:12](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L12) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:15](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L15)

[Next study](#C15) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C15"></a>
### C15 · Independent readers

[Play and one world](#C) · T-032

**Question**  Can a reader lose contact or change authority without changing history?

**Lineage**  The platform lane exercised actual local and separate process reads. Later joint checks exposed further prefix and visibility defects.

**Limit**  These private platform checks preceded joint repairs. Synthetic grants and bounded histories only. Per-user persistence after a project revision remains unproved.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:73](../../../../build_tenants/main/studies/one-world-review/README.md#L73) · [.ai-workspace/tickets/backlog/T-032-serve-independent-readers.md:23](../../../../.ai-workspace/tickets/backlog/T-032-serve-independent-readers.md#L23) · [.ai-workspace/tickets/backlog/B-008-independent-qa-review-8.md:138](../../../../.ai-workspace/tickets/backlog/B-008-independent-qa-review-8.md#L138)

**4 feature rows**  4 observed

<a id="C15-01"></a>
#### C15-01 · Validate before applying

**Observed** — Bad authority, broken causes and crossed time, trial, branch or grant were refused atomically.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:42](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L42) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:43](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L43) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:45](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L45)

<a id="C15-02"></a>
#### C15-02 · Expire quietly

**Observed** — Lease expiry and recovery passed. Latest confirmation could not regress after failure or pinning.

**World models**  [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:44](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L44) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:57](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L57)

<a id="C15-03"></a>
#### C15-03 · Delay real replies

**Observed** — Local and process reads exercised loss, delay, failure and authority changes, including trial and branch crossings.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:50](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L50) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:55](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L55) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:63](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L63)

<a id="C15-04"></a>
#### C15-04 · Restrict imports and payloads

**Observed** — Undeclared downgrade fields and nonpublic nested values failed. Effective filtering omitted a cause without synthesising it.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:64](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L64) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:65](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L65) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:66](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L66)

[Next study](#C16) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C16"></a>
### C16 · Linked visit state

[Play and one world](#C) · T-033

**Question**  Which coordinates follow another visit and which stay local?

**Lineage**  The interaction lane had 19 operator tests. These retained joined checks exercise the staged visit candidate.

**Limit**  The original static Builder response needed a further repair in Play. No multi-user HUD service was tested.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:74](../../../../build_tenants/main/studies/one-world-review/README.md#L74) · [.ai-workspace/tickets/backlog/T-033-link-and-pin-visits.md:23](../../../../.ai-workspace/tickets/backlog/T-033-link-and-pin-visits.md#L23) · [build\_tenants/main/studies/one-world-play/prior-RETURN.md:23](../../../../build_tenants/main/studies/one-world-play/prior-RETURN.md#L23)

**5 feature rows**  5 observed

<a id="C16-01"></a>
#### C16-01 · Link time and subject separately

**Observed** — Split linked both coordinates. Pins and cameras remained independent. Local mode stopped propagation and linked movement preserved local focus and Back.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P15 Split, link and compose independent views](#P15)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:26](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L26) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:36](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L36)

<a id="C16-02"></a>
#### C16-02 · Retrace the chosen edge

**Observed** — Pointer and keyboard produced identical states. Paths kept initiating focus and camera changes added no Back stops or commands.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:27](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L27) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:28](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L28) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:42](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L42)

<a id="C16-03"></a>
#### C16-03 · Detach, rejoin and close

**Observed** — Detached movement stayed local. Rejoin was explicit. Invalid peer combinations failed and duplicate identities could not revive a pane.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:29](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L29) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:37](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L37)

<a id="C16-04"></a>
#### C16-04 · Restore personal context

**Observed** — Panel, layer, kept items and scroll returned with the opener. Restore stripped grants, replies and pending work. Malformed layouts could not replace the current one.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:30](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L30) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:38](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L38) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:43](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L43)

<a id="C16-05"></a>
#### C16-05 · Reject obsolete answers

**Observed** — Only the pending pane accepted an answer. Changing projection or leaving and returning invalidated delayed responses before any field changed.

**World models**  [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:31](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L31) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:32](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L32) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:33](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L33)

[Next study](#C17) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C17"></a>
### C17 · Views of one subject

[Play and one world](#C) · T-034

**Question**  Can several renderings retain the same authorised meaning?

**Lineage**  The visualisation lane had 15 operator tests. Staged checks compared scenes and hidden alternatives.

**Limit**  Typed trade relationships support drill-down. Catalogue labels alone supplied no edges.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:75](../../../../build_tenants/main/studies/one-world-review/README.md#L75) · [.ai-workspace/tickets/backlog/T-034-show-one-subject-in-several-views.md:27](../../../../.ai-workspace/tickets/backlog/T-034-show-one-subject-in-several-views.md#L27) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:50](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L50)

**5 feature rows**  5 observed

<a id="C17-01"></a>
#### C17-01 · Draw ordered business lanes

**Observed** — Streaming and batch order, dates, actual seal and supported dependencies survived rendering.

**World models**  [M09 Representation, overlays and motion](#M09) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:44](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L44) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:48](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L48)

<a id="C17-02"></a>
#### C17-02 · Group by responsibility

**Observed** — Ownership links drove grouping. Two owner nodes for one actor grouped together. Ambiguity stayed explicit.

**World models**  [M09 Representation, overlays and motion](#M09) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:45](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L45) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:46](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L46) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:53](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L53)

<a id="C17-03"></a>
#### C17-03 · Inspect nested systems

**Observed** — Cameras preserved claims and text. Parts kept selection and cycles or missing revisions produced no invented edges.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:47](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L47) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:49](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L49) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:55](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L55)

<a id="C17-04"></a>
#### C17-04 · Show knowledge state

**Observed** — Confirmed waiting, historical pin, unmapped time and unknown freshness differed. Crossed diagnoses and duplicate facts failed.

**World models**  [M09 Representation, overlays and motion](#M09) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:51](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L51) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:52](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L52)

<a id="C17-05"></a>
#### C17-05 · Suppress indirect disclosure

**Observed** — Restricted success and block produced identical bytes and counts. No private labels or empty lanes appeared. Mutating a scene left other renderings intact.

**World models**  [M09 Representation, overlays and motion](#M09) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:54](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L54) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:56](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L56) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:58](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L58)

[Next study](#C18) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C18"></a>
### C18 · One-world headless integration

[Play and one world](#C) · T-029, T-030, T-031, T-032, T-035

**Question**  Can multiple readers explain the same decisions without changing the owner log?

**Lineage**  Four real adapters joined. The six lane suites were separate. R1 through R6 repaired integration defects before the proof itself went to QA.

**Limit**  The corrected candidate passed 72 private and 20 integration checks. Independent review later challenged the strength of its negative controls.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:77](../../../../build_tenants/main/studies/one-world-review/README.md#L77) · [build\_tenants/main/studies/one-world/RETURN.md:19](../../../../build_tenants/main/studies/one-world/RETURN.md#L19) · [build\_tenants/main/studies/one-world/RETURN.md:20](../../../../build_tenants/main/studies/one-world/RETURN.md#L20) · [build\_tenants/main/studies/one-world-review/README.md:55](../../../../build_tenants/main/studies/one-world-review/README.md#L55)

**13 feature rows**  12 observed · 1 refuted

<a id="C18-01"></a>
#### C18-01 · Treat private passes as joint proof

**Refuted** — Reconstructing pristine returns passed all 72 private tests but failed six joint regressions.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world/RETURN.md:22](../../../../build_tenants/main/studies/one-world/RETURN.md#L22) · [build\_tenants/main/studies/one-world/FINDINGS.md:7](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L7) · [build\_tenants/main/studies/one-world/FINDINGS.md:12](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L12)

<a id="C18-02"></a>
#### C18-02 · Restore before future pins

**Observed** — R1 stopped requiring future pins for early prefixes. Every restored prefix could be read.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:17](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L17) · [build\_tenants/main/studies/one-world/FINDINGS.md:7](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L7)

<a id="C18-03"></a>
#### C18-03 · Retain optional admissions

**Observed** — R2 preserved ordered optional receipt evidence even when consumption required fewer roles.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:18](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L18) · [build\_tenants/main/studies/one-world/FINDINGS.md:8](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L8)

<a id="C18-04"></a>
#### C18-04 · Map clocks explicitly

**Observed** — R3 required an actual common coordinate for observed cross-clock causes.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:19](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L19) · [build\_tenants/main/studies/one-world/FINDINGS.md:9](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L9)

<a id="C18-05"></a>
#### C18-05 · Order tied receipts

**Observed** — R4 put tied receipts before admissions and seal across policy, cutoff and restart cases.

**World models**  [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:20](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L20) · [build\_tenants/main/studies/one-world/FINDINGS.md:10](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L10)

<a id="C18-06"></a>
#### C18-06 · Hide paths before start

**Observed** — R5 omitted a path until start was visible and followed the declared terminal receipt, including X.in.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:15](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L15) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:21](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L21) · [build\_tenants/main/studies/one-world/FINDINGS.md:11](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L11)

<a id="C18-07"></a>
#### C18-07 · Separate effective and known time

**Observed** — R6 allowed independent effective bounds and retained future-fact refusal.

**World models**  [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:22](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L22) · [build\_tenants/main/studies/one-world/FINDINGS.md:12](../../../../build_tenants/main/studies/one-world/FINDINGS.md#L12)

<a id="C18-08"></a>
#### C18-08 · Compare independent readers

**Observed** — Zero, one and multiple process readers preserved every case history. Hidden success and block yielded identical observer bytes.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:3](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L3) · [build\_tenants/main/studies/one-world/proof.test.mjs:28](../../../../build_tenants/main/studies/one-world/proof.test.mjs#L28) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:11](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L11)

<a id="C18-09"></a>
#### C18-09 · Replay decisions and resource assumptions

**Observed** — Sixteen decisions passed checks of commands, cost and recorded evidence. Causal prefixes and active minutes restarted without future disclosure.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P09 Project permitted observation at cutoff](#P09) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:4](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L4) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:5](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L5) · [build\_tenants/main/studies/one-world/proof.test.mjs:20](../../../../build_tenants/main/studies/one-world/proof.test.mjs#L20)

<a id="C18-10"></a>
#### C18-10 · Compare delay mechanisms

**Observed** — Baseline desk knowledge at 17:08 preceded controller receipt at 17:32. Slow calculation reached the same receipt with 25, 7 and 0 minutes instead of 1, 7 and 24.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/README.md:47](../../../../build_tenants/main/studies/one-world-review/README.md#L47) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:6](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L6) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:51](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L51)

<a id="C18-11"></a>
#### C18-11 · Test interventions

**Observed** — The integrated candidate admitted the 16:28 start at 17:00 before seal and stayed waiting when delivery was withheld. The contract expected immediate delivery to miss close and earlier recovery of an unrelated worker to leave the path unchanged. Only the private lane reported those two checks separately.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:1](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L1) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:6](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L6) · [build\_tenants/main/studies/one-world/proof.test.mjs:83](../../../../build_tenants/main/studies/one-world/proof.test.mjs#L83) · [build\_tenants/main/studies/one-world/proof.test.mjs:84](../../../../build_tenants/main/studies/one-world/proof.test.mjs#L84) · [build\_tenants/main/studies/one-world/proof.test.mjs:120](../../../../build_tenants/main/studies/one-world/proof.test.mjs#L120) · [build\_tenants/main/studies/one-world/evidence/unmodified-private.log:3](../../../../build_tenants/main/studies/one-world/evidence/unmodified-private.log#L3) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:53](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L53) · [.ai-workspace/tickets/backlog/T-028-one-world-contract.md:54](../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md#L54)

<a id="C18-12"></a>
#### C18-12 · Lose the last notice

**Observed** — Process checks covered silent loss, failed refresh, duplicate recovery, crossed requests and grant changes. Unconfirmed latest became unknown without another owner event.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:1](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L1) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:2](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L2) · [build\_tenants/main/studies/one-world-review/README.md:47](../../../../build_tenants/main/studies/one-world-review/README.md#L47)

<a id="C18-13"></a>
#### C18-13 · Compare the corrected outputs

**Observed** — The Writer comparator covered 17 pairs, six extra histories and 28 read and diagnosis windows. The operator grid was separate support evidence.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world/RETURN.md:21](../../../../build_tenants/main/studies/one-world/RETURN.md#L21) · [build\_tenants/main/studies/one-world-review/README.md:93](../../../../build_tenants/main/studies/one-world-review/README.md#L93)

[Next study](#C19) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C19"></a>
### C19 · Independent QA and supplemental controls

[Play and one world](#C) · T-035

**Question**  Did the proof actually challenge each adapter and the consumer?

**Lineage**  The 207-file review returned revise. Eleven supplemental files retained those implementations. The combined 218-file recheck passed with qualifications.

**Limit**  The result covers G7 and permitted transfers. Diagnosis alone does not authenticate arbitrary answers. The public schema stayed unchanged.

**Study evidence**  [build\_tenants/main/studies/one-world-review/README.md:37](../../../../build_tenants/main/studies/one-world-review/README.md#L37) · [build\_tenants/main/studies/one-world-review/README.md:38](../../../../build_tenants/main/studies/one-world-review/README.md#L38) · [build\_tenants/main/studies/one-world-review/README.md:41](../../../../build_tenants/main/studies/one-world-review/README.md#L41) · [build\_tenants/main/studies/one-world-review/README.md:57](../../../../build_tenants/main/studies/one-world-review/README.md#L57)

**10 feature rows**  7 observed · 3 refuted

<a id="C19-01"></a>
#### C19-01 · Credit the original fault injections

**Refuted** — Analysis ran against fresh data after an unrelated mutation. Compiler and platform controls edited outputs after the call.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-verification/RETURN.md:7](../../../../build_tenants/main/studies/one-world-verification/RETURN.md#L7) · [build\_tenants/main/studies/one-world-review/README.md:55](../../../../build_tenants/main/studies/one-world-review/README.md#L55)

<a id="C19-02"></a>
#### C19-02 · Count a malformed append probe

**Refuted** — The first dash append set an array property. The corrected disconnected append left diagnosis unchanged and moving only receipt removed durations.

**World models**  [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-review/README.md:62](../../../../build_tenants/main/studies/one-world-review/README.md#L62)

<a id="C19-03"></a>
#### C19-03 · Replace compile and simulate

**Observed** — The same consumer rejected an incorrect work cost and invalid causes through actual substituted functions.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/combined.txt:22](../../../../build_tenants/main/studies/one-world-review/combined.txt#L22) · [build\_tenants/main/studies/one-world-review/combined.txt:23](../../../../build_tenants/main/studies/one-world-review/combined.txt#L23) · [build\_tenants/main/studies/one-world-review/combined.txt:37](../../../../build_tenants/main/studies/one-world-review/combined.txt#L37)

<a id="C19-04"></a>
#### C19-04 · Check reader provenance

**Observed** — The consumer caught a future fact and a plausible forgery by comparison with the owner projection.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/combined.txt:24](../../../../build_tenants/main/studies/one-world-review/combined.txt#L24) · [build\_tenants/main/studies/one-world-review/combined.txt:25](../../../../build_tenants/main/studies/one-world-review/combined.txt#L25) · [build\_tenants/main/studies/one-world-review/README.md:57](../../../../build_tenants/main/studies/one-world-review/README.md#L57)

<a id="C19-05"></a>
#### C19-05 · Challenge diagnosis

**Observed** — Wrong identity, an unpermitted citation and mutation of the detached input failed separately.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/combined.txt:26](../../../../build_tenants/main/studies/one-world-review/combined.txt#L26) · [build\_tenants/main/studies/one-world-review/combined.txt:27](../../../../build_tenants/main/studies/one-world-review/combined.txt#L27) · [build\_tenants/main/studies/one-world-review/combined.txt:28](../../../../build_tenants/main/studies/one-world-review/combined.txt#L28)

<a id="C19-06"></a>
#### C19-06 · Count eight substantive failures

**Refuted** — QA credited seven. The append attempt called a denial stub. Input mutation supplied the substantive reader effect check.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/README.md:56](../../../../build_tenants/main/studies/one-world-review/README.md#L56) · [build\_tenants/main/studies/one-world-review/combined.txt:29](../../../../build_tenants/main/studies/one-world-review/combined.txt#L29)

<a id="C19-07"></a>
#### C19-07 · Substitute one analyser

**Observed** — A forward support table agreed on 33 calls including a partial prefix. The consumer retained the original evidence inspector.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/README.md:58](../../../../build_tenants/main/studies/one-world-review/README.md#L58) · [build\_tenants/main/studies/one-world-review/combined.txt:31](../../../../build_tenants/main/studies/one-world-review/combined.txt#L31) · [build\_tenants/main/studies/one-world-verification/RETURN.md:9](../../../../build_tenants/main/studies/one-world-verification/RETURN.md#L9)

<a id="C19-08"></a>
#### C19-08 · Transfer static inspection

**Observed** — STDO, Builder and Multiverse references used the existing perspective helper. Sixteen transfer reads overall supported no general inbox diagnosis beyond G7.

**World models**  [M02 World structure, entities and relationships](#M02) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/README.md:59](../../../../build_tenants/main/studies/one-world-review/README.md#L59) · [build\_tenants/main/studies/one-world-verification/RETURN.md:11](../../../../build_tenants/main/studies/one-world-verification/RETURN.md#L11) · [build\_tenants/main/studies/one-world-review/combined.txt:39](../../../../build_tenants/main/studies/one-world-review/combined.txt#L39)

<a id="C19-09"></a>
#### C19-09 · Read imported shipment and queue events

**Observed** — The operator saw the 17:55 transfer by 18:00 and the reviewer only at 18:07. Both restored Builder histories preserved three ticks without inventing inbox execution.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-verification/RETURN.md:11](../../../../build_tenants/main/studies/one-world-verification/RETURN.md#L11) · [build\_tenants/main/studies/one-world-review/combined.txt:32](../../../../build_tenants/main/studies/one-world-review/combined.txt#L32)

<a id="C19-10"></a>
#### C19-10 · Explain incomplete mechanisms

**Observed** — Four joined evidence records showed support and first gaps. Moving receipt produced conflict and no duration. Withholding left owner unknown. Missing calculation left only start supported.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-verification/RETURN.md:13](../../../../build_tenants/main/studies/one-world-verification/RETURN.md#L13) · [build\_tenants/main/studies/one-world-review/combined.txt:40](../../../../build_tenants/main/studies/one-world-review/combined.txt#L40) · [build\_tenants/main/studies/one-world-review/README.md:60](../../../../build_tenants/main/studies/one-world-review/README.md#L60)

[Next study](#C20) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C20"></a>
### C20 · One-world Play and A/B visits

[Play and one world](#C) · T-033, T-034, T-036

**Question**  Can a player hold the original decision while investigating another perspective or trial?

**Lineage**  Play staged the corrected headless candidate and the two view returns. It repaired static reads, then geometry and the browser harness. The final operator used play-6f94fb0420d5fde3.

**Limit**  One run supports different roles and times. Alternative trials use other runs. Offline operator automation supplies no independent player verdict or durable per-user service.

**Study evidence**  [build\_tenants/main/studies/one-world-play/prior-RETURN.md:21](../../../../build_tenants/main/studies/one-world-play/prior-RETURN.md#L21) · [build\_tenants/main/studies/one-world-review/play/README.md:5](../../../../build_tenants/main/studies/one-world-review/play/README.md#L5) · [build\_tenants/main/studies/one-world-review/play/README.md:18](../../../../build_tenants/main/studies/one-world-review/play/README.md#L18) · [build\_tenants/main/studies/one-world-review/play/README.md:26](../../../../build_tenants/main/studies/one-world-review/play/README.md#L26) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:23](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L23)

**16 feature rows**  13 observed · 1 proposal · 2 refuted

<a id="C20-01"></a>
#### C20-01 · Accept a real static answer unchanged

**Refuted** — The initial join failed when Builder returned null confirmation.

**World models**  [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/static-red.log:1](../../../../build_tenants/main/studies/one-world-play/evidence/static-red.log#L1) · [build\_tenants/main/studies/one-world-play/prior-RETURN.md:23](../../../../build_tenants/main/studies/one-world-play/prior-RETURN.md#L23)

<a id="C20-02"></a>
#### C20-02 · Visit the Builder catalogue

**Observed** — After the repair static answers needed no invented time. Following and returning kept the other visit and original trial.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:24](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L24) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:15](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L15) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:80](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L80)

<a id="C20-03"></a>
#### C20-03 · Scrub recorded trials

**Observed** — Six standard trials under both policies and 162 cursor observations covered pre-start and empty prefixes without future disclosure.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/prior-RETURN.md:40](../../../../build_tenants/main/studies/one-world-play/prior-RETURN.md#L40) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:3](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L3) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:17](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L17)

<a id="C20-04"></a>
#### C20-04 · Predict before investigating

**Observed** — The neutral rule disclosed neither arrivals nor outcome. The operator verified prediction before clocks and navigation. No unsupported cost was supplied.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:16](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L16) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:54](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L54) · [build\_tenants/main/studies/one-world-play/RETURN.md:9](../../../../build_tenants/main/studies/one-world-play/RETURN.md#L9)

<a id="C20-05"></a>
#### C20-05 · Hold A while moving B

**Observed** — Independent inspection of the 17:32 record preserved controller evidence at 17:00. Time and subject pins protected different coordinates.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:55](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L55) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:72](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L72) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:73](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L73)

<a id="C20-06"></a>
#### C20-06 · Compare another run

**Observed** — Earlier start and faster delivery had distinguishable evidence. The original remained available while inspecting the alternative.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:56](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L56) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:4](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L4) · [build\_tenants/main/studies/one-world-review/play/README.md:26](../../../../build_tenants/main/studies/one-world-review/play/README.md#L26)

<a id="C20-07"></a>
#### C20-07 · Return to the initiating mark

**Observed** — The operator followed a producer into isometric detail. Keyboard Back restored focus and replay checks retained selection and camera. Later Project Play found a selection counterexample.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:57](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L57) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:74](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L74) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:7](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L7)

<a id="C20-08"></a>
#### C20-08 · Preserve evidence across scenes

**Observed** — Hidden alternatives had identical observer text and geometry. Responsibility and camera changes preserved permitted evidence.

**World models**  [M09 Representation, overlays and motion](#M09) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:5](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L5) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:6](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L6) · [build\_tenants/main/studies/one-world-play/prior-RETURN.md:40](../../../../build_tenants/main/studies/one-world-play/prior-RETURN.md#L40)

<a id="C20-09"></a>
#### C20-09 · Bind worker responses

**Observed** — The projection thread received only an authorised answer. A new grant rejected even identical bytes from an old pane session.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:19](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L19) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:20](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L20) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:23](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L23)

<a id="C20-10"></a>
#### C20-10 · Detach and recover

**Observed** — An offline worker supplied the pane projection. Failed refresh visibly qualified the last confirmation and lost notice expired the latest claim.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:77](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L77) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:78](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L78) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:12](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L12)

<a id="C20-11"></a>
#### C20-11 · Separate notes from restored state

**Observed** — Export identified task, prediction, build and note without grants or cached answers. Reload stayed blind and reopened paused pending fresh access.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:58](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L58) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:59](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L59) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:79](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L79)

<a id="C20-12"></a>
#### C20-12 · Break pane isolation deliberately

**Observed** — Controls rejected copied focus, pin bypass, crossed projection and the old static refusal.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-play/prior-RETURN.md:33](../../../../build_tenants/main/studies/one-world-play/prior-RETURN.md#L33) · [build\_tenants/main/studies/one-world-review/play/README.md:12](../../../../build_tenants/main/studies/one-world-review/play/README.md#L12)

<a id="C20-13"></a>
#### C20-13 · Rely on early browser evidence

**Refuted** — Launch was blocked for the Writer. The parent then found an undefined box in the test and clipped nodes covering labels in detail.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-play/prior-RETURN.md:38](../../../../build_tenants/main/studies/one-world-play/prior-RETURN.md#L38) · [build\_tenants/main/studies/one-world-play/RETURN.md:5](../../../../build_tenants/main/studies/one-world-play/RETURN.md#L5) · [build\_tenants/main/studies/one-world-play/RETURN.md:7](../../../../build_tenants/main/studies/one-world-play/RETURN.md#L7)

<a id="C20-14"></a>
#### C20-14 · Fit Systems and narrow panes

**Observed** — Forty geometry combinations checked separation. The later operator passed twelve browser checks including stacked panes at 1024 and 390 pixels.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-play/RETURN.md:11](../../../../build_tenants/main/studies/one-world-play/RETURN.md#L11) · [build\_tenants/main/studies/one-world-review/play/README.md:14](../../../../build_tenants/main/studies/one-world-review/play/README.md#L14) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:81](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L81)

<a id="C20-15"></a>
#### C20-15 · Provide an alternative to motion

**Observed** — Distinct laptop panes, text equivalent, reduced motion, visible focus and sampled axe checks passed.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P15 Split, link and compose independent views](#P15)

**Sources** · Also cites other files · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:75](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L75) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:76](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L76) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:82](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L82)

<a id="C20-16"></a>
#### C20-16 · Run the blind player trial

**Proposal** — The handoff requests a prediction or explicit skip, recovery, assistance and experience decision. No unaided result is recorded.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-review/play/README.md:24](../../../../build_tenants/main/studies/one-world-review/play/README.md#L24) · [.ai-workspace/comments/codex/20261227T054845\_HANDOFF\_one-world-morning.md:9](../../../../.ai-workspace/comments/codex/20261227T054845_HANDOFF_one-world-morning.md#L9) · [build\_tenants/main/studies/one-world-review/play/README.md:28](../../../../build_tenants/main/studies/one-world-review/play/README.md#L28)

[Next study](#C21) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C21"></a>
### C21 · Play UX consistency

[Play and one world](#C) · T-036

**Question**  Did the revised controls and themes preserve the original evidence?

**Lineage**  Build ux-149f46d8cf1c7aff kept the frozen Play study available as the comparison subject.

**Limit**  Writer checks in Chromium. Host acceptance, other engines and unaided usability remain open.

**Study evidence**  [build\_tenants/main/studies/one-world-ux/README.md:38](../../../../build_tenants/main/studies/one-world-ux/README.md#L38) · [build\_tenants/main/studies/one-world-ux/README.md:47](../../../../build_tenants/main/studies/one-world-ux/README.md#L47) · [.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md:50](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md#L50)

**5 feature rows**  5 observed

<a id="C21-01"></a>
#### C21-01 · Compare before and after

**Observed** — 147 matches covered ordered records, outcomes, event labels and relationship actions across reader and time combinations, two Builder positions and a prior export.

**World models**  [M09 Representation, overlays and motion](#M09) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-ux/README.md:42](../../../../build_tenants/main/studies/one-world-ux/README.md#L42)

<a id="C21-02"></a>
#### C21-02 · Target the active visit

**Observed** — Both themes passed playback, linking, pinning, comparison, camera changes, zoom and keyboard return.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P15 Split, link and compose independent views](#P15)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-ux/README.md:20](../../../../build_tenants/main/studies/one-world-ux/README.md#L20) · [build\_tenants/main/studies/one-world-ux/README.md:43](../../../../build_tenants/main/studies/one-world-ux/README.md#L43)

<a id="C21-03"></a>
#### C21-03 · Recover a detached view

**Observed** — Both themes passed isolated projection, lease expiry, failed refresh, recovery and refusal checks.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-ux/README.md:23](../../../../build_tenants/main/studies/one-world-ux/README.md#L23) · [build\_tenants/main/studies/one-world-ux/README.md:43](../../../../build_tenants/main/studies/one-world-ux/README.md#L43)

<a id="C21-04"></a>
#### C21-04 · Handle denied storage

**Observed** — Private export and paused restore passed. Storage denial limited theme to the tab and arrangement to the page.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-ux/README.md:15](../../../../build_tenants/main/studies/one-world-ux/README.md#L15) · [build\_tenants/main/studies/one-world-ux/README.md:43](../../../../build_tenants/main/studies/one-world-ux/README.md#L43)

<a id="C21-05"></a>
#### C21-05 · Fit the controls with the chart

**Observed** — Chart and inputs fit at 1280 by 800. Widths from 320 to 1920, reduced motion and sampled axe checks ran offline without network requests.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Markdown sources only · [build\_tenants/main/studies/one-world-ux/README.md:44](../../../../build_tenants/main/studies/one-world-ux/README.md#L44)

[Next study](#C22) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C22"></a>
### C22 · Project Play and selected-event return

[Play and one world](#C) · T-036

**Question**  Can the same selection rule follow a permitted event or catalogue reference and return exactly?

**Lineage**  Project Play starts with a project picker and leaves prediction in the blind study. It compares a typed choice against the earlier fallback.

**Limit**  Two packaged examples, two independent views and one G7 configuration. Changing project drops visits. No arbitrary import, arrangement persistence or stack switch.

**Study evidence**  [build\_tenants/main/studies/project-play/README.md:21](../../../../build_tenants/main/studies/project-play/README.md#L21) · [build\_tenants/main/studies/project-play/README.md:45](../../../../build_tenants/main/studies/project-play/README.md#L45) · [.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md:62](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md#L62)

**8 feature rows**  7 observed · 1 refuted

<a id="C22-01"></a>
#### C22-01 · Use a nearby producer

**Refuted** — Selecting P.in at 17:32 jumped to R@3 through start. Back landed on start instead of the selected receipt.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/project-play/DESIGN.md:7](../../../../build_tenants/main/studies/project-play/DESIGN.md#L7) · [build\_tenants/main/studies/project-play/README.md:45](../../../../build_tenants/main/studies/project-play/README.md#L45) · [build\_tenants/main/studies/project-play/journey.test.mjs:19](../../../../build_tenants/main/studies/project-play/journey.test.mjs#L19)

<a id="C22-02"></a>
#### C22-02 · Share a run across reads

**Observed** — One comparator checked record, controller, desk and observer roles at five times each. Each of the 20 answers matched its counterpart in the earlier adapter. The project simulated once and navigation issued no simulation commands.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/project-play/README.md:34](../../../../build_tenants/main/studies/project-play/README.md#L34) · [build\_tenants/main/studies/project-play/README.md:38](../../../../build_tenants/main/studies/project-play/README.md#L38) · [build\_tenants/main/studies/project-play/README.md:41](../../../../build_tenants/main/studies/project-play/README.md#L41) · [build\_tenants/main/studies/project-play/comparison.json:18](../../../../build_tenants/main/studies/project-play/comparison.json#L18) · [build\_tenants/main/studies/project-play/comparison.json:19](../../../../build_tenants/main/studies/project-play/comparison.json#L19) · [build\_tenants/main/studies/project-play/compare.mjs:14](../../../../build_tenants/main/studies/project-play/compare.mjs#L14) · [build\_tenants/main/studies/project-play/compare.mjs:16](../../../../build_tenants/main/studies/project-play/compare.mjs#L16) · [build\_tenants/main/studies/project-play/compare.mjs:23](../../../../build_tenants/main/studies/project-play/compare.mjs#L23)

<a id="C22-03"></a>
#### C22-03 · Follow only a selected link

**Observed** — Of 67 selections the rule prevented 32 incorrect jumps, preserved five valid follows and left 30 unavailable. A receipt with no producer stayed put.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/project-play/README.md:39](../../../../build_tenants/main/studies/project-play/README.md#L39) · [build\_tenants/main/studies/project-play/comparison.json:9](../../../../build_tenants/main/studies/project-play/comparison.json#L9) · [build\_tenants/main/studies/project-play/journey.test.mjs:33](../../../../build_tenants/main/studies/project-play/journey.test.mjs#L33)

<a id="C22-04"></a>
#### C22-04 · Require an explicit choice

**Observed** — Tests included 341 finite ordered inputs. Two permitted roots required a choice even with an orphan first.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/studies/project-play/README.md:42](../../../../build_tenants/main/studies/project-play/README.md#L42) · [build\_tenants/main/studies/project-play/journey.test.mjs:141](../../../../build_tenants/main/studies/project-play/journey.test.mjs#L141) · [.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md:58](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md#L58)

<a id="C22-05"></a>
#### C22-05 · Return through nested visits

**Observed** — A producer path unwound one step at a time. Closing and reopening B invalidated its links without moving A.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P15 Split, link and compose independent views](#P15)

**Sources** · Also cites other files · [build\_tenants/main/studies/project-play/README.md:42](../../../../build_tenants/main/studies/project-play/README.md#L42) · [build\_tenants/main/studies/project-play/journey.test.mjs:48](../../../../build_tenants/main/studies/project-play/journey.test.mjs#L48) · [build\_tenants/main/studies/project-play/journey.test.mjs:154](../../../../build_tenants/main/studies/project-play/journey.test.mjs#L154)

<a id="C22-06"></a>
#### C22-06 · Expire old choices

**Observed** — Later reads, restart and revocation invalidated old choices. An edited view could not insert a producer or change session selection.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/project-play/README.md:42](../../../../build_tenants/main/studies/project-play/README.md#L42) · [build\_tenants/main/studies/project-play/journey.test.mjs:96](../../../../build_tenants/main/studies/project-play/journey.test.mjs#L96) · [build\_tenants/main/studies/project-play/journey.test.mjs:129](../../../../build_tenants/main/studies/project-play/journey.test.mjs#L129)

<a id="C22-07"></a>
#### C22-07 · Traverse the build chain

**Observed** — Seven pinned models exposed 40 items. All 54 outgoing references were inspected and returned without turning descriptive links into actions.

**World models**  [M02 World structure, entities and relationships](#M02) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/project-play/README.md:40](../../../../build_tenants/main/studies/project-play/README.md#L40) · [build\_tenants/main/studies/project-play/README.md:19](../../../../build_tenants/main/studies/project-play/README.md#L19) · [build\_tenants/main/studies/project-play/comparison.json:14](../../../../build_tenants/main/studies/project-play/comparison.json#L14)

<a id="C22-08"></a>
#### C22-08 · Operate both views offline

**Observed** — Pointer, keyboard, split, close, reopen, colour change and return passed in Chromium with light and dark layouts. Loopback matched the generated page.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/project-play/README.md:43](../../../../build_tenants/main/studies/project-play/README.md#L43) · [.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md:60](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md#L60)

[Next study](#C23) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C23"></a>
### C23 · Induct STDO Builder as an application

[Play and one world](#C) · T-026

**Question**  Can a reader trace why a ticket waits from a proposed application to exact model evidence?

**Lineage**  T-026 supplies historical context for Builder Play only. This independent 23 December induction drew on T-017 and T-024/T-025 interchange. It distinguished the Builder definition at 8d64b113b, its recorded 3.1.0-rc.2 basis, the separate preview, Multiverse 3.3.5 and the W52B library.

**Limit**  Local self-check with synthetic data and test hosts. No independent assessment, real build, agent dispatch, owner decision, concurrent execution or user trial. The scenario descriptions and application steps are separate sets of fourteen.

**Study evidence**  [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json:12](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json#L12) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json:20](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json#L20) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:26](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L26) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:3](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L3) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:2](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L2)

**22 feature rows**  21 observed · 1 proposal

<a id="C23-01"></a>
#### C23-01 · Check the historical basis

**Observed** — The installed projection checked successfully. The method query refused family applicability and recorded no coverage. The author used the local frame and installed Method directly.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json:8](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json#L8) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json:15](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json#L15) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json:19](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/basis.json#L19)

<a id="C23-02"></a>
#### C23-02 · Assemble a shared source catalogue

**Observed** — Seven induced models covered contract, flows, decisions, graph, operations, scenarios and observations alongside revision 2 of Method and Builder. Readback counted nine models and 88 items.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M02 World structure, entities and relationships](#M02) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:28](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L28) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:98](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L98) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json:389](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json#L389) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json:759](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json#L759) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json:1101](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json#L1101) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json:1321](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json#L1321) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json:1551](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json#L1551) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json:1771](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json#L1771) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json:2399](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/models.json#L2399)

<a id="C23-03"></a>
#### C23-03 · Trace specification coverage

**Observed** — Readback reached all 46 requirement headings, classified as 40 active, four deferred and two split. It also reached 14 scenario descriptions. Coverage here measures links.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:28](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L28) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:100](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L100) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs:130](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs#L130)

<a id="C23-04"></a>
#### C23-04 · Compare recorded function outputs

**Observed** — The recorded W52B function inputs and outputs cover nine selection cases, five answer checks and four progress checks. All 18 actual values match their expected values. No lane changed.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:3](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L3) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:15](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L15) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:17](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L17) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:277](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L277) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:425](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L425) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:12](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L12)

<a id="C23-05"></a>
#### C23-05 · Hold or release one slot

**Observed** — With A held, naming B returned no selection because of the limit. With the active list empty B was selected from backlog. Naming held A returned held. The one-slot assumption comes from REQ-PARAM-001.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P18 Schedule computation within resource limits](#P18) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:17](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L17) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:50](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L50) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:140](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L140) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:30](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L30)

<a id="C23-06"></a>
#### C23-06 · Resume or prioritise work

**Observed** — Unheld active A preceded backlog B. An owed ruling selected Z as active. With backlog ordered Z then B the result was B.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P18 Schedule computation within resource limits](#P18)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:79](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L79) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:111](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L111) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:169](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L169)

<a id="C23-07"></a>
#### C23-07 · Handle empty boards

**Observed** — With main work unfinished the empty board returned simplest. With main work complete it returned nothing to take.

**World models**  [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:200](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L200) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:220](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L220)

<a id="C23-08"></a>
#### C23-08 · Vary capacity

**Observed** — At limit two, held A no longer blocked selecting B. This tested selection alone.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P18 Schedule computation within resource limits](#P18)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:242](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L242) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:30](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L30)

<a id="C23-09"></a>
#### C23-09 · Retain an applicable answer

**Observed** — Unchanged inputs and an extra code-only change both preserved yes with no listed changes.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:277](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L277) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:366](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L366)

<a id="C23-10"></a>
#### C23-10 · Invalidate a stale answer

**Observed** — Changing requirements, the upstream Product or the declaration separately cleared the standing answer and named the changed input.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:304](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L304) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:335](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L335) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:394](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L394)

<a id="C23-11"></a>
#### C23-11 · Separate progress from success

**Observed** — The first all-failing attempt and reducing failures from three to two both counted as progress. Two failures remained open in the latter example.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:425](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L425) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:439](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L439) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:9](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L9)

<a id="C23-12"></a>
#### C23-12 · Reject false progress

**Observed** — An unchanged pair of failures and replacing a failure with an unavailable check both returned false.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:457](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L457) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json:473](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/observations.json#L473)

<a id="C23-13"></a>
#### C23-13 · Revise and reopen a portable project

**Observed** — Local stdio MCP retained the request across two reviews, refused a stale parent and returned an equal export after reopening. Builder intake remained unavailable.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:5](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L5) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:8](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L8) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:10](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L10) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs:85](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs#L85) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs:132](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs#L132)

<a id="C23-14"></a>
#### C23-14 · Reject unsupported evidence

**Observed** — The selection step refused the earlier take-up claim because its limit was unknown. Merge refused a claim about real build success. Rejected revisions left one review before the valid revision.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:31](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L31) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:40](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L40) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs:59](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/interchange.mjs#L59)

<a id="C23-15"></a>
#### C23-15 · Expose four blocked items

**Observed** — The old limit and dependent take-up stayed blocked alongside completion without a reply and the unknown real build result. The separate one-slot example did not fill these gaps.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:48](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L48) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:61](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L61) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:76](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L76) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:87](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L87) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:30](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L30)

<a id="C23-16"></a>
#### C23-16 · Follow sources and return

**Observed** — The 14 step reads and 104 trace calls produced 84 recorded target visits. Three recorded returns reached select, agree and evaluate.

**World models**  [M07 Visits, navigation and return](#M07) · [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:20](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L20) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:97](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L97) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:100](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L100) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:190](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L190) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:344](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L344) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json:471](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/interchange.json#L471)

<a id="C23-17"></a>
#### C23-17 · Download the embedded project

**Observed** — Chromium and WebKit opened the offline application at widths 1320 and 390. Parsed downloads matched the project including its current review.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium.log:2](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium.log#L2) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit.log:2](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit.log#L2) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs:30](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs#L30) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs:38](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs#L38)

<a id="C23-18"></a>
#### C23-18 · Inspect recorded cases offline

**Observed** — Both engines checked 18 comparisons, exact values and the application link at widths 1220 and 360. The viewer displays saved results.

**World models**  [M09 Representation, overlays and motion](#M09) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-cases.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-cases.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-cases.log:2](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-cases.log#L2) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-cases.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-cases.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-cases.log:2](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-cases.log#L2) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:12](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L12)

<a id="C23-19"></a>
#### C23-19 · Transfer a pinned selection

**Observed** — Both sidecar checks verified the project digest, followed capacity from Can ticket B start?, showed the cited detail and returned to Why B waits. Withdrawal blocked selection and receipt reuse before Back restored the step.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium.log:3](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium.log#L3) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit.log:3](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit.log#L3) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs:62](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs#L62) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs:71](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs#L71) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs:75](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs#L75) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs:78](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs#L78) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs:81](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-view.mjs#L81)

<a id="C23-20"></a>
#### C23-20 · Restrict embedded disclosure

**Observed** — The embedded MCP App tests passed in Chromium and WebKit. Their assertions checked that selection failed before sharing, the wire recorded one share and omitted the tested request phrase, and the withdrawn receipt failed.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-panel.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-panel.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-panel.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-panel.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs:91](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs#L91) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs:110](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs#L110) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs:112](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs#L112) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs:115](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs#L115)

<a id="C23-21"></a>
#### C23-21 · Limit host access

**Observed** — The panel checks found app-only exchange visibility, an empty connection allowlist and no URL fragment secret in the resource text.

**World models**  [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-panel.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/chromium-panel.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-panel.log:1](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/evidence/webkit-panel.log#L1) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs:63](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs#L63) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs:67](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs#L67) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs:68](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/check-panel.mjs#L68)

<a id="C23-22"></a>
#### C23-22 · Interpret a possible ticket route

**Proposal** — Revision two proposes setup, selection, decisions, work, interruption recovery and integration with pauses at unmet conditions. Neither the flow nor the fourteen expected scenarios demonstrate delivery.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M12 Evolution, experiments, construction and implementation](#M12) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/flow.json:6](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/inputs/flow.json#L6) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:10](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L10) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:28](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L28) · [build\_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md:32](../../../../build_tenants/main/dist/multiverse-lab/stdo-builder-induction/README.md#L32)

[Next study](#C24) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="C24"></a>
### C24 · World model layers and two-desk close

[Play and one world](#C) · T-027

**Question**  Which dependencies and time rules explain a settlement or a late close?

**Lineage**  T-027 gives historical context for the G7 stack only. This separate discussion page embeds revision A contracts and extends the lifecycle example with two illustrative desks.

**Limit**  Source inspection only. No interaction log established a pass. No live calendars, pairing, project writes, implemented multi-user HUDs or demonstrated simultaneous machine instances.

**Study evidence**  [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:10](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L10) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:309](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L309) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:310](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L310)

**13 feature rows**  7 implemented · 6 proposal

<a id="C24-01"></a>
#### C24-01 · Switch catalogues and link views

**Implemented** — The page switches between the proposed layers, G7 snapshot and desk comparison. The first two offer diagram and direct-link table views. Selecting a table entry opens its tile.

**World models**  [M09 Representation, overlays and motion](#M09) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:289](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L289) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:530](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L530) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:611](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L611) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:633](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L633)

<a id="C24-02"></a>
#### C24-02 · Trace inputs and consumers

**Implemented** — The page derives reverse links, recursively follows either direction and offers an indirect-link toggle. The inspector lists direct dependencies, consumers, source and example.

**World models**  [M02 World structure, entities and relationships](#M02) · [M09 Representation, overlays and motion](#M09) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:519](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L519) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:521](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L521) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:551](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L551) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:558](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L558) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:560](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L560) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:650](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L650)

<a id="C24-03"></a>
#### C24-03 · Retrace selections separately

**Implemented** — Layers and G7 each keep a selection trail. Back pops the active trail and Return centres the selected tile. These are local page controls.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:512](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L512) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:632](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L632) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:646](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L646) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:648](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L648)

<a id="C24-04"></a>
#### C24-04 · Read on narrow screens or print

**Implemented** — The page moves focus to the detail on narrow displays, announces selection changes and invokes browser printing.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:617](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L617) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:621](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L621) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:647](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L647)

<a id="C24-05"></a>
#### C24-05 · Inspect G7 rules and failure cases

**Implemented** — The detail shows a failure and expandable operation rule. The calendar example separates the Tuesday settlement date from the amount. Missing Monday status leaves the date unresolved. These are embedded explanations.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:309](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L309) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:563](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L563) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:568](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L568)

<a id="C24-06"></a>
#### C24-06 · Relabel one receipt sequence

**Implemented** — New York, Sydney and UTC labels use the same P\&L receipt 11 minutes before close, valuation boundary and risk receipt 32 minutes later. Changing the axis preserves the offsets.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M09 Representation, overlays and motion](#M09) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:574](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L574) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:586](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L586) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:595](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L595) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:644](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L644)

<a id="C24-07"></a>
#### C24-07 · Switch illustrative admission rules

**Implemented** — A selector displays one of three authored verdicts for fixed facts. Receipt by close is late, waiting yields readiness 32 minutes later and a missing rule leaves eligibility unresolved. No posting or approval occurs.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:579](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L579) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:580](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L580) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:581](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L581) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:645](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L645)

<a id="C24-08"></a>
#### C24-08 · Separate model contracts from layout

**Proposal** — The proposed grouping gives models purpose, evidence, ontology and behaviour. Named dependencies govern use. Row order grants no authority and consumers choose whether to adopt revisions.

**World models**  [M02 World structure, entities and relationships](#M02) · [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P02 Compose and bind](#P02) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:307](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L307) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:500](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L500)

<a id="C24-09"></a>
#### C24-09 · Specify computational patterns

**Proposal** — Typed operations would declare effects, order, failure and resource bounds. Applying a calculation across a finite batch requires an explicit boundary for an open stream.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:497](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L497)

<a id="C24-10"></a>
#### C24-10 · Bind people and machine work

**Proposal** — The proposed process would refine human and machine procedures separately, bind people and equipment, and apply operating windows, scoped rules and weighted limits.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P02 Compose and bind](#P02) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:473](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L473) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:475](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L475) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:476](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L476) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:479](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L479) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:480](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L480)

<a id="C24-11"></a>
#### C24-11 · Keep time mappings explicit

**Proposal** — Shared space and time would support local category meanings, places and mappings. Calendar owners would define windows and late admission separately from clock display.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M02 World structure, entities and relationships](#M02) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:488](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L488) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:490](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L490) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:493](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L493) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:494](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L494) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:570](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L570)

<a id="C24-12"></a>
#### C24-12 · Project several views from one event

**Proposal** — A bounded run would retain event history for timeline, systems and stack views. A reader could pivot to producers, blocked consumers and evidence while retaining event identity. Independent observers remain untested here.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:465](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L465) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:466](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L466) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:467](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L467) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:470](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L470) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:471](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L471) · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:570](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L570)

<a id="C24-13"></a>
#### C24-13 · Give interaction a common meaning

**Proposal** — Keyboard, pointer and conversation would express the same selection or navigation. Return would restore event and selection. Moving a camera alone would advance no work.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/world-model-layers/index.html:468](../../../../build_tenants/main/dist/multiverse-lab/world-model-layers/index.html#L468)

[Next study](#D01) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D01"></a>
### D01 · Harbour Works authoring and replay

[Canvas and first navigation](#D) · T-037

**Question**  Can a modeller assemble independent applications and explain the effect of a connection in three views?

**Lineage**  T-037 follows linked Play views. It reuses the World Builder evaluator and adds local composition, placement and application history.

**Limit**  Synthetic example with 64 operations per app. The timeline orders computation steps. Business time, execution between apps and unaided explanation remain open.

**Study evidence**  [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:10](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L10) · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/README.md:19](../../../../build_tenants/main/studies/world-canvas/README.md#L19) · [build\_tenants/main/dist/multiverse-lab/world-canvas/index.html:1](../../../../build_tenants/main/dist/multiverse-lab/world-canvas/index.html#L1) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:24](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L24) · [build\_tenants/main/design/COVERAGE.md:50](../../../../build_tenants/main/design/COVERAGE.md#L50)

**18 feature rows**  16 observed · 1 implemented · 1 refuted

<a id="D01-01"></a>
#### D01-01 · Merge repeated models by raw ID

**Refuted** — Naive expansion collided on duplicate identities and failed validation.

**World models**  [M02 World structure, entities and relationships](#M02) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:92](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L92) · [build\_tenants/main/studies/world-canvas/comparison.json:21](../../../../build_tenants/main/studies/world-canvas/comparison.json#L21)

<a id="D01-02"></a>
#### D01-02 · Distinguish instances from shared outputs

**Observed** — Two named instances ran independently. Two references to one supplied result required one source evaluation.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P02 Compose and bind](#P02) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:92](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L92) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:14](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L14) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:28](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L28)

<a id="D01-03"></a>
#### D01-03 · Build from an empty world

**Observed** — Keyboard placement put Electrical energy in the centre. A pointer placed Oil P\&L and the inspector bound Power cost to the other building.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/browser.mjs:75](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L75)

<a id="D01-04"></a>
#### D01-04 · Separate proximity from supply

**Observed** — Shipment 42 retained $15,897 with a disconnected neighbour. Binding the 10 kW meter for three hours gave $15,894.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/README.md:47](../../../../build_tenants/main/studies/world-canvas/README.md#L47) · [build\_tenants/main/studies/world-canvas/README.md:48](../../../../build_tenants/main/studies/world-canvas/README.md#L48) · [build\_tenants/main/studies/world-canvas/README.md:49](../../../../build_tenants/main/studies/world-canvas/README.md#L49)

<a id="D01-05"></a>
#### D01-05 · Disconnect a supply

**Observed** — Unwiring one of two supplied oil instances restored its $15,897 internal result in the machine test.

**World models**  [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:36](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L36) · [build\_tenants/main/studies/world-canvas/README.md:31](../../../../build_tenants/main/studies/world-canvas/README.md#L31)

<a id="D01-06"></a>
#### D01-06 · Check substitutions and failures

**Observed** — Passing cases covered port compatibility, ownership, negative input failure, invalid saved bindings, wrong operations and unreachable outputs.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:40](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L40) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:63](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L63) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:109](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L109)

<a id="D01-07"></a>
#### D01-07 · Carry one selected step

**Observed** — The browser selected Electrical energy at step 3 on the Timeline and switched perspectives. World, Systems and Timeline shared the run position.

**World models**  [M09 Representation, overlays and motion](#M09) · [M04 Machine instances, runtime events and branches](#M04) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/browser.mjs:43](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L43) · [build\_tenants/main/studies/world-canvas/README.md:25](../../../../build_tenants/main/studies/world-canvas/README.md#L25)

<a id="D01-08"></a>
#### D01-08 · Expand the bound graph

**Observed** — Systems exposed Power cost and its cross-model energy input. Expansion followed bound dependencies and could collapse to buildings.

**World models**  [M09 Representation, overlays and motion](#M09) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/browser.mjs:48](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L48) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:83](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L83)

<a id="D01-09"></a>
#### D01-09 · Navigate the scene

**Observed** — Camera tests preserved the cursor anchor without a fixed edge. Browser journeys used keyboard pan, zoom, Fit all and top down.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:70](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L70) · [build\_tenants/main/studies/world-canvas/browser.mjs:32](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L32) · [build\_tenants/main/studies/world-canvas/browser.mjs:58](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L58)

<a id="D01-10"></a>
#### D01-10 · Duplicate and revise an app

**Observed** — The copy acquired independent identities. Editing its wind to 15 kW gave $15,891 while the original kept its own run. A new revision started without a result.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/workspace.test.mjs:24](../../../../build_tenants/main/studies/world-canvas/workspace.test.mjs#L24) · [build\_tenants/main/studies/world-canvas/README.md:50](../../../../build_tenants/main/studies/world-canvas/README.md#L50)

<a id="D01-11"></a>
#### D01-11 · Undo a draft and keep runs

**Observed** — Undo removed placements independently of navigation and the other application. Run history survived draft undo and repeated placement.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/workspace.test.mjs:56](../../../../build_tenants/main/studies/world-canvas/workspace.test.mjs#L56) · [build\_tenants/main/studies/world-canvas/workspace.test.mjs:69](../../../../build_tenants/main/studies/world-canvas/workspace.test.mjs#L69)

<a id="D01-12"></a>
#### D01-12 · Play a saved trace

**Implemented** — Playback steps through recorded results without requesting another evaluation. Playback position stays local to the session.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P08 Record events, fold and replay](#P08)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/README.md:25](../../../../build_tenants/main/studies/world-canvas/README.md#L25) · [build\_tenants/main/studies/world-canvas/README.md:39](../../../../build_tenants/main/studies/world-canvas/README.md#L39)

<a id="D01-13"></a>
#### D01-13 · Reuse an application as one block

**Observed** — The browser saved a local model, placed it in another app and ran it for $15,897. Machine checks covered alias isolation.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P02 Compose and bind](#P02) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/browser.mjs:82](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L82) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:50](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L50)

<a id="D01-14"></a>
#### D01-14 · Author measures and calculations

**Observed** — The browser created a pieces measure with a purpose and unit. The stock addition test combined an input of eight with one to yield nine pieces.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/browser.mjs:91](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L91) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:95](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L95) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:102](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L102)

<a id="D01-15"></a>
#### D01-15 · Reopen project data paused

**Observed** — A round trip restored both apps, a local model and run evidence. A ghost step failed decoding. Saved traces still lack verification.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/workspace.test.mjs:42](../../../../build_tenants/main/studies/world-canvas/workspace.test.mjs#L42) · [build\_tenants/main/studies/world-canvas/README.md:39](../../../../build_tenants/main/studies/world-canvas/README.md#L39)

<a id="D01-16"></a>
#### D01-16 · Resume in the browser

**Observed** — The offline journey reloaded saved Harbour Works and inspected Oil P\&L. Checks included dark mode, a narrow canvas and six automated accessibility scans.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/browser.mjs:98](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L98) · [build\_tenants/main/studies/world-canvas/browser.mjs:101](../../../../build_tenants/main/studies/world-canvas/browser.mjs#L101)

<a id="D01-17"></a>
#### D01-17 · Reject circular supply

**Observed** — The machine refused direct self-supply and a reverse wire that would close a cycle through a second addition block.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:103](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L103) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:106](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L106)

<a id="D01-18"></a>
#### D01-18 · Move without revising

**Observed** — Moving a unit to negative x and positive y kept its app revision, run record and single run count.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:94](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L94) · [build\_tenants/main/studies/world-canvas/workspace.test.mjs:18](../../../../build_tenants/main/studies/world-canvas/workspace.test.mjs#L18)

[Next study](#D02) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D02"></a>
### D02 · Authoring canvas growth probe

[Canvas and first navigation](#D) · T-037

**Question**  Does the authoring renderer limit work to the visible scene?

**Lineage**  A static follow-up to the working editor varied distance and overlap while retaining the calculation.

**Limit**  Rendered control counts measure enumeration. No interactive frame rate or server capacity follows.

**Study evidence**  [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:100](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L100) · [build\_tenants/main/studies/world-canvas/ARCHITECTURE.md:130](../../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#L130)

**3 feature rows**  1 observed · 2 refuted

<a id="D02-01"></a>
#### D02-01 · Cull distant buildings

**Refuted** — Adding distant copies increased building controls from 4 to 24 to 204.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:100](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L100)

<a id="D02-02"></a>
#### D02-02 · Summarise overlapping apps

**Refuted** — Stacking 100 copies in one location still produced 204 controls.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:100](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L100)

<a id="D02-03"></a>
#### D02-03 · Hold evaluation fixed

**Observed** — Each growth case retained the same 36 timeline cells and 18-step trace despite the extra controls.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:100](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L100) · [build\_tenants/main/studies/world-canvas/ARCHITECTURE.md:134](../../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#L134)

[Next study](#D03) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D03"></a>
### D03 · SQLite rectangle probe

[Canvas and first navigation](#D) · T-037

**Question**  Can a local index find visible buildings and signal overflow?

**Lineage**  An isolated in-memory R\*Tree probe followed whole-scene rendering. The later schedule trial uses a cell grid.

**Limit**  Experimental Node binding. No editor integration, load test or density representation here.

**Study evidence**  [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:104](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L104) · [build\_tenants/main/studies/world-canvas/ARCHITECTURE.md:85](../../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#L85)

**2 feature rows**  2 observed

<a id="D03-01"></a>
#### D03-01 · Exclude distant rectangles

**Observed** — The initial Harbour camera returned the four original identities after 100,000 off-screen additions.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P04 Map, filter and fold](#P04)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/ARCHITECTURE.md:85](../../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#L85)

<a id="D03-02"></a>
#### D03-02 · Signal detail overflow

**Observed** — Another 100,000 in view gave 100,004 matches. Fetching one beyond 32 signalled the need for a summary.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/ARCHITECTURE.md:85](../../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#L85)

[Next study](#D04) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D04"></a>
### D04 · Static Builder viewport

[Canvas and first navigation](#D) · T-037

**Question**  Can independent browser panes and an MCP client inspect two fixed reading lists without regenerating them?

**Lineage**  The viewport uses W52B methodOf and verified STDO sources. Counts below describe the 3.3.5 record. Six checks passed again on 3.3.6.

**Limit**  A reference says what a frame requested. It cannot prove reading, review or build completion. The wider UX source comparison remained unresolved.

**Study evidence**  [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:108](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L108) · [build\_tenants/main/studies/world-canvas/viewport/README.md:34](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L34) · [build\_tenants/main/studies/world-canvas/viewport/README.md:47](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L47) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:24](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L24)

**8 feature rows**  7 observed · 1 implemented

<a id="D04-01"></a>
#### D04-01 · Verify reading-list inputs

**Observed** — The scoped check covered 67 Builder source members. Thirteen frames requested 26 headings in five standards through 176 references checked both ways.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/viewport/README.md:47](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L47) · [build\_tenants/main/studies/world-canvas/viewport/README.md:48](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L48) · [build\_tenants/main/studies/world-canvas/viewport/README.md:20](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L20)

<a id="D04-02"></a>
#### D04-02 · Omit Effect membrane in a copy

**Observed** — Only write-code work fell from 18 to 17 sections. Evaluation stayed at 18 and the copy total fell to 175.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/viewport/README.md:49](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L49) · [build\_tenants/main/studies/world-canvas/viewport/README.md:17](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L17)

<a id="D04-03"></a>
#### D04-03 · Compare index with full scan

**Observed** — All 21 windows agreed. The 13-item result stayed at 1,712 bytes with 100,000 distant placements. Dense additions produced explicit project summaries. Only the rectangle index saw those additions. All six tests also passed with a full scan. A browser window showing 34 of 3,900 placements received totals for all 3,900. Agreement left bounded reads unproven.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/viewport/README.md:50](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L50) · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:114](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L114) · [.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md:268](../../../../.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md#L268) · [.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md:340](../../../../.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md#L340) · [.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md:467](../../../../.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md#L467)

<a id="D04-04"></a>
#### D04-04 · Read the same answer over HTTP and MCP

**Observed** — Both clients received identical overview, window and changed-page JSON for each observation. The original overview used 937 bytes and the full window reply 2,076.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/viewport/README.md:51](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L51) · [build\_tenants/main/studies/world-canvas/viewport/README.md:24](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L24)

<a id="D04-05"></a>
#### D04-05 · Split cameras and views

**Observed** — The browser exercised split, Trace in one pane, World and isometric switching. The server held both observations independently of these choices.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/viewport/README.md:52](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L52) · [build\_tenants/main/studies/world-canvas/viewport/transport.test.mjs:74](../../../../build_tenants/main/studies/world-canvas/viewport/transport.test.mjs#L74) · [build\_tenants/main/studies/world-canvas/viewport/transport.test.mjs:79](../../../../build_tenants/main/studies/world-canvas/viewport/transport.test.mjs#L79)

<a id="D04-06"></a>
#### D04-06 · Follow a reading list

**Observed** — Comparison opened the omission. The journey located a selection, went Back and searched for write code to reach evaluation.

**World models**  [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/viewport/README.md:52](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L52) · [build\_tenants/main/studies/world-canvas/viewport/transport.test.mjs:85](../../../../build_tenants/main/studies/world-canvas/viewport/transport.test.mjs#L85) · [build\_tenants/main/studies/world-canvas/viewport/transport.test.mjs:95](../../../../build_tenants/main/studies/world-canvas/viewport/transport.test.mjs#L95) · [build\_tenants/main/studies/world-canvas/viewport/transport.test.mjs:102](../../../../build_tenants/main/studies/world-canvas/viewport/transport.test.mjs#L102)

<a id="D04-07"></a>
#### D04-07 · Keep projection count fixed

**Observed** — There were 26 projections before and after delayed replies, comparison, reopening and MCP reads. Three automated Chromium accessibility scans passed. All 26 projections finished before the service listened. The earlier process comparison used precomputed histories. Neither test established execution independence.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/viewport/README.md:52](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L52) · [build\_tenants/main/studies/world-canvas/viewport/transport.test.mjs:10](../../../../build_tenants/main/studies/world-canvas/viewport/transport.test.mjs#L10) · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:114](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L114) · [.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md:191](../../../../.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md#L191)

<a id="D04-08"></a>
#### D04-08 · Limit individual replies

**Implemented** — The service caps detail at 16 buildings, groups at six, lists at five per page and JSON at 12 KiB. Search scans the small catalogue.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P04 Map, filter and fold](#P04)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/viewport/README.md:56](../../../../build_tenants/main/studies/world-canvas/viewport/README.md#L56)

[Next study](#D05) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D05"></a>
### D05 · Harbour Works scheduled readers

[Canvas and first navigation](#D) · T-037

**Question**  Can an owner commit a schedule independently of delayed, concurrent and hostile readers?

**Lineage**  The read-only pane borrows canvas artwork and the original transitions and evaluator. Controls 1–5 exercise the live schedule. The original and 3.3.6 runs differ in timing and read count.

**Limit**  Six commands and seven retained positions in one local grant. Each Run is synchronous. No growing-history bound, user-specific permissions or continuous clock was established.

**Study evidence**  [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:122](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122) · [build\_tenants/main/studies/world-canvas/trial/README.md:44](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L44) · [build\_tenants/main/studies/world-canvas/trial/README.md:70](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L70) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:47](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L47)

**11 feature rows**  11 observed

<a id="D05-01"></a>
#### D05-01 · Compare original, revision and copy

**Observed** — At commands 1, 3 and 6 the 10, 15 and 5 kW supplies gave charges of $6, $9 and $3. The last run used East terminal.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P08 Record events, fold and replay](#P08)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/trial/README.md:25](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L25) · [build\_tenants/main/studies/world-canvas/trial/README.md:26](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L26) · [build\_tenants/main/studies/world-canvas/trial/README.md:27](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L27)

<a id="D05-02"></a>
#### D05-02 · Start without a viewer

**Observed** — Six commands produced three evaluator calls and 54 steps with zero reads. The wait-for-reader control committed nothing.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/trial/README.md:56](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L56) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:48](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L48)

<a id="D05-03"></a>
#### D05-03 · Vary the reader population

**Observed** — The 3.3.5 Writer report records byte-identical histories for zero, one and three readers. The 3.3.6 record shows matching digests and three evaluations each. Running on first read raised the faulty total to four calls and 72 steps. Independent recheck remains open.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/trial/README.md:57](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L57) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:90](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L90) · [build\_tenants/main/studies/world-canvas/trial/README.md:50](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L50) · [build\_tenants/main/studies/world-canvas/trial/README.md:80](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L80)

<a id="D05-04"></a>
#### D05-04 · Coalesce stalled notifications

**Observed** — One outstanding delivery and five coalesced notices allowed all six commits. Waiting for acknowledgement stopped the control at one.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/trial/README.md:58](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L58) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:136](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L136) · [build\_tenants/main/studies/world-canvas/trial/owner.mjs:29](../../../../build_tenants/main/studies/world-canvas/trial/owner.mjs#L29)

<a id="D05-05"></a>
#### D05-05 · Protect retained results from readers

**Observed** — A frozen row initially stopped the probe. With copies the reader changed six replies and subsequent reads stayed intact. Sharing the last result corrupted history.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:122](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122) · [build\_tenants/main/studies/world-canvas/trial/README.md:59](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L59) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:152](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L152)

<a id="D05-06"></a>
#### D05-06 · Replay each answer at its named position

**Observed** — Replay matched 180 original and 338 later answers at positions 0–6. Mixing in earlier status failed at position 1.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/trial/README.md:60](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L60) · [build\_tenants/main/studies/world-canvas/trial/README.md:44](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L44) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:166](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L166)

<a id="D05-07"></a>
#### D05-07 · Ignore crossed replies and pan privately

**Observed** — The ticket reports a browser test pass. The test asserts that B stays at command 3 after delayed command 2 and that panning A hides its wind site while B retains its own. Both panes share one local grant.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:122](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:89](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L89) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:102](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L102) · [build\_tenants/main/studies/world-canvas/trial/README.md:78](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L78)

<a id="D05-08"></a>
#### D05-08 · Close every page and reconnect

**Observed** — The browser test reported as passing advances three ticks without a page, then checks A at 6 and B at 1 with $15,897 on the copy and $15,894 on the original. B also starts at 1, so this cannot distinguish pin recovery from the default. The ticket separately describes a connected preview advancing from 3 to 6 with a second pane inspecting 3.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:122](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:104](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L104) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:113](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L113) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:83](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L83) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:116](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L116) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:117](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L117)

<a id="D05-09"></a>
#### D05-09 · Check narrow dark presentation

**Observed** — Desktop and 390-pixel dark layouts passed automated accessibility and horizontal fit checks.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:122](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:118](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L118)

<a id="D05-10"></a>
#### D05-10 · Invalidate delayed or unauthorised reads

**Observed** — Withdrawal and restoration invalidated a pending reply. Foreign caller, command, position and budget probes failed without commits.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:122](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:21](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L21) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:29](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L29)

<a id="D05-11"></a>
#### D05-11 · Coarsen or refuse oversized detail

**Observed** — A 1,024-byte budget produced a six-item summary. An excessive individual record was refused.

**World models**  [M09 Representation, overlays and motion](#M09) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:122](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122) · [build\_tenants/main/studies/world-canvas/trial/boundary.test.mjs:42](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L42)

[Next study](#D06) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D06"></a>
### D06 · Builder grid and fault controls

[Canvas and first navigation](#D) · T-037

**Question**  Can a browser window bound actual work and payload while preserving identity under catalogue change?

**Lineage**  Controls 6–9 use static Builder placements and synthetic growth in the scheduled reader’s pane. They test a whole-cell grid after the earlier rectangle experiment.

**Limit**  Only permitted centres in up to eight by eight whole cells count. Each position needs its own index. Construction and storage grow with project size.

**Study evidence**  [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:118](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L118) · [build\_tenants/main/studies/world-canvas/trial/README.md:74](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L74) · [build\_tenants/main/studies/world-canvas/trial/README.md:44](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L44) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:194](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L194)

**4 feature rows**  4 observed

<a id="D06-01"></a>
#### D06-01 · Measure reads behind identical controls

**Observed** — From 39 to 100,039 placements the window probed 16 cells and visited 13 rows. The full scan produced the same controls while visiting every row.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/trial/README.md:61](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L61) · [build\_tenants/main/studies/world-canvas/trial/README.md:44](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L44) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:194](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L194)

<a id="D06-02"></a>
#### D06-02 · Measure complete HTTP body

**Observed** — All four sizes returned 3,941 bytes with only revision differences. Leaking project totals changed the control body.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/trial/README.md:62](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L62) · [build\_tenants/main/studies/world-canvas/trial/README.md:44](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L44) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:260](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L260)

<a id="D06-03"></a>
#### D06-03 · Summarise only visible centres

**Observed** — Two and 2,000 groups both yielded 4,009 centres in four regions, 695 bytes and zero detail rows. The faulty total reached 4,122 and then exceeded budget.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/studies/world-canvas/trial/README.md:63](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L63) · [build\_tenants/main/studies/world-canvas/trial/README.md:74](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L74) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:280](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L280)

<a id="D06-04"></a>
#### D06-04 · Refuse a removed address

**Observed** — Removing Types refused its saved lookup. Constitutional chain kept its name and position. The faulty lookup silently selected Change classes.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/world-canvas/trial/README.md:64](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L64) · [build\_tenants/main/studies/world-canvas/trial/README.md:74](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L74)

[Next study](#D07) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D07"></a>
### D07 · Bounded reads in the authoring editor

[Canvas and first navigation](#D) · T-038

**Question**  Can the full editor keep authoring responsive while independently reading a running project?

**Lineage**  T-038 records the gap after T-037. The earlier editor enumerates the whole scene and the separate read-only pane supplied the measurements. Navigation v1 explicitly excludes this integration.

**Limit**  No integrated return in this ticket. Placement ownership, summary meaning and any shared read extension await decisions.

**Study evidence**  [.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md:9](../../../../.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#L9) · [.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md:24](../../../../.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#L24) · [build\_tenants/main/studies/navigation-calculus/README.md:43](../../../../build_tenants/main/studies/navigation-calculus/README.md#L43)

**4 feature rows**  4 proposal

<a id="D07-01"></a>
#### D07-01 · Edit against bounded reads

**Proposal** — Repeat place, connect, duplicate and wind edit in the integrated editor. Keep the selected step across all three views and preserve original runs.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P02 Compose and bind](#P02) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md:30](../../../../.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#L30)

<a id="D07-02"></a>
#### D07-02 · Exercise independent editor panes

**Proposal** — Compare pinned and following panes to zero readers through pan, close, reconnect, keyboard and ordered text, permission change and stale delivery.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md:31](../../../../.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#L31)

<a id="D07-03"></a>
#### D07-03 · Repeat nine regressions in the editor

**Proposal** — Measure visited records, bytes and controls under distance and overlap. Include full scans and wrong revisions.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md:32](../../../../.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#L32)

<a id="D07-04"></a>
#### D07-04 · Decide what each observer may read

**Proposal** — The architecture proposes separate effective and knowledge times, standpoint and confirmed branch position per pane. Shared scope and placement policy remain undecided.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md:26](../../../../.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#L26) · [build\_tenants/main/studies/world-canvas/ARCHITECTURE.md:45](../../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#L45)

[Next study](#D08) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D08"></a>
### D08 · Navigation calculus 1 · seven-world reader

[Canvas and first navigation](#D) · T-038

**Question**  Can one reader follow placements, computations and evidence across worlds and return to the exact visit?

**Lineage**  MV-NAV-01 has no numbered ticket here. T-038 supplies context only. The reader imports earlier examples and evaluates two Harbour apps at build time. It does not integrate bounded authoring.

**Limit**  The broad claim failed independent review. Only 18 of 740 subjects carried the meter clock. Most domains are browsable records. Map advantage and per-user access remain untested.

**Study evidence**  [.ai-workspace/comments/codex/20261228T045609\_REVIEW\_one-canvas-many-worlds-navigation-calculus.md:113](../../../../.ai-workspace/comments/codex/20261228T045609_REVIEW_one-canvas-many-worlds-navigation-calculus.md#L113) · [build\_tenants/main/studies/navigation-calculus/README.md:35](../../../../build_tenants/main/studies/navigation-calculus/README.md#L35) · [build\_tenants/main/studies/navigation-calculus/evidence.json:86](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L86) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:5](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L5) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:25](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L25)

**24 feature rows**  18 observed · 1 partial · 5 refuted

<a id="D08-01"></a>
#### D08-01 · Compile a reachable atlas

**Observed** — Seven worlds contained 740 subjects, 745 placements, 144 surfaces and 931 relationships. All subjects were reachable.

**World models**  [M02 World structure, entities and relationships](#M02) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P02 Compose and bind](#P02) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:87](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L87) · [build\_tenants/main/studies/navigation-calculus/evidence.json:102](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L102) · [build\_tenants/main/studies/navigation-calculus/evidence.json:103](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L103)

<a id="D08-02"></a>
#### D08-02 · Browse Multiverse construction

**Observed** — The dataset brings recovery, roadmap, sidecar, seven canvas journeys, briefs, five application histories and the reader itself together.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json:242](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json#L242) · [build\_tenants/main/studies/navigation-calculus/README.md:27](../../../../build_tenants/main/studies/navigation-calculus/README.md#L27) · [build\_tenants/main/studies/navigation-calculus/evidence.json:102](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L102)

<a id="D08-03"></a>
#### D08-03 · Inspect STDO and Builder

**Observed** — Authority, capacity, build chain and earlier revisions retain historical 3.3.5 material alongside the study’s 3.3.6 basis.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json:49](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json#L49) · [build\_tenants/main/studies/navigation-calculus/README.md:28](../../../../build_tenants/main/studies/navigation-calculus/README.md#L28) · [build\_tenants/main/studies/navigation-calculus/evidence.json:6](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L6)

<a id="D08-04"></a>
#### D08-04 · Trace Harbour calculations

**Observed** — The two compiled traces had 18 and 11 steps. Power cost followed the external energy wire to 30 kWh and $6. Industrial park used G7 and manufacturing throughput.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P02 Compose and bind](#P02) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json:108](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json#L108) · [build\_tenants/main/studies/navigation-calculus/evidence.json:95](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L95) · [build\_tenants/main/studies/navigation-calculus/evidence.json:104](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L104) · [build\_tenants/main/studies/navigation-calculus/README.md:18](../../../../build_tenants/main/studies/navigation-calculus/README.md#L18)

<a id="D08-05"></a>
#### D08-05 · Follow oil and power evidence

**Observed** — The catalogue covers the application, service log, transfer cutoffs and seven Shipment 42 decisions through ledger. Review checked the cutoff and shipment example.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json:185](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json#L185) · [build\_tenants/main/studies/navigation-calculus/README.md:30](../../../../build_tenants/main/studies/navigation-calculus/README.md#L30) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:89](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L89)

<a id="D08-06"></a>
#### D08-06 · Inspect trading cases

**Observed** — G7, staffing, stock, handover, delayed evidence, futures, liquidity and FX are examples. Review checked selected case facts. G7 had no active branch control.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json:437](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json#L437) · [build\_tenants/main/studies/navigation-calculus/README.md:31](../../../../build_tenants/main/studies/navigation-calculus/README.md#L31) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:89](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L89) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:53](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L53)

<a id="D08-07"></a>
#### D08-07 · Walk capital to crops

**Observed** — Nine authored stages link financing, gas, fertiliser, harvest, sale and reinvestment.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json:378](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json#L378) · [build\_tenants/main/studies/navigation-calculus/README.md:32](../../../../build_tenants/main/studies/navigation-calculus/README.md#L32)

<a id="D08-08"></a>
#### D08-08 · Inspect cloud and compute limits

**Observed** — The synthetic platform exposes a data queue and partial Monte Carlo distribution. No terabyte job ran.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json:343](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus/dataset.json#L343) · [build\_tenants/main/studies/navigation-calculus/README.md:33](../../../../build_tenants/main/studies/navigation-calculus/README.md#L33)

<a id="D08-09"></a>
#### D08-09 · Follow and return by route

**Observed** — All 931 links returned to their precise origin. Two revision paths reached one ledger batch even after reopen. Up follows containment and Back restores the caller.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:85](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L85) · [build\_tenants/main/studies/navigation-calculus/evidence.json:105](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L105) · [build\_tenants/main/studies/navigation-calculus/README.md:11](../../../../build_tenants/main/studies/navigation-calculus/README.md#L11)

<a id="D08-10"></a>
#### D08-10 · Move one appearance

**Observed** — A subject-only key lost a placement. Two R7 appearances moved independently while two substation entrances retained one interior.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:87](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L87) · [build\_tenants/main/studies/navigation-calculus/evidence.json:106](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L106)

<a id="D08-11"></a>
#### D08-11 · Switch spatial and ordered views

**Observed** — Pointer and keyboard journeys ran at 1440 and 390 pixels. Checks covered overview, meter, ordered and self views. Moving dots indicate direction only.

**World models**  [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:123](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L123) · [build\_tenants/main/studies/navigation-calculus/evidence.json:124](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L124) · [build\_tenants/main/studies/navigation-calculus/evidence.json:128](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L128) · [build\_tenants/main/studies/navigation-calculus/browser.mjs:118](../../../../build_tenants/main/studies/navigation-calculus/browser.mjs#L118) · [build\_tenants/main/studies/navigation-calculus/README.md:39](../../../../build_tenants/main/studies/navigation-calculus/README.md#L39)

<a id="D08-12"></a>
#### D08-12 · Seek receipt evidence

**Observed** — The receiver lacked a receipt at 12:05 and saw it by 12:07. Incomplete inbox evidence preserved the hold but left its reason unresolved. Reviewer matched Receiver.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:107](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L107) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:88](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L88) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:124](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L124) · [build\_tenants/main/studies/navigation-calculus/navigation.test.mjs:89](../../../../build_tenants/main/studies/navigation-calculus/navigation.test.mjs#L89) · [build\_tenants/main/studies/navigation-calculus/navigation.test.mjs:100](../../../../build_tenants/main/studies/navigation-calculus/navigation.test.mjs#L100)

<a id="D08-13"></a>
#### D08-13 · Compare Faster and Queued

**Observed** — Two minutes of service made $6 eligible. Four minutes of waiting removed the gain. Back twice restored the unchanged original hold.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:107](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L107) · [build\_tenants/main/studies/navigation-calculus/navigation.test.mjs:103](../../../../build_tenants/main/studies/navigation-calculus/navigation.test.mjs#L103) · [build\_tenants/main/studies/navigation-calculus/README.md:20](../../../../build_tenants/main/studies/navigation-calculus/README.md#L20)

<a id="D08-14"></a>
#### D08-14 · Count distinct readings

**Observed** — After both receipts the region totalled 60 kWh. Repeated R7 counted once, an independent equal reading counted separately and a namesake and later revision were excluded.

**World models**  [M02 World structure, entities and relationships](#M02) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:108](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L108) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:88](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L88)

<a id="D08-15"></a>
#### D08-15 · Inspect the reader

**Observed** — Inspection retained map settings without recursive rendering. Keyboard traversal from Canvas renderer returned to the originating link.

**World models**  [M07 Visits, navigation and return](#M07) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:109](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L109) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:86](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L86)

<a id="D08-16"></a>
#### D08-16 · Resume a private place

**Observed** — Browser journeys exercised resume and export. Unknown links, wrong revisions, invalid modes and deleted placements could not silently retarget. History is capped at 128 prior visits.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:110](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L110) · [build\_tenants/main/studies/navigation-calculus/evidence.json:123](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L123) · [build\_tenants/main/studies/navigation-calculus/README.md:41](../../../../build_tenants/main/studies/navigation-calculus/README.md#L41)

<a id="D08-17"></a>
#### D08-17 · Repeat the offline build

**Observed** — Consecutive builds matched and source readback agreed. Eight automated accessibility checkpoints recorded no violations.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:136](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L136) · [build\_tenants/main/studies/navigation-calculus/evidence.json:125](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L125)

<a id="D08-18"></a>
#### D08-18 · Preserve hypothetical standing away from the case

**Refuted** — Faster yielded an unmarked $6 or Approval open on the overview and list. Resume retained the misleading badge.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:31](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L31) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:35](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L35)

<a id="D08-19"></a>
#### D08-19 · Capture a full standpoint

**Refuted** — Three different visits produced identical self cards. Capture dropped the clock, role, branch, inbox completeness and route.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:46](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L46)

<a id="D08-20"></a>
#### D08-20 · Transfer meter logic to unfamiliar subjects

**Refuted** — G7 refused seek and branch. A five-subject substitute accepted clock changes but computing answers threw on regional.children and Inspect failed.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:53](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L53) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:57](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L57) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:58](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L58)

<a id="D08-21"></a>
#### D08-21 · Follow equivalent pins across collections

**Refuted** — The history ledger batch had an unlinked Oil \& power twin. Conflict checking covered only the history bundle.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P03 Traverse, refine and follow](#P03)

**Sources** · Markdown sources only · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:67](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L67) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:69](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L69)

<a id="D08-22"></a>
#### D08-22 · Keep a specific appearance

**Refuted** — Keeping one appearance also marked the other. Revisit landed at West meter instead of Regional energy.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:76](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L76)

<a id="D08-23"></a>
#### D08-23 · Validate imported display details

**Partial** — Structural checks passed while an invented route label and altered self snapshot were accepted in trusted private files.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:126](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L126) · [build\_tenants/main/studies/navigation-calculus/evidence.json:110](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L110)

<a id="D08-24"></a>
#### D08-24 · Arrange and reset a site

**Observed** — The browser moved STDO \& Builder with an arrow key and reset the selected position. It also moved the audit appearance of R7 before inspecting the zoomed view.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus/evidence.json:123](../../../../build_tenants/main/studies/navigation-calculus/evidence.json#L123) · [build\_tenants/main/studies/navigation-calculus/browser.mjs:56](../../../../build_tenants/main/studies/navigation-calculus/browser.mjs#L56) · [build\_tenants/main/studies/navigation-calculus/browser.mjs:61](../../../../build_tenants/main/studies/navigation-calculus/browser.mjs#L61) · [build\_tenants/main/studies/navigation-calculus/browser.mjs:94](../../../../build_tenants/main/studies/navigation-calculus/browser.mjs#L94)

[Next study](#D09) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="D09"></a>
### D09 · Navigation calculus 2 · independent machines and recovery

[Canvas and first navigation](#D) · T-038

**Question**  Can a shared reader preserve evidence, exact visits and common revisions across distinct machines and inspect its own recovery decisions?

**Lineage**  MV-NAV-02 has no numbered ticket here. T-038 is context only. Stages 1–4 repair v1, separate Harbour and G7, link pins and run local recovery. Stage 5 varies the domain in memory. The same seven worlds remain installed.

**Limit**  Five bounded technical items closed. Offline trusted modules, fixed questions, one roll-up per surface and exact-dataset personal files limit transfer. Multiple authenticated users, independent HUD policy and acceptance remain open.

**Study evidence**  [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:3](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L3) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:17](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L17) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:126](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L126) · [build\_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json:2](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-2/dataset.json#L2) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:63](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L63)

**33 feature rows**  25 observed · 5 partial · 3 refuted

<a id="D09-01"></a>
#### D09-01 · Extend the original graph

**Observed** — The seven worlds grew to 748 subjects, 753 placements, 145 surfaces and 1,132 relationships including eight runtime subjects and 17 runtime links. The original 931 link addresses survived.

**World models**  [M02 World structure, entities and relationships](#M02) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:127](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L127) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:148](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L148) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:160](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L160)

<a id="D09-02"></a>
#### D09-02 · Recheck inherited navigation

**Observed** — The retained suite again traced the bound Harbour input, both ledger paths and independent private placements. Host journeys repeated keyboard, pointer, resume and export.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:163](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L163) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:164](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L164) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:165](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L165) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:66](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L66)

<a id="D09-03"></a>
#### D09-03 · Carry standing through renderers

**Observed** — Evidence, Cost and Risk carried branch status through overview, resume and return. React checks rendered 18 overview variants, selections and a partial total.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:170](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L170) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:171](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L171) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:202](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L202)

<a id="D09-04"></a>
#### D09-04 · Treat synthetic Original timing as observed

**Refuted** — The first v2 tests endorsed a wrong label. A retained run and missing values also inherited observed standing. M2 inherited an unrelated terminal hold.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:53](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L53) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:17](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L17)

<a id="D09-05"></a>
#### D09-05 · Repair provenance and missing answers

**Observed** — The recheck distinguished simulated timing from gaps and scoped settlement to contributing subjects. Tests covered 3,888 clocked projections and R9 arriving before R7.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:175](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L175) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:176](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L176) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:63](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L63) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:17](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L17)

<a id="D09-06"></a>
#### D09-06 · Capture an inspection recursively

**Observed** — The full origin, incoming link, cutoff and standpoint survived the self cycle. The lab retains up to eight captures.

**World models**  [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:172](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L172) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:69](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L69) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:29](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L29)

<a id="D09-07"></a>
#### D09-07 · Keep separate visits to one subject

**Observed** — Kept aliases restored their own times and caller histories. Two entrances into one interior and distinct incoming links remained distinguishable.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:173](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L173) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:174](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L174) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:66](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L66)

<a id="D09-08"></a>
#### D09-08 · Separate case settings

**Observed** — Harbour retained three standpoints, four times, three branches and inbox completeness. Common navigation crossed into G7 while computations and settings stayed independent.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:90](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L90) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:156](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L156) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:166](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L166) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:18](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L18)

<a id="D09-09"></a>
#### D09-09 · Dispatch declared controls only

**Observed** — A machine with familiar labels could navigate alone. Invalid control values, wrong intent, foreign state and unsupported cases were refused.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:157](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L157) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:158](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L158) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:89](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L89)

<a id="D09-10"></a>
#### D09-10 · Separate visibility from eligibility

**Observed** — The correction became visible at 16:05 UTC. The 16:00 decision cutoff retained the 15:55 publication. Tests crossed 42 time and alternative pairs with eight subjects and five overlays.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:153](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L153) · [build\_tenants/main/studies/navigation-calculus-2/README.md:22](../../../../build_tenants/main/studies/navigation-calculus-2/README.md#L22) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:98](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L98)

<a id="D09-11"></a>
#### D09-11 · Reprice a cutoff copy

**Observed** — At 16:10 the original still used USD 3.40 for USD 4,250. The later cutoff copy used USD 3.60 for USD 4,500 without carrying approval.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P04 Map, filter and fold](#P04)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:154](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L154) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:90](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L90) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:11](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L11)

<a id="D09-12"></a>
#### D09-12 · Fail amount and date separately

**Observed** — Latest only blocked the amount. Missing calendar coverage blocked only the date. A calendar B copy moved Tuesday 10 March to Monday 9 March.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:155](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L155) · [build\_tenants/main/studies/navigation-calculus-2/README.md:22](../../../../build_tenants/main/studies/navigation-calculus-2/README.md#L22) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:90](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L90)

<a id="D09-13"></a>
#### D09-13 · Keep settlement reads passive

**Observed** — Settlement states remained invariant across views. Reading or resuming issued no action. Missing evidence stayed missing and disturbed pins failed closed.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:159](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L159) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:154](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L154)

<a id="D09-14"></a>
#### D09-14 · Index shared revision content

**Observed** — The 76 records resolved to 61 pins, 14 shared. The dataset retained 151 appearances and 180 identity links without merging project copies.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:134](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L134) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:148](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L148) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:19](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L19)

<a id="D09-15"></a>
#### D09-15 · Visit a counterpart and return

**Observed** — Equal-pin records and items had their own counterparts. Ledger twins, project appearances, revision boundaries, independent Keep, resume and Back passed.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:149](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L149) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:64](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L64) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:67](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L67)

<a id="D09-16"></a>
#### D09-16 · Reject same-pin drift

**Observed** — Object key and presentation order could vary. Evidence order mattered. Missing items could not borrow namesakes and incomplete standing stayed local. Conflicts can leave an older page on disk.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:150](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L150) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:151](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L151) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:152](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L152) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:121](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L121)

<a id="D09-17"></a>
#### D09-17 · Replay Product messages

**Observed** — Following uses and reads from Missing evidence reached the rule at trail 7 and the place at 8. Product Back returned to the rule at 7.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:177](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L177) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:178](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L178) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:179](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L179) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:150](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L150)

<a id="D09-18"></a>
#### D09-18 · Separate missing and conflicting revisions

**Observed** — Omission and only transfer@2 both required import. Editing transfer@1 produced conflict. Failed Follow stayed on the rule. All 12 combinations matched direct Product calls.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:180](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L180) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:183](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L183) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:186](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L186) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:190](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L190)

<a id="D09-19"></a>
#### D09-19 · Build a navigable execution result

**Observed** — Each result fed a seven-item generated Model bound to dataset, library and action. A fresh Product Project reconstructed one hop. Invented hops failed.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:151](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L151) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:191](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L191) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:20](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L20)

<a id="D09-20"></a>
#### D09-20 · Challenge the actual replay inputs

**Observed** — Changing the fixture trail, kept items and links changed computation. Stale or missing supplied inputs were refused.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:192](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L192) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:169](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L169)

<a id="D09-21"></a>
#### D09-21 · Reopen an inspection of an inspection

**Observed** — Nested return recovered the routed execution independently of G7 and Harbour. Lab history spans visits while Product Back acts on the replayed project.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:193](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L193) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:65](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L65) · [build\_tenants/main/studies/navigation-calculus-2/README.md:12](../../../../build_tenants/main/studies/navigation-calculus-2/README.md#L12) · [build\_tenants/main/studies/navigation-calculus-2/README.md:17](../../../../build_tenants/main/studies/navigation-calculus-2/README.md#L17)

<a id="D09-22"></a>
#### D09-22 · Inspect implementation evidence

**Partial** — The reader rendered messages, excerpts and a navigable trace. Returned state always showed the Back excerpt even after Follow. These pointers cannot attest the executed lines.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:202](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L202) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:27](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L27)

<a id="D09-23"></a>
#### D09-23 · Distinguish Node and browser evidence

**Observed** — The Writer record says Node only. Final host verification passed 34 tests, React checks, offline Chromium at 1440 and 390, 24 automated accessibility checks, double builds and source readback.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:33](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L33) · [build\_tenants/main/studies/navigation-calculus-2/evidence.json:203](../../../../build_tenants/main/studies/navigation-calculus-2/evidence.json#L203) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:63](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L63) · [build\_tenants/main/studies/navigation-calculus-2/reviews/verify5.log:70](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/verify5.log#L70)

<a id="D09-24"></a>
#### D09-24 · Transfer to clinic cold-chain records

**Partial** — An in-memory clinic case with a partial fridge log, a session register and three alternatives passed 14 reducer, seven Product and 12 browser checks. Prior sight of the handoff limited independence. This case is absent from the shipped page.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:45](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L45) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:35](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L35) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:38](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L38) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:21](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L21)

<a id="D09-25"></a>
#### D09-25 · Detect an untrue claim from a trusted module

**Refuted** — A deliberately false observed label passed through. The reader relies on the author for standing.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:190](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L190) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:84](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L84)

<a id="D09-26"></a>
#### D09-26 · Surface independent cases together

**Partial** — The selected clinic still showed a Harbour roll-up. An open G7 copy left no overview indication. The added world required List on a phone.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:86](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L86) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:190](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L190)

<a id="D09-27"></a>
#### D09-27 · Transfer blindly to seed lending

**Observed** — The reviewer’s separate in-memory seed case passed 13 Node checks and 24 browser steps. Following the input behind 43 of 50 sprouted returned exactly. Browser probes omitted the embedded font.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:21](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L21) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:23](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L23) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md:63](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md#L63)

<a id="D09-28"></a>
#### D09-28 · Block an incomplete seed decision

**Observed** — Day 5 showed 74% provisional and blocked Follow without changing the visit. Removing the day-7 page made the count unknown. Invalid controls and unavailable machines refused.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md:64](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md#L64) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md:68](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md#L68) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md:70](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md#L70)

<a id="D09-29"></a>
#### D09-29 · Isolate a hypothetical retest

**Observed** — The seed decision moved from 86% Lend to 75% Hold. Back restored 86% and G7 stayed unchanged. Save and resume for this variant were checked in Node only.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md:65](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md#L65) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md:66](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5b/REVIEW.md#L66) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:23](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L23)

<a id="D09-30"></a>
#### D09-30 · Bound private history and portability

**Partial** — After 141 pushes, 13 visits had dropped. The trail holds 128 prior visits. Adding a case changed the dataset revision and stranded previous saves.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:88](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L88) · [build\_tenants/main/studies/navigation-calculus-2/DELIVERY.md:188](../../../../build_tenants/main/studies/navigation-calculus-2/DELIVERY.md#L188) · [build\_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md:29](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/RESULTS.md#L29)

<a id="D09-31"></a>
#### D09-31 · Ask an extra case question

**Refuted** — The clinic module supplied Authority but no control could reach it. Owner showed the catalogue owner even where the register named a different actor. Structure also bypassed the machine.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:82](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L82) · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:83](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L83)

<a id="D09-32"></a>
#### D09-32 · Refuse a different recovery project

**Observed** — The adapter returned Unexpected recovery origin for another project. Only the supplied fixture supports this path.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:85](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L85)

<a id="D09-33"></a>
#### D09-33 · Encode clinic evidence in Product models

**Partial** — The reviewer could express the hypothetical entry only as assumed. Closing the gap required revising the procedure as well as the register.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md:87](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/stage5/REVIEW.md#L87)

[Next study](#E01) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="E01"></a>
### E01 · Continuous travel across sections

[Navigation and viewport history](#E) · T-037

**Question**  Can a pointer stay anchored while zooming or dragging across nested sections and neighbouring worlds, then return to the starting visit?

**Lineage**  MV-NAV-03 replaced the earlier threshold swap and wheel pause with one finite atlas. It inherited the catalogue, trial reads, List, Keep and project recovery. T-037 supplies canvas context only. No numbered ticket was found for this study.

**Limit**  Physical Mac acceleration, momentum, Safari and comfort remain open. The map excludes toolbar strips and a long journey can fill Back.

**Study evidence**  [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:3](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L3) · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:9](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L9) · [build\_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md:15](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md#L15) · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:1](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L1) · [.ai-workspace/comments/codex/20261228T045609\_REVIEW\_one-canvas-many-worlds-navigation-calculus.md:1](../../../../.ai-workspace/comments/codex/20261228T045609_REVIEW_one-canvas-many-worlds-navigation-calculus.md#L1) · [build\_tenants/main/dist/multiverse-lab/navigation-calculus-3/index.html:1](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-3/index.html#L1) · [build\_tenants/main/dist/multiverse-lab/navigation-calculus-3/dataset.json:2](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-3/dataset.json#L2) · [build\_tenants/main/studies/navigation-calculus-3/evidence.json:130](../../../../build_tenants/main/studies/navigation-calculus-3/evidence.json#L130)

**24 feature rows**  20 observed · 4 refuted

<a id="E01-01"></a>
#### E01-01 · Preflight input and labels

**Refuted** — Early host checks found ambiguous Back targets, overlapping labels, WebKit pixel zoom, absent native pinch and a return mid-zoom. The Writer scoped the journey and restricted controls to the resolved layer.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:17](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L17) · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:19](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L19)

<a id="E01-02"></a>
#### E01-02 · Atlas occurrences

**Observed** — All transforms inverted across parallel interiors. Seven worlds held 748 subjects on 145 surfaces. Expanding shared interiors yielded 761 placed sites below the root and 151 region occurrences.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:1](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L1) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:116](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L116) · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:11](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L11)

<a id="E01-03"></a>
#### E01-03 · Continuous reveal

**Observed** — Across 60 irregular pinch steps the pointer anchor moved zero pixels. Parent and child detail shared a frame and only resolved controls took input.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:34](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L34) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:73](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L73) · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:17](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L17)

<a id="E01-04"></a>
#### E01-04 · Sideways travel

**Observed** — Both G7 settlement and G7 close were live midway through a pan. Crossing Trading desk to Oil \& power also allowed exact Back.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:35](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L35) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:36](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L36) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:49](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L49)

<a id="E01-05"></a>
#### E01-05 · Boundary stability and limits

**Observed** — Separate entry and exit thresholds resisted oscillation. Extreme pans left four places visible. Zero reset the view. Reversing a clamped zoom could land at the 0.45× floor.

**World models**  [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:41](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L41) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:71](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L71) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:73](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L73)

<a id="E01-06"></a>
#### E01-06 · Back per crossing gesture

**Observed** — A deep burst restored home and selection in one Back. Wheel samples within 700 ms share an origin. Three separate round trips left six entries against a 128 cap.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P06 Sequence, choice and queue](#P06)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:38](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L38) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:71](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L71) · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:19](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L19)

<a id="E01-07"></a>
#### E01-07 · Browser pinch and reversal

**Observed** — A browser-generated pinch entered Harbour and reversed to the atlas near the starting scale without changing page zoom. Separate WebKit checks used scripted events in an offscreen view.

**World models**  [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/host/pinch.log:3](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/host/pinch.log#L3) · [build\_tenants/main/studies/navigation-calculus-3/reviews/host/pinch.log:5](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/host/pinch.log#L5) · [build\_tenants/main/studies/navigation-calculus-3/reviews/host/wk.log:1](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/host/wk.log#L1) · [build\_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md:15](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md#L15)

<a id="E01-08"></a>
#### E01-08 · Drag ownership

**Observed** — Dragging from a place panned without selecting. Middle drag tracked 720 px beyond the map. Wheel during drag was ignored and inspector scroll stayed local.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:37](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L37) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:49](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L49) · [build\_tenants/main/studies/navigation-calculus-3/Map.jsx:351](../../../../build_tenants/main/studies/navigation-calculus-3/Map.jsx#L351)

<a id="E01-09"></a>
#### E01-09 · Touch and pinch

**Observed** — Two fingers translated and scaled around a moving centre. The 390 px run exercised pinch and drag. Scripted Safari gesture tests suppressed duplicate wheel input and ended on blur.

**World models**  [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:4](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L4) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:16](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L16) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:84](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L84) · [build\_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md:15](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md#L15)

<a id="E01-10"></a>
#### E01-10 · Keyboard continuity failed

**Refuted** — Pointer crossing removed the focused button and dropped keyboard control on the first reviewed build.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:50](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L50) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:53](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L53)

<a id="E01-11"></a>
#### E01-11 · Keyboard recovery

**Observed** — After crossing, arrows moved 62 px and plus zoomed 1.24×. Overlay focus survived a pinch. Alt+Left restored camera, selection and original focus.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:28](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L28) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:30](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L30) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:31](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L31)

<a id="E01-12"></a>
#### E01-12 · Fine wheel and preference failed

**Refuted** — The original fine Mouse step gained only 0.94% and the override did not stick. Device behaviour was inferred from simulated deltas.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:57](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L57) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:58](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L58) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:59](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L59) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:34](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L34) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:53](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L53)

<a id="E01-13"></a>
#### E01-13 · Scroll modes

**Observed** — Auto panned fine input and zoomed coarse steps. Mouse gave 7.7% at 4 px with exact reversal. Horizontal and Shift-wheel panned. Trackpad panned coarse steps and retained pinch.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:34](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L34) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:36](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L36) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:37](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L37) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:15](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L15)

<a id="E01-14"></a>
#### E01-14 · Local input preference

**Observed** — Both overrides survived List and reload outside saved visits. Invalid storage reverted to Auto. Denied storage preserved the setting only until reload.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:38](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L38) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:39](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L39)

<a id="E01-15"></a>
#### E01-15 · Free return lost selection

**Refuted** — Dragging away and back lost Energy terminal even though Back restored it.

**World models**  [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:65](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L65) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:66](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L66)

<a id="E01-16"></a>
#### E01-16 · Selection per exact route

**Observed** — Two gate routes recalled distinct picks and an explicit clear. Ascent highlighted the departed child. Offscreen recall updated the inspector without recentering. Reload cleared this memory.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P03 Traverse, refine and follow](#P03)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:42](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L42) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:44](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L44) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:45](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L45) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:47](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L47) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:46](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L46)

<a id="E01-17"></a>
#### E01-17 · Private arrangement

**Observed** — A subject key lost a placement. Independent moves persisted apart from the source and child surface. Middle drag bypasses Arrange.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:31](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L31) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:7](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L7) · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:19](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L19)

<a id="E01-18"></a>
#### E01-18 · Preserve trial through travel

**Observed** — Faster survived the trip to Energy audit and save. Keep, nested aliases, Back and saved resume passed without changing the trial.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:39](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L39) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:46](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L46) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:80](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L80)

<a id="E01-19"></a>
#### E01-19 · Explicit flights and return

**Observed** — Continuous flights reversed with detail visible on a distant return. Fourteen keyboard zoom steps in each direction restored camera and selection. Reduced motion is described by the Writer.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:6](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L6) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:40](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L40) · [build\_tenants/main/studies/navigation-calculus-3/DELIVERY.md:11](../../../../build_tenants/main/studies/navigation-calculus-3/DELIVERY.md#L11)

<a id="E01-20"></a>
#### E01-20 · Inherited project journey

**Observed** — At both widths the supplied project, generated trace, recursive return and storage isolation passed alongside ledger twins, private resume and export.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:78](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L78) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:79](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L79) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:81](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L81) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:83](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L83) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:85](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L85)

<a id="E01-21"></a>
#### E01-21 · Inherited identity checks

**Observed** — Replay matched same-pin counterparts and refused drift inside history, missing counterparts and silent retargeting of deleted placements.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:10](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L10) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:11](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L11) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:13](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L13) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:35](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L35)

<a id="E01-22"></a>
#### E01-22 · Inherited time and evidence controls

**Observed** — G7 separated event visibility from decision eligibility. Publication gaps stopped amounts while missing days stopped dates. Invalid intent and foreign state were refused. Reads and resume issued no action.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:19](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L19) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:21](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L21) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:23](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L23) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:25](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L25)

<a id="E01-23"></a>
#### E01-23 · Inherited inspection and return

**Observed** — A self-cycle captured the incoming edge, cutoff and standpoint without recursive rendering. Alias times and caller history survived return.

**World models**  [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:34](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L34) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:38](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L38) · [build\_tenants/main/studies/navigation-calculus-3/reviews/verify.log:39](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/verify.log#L39)

<a id="E01-24"></a>
#### E01-24 · Offline regression

**Observed** — Host replay passed 47 tests and desktop and narrow journeys with no reported axe violations. The reviewer saw no external requests or page errors.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md:15](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/RESULTS.md#L15) · [build\_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md:42](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/initial/REVIEW.md#L42) · [build\_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md:49](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/REVIEW.md#L49)

[Next study](#E02) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="E02"></a>
### E02 · Detail, minimap and named views

[Navigation and viewport history](#E) · T-037

**Question**  Can a reader hold several interests at different depths, steer from a miniature and revisit a presentation without rewinding a trial?

**Lineage**  MV-NAV-04 kept the continuous camera from version 3 and added detail rules, a locator and a view library. T-037 is canvas context only. No numbered ticket was found.

**Limit**  Coincident points, unlabelled distant regions and manual panel occlusion remain. Concurrent writes can race. The exact 150% edge has function tests only.

**Study evidence**  [build\_tenants/main/studies/navigation-calculus-4/DELIVERY.md:9](../../../../build_tenants/main/studies/navigation-calculus-4/DELIVERY.md#L9) · [build\_tenants/main/studies/navigation-calculus-4/DELIVERY.md:11](../../../../build_tenants/main/studies/navigation-calculus-4/DELIVERY.md#L11) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:24](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L24) · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:1](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L1) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:25](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L25) · [build\_tenants/main/dist/multiverse-lab/navigation-calculus-4/index.html:1](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-4/index.html#L1) · [build\_tenants/main/dist/multiverse-lab/navigation-calculus-4/dataset.json:2](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-4/dataset.json#L2) · [build\_tenants/main/studies/navigation-calculus-4/evidence.json:136](../../../../build_tenants/main/studies/navigation-calculus-4/evidence.json#L136)

**23 feature rows**  18 observed · 1 partial · 4 refuted

<a id="E02-01"></a>
#### E02-01 · Continuous travel retained

**Observed** — Desktop and narrow replay repeated cursor reversal, sibling drag, nested alias, Keep and Back. Narrow replay included touch.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:92](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L92) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:97](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L97)

<a id="E02-02"></a>
#### E02-02 · Minimal and Automatic

**Observed** — Minimal left seven marks at the root and opens the active route at depth. Seven switches and Focus left an off-centre camera unchanged. Automatic shows relationship types.

**World models**  [M09 Representation, overlays and motion](#M09) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:93](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L93) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:70](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L70) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:50](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L50) · [build\_tenants/main/studies/navigation-calculus-4/DELIVERY.md:11](../../../../build_tenants/main/studies/navigation-calculus-4/DELIVERY.md#L11) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:9](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L9)

<a id="E02-03"></a>
#### E02-03 · Maximum network

**Observed** — Independent SVG counts found 761 dots, 482 local and 657 cross-region segments. Five ambiguous destinations were omitted from the drawing. The inspector supplies meaning.

**World models**  [M09 Representation, overlays and motion](#M09) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:45](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L45) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:47](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L47) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:9](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L9)

<a id="E02-04"></a>
#### E02-04 · Clip distant structure

**Observed** — The clip test kept spanning segments while culling structure outside the screen at depth.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:2](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L2) · [build\_tenants/main/studies/navigation-calculus-4/detail.mjs:58](../../../../build_tenants/main/studies/navigation-calculus-4/detail.mjs#L58)

<a id="E02-05"></a>
#### E02-05 · Hold beyond the screen

**Observed** — Hold matched Automatic at capture. Its 43 open regions survived six zoom-outs, pans and sibling entry. Travel outside the set can show a collapsed summary.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:51](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L51) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:52](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L52) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:3](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L3) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:16](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L16)

<a id="E02-06"></a>
#### E02-06 · Focus and multiple interests

**Observed** — Focus starts a fresh Custom set. The journey searched for Trading desk, set Maximum there and Minimal for Supply entrance, then recovered Custom after Automatic.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:93](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L93) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:73](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L73) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:85](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L85) · [build\_tenants/main/studies/navigation-calculus-4/DELIVERY.md:11](../../../../build_tenants/main/studies/navigation-calculus-4/DELIVERY.md#L11)

<a id="E02-07"></a>
#### E02-07 · Route inheritance

**Observed** — Nearest overrides matched 4,000 generated rule sets. Only required ancestors opened. Eighteen alias pairs showed no leakage. Inherit removes a rule.

**World models**  [M07 Visits, navigation and return](#M07) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:55](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L55) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:56](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L56) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:4](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L4) · [build\_tenants/main/studies/navigation-calculus-4/detail.mjs:37](../../../../build_tenants/main/studies/navigation-calculus-4/detail.mjs#L37) · [build\_tenants/main/studies/navigation-calculus-4/README.md:9](../../../../build_tenants/main/studies/navigation-calculus-4/README.md#L9)

<a id="E02-08"></a>
#### E02-08 · Keyboard area selection

**Observed** — Areas focused search, Tab reached the row choice and Escape returned focus to Areas.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:81](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L81)

<a id="E02-09"></a>
#### E02-09 · Arrange and List

**Observed** — Arrange suspended detail and hid connections and minimap. Leaving recovered Hold. A List round trip kept detail.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:75](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L75) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:76](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L76)

<a id="E02-10"></a>
#### E02-10 · Expanded label failures

**Refuted** — The host saw split words and obscured Trading desk readings on the initial reviewed page despite its scoped pass.

**World models**  [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/DELIVERY.md:27](../../../../build_tenants/main/studies/navigation-calculus-4/DELIVERY.md#L27) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:16](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L16)

<a id="E02-11"></a>
#### E02-11 · Compact symbols

**Partial** — Intermediate review found real positions retained below headings. Tight spaces still showed points alone and touch could require selection for identification.

**World models**  [M09 Representation, overlays and motion](#M09) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:17](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L17)

<a id="E02-12"></a>
#### E02-12 · Minimap steering

**Observed** — Click and drag tests mapped the viewport. Across five modes a sibling drag held scope and scale within rounding error. One Back recovered the exact camera.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:5](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L5) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:61](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L61) · [build\_tenants/main/studies/navigation-calculus-4/detail.mjs:95](../../../../build_tenants/main/studies/navigation-calculus-4/detail.mjs#L95)

<a id="E02-13"></a>
#### E02-13 · Phone minimap

**Observed** — The projected parent viewport moved from Energy terminal to Energy audit and Back. A pinned atlas jump reached G7 close at unchanged magnification. Narrow replay also used an emulated touch drag.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log:1](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log#L1) · [build\_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log:2](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log#L2) · [build\_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log:3](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log#L3) · [build\_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log:4](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/host/miniPhone.log#L4) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:98](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L98) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:115](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L115)

<a id="E02-14"></a>
#### E02-14 · Pin and centre scope

**Observed** — Arrows panned, Shift reduced the step and Enter centred All worlds without zoom. Pin survived travel and Back. Keyboard collapse persisted through travel.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:60](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L60) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:62](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L62) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:63](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L63) · [build\_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md:61](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md#L61)

<a id="E02-15"></a>
#### E02-15 · Automatic opening obscured marks

**Refuted** — At 126% in Hold, selecting Cloud \& compute covered two Trading desk marks on the intermediate build.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:18](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L18) · [build\_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md:39](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md#L39)

<a id="E02-16"></a>
#### E02-16 · Automatic opening threshold

**Observed** — The repaired panel stayed closed at 126.5%. Auto requires a region below root, at least 150% and a 900 × 550 map. Manual opening remains available.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md:39](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md#L39) · [build\_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md:84](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md#L84) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:18](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L18) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:9](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L9)

<a id="E02-17"></a>
#### E02-17 · Auto-close focus gap

**Refuted** — Wheel zoom closing the focused minimap left focus on the page body. The issue remained open for trial.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md:72](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/REVIEW.md#L72) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:20](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L20)

<a id="E02-18"></a>
#### E02-18 · Early library defects

**Refuted** — Host preflight found immediate deletion, stale-tab resurrection and missing presentation recovery alongside inert small labels.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/DELIVERY.md:19](../../../../build_tenants/main/studies/navigation-calculus-4/DELIVERY.md#L19)

<a id="E02-19"></a>
#### E02-19 · Recall a named view

**Observed** — Opening Route restored Risk, gate selection, camera and scope. Faster, private layout and kept subjects stayed current. Inspection and arrival cleared. Full Save place remains separate.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:6](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L6) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:98](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L98) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:152](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L152) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:66](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L66) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:67](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L67) · [build\_tenants/main/studies/navigation-calculus-4/README.md:13](../../../../build_tenants/main/studies/navigation-calculus-4/README.md#L13)

<a id="E02-20"></a>
#### E02-20 · Back through presentation choices

**Observed** — Back unwound chained Custom and Hold views to Automatic with camera restored. This presentation history ends on reload or saved-place import.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:70](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L70) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:93](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L93) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:164](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L164) · [build\_tenants/main/studies/navigation-calculus-4/README.md:11](../../../../build_tenants/main/studies/navigation-calculus-4/README.md#L11)

<a id="E02-21"></a>
#### E02-21 · Update and delete

**Observed** — Updating Interests, cancelling removal of Route, then confirming deletion left only the intended change after reload. A stale save could not revive deletion. A refreshed list requires retry.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:93](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L93) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:10](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L10) · [build\_tenants/main/studies/navigation-calculus-4/DELIVERY.md:21](../../../../build_tenants/main/studies/navigation-calculus-4/DELIVERY.md#L21) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:173](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L173) · [build\_tenants/main/studies/navigation-calculus-4/detail.browser.mjs:185](../../../../build_tenants/main/studies/navigation-calculus-4/detail.browser.mjs#L185) · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:10](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L10)

<a id="E02-22"></a>
#### E02-22 · Validate stored preferences

**Observed** — All 300 sampled cameras reloaded across five shapes. Injected trial and history fields were stripped. Tests covered bad routes, stale revisions and denied storage. The library specifies 32 local views with session fallback.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:69](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L69) · [build\_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md:71](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/initial/REVIEW.md#L71) · [build\_tenants/main/studies/navigation-calculus-4/reviews/verify.log:7](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/verify.log#L7) · [build\_tenants/main/studies/navigation-calculus-4/README.md:13](../../../../build_tenants/main/studies/navigation-calculus-4/README.md#L13)

<a id="E02-23"></a>
#### E02-23 · Host checks

**Observed** — Final replay passed 57 tests and 28 axe checkpoints. Ten extra axe checks, phone navigation, Hold gestures and scripted WebKit input extended coverage.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md:24](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/RESULTS.md#L24)

[Next study](#E03) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="E03"></a>
### E03 · Three drawings and a personal HUD

[Navigation and viewport history](#E) · T-037, T-038

**Question**  Can three renderers preserve interaction on one atlas, then carry frozen questions and movable tools between worlds?

**Lineage**  MV-NAV-05 combined two successive PoCs. Stage 1 changed rendering over version 4 navigation and detail. Stage 2 added a personal HUD and repaired shared selection. Preflight 056e27295103, rendering c08c39323a37, HUD preview b225ceb83ada and final 06743d2a3853 are distinct builds. T-037 and T-038 are contextual only. No numbered ticket was found.

**Limit**  One local HUD and one live map. Pins recompute against fixed data. No simultaneous independent users, permission isolation, live feeds or agent execution were shown. Stages 3–8 lay outside review.

**Study evidence**  [build\_tenants/main/studies/navigation-calculus-5/DELIVERY.md:23](../../../../build_tenants/main/studies/navigation-calculus-5/DELIVERY.md#L23) · [build\_tenants/main/studies/navigation-calculus-5/DELIVERY.md:29](../../../../build_tenants/main/studies/navigation-calculus-5/DELIVERY.md#L29) · [build\_tenants/main/studies/navigation-calculus-5/evidence-preflight.json:142](../../../../build_tenants/main/studies/navigation-calculus-5/evidence-preflight.json#L142) · [build\_tenants/main/studies/navigation-calculus-5/evidence-rendering.json:142](../../../../build_tenants/main/studies/navigation-calculus-5/evidence-rendering.json#L142) · [build\_tenants/main/studies/navigation-calculus-5/evidence-hud-preview.json:148](../../../../build_tenants/main/studies/navigation-calculus-5/evidence-hud-preview.json#L148) · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:20](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L20) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:42](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L42) · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:1](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L1) · [.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md:1](../../../../.ai-workspace/tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#L1) · [.ai-workspace/comments/codex/20261228T224807\_STRATEGY\_multiverse-product-definition.md:63](../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#L63) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:26](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L26) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:42](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L42) · [build\_tenants/main/dist/multiverse-lab/navigation-calculus-5/index.html:1](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-5/index.html#L1) · [build\_tenants/main/dist/multiverse-lab/navigation-calculus-5/dataset.json:2](../../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-5/dataset.json#L2) · [build\_tenants/main/studies/navigation-calculus-5/evidence.json:148](../../../../build_tenants/main/studies/navigation-calculus-5/evidence.json#L148)

**25 feature rows**  20 observed · 3 partial · 2 refuted

<a id="E03-01"></a>
#### E03-01 · Preflight legibility failed

**Refuted** — Process Fit had low contrast, phone readings clipped and cards obscured a Harbour heading.

**World models**  [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/DELIVERY.md:19](../../../../build_tenants/main/studies/navigation-calculus-5/DELIVERY.md#L19)

<a id="E03-02"></a>
#### E03-02 · Compact phone readings

**Observed** — After changes to Fit colour, compact content and heading visibility the 390 px replay checked overflow and caption clearance. Longer values still require inspection.

**World models**  [M09 Representation, overlays and motion](#M09) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:115](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L115) · [build\_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs:32](../../../../build_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs#L32) · [build\_tenants/main/studies/navigation-calculus-5/DELIVERY.md:19](../../../../build_tenants/main/studies/navigation-calculus-5/DELIVERY.md#L19) · [build\_tenants/main/studies/navigation-calculus-5/README.md:22](../../../../build_tenants/main/studies/navigation-calculus-5/README.md#L22)

<a id="E03-03"></a>
#### E03-03 · Terrain landmarks

**Observed** — The overview and world runs included Terrain. Its curved roads convey links while contours decorate the surface.

**World models**  [M09 Representation, overlays and motion](#M09) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:96](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L96) · [build\_tenants/main/studies/navigation-calculus-5/README.md:20](../../../../build_tenants/main/studies/navigation-calculus-5/README.md#L20) · [build\_tenants/main/studies/navigation-calculus-5/DELIVERY.md:13](../../../../build_tenants/main/studies/navigation-calculus-5/DELIVERY.md#L13)

<a id="E03-04"></a>
#### E03-04 · Process direction

**Observed** — Directed routes reached real ports and avoided an intervening task in the tested case. Solid inputs and dashed references indicate link type. They establish no execution order.

**World models**  [M09 Representation, overlays and motion](#M09) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:57](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L57) · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:96](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L96) · [build\_tenants/main/studies/navigation-calculus-5/README.md:21](../../../../build_tenants/main/studies/navigation-calculus-5/README.md#L21)

<a id="E03-05"></a>
#### E03-05 · Operations readings

**Observed** — Operations added evidence or counts under Structure. Tests covered clock, standpoint, unknowns, G7 and recovery. The browser checked a derived 4,250 and hypothetical 4,500.

**World models**  [M09 Representation, overlays and motion](#M09) · [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:55](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L55) · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:56](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L56) · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:108](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L108) · [build\_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs:30](../../../../build_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs#L30) · [build\_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs:86](../../../../build_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs#L86)

<a id="E03-06"></a>
#### E03-06 · Drawing invariance

**Observed** — Tests retained overlay answers for 748 subjects without visit writes. Hold kept 151 regions across drawings. The arranged and kept Faster audit at 12:07 retained Supplier and hypothetical 30 kWh with identical saved state.

**World models**  [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:54](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L54) · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:108](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L108) · [build\_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs:46](../../../../build_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs#L46) · [build\_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs:75](../../../../build_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs#L75)

<a id="E03-07"></a>
#### E03-07 · Motion preference

**Observed** — Instant skipped travel and persisted over reload. Smooth follows system motion settings. Tests validated drawing and motion separately with blocked storage.

**World models**  [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:53](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L53) · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:115](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L115) · [build\_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs:52](../../../../build_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs#L52) · [build\_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs:90](../../../../build_tenants/main/studies/navigation-calculus-5/presentation.browser.mjs#L90) · [build\_tenants/main/studies/navigation-calculus-5/README.md:18](../../../../build_tenants/main/studies/navigation-calculus-5/README.md#L18)

<a id="E03-08"></a>
#### E03-08 · Stage 1 target mismatch

**Refuted** — One Harbour zoom-out left ten tabbable places in Terrain, nine in Operations and none in Process. Equivalent readings did not ensure equivalent interaction.

**World models**  [M09 Representation, overlays and motion](#M09) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:18](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L18) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:42](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L42)

<a id="E03-09"></a>
#### E03-09 · Shared selection geometry

**Observed** — Using the atlas footprint gave all three drawings 13, 10 and 0 targets at successive scales in Maximum and Hold. List remained available. Host checks covered 42 comparisons over seven worlds.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/DELIVERY.md:31](../../../../build_tenants/main/studies/navigation-calculus-5/DELIVERY.md#L31) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:52](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L52) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:53](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L53) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:54](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L54) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:97](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L97) · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:30](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L30)

<a id="E03-10"></a>
#### E03-10 · Frozen question and source

**Observed** — A 12:07 R7 card retained 30 kWh after the active clock moved to 12:05. A guarded port route showed simulated timing, incoming edge and case under Source and path. Replay derives values from stored inputs.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:109](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L109) · [build\_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs:29](../../../../build_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs#L29) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:64](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L64) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:95](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L95)

<a id="E03-11"></a>
#### E03-11 · Distinct alias cards

**Observed** — Audit and terminal pins carried separate placement codes. The 12:05 terminal card showed missing value. Repeating an identical pin made no duplicate. Reload and Visit preserved route identity.

**World models**  [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:65](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L65) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:66](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L66) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:67](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L67) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:68](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L68)

<a id="E03-12"></a>
#### E03-12 · Visit using current trial

**Observed** — A payable edge pin held hypothetical USD 3.60 while Visit showed derived USD 3.40 under Original. Back restored the camera. Tests kept private layout and kept subjects intact.

**World models**  [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:60](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L60) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:62](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L62) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:63](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L63) · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:76](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L76)

<a id="E03-13"></a>
#### E03-13 · Freeze a refusal from List

**Observed** — Omit transfer stayed hypothetical and refused on the card after the active recovery trial returned to local execution. Visit opened Map and Back returned to List.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:69](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L69)

<a id="E03-14"></a>
#### E03-14 · Move and resize instruments

**Observed** — Dragging moved Observations from (12,177) to (152,273). The grip resized 286 × 300 to 334 × 336. Keyboard controls allowed right docking and explicit size.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log:1](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log#L1) · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log:2](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log#L2) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:75](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L75) · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:109](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L109) · [build\_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs:71](../../../../build_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs#L71)

<a id="E03-15"></a>
#### E03-15 · Fold and fit a tray

**Observed** — Geometry tests kept folded and moved tools separated or used the tray. At 820 × 700 a single tray fit without horizontal overflow. Widening returned tools to the map.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:79](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L79) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:74](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L74) · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:30](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L30)

<a id="E03-16"></a>
#### E03-16 · Location and minimap

**Observed** — The host verified Location alongside four other instruments. Minimap arrows moved the camera. Hide survived reload. Reset recovered automatic opening while retaining a pin and layout.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log:6](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log#L6) · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log:8](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/workspace.log#L8) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:72](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L72) · [build\_tenants/main/studies/navigation-calculus-5/README.md:10](../../../../build_tenants/main/studies/navigation-calculus-5/README.md#L10)

<a id="E03-17"></a>
#### E03-17 · Activity record

**Observed** — The session instrument displayed the switch to Process during recovery. Its recent changes have session scope.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:109](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L109) · [build\_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs:101](../../../../build_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs#L101) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:76](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L76)

<a id="E03-18"></a>
#### E03-18 · Disconnected seats

**Observed** — The HUD journey checked the disconnected label. Copilot and agent positions supplied no chat, command or delegation channel.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:116](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L116) · [build\_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs:104](../../../../build_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs#L104) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:76](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L76) · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:14](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L14)

<a id="E03-19"></a>
#### E03-19 · Recall layouts

**Observed** — Quiet and Readings changed instrument visibility without moving the camera. A floating box and card text survived drawing changes, travel, List and reload. Layout recall restored minimap preferences.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/verify.log:109](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/verify.log#L109) · [build\_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs:88](../../../../build_tenants/main/studies/navigation-calculus-5/workspace.browser.mjs#L88) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:70](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L70) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:72](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L72)

<a id="E03-20"></a>
#### E03-20 · Forget a pin

**Observed** — A removed card stayed absent on reload. Source shows immediate pin removal and a confirmation for layout deletion.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:71](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L71) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:90](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L90)

<a id="E03-21"></a>
#### E03-21 · Local recovery and export boundary

**Observed** — A damaged pin triggered defaults and left bytes intact until another change. Host checks rejected an older revision, exercised volatile storage and found the HUD name absent from dataset and place exports. File reload recovered two observations, layout and visit.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:73](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L73) · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/exchange.log:3](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/exchange.log#L3) · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/exchange.log:4](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/exchange.log#L4) · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/exchange.log:5](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/exchange.log#L5) · [build\_tenants/main/studies/navigation-calculus-5/reviews/host/roundtrip.log:2](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/host/roundtrip.log#L2)

<a id="E03-22"></a>
#### E03-22 · Storage bounds

**Partial** — The study documents 20 pins and 12 layouts with last-writer-wins tabs. Review did not probe saturation or portability across devices.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:94](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L94) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:96](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L96) · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:14](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L14)

<a id="E03-23"></a>
#### E03-23 · Return and occlusion gaps

**Partial** — Keyboard Back landed on the inspector heading. The first docked pin blocked a terminal click. Moving or folding the panel or switching to List offered access.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P13 Render layers and aggregate](#P13)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:86](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L86) · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:87](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L87)

<a id="E03-24"></a>
#### E03-24 · Inspection capture gap

**Partial** — An Origin visit card retained the missing-evidence reading but Visit omitted the inspected capture.

**World models**  [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md:88](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md#L88)

<a id="E03-25"></a>
#### E03-25 · Offline replay

**Observed** — The final run passed 67 tests. Renderer and HUD axe checks covered desktop and phone. An initial WebKit timeout cleared on a longer scripted rerun. Physical gestures remain unassessed.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:30](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L30) · [build\_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md:32](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md#L32)

[Next study](#E04) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="E04"></a>
### E04 · Automatic split workspace history

[Navigation and viewport history](#E) · T-040

**Question**  Can one person recover an unplanned comparison after changing, resizing and closing panes without naming or saving it first?

**Lineage**  T-040 followed Jim’s withdrawal of mandatory naming. It reused Navigation 5 modules over pinned T-039 data. Earlier single-map HUD recall and manually saved A/B Play served as comparisons. Their fixtures differ. This is one experiment through successive repairs.

**Limit**  One browser profile, fixed data and synthetic case times. History uses browser timestamps. Popovers, query text, scroll positions and DOM focus are excluded. Failed recovery can lose session changes on reload. Backups may consume quota. No live, concurrent, hardware or human trial.

**Study evidence**  [.ai-workspace/tickets/completed/T-040-viewport-history.md:22](../../../../.ai-workspace/tickets/completed/T-040-viewport-history.md#L22) · [.ai-workspace/tickets/completed/T-040-viewport-history.md:36](../../../../.ai-workspace/tickets/completed/T-040-viewport-history.md#L36) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:13](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L13) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:104](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L104) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:116](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L116) · [build\_tenants/main/studies/viewport-history/history.mjs:4](../../../../build_tenants/main/studies/viewport-history/history.mjs#L4) · [build\_tenants/main/studies/viewport-history/README.md:94](../../../../build_tenants/main/studies/viewport-history/README.md#L94) · [build\_tenants/main/studies/viewport-history/evidence/README.md:22](../../../../build_tenants/main/studies/viewport-history/evidence/README.md#L22) · [build\_tenants/main/dist/multiverse-lab/viewport-history/index.html:1](../../../../build_tenants/main/dist/multiverse-lab/viewport-history/index.html#L1) · [build\_tenants/main/studies/viewport-history/evidence/README.md:7](../../../../build_tenants/main/studies/viewport-history/evidence/README.md#L7)

**44 feature rows**  27 observed · 2 partial · 5 implemented · 2 proposal · 8 refuted

<a id="E04-01"></a>
#### E04-01 · Baseline trade-offs

**Observed** — T-039 HUD recall stayed on G7 until Back. Play held different times but one drag left widths unchanged. Manual reopen was paused and needed fresh access. These samples cannot rank usability.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:46](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L46) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:104](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L104) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:850](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L850) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:866](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L866) · [.ai-workspace/tickets/completed/T-040-viewport-history.md:30](../../../../.ai-workspace/tickets/completed/T-040-viewport-history.md#L30)

<a id="E04-02"></a>
#### E04-02 · Walk disclosure mismatch

**Refuted** — F1 identified an assertion incompatible with the drawer copy. That frozen pair could not support later walk claims. The reviewer inferred this from source.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:12](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L12) · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:16](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L16) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:48](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L48)

<a id="E04-03"></a>
#### E04-03 · Delivered walk

**Observed** — The corrected disclosure matched the assertion. Seven sessions and 49 steps passed without unexpected activity. Recovery required zero saves and zero names.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:12](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L12) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:954](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L954) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:957](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L957) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1133](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1133) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:104](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L104)

<a id="E04-04"></a>
#### E04-04 · Lost first layout

**Refuted** — F2 found that recording only post-action state made the opening pair unreachable after the first close.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:19](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L19) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:49](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L49)

<a id="E04-05"></a>
#### E04-05 · Seed opening once

**Observed** — Closing B left A at event 2 with Close disabled. Recalling event 1 restored AB as event 3. Event 2 remained available to recover A at event 4.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/history.tap:2](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L2) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:399](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L399) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:408](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L408) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:417](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L417) · [build\_tenants/main/studies/viewport-history/browser.mjs:453](../../../../build_tenants/main/studies/viewport-history/browser.mjs#L453)

<a id="E04-06"></a>
#### E04-06 · Focus without an event

**Observed** — Focusing B changed the active pane without adding history. Focusing C later allowed a pin of the focused workspace. Activity and DOM focus can differ.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:390](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L390) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:768](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L768) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:777](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L777) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:116](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L116)

<a id="E04-07"></a>
#### E04-07 · Split a selected occurrence

**Observed** — A selected R7 audit and split right. B then found Proposed payable independently. Nested split tests checked independent copies and stale pane identity.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P15 Split, link and compose independent views](#P15)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:435](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L435) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:444](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L444) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:516](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L516) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:4](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L4)

<a id="E04-08"></a>
#### E04-08 · Nested layout and pane cap

**Observed** — B split below into C, then C split right into D. The delivered tree retained x, y and x cuts with ratios near 46%, 57% and 50%. A fifth pane was refused.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:660](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L660) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:705](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L705) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1101](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1101) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:953](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L953)

<a id="E04-09"></a>
#### E04-09 · Resize by drag

**Observed** — Root and nested divider drags recorded layout changes. Cancelling on each axis left no event. The keyboard also moved the nested divider.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:498](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L498) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:507](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L507) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:669](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L669) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:678](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L678) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:687](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L687)

<a id="E04-10"></a>
#### E04-10 · Keyboard bounds

**Observed** — Home and End set 18% and 82%. Further arrows at each limit added no event. Enter centred the divider.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:453](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L453) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:462](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L462) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:471](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L471) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:480](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L480) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:489](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L489) · [build\_tenants/main/studies/viewport-history/README.md:56](../../../../build_tenants/main/studies/viewport-history/README.md#L56) · [build\_tenants/main/studies/viewport-history/browser.mjs:466](../../../../build_tenants/main/studies/viewport-history/browser.mjs#L466)

<a id="E04-11"></a>
#### E04-11 · Double-click centring

**Implemented** — The divider also binds double-click to a half split. The recorded centring step used Enter.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/app.jsx:158](../../../../build_tenants/main/studies/viewport-history/app.jsx#L158) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:489](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L489)

<a id="E04-12"></a>
#### E04-12 · Held arrows over-recorded

**Refuted** — Integrated review R2 found that repeated keydown wrote a layout each time and could consume every protected slot.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P08 Record events, fold and replay](#P08)

**Sources** · Markdown sources only · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:26](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L26) · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:29](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L29) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:98](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L98)

<a id="E04-13"></a>
#### E04-13 · Commit on release

**Observed** — Three downs previewed 56% and one release recorded a single layout. Escape and blur cancelled. Separate taps can still fill protected slots.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/recovery.json:1](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/recovery.json#L1) · [build\_tenants/main/studies/viewport-history/reviews/recheck/review.md:16](../../../../build_tenants/main/studies/viewport-history/reviews/recheck/review.md#L16) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:116](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L116)

<a id="E04-14"></a>
#### E04-14 · Ambiguous Finder and hidden selection

**Refuted** — Early Finder could navigate on an ambiguous query. A restored List pick could sit offscreen. The sprint records both as repaired.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:47](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L47) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:113](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L113)

<a id="E04-15"></a>
#### E04-15 · Resolve duplicate titles

**Observed** — The recovery check distinguished machine/terminal from terminal. Enter on an ambiguous title focuses a result for choice. Exact ID, unique title or sole match can open directly.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/recovery.json:1](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/recovery.json#L1) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:84](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L84) · [build\_tenants/main/studies/viewport-history/Pane.jsx:40](../../../../build_tenants/main/studies/viewport-history/Pane.jsx#L40) · [build\_tenants/main/studies/viewport-history/README.md:31](../../../../build_tenants/main/studies/viewport-history/README.md#L31)

<a id="E04-16"></a>
#### E04-16 · Ordered List and Map

**Observed** — The ordered text run exposed terminal-copy, audit-copy, R8 and R9 in order, then returned to Map. The sprint records the offscreen correction.

**World models**  [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:942](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L942) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:570](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L570) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:113](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L113)

<a id="E04-17"></a>
#### E04-17 · Enter and follow

**Implemented** — Pane controls dispatch entry, selection and link following by placement or link ID. History labels a followed edge with the arrival name. No separate delivered follow step was identified.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/Pane.jsx:189](../../../../build_tenants/main/studies/viewport-history/Pane.jsx#L189) · [build\_tenants/main/studies/viewport-history/Pane.jsx:196](../../../../build_tenants/main/studies/viewport-history/Pane.jsx#L196) · [build\_tenants/main/studies/viewport-history/history.mjs:181](../../../../build_tenants/main/studies/viewport-history/history.mjs#L181)

<a id="E04-18"></a>
#### E04-18 · Pane detail and scroll policy

**Implemented** — Each map exposes detail except Custom and Auto, Mouse or Trackpad input. The history engine distinguishes preference changes. The delivered comparison leaves individual preference combinations unchecked.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/Pane.jsx:110](../../../../build_tenants/main/studies/viewport-history/Pane.jsx#L110) · [build\_tenants/main/studies/viewport-history/Pane.jsx:118](../../../../build_tenants/main/studies/viewport-history/Pane.jsx#L118) · [build\_tenants/main/studies/viewport-history/history.mjs:188](../../../../build_tenants/main/studies/viewport-history/history.mjs#L188)

<a id="E04-19"></a>
#### E04-19 · Local simulation controls

**Implemented** — Machine options dispatch branch or seek messages and render primary and related readings. Standpoint and inbox depend on the case. The walk changed cases and times without testing every option.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/Pane.jsx:128](../../../../build_tenants/main/studies/viewport-history/Pane.jsx#L128) · [build\_tenants/main/studies/viewport-history/Pane.jsx:151](../../../../build_tenants/main/studies/viewport-history/Pane.jsx#L151) · [build\_tenants/main/studies/viewport-history/README.md:45](../../../../build_tenants/main/studies/viewport-history/README.md#L45) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:534](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L534) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:552](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L552)

<a id="E04-20"></a>
#### E04-20 · Two simultaneous readings

**Observed** — Event 20 paired Terrain Evidence for R7 at 12:07, Original Receiver, 30 kWh with an Operations payable at USD 4,500 on the 16:10 copy.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:975](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L975) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:995](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L995) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:997](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L997) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1117](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1117)

<a id="E04-21"></a>
#### E04-21 · Four simultaneous views

**Observed** — Event 33 had Oil with Owner in A, Original payable USD 4,250 in Process in B, Multiverse in C and active Harbour held at close at 12:05 in D.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P13 Render layers and aggregate](#P13)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1015](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1015) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1043](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1043) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1059](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1059) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1079](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1079) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1087](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1087) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1118](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1118)

<a id="E04-22"></a>
#### E04-22 · Suggested same-case comparison

**Proposal** — The guide suggests keeping B on Original at 12:05 and moving D to Faster at 12:07. The recorded four-pane comparison used other subjects. This exact exercise remains a trial suggestion.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P10 Branch and simulate](#P10)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/README.md:11](../../../../build_tenants/main/studies/viewport-history/README.md#L11) · [build\_tenants/main/studies/viewport-history/README.md:12](../../../../build_tenants/main/studies/viewport-history/README.md#L12) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1043](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1043) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1087](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1087)

<a id="E04-23"></a>
#### E04-23 · Independent camera gestures

**Observed** — Middle drag on A and scroll pan on B preserved scale. Ctrl-wheel zoomed A. Simulated in and out gestures targeted B. Five gestures produced consecutive events 2 through 6.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/gestures.json:1](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/gestures.json#L1) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:106](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L106)

<a id="E04-24"></a>
#### E04-24 · Group motion into history

**Observed** — Eight pan moves and three wheel ticks yielded one event apiece. A continuous crossing kept the original Back point. Native tokens separate bursts independently of write delay.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:579](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L579) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:588](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L588) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:948](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L948) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:6](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L6) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:7](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L7)

<a id="E04-25"></a>
#### E04-25 · Boundaries and flush

**Observed** — Pin, focus, restore and a new token interrupted pending gestures. Hiding, page exit and unmount flushed the final camera without duplicate writes.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/history.tap:8](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L8) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:9](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L9)

<a id="E04-26"></a>
#### E04-26 · Filter recent events

**Observed** — The delivered category checks covered 20 Layout, 10 Navigation, four Representation, two Investigation and four Simulation entries. Overlay changes count as Investigation. Escape restored History button focus.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P08 Record events, fold and replay](#P08)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1122](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1122) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1133](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1133) · [build\_tenants/main/studies/viewport-history/browser.mjs:534](../../../../build_tenants/main/studies/viewport-history/browser.mjs#L534) · [build\_tenants/main/studies/viewport-history/browser.mjs:362](../../../../build_tenants/main/studies/viewport-history/browser.mjs#L362) · [build\_tenants/main/studies/viewport-history/history.mjs:175](../../../../build_tenants/main/studies/viewport-history/history.mjs#L175)

<a id="E04-27"></a>
#### E04-27 · Restore without truncation

**Observed** — Recalling 20 appended 34. Recall of 33 appended 36 with the same four-pane state. Snapshots include split geometry, active pane, path, link, selection, camera, settings and trails. Transient UI is excluded.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:105](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L105) · [.ai-workspace/tickets/completed/T-040-viewport-history.md:36](../../../../.ai-workspace/tickets/completed/T-040-viewport-history.md#L36) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:723](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L723) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:741](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L741) · [build\_tenants/main/studies/viewport-history/README.md:50](../../../../build_tenants/main/studies/viewport-history/README.md#L50)

<a id="E04-28"></a>
#### E04-28 · Back in one pane

**Observed** — B retraced its own visit after workspace recall at event 35. Its simulation changed and focus returned to payable. Native Back also passed restart tests. Each trail is bounded to 12.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:732](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L732) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:955](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L955) · [build\_tenants/main/studies/viewport-history/browser.mjs:542](../../../../build_tenants/main/studies/viewport-history/browser.mjs#L542) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:5](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L5) · [build\_tenants/main/studies/viewport-history/history.mjs:11](../../../../build_tenants/main/studies/viewport-history/history.mjs#L11) · [build\_tenants/main/studies/viewport-history/README.md:37](../../../../build_tenants/main/studies/viewport-history/README.md#L37)

<a id="E04-29"></a>
#### E04-29 · Pin now or earlier

**Observed** — The run pinned an earlier event unnamed, added a name later and pinned the focused workspace. After closing C it reopened pins 37 and 20 and removed both shortcuts.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:750](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L750) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:759](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L759) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:786](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L786) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:795](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L795) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:804](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L804) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:813](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L813) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:822](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L822)

<a id="E04-30"></a>
#### E04-30 · Edit optional labels

**Implemented** — Rename, clear and Escape cancellation are provided with an 80-character field. The delivered trace records adding a name.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/app.jsx:282](../../../../build_tenants/main/studies/viewport-history/app.jsx#L282) · [build\_tenants/main/studies/viewport-history/app.jsx:297](../../../../build_tenants/main/studies/viewport-history/app.jsx#L297) · [build\_tenants/main/studies/viewport-history/app.jsx:302](../../../../build_tenants/main/studies/viewport-history/app.jsx#L302) · [build\_tenants/main/studies/viewport-history/app.jsx:375](../../../../build_tenants/main/studies/viewport-history/app.jsx#L375) · [build\_tenants/main/studies/viewport-history/README.md:20](../../../../build_tenants/main/studies/viewport-history/README.md#L20)

<a id="E04-31"></a>
#### E04-31 · History eviction lost layouts

**Refuted** — F5 found that 80 pan bursts could evict every layout. Unpin then discarded the last copy immediately.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:36](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L36) · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:38](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L38)

<a id="E04-32"></a>
#### E04-32 · Protect layouts and last copies

**Observed** — After 84 actions Recent kept 80 entries including eight layouts. Recall, cancel and confirmed last-copy removal passed. An old pin retained four trails and cases beyond eviction.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/recovery.json:1](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/recovery.json#L1) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:12](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L12) · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:16](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L16)

<a id="E04-33"></a>
#### E04-33 · Pin ceiling

**Observed** — The 12-pin limit preserved existing pins and cleared after unpin. A four-pane test measured 1,993,341 JSON characters after unpin against a four-million character limit.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/history.tap:14](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L14) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:13](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L13) · [build\_tenants/main/studies/viewport-history/history.mjs:11](../../../../build_tenants/main/studies/viewport-history/history.mjs#L11)

<a id="E04-34"></a>
#### E04-34 · Restart and compatibility

**Observed** — Delivered reload and process restart digests matched. Both contiguous v1 histories and sparse retained histories opened. The storage key includes dataset revision.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1120](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1120) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1121](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1121) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:11](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L11) · [build\_tenants/main/studies/viewport-history/history.mjs:14](../../../../build_tenants/main/studies/viewport-history/history.mjs#L14)

<a id="E04-35"></a>
#### E04-35 · Unusable saved state

**Observed** — Malformed, stale, excessive and inconsistent inputs supplied no partial workspace. Both corrupt storage and a bad snapshot left the original intact and the session usable.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/history.tap:15](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L15) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1131](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1131) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1132](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1132)

<a id="E04-36"></a>
#### E04-36 · Session recovery dead end

**Refuted** — F3 found no in-app exit after invalid storage disabled writes. Reload repeated the same warning.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:26](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L26) · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:29](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L29)

<a id="E04-37"></a>
#### E04-37 · First explicit recovery

**Partial** — Resume local history backed up the unreadable bytes and continued with current session state. The initial repair succeeded once. It did not decode old visits.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:14](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L14) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:16](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L16) · [build\_tenants/main/studies/viewport-history/README.md:74](../../../../build_tenants/main/studies/viewport-history/README.md#L74)

<a id="E04-38"></a>
#### E04-38 · Occupied backup blocked retry

**Refuted** — R1 showed an existing backup stopped subsequent recovery, including after quota failure between backup and primary writes.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:20](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L20) · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:23](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L23)

<a id="E04-39"></a>
#### E04-39 · Repeated recovery

**Observed** — Two exact backups survived the delivered probe. The repaired controller skipped occupied slots, reused verified identical bytes after quota failure and refused changed backup or primary bytes without writing.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/evidence/delivered/recovery.json:1](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/recovery.json#L1) · [build\_tenants/main/studies/viewport-history/reviews/recheck/review.md:11](../../../../build_tenants/main/studies/viewport-history/reviews/recheck/review.md#L11) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:17](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L17) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:18](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L18) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:19](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L19)

<a id="E04-40"></a>
#### E04-40 · Understated write loss

**Refuted** — F4 found the initial warning covered only future edits although the triggering change or burst could already be lost.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:32](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L32) · [build\_tenants/main/studies/viewport-history/reviews/interaction/review.md:33](../../../../build_tenants/main/studies/viewport-history/reviews/interaction/review.md#L33)

<a id="E04-41"></a>
#### E04-41 · Warn and retain in memory

**Observed** — The revised warning includes the triggering change. Denied reads, quota, changed storage and failed readback kept memory usable. Recovery refused conflicts and unconfirmed writes without automatic retry.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/viewport-history/reviews/integrated/review.md:15](../../../../build_tenants/main/studies/viewport-history/reviews/integrated/review.md#L15) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:20](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L20) · [build\_tenants/main/studies/viewport-history/evidence/history.tap:21](../../../../build_tenants/main/studies/viewport-history/evidence/history.tap#L21) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1130](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1130) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:116](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L116)

<a id="E04-42"></a>
#### E04-42 · Read-only local recall

**Partial** — Recall restored personal views. The fixture excluded domain commands, model writes and permission restoration by construction. It could not test enforcement of those boundaries or replay of domain events.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [.ai-workspace/tickets/completed/T-040-viewport-history.md:36](../../../../.ai-workspace/tickets/completed/T-040-viewport-history.md#L36) · [build\_tenants/main/studies/viewport-history/evidence/README.md:14](../../../../build_tenants/main/studies/viewport-history/evidence/README.md#L14) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:954](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L954) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:14](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L14)

<a id="E04-43"></a>
#### E04-43 · Independent observers over common models

**Proposal** — The audit authors propose testing two users reading one model revision at different permitted cutoffs. Verify each HUD, pane tree, history and pins remain private through replay and profile change. The one-person fixture leaves isolation and shared event visibility open.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P15 Split, link and compose independent views](#P15) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:13](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L13) · [build\_tenants/main/studies/viewport-history/README.md:62](../../../../build_tenants/main/studies/viewport-history/README.md#L62) · [build\_tenants/main/design/DESIGN.md:43](../../../../build_tenants/main/design/DESIGN.md#L43) · [build\_tenants/main/design/DESIGN.md:48](../../../../build_tenants/main/design/DESIGN.md#L48) · [build\_tenants/main/design/COVERAGE.md:8](../../../../build_tenants/main/design/COVERAGE.md#L8)

<a id="E04-44"></a>
#### E04-44 · Delivered verification

**Observed** — The operator reran browser, gesture and recovery scripts directly on the delivered HTML. History tests passed 21 of 21 and inherited native tests 57 of 57. Final independent review used source and retained results only.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:102](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L102) · [build\_tenants/main/studies/viewport-history/evidence/README.md:22](../../../../build_tenants/main/studies/viewport-history/evidence/README.md#L22) · [build\_tenants/main/studies/viewport-history/reviews/recheck/review.md:5](../../../../build_tenants/main/studies/viewport-history/reviews/recheck/review.md#L5) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:107](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L107) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:836](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L836)

[Next study](#F01) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F01"></a>
### F01 · Recover the working seed

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 1, tasks 1–3. Can we recover the dirty build, identify what it can do and trace the dependencies behind those claims?

**Lineage**  Navigation 5 already placed Multiverse in a seven-world atlas and displayed a recovery decision. This freeze inventories that work alongside the native editors and Projects.

**Limit**  Dependencies came separately. The study preserved selected working bytes and examples. It excluded client installations, personal state and Git history. The feature inventory is wider than the replay.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:35](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L35) · [.ai-workspace/comments/codex/20261228T224807\_STRATEGY\_multiverse-product-definition.md:260](../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#L260) · [build\_tenants/main/studies/self-build/01-baseline/README.md:34](../../../../build_tenants/main/studies/self-build/01-baseline/README.md#L34) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:35](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L35) · [build\_tenants/main/studies/navigation-calculus-5/README.md:22](../../../../build_tenants/main/studies/navigation-calculus-5/README.md#L22) · [build\_tenants/main/design/COVERAGE.md:48](../../../../build_tenants/main/design/COVERAGE.md#L48)

**12 feature rows**  6 observed · 4 partial · 2 implemented

<a id="F01-01"></a>
#### F01-01 · Restore a dirty snapshot

**Observed** — Recovery verified 1,376 normalised files including modified and untracked inputs, original blobs and failure logs. Source comparison and repacking passed.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:1](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L1) · [build\_tenants/main/studies/self-build/01-baseline/README.md:36](../../../../build_tenants/main/studies/self-build/01-baseline/README.md#L36) · [build\_tenants/main/studies/self-build/01-baseline/README.md:37](../../../../build_tenants/main/studies/self-build/01-baseline/README.md#L37) · [build\_tenants/main/studies/self-build/01-baseline/README.md:70](../../../../build_tenants/main/studies/self-build/01-baseline/README.md#L70)

<a id="F01-02"></a>
#### F01-02 · Reject damaged recovery

**Observed** — Corrupt archive, occupied destination, surplus file and a flipped model bit failed. The original passed again.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/README.md:69](../../../../build_tenants/main/studies/self-build/01-baseline/README.md#L69) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:2](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L2)

<a id="F01-03"></a>
#### F01-03 · Recover historical review subjects

**Partial** — Originals and retained patches recovered 423 of 447 final and 417 of 441 initial entries. Each lacked 24 client files.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:4](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L4) · [build\_tenants/main/studies/self-build/01-baseline/README.md:44](../../../../build_tenants/main/studies/self-build/01-baseline/README.md#L44)

<a id="F01-04"></a>
#### F01-04 · Bind toolchain separately

**Observed** — The offline cache missed. Installed copies matched 117 lock entries with optional entries absent. Restored replay matched the dependency tree digest.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/README.md:66](../../../../build_tenants/main/studies/self-build/01-baseline/README.md#L66) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:7](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L7) · [build\_tenants/main/studies/self-build/01-reconciliation/README.md:15](../../../../build_tenants/main/studies/self-build/01-reconciliation/README.md#L15)

<a id="F01-05"></a>
#### F01-05 · Rebuild offline pages

**Observed** — Application and simulation rebuilt. All 392 tenant tests and 67 Navigation 5 tests passed on the frozen inputs.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:12](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L12) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:20](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L20) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:27](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L27)

<a id="F01-06"></a>
#### F01-06 · Probe saved examples

**Observed** — Recovery distinguished missing and changed sources, six Back steps and an empty refusal. Application histories retained parent and current review with format separation.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:13](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L13) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:14](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L14) · [build\_tenants/main/studies/self-build/01-baseline/projects.mjs:1](../../../../build_tenants/main/studies/self-build/01-baseline/projects.mjs#L1)

<a id="F01-07"></a>
#### F01-07 · Expose scheduling limits

**Partial** — The G7 probe recorded a 204 ms wait for batch four and a finish 54 ms late, four v2 regression passes and 16 v3 reference exchanges. No session implementation ran.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P18 Schedule computation within resource limits](#P18) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:15](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L15) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:16](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L16) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:17](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L17)

<a id="F01-08"></a>
#### F01-08 · Inventory authoring and assembly

**Implemented** — Inherited world drafts, revision comparison and pinned calculation reuse sit alongside G7 canvas composition, payable simulation, forks and comparisons. The inventory supplies code paths without a fresh author journey.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M13 Concrete domain models and fixtures](#M13) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P02 Compose and bind](#P02) · [P10 Branch and simulate](#P10) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:11](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L11) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:12](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L12)

<a id="F01-09"></a>
#### F01-09 · Inventory run and conversation tools

**Implemented** — The inherited Play and review paths separate run inspection, proposal revisions, guided Follow and private conversation selection. This inventory alone gives no live dispatch evidence.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P03 Traverse, refine and follow](#P03) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:13](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L13) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:14](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L14) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:15](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L15) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:16](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L16)

<a id="F01-10"></a>
#### F01-10 · Locate earlier multi-view evidence

**Partial** — Earlier studies split and pinned time and standpoint or duplicated a viewport and compared runs. The inventory records those precedents without retesting independent observers here.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P09 Project permitted observation at cutoff](#P09) · [P10 Branch and simulate](#P10)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:23](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L23) · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:24](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L24)

<a id="F01-11"></a>
#### F01-11 · Map seven record families

**Partial** — The snapshot check verified 12 retained inputs. Writers mapped local identities, purpose, knowledge, behaviour, claims, composition and assessment by hand. Missing ancestry, duties and authority still need examination.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P02 Compose and bind](#P02) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:6](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L6) · [build\_tenants/main/studies/self-build/01-baseline/DEPENDENCIES.md:7](../../../../build_tenants/main/studies/self-build/01-baseline/DEPENDENCIES.md#L7) · [build\_tenants/main/studies/self-build/01-baseline/DEPENDENCIES.md:25](../../../../build_tenants/main/studies/self-build/01-baseline/DEPENDENCIES.md#L25) · [build\_tenants/main/studies/self-build/README.md:29](../../../../build_tenants/main/studies/self-build/README.md#L29)

<a id="F01-12"></a>
#### F01-12 · Read the earlier Multiverse proposal

**Observed** — The saved build-multiverse application and review passed the reader with both recovery sources. An analyst reconstructed revision one and recorded feedback in revision two. The two project formats rejected each other. That review produced no executable successor.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md:14](../../../../build_tenants/main/studies/self-build/01-baseline/CAPABILITIES.md#L14) · [build\_tenants/main/studies/self-build/01-baseline/smoke.txt:14](../../../../build_tenants/main/studies/self-build/01-baseline/smoke.txt#L14) · [.ai-workspace/comments/codex/20261228T224807-multiverse-product-definition/build-multiverse/review.json:1](../../../../.ai-workspace/comments/codex/20261228T224807-multiverse-product-definition/build-multiverse/review.json#L1)

[Next study](#F02) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F02"></a>
### F02 · Measure Projects Back

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 1 task 2, revisited in Stage 3. What does keyboard return actually restore across builds and widths?

**Lineage**  A later historical replay adapted the probe for revision 1 on ca07ef92. The current ed2828d2afb4 observation used stdo-builder revision 2. Both covered 1344 and 390 px.

**Limit**  Different builds changed several files. Counts describe scripted routes, with no causal attribution, shortest-path proof or measurement of human effort.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:36](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L36) · [build\_tenants/main/studies/self-build/01-observation/README.md:5](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L5) · [build\_tenants/main/studies/self-build/03-history/README.md:3](../../../../build_tenants/main/studies/self-build/03-history/README.md#L3) · [build\_tenants/main/studies/self-build/03-history/README.md:5](../../../../build_tenants/main/studies/self-build/03-history/README.md#L5) · [build\_tenants/main/studies/self-build/03-history/README.md:7](../../../../build_tenants/main/studies/self-build/03-history/README.md#L7)

**6 feature rows**  5 observed · 1 refuted

<a id="F02-01"></a>
#### F02-01 · Reopen a saved question

**Observed** — Three setup writes including two Ctrl+S saves preceded restart. Projects reopened Recorded checks at Evidence, retaining Work intake and List.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-observation/README.md:18](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L18) · [build\_tenants/main/studies/self-build/01-observation/README.md:27](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L27)

<a id="F02-02"></a>
#### F02-02 · Count keyboard travel

**Observed** — First focus required 6 Tabs or 20 reverse steps versus 5 or 19 historically. Nine visits totalled 91 or 162 versus 78 or 149, excluding Enter.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-observation/README.md:9](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L9) · [build\_tenants/main/studies/self-build/01-observation/README.md:10](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L10) · [build\_tenants/main/studies/self-build/01-reconciliation/README.md:19](../../../../build_tenants/main/studies/self-build/01-reconciliation/README.md#L19) · [build\_tenants/main/studies/self-build/03-history/README.md:3](../../../../build_tenants/main/studies/self-build/03-history/README.md#L3)

<a id="F02-03"></a>
#### F02-03 · Restore the trail prefix

**Observed** — Enter consumed one visit from nine and selected Choose a task. All returned prefixes matched. Default camera values could hide a reset.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-observation/README.md:18](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L18) · [build\_tenants/main/studies/self-build/01-observation/README.md:19](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L19) · [build\_tenants/main/studies/self-build/03-history/README.md:3](../../../../build_tenants/main/studies/self-build/03-history/README.md#L3)

<a id="F02-04"></a>
#### F02-04 · Exact pixel restoration

**Refuted** — Desktop inspector offset went from 610 to 349 and phone window offset from 1014 to 810. The link remained visible despite both shifts.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-observation/README.md:20](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L20) · [build\_tenants/main/studies/self-build/01-observation/README.md:24](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L24) · [build\_tenants/main/studies/self-build/01-observation/README.md:25](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L25)

<a id="F02-05"></a>
#### F02-05 · Watch restart effects

**Observed** — After restart the probe saw no storage writes, mutations, external requests, downloads, sockets or page errors.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-observation/README.md:27](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L27)

<a id="F02-06"></a>
#### F02-06 · Reproduce from recovered inputs

**Observed** — The first manifest lacked repeated images and storage. Restored replay matched 284 source rows, two supplied storage files and four images. Digest tampering failed.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/01-reconciliation/README.md:11](../../../../build_tenants/main/studies/self-build/01-reconciliation/README.md#L11) · [build\_tenants/main/studies/self-build/01-reconciliation/README.md:13](../../../../build_tenants/main/studies/self-build/01-reconciliation/README.md#L13)

[Next study](#F03) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F03"></a>
### F03 · Trace Multiverse through itself

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 2 tasks 4–6. Can a native project explain its own Back action across model boundaries and reopen it?

**Lineage**  Earlier Inspect followed the reader from origin through controls, transition, answer and renderer. It also read a revision 5 improvement proposal. Here a constructed project traces an obligation to application, operation, software, source and test.

**Limit**  The canvas has separate navigation. The later evidence supplement covers four readings in depth. Null ancestry stays unknown. No unified native history, simultaneous observers or adoption follows.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:38](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L38) · [build\_tenants/main/studies/navigation-calculus/README.md:9](../../../../build_tenants/main/studies/navigation-calculus/README.md#L9) · [build\_tenants/main/studies/navigation-calculus/README.md:12](../../../../build_tenants/main/studies/navigation-calculus/README.md#L12) · [build\_tenants/main/studies/self-build/02-model/README.md:5](../../../../build_tenants/main/studies/self-build/02-model/README.md#L5) · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:111](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L111)

**16 feature rows**  15 observed · 1 partial

<a id="F03-01"></a>
#### F03-01 · Partition the self-model

**Observed** — Thirteen records cover Multiverse, applications, computation, software, code and checks, navigation, modelling, observation, representation, personal workspace, runtime and Play, agency and evolution.

**World models**  [M02 World structure, entities and relationships](#M02) · [M03 Applications, requirements and calculation bindings](#M03) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/README.md:24](../../../../build_tenants/main/studies/self-build/README.md#L24) · [build\_tenants/main/studies/self-build/02-model/models.json:4](../../../../build_tenants/main/studies/self-build/02-model/models.json#L4) · [build\_tenants/main/studies/self-build/02-model/models.json:1156](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1156) · [build\_tenants/main/studies/self-build/02-model/RECORD.md:11](../../../../build_tenants/main/studies/self-build/02-model/RECORD.md#L11)

<a id="F03-02"></a>
#### F03-02 · Follow the recursive obligation

**Observed** — From Back, five links trace the button, compute, identify realisation, open source and reach a challenge. Pure update and host agreed through eight returns including three constructed visits. Empty Back refused.

**World models**  [M07 Visits, navigation and return](#M07) · [M03 Applications, requirements and calculation bindings](#M03) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-model/RECORD.md:15](../../../../build_tenants/main/studies/self-build/02-model/RECORD.md#L15) · [build\_tenants/main/studies/self-build/02-model/README.md:5](../../../../build_tenants/main/studies/self-build/02-model/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/replay.json:754](../../../../build_tenants/main/studies/self-build/02-model/replay.json#L754)

<a id="F03-03"></a>
#### F03-03 · Locate one revision precisely

**Observed** — Seven occurrences defeated text alone. A field and JSON pointer identified review five in history five. The application reader verified its ancestry.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P03 Traverse, refine and follow](#P03)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-model/RECORD.md:13](../../../../build_tenants/main/studies/self-build/02-model/RECORD.md#L13) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:136](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L136)

<a id="F03-04"></a>
#### F03-04 · Keep formats separate

**Observed** — The project/2 reader rejected a severed parent. Projects refused that application history while handling the model/1 and project/1 pair.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:136](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L136) · [build\_tenants/main/studies/self-build/README.md:15](../../../../build_tenants/main/studies/self-build/README.md#L15)

<a id="F03-05"></a>
#### F03-05 · Protect member stamps

**Observed** — A newer revision left import necessary. Conflicting bytes could not overwrite the original. Exact members restored access and a stale save failed.

**World models**  [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:95](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L95)

<a id="F03-06"></a>
#### F03-06 · Check beyond parsing

**Observed** — A broken target could parse natively. Study checks rejected the broken link, wrong type and newer peer, and required all seven record families.

**World models**  [M02 World structure, entities and relationships](#M02) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:145](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L145) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:159](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L159)

<a id="F03-07"></a>
#### F03-07 · Export a named view

**Observed** — The portable view omitted trail and kept items. Its overview began with no visits. An unregistered scenario had no evaluator.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:112](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L112)

<a id="F03-08"></a>
#### F03-08 · Isolate Play time

**Observed** — The current tick advanced playback. Restart ignored a stale generation and seeking to the end preserved the original project.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P05 Typed message, update and view](#P05)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:119](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L119)

<a id="F03-09"></a>
#### F03-09 · Trace lost support

**Observed** — Withholding the route removed support for its count while the reverse reading remained available. Restoring original inputs recovered the control and left effort open.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-model/RECORD.md:15](../../../../build_tenants/main/studies/self-build/02-model/RECORD.md#L15) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:190](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L190) · [build\_tenants/main/studies/self-build/04-spec/README.md:72](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L72)

<a id="F03-10"></a>
#### F03-10 · Diagnose source drift

**Observed** — Tests distinguished missing bytes, conflicting bytes, conflicting measurement and unresolved locator. Valid locators alone could not settle changed interpretation.

**World models**  [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:204](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L204) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:235](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L235)

<a id="F03-11"></a>
#### F03-11 · Hold unauthorised readings

**Observed** — Revoked source access undermined application support locally. Unknown or revoked grants blocked fetching and a broadened grant invalidated the snapshot.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:221](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L221)

<a id="F03-12"></a>
#### F03-12 · Reopen native Projects

**Observed** — The initial launch failed before a visit. The operator narrowed an ambiguous Evidence selector and returned to whole after restart with zero storage calls on unchanged JSON.

**World models**  [M07 Visits, navigation and return](#M07) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-model/RECORD.md:17](../../../../build_tenants/main/studies/self-build/02-model/RECORD.md#L17) · [build\_tenants/main/studies/self-build/02-integration/README.md:5](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L5) · [build\_tenants/main/studies/self-build/02-model/browser.json:5](../../../../build_tenants/main/studies/self-build/02-model/browser.json#L5)

<a id="F03-13"></a>
#### F03-13 · Navigate the study canvas

**Observed** — React checks covered Follow, zoom, reopen and Back across 53 links and 12 recovery controls. Chromium exercised one route per fixture at 1440 and 390 px.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P13 Render layers and aggregate](#P13) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-integration/check.log:29](../../../../build_tenants/main/studies/self-build/02-integration/check.log#L29) · [build\_tenants/main/studies/self-build/02-integration/README.md:7](../../../../build_tenants/main/studies/self-build/02-integration/README.md#L7) · [build\_tenants/main/dist/multiverse-lab/self-build/world/dataset.json:20096](../../../../build_tenants/main/dist/multiverse-lab/self-build/world/dataset.json#L20096) · [build\_tenants/main/studies/self-build/02-canvas/README.md:3](../../../../build_tenants/main/studies/self-build/02-canvas/README.md#L3)

<a id="F03-14"></a>
#### F03-14 · Qualify the evidence overlay

**Partial** — Rebuild matched the dataset file hash, distinct from its internal revision. The supplement supplied a missing test and separate readings for current return, historical count, effort and shortcut hypothesis only.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/03-evidence/README.md:9](../../../../build_tenants/main/studies/self-build/03-evidence/README.md#L9) · [build\_tenants/main/studies/self-build/03-evidence/README.md:10](../../../../build_tenants/main/studies/self-build/03-evidence/README.md#L10) · [build\_tenants/main/studies/self-build/03-evidence/README.md:11](../../../../build_tenants/main/studies/self-build/03-evidence/README.md#L11) · [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:111](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L111)

<a id="F03-15"></a>
#### F03-15 · Separate operation from invocation

**Observed** — The model traces pop through host to focus, with Save separate. The later return-observation record binds a current invocation to the operation and older comparison. These links describe execution without running code.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M04 Machine instances, runtime events and branches](#M04) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P02 Compose and bind](#P02)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04-spec/APP\_SPECIFICATION.md:40](../../../../build_tenants/main/studies/self-build/04-spec/APP_SPECIFICATION.md#L40) · [build\_tenants/main/studies/self-build/03-evidence/current.json:13](../../../../build_tenants/main/studies/self-build/03-evidence/current.json#L13) · [build\_tenants/main/studies/self-build/04-effects/README.md:22](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L22)

<a id="F03-16"></a>
#### F03-16 · Reconcile an interrupted save

**Observed** — One save lost readback. Repeating Save issued no second write. Refresh and load cleared uncertainty, and replay of serialised messages reproduced state and commands without writing.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P19 Isolate, refuse and reconcile](#P19) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/02-model/RECORD.md:15](../../../../build_tenants/main/studies/self-build/02-model/RECORD.md#L15) · [build\_tenants/main/studies/self-build/02-model/tests.mjs:38](../../../../build_tenants/main/studies/self-build/02-model/tests.mjs#L38)

[Next study](#F04) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F04"></a>
### F04 · Seven worlds and eight UX boundaries

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 3 tasks 7, 9 and 10. Which typed operations transfer when the world, viewer, clock or placement changes?

**Lineage**  The lab reuses Navigation 5 machines. Independent challenge separates three branch comparisons from four shallower routes. Facet tags propose groupings for analysis.

**Limit**  The machines and questions form closed sets. The unfamiliar lot was synthetic. Independent invention of a new clock or machine remains unproved. Separate runs cannot establish concurrent per-user HUDs or linked instances.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:41](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L41) · [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:43](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L43) · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:36](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L36) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:13](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L13) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:42](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L42)

**20 feature rows**  15 observed · 3 partial · 1 implemented · 1 refuted

<a id="F04-01"></a>
#### F04-01 · Expand one comparison

**Observed** — Find, ask for Evidence, read, branch, read, Back and read ran over three lab machines. The wider repeat matched 55 traces and 244 steps on 748 subjects from 71 sources.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M06 Observer, question, knowledge and time](#M06) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P10 Branch and simulate](#P10) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:30](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L30) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:190](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L190) · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:33](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L33) · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:36](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L36)

<a id="F04-02"></a>
#### F04-02 · Constrain recipe execution

**Implemented** — The implementation bounds recipes at 32 terms and 48 expanded steps, input at 65,536 bytes, trace data at 2,000,000 bytes and pins at 20. These are local limits.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:47](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L47) · [build\_tenants/main/studies/self-build/03-calculus/language.ts:1](../../../../build_tenants/main/studies/self-build/03-calculus/language.ts#L1)

<a id="F04-03"></a>
#### F04-03 · Detect basis drift

**Observed** — Restored checks passed, then one space added to runtime source stopped the run before tests.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:37](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L37)

<a id="F04-04"></a>
#### F04-04 · Move a placement privately

**Observed** — Two R7 sites shared one reading. Moving audit left terminal in place. Missing private rights stopped the move.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P04 Map, filter and fold](#P04) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:34](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L34) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:436](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L436) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:445](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L445)

<a id="F04-05"></a>
#### F04-05 · Choose among occurrences

**Observed** — Reordering changed the first match. Explicit audit choice stayed stable. Ambiguity and cancellation stopped execution. A simulated visitor could pick terminal or audit, but only the reader dispatched. Stale or revoked prompts failed.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:38](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L38) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:422](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L422) · [build\_tenants/main/studies/self-build/04-effects/README.md:42](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L42)

<a id="F04-06"></a>
#### F04-06 · Guard a navigation edge

**Observed** — Changing a genuine edge’s destination or using a stale target blocked Follow. The visit binds more than a subject identifier.

**World models**  [M07 Visits, navigation and return](#M07) · [M02 World structure, entities and relationships](#M02)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:35](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L35) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:323](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L323) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:332](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L332)

<a id="F04-07"></a>
#### F04-07 · Separate marks and claims

**Observed** — Drawing changes retained Held at close across four reads. A formal Structure question could show simulated evidence in Operations, so the mark alone cannot establish standing.

**World models**  [M09 Representation, overlays and motion](#M09) · [M06 Observer, question, knowledge and time](#M06) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:36](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L36) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:465](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L465)

<a id="F04-08"></a>
#### F04-08 · Preserve answers across camera changes

**Partial** — Pan to 5, 4 and zoom to 2 persisted through List, Map, Process and Operations while the answer and controls held. The subset excludes regional crossing during a gesture.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:37](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L37) · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:65](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L65) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:115](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L115) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:465](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L465)

<a id="F04-09"></a>
#### F04-09 · Recall answer versus place

**Observed** — A 12:07 HUD pin retained 30 kWh while the same place at 12:05 gave unknown. Test storage kept the HUD apart from the route. A pin carries no grant.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M06 Observer, question, knowledge and time](#M06) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P09 Project permitted observation at cutoff](#P09) · [P16 Persist, reload and migrate](#P16)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:40](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L40) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:452](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L452) · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:34](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L34)

<a id="F04-10"></a>
#### F04-10 · Branch on recovery membership

**Observed** — Multiverse Follow reached transfer/place at depth eight. Removing the exact model kept recovery/match at seven. Back restored the original reading.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M07 Visits, navigation and return](#M07) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P01 Resolve, pin and validate](#P01) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/summary.json:223](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L223) · [build\_tenants/main/studies/self-build/03-calculus/README.md:53](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L53)

<a id="F04-11"></a>
#### F04-11 · Change Harbour arrival

**Observed** — Faster arrival changed a hold to $6 eligible. Four minutes of waiting made another trial late. Back restored the hold.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P10 Branch and simulate](#P10) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:54](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L54) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:231](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L231)

<a id="F04-12"></a>
#### F04-12 · Vary observer and inbox

**Observed** — A Reviewer at 301 seconds after noon saw the same hold with a different context. Incomplete evidence could leave the decision unknown even when another reading supported a hold.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M13 Concrete domain models and fixtures](#M13)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04-effects/README.md:36](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L36) · [build\_tenants/main/studies/self-build/03-calculus/README.md:39](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L39) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:339](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L339)

<a id="F04-13"></a>
#### F04-13 · Order read and seek

**Observed** — Reading before seeking yielded two holds. Seeking before reading yielded a hold then Decision unknown.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P06 Sequence, choice and queue](#P06) · [P09 Project permitted observation at cutoff](#P09)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/summary.json:612](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L612) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:622](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L622)

<a id="F04-14"></a>
#### F04-14 · Reprice at a cutoff

**Observed** — Trading admitted the correction at 16:10, moving USD 4,250 to 4,500. Back restored the original amount and cutoff. Other knowledge cases blocked payment.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M06 Observer, question, knowledge and time](#M06) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P09 Project permitted observation at cutoff](#P09) · [P10 Branch and simulate](#P10) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:55](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L55) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:272](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L272) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:352](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L352)

<a id="F04-15"></a>
#### F04-15 · Reject foreign inputs

**Observed** — Trading refused Harbour’s clock. Removing its registration blocked the Trading branch while Harbour still worked. Missing adapters returned Machine unavailable and refused the action.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M06 Observer, question, knowledge and time](#M06) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P02 Compose and bind](#P02) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04-effects/README.md:36](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L36) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:366](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L366) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:603](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L603)

<a id="F04-16"></a>
#### F04-16 · Inspect four further worlds

**Partial** — STDO \& Builder showed two sources, Oil \& power and Capital to crops one each, and Cloud \& compute no attached evidence. These routes tested inspection and return. Six routes survived removing Cloud from a derived atlas. Build dependencies remained.

**World models**  [M02 World structure, entities and relationships](#M02) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:57](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L57) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:478](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L478) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:514](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L514) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:129](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L129)

<a id="F04-17"></a>
#### F04-17 · Probe unfamiliar data

**Partial** — An Orchard literal returned 17 crates. A separate reversed event order with quantity 17 produced USD 57.80. Neither establishes independent machine induction.

**World models**  [M13 Concrete domain models and fixtures](#M13) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P04 Map, filter and fold](#P04) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/summary.json:581](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L581) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:590](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L590) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:16](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L16)

<a id="F04-18"></a>
#### F04-18 · Universal comparison effects

**Refuted** — All three comparisons emitted empty effects through one lab receiver. Projects refused compare at tick zero. Independent review found the proposed unfamiliar mapping challenge unrun.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11) · [M03 Applications, requirements and calculation bindings](#M03)

**Computational patterns**  [P02 Compose and bind](#P02) · [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:14](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L14) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:17](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L17) · [build\_tenants/main/studies/self-build/04-effects/README.md:36](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L36)

<a id="F04-19"></a>
#### F04-19 · Reject malformed and excessive recipes

**Observed** — Restored checks rejected queue, infinite pan, a disguised save branch, extra consent, 33 terms, excessive expansion, oversized input, version two and a stale dataset.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P01 Resolve, pin and validate](#P01)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:37](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L37) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:202](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L202)

<a id="F04-20"></a>
#### F04-20 · Stop at the grant boundary

**Observed** — Expiry, revocation during inspection, another actor and missing view access stopped the simulated sequence. The trusted trace itself contains starting data and cannot safely serve an untrusted viewer.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/summary.json:394](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L394) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:401](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L401) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:408](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L408) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:415](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L415) · [build\_tenants/main/studies/self-build/03-calculus/README.md:45](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L45)

[Next study](#F05) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F05"></a>
### F05 · Return, replay and delegated effects

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 3 tasks 8 and 10. Can we replay ordered commands, recover an interrupted save and preserve protective duties when permission ends?

**Lineage**  The independent challenge exposed gaps in the original reducer. Narrower return, journal and trustee controls exercised those gaps on local fixtures. Synthetic intake tests precede the actual proposal.

**Limit**  A trusted harness supplied clocks, checkpoints and authority. Local commands do not demonstrate authentication, delivery, remote deletion or durable protection against rollback.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:42](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L42) · [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:44](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L44) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:20](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L20) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:31](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L31) · [build\_tenants/main/studies/self-build/04-effects/README.md:60](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L60)

**16 feature rows**  11 observed · 2 partial · 3 refuted

<a id="F05-01"></a>
#### F05-01 · Exercise a real button handler

**Observed** — The extracted Projects handler returned Letter in Box b to Match the revision, depth eight to seven, with one focus at scroll 59 and no save. Disabled Back emitted nothing. Forced empty Back reported an error.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P07 Control effects, commands and subscriptions](#P07) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:5](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L5) · [build\_tenants/main/studies/self-build/03-calculus/README.md:59](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L59) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:8](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L8)

<a id="F05-02"></a>
#### F05-02 · Join message and saved visit

**Observed** — At both widths the nine-visit fixture yielded one navigate/back and matching focus, kept items and shortened prefix. The host still confirmed nine until explicit Save persisted eight in memory.

**World models**  [M07 Visits, navigation and return](#M07) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14) · [P16 Persist, reload and migrate](#P16)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-effects/README.md:22](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L22) · [build\_tenants/main/studies/self-build/04-effects/README.md:24](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L24)

<a id="F05-03"></a>
#### F05-03 · Restore a non-default camera

**Observed** — The self-project reopened at x 67, y −29, zoom 1.6 and scroll 37 with link focus. The extra observation supplied another route to the same item. Missing and changed members failed in memory.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P01 Resolve, pin and validate](#P01)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-effects/README.md:26](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L26)

<a id="F05-04"></a>
#### F05-04 · Project a shared return command

**Partial** — One study viewport consumed depth, visit digest, camera and optional focus after typed Back. Stale frames and changed targets failed. Projects supplied focus while lab machines supplied state with empty native effects. Domain meaning and DOM movement remain outside this projection.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P07 Control effects, commands and subscriptions](#P07) · [P02 Compose and bind](#P02)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-effects/README.md:28](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L28) · [build\_tenants/main/studies/self-build/04-effects/README.md:32](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L32) · [build\_tenants/main/studies/self-build/04-effects/README.md:36](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L36)

<a id="F05-05"></a>
#### F05-05 · Replay without executing writes

**Observed** — Raw messages reproduced states and ordered batches. Recipe expansion checked JSON traces separately. Reversing commands or messages broke comparison. Neither path called storage.

**World models**  [M04 Machine instances, runtime events and branches](#M04) · [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P07 Control effects, commands and subscriptions](#P07) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/03-calculus/README.md:61](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L61) · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:36](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L36)

<a id="F05-06"></a>
#### F05-06 · Classify uncertain Save

**Observed** — Failed write with prior bytes intact yielded not\_effected. Lost readback after one write yielded completion\_unknown and blocked retry. A substituted command digest failed.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:61](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L61) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:56](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L56) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:94](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L94)

<a id="F05-07"></a>
#### F05-07 · Receipt isolation in the first interpreter

**Refuted** — Back silently dropped an extra completed outcome. Another invocation’s receipt could confirm a command. Matching the local ID and digest proved insufficient.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-effects/README.md:38](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L38) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:32](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L32)

<a id="F05-08"></a>
#### F05-08 · Bind outcomes per invocation

**Observed** — The narrower Back or Back-then-Save journal checked producer, run, action, grant, command and independent digest. Missing, extra, crossed and changed outcomes failed. Fresh shelf readback confirmed the copy at tick two only under live authority.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P08 Record events, fold and replay](#P08) · [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04-effects/README.md:38](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L38) · [build\_tenants/main/studies/self-build/04-effects/replay.ts:1](../../../../build_tenants/main/studies/self-build/04-effects/replay.ts#L1)

<a id="F05-09"></a>
#### F05-09 · Scope a citation share

**Observed** — Simulated Show required consent for the visit and citation. Missing consent, another citation or changed route failed. Returning could not rearm Show. Withdrawal ended the share.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/README.md:41](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L41) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:128](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L128) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:153](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L153) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:171](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L171)

<a id="F05-10"></a>
#### F05-10 · Refuse domain effects

**Observed** — Submission, undo and compensation lacked authority. A simulated branch and rewind could still recover the earlier reading.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P10 Branch and simulate](#P10)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/03-calculus/summary.json:181](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L181) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:632](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L632) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:650](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L650)

<a id="F05-11"></a>
#### F05-11 · Protective withdrawal under revocation

**Refuted** — Revocation at tick one blocked both Show and owed withdrawal. The original intake status and recovery also depended on a live grant.

**World models**  [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-effects/README.md:40](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L40) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:22](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L22)

<a id="F05-12"></a>
#### F05-12 · Keep an overdue duty across restart

**Observed** — No mandate left the duty open. A separate fixture trustee enabled withdrawal sequence two at tick three before deadline four. A missed case remained overdue at six. Rollback, changed deadline and duplicate powers failed.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04-effects/README.md:40](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L40) · [build\_tenants/main/studies/self-build/04-effects/powers.ts:1](../../../../build_tenants/main/studies/self-build/04-effects/powers.ts#L1)

<a id="F05-13"></a>
#### F05-13 · Recover interrupted synthetic intake

**Observed** — A predecessor fixture exercised ten preflight refusals and interruption after CLI success. One ticket survived two duplicate attempts. Seven later fault cases refused. Subsequent guard edits changed the adapter identity.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P07 Control effects, commands and subscriptions](#P07)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/03-intake/README.md:74](../../../../build_tenants/main/studies/self-build/03-intake/README.md#L74) · [build\_tenants/main/studies/self-build/03-intake/README.md:76](../../../../build_tenants/main/studies/self-build/03-intake/README.md#L76)

<a id="F05-14"></a>
#### F05-14 · Trace a synthetic producer

**Refuted** — The predecessor proof lacked its producer and the frozen candidate lacked an acknowledged run. A later synthetic write succeeded but its reply failed validation, leaving no adapter receipt, export or seal.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:38](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L38) · [build\_tenants/main/studies/self-build/04-duty/README.md:3](../../../../build_tenants/main/studies/self-build/04-duty/README.md#L3)

<a id="F05-15"></a>
#### F05-15 · Examine a disputed write separately

**Partial** — Expiry and revocation blocked original status. A bounded credential let another process inspect the sole ticket without changing the tree. No proof of remedy arrived by the simulated deadline. The same Writer and host supplied this exercise.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-duty/README.md:26](../../../../build_tenants/main/studies/self-build/04-duty/README.md#L26) · [build\_tenants/main/studies/self-build/04-duty/README.md:32](../../../../build_tenants/main/studies/self-build/04-duty/README.md#L32) · [build\_tenants/main/studies/self-build/04-duty/README.md:40](../../../../build_tenants/main/studies/self-build/04-duty/README.md#L40)

<a id="F05-16"></a>
#### F05-16 · Verify an acknowledged fixture

**Observed** — Correcting the reply punctuation enabled a new isolated synthetic case. Fresh status and offline checks matched all 581 bytes. Duplicate take, altered reply and revoked status failed.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P07 Control effects, commands and subscriptions](#P07) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-intake/README.md:3](../../../../build_tenants/main/studies/self-build/04-intake/README.md#L3) · [build\_tenants/main/studies/self-build/04-intake/README.md:23](../../../../build_tenants/main/studies/self-build/04-intake/README.md#L23) · [build\_tenants/main/studies/self-build/04-intake/README.md:26](../../../../build_tenants/main/studies/self-build/04-intake/README.md#L26)

[Next study](#F06) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F06"></a>
### F06 · Specify one keyboard binding

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 4 task 11. Can the seed produce a reproducible native proposal and a guarded input rule for the existing Back operation?

**Lineage**  The independent challenge narrowed the change to one Projects input. Writers supplied the interpretation, mappings, policy, compiler and tests. The seed composed the review and proposal.

**Limit**  The recipe accepts a closed grammar. Pre-connection reviews inspected sources. The review route is separate from the investigation and grants no right to build.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:45](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L45) · [build\_tenants/main/studies/self-build/04-spec/APP\_SPECIFICATION.md:134](../../../../build_tenants/main/studies/self-build/04-spec/APP_SPECIFICATION.md#L134) · [build\_tenants/main/studies/self-build/04-spec/README.md:24](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L24) · [build\_tenants/main/studies/self-build/05-results/README.md:59](../../../../build_tenants/main/studies/self-build/05-results/README.md#L59)

**11 feature rows**  8 observed · 1 implemented · 1 proposal · 1 refuted

<a id="F06-01"></a>
#### F06-01 · Compose a 17-model review

**Observed** — The seed combined thirteen study models, a current observation, two mapping revisions and the proposal. It created a route from authored steps and preserved a separate application history.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M03 Applications, requirements and calculation bindings](#M03) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P02 Compose and bind](#P02) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04-spec/APP\_SPECIFICATION.md:84](../../../../build_tenants/main/studies/self-build/04-spec/APP_SPECIFICATION.md#L84) · [build\_tenants/main/studies/self-build/04-spec/README.md:24](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L24) · [build\_tenants/main/studies/self-build/04-spec/README.md:71](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L71) · [build\_tenants/main/studies/self-build/05-results/README.md:25](../../../../build_tenants/main/studies/self-build/05-results/README.md#L25) · [build\_tenants/main/dist/multiverse-lab/self-build/files/proposal.txt:3](../../../../build_tenants/main/dist/multiverse-lab/self-build/files/proposal.txt#L3)

<a id="F06-02"></a>
#### F06-02 · Refuse unsupported evidence

**Observed** — Native creation refused unknown effort as support. Controls also rejected changed software, absent revision two, altered detail and incorrect project or history digests.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-spec/README.md:69](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L69) · [build\_tenants/main/studies/self-build/04-spec/README.md:70](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L70)

<a id="F06-03"></a>
#### F06-03 · Reproduce review outputs

**Observed** — A second clean restore matched five outputs byte for byte. Checks covered 284 observation sources, 12 restart sessions, 14 negative controls and 36 historical returns.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-spec/README.md:71](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L71) · [build\_tenants/main/studies/self-build/04-spec/README.md:17](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L17)

<a id="F06-04"></a>
#### F06-04 · Join the proposed target to Back

**Observed** — The isolated toolbar and host restored both nine-to-eight states and a constructed three-to-two camera case. Each became dirty and emitted one focus. Forced empty return emitted nothing.

**World models**  [M07 Visits, navigation and return](#M07) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-spec/README.md:68](../../../../build_tenants/main/studies/self-build/04-spec/README.md#L68)

<a id="F06-05"></a>
#### F06-05 · Select a bounded rule

**Observed** — Revision one supplied empty bindings. Revision two encoded Alt+Shift+Left as navigate/back. The reader requires both cited details. The compiler accepts three arrow keys and two messages, with no arbitrary execution.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M12 Evolution, experiments, construction and implementation](#M12) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P02 Compose and bind](#P02) · [P05 Typed message, update and view](#P05) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04-recipe/README.md:9](../../../../build_tenants/main/studies/self-build/04-recipe/README.md#L9) · [build\_tenants/main/studies/self-build/04-recipe/README.md:19](../../../../build_tenants/main/studies/self-build/04-recipe/README.md#L19) · [build\_tenants/main/studies/self-build/05-results/README.md:27](../../../../build_tenants/main/studies/self-build/05-results/README.md#L27) · [build\_tenants/main/studies/self-build/05-results/summary.json:13](../../../../build_tenants/main/studies/self-build/05-results/summary.json#L13) · [build\_tenants/main/studies/self-build/README.md:33](../../../../build_tenants/main/studies/self-build/README.md#L33)

<a id="F06-06"></a>
#### F06-06 · Separate data from pin labels

**Observed** — Moving identical data across pins preserved generated code. Changing the key to ArrowUp or the message to focus Search changed keys.ts. Search still inherited the trail guard.

**World models**  [M03 Applications, requirements and calculation bindings](#M03) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04r-recipe/README.md:9](../../../../build_tenants/main/studies/self-build/04r-recipe/README.md#L9) · [build\_tenants/main/studies/self-build/05-results/README.md:29](../../../../build_tenants/main/studies/self-build/05-results/README.md#L29)

<a id="F06-07"></a>
#### F06-07 · Give focused controls priority

**Refuted** — The original template cancelled Keep and sent Back. A focus restoration marker alone could therefore steal a control’s key.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/04r-recipe/README.md:7](../../../../build_tenants/main/studies/self-build/04r-recipe/README.md#L7) · [build\_tenants/main/studies/self-build/04r-recipe/red.txt:1](../../../../build_tenants/main/studies/self-build/04r-recipe/red.txt#L1) · [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:114](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L114)

<a id="F06-08"></a>
#### F06-08 · Guard target and ancestors

**Observed** — After checking controls and widget roles, 19 simulated control cases avoided cancellation and dispatch. Eligible Evidence, location and plain places consumed once. Unmarked custom controls remain open.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04r-recipe/README.md:7](../../../../build_tenants/main/studies/self-build/04r-recipe/README.md#L7) · [build\_tenants/main/studies/self-build/04r-browser/README.md:15](../../../../build_tenants/main/studies/self-build/04r-browser/README.md#L15)

<a id="F06-09"></a>
#### F06-09 · Expose binding hints

**Implemented** — The template derives a visible Back hint and aria-keyshortcuts from the binding while keeping click and disabled handling. Search suppresses the hint. Assistive technology use remains untested.

**World models**  [M09 Representation, overlays and motion](#M09) · [M11 Interaction, actions, authority and delegation](#M11)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P02 Compose and bind](#P02)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-recipe/README.md:19](../../../../build_tenants/main/studies/self-build/04-recipe/README.md#L19) · [build\_tenants/main/studies/self-build/04s-recipe/README.md:7](../../../../build_tenants/main/studies/self-build/04s-recipe/README.md#L7)

<a id="F06-10"></a>
#### F06-10 · Reject incomplete assembly inputs

**Observed** — Detached preflight rejected empty proof, mismatches and drift. Applying the rule alone omits full specification and citation checks.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04s-assembly/README.md:5](../../../../build_tenants/main/studies/self-build/04s-assembly/README.md#L5) · [build\_tenants/main/studies/self-build/05-results/README.md:27](../../../../build_tenants/main/studies/self-build/05-results/README.md#L27) · [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:115](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L115)

<a id="F06-11"></a>
#### F06-11 · Separate observers from trial history

**Proposal** — The audit authors propose this grouping for follow-up tests. Keep ordered events with each trial. Give independent observers their own question, cutoff, HUD, layout and return trail over common model pins. Compare multiple instance views without granting rights on recall. Concurrent isolation remains untested here.

**World models**  [M06 Observer, question, knowledge and time](#M06) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M04 Machine instances, runtime events and branches](#M04)

**Computational patterns**  [P15 Split, link and compose independent views](#P15) · [P09 Project permitted observation at cutoff](#P09) · [P08 Record events, fold and replay](#P08)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04-spec/APP\_SPECIFICATION.md:23](../../../../build_tenants/main/studies/self-build/04-spec/APP_SPECIFICATION.md#L23) · [build\_tenants/main/studies/self-build/03-calculus/README.md:40](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L40) · [build\_tenants/main/studies/self-build/03-calculus/README.md:45](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L45)

[Next study](#F07) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F07"></a>
### F07 · Build and exercise the successor

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 5 task 12. Did the selected mapping change a real build while preserving one-visit return and the original work?

**Lineage**  One private proposal intake preceded separately authorised local assemblies. The first and revised pairs used the same question and browser checks. The sizing intervention changed the candidate from 056abc17a932 to e5845170a37c.

**Limit**  Only the reviewed packet supplied the rule to handwritten machinery. Local assembly executed the builds. Intake supplied a prerequisite. No autonomous construction, adoption, human benefit or general cross-browser result follows.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:46](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L46) · [build\_tenants/main/studies/self-build/05-intake/README.md:3](../../../../build_tenants/main/studies/self-build/05-intake/README.md#L3) · [build\_tenants/main/studies/self-build/05-first/README.md:21](../../../../build_tenants/main/studies/self-build/05-first/README.md#L21) · [build\_tenants/main/studies/self-build/05-results/README.md:21](../../../../build_tenants/main/studies/self-build/05-results/README.md#L21) · [build\_tenants/main/studies/self-build/05-readback/README.md:7](../../../../build_tenants/main/studies/self-build/05-readback/README.md#L7) · [build\_tenants/main/studies/self-build/05-results/raw/pair.json:2](../../../../build_tenants/main/studies/self-build/05-results/raw/pair.json#L2)

**16 feature rows**  14 observed · 2 refuted

<a id="F07-01"></a>
#### F07-01 · Record one private proposal

**Observed** — The isolated W52B backlog acknowledged exactly 3,881 proposal bytes including source triples. Fresh status found the same entry. Rule bodies and specification stayed outside. The case remains sealed and reserved. No shared board, model dispatch or build job followed.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P07 Control effects, commands and subscriptions](#P07) · [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-intake/README.md:3](../../../../build_tenants/main/studies/self-build/05-intake/README.md#L3) · [build\_tenants/main/studies/self-build/05-intake/README.md:43](../../../../build_tenants/main/studies/self-build/05-intake/README.md#L43) · [build\_tenants/main/studies/self-build/README.md:31](../../../../build_tenants/main/studies/self-build/README.md#L31) · [build\_tenants/main/studies/self-build/05-results/README.md:26](../../../../build_tenants/main/studies/self-build/05-results/README.md#L26)

<a id="F07-02"></a>
#### F07-02 · Check single-use proof

**Observed** — Omissions, changed bytes, expiry, event, status, authority, preview and reply faults failed offline. The consumed grant excluded assembly. Operator evidence records two distinct later authorisations without authenticated issuer or signed time.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-intake/README.md:45](../../../../build_tenants/main/studies/self-build/05-intake/README.md#L45) · [build\_tenants/main/studies/self-build/05-readback/README.md:13](../../../../build_tenants/main/studies/self-build/05-readback/README.md#L13) · [build\_tenants/main/studies/self-build/05-readback/README.md:20](../../../../build_tenants/main/studies/self-build/05-readback/README.md#L20)

<a id="F07-03"></a>
#### F07-03 · First pair preserves reopened geometry

**Refuted** — Both revisions repeated and each regression summary counted 664 passes. The first browser run, repeat and diagnostic nevertheless failed before the imported successor button action at 1344 px.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-first/README.md:11](../../../../build_tenants/main/studies/self-build/05-first/README.md#L11) · [build\_tenants/main/studies/self-build/05-first/README.md:27](../../../../build_tenants/main/studies/self-build/05-first/README.md#L27) · [build\_tenants/main/studies/self-build/05-enumeration/README.md:46](../../../../build_tenants/main/studies/self-build/05-enumeration/README.md#L46)

<a id="F07-04"></a>
#### F07-04 · Isolate the hint cost

**Observed** — The extra row raised toolbar height from 61 to 62.1875 px and reduced map height from 654 to 652.8125. Fitted geometry and inspector scroll changed. Width 1051 failed while three 1050 runs passed.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-enumeration/README.md:22](../../../../build_tenants/main/studies/self-build/05-enumeration/README.md#L22) · [build\_tenants/main/studies/self-build/05-enumeration/README.md:30](../../../../build_tenants/main/studies/self-build/05-enumeration/README.md#L30) · [build\_tenants/main/studies/self-build/05-enumeration/README.md:42](../../../../build_tenants/main/studies/self-build/05-enumeration/README.md#L42)

<a id="F07-05"></a>
#### F07-05 · Detect catalogue order sensitivity

**Observed** — Matching enumeration directions still exposed the height mismatch. Opposite orders on identical seed HTML changed the first imported card from agency to workspace and broke full host equality independently.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-enumeration/README.md:41](../../../../build_tenants/main/studies/self-build/05-enumeration/README.md#L41) · [build\_tenants/main/studies/self-build/05-enumeration/README.md:44](../../../../build_tenants/main/studies/self-build/05-enumeration/README.md#L44) · [build\_tenants/main/studies/self-build/05-enumeration/README.md:48](../../../../build_tenants/main/studies/self-build/05-enumeration/README.md#L48)

<a id="F07-06"></a>
#### F07-06 · Repair hint geometry

**Observed** — Repositioning the hint and changing its title left the handler, mapping and message intact. The revised diagnostic recovered four identical unsorted host captures at 967.6875 × 654. Fragment checks spanned three labels, four widths and two themes.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P13 Render layers and aggregate](#P13) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/04s-recipe/README.md:7](../../../../build_tenants/main/studies/self-build/04s-recipe/README.md#L7) · [build\_tenants/main/studies/self-build/05-results/README.md:55](../../../../build_tenants/main/studies/self-build/05-results/README.md#L55) · [build\_tenants/main/studies/self-build/05-results/README.md:61](../../../../build_tenants/main/studies/self-build/05-results/README.md#L61)

<a id="F07-07"></a>
#### F07-07 · Execute four clean builds

**Observed** — Local assembly restored each seed, moved old output aside, copied dependencies, applied one revision, ran npm run build, packed, verified and resumed. All 36 commands exited zero in revision order 1, 2, 2, 1.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M01 Project identity, revisions and composition](#M01)

**Computational patterns**  [P17 Propose, derive, build and verify a successor](#P17) · [P06 Sequence, choice and queue](#P06)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/05-results/README.md:13](../../../../build_tenants/main/studies/self-build/05-results/README.md#L13) · [build\_tenants/main/studies/self-build/05-results/README.md:28](../../../../build_tenants/main/studies/self-build/05-results/README.md#L28) · [build\_tenants/main/dist/multiverse-lab/self-build/files/builds.json:2](../../../../build_tenants/main/dist/multiverse-lab/self-build/files/builds.json#L2) · [build\_tenants/main/studies/self-build/04s-assembly/build.mjs:1](../../../../build_tenants/main/studies/self-build/04s-assembly/build.mjs#L1)

<a id="F07-08"></a>
#### F07-08 · Compare generated outputs

**Observed** — A1 matched A4 and B2 matched B3 on measured traces, changes and outputs. The binding, Projects integration and CSS differed. Index, embed, review and sidecar pages changed. Play matched. Browser comparison covered index only.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/05-results/README.md:29](../../../../build_tenants/main/studies/self-build/05-results/README.md#L29) · [build\_tenants/main/studies/self-build/05-results/summary.json:6](../../../../build_tenants/main/studies/self-build/05-results/summary.json#L6) · [build\_tenants/main/studies/self-build/05-results/summary.json:26](../../../../build_tenants/main/studies/self-build/05-results/summary.json#L26)

<a id="F07-09"></a>
#### F07-09 · Reopen imported work

**Observed** — Two import sessions each used two choosers and 15 writes for thirteen models, project and deliberate save. All other 28 sessions recorded no storage calls or mutations. The run retained 166 Chromium cases with no reported faults.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/05-results/README.md:43](../../../../build_tenants/main/studies/self-build/05-results/README.md#L43) · [build\_tenants/main/studies/self-build/05-results/summary.json:40](../../../../build_tenants/main/studies/self-build/05-results/summary.json#L40) · [build\_tenants/main/dist/multiverse-lab/self-build/files/comparison.json:1](../../../../build_tenants/main/dist/multiverse-lab/self-build/files/comparison.json#L1)

<a id="F07-10"></a>
#### F07-10 · Return by button or chord

**Observed** — Six Tabs then Enter clicked Back once on each list. From Evidence the successor cancelled the arrow with zero clicks and sent one navigate/back followed by one focus. The seed chord left nine visits. Successful returns showed ring, dirty state and no observed domain work.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P05 Typed message, update and view](#P05) · [P07 Control effects, commands and subscriptions](#P07) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/05-results/README.md:51](../../../../build_tenants/main/studies/self-build/05-results/README.md#L51) · [build\_tenants/main/studies/self-build/05-next/README.md:31](../../../../build_tenants/main/studies/self-build/05-next/README.md#L31) · [build\_tenants/main/studies/self-build/05-results/summary.json:13](../../../../build_tenants/main/studies/self-build/05-results/summary.json#L13)

<a id="F07-11"></a>
#### F07-11 · Restore list camera fields

**Observed** — At 1344 and 390 px, probe returned to take-up at depth eight with tested-by focus. Both default and edited last visits restored stored cameras including 41, −7 and zoom 1.25. List does not display the map.

**World models**  [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08) · [M10 Personal workspace, HUD, viewport layouts and history](#M10)

**Computational patterns**  [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-results/README.md:47](../../../../build_tenants/main/studies/self-build/05-results/README.md#L47) · [build\_tenants/main/studies/self-build/05-results/README.md:48](../../../../build_tenants/main/studies/self-build/05-results/README.md#L48) · [build\_tenants/main/studies/self-build/01-observation/README.md:19](../../../../build_tenants/main/studies/self-build/01-observation/README.md#L19)

<a id="F07-12"></a>
#### F07-12 · Restore a visible map

**Observed** — The imported desktop route went from apps/return to multiverse/back, four visits to three, with trace-the-button focus. Camera changed from 48, 48 at 0.75 to −48, −48 at 1.25.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P12 Place, transform and handle gestures](#P12)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-results/README.md:49](../../../../build_tenants/main/studies/self-build/05-results/README.md#L49) · [build\_tenants/main/studies/self-build/05-results/README.md:51](../../../../build_tenants/main/studies/self-build/05-results/README.md#L51)

<a id="F07-13"></a>
#### F07-13 · Respect active controls

**Observed** — Four sessions of 35 cases covered focused controls, modifiers, repeat, editors, selections, dialogs and consumed input. Composition and stale focus were simulated. Imposed location focus yielded a notice without a command.

**World models**  [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P19 Isolate, refuse and reconcile](#P19) · [P05 Typed message, update and view](#P05)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-results/README.md:53](../../../../build_tenants/main/studies/self-build/05-results/README.md#L53) · [build\_tenants/main/studies/self-build/04r-browser/README.md:16](../../../../build_tenants/main/studies/self-build/04r-browser/README.md#L16) · [build\_tenants/main/studies/self-build/04r-browser/README.md:17](../../../../build_tenants/main/studies/self-build/04r-browser/README.md#L17)

<a id="F07-14"></a>
#### F07-14 · Leave map and empty history alone

**Observed** — The map retained arrow pan. Four empty sessions retained zero visits and ignored the shortcut. Disabled Back and Tab skipping were harness assertions.

**World models**  [M08 Spatial placement, surfaces and camera](#M08) · [M11 Interaction, actions, authority and delegation](#M11) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P12 Place, transform and handle gestures](#P12) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-results/README.md:53](../../../../build_tenants/main/studies/self-build/05-results/README.md#L53)

<a id="F07-15"></a>
#### F07-15 · Equal final phone positions

**Refuted** — At 390 px button and shortcut ended at window offsets 810 and 815 with the same focus and saved target. Starts were 0 and 815. Desktop ended level. The approach, layout and focus scrolling remain confounded.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07) · [M08 Spatial placement, surfaces and camera](#M08)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P14 Capture, return and restore](#P14)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-next/README.md:18](../../../../build_tenants/main/studies/self-build/05-next/README.md#L18) · [build\_tenants/main/studies/self-build/05-next/README.md:20](../../../../build_tenants/main/studies/self-build/05-next/README.md#L20) · [build\_tenants/main/studies/self-build/05-next/README.md:24](../../../../build_tenants/main/studies/self-build/05-next/README.md#L24)

<a id="F07-16"></a>
#### F07-16 · Identify kits by bytes

**Observed** — Different embeds shared tag 35616f312337. Proxy CLI bytes were identical. Full manifest and file digests distinguish the builds. Equivalent embed behaviour remains open.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-readback/README.md:24](../../../../build_tenants/main/studies/self-build/05-readback/README.md#L24) · [build\_tenants/main/studies/self-build/05-next/README.md:75](../../../../build_tenants/main/studies/self-build/05-next/README.md#L75)

[Next study](#F08) · [Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="F08"></a>
### F08 · Use the successor to propose another study

[Multiverse builds Multiverse](#F) · T-039

**Question**  Stage 5 task 12 continued. Can the successor turn a measured discrepancy into another review and still recover the original?

**Lineage**  A Writer supplied the witness, brief and tests. The packed successor proxy operated on a copy. Both kits carried the same CLI. This tests reuse and recovery without attributing proposal creation to the new shortcut.

**Limit**  The two applications have separate root histories. No automatic invention, in-app authoring, next build or adoption was demonstrated. Back cannot undo an external write. Independent human trials, real Mac shortcuts, other browsers and assistive technology remain open.

**Study evidence**  [.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md:46](../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md#L46) · [build\_tenants/main/studies/self-build/05-next/README.md:76](../../../../build_tenants/main/studies/self-build/05-next/README.md#L76) · [build\_tenants/main/studies/self-build/05-readback/README.md:7](../../../../build_tenants/main/studies/self-build/05-readback/README.md#L7) · [build\_tenants/main/dist/multiverse-lab/self-build/files/next-proposal.txt:1](../../../../build_tenants/main/dist/multiverse-lab/self-build/files/next-proposal.txt#L1) · [build\_tenants/main/studies/self-build/README.md:39](../../../../build_tenants/main/studies/self-build/README.md#L39)

**6 feature rows**  4 observed · 1 implemented · 1 proposal

<a id="F08-01"></a>
#### F08-01 · Compose a second application

**Observed** — The successor resumed the first review, inspected the current observation and retained both mappings. The proxy composed back-screen@1 and created show-return-place. A fresh copy combined both histories without parent or owner answer.

**World models**  [M12 Evolution, experiments, construction and implementation](#M12) · [M01 Project identity, revisions and composition](#M01) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P02 Compose and bind](#P02) · [P17 Propose, derive, build and verify a successor](#P17)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/05-next/README.md:76](../../../../build_tenants/main/studies/self-build/05-next/README.md#L76) · [build\_tenants/main/studies/self-build/05-next/README.md:77](../../../../build_tenants/main/studies/self-build/05-next/README.md#L77) · [build\_tenants/main/dist/multiverse-lab/self-build/files/next-proposal.txt:2](../../../../build_tenants/main/dist/multiverse-lab/self-build/files/next-proposal.txt#L2)

<a id="F08-02"></a>
#### F08-02 · Challenge the new witness

**Observed** — Both kits rejected missing or substituted witness content at the same pin. The successor refused unknown need as support. Missing and changed browser reports separately blocked recheck.

**World models**  [M05 Evidence, provenance, claims and verification](#M05) · [M06 Observer, question, knowledge and time](#M06)

**Computational patterns**  [P01 Resolve, pin and validate](#P01) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-next/README.md:79](../../../../build_tenants/main/studies/self-build/05-next/README.md#L79) · [build\_tenants/main/studies/self-build/05-readback/README.md:11](../../../../build_tenants/main/studies/self-build/05-readback/README.md#L11)

<a id="F08-03"></a>
#### F08-03 · Reopen both applications and recover

**Observed** — Both CLIs verified, resumed and rendered both applications with matching review, history and proposal bytes. All five outputs reproduced. The seed reopened the original at its original digest.

**World models**  [M01 Project identity, revisions and composition](#M01) · [M12 Evolution, experiments, construction and implementation](#M12)

**Computational patterns**  [P16 Persist, reload and migrate](#P16) · [P11 Compare and evaluate evidence](#P11)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/05-next/README.md:78](../../../../build_tenants/main/studies/self-build/05-next/README.md#L78) · [build\_tenants/main/studies/self-build/05-readback/README.md:11](../../../../build_tenants/main/studies/self-build/05-readback/README.md#L11) · [build\_tenants/main/studies/self-build/05-readback/reopened.txt:30](../../../../build_tenants/main/studies/self-build/05-readback/reopened.txt#L30)

<a id="F08-04"></a>
#### F08-04 · Compare matched starting positions

**Proposal** — The next proposal would measure the same link before Follow and after Back, equalise initial window offsets, vary only that offset and report unknown without a baseline. No matched-start result is retained.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07) · [M05 Evidence, provenance, claims and verification](#M05)

**Computational patterns**  [P11 Compare and evaluate evidence](#P11) · [P14 Capture, return and restore](#P14)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/05-next/README.md:38](../../../../build_tenants/main/studies/self-build/05-next/README.md#L38) · [build\_tenants/main/studies/self-build/05-next/README.md:42](../../../../build_tenants/main/studies/self-build/05-next/README.md#L42) · [build\_tenants/main/dist/multiverse-lab/self-build/files/next-proposal.txt:1](../../../../build_tenants/main/dist/multiverse-lab/self-build/files/next-proposal.txt#L1)

<a id="F08-05"></a>
#### F08-05 · Rehearse privately

**Implemented** — The supplied launcher opens a disposable frame at Evidence. Restart discards frame memory. The launcher is separate from the measured index sessions.

**World models**  [M10 Personal workspace, HUD, viewport layouts and history](#M10) · [M07 Visits, navigation and return](#M07)

**Computational patterns**  [P14 Capture, return and restore](#P14) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Also cites other files · [build\_tenants/main/studies/self-build/demo/README.md:3](../../../../build_tenants/main/studies/self-build/demo/README.md#L3) · [build\_tenants/main/studies/self-build/demo/README.md:5](../../../../build_tenants/main/studies/self-build/demo/README.md#L5) · [build\_tenants/main/studies/self-build/demo/make.mjs:1](../../../../build_tenants/main/studies/self-build/demo/make.mjs#L1) · [build\_tenants/main/dist/multiverse-lab/self-build/try-successor.html:1](../../../../build_tenants/main/dist/multiverse-lab/self-build/try-successor.html#L1)

<a id="F08-06"></a>
#### F08-06 · Navigate the offline guide

**Observed** — Guide fixtures checked both primary actions, 16 ordered Tab stops, four downloads and no overflow at four sizes. Mismatched proposals and overwrite attempts failed. These checks establish guide behaviour only.

**World models**  [M07 Visits, navigation and return](#M07) · [M09 Representation, overlays and motion](#M09)

**Computational patterns**  [P03 Traverse, refine and follow](#P03) · [P19 Isolate, refuse and reconcile](#P19)

**Sources** · Markdown sources only · [build\_tenants/main/studies/self-build/05-guide/README.md:44](../../../../build_tenants/main/studies/self-build/05-guide/README.md#L44) · [build\_tenants/main/studies/self-build/05-guide/README.md:45](../../../../build_tenants/main/studies/self-build/05-guide/README.md#L45)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="models"></a>
## World models register

The groupings and tests are proposals for discussion. A tag records relevance, including counterevidence. It confers no adoption or qualification.

| Entry | Native models | Rows | Evidence |
|---|---|---:|---|
| [M01 · Project identity, revisions and composition](#M01) | multiverse, modelling, apps, workspace | 102 | 91 observed · 4 partial · 1 implemented · 2 proposal · 4 refuted |
| [M02 · World structure, entities and relationships](#M02) | modelling, navigation, computation | 58 | 45 observed · 2 partial · 3 implemented · 2 proposal · 6 refuted |
| [M03 · Applications, requirements and calculation bindings](#M03) | apps, computation, modelling, agency | 100 | 88 observed · 1 partial · 3 implemented · 4 proposal · 4 refuted |
| [M04 · Machine instances, runtime events and branches](#M04) | runtime, computation, software | 137 | 112 observed · 4 partial · 7 implemented · 10 proposal · 4 refuted |
| [M05 · Evidence, provenance, claims and verification](#M05) | observation, implementation, modelling, agency | 179 | 138 observed · 14 partial · 4 implemented · 8 proposal · 15 refuted |
| [M06 · Observer, question, knowledge and time](#M06) | observation, runtime, agency | 127 | 105 observed · 2 partial · 4 implemented · 9 proposal · 7 refuted |
| [M07 · Visits, navigation and return](#M07) | navigation, workspace, software | 188 | 161 observed · 4 partial · 4 implemented · 7 proposal · 12 refuted |
| [M08 · Spatial placement, surfaces and camera](#M08) | representation, navigation, workspace | 97 | 80 observed · 4 partial · 1 implemented · 2 proposal · 10 refuted |
| [M09 · Representation, overlays and motion](#M09) | representation, observation, runtime | 87 | 65 observed · 4 partial · 8 implemented · 1 proposal · 9 refuted |
| [M10 · Personal workspace, HUD, viewport layouts and history](#M10) | workspace, navigation, representation, observation | 202 | 159 observed · 11 partial · 10 implemented · 7 proposal · 15 refuted |
| [M11 · Interaction, actions, authority and delegation](#M11) | agency, software, apps | 163 | 120 observed · 8 partial · 7 implemented · 11 proposal · 17 refuted |
| [M12 · Evolution, experiments, construction and implementation](#M12) | evolution, implementation, multiverse, apps, software | 72 | 56 observed · 7 partial · 1 proposal · 8 refuted |
| [M13 · Concrete domain models and fixtures](#M13) | modelling, computation, runtime, observation | 71 | 61 observed · 4 partial · 4 implemented · 2 proposal |

<a id="M01"></a>
### M01 · Project identity, revisions and composition

**Native models**  multiverse, modelling, apps, workspace

**Ownership and relationships**  Multiverse records project ID, format, members, revision ancestry and each consumer’s pins. A composition owns its mappings. Each source owner controls meaning and publication.

**Law or refusal**  A name or matching item cannot replace a missing revision. A different copy under the same pin is a conflict.

**Proposed test**  Remove transfer@1 from Project recovery. Follow must stop at Match the revision with seven visits. Restore the matching copy and expect eight. Substitute changed contents and require a conflict.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:658](../../../../build_tenants/main/studies/self-build/02-model/models.json#L658) · [build\_tenants/main/studies/self-build/02-model/models.json:209](../../../../build_tenants/main/studies/self-build/02-model/models.json#L209) · [specification/PRODUCT.md:53](../../../../specification/PRODUCT.md#L53) · [specification/requirements/STDO\_4.md:9](../../../../specification/requirements/STDO_4.md#L9) · [build\_tenants/main/code/projects/state.ts:38](../../../../build_tenants/main/code/projects/state.ts#L38) · [build\_tenants/main/studies/self-build/03-calculus/README.md:53](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L53) · [specification/requirements/STDO\_4.md:23](../../../../specification/requirements/STDO_4.md#L23)

**102 linked rows**  91 observed · 4 partial · 1 implemented · 2 proposal · 4 refuted

- **Observed**  [A02-08](#A02-08) · [A05-06](#A05-06) · [A05-07](#A05-07) · [A05-08](#A05-08) · [A06-01](#A06-01) · [A06-06](#A06-06) · [A06-09](#A06-09) · [A07-03](#A07-03) · [A07-05](#A07-05) · [A08-01](#A08-01) · [A08-02](#A08-02) · [A08-04](#A08-04) · [A13-01](#A13-01) · [A14-03](#A14-03) · [A15-01](#A15-01) · [A15-04](#A15-04) · [A16-05](#A16-05) · [A16-06](#A16-06) · [A18-07](#A18-07) · [A18-08](#A18-08) · [A19-03](#A19-03) · [B01-05](#B01-05) · [B02-04](#B02-04) · [B03-04](#B03-04) · [B05-01](#B05-01) · [B05-02](#B05-02) · [B05-03](#B05-03) · [B05-04](#B05-04) · [B06-01](#B06-01) · [B07-02](#B07-02) · [B12-09](#B12-09) · [B13-06](#B13-06) · [B13-08](#B13-08) · [B15-01](#B15-01) · [B15-02](#B15-02) · [B15-06](#B15-06) · [B17-05](#B17-05) · [B18-01](#B18-01) · [B18-05](#B18-05) · [B19-01](#B19-01) · [B19-02](#B19-02) · [C01-01](#C01-01) · [C07-02](#C07-02) · [C10-03](#C10-03) · [C11-02](#C11-02) · [C12-01](#C12-01) · [C12-04](#C12-04) · [C13-05](#C13-05) · [C14-04](#C14-04) · [C18-02](#C18-02) · [C22-07](#C22-07) · [C23-01](#C23-01) · [C23-02](#C23-02) · [C23-13](#C23-13) · [C23-17](#C23-17) · [D01-10](#D01-10) · [D01-13](#D01-13) · [D01-15](#D01-15) · [D04-01](#D04-01) · [D06-04](#D06-04) · [D08-03](#D08-03) · [D08-16](#D08-16) · [D09-14](#D09-14) · [D09-15](#D09-15) · [D09-16](#D09-16) · [D09-18](#D09-18) · [D09-32](#D09-32) · [E01-20](#E01-20) · [E01-21](#E01-21) · [E02-22](#E02-22) · [E03-21](#E03-21) · [E04-34](#E04-34) · [E04-35](#E04-35) · [F01-06](#F01-06) · [F01-12](#F01-12) · [F03-03](#F03-03) · [F03-04](#F03-04) · [F03-05](#F03-05) · [F03-06](#F03-06) · [F03-07](#F03-07) · [F03-12](#F03-12) · [F04-10](#F04-10) · [F05-03](#F05-03) · [F06-01](#F06-01) · [F06-02](#F06-02) · [F07-05](#F07-05) · [F07-07](#F07-07) · [F07-09](#F07-09) · [F07-16](#F07-16) · [F08-01](#F08-01) · [F08-03](#F08-03)

- **Partial**  [A05-09](#A05-09) · [D09-30](#D09-30) · [D09-33](#D09-33) · [F01-11](#F01-11)

- **Implemented**  [F01-08](#F01-08)

- **Proposal**  [A06-10](#A06-10) · [C24-08](#C24-08)

- **Refuted**  [A06-08](#A06-08) · [A07-02](#A07-02) · [C07-08](#C07-08) · [D08-21](#D08-21)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M02"></a>
### M02 · World structure, entities and relationships

**Native models**  modelling, navigation, computation

**Ownership and relationships**  The source owner defines kinds, scoped item identities, directed links and required roles. A reference locates an item within a model revision. Each edge identifies its source and destination.

**Law or refusal**  References preserve direction and scope. Visibility, proximity and matching labels establish no relationship.

**Proposed test**  Keep a valid link name but change its destination or start from another item. Refuse both traversals. Restore the exact edge and recover the target.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:588](../../../../build_tenants/main/studies/self-build/02-model/models.json#L588) · [build\_tenants/main/studies/self-build/02-model/models.json:658](../../../../build_tenants/main/studies/self-build/02-model/models.json#L658) · [build\_tenants/main/code/projects/model.ts:6](../../../../build_tenants/main/code/projects/model.ts#L6) · [build\_tenants/main/code/projects/model.ts:17](../../../../build_tenants/main/code/projects/model.ts#L17) · [build\_tenants/main/code/projects/state.ts:186](../../../../build_tenants/main/code/projects/state.ts#L186) · [specification/requirements/STDO\_4.md:28](../../../../specification/requirements/STDO_4.md#L28) · [build\_tenants/main/studies/self-build/03-calculus/README.md:35](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L35)

**58 linked rows**  45 observed · 2 partial · 3 implemented · 2 proposal · 6 refuted

- **Observed**  [A03-04](#A03-04) · [A04-01](#A04-01) · [A05-01](#A05-01) · [A05-02](#A05-02) · [A05-04](#A05-04) · [A07-06](#A07-06) · [A07-07](#A07-07) · [A11-03](#A11-03) · [A14-01](#A14-01) · [A16-01](#A16-01) · [A16-02](#A16-02) · [A16-03](#A16-03) · [A19-01](#A19-01) · [B04-02](#B04-02) · [B05-06](#B05-06) · [B12-02](#B12-02) · [C03-01](#C03-01) · [C09-03](#C09-03) · [C11-06](#C11-06) · [C12-01](#C12-01) · [C12-02](#C12-02) · [C12-03](#C12-03) · [C17-02](#C17-02) · [C17-03](#C17-03) · [C18-06](#C18-06) · [C19-08](#C19-08) · [C20-02](#C20-02) · [C22-03](#C22-03) · [C22-07](#C22-07) · [C23-02](#C23-02) · [D01-17](#D01-17) · [D08-01](#D08-01) · [D08-07](#D08-07) · [D08-14](#D08-14) · [D09-01](#D09-01) · [D09-14](#D09-14) · [E01-02](#E01-02) · [E02-03](#E02-03) · [E03-03](#E03-03) · [E03-04](#E03-04) · [E04-15](#E04-15) · [F03-01](#F03-01) · [F03-06](#F03-06) · [F04-04](#F04-04) · [F04-06](#F04-06)

- **Partial**  [B07-05](#B07-05) · [F04-16](#F04-16)

- **Implemented**  [C24-01](#C24-01) · [C24-02](#C24-02) · [E04-17](#E04-17)

- **Proposal**  [C24-08](#C24-08) · [C24-11](#C24-11)

- **Refuted**  [A07-01](#A07-01) · [B08-01](#B08-01) · [C09-01](#C09-01) · [C22-01](#C22-01) · [D01-01](#D01-01) · [D08-21](#D08-21)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M03"></a>
### M03 · Applications, requirements and calculation bindings

**Native models**  apps, computation, modelling, agency

**Ownership and relationships**  The app author records intended outcomes, requirement lineage and standing, selected operation revisions, port mappings, units and constraints. A requirement can precede its realisation.

**Law or refusal**  A binding needs compatible meaning, types and authority. A result in one case leaves wider fulfilment and verification open.

**Proposed test**  Place a 10 kW source beside the oil calculation. Expect $15,897 until its energy output is wired, then $15,894. Substituting throughput must fail without changing the wires.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:195](../../../../build_tenants/main/studies/self-build/02-model/models.json#L195) · [build\_tenants/main/studies/self-build/02-model/models.json:1116](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1116) · [specification/PRODUCT.md:74](../../../../specification/PRODUCT.md#L74) · [specification/PRODUCT.md:79](../../../../specification/PRODUCT.md#L79) · [specification/PRODUCT.md:81](../../../../specification/PRODUCT.md#L81) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:28](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L28) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:40](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L40)

**100 linked rows**  88 observed · 1 partial · 3 implemented · 4 proposal · 4 refuted

- **Observed**  [A01-02](#A01-02) · [A02-01](#A02-01) · [A02-02](#A02-02) · [A02-03](#A02-03) · [A04-01](#A04-01) · [A04-02](#A04-02) · [A04-06](#A04-06) · [A05-03](#A05-03) · [A05-05](#A05-05) · [A05-06](#A05-06) · [A05-07](#A05-07) · [A16-03](#A16-03) · [A16-05](#A16-05) · [A16-06](#A16-06) · [A17-03](#A17-03) · [A17-07](#A17-07) · [A18-01](#A18-01) · [A18-02](#A18-02) · [A18-03](#A18-03) · [A18-05](#A18-05) · [A18-07](#A18-07) · [A19-01](#A19-01) · [A19-02](#A19-02) · [A19-04](#A19-04) · [A19-05](#A19-05) · [A19-07](#A19-07) · [B01-02](#B01-02) · [B01-03](#B01-03) · [B01-04](#B01-04) · [B02-02](#B02-02) · [B02-03](#B02-03) · [B03-02](#B03-02) · [B03-03](#B03-03) · [B03-04](#B03-04) · [B03-06](#B03-06) · [B05-02](#B05-02) · [B05-05](#B05-05) · [B06-01](#B06-01) · [B06-02](#B06-02) · [B06-03](#B06-03) · [B06-04](#B06-04) · [B07-01](#B07-01) · [B07-02](#B07-02) · [B07-03](#B07-03) · [B11-02](#B11-02) · [B15-07](#B15-07) · [B17-04](#B17-04) · [C02-02](#C02-02) · [C03-06](#C03-06) · [C04-04](#C04-04) · [C07-01](#C07-01) · [C07-02](#C07-02) · [C07-03](#C07-03) · [C07-04](#C07-04) · [C07-06](#C07-06) · [C08-02](#C08-02) · [C08-08](#C08-08) · [C11-05](#C11-05) · [C12-02](#C12-02) · [C12-05](#C12-05) · [C12-06](#C12-06) · [C18-09](#C18-09) · [C19-03](#C19-03) · [C23-02](#C23-02) · [C23-03](#C23-03) · [C23-13](#C23-13) · [C23-14](#C23-14) · [C23-16](#C23-16) · [D01-02](#D01-02) · [D01-03](#D01-03) · [D01-04](#D01-04) · [D01-05](#D01-05) · [D01-06](#D01-06) · [D01-08](#D01-08) · [D01-13](#D01-13) · [D01-14](#D01-14) · [D01-17](#D01-17) · [D08-04](#D08-04) · [D09-02](#D09-02) · [D09-19](#D09-19) · [F03-01](#F03-01) · [F03-02](#F03-02) · [F03-15](#F03-15) · [F04-14](#F04-14) · [F04-15](#F04-15) · [F06-01](#F06-01) · [F06-05](#F06-05) · [F06-06](#F06-06)

- **Partial**  [F04-17](#F04-17)

- **Implemented**  [C08-10](#C08-10) · [C08-11](#C08-11) · [F01-08](#F01-08)

- **Proposal**  [C23-22](#C23-22) · [C24-09](#C24-09) · [C24-10](#C24-10) · [D07-01](#D07-01)

- **Refuted**  [B03-01](#B03-01) · [C07-08](#C07-08) · [D01-01](#D01-01) · [F04-18](#F04-18)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M04"></a>
### M04 · Machine instances, runtime events and branches

**Native models**  runtime, computation, software

**Ownership and relationships**  The run owner records instance, plan and runner revision, initial inputs, branch parent and fork position, ordered choices, causal events and charges. A pane references a position in that history.

**Law or refusal**  Only the owner advances the instance. A branch preserves its parent prefix. Replaying a command description cannot dispatch it.

**Proposed test**  Repeat six live Harbour commands with zero, one and three readers. Exclude the earlier precomputed histories. Check for matching history digests, three evaluations and 54 steps each. Verify that editing the copy leaves the original intact.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:1022](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1022) · [specification/PRODUCT.md:83](../../../../specification/PRODUCT.md#L83) · [build\_tenants/main/design/DESIGN.md:243](../../../../build_tenants/main/design/DESIGN.md#L243) · [build\_tenants/main/code/simulation/replay.ts:28](../../../../build_tenants/main/code/simulation/replay.ts#L28) · [build\_tenants/main/studies/world-canvas/trial/README.md:19](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L19) · [build\_tenants/main/studies/world-canvas/trial/README.md:70](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L70) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:50](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L50) · [.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md:114](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L114) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:50](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L50) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:92](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L92) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:97](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L97) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:102](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L102) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:107](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L107) · [build\_tenants/main/studies/world-canvas/trial/README.md:80](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L80)

**137 linked rows**  112 observed · 4 partial · 7 implemented · 10 proposal · 4 refuted

- **Observed**  [A02-04](#A02-04) · [A02-05](#A02-05) · [A02-06](#A02-06) · [A02-07](#A02-07) · [A02-08](#A02-08) · [A02-09](#A02-09) · [A02-11](#A02-11) · [A03-07](#A03-07) · [A03-08](#A03-08) · [A04-04](#A04-04) · [A04-05](#A04-05) · [A06-05](#A06-05) · [A11-01](#A11-01) · [A11-02](#A11-02) · [A12-01](#A12-01) · [A12-02](#A12-02) · [A14-06](#A14-06) · [A17-04](#A17-04) · [A19-06](#A19-06) · [B10-03](#B10-03) · [B12-01](#B12-01) · [B12-07](#B12-07) · [B16-01](#B16-01) · [B16-02](#B16-02) · [C01-02](#C01-02) · [C01-03](#C01-03) · [C01-04](#C01-04) · [C01-05](#C01-05) · [C01-06](#C01-06) · [C02-04](#C02-04) · [C02-05](#C02-05) · [C02-06](#C02-06) · [C02-07](#C02-07) · [C02-09](#C02-09) · [C03-06](#C03-06) · [C04-01](#C04-01) · [C04-05](#C04-05) · [C07-01](#C07-01) · [C07-04](#C07-04) · [C07-09](#C07-09) · [C08-08](#C08-08) · [C08-09](#C08-09) · [C09-02](#C09-02) · [C09-05](#C09-05) · [C11-02](#C11-02) · [C11-05](#C11-05) · [C12-06](#C12-06) · [C13-01](#C13-01) · [C13-02](#C13-02) · [C13-03](#C13-03) · [C13-04](#C13-04) · [C13-05](#C13-05) · [C14-02](#C14-02) · [C15-03](#C15-03) · [C17-01](#C17-01) · [C18-02](#C18-02) · [C18-03](#C18-03) · [C18-04](#C18-04) · [C18-05](#C18-05) · [C18-08](#C18-08) · [C18-09](#C18-09) · [C18-11](#C18-11) · [C19-03](#C19-03) · [C20-03](#C20-03) · [C20-06](#C20-06) · [C22-02](#C22-02) · [C23-05](#C23-05) · [C23-06](#C23-06) · [C23-08](#C23-08) · [D01-02](#D01-02) · [D01-07](#D01-07) · [D01-10](#D01-10) · [D01-11](#D01-11) · [D01-15](#D01-15) · [D01-18](#D01-18) · [D02-03](#D02-03) · [D04-07](#D04-07) · [D05-01](#D05-01) · [D05-02](#D05-02) · [D05-03](#D05-03) · [D05-04](#D05-04) · [D05-05](#D05-05) · [D05-06](#D05-06) · [D05-08](#D05-08) · [D08-04](#D08-04) · [D08-13](#D08-13) · [D09-08](#D09-08) · [D09-11](#D09-11) · [D09-13](#D09-13) · [D09-17](#D09-17) · [D09-21](#D09-21) · [D09-29](#D09-29) · [E01-18](#E01-18) · [E01-22](#E01-22) · [E02-19](#E02-19) · [E03-12](#E03-12) · [E04-20](#E04-20) · [E04-21](#E04-21) · [F01-05](#F01-05) · [F03-08](#F03-08) · [F03-15](#F03-15) · [F03-16](#F03-16) · [F04-01](#F04-01) · [F04-10](#F04-10) · [F04-11](#F04-11) · [F04-13](#F04-13) · [F04-15](#F04-15) · [F04-19](#F04-19) · [F05-05](#F05-05) · [F05-08](#F05-08) · [F05-10](#F05-10) · [F05-12](#F05-12)

- **Partial**  [A02-10](#A02-10) · [E04-42](#E04-42) · [F01-07](#F01-07) · [F01-10](#F01-10)

- **Implemented**  [B12-10](#B12-10) · [B16-05](#B16-05) · [C08-07](#C08-07) · [D01-12](#D01-12) · [E04-19](#E04-19) · [F01-09](#F01-09) · [F04-02](#F04-02)

- **Proposal**  [B08-04](#B08-04) · [B09-02](#B09-02) · [B09-04](#B09-04) · [B09-05](#B09-05) · [C24-09](#C24-09) · [C24-10](#C24-10) · [C24-12](#C24-12) · [D07-01](#D07-01) · [E04-22](#E04-22) · [F06-11](#F06-11)

- **Refuted**  [B10-01](#B10-01) · [C09-01](#C09-01) · [C11-04](#C11-04) · [F04-18](#F04-18)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M05"></a>
### M05 · Evidence, provenance, claims and verification

**Native models**  observation, implementation, modelling, agency

**Ownership and relationships**  The claimant links a scoped assertion to source cuts, locators, observations, assumptions and counterevidence. Assessors record independent results and gaps against that exact subject.

**Law or refusal**  Resolution, support and permission are separate judgements. Missing evidence cannot prove absence or settle a human decision.

**Proposed test**  Remove the ca07ef92 keyboard row. The five-Tab count loses support. Neither the reverse count nor a later single message establishes shortest path or human effort.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:742](../../../../build_tenants/main/studies/self-build/02-model/models.json#L742) · [build\_tenants/main/studies/self-build/02-model/models.json:787](../../../../build_tenants/main/studies/self-build/02-model/models.json#L787) · [build\_tenants/main/studies/self-build/02-model/models.json:538](../../../../build_tenants/main/studies/self-build/02-model/models.json#L538) · [specification/requirements/STDO\_4.md:27](../../../../specification/requirements/STDO_4.md#L27) · [specification/requirements/STDO\_4.md:33](../../../../specification/requirements/STDO_4.md#L33) · [specification/requirements/STDO\_4.md:41](../../../../specification/requirements/STDO_4.md#L41) · [build\_tenants/main/studies/self-build/03-calculus/README.md:7](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L7)

**179 linked rows**  138 observed · 14 partial · 4 implemented · 8 proposal · 15 refuted

- **Observed**  [A01-03](#A01-03) · [A02-02](#A02-02) · [A02-07](#A02-07) · [A02-09](#A02-09) · [A03-06](#A03-06) · [A05-05](#A05-05) · [A05-08](#A05-08) · [A06-03](#A06-03) · [A07-05](#A07-05) · [A07-07](#A07-07) · [A08-02](#A08-02) · [A09-03](#A09-03) · [A10-01](#A10-01) · [A11-04](#A11-04) · [A11-05](#A11-05) · [A14-02](#A14-02) · [A14-03](#A14-03) · [A14-07](#A14-07) · [A15-03](#A15-03) · [A15-05](#A15-05) · [A16-02](#A16-02) · [A18-06](#A18-06) · [A19-02](#A19-02) · [A19-05](#A19-05) · [B01-02](#B01-02) · [B01-04](#B01-04) · [B01-06](#B01-06) · [B01-07](#B01-07) · [B01-08](#B01-08) · [B02-01](#B02-01) · [B02-02](#B02-02) · [B02-04](#B02-04) · [B03-03](#B03-03) · [B03-07](#B03-07) · [B05-03](#B05-03) · [B05-06](#B05-06) · [B06-03](#B06-03) · [B07-04](#B07-04) · [B10-05](#B10-05) · [B16-02](#B16-02) · [B17-08](#B17-08) · [B18-05](#B18-05) · [B18-06](#B18-06) · [B18-07](#B18-07) · [B19-02](#B19-02) · [B20-04](#B20-04) · [C01-01](#C01-01) · [C01-03](#C01-03) · [C02-09](#C02-09) · [C03-01](#C03-01) · [C04-01](#C04-01) · [C05-06](#C05-06) · [C06-01](#C06-01) · [C06-05](#C06-05) · [C07-03](#C07-03) · [C07-07](#C07-07) · [C07-09](#C07-09) · [C10-02](#C10-02) · [C10-05](#C10-05) · [C11-03](#C11-03) · [C13-03](#C13-03) · [C14-01](#C14-01) · [C14-02](#C14-02) · [C14-03](#C14-03) · [C14-04](#C14-04) · [C15-04](#C15-04) · [C18-03](#C18-03) · [C18-13](#C18-13) · [C19-04](#C19-04) · [C19-05](#C19-05) · [C19-07](#C19-07) · [C19-10](#C19-10) · [C20-12](#C20-12) · [C23-01](#C23-01) · [C23-03](#C23-03) · [C23-04](#C23-04) · [C23-09](#C23-09) · [C23-10](#C23-10) · [C23-11](#C23-11) · [C23-12](#C23-12) · [C23-14](#C23-14) · [C23-15](#C23-15) · [C23-16](#C23-16) · [C23-18](#C23-18) · [C23-19](#C23-19) · [D01-06](#D01-06) · [D02-03](#D02-03) · [D04-01](#D04-01) · [D04-02](#D04-02) · [D04-06](#D04-06) · [D05-06](#D05-06) · [D08-05](#D08-05) · [D08-06](#D08-06) · [D08-08](#D08-08) · [D08-17](#D08-17) · [D09-05](#D09-05) · [D09-12](#D09-12) · [D09-16](#D09-16) · [D09-20](#D09-20) · [D09-23](#D09-23) · [E01-21](#E01-21) · [E01-24](#E01-24) · [E02-23](#E02-23) · [E03-05](#E03-05) · [E03-10](#E03-10) · [E03-13](#E03-13) · [E03-25](#E03-25) · [E04-03](#E04-03) · [E04-39](#E04-39) · [E04-44](#E04-44) · [F01-01](#F01-01) · [F01-02](#F01-02) · [F01-06](#F01-06) · [F01-12](#F01-12) · [F02-06](#F02-06) · [F03-02](#F03-02) · [F03-03](#F03-03) · [F03-04](#F03-04) · [F03-09](#F03-09) · [F03-10](#F03-10) · [F03-11](#F03-11) · [F03-15](#F03-15) · [F04-03](#F04-03) · [F04-07](#F04-07) · [F05-05](#F05-05) · [F05-08](#F05-08) · [F05-13](#F05-13) · [F05-16](#F05-16) · [F06-02](#F06-02) · [F06-03](#F06-03) · [F06-10](#F06-10) · [F07-01](#F07-01) · [F07-02](#F07-02) · [F07-08](#F07-08) · [F07-09](#F07-09) · [F07-16](#F07-16) · [F08-01](#F08-01) · [F08-02](#F08-02)

- **Partial**  [A01-05](#A01-05) · [A05-10](#A05-10) · [A05-11](#A05-11) · [A15-02](#A15-02) · [B07-05](#B07-05) · [C07-05](#C07-05) · [D08-23](#D08-23) · [D09-22](#D09-22) · [D09-33](#D09-33) · [E03-24](#E03-24) · [F01-03](#F01-03) · [F01-11](#F01-11) · [F03-14](#F03-14) · [F05-15](#F05-15)

- **Implemented**  [C08-10](#C08-10) · [C24-02](#C24-02) · [C24-05](#C24-05) · [F01-09](#F01-09)

- **Proposal**  [A06-12](#A06-12) · [B09-03](#B09-03) · [B09-05](#B09-05) · [B10-02](#B10-02) · [C20-16](#C20-16) · [C24-08](#C24-08) · [D07-03](#D07-03) · [F08-04](#F08-04)

- **Refuted**  [A15-06](#A15-06) · [B01-09](#B01-09) · [B11-01](#B11-01) · [C10-01](#C10-01) · [C11-04](#C11-04) · [C18-01](#C18-01) · [C19-01](#C19-01) · [C19-02](#C19-02) · [C19-06](#C19-06) · [D09-04](#D09-04) · [D09-25](#D09-25) · [E04-02](#E04-02) · [F05-07](#F05-07) · [F05-14](#F05-14) · [F07-03](#F07-03)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M06"></a>
### M06 · Observer, question, knowledge and time

**Native models**  observation, runtime, agency

**Ownership and relationships**  Design hypothesis. A principal holds rights, an observer asks a question and a role selects a standpoint. Bind each answer to the subject, instance, branch, effective time, knowledge cutoff and confirmed event prefix.

**Law or refusal**  Project Play queried four roles at five times in one simulation. That comparison leaves independent principals untested. A role change should grant no rights or rewrite earlier evidence.

**Proposed test**  Compare desk and controller answers at 17:08. Then vary only a hidden blocker and check for identical permitted labels and counts. Test that a second principal cannot inherit the first grant by selecting the same role.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:759](../../../../build_tenants/main/studies/self-build/02-model/models.json#L759) · [build\_tenants/main/studies/self-build/02-model/models.json:1022](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1022) · [specification/PRODUCT.md:43](../../../../specification/PRODUCT.md#L43) · [specification/PRODUCT.md:232](../../../../specification/PRODUCT.md#L232) · [build\_tenants/main/studies/one-world/README.md:33](../../../../build_tenants/main/studies/one-world/README.md#L33) · [build\_tenants/main/studies/one-world/README.md:36](../../../../build_tenants/main/studies/one-world/README.md#L36) · [build\_tenants/main/studies/one-world/README.md:85](../../../../build_tenants/main/studies/one-world/README.md#L85) · [specification/requirements/UX.md:30](../../../../specification/requirements/UX.md#L30) · [build\_tenants/main/studies/one-world/README.md:66](../../../../build_tenants/main/studies/one-world/README.md#L66) · [build\_tenants/main/studies/project-play/comparison.json:18](../../../../build_tenants/main/studies/project-play/comparison.json#L18) · [build\_tenants/main/studies/project-play/comparison.json:22](../../../../build_tenants/main/studies/project-play/comparison.json#L22) · [build\_tenants/main/studies/project-play/comparison.json:94](../../../../build_tenants/main/studies/project-play/comparison.json#L94) · [build\_tenants/main/studies/project-play/comparison.json:151](../../../../build_tenants/main/studies/project-play/comparison.json#L151) · [build\_tenants/main/studies/project-play/comparison.json:187](../../../../build_tenants/main/studies/project-play/comparison.json#L187) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:6](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L6) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:11](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L11)

**127 linked rows**  105 observed · 2 partial · 4 implemented · 9 proposal · 7 refuted

- **Observed**  [A02-01](#A02-01) · [A03-06](#A03-06) · [A04-04](#A04-04) · [A14-04](#A14-04) · [A17-01](#A17-01) · [A17-02](#A17-02) · [A17-06](#A17-06) · [B10-04](#B10-04) · [B14-01](#B14-01) · [B14-02](#B14-02) · [B14-03](#B14-03) · [B14-04](#B14-04) · [B15-05](#B15-05) · [B16-04](#B16-04) · [B17-03](#B17-03) · [B18-02](#B18-02) · [B19-05](#B19-05) · [C01-06](#C01-06) · [C02-01](#C02-01) · [C02-03](#C02-03) · [C06-01](#C06-01) · [C06-02](#C06-02) · [C06-03](#C06-03) · [C06-04](#C06-04) · [C06-05](#C06-05) · [C09-04](#C09-04) · [C09-05](#C09-05) · [C10-02](#C10-02) · [C10-05](#C10-05) · [C11-03](#C11-03) · [C12-05](#C12-05) · [C13-01](#C13-01) · [C13-04](#C13-04) · [C13-06](#C13-06) · [C14-01](#C14-01) · [C14-03](#C14-03) · [C15-01](#C15-01) · [C15-02](#C15-02) · [C15-03](#C15-03) · [C15-04](#C15-04) · [C16-05](#C16-05) · [C17-04](#C17-04) · [C17-05](#C17-05) · [C18-04](#C18-04) · [C18-06](#C18-06) · [C18-07](#C18-07) · [C18-08](#C18-08) · [C18-10](#C18-10) · [C18-12](#C18-12) · [C19-04](#C19-04) · [C19-08](#C19-08) · [C19-09](#C19-09) · [C19-10](#C19-10) · [C20-03](#C20-03) · [C20-04](#C20-04) · [C20-05](#C20-05) · [C20-06](#C20-06) · [C20-08](#C20-08) · [C20-09](#C20-09) · [C20-10](#C20-10) · [C21-01](#C21-01) · [C21-03](#C21-03) · [C22-02](#C22-02) · [C22-06](#C22-06) · [C23-15](#C23-15) · [D04-02](#D04-02) · [D04-04](#D04-04) · [D04-07](#D04-07) · [D05-03](#D05-03) · [D05-05](#D05-05) · [D05-06](#D05-06) · [D05-10](#D05-10) · [D05-11](#D05-11) · [D06-02](#D06-02) · [D08-12](#D08-12) · [D08-13](#D08-13) · [D08-14](#D08-14) · [D09-03](#D09-03) · [D09-05](#D09-05) · [D09-06](#D09-06) · [D09-08](#D09-08) · [D09-10](#D09-10) · [D09-13](#D09-13) · [D09-28](#D09-28) · [E01-22](#E01-22) · [E01-23](#E01-23) · [E03-05](#E03-05) · [E03-06](#E03-06) · [E03-10](#E03-10) · [E03-11](#E03-11) · [E03-12](#E03-12) · [E04-01](#E04-01) · [E04-20](#E04-20) · [F03-09](#F03-09) · [F03-11](#F03-11) · [F04-01](#F04-01) · [F04-07](#F04-07) · [F04-09](#F04-09) · [F04-12](#F04-12) · [F04-13](#F04-13) · [F04-14](#F04-14) · [F04-15](#F04-15) · [F04-20](#F04-20) · [F05-09](#F05-09) · [F08-02](#F08-02)

- **Partial**  [F01-10](#F01-10) · [F04-08](#F04-08)

- **Implemented**  [C24-06](#C24-06) · [C24-07](#C24-07) · [D04-08](#D04-08) · [E04-19](#E04-19)

- **Proposal**  [B09-03](#B09-03) · [C20-16](#C20-16) · [C24-11](#C24-11) · [C24-12](#C24-12) · [D07-02](#D07-02) · [D07-04](#D07-04) · [E04-22](#E04-22) · [E04-43](#E04-43) · [F06-11](#F06-11)

- **Refuted**  [C20-01](#C20-01) · [D08-18](#D08-18) · [D08-19](#D08-19) · [D08-20](#D08-20) · [D09-04](#D09-04) · [D09-25](#D09-25) · [D09-31](#D09-31)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M07"></a>
### M07 · Visits, navigation and return

**Native models**  navigation, workspace, software

**Ownership and relationships**  A pane owns an ordered trail of visits with resolved subjects, arrival edges, selection, camera and supported focus targets. Two visits to one item can have different origins.

**Law or refusal**  Back consumes the recorded route. Parent, previous event, undo and compensation have distinct meanings.

**Proposed test**  Reach the same item by two paths. Back must restore each origin. In the Projects button trace expect eight visits to become seven and one focus request, with no Save.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:574](../../../../build_tenants/main/studies/self-build/02-model/models.json#L574) · [build\_tenants/main/studies/self-build/02-model/models.json:444](../../../../build_tenants/main/studies/self-build/02-model/models.json#L444) · [build\_tenants/main/code/projects/state.ts:168](../../../../build_tenants/main/code/projects/state.ts#L168) · [build\_tenants/main/code/projects/state.ts:198](../../../../build_tenants/main/code/projects/state.ts#L198) · [build\_tenants/main/studies/self-build/03-calculus/README.md:5](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L5) · [build\_tenants/main/studies/self-build/03-calculus/README.md:59](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L59)

**188 linked rows**  161 observed · 4 partial · 4 implemented · 7 proposal · 12 refuted

- **Observed**  [A03-01](#A03-01) · [A03-02](#A03-02) · [A03-04](#A03-04) · [A03-05](#A03-05) · [A06-01](#A06-01) · [A06-02](#A06-02) · [A06-03](#A06-03) · [A06-04](#A06-04) · [A06-07](#A06-07) · [A07-03](#A07-03) · [A07-04](#A07-04) · [A07-06](#A07-06) · [A08-01](#A08-01) · [A08-04](#A08-04) · [A09-01](#A09-01) · [A09-02](#A09-02) · [A09-03](#A09-03) · [A10-04](#A10-04) · [A11-01](#A11-01) · [A11-02](#A11-02) · [A11-03](#A11-03) · [A11-04](#A11-04) · [A11-05](#A11-05) · [A12-01](#A12-01) · [A12-02](#A12-02) · [A12-03](#A12-03) · [A13-01](#A13-01) · [A13-02](#A13-02) · [A13-03](#A13-03) · [A14-01](#A14-01) · [A14-04](#A14-04) · [A14-05](#A14-05) · [A15-04](#A15-04) · [A16-01](#A16-01) · [A16-04](#A16-04) · [A19-03](#A19-03) · [B02-06](#B02-06) · [B03-06](#B03-06) · [B04-01](#B04-01) · [B04-02](#B04-02) · [B05-05](#B05-05) · [B06-04](#B06-04) · [B07-03](#B07-03) · [B07-04](#B07-04) · [B07-06](#B07-06) · [B08-02](#B08-02) · [B09-01](#B09-01) · [B11-02](#B11-02) · [B12-01](#B12-01) · [B12-02](#B12-02) · [B12-03](#B12-03) · [B12-04](#B12-04) · [B12-05](#B12-05) · [B12-06](#B12-06) · [B12-08](#B12-08) · [B12-09](#B12-09) · [B13-01](#B13-01) · [B13-02](#B13-02) · [B13-05](#B13-05) · [B13-06](#B13-06) · [B14-02](#B14-02) · [B14-03](#B14-03) · [B14-05](#B14-05) · [B15-01](#B15-01) · [B15-05](#B15-05) · [B16-03](#B16-03) · [B17-01](#B17-01) · [B17-02](#B17-02) · [B18-03](#B18-03) · [B18-04](#B18-04) · [B19-04](#B19-04) · [B20-01](#B20-01) · [B20-08](#B20-08) · [C03-02](#C03-02) · [C03-04](#C03-04) · [C05-02](#C05-02) · [C05-05](#C05-05) · [C07-07](#C07-07) · [C08-02](#C08-02) · [C08-03](#C08-03) · [C08-04](#C08-04) · [C08-05](#C08-05) · [C08-09](#C08-09) · [C09-03](#C09-03) · [C11-01](#C11-01) · [C16-01](#C16-01) · [C16-02](#C16-02) · [C16-03](#C16-03) · [C16-05](#C16-05) · [C20-02](#C20-02) · [C20-07](#C20-07) · [C20-12](#C20-12) · [C21-02](#C21-02) · [C22-03](#C22-03) · [C22-04](#C22-04) · [C22-05](#C22-05) · [C22-08](#C22-08) · [C23-16](#C23-16) · [C23-19](#C23-19) · [D01-07](#D01-07) · [D04-06](#D04-06) · [D08-09](#D08-09) · [D08-11](#D08-11) · [D08-15](#D08-15) · [D09-02](#D09-02) · [D09-06](#D09-06) · [D09-07](#D09-07) · [D09-15](#D09-15) · [D09-18](#D09-18) · [D09-21](#D09-21) · [E01-04](#E01-04) · [E01-06](#E01-06) · [E01-11](#E01-11) · [E01-16](#E01-16) · [E01-18](#E01-18) · [E01-19](#E01-19) · [E01-20](#E01-20) · [E01-23](#E01-23) · [E02-01](#E02-01) · [E02-07](#E02-07) · [E02-12](#E02-12) · [E02-13](#E02-13) · [E02-19](#E02-19) · [E02-20](#E02-20) · [E03-06](#E03-06) · [E03-11](#E03-11) · [E03-12](#E03-12) · [E03-13](#E03-13) · [E03-16](#E03-16) · [E03-17](#E03-17) · [E04-07](#E04-07) · [E04-15](#E04-15) · [E04-16](#E04-16) · [E04-24](#E04-24) · [E04-26](#E04-26) · [E04-27](#E04-27) · [E04-28](#E04-28) · [F01-06](#F01-06) · [F02-01](#F02-01) · [F02-02](#F02-02) · [F02-03](#F02-03) · [F03-02](#F03-02) · [F03-08](#F03-08) · [F03-12](#F03-12) · [F03-13](#F03-13) · [F04-01](#F04-01) · [F04-06](#F04-06) · [F04-09](#F04-09) · [F04-10](#F04-10) · [F05-01](#F05-01) · [F05-02](#F05-02) · [F05-03](#F05-03) · [F05-09](#F05-09) · [F06-04](#F06-04) · [F06-08](#F06-08) · [F07-10](#F07-10) · [F07-11](#F07-11) · [F07-12](#F07-12) · [F07-13](#F07-13) · [F07-14](#F07-14) · [F08-06](#F08-06)

- **Partial**  [E03-23](#E03-23) · [E03-24](#E03-24) · [F04-16](#F04-16) · [F05-04](#F05-04)

- **Implemented**  [C08-07](#C08-07) · [C24-03](#C24-03) · [E04-17](#E04-17) · [F08-05](#F08-05)

- **Proposal**  [A06-10](#A06-10) · [A06-11](#A06-11) · [B08-04](#B08-04) · [B09-02](#B09-02) · [B11-03](#B11-03) · [C24-13](#C24-13) · [F08-04](#F08-04)

- **Refuted**  [A07-02](#A07-02) · [B08-01](#B08-01) · [B11-01](#B11-01) · [C05-01](#C05-01) · [C20-01](#C20-01) · [C22-01](#C22-01) · [D08-22](#D08-22) · [E01-15](#E01-15) · [E04-14](#E04-14) · [F02-04](#F02-04) · [F06-07](#F06-07) · [F07-15](#F07-15)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M08"></a>
### M08 · Spatial placement, surfaces and camera

**Native models**  representation, navigation, workspace

**Ownership and relationships**  A layout identifies each placement by path and local pick on a surface. A pane owns its transform, extent and scale. Several placements can reference one source reading.

**Law or refusal**  Moving a placement cannot move its other occurrences or change a business distance. Camera scale leaves knowledge time fixed.

**Proposed test**  Move only the audit copy of R7. The terminal copy and the single underlying reading must remain fixed. Zoom at a pointer and recover the same world point.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:844](../../../../build_tenants/main/studies/self-build/02-model/models.json#L844) · [build\_tenants/main/studies/self-build/02-model/models.json:858](../../../../build_tenants/main/studies/self-build/02-model/models.json#L858) · [specification/PRODUCT.md:49](../../../../specification/PRODUCT.md#L49) · [build\_tenants/main/studies/self-build/03-calculus/README.md:34](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L34) · [build\_tenants/main/studies/navigation-calculus-5/geometry.mjs:3](../../../../build_tenants/main/studies/navigation-calculus-5/geometry.mjs#L3) · [build\_tenants/main/studies/navigation-calculus-5/geometry.mjs:41](../../../../build_tenants/main/studies/navigation-calculus-5/geometry.mjs#L41) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:70](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L70)

**97 linked rows**  80 observed · 4 partial · 1 implemented · 2 proposal · 10 refuted

- **Observed**  [A03-02](#A03-02) · [A04-03](#A04-03) · [A05-02](#A05-02) · [A06-04](#A06-04) · [A09-02](#A09-02) · [B08-02](#B08-02) · [B12-08](#B12-08) · [B13-02](#B13-02) · [B13-03](#B13-03) · [B14-02](#B14-02) · [B17-01](#B17-01) · [B18-03](#B18-03) · [B19-04](#B19-04) · [B20-08](#B20-08) · [C01-05](#C01-05) · [C03-03](#C03-03) · [C05-05](#C05-05) · [C08-01](#C08-01) · [C08-04](#C08-04) · [C09-04](#C09-04) · [C12-04](#C12-04) · [C16-02](#C16-02) · [C17-03](#C17-03) · [C20-07](#C20-07) · [C20-14](#C20-14) · [D01-03](#D01-03) · [D01-09](#D01-09) · [D01-18](#D01-18) · [D03-01](#D03-01) · [D03-02](#D03-02) · [D04-03](#D04-03) · [D04-05](#D04-05) · [D05-07](#D05-07) · [D06-01](#D06-01) · [D06-02](#D06-02) · [D06-03](#D06-03) · [D06-04](#D06-04) · [D08-01](#D08-01) · [D08-09](#D08-09) · [D08-10](#D08-10) · [D08-24](#D08-24) · [D09-07](#D09-07) · [E01-02](#E01-02) · [E01-03](#E01-03) · [E01-04](#E01-04) · [E01-05](#E01-05) · [E01-06](#E01-06) · [E01-07](#E01-07) · [E01-08](#E01-08) · [E01-09](#E01-09) · [E01-13](#E01-13) · [E01-16](#E01-16) · [E01-17](#E01-17) · [E01-19](#E01-19) · [E02-01](#E02-01) · [E02-02](#E02-02) · [E02-04](#E02-04) · [E02-09](#E02-09) · [E02-12](#E02-12) · [E02-13](#E02-13) · [E02-14](#E02-14) · [E02-16](#E02-16) · [E03-02](#E03-02) · [E03-09](#E03-09) · [E03-14](#E03-14) · [E03-15](#E03-15) · [E04-08](#E04-08) · [E04-09](#E04-09) · [E04-23](#E04-23) · [E04-24](#E04-24) · [F02-03](#F02-03) · [F03-13](#F03-13) · [F04-04](#F04-04) · [F04-05](#F04-05) · [F05-03](#F05-03) · [F07-04](#F07-04) · [F07-06](#F07-06) · [F07-11](#F07-11) · [F07-12](#F07-12) · [F07-14](#F07-14)

- **Partial**  [A05-11](#A05-11) · [E02-11](#E02-11) · [F04-08](#F04-08) · [F05-04](#F05-04)

- **Implemented**  [D04-08](#D04-08)

- **Proposal**  [C24-13](#C24-13) · [D07-03](#D07-03)

- **Refuted**  [C05-04](#C05-04) · [C20-13](#C20-13) · [D02-01](#D02-01) · [D02-02](#D02-02) · [E01-01](#E01-01) · [E01-10](#E01-10) · [E01-12](#E01-12) · [E02-15](#E02-15) · [F07-03](#F07-03) · [F07-15](#F07-15)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M09"></a>
### M09 · Representation, overlays and motion

**Native models**  representation, observation, runtime

**Ownership and relationships**  The view maps permitted subjects and events to marks, ordered text, detail, layers and a playback cursor. The source keeps the standing of each claim.

**Law or refusal**  An overlay or animation cannot upgrade simulated evidence, change the selected subject or tick the machine.

**Proposed test**  At the repaired Harbour camera compare drawings for the same ten tab stops including regional/r9. Pause motion and inspect the same event in text without another evaluation.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:872](../../../../build_tenants/main/studies/self-build/02-model/models.json#L872) · [build\_tenants/main/studies/self-build/02-model/models.json:1022](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1022) · [specification/PRODUCT.md:29](../../../../specification/PRODUCT.md#L29) · [build\_tenants/main/studies/self-build/03-calculus/README.md:36](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L36) · [build\_tenants/main/studies/navigation-calculus-5/DELIVERY.md:31](../../../../build_tenants/main/studies/navigation-calculus-5/DELIVERY.md#L31) · [build\_tenants/main/studies/one-world-play/README.md:35](../../../../build_tenants/main/studies/one-world-play/README.md#L35) · [build\_tenants/main/studies/one-world-play/README.md:37](../../../../build_tenants/main/studies/one-world-play/README.md#L37)

**87 linked rows**  65 observed · 4 partial · 8 implemented · 1 proposal · 9 refuted

- **Observed**  [A03-01](#A03-01) · [A03-03](#A03-03) · [A04-03](#A04-03) · [A05-01](#A05-01) · [A07-04](#A07-04) · [A08-03](#A08-03) · [A13-02](#A13-02) · [A14-05](#A14-05) · [B05-07](#B05-07) · [B08-03](#B08-03) · [B12-05](#B12-05) · [B15-04](#B15-04) · [B17-07](#B17-07) · [B20-03](#B20-03) · [B20-06](#B20-06) · [C03-03](#C03-03) · [C04-03](#C04-03) · [C05-03](#C05-03) · [C08-01](#C08-01) · [C11-01](#C11-01) · [C11-06](#C11-06) · [C17-01](#C17-01) · [C17-02](#C17-02) · [C17-04](#C17-04) · [C17-05](#C17-05) · [C20-08](#C20-08) · [C20-14](#C20-14) · [C20-15](#C20-15) · [C21-01](#C21-01) · [C21-05](#C21-05) · [C23-18](#C23-18) · [D01-07](#D01-07) · [D01-08](#D01-08) · [D01-16](#D01-16) · [D03-02](#D03-02) · [D04-03](#D04-03) · [D05-09](#D05-09) · [D05-11](#D05-11) · [D06-01](#D06-01) · [D06-03](#D06-03) · [D08-11](#D08-11) · [D08-15](#D08-15) · [D09-03](#D09-03) · [E01-03](#E01-03) · [E01-19](#E01-19) · [E02-02](#E02-02) · [E02-03](#E02-03) · [E02-04](#E02-04) · [E02-05](#E02-05) · [E02-06](#E02-06) · [E02-07](#E02-07) · [E03-02](#E03-02) · [E03-03](#E03-03) · [E03-04](#E03-04) · [E03-05](#E03-05) · [E03-06](#E03-06) · [E03-07](#E03-07) · [E03-09](#E03-09) · [E04-16](#E04-16) · [E04-21](#E04-21) · [F03-13](#F03-13) · [F04-07](#F04-07) · [F07-04](#F07-04) · [F07-06](#F07-06) · [F08-06](#F08-06)

- **Partial**  [A12-04](#A12-04) · [D09-26](#D09-26) · [E02-11](#E02-11) · [F03-14](#F03-14)

- **Implemented**  [C08-06](#C08-06) · [C08-10](#C08-10) · [C24-01](#C24-01) · [C24-02](#C24-02) · [C24-04](#C24-04) · [C24-06](#C24-06) · [E04-18](#E04-18) · [F06-09](#F06-09)

- **Proposal**  [D07-03](#D07-03)

- **Refuted**  [A07-01](#A07-01) · [D02-01](#D02-01) · [D02-02](#D02-02) · [D08-18](#D08-18) · [D09-31](#D09-31) · [E02-10](#E02-10) · [E02-15](#E02-15) · [E03-01](#E03-01) · [E03-08](#E03-08)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M10"></a>
### M10 · Personal workspace, HUD, viewport layouts and history

**Native models**  workspace, navigation, representation, observation

**Ownership and relationships**  Proposed private HUD per user and project. Keep pane identities, split ratios, active pane, pins and visit trails in personal history. Recall would append a layout event without restoring rights. Back would affect one trail.

**Law or refusal**  T-040 showed four subjects together for one user on fixed data. T-025 scripted profile restarts. Harbour’s live Writer trial matched history digests with zero, one and three readers under one local grant. Concurrent private HUDs over live instances remain untested.

**Proposed test**  Compare Original and Faster for one subject in two panes, then bind two live instances. With a second user present, close a pane and recall the layout. Check ratios, separate trials and trails, no inherited pins and unchanged owner events.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:942](../../../../build_tenants/main/studies/self-build/02-model/models.json#L942) · [build\_tenants/main/studies/self-build/02-model/models.json:956](../../../../build_tenants/main/studies/self-build/02-model/models.json#L956) · [specification/PRODUCT.md:55](../../../../specification/PRODUCT.md#L55) · [build\_tenants/main/design/DESIGN.md:43](../../../../build_tenants/main/design/DESIGN.md#L43) · [build\_tenants/main/studies/viewport-history/README.md:47](../../../../build_tenants/main/studies/viewport-history/README.md#L47) · [build\_tenants/main/studies/viewport-history/README.md:62](../../../../build_tenants/main/studies/viewport-history/README.md#L62) · [build\_tenants/main/studies/viewport-history/evidence/README.md:19](../../../../build_tenants/main/studies/viewport-history/evidence/README.md#L19) · [build\_tenants/main/studies/viewport-history/history.test.mjs:177](../../../../build_tenants/main/studies/viewport-history/history.test.mjs#L177) · [specification/PRODUCT.md:35](../../../../specification/PRODUCT.md#L35) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1015](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1015) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1043](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1043) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1059](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1059) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1087](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1087) · [build\_tenants/main/studies/viewport-history/evidence/delivered/browser.json:1118](../../../../build_tenants/main/studies/viewport-history/evidence/delivered/browser.json#L1118) · [build\_tenants/main/studies/world-canvas/trial/README.md:70](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L70) · [build\_tenants/main/studies/viewport-history/README.md:11](../../../../build_tenants/main/studies/viewport-history/README.md#L11) · [build\_tenants/main/studies/viewport-history/README.md:12](../../../../build_tenants/main/studies/viewport-history/README.md#L12) · [.ai-workspace/sprints/SPRINT-040-viewport-history.md:14](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md#L14) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:103](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L103) · [build\_tenants/main/studies/world-canvas/trial/README.md:72](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L72) · [build\_tenants/main/studies/world-canvas/trial/README.md:78](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L78) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:92](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L92) · [build\_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json:97](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L97) · [build\_tenants/main/studies/world-canvas/trial/README.md:80](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L80)

**202 linked rows**  159 observed · 11 partial · 10 implemented · 7 proposal · 15 refuted

- **Observed**  [A02-11](#A02-11) · [A03-02](#A03-02) · [A03-03](#A03-03) · [A03-05](#A03-05) · [A03-07](#A03-07) · [A04-06](#A04-06) · [A06-02](#A06-02) · [A06-07](#A06-07) · [A08-03](#A08-03) · [A09-01](#A09-01) · [A10-01](#A10-01) · [A10-02](#A10-02) · [A10-03](#A10-03) · [A10-04](#A10-04) · [A12-03](#A12-03) · [A13-03](#A13-03) · [A19-03](#A19-03) · [A19-06](#A19-06) · [B02-05](#B02-05) · [B02-06](#B02-06) · [B03-02](#B03-02) · [B03-05](#B03-05) · [B03-07](#B03-07) · [B04-01](#B04-01) · [B04-03](#B04-03) · [B05-01](#B05-01) · [B05-04](#B05-04) · [B05-07](#B05-07) · [B07-06](#B07-06) · [B08-03](#B08-03) · [B09-01](#B09-01) · [B12-07](#B12-07) · [B13-01](#B13-01) · [B13-03](#B13-03) · [B13-04](#B13-04) · [B13-05](#B13-05) · [B13-07](#B13-07) · [B13-08](#B13-08) · [B15-02](#B15-02) · [B15-04](#B15-04) · [B15-07](#B15-07) · [B17-01](#B17-01) · [B17-02](#B17-02) · [B17-03](#B17-03) · [B17-04](#B17-04) · [B17-05](#B17-05) · [B17-06](#B17-06) · [B17-07](#B17-07) · [B17-08](#B17-08) · [B18-01](#B18-01) · [B18-02](#B18-02) · [B18-03](#B18-03) · [B18-04](#B18-04) · [B18-06](#B18-06) · [B19-01](#B19-01) · [B19-03](#B19-03) · [B19-04](#B19-04) · [B20-01](#B20-01) · [B20-02](#B20-02) · [B20-03](#B20-03) · [B20-04](#B20-04) · [B20-05](#B20-05) · [B20-06](#B20-06) · [B20-07](#B20-07) · [C02-08](#C02-08) · [C03-02](#C03-02) · [C03-07](#C03-07) · [C05-03](#C05-03) · [C06-04](#C06-04) · [C07-10](#C07-10) · [C08-05](#C08-05) · [C08-12](#C08-12) · [C16-01](#C16-01) · [C16-03](#C16-03) · [C16-04](#C16-04) · [C20-05](#C20-05) · [C20-10](#C20-10) · [C20-11](#C20-11) · [C20-15](#C20-15) · [C21-02](#C21-02) · [C21-03](#C21-03) · [C21-04](#C21-04) · [C21-05](#C21-05) · [C22-05](#C22-05) · [C22-08](#C22-08) · [C23-17](#C23-17) · [C23-20](#C23-20) · [D01-09](#D01-09) · [D01-11](#D01-11) · [D01-16](#D01-16) · [D04-05](#D04-05) · [D05-07](#D05-07) · [D05-08](#D05-08) · [D05-09](#D05-09) · [D08-10](#D08-10) · [D08-16](#D08-16) · [D08-24](#D08-24) · [D09-07](#D09-07) · [D09-21](#D09-21) · [E01-13](#E01-13) · [E01-14](#E01-14) · [E01-17](#E01-17) · [E02-05](#E02-05) · [E02-06](#E02-06) · [E02-08](#E02-08) · [E02-09](#E02-09) · [E02-14](#E02-14) · [E02-16](#E02-16) · [E02-19](#E02-19) · [E02-20](#E02-20) · [E02-21](#E02-21) · [E02-22](#E02-22) · [E03-07](#E03-07) · [E03-10](#E03-10) · [E03-13](#E03-13) · [E03-14](#E03-14) · [E03-15](#E03-15) · [E03-16](#E03-16) · [E03-17](#E03-17) · [E03-18](#E03-18) · [E03-19](#E03-19) · [E03-20](#E03-20) · [E03-21](#E03-21) · [E04-01](#E04-01) · [E04-03](#E04-03) · [E04-05](#E04-05) · [E04-06](#E04-06) · [E04-07](#E04-07) · [E04-08](#E04-08) · [E04-09](#E04-09) · [E04-10](#E04-10) · [E04-13](#E04-13) · [E04-20](#E04-20) · [E04-21](#E04-21) · [E04-23](#E04-23) · [E04-24](#E04-24) · [E04-25](#E04-25) · [E04-26](#E04-26) · [E04-27](#E04-27) · [E04-28](#E04-28) · [E04-29](#E04-29) · [E04-32](#E04-32) · [E04-33](#E04-33) · [E04-34](#E04-34) · [E04-35](#E04-35) · [E04-39](#E04-39) · [E04-41](#E04-41) · [F02-01](#F02-01) · [F02-05](#F02-05) · [F03-07](#F03-07) · [F03-16](#F03-16) · [F04-04](#F04-04) · [F04-09](#F04-09) · [F05-02](#F05-02) · [F05-06](#F05-06) · [F07-04](#F07-04) · [F07-05](#F07-05) · [F07-09](#F07-09) · [F07-11](#F07-11)

- **Partial**  [A02-10](#A02-10) · [A12-04](#A12-04) · [B15-03](#B15-03) · [D08-23](#D08-23) · [D09-26](#D09-26) · [D09-30](#D09-30) · [E03-22](#E03-22) · [E03-23](#E03-23) · [E04-37](#E04-37) · [E04-42](#E04-42) · [F01-10](#F01-10)

- **Implemented**  [C08-06](#C08-06) · [C08-07](#C08-07) · [C24-03](#C24-03) · [C24-04](#C24-04) · [D01-12](#D01-12) · [E04-11](#E04-11) · [E04-18](#E04-18) · [E04-30](#E04-30) · [F04-02](#F04-02) · [F08-05](#F08-05)

- **Proposal**  [C24-12](#C24-12) · [D07-01](#D07-01) · [D07-02](#D07-02) · [E04-22](#E04-22) · [E04-43](#E04-43) · [F06-11](#F06-11) · [F08-04](#F08-04)

- **Refuted**  [B03-01](#B03-01) · [C05-04](#C05-04) · [D08-19](#D08-19) · [D08-22](#D08-22) · [E01-12](#E01-12) · [E02-17](#E02-17) · [E02-18](#E02-18) · [E04-04](#E04-04) · [E04-12](#E04-12) · [E04-31](#E04-31) · [E04-36](#E04-36) · [E04-38](#E04-38) · [E04-40](#E04-40) · [F02-04](#F02-04) · [F07-15](#F07-15)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M11"></a>
### M11 · Interaction, actions, authority and delegation

**Native models**  agency, software, apps

**Ownership and relationships**  The responsible owner binds issuer, actor, session, action, exact target, scope, expiry and revocation. A request carries its own identity, evidence of outcome and any outstanding duties.

**Law or refusal**  Delegation intersects limits. Require current permission at effect. A synthetic grant cannot authorise disclosure. The adopting owner must arrange independent examination, an impartial decision and a remedy deadline.

**Proposed test**  Permit one simulated Show for the cited visit. Change visit or withdraw before arrival. Reject the late move and preserve the trail. Withhold real history sharing while recourse is missing.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:1116](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1116) · [build\_tenants/main/studies/self-build/02-model/models.json:1130](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1130) · [specification/requirements/STDO\_4.md:40](../../../../specification/requirements/STDO_4.md#L40) · [specification/requirements/STDO\_4.md:51](../../../../specification/requirements/STDO_4.md#L51) · [specification/requirements/UX.md:28](../../../../specification/requirements/UX.md#L28) · [specification/requirements/UX.md:39](../../../../specification/requirements/UX.md#L39) · [build\_tenants/main/code/executive/sidecar/protocol.ts:68](../../../../build_tenants/main/code/executive/sidecar/protocol.ts#L68) · [build\_tenants/main/studies/self-build/03-calculus/README.md:41](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L41) · [build\_tenants/main/studies/self-build/03-calculus/README.md:45](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L45) · [build\_tenants/main/studies/self-build/03-calculus/project-checks.mjs:135](../../../../build_tenants/main/studies/self-build/03-calculus/project-checks.mjs#L135)

**163 linked rows**  120 observed · 8 partial · 7 implemented · 11 proposal · 17 refuted

- **Observed**  [A01-02](#A01-02) · [A01-03](#A01-03) · [A01-06](#A01-06) · [A02-05](#A02-05) · [A02-06](#A02-06) · [A03-08](#A03-08) · [A04-02](#A04-02) · [A04-05](#A04-05) · [A06-03](#A06-03) · [A06-05](#A06-05) · [A06-06](#A06-06) · [A06-09](#A06-09) · [A10-02](#A10-02) · [A10-03](#A10-03) · [A14-06](#A14-06) · [A15-05](#A15-05) · [A17-05](#A17-05) · [A17-08](#A17-08) · [A18-04](#A18-04) · [B01-01](#B01-01) · [B01-03](#B01-03) · [B01-05](#B01-05) · [B01-06](#B01-06) · [B01-07](#B01-07) · [B02-03](#B02-03) · [B02-05](#B02-05) · [B04-03](#B04-03) · [B06-02](#B06-02) · [B10-03](#B10-03) · [B10-04](#B10-04) · [B12-03](#B12-03) · [B12-04](#B12-04) · [B12-06](#B12-06) · [B13-04](#B13-04) · [B13-07](#B13-07) · [B14-01](#B14-01) · [B14-04](#B14-04) · [B14-05](#B14-05) · [B15-06](#B15-06) · [B16-03](#B16-03) · [B16-04](#B16-04) · [B17-03](#B17-03) · [B19-03](#B19-03) · [B19-05](#B19-05) · [B20-05](#B20-05) · [B20-07](#B20-07) · [C01-02](#C01-02) · [C02-03](#C02-03) · [C02-05](#C02-05) · [C02-08](#C02-08) · [C03-07](#C03-07) · [C05-02](#C05-02) · [C05-06](#C05-06) · [C06-02](#C06-02) · [C07-06](#C07-06) · [C07-10](#C07-10) · [C08-03](#C08-03) · [C08-12](#C08-12) · [C10-04](#C10-04) · [C12-03](#C12-03) · [C15-01](#C15-01) · [C16-04](#C16-04) · [C18-12](#C18-12) · [C19-05](#C19-05) · [C20-04](#C20-04) · [C20-09](#C20-09) · [C20-11](#C20-11) · [C21-04](#C21-04) · [C22-04](#C22-04) · [C22-06](#C22-06) · [C23-09](#C23-09) · [C23-10](#C23-10) · [C23-13](#C23-13) · [C23-19](#C23-19) · [C23-20](#C23-20) · [C23-21](#C23-21) · [D04-04](#D04-04) · [D05-02](#D05-02) · [D05-04](#D05-04) · [D05-10](#D05-10) · [D09-09](#D09-09) · [D09-17](#D09-17) · [D09-20](#D09-20) · [D09-28](#D09-28) · [E01-08](#E01-08) · [E01-11](#E01-11) · [E01-22](#E01-22) · [E02-08](#E02-08) · [E02-21](#E02-21) · [E03-09](#E03-09) · [E03-18](#E03-18) · [E03-20](#E03-20) · [E04-06](#E04-06) · [E04-10](#E04-10) · [E04-13](#E04-13) · [E04-41](#E04-41) · [F02-02](#F02-02) · [F02-05](#F02-05) · [F03-11](#F03-11) · [F04-05](#F04-05) · [F04-19](#F04-19) · [F04-20](#F04-20) · [F05-01](#F05-01) · [F05-02](#F05-02) · [F05-05](#F05-05) · [F05-06](#F05-06) · [F05-08](#F05-08) · [F05-09](#F05-09) · [F05-10](#F05-10) · [F05-12](#F05-12) · [F05-13](#F05-13) · [F05-16](#F05-16) · [F06-04](#F06-04) · [F06-05](#F06-05) · [F06-08](#F06-08) · [F07-01](#F07-01) · [F07-02](#F07-02) · [F07-10](#F07-10) · [F07-13](#F07-13) · [F07-14](#F07-14)

- **Partial**  [A01-01](#A01-01) · [A01-05](#A01-05) · [A05-09](#A05-09) · [E03-23](#E03-23) · [E04-42](#E04-42) · [F01-11](#F01-11) · [F05-04](#F05-04) · [F05-15](#F05-15)

- **Implemented**  [B16-05](#B16-05) · [C08-11](#C08-11) · [C24-07](#C24-07) · [E04-11](#E04-11) · [E04-30](#E04-30) · [F01-09](#F01-09) · [F06-09](#F06-09)

- **Proposal**  [A06-11](#A06-11) · [A06-12](#A06-12) · [B09-05](#B09-05) · [B10-02](#B10-02) · [B11-03](#B11-03) · [C23-22](#C23-22) · [C24-10](#C24-10) · [C24-13](#C24-13) · [D07-02](#D07-02) · [D07-04](#D07-04) · [E04-43](#E04-43)

- **Refuted**  [A01-04](#A01-04) · [A06-08](#A06-08) · [B10-01](#B10-01) · [C03-05](#C03-05) · [C19-06](#C19-06) · [E01-01](#E01-01) · [E01-10](#E01-10) · [E02-17](#E02-17) · [E03-08](#E03-08) · [E04-02](#E04-02) · [E04-14](#E04-14) · [E04-40](#E04-40) · [F04-18](#F04-18) · [F05-07](#F05-07) · [F05-11](#F05-11) · [F05-14](#F05-14) · [F06-07](#F06-07)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M12"></a>
### M12 · Evolution, experiments, construction and implementation

**Native models**  evolution, implementation, multiverse, apps, software

**Ownership and relationships**  The change owner relates a frozen seed, observed gap, proposed requirement, reviewed mapping, build inputs and candidate to comparison results. Builder intake and acceptance have separate owners and records.

**Law or refusal**  A receipt establishes intake only. A successful regression suite still leaves unmeasured differences and owner decisions open.

**Proposed test**  Replay the Back comparison in seed, candidate, candidate, seed order. Check the binding and geometry separately. Reintroduce the first hint sizing and detect the 1.1875 px toolbar change.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:42](../../../../build_tenants/main/studies/self-build/02-model/models.json#L42) · [build\_tenants/main/studies/self-build/02-model/models.json:1166](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1166) · [build\_tenants/main/studies/self-build/02-model/models.json:1180](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1180) · [specification/PRODUCT.md:97](../../../../specification/PRODUCT.md#L97) · [build\_tenants/main/studies/self-build/README.md:31](../../../../build_tenants/main/studies/self-build/README.md#L31) · [build\_tenants/main/studies/self-build/README.md:33](../../../../build_tenants/main/studies/self-build/README.md#L33) · [build\_tenants/main/studies/self-build/README.md:35](../../../../build_tenants/main/studies/self-build/README.md#L35) · [build\_tenants/main/studies/self-build/README.md:39](../../../../build_tenants/main/studies/self-build/README.md#L39)

**72 linked rows**  56 observed · 7 partial · 1 proposal · 8 refuted

- **Observed**  [A01-06](#A01-06) · [A14-02](#A14-02) · [A14-07](#A14-07) · [A15-01](#A15-01) · [A15-03](#A15-03) · [A18-08](#A18-08) · [B01-01](#B01-01) · [B02-01](#B02-01) · [B02-07](#B02-07) · [B07-01](#B07-01) · [B10-05](#B10-05) · [B16-01](#B16-01) · [B18-07](#B18-07) · [C01-04](#C01-04) · [C02-02](#C02-02) · [C04-02](#C04-02) · [C04-03](#C04-03) · [C04-05](#C04-05) · [C10-03](#C10-03) · [C10-04](#C10-04) · [C10-06](#C10-06) · [C18-13](#C18-13) · [C19-07](#C19-07) · [C23-11](#C23-11) · [C23-12](#C23-12) · [D08-02](#D08-02) · [D08-17](#D08-17) · [D09-01](#D09-01) · [D09-09](#D09-09) · [D09-19](#D09-19) · [D09-23](#D09-23) · [D09-27](#D09-27) · [D09-32](#D09-32) · [E01-20](#E01-20) · [E01-24](#E01-24) · [E02-23](#E02-23) · [E03-25](#E03-25) · [E04-44](#E04-44) · [F01-01](#F01-01) · [F01-02](#F01-02) · [F01-04](#F01-04) · [F01-05](#F01-05) · [F01-12](#F01-12) · [F02-06](#F02-06) · [F03-01](#F03-01) · [F04-03](#F04-03) · [F06-01](#F06-01) · [F06-03](#F06-03) · [F06-05](#F06-05) · [F06-06](#F06-06) · [F06-10](#F06-10) · [F07-01](#F07-01) · [F07-07](#F07-07) · [F07-08](#F07-08) · [F08-01](#F08-01) · [F08-03](#F08-03)

- **Partial**  [A01-01](#A01-01) · [A05-10](#A05-10) · [A15-02](#A15-02) · [C10-07](#C10-07) · [D09-22](#D09-22) · [D09-24](#D09-24) · [F01-03](#F01-03)

- **Proposal**  [C23-22](#C23-22)

- **Refuted**  [A01-04](#A01-04) · [A15-06](#A15-06) · [C10-01](#C10-01) · [C18-01](#C18-01) · [C19-01](#C19-01) · [C20-13](#C20-13) · [D08-20](#D08-20) · [F07-03](#F07-03)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="M13"></a>
### M13 · Concrete domain models and fixtures

**Native models**  modelling, computation, runtime, observation

**Ownership and relationships**  Domain owners supply rules, units, clocks and expected readings. Three comparisons used one lab receiver with a closed machine set and no effects. The 17 crates were literal data. No new machine binding was demonstrated.

**Law or refusal**  General transfer is indeterminate. Projects refused compare at tick zero. G7 refused meter controls. In the five-subject substitute, clock changes worked but meter answers and Inspect failed. The first navigation review falsified the overall claim. The browser test still confirmed exact return on the pinned page.

**Proposed test**  Test the comparison protocol on an independently supplied machine and unfamiliar clock. Withhold its mapping and swap a citation across visits. Check for refusal without borrowed answers or commands, then supply the mapping and verify local meanings.

**Sources**  [build\_tenants/main/studies/self-build/02-model/models.json:1036](../../../../build_tenants/main/studies/self-build/02-model/models.json#L1036) · [specification/PRODUCT.md:16](../../../../specification/PRODUCT.md#L16) · [specification/PRODUCT.md:111](../../../../specification/PRODUCT.md#L111) · [build\_tenants/main/studies/self-build/03-calculus/recipes.ts:11](../../../../build_tenants/main/studies/self-build/03-calculus/recipes.ts#L11) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:79](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L79) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:164](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L164) · [build\_tenants/main/studies/self-build/03-calculus/README.md:57](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L57) · [build\_tenants/main/studies/one-world/README.md:40](../../../../build_tenants/main/studies/one-world/README.md#L40) · [build\_tenants/main/studies/navigation-calculus-5/domains.mjs:5](../../../../build_tenants/main/studies/navigation-calculus-5/domains.mjs#L5) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:28](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L28) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:39](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L39) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:165](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L165) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:14](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L14) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:16](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L16) · [build\_tenants/main/studies/self-build/reviews/qa3/review.md:17](../../../../build_tenants/main/studies/self-build/reviews/qa3/review.md#L17) · [build\_tenants/main/studies/self-build/04-effects/check.mjs:56](../../../../build_tenants/main/studies/self-build/04-effects/check.mjs#L56) · [build\_tenants/main/studies/self-build/04-effects/README.md:36](../../../../build_tenants/main/studies/self-build/04-effects/README.md#L36) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:5](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L5) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:53](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L53) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:55](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L55) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:57](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L57) · [.ai-workspace/comments/claude/20261228T053712\_REVIEW\_navigation-calculus.md:58](../../../../.ai-workspace/comments/claude/20261228T053712_REVIEW_navigation-calculus.md#L58) · [build\_tenants/main/studies/self-build/03-calculus/RETURN.md:66](../../../../build_tenants/main/studies/self-build/03-calculus/RETURN.md#L66)

**71 linked rows**  61 observed · 4 partial · 4 implemented · 2 proposal

- **Observed**  [A02-01](#A02-01) · [A02-03](#A02-03) · [A02-04](#A02-04) · [A05-03](#A05-03) · [A05-04](#A05-04) · [A16-04](#A16-04) · [A17-01](#A17-01) · [A17-02](#A17-02) · [A17-03](#A17-03) · [A17-04](#A17-04) · [A17-05](#A17-05) · [A17-06](#A17-06) · [A17-07](#A17-07) · [A17-08](#A17-08) · [A18-01](#A18-01) · [A18-02](#A18-02) · [A18-03](#A18-03) · [A18-04](#A18-04) · [A18-05](#A18-05) · [A18-06](#A18-06) · [A19-04](#A19-04) · [A19-07](#A19-07) · [B03-06](#B03-06) · [B14-03](#B14-03) · [B17-02](#B17-02) · [C02-01](#C02-01) · [C02-04](#C02-04) · [C02-06](#C02-06) · [C04-02](#C04-02) · [C06-03](#C06-03) · [C09-02](#C09-02) · [C13-06](#C13-06) · [C18-10](#C18-10) · [C18-11](#C18-11) · [C19-09](#C19-09) · [C23-04](#C23-04) · [C23-05](#C23-05) · [C23-06](#C23-06) · [C23-07](#C23-07) · [C23-08](#C23-08) · [D01-04](#D01-04) · [D01-14](#D01-14) · [D03-01](#D03-01) · [D05-01](#D05-01) · [D08-02](#D08-02) · [D08-03](#D08-03) · [D08-04](#D08-04) · [D08-05](#D08-05) · [D08-06](#D08-06) · [D08-07](#D08-07) · [D08-08](#D08-08) · [D08-12](#D08-12) · [D09-10](#D09-10) · [D09-11](#D09-11) · [D09-12](#D09-12) · [D09-27](#D09-27) · [D09-28](#D09-28) · [D09-29](#D09-29) · [F04-11](#F04-11) · [F04-12](#F04-12) · [F04-14](#F04-14)

- **Partial**  [C07-05](#C07-05) · [D09-24](#D09-24) · [F01-07](#F01-07) · [F04-17](#F04-17)

- **Implemented**  [C24-05](#C24-05) · [C24-06](#C24-06) · [C24-07](#C24-07) · [F01-08](#F01-08)

- **Proposal**  [B09-04](#B09-04) · [C24-11](#C24-11)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="patterns"></a>
## Computational patterns register

The groupings and tests are proposals for discussion. A tag records relevance, including counterevidence. It confers no adoption or qualification.

| Entry | Standing | Rows | Evidence |
|---|---|---:|---|
| [P01 · Resolve, pin and validate](#P01) | composition | 121 | 108 observed · 6 partial · 1 implemented · 2 proposal · 4 refuted |
| [P02 · Compose and bind](#P02) | composition | 69 | 53 observed · 4 partial · 3 implemented · 4 proposal · 5 refuted |
| [P03 · Traverse, refine and follow](#P03) | composition | 74 | 61 observed · 3 partial · 5 implemented · 2 proposal · 3 refuted |
| [P04 · Map, filter and fold](#P04) | reuse | 44 | 39 observed · 1 partial · 2 implemented · 2 proposal |
| [P05 · Typed message, update and view](#P05) | reuse | 54 | 46 observed · 3 implemented · 1 proposal · 4 refuted |
| [P06 · Sequence, choice and queue](#P06) | reuse | 45 | 40 observed · 1 implemented · 3 proposal · 1 refuted |
| [P07 · Control effects, commands and subscriptions](#P07) | reuse | 60 | 50 observed · 1 partial · 3 implemented · 3 proposal · 3 refuted |
| [P08 · Record events, fold and replay](#P08) | composition | 55 | 45 observed · 4 implemented · 3 proposal · 3 refuted |
| [P09 · Project permitted observation at cutoff](#P09) | candidate | 49 | 43 observed · 1 partial · 1 implemented · 4 proposal |
| [P10 · Branch and simulate](#P10) | composition | 34 | 28 observed · 1 partial · 2 implemented · 3 proposal |
| [P11 · Compare and evaluate evidence](#P11) | composition | 176 | 125 observed · 16 partial · 2 implemented · 8 proposal · 25 refuted |
| [P12 · Place, transform and handle gestures](#P12) | composition | 57 | 51 observed · 2 partial · 2 implemented · 2 refuted |
| [P13 · Render layers and aggregate](#P13) | composition | 73 | 54 observed · 4 partial · 7 implemented · 8 refuted |
| [P14 · Capture, return and restore](#P14) | reuse | 159 | 135 observed · 6 partial · 3 implemented · 5 proposal · 10 refuted |
| [P15 · Split, link and compose independent views](#P15) | candidate | 18 | 13 observed · 1 partial · 4 proposal |
| [P16 · Persist, reload and migrate](#P16) | composition | 103 | 84 observed · 8 partial · 1 implemented · 1 proposal · 9 refuted |
| [P17 · Propose, derive, build and verify a successor](#P17) | composition | 24 | 22 observed · 1 proposal · 1 refuted |
| [P18 · Schedule computation within resource limits](#P18) | candidate | 5 | 4 observed · 1 partial |
| [P19 · Isolate, refuse and reconcile](#P19) | composition | 253 | 217 observed · 8 partial · 5 implemented · 6 proposal · 17 refuted |

<a id="P01"></a>
### P01 · Resolve, pin and validate

**Standing**  composition

**Basis and open work**  Configuration proposes shared resolution and validation. Projects adds membership, content stamps and item lookup. A selector alone cannot establish an exact pin.

**Computation**  Requested reference × project members and catalogue → exact item or recovery reason, unchanged project, no commands.

**Law or refusal**  Report outside membership, absent model, conflicting copy and missing item separately. Never substitute the latest revision.

**Proposed test**  Resolve the recovery link, then withhold its model and expect import. Offer altered content under the same ID and revision and expect conflict instead.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:21](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L21) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:57](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L57) · [build\_tenants/main/code/projects/state.ts:38](../../../../build_tenants/main/code/projects/state.ts#L38) · [build\_tenants/main/studies/self-build/02-model/models.json:658](../../../../build_tenants/main/studies/self-build/02-model/models.json#L658) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:43](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L43)

**121 linked rows**  108 observed · 6 partial · 1 implemented · 2 proposal · 4 refuted

- **Observed**  [A02-08](#A02-08) · [A03-04](#A03-04) · [A03-08](#A03-08) · [A05-05](#A05-05) · [A05-08](#A05-08) · [A07-05](#A07-05) · [A08-01](#A08-01) · [A08-02](#A08-02) · [A09-03](#A09-03) · [A10-01](#A10-01) · [A11-03](#A11-03) · [A11-04](#A11-04) · [A11-05](#A11-05) · [A13-01](#A13-01) · [A14-02](#A14-02) · [A14-03](#A14-03) · [A15-01](#A15-01) · [A15-03](#A15-03) · [A15-04](#A15-04) · [A15-05](#A15-05) · [A16-06](#A16-06) · [A18-08](#A18-08) · [A19-01](#A19-01) · [A19-05](#A19-05) · [B01-02](#B01-02) · [B01-04](#B01-04) · [B01-05](#B01-05) · [B01-08](#B01-08) · [B02-04](#B02-04) · [B03-04](#B03-04) · [B04-02](#B04-02) · [B05-01](#B05-01) · [B05-03](#B05-03) · [B06-03](#B06-03) · [B12-09](#B12-09) · [B13-08](#B13-08) · [B14-05](#B14-05) · [B15-01](#B15-01) · [B15-02](#B15-02) · [B15-06](#B15-06) · [B17-05](#B17-05) · [B18-01](#B18-01) · [B18-05](#B18-05) · [B18-07](#B18-07) · [B19-02](#B19-02) · [C01-01](#C01-01) · [C02-09](#C02-09) · [C03-01](#C03-01) · [C04-02](#C04-02) · [C04-04](#C04-04) · [C10-02](#C10-02) · [C10-03](#C10-03) · [C10-05](#C10-05) · [C11-02](#C11-02) · [C12-01](#C12-01) · [C12-04](#C12-04) · [C12-05](#C12-05) · [C12-06](#C12-06) · [C18-02](#C18-02) · [C18-04](#C18-04) · [C22-06](#C22-06) · [C23-01](#C23-01) · [C23-02](#C23-02) · [C23-09](#C23-09) · [C23-13](#C23-13) · [C23-14](#C23-14) · [C23-19](#C23-19) · [D01-06](#D01-06) · [D04-01](#D04-01) · [D05-10](#D05-10) · [D06-04](#D06-04) · [D08-03](#D08-03) · [D08-14](#D08-14) · [D09-10](#D09-10) · [D09-12](#D09-12) · [D09-14](#D09-14) · [D09-16](#D09-16) · [D09-20](#D09-20) · [D09-32](#D09-32) · [E01-21](#E01-21) · [E02-22](#E02-22) · [E03-11](#E03-11) · [E04-15](#E04-15) · [E04-34](#E04-34) · [E04-35](#E04-35) · [F01-01](#F01-01) · [F01-02](#F01-02) · [F01-04](#F01-04) · [F01-12](#F01-12) · [F02-06](#F02-06) · [F03-03](#F03-03) · [F03-04](#F03-04) · [F03-05](#F03-05) · [F03-06](#F03-06) · [F03-10](#F03-10) · [F04-03](#F04-03) · [F04-06](#F04-06) · [F04-10](#F04-10) · [F04-19](#F04-19) · [F05-03](#F05-03) · [F05-08](#F05-08) · [F05-16](#F05-16) · [F06-02](#F06-02) · [F06-10](#F06-10) · [F07-01](#F07-01) · [F07-02](#F07-02) · [F07-16](#F07-16) · [F08-02](#F08-02)

- **Partial**  [A01-01](#A01-01) · [A15-02](#A15-02) · [B07-05](#B07-05) · [D08-23](#D08-23) · [F01-11](#F01-11) · [F03-14](#F03-14)

- **Implemented**  [F04-02](#F04-02)

- **Proposal**  [B10-02](#B10-02) · [C24-08](#C24-08)

- **Refuted**  [A01-04](#A01-04) · [C07-08](#C07-08) · [D08-21](#D08-21) · [D09-25](#D09-25)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P02"></a>
### P02 · Compose and bind

**Standing**  composition

**Basis and open work**  Configuration and Sequence can select and connect operations. STDO owns common composition constraints. Source models define ports and units. The consuming composition must justify mappings, losses and shared work.

**Computation**  Operation pins and port mappings × draft graph → bound plan or specific gap, revised draft on success, no execution commands.

**Law or refusal**  Preserve inherited constraints, occurrence identity and required authority. Binding one source twice need not evaluate it twice.

**Proposed test**  Feed two oil calculations from one energy result and count one energy step. Replace that source with throughput and require rejection. Moving an unwired meter must change neither result.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:9](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L9) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:40](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L40) · [specification/requirements/STDO\_4.md:9](../../../../specification/requirements/STDO_4.md#L9) · [specification/PRODUCT.md:113](../../../../specification/PRODUCT.md#L113) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:28](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L28) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:40](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L40)

**69 linked rows**  53 observed · 4 partial · 3 implemented · 4 proposal · 5 refuted

- **Observed**  [A02-01](#A02-01) · [A02-02](#A02-02) · [A04-01](#A04-01) · [A04-02](#A04-02) · [A04-06](#A04-06) · [A05-03](#A05-03) · [A05-04](#A05-04) · [A05-07](#A05-07) · [A06-01](#A06-01) · [A07-07](#A07-07) · [A16-03](#A16-03) · [A16-05](#A16-05) · [A17-03](#A17-03) · [A17-08](#A17-08) · [A18-01](#A18-01) · [A18-02](#A18-02) · [A19-01](#A19-01) · [A19-02](#A19-02) · [A19-07](#A19-07) · [B01-01](#B01-01) · [B02-02](#B02-02) · [B05-02](#B05-02) · [B06-01](#B06-01) · [B07-02](#B07-02) · [B19-01](#B19-01) · [C04-04](#C04-04) · [C07-01](#C07-01) · [C07-02](#C07-02) · [C11-05](#C11-05) · [C12-02](#C12-02) · [C12-03](#C12-03) · [C18-06](#C18-06) · [C23-02](#C23-02) · [D01-02](#D01-02) · [D01-03](#D01-03) · [D01-04](#D01-04) · [D01-05](#D01-05) · [D01-13](#D01-13) · [D01-14](#D01-14) · [D01-17](#D01-17) · [D08-01](#D08-01) · [D08-04](#D08-04) · [D09-01](#D09-01) · [D09-14](#D09-14) · [D09-19](#D09-19) · [D09-27](#D09-27) · [F03-01](#F03-01) · [F03-06](#F03-06) · [F03-15](#F03-15) · [F04-15](#F04-15) · [F06-01](#F06-01) · [F06-05](#F06-05) · [F08-01](#F08-01)

- **Partial**  [D09-24](#D09-24) · [D09-33](#D09-33) · [F01-11](#F01-11) · [F05-04](#F05-04)

- **Implemented**  [C08-11](#C08-11) · [F01-08](#F01-08) · [F06-09](#F06-09)

- **Proposal**  [C24-08](#C24-08) · [C24-10](#C24-10) · [C24-11](#C24-11) · [D07-01](#D07-01)

- **Refuted**  [A07-01](#A07-01) · [C09-01](#C09-01) · [D01-01](#D01-01) · [D08-20](#D08-20) · [F04-18](#F04-18)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P03"></a>
### P03 · Traverse, refine and follow

**Standing**  composition

**Basis and open work**  Choice, Sequence and Return specialise typed Update. The source determines which edge, occurrence or refinement the selected subject can expose.

**Computation**  Selected occurrence and edge × authorised graph and pane visit → next visit or gap, origin pushed only on success, local focus request if needed.

**Law or refusal**  Follow only a permitted edge from this selection to this target. A nearby event cannot supply a missing producer.

**Proposed test**  Project Play returned along 54 static links. On the G7 history allow Follow from Valuation begins but withhold it at P\&L received. Require zero simulation commands in both routes.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:40](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L40) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:41](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L41) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:43](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L43) · [specification/PRODUCT.md:39](../../../../specification/PRODUCT.md#L39) · [build\_tenants/main/code/projects/state.ts:186](../../../../build_tenants/main/code/projects/state.ts#L186) · [build\_tenants/main/studies/project-play/README.md:17](../../../../build_tenants/main/studies/project-play/README.md#L17) · [build\_tenants/main/studies/project-play/README.md:39](../../../../build_tenants/main/studies/project-play/README.md#L39) · [build\_tenants/main/studies/project-play/README.md:41](../../../../build_tenants/main/studies/project-play/README.md#L41) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:55](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L55)

**74 linked rows**  61 observed · 3 partial · 5 implemented · 2 proposal · 3 refuted

- **Observed**  [A03-04](#A03-04) · [A03-05](#A03-05) · [A06-02](#A06-02) · [A06-03](#A06-03) · [A07-06](#A07-06) · [A11-03](#A11-03) · [A14-01](#A14-01) · [A14-02](#A14-02) · [A14-05](#A14-05) · [A16-01](#A16-01) · [A16-04](#A16-04) · [B04-02](#B04-02) · [B05-06](#B05-06) · [B07-03](#B07-03) · [B08-02](#B08-02) · [B12-02](#B12-02) · [B14-03](#B14-03) · [C03-01](#C03-01) · [C07-07](#C07-07) · [C08-05](#C08-05) · [C08-09](#C08-09) · [C09-03](#C09-03) · [C12-01](#C12-01) · [C14-02](#C14-02) · [C16-02](#C16-02) · [C17-03](#C17-03) · [C19-08](#C19-08) · [C19-10](#C19-10) · [C20-02](#C20-02) · [C20-07](#C20-07) · [C22-03](#C22-03) · [C22-07](#C22-07) · [C23-03](#C23-03) · [C23-16](#C23-16) · [D01-08](#D01-08) · [D04-06](#D04-06) · [D08-01](#D08-01) · [D08-02](#D08-02) · [D08-03](#D08-03) · [D08-04](#D08-04) · [D08-05](#D08-05) · [D08-06](#D08-06) · [D08-07](#D08-07) · [D08-08](#D08-08) · [D08-09](#D08-09) · [D08-15](#D08-15) · [D09-02](#D09-02) · [D09-15](#D09-15) · [E01-02](#E01-02) · [E01-16](#E01-16) · [E01-20](#E01-20) · [E01-23](#E01-23) · [E02-02](#E02-02) · [E02-07](#E02-07) · [E03-04](#E03-04) · [E03-16](#E03-16) · [F03-02](#F03-02) · [F03-03](#F03-03) · [F03-15](#F03-15) · [F04-06](#F04-06) · [F08-06](#F08-06)

- **Partial**  [B07-05](#B07-05) · [D09-22](#D09-22) · [F04-16](#F04-16)

- **Implemented**  [C24-01](#C24-01) · [C24-02](#C24-02) · [C24-05](#C24-05) · [E04-17](#E04-17) · [F01-09](#F01-09)

- **Proposal**  [A06-11](#A06-11) · [C24-12](#C24-12)

- **Refuted**  [C22-01](#C22-01) · [D08-21](#D08-21) · [E04-14](#E04-14)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P04"></a>
### P04 · Map, filter and fold

**Standing**  reuse

**Basis and open work**  The proposed map, filter and fold entries supply order, omission and reduction rules. The G7 owner supplies calculatePayable. The recipe interpreter carries state, stops and command batches through a finite fold.

**Computation**  Ordered inputs and typed functions × seed → ordered results or reduction, final accumulator, no external effects. A recipe fold also returns command batches in order.

**Law or refusal**  Preserve map cardinality and order. Justify every omission. Regroup only when state, stops and effects agree across the boundary.

**Proposed test**  Keep an unpriced confirmation as a gap. Filtering it breaks the batch. Split a recipe at revocation and reject any expansion that resumes the stopped suffix.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:22](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L22) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:23](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L23) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:24](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L24) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:34](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L34) · [build\_tenants/main/studies/self-build/03-calculus/README.md:28](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L28) · [build\_tenants/main/studies/self-build/03-calculus/calculus.ts:69](../../../../build_tenants/main/studies/self-build/03-calculus/calculus.ts#L69) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:82](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L82)

**44 linked rows**  39 observed · 1 partial · 2 implemented · 2 proposal

- **Observed**  [A02-03](#A02-03) · [A04-01](#A04-01) · [A16-02](#A16-02) · [A17-03](#A17-03) · [A17-04](#A17-04) · [A17-06](#A17-06) · [A17-07](#A17-07) · [A18-02](#A18-02) · [A18-03](#A18-03) · [A18-05](#A18-05) · [A18-06](#A18-06) · [B03-07](#B03-07) · [B04-03](#B04-03) · [B05-04](#B05-04) · [B05-06](#B05-06) · [B13-03](#B13-03) · [B13-04](#B13-04) · [B16-01](#B16-01) · [B20-05](#B20-05) · [C06-05](#C06-05) · [C07-03](#C07-03) · [C09-05](#C09-05) · [C11-06](#C11-06) · [C17-02](#C17-02) · [C22-03](#C22-03) · [C22-04](#C22-04) · [C23-04](#C23-04) · [C23-11](#C23-11) · [D01-02](#D01-02) · [D03-01](#D03-01) · [D03-02](#D03-02) · [D04-03](#D04-03) · [D06-01](#D06-01) · [D06-03](#D06-03) · [D08-14](#D08-14) · [D09-11](#D09-11) · [E02-06](#E02-06) · [E04-26](#E04-26) · [F04-04](#F04-04)

- **Partial**  [F04-17](#F04-17)

- **Implemented**  [C24-06](#C24-06) · [D04-08](#D04-08)

- **Proposal**  [B09-04](#B09-04) · [C24-09](#C24-09)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P05"></a>
### P05 · Typed message, update and view

**Standing**  reuse

**Basis and open work**  The proposed UX Msg, Update and View entry gives the pure transition. Projects supplies the visit state, message variants and host focus policy.

**Computation**  Typed message × current state → View of the result, updated state, ordered commands for the host.

**Law or refusal**  Render and update perform no I/O. Repeating the same input must reproduce the state and commands, including empty batches.

**Proposed test**  An enabled Back sends one message and requests focus once. The disabled control emits nothing. Inject raw Back on an empty trail and expect refusal without Save.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:30](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L30) · [build\_tenants/main/code/projects/state.ts:152](../../../../build_tenants/main/code/projects/state.ts#L152) · [build\_tenants/main/code/projects/state.ts:198](../../../../build_tenants/main/code/projects/state.ts#L198) · [build\_tenants/main/studies/self-build/03-calculus/README.md:5](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L5) · [build\_tenants/main/studies/self-build/03-calculus/README.md:59](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L59) · [build\_tenants/main/studies/self-build/03-calculus/witnesses.mjs:48](../../../../build_tenants/main/studies/self-build/03-calculus/witnesses.mjs#L48)

**54 linked rows**  46 observed · 3 implemented · 1 proposal · 4 refuted

- **Observed**  [A04-05](#A04-05) · [A05-01](#A05-01) · [A06-05](#A06-05) · [A10-02](#A10-02) · [A19-06](#A19-06) · [B01-03](#B01-03) · [B02-02](#B02-02) · [B02-03](#B02-03) · [B03-05](#B03-05) · [B04-03](#B04-03) · [B06-04](#B06-04) · [B07-04](#B07-04) · [B07-06](#B07-06) · [B11-02](#B11-02) · [B12-01](#B12-01) · [B13-05](#B13-05) · [B14-02](#B14-02) · [B15-04](#B15-04) · [B15-07](#B15-07) · [B16-02](#B16-02) · [B20-03](#B20-03) · [B20-07](#B20-07) · [C05-03](#C05-03) · [C07-06](#C07-06) · [C16-05](#C16-05) · [C17-04](#C17-04) · [C20-04](#C20-04) · [C21-02](#C21-02) · [D09-09](#D09-09) · [D09-17](#D09-17) · [E01-09](#E01-09) · [E01-13](#E01-13) · [E02-08](#E02-08) · [E02-16](#E02-16) · [E03-07](#E03-07) · [E04-06](#E04-06) · [F02-03](#F02-03) · [F03-02](#F03-02) · [F03-08](#F03-08) · [F05-01](#F05-01) · [F05-02](#F05-02) · [F06-04](#F06-04) · [F06-05](#F06-05) · [F06-08](#F06-08) · [F07-10](#F07-10) · [F07-13](#F07-13)

- **Implemented**  [E04-17](#E04-17) · [E04-18](#E04-18) · [E04-30](#E04-30)

- **Proposal**  [C24-13](#C24-13)

- **Refuted**  [D09-31](#D09-31) · [E01-10](#E01-10) · [E02-17](#E02-17) · [F06-07](#F06-07)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P06"></a>
### P06 · Sequence, choice and queue

**Standing**  reuse

**Basis and open work**  The UX proposal names all three. T-022 checked 56 inspection queues and both browsers restored a queue. The lab expanded Sequence and tested Choice but rejected Queue recipes. Queued action dispatch remains unproved.

**Computation**  Ordered inspections or chosen actions × plan and grants → next inspection, accepted prefix or stop. Proposed dispatch also requires a fresh authority check for each step.

**Law or refusal**  Bind receiver and revision when planning. Focus cannot retarget a queued step. Cancellation, stale premises, revocation or unresolved completion stop dependent dispatch.

**Proposed test**  Restore an inspection queue and verify its order. Reverse the R7 hits and check that ambiguous selection waits. Separately queue Save, move focus and revoke access before dispatch. Expect no write.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:40](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L40) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:41](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L41) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:42](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L42) · [build\_tenants/main/studies/self-build/03-calculus/README.md:30](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L30) · [build\_tenants/main/studies/self-build/03-calculus/README.md:38](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L38) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:87](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L87) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:82](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L82) · [build\_tenants/main/studies/self-build/03-calculus/calculus.ts:21](../../../../build_tenants/main/studies/self-build/03-calculus/calculus.ts#L21) · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:56](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L56) · [.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md:58](../../../../.ai-workspace/tickets/backlog/T-022-trace-a-review-without-effects.md#L58) · [build\_tenants/main/tests/executive-trace.test.ts:187](../../../../build_tenants/main/tests/executive-trace.test.ts#L187) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:202](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L202)

**45 linked rows**  40 observed · 1 implemented · 3 proposal · 1 refuted

- **Observed**  [A02-05](#A02-05) · [A02-06](#A02-06) · [A06-09](#A06-09) · [A09-01](#A09-01) · [A11-02](#A11-02) · [A12-02](#A12-02) · [B05-05](#B05-05) · [B07-01](#B07-01) · [B07-03](#B07-03) · [B12-03](#B12-03) · [B12-04](#B12-04) · [B12-06](#B12-06) · [B13-06](#B13-06) · [C01-02](#C01-02) · [C02-05](#C02-05) · [C02-07](#C02-07) · [C08-02](#C08-02) · [C08-05](#C08-05) · [C09-02](#C09-02) · [C13-01](#C13-01) · [C17-01](#C17-01) · [C18-03](#C18-03) · [C18-05](#C18-05) · [C18-11](#C18-11) · [C20-04](#C20-04) · [C22-04](#C22-04) · [C23-06](#C23-06) · [C23-07](#C23-07) · [D05-01](#D05-01) · [D05-02](#D05-02) · [D08-13](#D08-13) · [E01-06](#E01-06) · [E02-20](#E02-20) · [E04-13](#E04-13) · [E04-25](#E04-25) · [F02-02](#F02-02) · [F04-01](#F04-01) · [F04-05](#F04-05) · [F04-13](#F04-13) · [F07-07](#F07-07)

- **Implemented**  [C24-07](#C24-07)

- **Proposal**  [B11-03](#B11-03) · [C23-22](#C23-22) · [C24-10](#C24-10)

- **Refuted**  [A06-08](#A06-08)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P07"></a>
### P07 · Control effects, commands and subscriptions

**Standing**  reuse

**Basis and open work**  The proposed Commands and subscriptions entry places I/O at the UX effect boundary. The application supplies grant checks, correlation, expiry and withdrawal. The recipe study compared commands without an external executor.

**Computation**  Command batch and subscription changes × active session and pending requests → typed outcomes, updated registrations, authorised host effects in declared order.

**Law or refusal**  Recheck permission at effect. Consume a one-use Show only for its bound citation and visit. A stale subscription or replay cannot initiate work.

**Proposed test**  Compare completed Save’s focus → save → load with revocation before Save, which leaves focus alone. Withdraw a share before Show and require only share → withdraw.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:31](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L31) · [specification/requirements/STDO\_4.md:40](../../../../specification/requirements/STDO_4.md#L40) · [build\_tenants/main/code/executive/sidecar/protocol.ts:58](../../../../build_tenants/main/code/executive/sidecar/protocol.ts#L58) · [build\_tenants/main/code/executive/sidecar/protocol.ts:68](../../../../build_tenants/main/code/executive/sidecar/protocol.ts#L68) · [build\_tenants/main/studies/self-build/03-calculus/README.md:45](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L45) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:50](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L50) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:124](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L124) · [build\_tenants/main/studies/self-build/03-calculus/README.md:41](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L41) · [specification/requirements/UX.md:39](../../../../specification/requirements/UX.md#L39) · [build\_tenants/main/studies/self-build/03-calculus/project-checks.mjs:141](../../../../build_tenants/main/studies/self-build/03-calculus/project-checks.mjs#L141)

**60 linked rows**  50 observed · 1 partial · 3 implemented · 3 proposal · 3 refuted

- **Observed**  [A01-02](#A01-02) · [A01-03](#A01-03) · [A02-07](#A02-07) · [A04-05](#A04-05) · [A06-05](#A06-05) · [A06-06](#A06-06) · [A06-09](#A06-09) · [A10-03](#A10-03) · [A12-02](#A12-02) · [A13-03](#A13-03) · [A14-04](#A14-04) · [A14-06](#A14-06) · [B01-06](#B01-06) · [B01-07](#B01-07) · [B02-03](#B02-03) · [B02-05](#B02-05) · [B13-04](#B13-04) · [B13-07](#B13-07) · [B14-01](#B14-01) · [B14-04](#B14-04) · [B15-05](#B15-05) · [B16-03](#B16-03) · [B17-03](#B17-03) · [B18-02](#B18-02) · [B19-03](#B19-03) · [B19-05](#B19-05) · [C02-08](#C02-08) · [C15-02](#C15-02) · [C15-03](#C15-03) · [C18-12](#C18-12) · [C20-09](#C20-09) · [C20-10](#C20-10) · [C21-03](#C21-03) · [C23-20](#C23-20) · [C23-21](#C23-21) · [D05-02](#D05-02) · [D05-03](#D05-03) · [D05-04](#D05-04) · [D09-13](#D09-13) · [F02-05](#F02-05) · [F03-11](#F03-11) · [F04-20](#F04-20) · [F05-01](#F05-01) · [F05-05](#F05-05) · [F05-09](#F05-09) · [F05-12](#F05-12) · [F05-13](#F05-13) · [F05-16](#F05-16) · [F07-01](#F07-01) · [F07-10](#F07-10)

- **Partial**  [F05-04](#F05-04)

- **Implemented**  [B16-05](#B16-05) · [C24-04](#C24-04) · [F01-09](#F01-09)

- **Proposal**  [B09-05](#B09-05) · [B10-02](#B10-02) · [C24-09](#C24-09)

- **Refuted**  [C03-05](#C03-05) · [F04-18](#F04-18) · [F05-11](#F05-11)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P08"></a>
### P08 · Record events, fold and replay

**Standing**  composition

**Basis and open work**  Message replay and fold cover ordered reconstruction. The branch owner adds event identity, causes, corrections and rule revisions. The design leaves the general event store open.

**Computation**  Ordered events or recorded UI messages × pinned initial state and replay position → reconstructed prefix or mismatch, derived state, ordered command descriptions with zero dispatch.

**Law or refusal**  Keep domain history distinct from UI messages and personal layout events. Preserve each branch’s order and append corrections. Replay cannot authenticate a source.

**Proposed test**  Restore the bounded run and change one cause to force a mismatch. Reverse a Save command batch and require replay failure even if the final screen agrees.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:24](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L24) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:32](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L32) · [build\_tenants/main/design/DESIGN.md:243](../../../../build_tenants/main/design/DESIGN.md#L243) · [build\_tenants/main/design/DESIGN.md:245](../../../../build_tenants/main/design/DESIGN.md#L245) · [build\_tenants/main/design/DESIGN.md:247](../../../../build_tenants/main/design/DESIGN.md#L247) · [build\_tenants/main/code/simulation/replay.ts:41](../../../../build_tenants/main/code/simulation/replay.ts#L41) · [build\_tenants/main/studies/self-build/03-calculus/README.md:61](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L61) · [build\_tenants/main/studies/self-build/03-calculus/witnesses.mjs:48](../../../../build_tenants/main/studies/self-build/03-calculus/witnesses.mjs#L48) · [build\_tenants/main/studies/self-build/03-calculus/project-checks.mjs:111](../../../../build_tenants/main/studies/self-build/03-calculus/project-checks.mjs#L111)

**55 linked rows**  45 observed · 4 implemented · 3 proposal · 3 refuted

- **Observed**  [A02-07](#A02-07) · [A04-04](#A04-04) · [A05-01](#A05-01) · [A11-01](#A11-01) · [A17-04](#A17-04) · [B10-03](#B10-03) · [B13-01](#B13-01) · [B13-03](#B13-03) · [B16-01](#B16-01) · [B16-02](#B16-02) · [B16-04](#B16-04) · [C01-03](#C01-03) · [C01-06](#C01-06) · [C02-06](#C02-06) · [C02-09](#C02-09) · [C04-01](#C04-01) · [C04-05](#C04-05) · [C08-09](#C08-09) · [C13-02](#C13-02) · [C13-03](#C13-03) · [C13-04](#C13-04) · [C13-06](#C13-06) · [C18-02](#C18-02) · [C18-03](#C18-03) · [C18-05](#C18-05) · [C18-09](#C18-09) · [C19-09](#C19-09) · [C20-03](#C20-03) · [C22-02](#C22-02) · [D01-10](#D01-10) · [D01-11](#D01-11) · [D05-01](#D05-01) · [D05-06](#D05-06) · [D09-17](#D09-17) · [E03-17](#E03-17) · [E04-05](#E04-05) · [E04-09](#E04-09) · [E04-13](#E04-13) · [E04-24](#E04-24) · [E04-26](#E04-26) · [E04-27](#E04-27) · [F03-08](#F03-08) · [F03-16](#F03-16) · [F05-05](#F05-05) · [F05-08](#F05-08)

- **Implemented**  [B12-10](#B12-10) · [C08-07](#C08-07) · [D01-12](#D01-12) · [F01-09](#F01-09)

- **Proposal**  [B09-03](#B09-03) · [C24-12](#C24-12) · [F06-11](#F06-11)

- **Refuted**  [E04-04](#E04-04) · [E04-12](#E04-12) · [F05-07](#F05-07)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P09"></a>
### P09 · Project permitted observation at cutoff

**Standing**  candidate

**Basis and open work**  Challenge Filter, Fold and View with knowledge at a cutoff. One-world separated desk and controller at 17:08, hid the difference between success and blockage, and rejected an injected future answer. T-014 filtered exports without testing cutoff projection.

**Computation**  Observer, question, grant, effective bound and knowledge cutoff × confirmed instance prefix or dated publication evidence → permitted answer with grounds or gap, no source change.

**Law or refusal**  Bind request, role, branch, occurrence, effective time and knowledge separately. Reveal no hidden differences through labels, causes or totals. Refuse unmapped clocks.

**Proposed test**  Vary only the effective bound while keeping knowledge fixed. Check that later evidence stays hidden. Cross a branch or replace the grant during a read and test for refusal before disclosure.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:23](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L23) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:24](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L24) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:30](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L30) · [specification/PRODUCT.md:232](../../../../specification/PRODUCT.md#L232) · [build\_tenants/main/studies/one-world/README.md:33](../../../../build_tenants/main/studies/one-world/README.md#L33) · [build\_tenants/main/studies/one-world/README.md:34](../../../../build_tenants/main/studies/one-world/README.md#L34) · [build\_tenants/main/studies/one-world/README.md:35](../../../../build_tenants/main/studies/one-world/README.md#L35) · [build\_tenants/main/studies/one-world/README.md:36](../../../../build_tenants/main/studies/one-world/README.md#L36) · [build\_tenants/main/studies/one-world/README.md:40](../../../../build_tenants/main/studies/one-world/README.md#L40) · [build\_tenants/main/studies/one-world/README.md:85](../../../../build_tenants/main/studies/one-world/README.md#L85) · [specification/requirements/UX.md:30](../../../../specification/requirements/UX.md#L30) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:6](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L6) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:11](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L11) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:22](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L22) · [.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md:53](../../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#L53) · [build\_tenants/main/studies/one-world/evidence/r4/candidate/negative-controls.json:13](../../../../build_tenants/main/studies/one-world/evidence/r4/candidate/negative-controls.json#L13) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:2](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L2)

**49 linked rows**  43 observed · 1 partial · 1 implemented · 4 proposal

- **Observed**  [A02-01](#A02-01) · [A03-06](#A03-06) · [A04-04](#A04-04) · [A17-01](#A17-01) · [A17-02](#A17-02) · [A17-06](#A17-06) · [C02-01](#C02-01) · [C06-03](#C06-03) · [C06-04](#C06-04) · [C06-05](#C06-05) · [C09-04](#C09-04) · [C09-05](#C09-05) · [C11-03](#C11-03) · [C13-01](#C13-01) · [C14-01](#C14-01) · [C14-03](#C14-03) · [C15-01](#C15-01) · [C18-06](#C18-06) · [C18-07](#C18-07) · [C18-08](#C18-08) · [C18-09](#C18-09) · [C18-10](#C18-10) · [C19-04](#C19-04) · [C19-09](#C19-09) · [C20-03](#C20-03) · [C20-05](#C20-05) · [C20-08](#C20-08) · [C21-01](#C21-01) · [C22-02](#C22-02) · [D05-06](#D05-06) · [D08-12](#D08-12) · [D09-05](#D09-05) · [D09-08](#D09-08) · [D09-10](#D09-10) · [D09-28](#D09-28) · [E01-22](#E01-22) · [E03-05](#E03-05) · [E03-10](#E03-10) · [E04-20](#E04-20) · [F04-09](#F04-09) · [F04-12](#F04-12) · [F04-13](#F04-13) · [F04-14](#F04-14)

- **Partial**  [F01-10](#F01-10)

- **Implemented**  [E04-19](#E04-19)

- **Proposal**  [B09-03](#B09-03) · [D07-04](#D07-04) · [E04-43](#E04-43) · [F06-11](#F06-11)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P10"></a>
### P10 · Branch and simulate

**Standing**  composition

**Basis and open work**  Return distinguishes Branch from Rewind. Sequence and fold can run a pinned prefix and alternative suffix. The selected machine owns transitions, stopping bounds and clock semantics.

**Computation**  Fork position and changed premise × verified run and permitted simulator → hypothetical trace or refusal, separate trial with parent intact, ordered simulated effects only.

**Law or refusal**  Reject an invalid fork point. Varying a rule requires a new design revision. Seeking a time cannot create a branch or a real action.

**Proposed test**  Apply the study comparison to Harbour and settlement. Expect hold → $6 eligible → hold and $4,250 → $4,500 → $4,250. Back recovers the prior readings without commands.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:43](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L43) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:40](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L40) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:24](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L24) · [specification/PRODUCT.md:83](../../../../specification/PRODUCT.md#L83) · [build\_tenants/main/code/simulation/replay.ts:28](../../../../build_tenants/main/code/simulation/replay.ts#L28) · [build\_tenants/main/code/simulation/replay.ts:36](../../../../build_tenants/main/code/simulation/replay.ts#L36) · [build\_tenants/main/studies/self-build/03-calculus/recipes.ts:8](../../../../build_tenants/main/studies/self-build/03-calculus/recipes.ts#L8) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:33](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L33) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:58](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L58) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:70](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L70) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:80](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L80)

**34 linked rows**  28 observed · 1 partial · 2 implemented · 3 proposal

- **Observed**  [A03-07](#A03-07) · [A11-02](#A11-02) · [A12-01](#A12-01) · [A17-02](#A17-02) · [A18-07](#A18-07) · [A19-04](#A19-04) · [B03-03](#B03-03) · [B03-06](#B03-06) · [B12-07](#B12-07) · [C01-02](#C01-02) · [C02-04](#C02-04) · [C03-06](#C03-06) · [C06-03](#C06-03) · [C07-04](#C07-04) · [C13-05](#C13-05) · [C18-11](#C18-11) · [C20-06](#C20-06) · [C23-08](#C23-08) · [D01-10](#D01-10) · [D04-02](#D04-02) · [D08-13](#D08-13) · [D09-11](#D09-11) · [D09-29](#D09-29) · [F04-01](#F04-01) · [F04-10](#F04-10) · [F04-11](#F04-11) · [F04-14](#F04-14) · [F05-10](#F05-10)

- **Partial**  [F01-10](#F01-10)

- **Implemented**  [E04-19](#E04-19) · [F01-08](#F01-08)

- **Proposal**  [B09-02](#B09-02) · [B09-04](#B09-04) · [E04-22](#E04-22)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P11"></a>
### P11 · Compare and evaluate evidence

**Standing**  composition

**Basis and open work**  Sequence, map and fold align results and locate differences. STDO defines assessment outcomes. The assessor identifies the claim, evidence and disproof. The retained comparison covers 55 traces and 244 steps.

**Computation**  Claim and comparison criteria × pinned observations and rival traces → scoped result with witnesses or gaps, preserved sources, no decision or live effects.

**Law or refusal**  Compare intermediate answers, causes, authority, commands, stops and bounds. Matching totals cannot establish equivalent histories. Reserve human judgement.

**Proposed test**  Compare the two 17:32 receipts. Recover duration vectors \[1,7,24\] and \[25,7,0\] despite the same outcome. Remove the cause and withhold the explanation.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:51](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L51) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:53](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L53) · [specification/requirements/STDO\_4.md:41](../../../../specification/requirements/STDO_4.md#L41) · [specification/requirements/STDO\_4.md:43](../../../../specification/requirements/STDO_4.md#L43) · [build\_tenants/main/studies/self-build/03-calculus/summary.json:5](../../../../build_tenants/main/studies/self-build/03-calculus/summary.json#L5) · [build\_tenants/main/studies/self-build/03-calculus/README.md:28](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L28) · [build\_tenants/main/studies/one-world/README.md:33](../../../../build_tenants/main/studies/one-world/README.md#L33) · [build\_tenants/main/studies/one-world/README.md:36](../../../../build_tenants/main/studies/one-world/README.md#L36) · [build\_tenants/main/code/simulation/replay.ts:53](../../../../build_tenants/main/code/simulation/replay.ts#L53)

**176 linked rows**  125 observed · 16 partial · 2 implemented · 8 proposal · 25 refuted

- **Observed**  [A01-06](#A01-06) · [A02-04](#A02-04) · [A05-03](#A05-03) · [A06-03](#A06-03) · [A06-07](#A06-07) · [A07-06](#A07-06) · [A07-07](#A07-07) · [A08-03](#A08-03) · [A11-04](#A11-04) · [A13-01](#A13-01) · [A14-01](#A14-01) · [A14-07](#A14-07) · [A16-02](#A16-02) · [A17-01](#A17-01) · [A17-05](#A17-05) · [A17-07](#A17-07) · [A18-04](#A18-04) · [A18-05](#A18-05) · [A18-06](#A18-06) · [A19-04](#A19-04) · [A19-07](#A19-07) · [B01-04](#B01-04) · [B01-06](#B01-06) · [B02-01](#B02-01) · [B02-07](#B02-07) · [B05-07](#B05-07) · [B06-02](#B06-02) · [B06-04](#B06-04) · [B07-04](#B07-04) · [B10-04](#B10-04) · [B10-05](#B10-05) · [B11-02](#B11-02) · [B13-06](#B13-06) · [B16-02](#B16-02) · [B17-07](#B17-07) · [B17-08](#B17-08) · [B18-07](#B18-07) · [B20-06](#B20-06) · [B20-08](#B20-08) · [C01-04](#C01-04) · [C02-02](#C02-02) · [C02-07](#C02-07) · [C04-03](#C04-03) · [C05-06](#C05-06) · [C06-01](#C06-01) · [C07-01](#C07-01) · [C07-03](#C07-03) · [C07-04](#C07-04) · [C08-02](#C08-02) · [C08-08](#C08-08) · [C09-02](#C09-02) · [C10-04](#C10-04) · [C11-01](#C11-01) · [C11-05](#C11-05) · [C11-06](#C11-06) · [C12-02](#C12-02) · [C14-01](#C14-01) · [C14-02](#C14-02) · [C14-04](#C14-04) · [C18-08](#C18-08) · [C18-09](#C18-09) · [C18-10](#C18-10) · [C18-13](#C18-13) · [C19-03](#C19-03) · [C19-05](#C19-05) · [C19-07](#C19-07) · [C19-08](#C19-08) · [C19-10](#C19-10) · [C20-06](#C20-06) · [C20-12](#C20-12) · [C21-01](#C21-01) · [C23-03](#C23-03) · [C23-04](#C23-04) · [C23-09](#C23-09) · [C23-10](#C23-10) · [C23-11](#C23-11) · [C23-12](#C23-12) · [C23-15](#C23-15) · [C23-17](#C23-17) · [C23-18](#C23-18) · [D01-04](#D01-04) · [D02-03](#D02-03) · [D04-01](#D04-01) · [D04-02](#D04-02) · [D04-04](#D04-04) · [D04-07](#D04-07) · [D05-03](#D05-03) · [D05-05](#D05-05) · [D05-09](#D05-09) · [D06-01](#D06-01) · [D06-02](#D06-02) · [D08-02](#D08-02) · [D08-06](#D08-06) · [D08-08](#D08-08) · [D08-12](#D08-12) · [D08-17](#D08-17) · [D09-01](#D09-01) · [D09-18](#D09-18) · [D09-23](#D09-23) · [D09-27](#D09-27) · [E01-07](#E01-07) · [E01-24](#E01-24) · [E02-23](#E02-23) · [E03-09](#E03-09) · [E03-25](#E03-25) · [E04-01](#E04-01) · [E04-03](#E04-03) · [E04-44](#E04-44) · [F01-05](#F01-05) · [F02-02](#F02-02) · [F02-06](#F02-06) · [F03-09](#F03-09) · [F03-10](#F03-10) · [F04-07](#F04-07) · [F04-12](#F04-12) · [F05-05](#F05-05) · [F06-03](#F06-03) · [F06-06](#F06-06) · [F07-04](#F07-04) · [F07-05](#F07-05) · [F07-06](#F07-06) · [F07-08](#F07-08) · [F07-09](#F07-09) · [F07-16](#F07-16) · [F08-03](#F08-03)

- **Partial**  [A01-05](#A01-05) · [A05-10](#A05-10) · [A05-11](#A05-11) · [A12-04](#A12-04) · [A15-02](#A15-02) · [C07-05](#C07-05) · [C10-07](#C10-07) · [D09-22](#D09-22) · [D09-24](#D09-24) · [D09-33](#D09-33) · [F01-03](#F01-03) · [F01-07](#F01-07) · [F01-11](#F01-11) · [F03-14](#F03-14) · [F04-17](#F04-17) · [F05-15](#F05-15)

- **Implemented**  [C08-10](#C08-10) · [C24-05](#C24-05)

- **Proposal**  [A06-10](#A06-10) · [A06-11](#A06-11) · [A06-12](#A06-12) · [B08-04](#B08-04) · [B09-02](#B09-02) · [C20-16](#C20-16) · [D07-03](#D07-03) · [F08-04](#F08-04)

- **Refuted**  [A07-01](#A07-01) · [A15-06](#A15-06) · [B01-09](#B01-09) · [B03-01](#B03-01) · [B08-01](#B08-01) · [B10-01](#B10-01) · [B11-01](#B11-01) · [C07-08](#C07-08) · [C10-01](#C10-01) · [C11-04](#C11-04) · [C18-01](#C18-01) · [C19-01](#C19-01) · [C19-02](#C19-02) · [C19-06](#C19-06) · [C20-13](#C20-13) · [D09-04](#D09-04) · [E01-01](#E01-01) · [E02-10](#E02-10) · [E03-01](#E03-01) · [E03-08](#E03-08) · [E04-02](#E04-02) · [F02-04](#F02-04) · [F05-14](#F05-14) · [F07-03](#F07-03) · [F07-15](#F07-15)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P12"></a>
### P12 · Place, transform and handle gestures

**Standing**  composition

**Basis and open work**  Map and filter select sites. Typed Update applies a local move or camera transform. The surface supplies the coordinate frame, scale limits and gesture origin.

**Computation**  Gesture, surface and pick × layout and pane camera → local coordinates or refusal, updated transform or authorised placement, at most one committed personal history entry per gesture.

**Law or refusal**  Keep the world point under the moving centroid within supported bounds. Rebase when touches change. Moving a private placement requires private access.

**Proposed test**  Zoom around a fixed pointer and project its world point back. Move audit-copy to (−9, 16) and check terminal-copy stays fixed. Cancel a divider drag and expect no committed resize.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:22](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L22) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:23](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L23) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:30](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L30) · [build\_tenants/main/studies/navigation-calculus-5/geometry.mjs:60](../../../../build_tenants/main/studies/navigation-calculus-5/geometry.mjs#L60) · [build\_tenants/main/studies/world-canvas/machine.test.mjs:70](../../../../build_tenants/main/studies/world-canvas/machine.test.mjs#L70) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:94](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L94) · [build\_tenants/main/studies/self-build/03-calculus/README.md:43](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L43) · [build\_tenants/main/studies/viewport-history/README.md:51](../../../../build_tenants/main/studies/viewport-history/README.md#L51) · [build\_tenants/main/studies/viewport-history/README.md:55](../../../../build_tenants/main/studies/viewport-history/README.md#L55)

**57 linked rows**  51 observed · 2 partial · 2 implemented · 2 refuted

- **Observed**  [A03-02](#A03-02) · [A04-03](#A04-03) · [A05-02](#A05-02) · [A09-02](#A09-02) · [B12-05](#B12-05) · [B12-08](#B12-08) · [B13-02](#B13-02) · [B20-08](#B20-08) · [C01-05](#C01-05) · [C05-05](#C05-05) · [C08-01](#C08-01) · [C08-04](#C08-04) · [C09-04](#C09-04) · [C17-03](#C17-03) · [C20-14](#C20-14) · [C21-05](#C21-05) · [C22-08](#C22-08) · [D01-03](#D01-03) · [D01-09](#D01-09) · [D01-18](#D01-18) · [D04-05](#D04-05) · [D08-10](#D08-10) · [D08-11](#D08-11) · [D08-24](#D08-24) · [E01-02](#E01-02) · [E01-03](#E01-03) · [E01-04](#E01-04) · [E01-05](#E01-05) · [E01-07](#E01-07) · [E01-08](#E01-08) · [E01-09](#E01-09) · [E01-11](#E01-11) · [E01-13](#E01-13) · [E01-17](#E01-17) · [E01-19](#E01-19) · [E02-01](#E02-01) · [E02-12](#E02-12) · [E02-13](#E02-13) · [E02-14](#E02-14) · [E03-09](#E03-09) · [E03-14](#E03-14) · [E03-15](#E03-15) · [E04-09](#E04-09) · [E04-10](#E04-10) · [E04-23](#E04-23) · [E04-24](#E04-24) · [F03-13](#F03-13) · [F04-04](#F04-04) · [F07-04](#F07-04) · [F07-12](#F07-12) · [F07-14](#F07-14)

- **Partial**  [A05-11](#A05-11) · [F04-08](#F04-08)

- **Implemented**  [C08-06](#C08-06) · [E04-11](#E04-11)

- **Refuted**  [E01-01](#E01-01) · [E01-12](#E01-12)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P13"></a>
### P13 · Render layers and aggregate

**Standing**  composition

**Basis and open work**  View with filter, map and fold can draw permitted detail or summaries. The renderer owns budgets, marks and motion. A domain aggregation needs its own measure and counting rule.

**Computation**  Layer, window and budget × permitted projection and camera → ordered marks, text or bounded summary, unchanged history, no domain commands.

**Law or refusal**  Exclude outsiders before counting. Preserve evidence standing separately from appearance. Counting placements cannot establish a physical total.

**Proposed test**  Add 100,000 distant placements and require the same 13 detail rows. Crowd the window and expect 4,009 centres in four regions. Switching to Structure must leave the simulated mark distinguishable.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:22](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L22) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:24](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L24) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:30](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L30) · [build\_tenants/main/studies/world-canvas/trial/README.md:61](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L61) · [build\_tenants/main/studies/world-canvas/trial/README.md:63](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L63) · [build\_tenants/main/studies/world-canvas/trial/README.md:74](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L74) · [build\_tenants/main/studies/self-build/03-calculus/README.md:34](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L34) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:125](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L125)

**73 linked rows**  54 observed · 4 partial · 7 implemented · 8 refuted

- **Observed**  [A03-01](#A03-01) · [A03-03](#A03-03) · [A05-02](#A05-02) · [A07-04](#A07-04) · [A08-03](#A08-03) · [A13-02](#A13-02) · [A14-04](#A14-04) · [B02-06](#B02-06) · [B05-01](#B05-01) · [B05-07](#B05-07) · [B06-02](#B06-02) · [B08-03](#B08-03) · [B15-04](#B15-04) · [B17-07](#B17-07) · [B20-06](#B20-06) · [C03-03](#C03-03) · [C05-03](#C05-03) · [C08-01](#C08-01) · [C17-01](#C17-01) · [C17-02](#C17-02) · [C17-05](#C17-05) · [C20-08](#C20-08) · [C20-14](#C20-14) · [C20-15](#C20-15) · [C21-05](#C21-05) · [C23-18](#C23-18) · [D01-07](#D01-07) · [D01-08](#D01-08) · [D01-16](#D01-16) · [D03-02](#D03-02) · [D04-03](#D04-03) · [D05-09](#D05-09) · [D05-11](#D05-11) · [D06-03](#D06-03) · [D08-11](#D08-11) · [D09-03](#D09-03) · [E01-03](#E01-03) · [E02-02](#E02-02) · [E02-03](#E02-03) · [E02-04](#E02-04) · [E02-05](#E02-05) · [E02-06](#E02-06) · [E02-16](#E02-16) · [E03-02](#E03-02) · [E03-03](#E03-03) · [E03-04](#E03-04) · [E03-05](#E03-05) · [E03-06](#E03-06) · [E03-17](#E03-17) · [E04-16](#E04-16) · [E04-21](#E04-21) · [F03-13](#F03-13) · [F04-07](#F04-07) · [F07-06](#F07-06)

- **Partial**  [A12-04](#A12-04) · [D09-26](#D09-26) · [E02-11](#E02-11) · [E03-23](#E03-23)

- **Implemented**  [C08-06](#C08-06) · [C08-10](#C08-10) · [C24-01](#C24-01) · [C24-02](#C24-02) · [C24-04](#C24-04) · [C24-06](#C24-06) · [F06-09](#F06-09)

- **Refuted**  [D02-01](#D02-01) · [D02-02](#D02-02) · [D08-18](#D08-18) · [D09-31](#D09-31) · [E02-10](#E02-10) · [E02-15](#E02-15) · [E03-01](#E03-01) · [E03-08](#E03-08)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P14"></a>
### P14 · Capture, return and restore

**Standing**  reuse

**Basis and open work**  The UX Return entry covers Back. Projects captures a visit. The HUD study also distinguishes recalling a route from resolving a saved answer. Whole-layout recall has its own history policy.

**Computation**  Return action × pane trail and current access → prior permitted visit or gap, shortened trail on success, local focus command where supported.

**Law or refusal**  Restore the captured occurrence, including supported camera and focus fields. Never undo a draft, reverse an external effect, renew permission or rewind a run.

**Proposed test**  Go Back from Letter in Box b to Match the revision. Expect focus requested at scroll 59. Visit a 12:07 pin at 12:05 and expect unknown while the saved question still yields 30 kWh.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:43](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L43) · [build\_tenants/main/studies/self-build/03-calculus/README.md:5](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L5) · [build\_tenants/main/studies/self-build/03-calculus/README.md:40](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L40) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:101](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L101) · [build\_tenants/main/studies/self-build/03-calculus/transfer.mjs:110](../../../../build_tenants/main/studies/self-build/03-calculus/transfer.mjs#L110) · [build\_tenants/main/code/projects/state.ts:198](../../../../build_tenants/main/code/projects/state.ts#L198) · [build\_tenants/main/studies/viewport-history/README.md:47](../../../../build_tenants/main/studies/viewport-history/README.md#L47)

**159 linked rows**  135 observed · 6 partial · 3 implemented · 5 proposal · 10 refuted

- **Observed**  [A02-09](#A02-09) · [A03-01](#A03-01) · [A03-02](#A03-02) · [A03-05](#A03-05) · [A04-03](#A04-03) · [A04-06](#A04-06) · [A06-02](#A06-02) · [A06-04](#A06-04) · [A06-07](#A06-07) · [A07-03](#A07-03) · [A07-04](#A07-04) · [A08-01](#A08-01) · [A08-04](#A08-04) · [A09-01](#A09-01) · [A09-02](#A09-02) · [A10-01](#A10-01) · [A10-02](#A10-02) · [A10-04](#A10-04) · [A11-01](#A11-01) · [A12-01](#A12-01) · [A12-03](#A12-03) · [A13-03](#A13-03) · [A14-05](#A14-05) · [A16-01](#A16-01) · [A19-06](#A19-06) · [B01-02](#B01-02) · [B02-06](#B02-06) · [B03-02](#B03-02) · [B03-06](#B03-06) · [B04-01](#B04-01) · [B05-05](#B05-05) · [B07-06](#B07-06) · [B08-02](#B08-02) · [B09-01](#B09-01) · [B12-02](#B12-02) · [B12-03](#B12-03) · [B12-07](#B12-07) · [B13-01](#B13-01) · [B13-02](#B13-02) · [B14-02](#B14-02) · [B14-03](#B14-03) · [B14-05](#B14-05) · [B15-01](#B15-01) · [B15-05](#B15-05) · [B16-03](#B16-03) · [B17-01](#B17-01) · [B17-02](#B17-02) · [B17-04](#B17-04) · [B18-03](#B18-03) · [B18-04](#B18-04) · [B19-04](#B19-04) · [B19-05](#B19-05) · [C01-05](#C01-05) · [C03-02](#C03-02) · [C03-04](#C03-04) · [C03-07](#C03-07) · [C05-02](#C05-02) · [C06-04](#C06-04) · [C07-07](#C07-07) · [C08-03](#C08-03) · [C08-04](#C08-04) · [C09-03](#C09-03) · [C16-02](#C16-02) · [C16-04](#C16-04) · [C20-02](#C20-02) · [C20-07](#C20-07) · [C20-11](#C20-11) · [C22-05](#C22-05) · [C22-07](#C22-07) · [C22-08](#C22-08) · [C23-16](#C23-16) · [C23-19](#C23-19) · [D01-07](#D01-07) · [D01-11](#D01-11) · [D04-06](#D04-06) · [D05-08](#D05-08) · [D08-09](#D08-09) · [D08-15](#D08-15) · [D08-24](#D08-24) · [D09-02](#D09-02) · [D09-06](#D09-06) · [D09-07](#D09-07) · [D09-15](#D09-15) · [D09-21](#D09-21) · [D09-29](#D09-29) · [E01-04](#E01-04) · [E01-06](#E01-06) · [E01-11](#E01-11) · [E01-16](#E01-16) · [E01-18](#E01-18) · [E01-19](#E01-19) · [E01-20](#E01-20) · [E01-23](#E01-23) · [E02-01](#E02-01) · [E02-05](#E02-05) · [E02-08](#E02-08) · [E02-09](#E02-09) · [E02-12](#E02-12) · [E02-13](#E02-13) · [E02-14](#E02-14) · [E02-19](#E02-19) · [E02-20](#E02-20) · [E03-10](#E03-10) · [E03-11](#E03-11) · [E03-12](#E03-12) · [E03-13](#E03-13) · [E03-16](#E03-16) · [E03-19](#E03-19) · [E04-01](#E04-01) · [E04-03](#E04-03) · [E04-05](#E04-05) · [E04-06](#E04-06) · [E04-16](#E04-16) · [E04-27](#E04-27) · [E04-28](#E04-28) · [E04-29](#E04-29) · [E04-32](#E04-32) · [F01-06](#F01-06) · [F02-01](#F02-01) · [F02-03](#F02-03) · [F03-02](#F03-02) · [F03-12](#F03-12) · [F03-13](#F03-13) · [F04-01](#F04-01) · [F04-09](#F04-09) · [F04-10](#F04-10) · [F04-11](#F04-11) · [F04-14](#F04-14) · [F05-01](#F05-01) · [F05-02](#F05-02) · [F05-03](#F05-03) · [F06-04](#F06-04) · [F07-10](#F07-10) · [F07-11](#F07-11) · [F07-12](#F07-12)

- **Partial**  [D09-30](#D09-30) · [E03-23](#E03-23) · [E03-24](#E03-24) · [E04-42](#E04-42) · [F04-16](#F04-16) · [F05-04](#F05-04)

- **Implemented**  [C08-07](#C08-07) · [C24-03](#C24-03) · [F08-05](#F08-05)

- **Proposal**  [A06-12](#A06-12) · [B08-04](#B08-04) · [C24-13](#C24-13) · [D07-01](#D07-01) · [F08-04](#F08-04)

- **Refuted**  [A07-02](#A07-02) · [B08-01](#B08-01) · [C05-01](#C05-01) · [D08-19](#D08-19) · [D08-22](#D08-22) · [E01-15](#E01-15) · [E02-17](#E02-17) · [E04-04](#E04-04) · [F02-04](#F02-04) · [F07-15](#F07-15)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P15"></a>
### P15 · Split, link and compose independent views

**Standing**  candidate

**Basis and open work**  Challenge Map of View plus typed Update and subscriptions. Play held the controller view at 17:00 while inspecting the record at 17:32. Invalid peer links were refused. File transfers, profile restarts and reader counts alone do not compose views.

**Computation**  Two or more pane identities, permitted targets and split, pin or link policy × private layout and trails → coordinated projections, distinct visit histories and any required reads.

**Law or refusal**  Propagate only declared axes. Match each reply to its live pane, visit, grant, instance, branch and time. Reject invalid links together and keep owner events independent of layout.

**Proposed test**  Pin A’s time and link only subject. Unlink B, open a second instance and reuse B’s slot before its old reply arrives. Check for no stale label, no change to A or another user’s HUD and unchanged owner history.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:30](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L30) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:31](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L31) · [specification/PRODUCT.md:35](../../../../specification/PRODUCT.md#L35) · [specification/requirements/UX.md:30](../../../../specification/requirements/UX.md#L30) · [build\_tenants/main/studies/one-world-play/README.md:35](../../../../build_tenants/main/studies/one-world-play/README.md#L35) · [build\_tenants/main/studies/viewport-history/history.test.mjs:177](../../../../build_tenants/main/studies/viewport-history/history.test.mjs#L177) · [build\_tenants/main/studies/viewport-history/README.md:62](../../../../build_tenants/main/studies/viewport-history/README.md#L62) · [build\_tenants/main/studies/one-world-ux/README.md:43](../../../../build_tenants/main/studies/one-world-ux/README.md#L43) · [.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md:85](../../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#L85) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:26](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L26) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:32](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L32) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:36](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L36) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:37](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L37) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:55](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L55) · [build\_tenants/main/studies/one-world-review/play/play-inventory.json:63](../../../../build_tenants/main/studies/one-world-review/play/play-inventory.json#L63)

**18 linked rows**  13 observed · 1 partial · 4 proposal

- **Observed**  [C16-01](#C16-01) · [C16-03](#C16-03) · [C20-05](#C20-05) · [C20-15](#C20-15) · [C21-02](#C21-02) · [C22-05](#C22-05) · [D04-05](#D04-05) · [D05-07](#D05-07) · [D05-08](#D05-08) · [E04-07](#E04-07) · [E04-08](#E04-08) · [E04-20](#E04-20) · [E04-21](#E04-21)

- **Partial**  [F01-10](#F01-10)

- **Proposal**  [D07-02](#D07-02) · [E04-22](#E04-22) · [E04-43](#E04-43) · [F06-11](#F06-11)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P16"></a>
### P16 · Persist, reload and migrate

**Standing**  composition

**Basis and open work**  Configuration, Commands and subscriptions and Message replay support recovery. Multiverse owns local formats, private records and migration checks. The queue runner study recomputes a copy.

**Computation**  Save, reopen or migrate request × authorised store, expected version and pinned dependencies → receipt, restored copy or gap, confirmed state, ordered reads and approved writes only.

**Law or refusal**  Check prior contents before replacement and verify the result. Preserve an incompatible original. Reload paused with no inherited grant. Check every stored suffix beyond the cursor.

**Proposed test**  Reopen a saved HUD and compare restart hashes. Migrate an original and fork between queue runners using concurrent slots. Refuse starts/hour without a clock and window.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:21](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L21) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:31](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L31) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:32](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L32) · [build\_tenants/main/code/projects/storage.ts:104](../../../../build_tenants/main/code/projects/storage.ts#L104) · [build\_tenants/main/studies/self-build/03-calculus/README.md:61](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L61) · [build\_tenants/main/studies/one-world-play/README.md:41](../../../../build_tenants/main/studies/one-world-play/README.md#L41) · [build\_tenants/main/studies/viewport-history/evidence/README.md:19](../../../../build_tenants/main/studies/viewport-history/evidence/README.md#L19) · [build\_tenants/main/code/simulation/upgrade.ts:28](../../../../build_tenants/main/code/simulation/upgrade.ts#L28) · [build\_tenants/main/code/simulation/upgrade.ts:42](../../../../build_tenants/main/code/simulation/upgrade.ts#L42) · [build\_tenants/main/tests/runner-change.test.ts:66](../../../../build_tenants/main/tests/runner-change.test.ts#L66) · [build\_tenants/main/tests/runner-change.test.ts:16](../../../../build_tenants/main/tests/runner-change.test.ts#L16)

**103 linked rows**  84 observed · 8 partial · 1 implemented · 1 proposal · 9 refuted

- **Observed**  [A01-03](#A01-03) · [A02-08](#A02-08) · [A02-09](#A02-09) · [A02-11](#A02-11) · [A03-03](#A03-03) · [A03-07](#A03-07) · [A05-06](#A05-06) · [A05-07](#A05-07) · [A05-08](#A05-08) · [A06-01](#A06-01) · [A06-04](#A06-04) · [A08-04](#A08-04) · [A15-04](#A15-04) · [A16-04](#A16-04) · [A18-07](#A18-07) · [A19-03](#A19-03) · [B03-02](#B03-02) · [B03-04](#B03-04) · [B03-07](#B03-07) · [B05-02](#B05-02) · [B05-04](#B05-04) · [B07-02](#B07-02) · [B09-01](#B09-01) · [B12-08](#B12-08) · [B17-01](#B17-01) · [B17-02](#B17-02) · [B17-04](#B17-04) · [B17-05](#B17-05) · [B17-06](#B17-06) · [B18-01](#B18-01) · [B18-02](#B18-02) · [B18-03](#B18-03) · [B18-04](#B18-04) · [B18-06](#B18-06) · [B19-01](#B19-01) · [B20-01](#B20-01) · [B20-02](#B20-02) · [B20-03](#B20-03) · [B20-04](#B20-04) · [C02-03](#C02-03) · [C05-05](#C05-05) · [C07-09](#C07-09) · [C07-10](#C07-10) · [C13-02](#C13-02) · [C16-04](#C16-04) · [C20-11](#C20-11) · [C21-04](#C21-04) · [C23-13](#C23-13) · [C23-17](#C23-17) · [D01-13](#D01-13) · [D01-15](#D01-15) · [D01-16](#D01-16) · [D08-16](#D08-16) · [D09-07](#D09-07) · [D09-21](#D09-21) · [E01-14](#E01-14) · [E01-17](#E01-17) · [E02-21](#E02-21) · [E02-22](#E02-22) · [E03-07](#E03-07) · [E03-19](#E03-19) · [E03-20](#E03-20) · [E03-21](#E03-21) · [E04-25](#E04-25) · [E04-29](#E04-29) · [E04-32](#E04-32) · [E04-33](#E04-33) · [E04-34](#E04-34) · [E04-39](#E04-39) · [E04-41](#E04-41) · [F01-01](#F01-01) · [F01-06](#F01-06) · [F01-12](#F01-12) · [F02-01](#F02-01) · [F03-07](#F03-07) · [F03-12](#F03-12) · [F03-16](#F03-16) · [F04-09](#F04-09) · [F05-02](#F05-02) · [F05-06](#F05-06) · [F05-12](#F05-12) · [F07-05](#F07-05) · [F07-09](#F07-09) · [F08-03](#F08-03)

- **Partial**  [A02-10](#A02-10) · [A05-09](#A05-09) · [B15-03](#B15-03) · [D08-23](#D08-23) · [D09-30](#D09-30) · [E03-22](#E03-22) · [E04-37](#E04-37) · [F01-03](#F01-03)

- **Implemented**  [F01-08](#F01-08)

- **Proposal**  [A06-10](#A06-10)

- **Refuted**  [A07-02](#A07-02) · [B03-01](#B03-01) · [C05-04](#C05-04) · [E01-12](#E01-12) · [E02-18](#E02-18) · [E04-31](#E04-31) · [E04-36](#E04-36) · [E04-38](#E04-38) · [E04-40](#E04-40)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P17"></a>
### P17 · Propose, derive, build and verify a successor

**Standing**  composition

**Basis and open work**  Sequence, Configuration and Message replay organise a controlled comparison. The study used a handwritten compiler and separately authorised assembly. STDO Builder recorded intake. Owner decisions and compiler meaning remain external.

**Computation**  Observation and proposed mapping × frozen seed, review and grants → candidate comparison or hold, preserved lineage, separately authorised intake followed by local build and checks.

**Law or refusal**  A proposal cannot commission itself. Reuse the existing receipt without resubmission. Isolate builds and keep verification separate from adoption.

**Proposed test**  Vary only the reviewed Back mapping across 1, 2, 2, 1. Check button parity, shortcut eligibility, geometry and effects. Repeat the 390 px case from equal scroll offsets before attributing the difference.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:40](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L40) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:57](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L57) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:32](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L32) · [specification/PRODUCT.md:97](../../../../specification/PRODUCT.md#L97) · [build\_tenants/main/studies/self-build/README.md:31](../../../../build_tenants/main/studies/self-build/README.md#L31) · [build\_tenants/main/studies/self-build/README.md:33](../../../../build_tenants/main/studies/self-build/README.md#L33) · [build\_tenants/main/studies/self-build/README.md:35](../../../../build_tenants/main/studies/self-build/README.md#L35) · [build\_tenants/main/studies/self-build/README.md:37](../../../../build_tenants/main/studies/self-build/README.md#L37)

**24 linked rows**  22 observed · 1 proposal · 1 refuted

- **Observed**  [A05-04](#A05-04) · [A15-03](#A15-03) · [B01-01](#B01-01) · [B02-01](#B02-01) · [B02-07](#B02-07) · [B06-01](#B06-01) · [B07-01](#B07-01) · [B10-05](#B10-05) · [C01-04](#C01-04) · [C04-03](#C04-03) · [C19-07](#C19-07) · [D09-19](#D09-19) · [D09-23](#D09-23) · [F01-04](#F01-04) · [F01-05](#F01-05) · [F06-01](#F06-01) · [F06-03](#F06-03) · [F06-05](#F06-05) · [F06-06](#F06-06) · [F07-07](#F07-07) · [F07-08](#F07-08) · [F08-01](#F08-01)

- **Proposal**  [C23-22](#C23-22)

- **Refuted**  [F07-03](#F07-03)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P18"></a>
### P18 · Schedule computation within resource limits

**Standing**  candidate

**Basis and open work**  Challenge Batch, Map and Fold with contention. Two slots made B eligible immediately. One-world initially admitted P before a tied receipt. The repaired order passed replay. Neither a generic cap nor tie ordering alone demonstrates a scheduler. T-027 reproduced G7 model arithmetic for 1,000 confirmations. Four workers fit at 850 ms and three missed the 1,000 ms deadline at 1,102 ms. A separate warm Node pool took 58.45 ms for 1,000 repeated synthetic confirmations. Peak memory and price remained unknown.

**Computation**  Competing work, capacity, clock and admission policy × available resources → assignments and timed events or a constraint witness, with waits and charges.

**Law or refusal**  Check capacity and deadline together. Measure performance before acceptance. No estimate establishes actual performance.

**Proposed test**  Replay competing jobs with one slot then two. Compare eligibility, waits, overhead and peak space. Reverse admission and seal on a tie and check whether equal work hides an ordering error.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:26](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L26) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:22](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L22) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:24](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L24) · [specification/PRODUCT.md:214](../../../../specification/PRODUCT.md#L214) · [specification/requirements/TRADE.md:48](../../../../specification/requirements/TRADE.md#L48) · [specification/requirements/TRADE.md:53](../../../../specification/requirements/TRADE.md#L53) · [specification/requirements/TRADE.md:56](../../../../specification/requirements/TRADE.md#L56) · [specification/requirements/TRADE.md:60](../../../../specification/requirements/TRADE.md#L60) · [build\_tenants/main/studies/one-world/README.md:75](../../../../build_tenants/main/studies/one-world/README.md#L75) · [build\_tenants/main/studies/one-world/README.md:77](../../../../build_tenants/main/studies/one-world/README.md#L77) · [.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md:173](../../../../.ai-workspace/tickets/backlog/T-026-play-a-system-on-the-canvas.md#L173) · [build\_tenants/main/tests/queue-setup.test.ts:45](../../../../build_tenants/main/tests/queue-setup.test.ts#L45) · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:84](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L84) · [.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md:86](../../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md#L86) · [build\_tenants/main/code/simulation/stacks/node.json:7](../../../../build_tenants/main/code/simulation/stacks/node.json#L7) · [build\_tenants/main/code/simulation/stacks/node.json:15](../../../../build_tenants/main/code/simulation/stacks/node.json#L15) · [build\_tenants/main/studies/one-world/README.md:69](../../../../build_tenants/main/studies/one-world/README.md#L69) · [build\_tenants/main/studies/one-world/evidence/r4/before.log:20](../../../../build_tenants/main/studies/one-world/evidence/r4/before.log#L20) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:20](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L20)

**5 linked rows**  4 observed · 1 partial

- **Observed**  [C03-06](#C03-06) · [C23-05](#C23-05) · [C23-06](#C23-06) · [C23-08](#C23-08)

- **Partial**  [F01-07](#F01-07)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)

<a id="P19"></a>
### P19 · Isolate, refuse and reconcile

**Standing**  composition

**Basis and open work**  Proposed family of refusal and isolation under Sequence and interruption handling. Rejecting a crossed reply tests isolation alone. An interrupted Save additionally requires exact reconciliation against owner evidence.

**Computation**  Invalid request or interruption × current grant and state → refusal or isolation of affected work. For a pending effect, match request and command digest to owner evidence to distinguish completed, not\_effected and completion\_unknown.

**Law or refusal**  Preserve the accepted prefix and independent work. Ignore mismatched receipts. While completion is unknown, block retries and dependent effects pending authorised inspection.

**Proposed test**  Lose readback after a write and require completion\_unknown with no second Save. Reconcile against the matching shelf. Fail before writing with prior bytes intact and expect not\_effected. A changed command digest cannot confirm either.

**Sources**  [specification/requirements/COMPUTATIONAL\_PATTERNS.md:40](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L40) · [specification/requirements/COMPUTATIONAL\_PATTERNS.md:31](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#L31) · [specification/requirements/UX.md:37](../../../../specification/requirements/UX.md#L37) · [specification/requirements/STDO\_4.md:40](../../../../specification/requirements/STDO_4.md#L40) · [build\_tenants/main/studies/self-build/03-calculus/README.md:61](../../../../build_tenants/main/studies/self-build/03-calculus/README.md#L61) · [build\_tenants/main/studies/self-build/03-calculus/calculus.ts:32](../../../../build_tenants/main/studies/self-build/03-calculus/calculus.ts#L32) · [build\_tenants/main/code/projects/storage.ts:110](../../../../build_tenants/main/code/projects/storage.ts#L110) · [build\_tenants/main/studies/self-build/03-calculus/project-checks.mjs:106](../../../../build_tenants/main/studies/self-build/03-calculus/project-checks.mjs#L106) · [build\_tenants/main/studies/self-build/03-calculus/project-checks.mjs:116](../../../../build_tenants/main/studies/self-build/03-calculus/project-checks.mjs#L116) · [build\_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log:2](../../../../build_tenants/main/studies/one-world/evidence/r5-r6/candidate/proof.log#L2) · [build\_tenants/main/studies/one-world-play/evidence/checks-0.log:37](../../../../build_tenants/main/studies/one-world-play/evidence/checks-0.log#L37) · [build\_tenants/main/studies/self-build/03-calculus/project-checks.mjs:107](../../../../build_tenants/main/studies/self-build/03-calculus/project-checks.mjs#L107) · [build\_tenants/main/studies/self-build/03-calculus/project-checks.mjs:121](../../../../build_tenants/main/studies/self-build/03-calculus/project-checks.mjs#L121)

**253 linked rows**  217 observed · 8 partial · 5 implemented · 6 proposal · 17 refuted

- **Observed**  [A01-02](#A01-02) · [A01-06](#A01-06) · [A02-02](#A02-02) · [A02-03](#A02-03) · [A02-05](#A02-05) · [A02-06](#A02-06) · [A02-11](#A02-11) · [A03-06](#A03-06) · [A03-08](#A03-08) · [A04-02](#A04-02) · [A05-05](#A05-05) · [A05-06](#A05-06) · [A06-06](#A06-06) · [A07-03](#A07-03) · [A07-05](#A07-05) · [A08-02](#A08-02) · [A09-03](#A09-03) · [A10-03](#A10-03) · [A11-05](#A11-05) · [A12-03](#A12-03) · [A14-03](#A14-03) · [A14-06](#A14-06) · [A14-07](#A14-07) · [A15-01](#A15-01) · [A15-05](#A15-05) · [A16-03](#A16-03) · [A16-05](#A16-05) · [A16-06](#A16-06) · [A17-08](#A17-08) · [A18-01](#A18-01) · [A18-03](#A18-03) · [A18-04](#A18-04) · [A18-08](#A18-08) · [A19-02](#A19-02) · [A19-03](#A19-03) · [A19-05](#A19-05) · [B01-03](#B01-03) · [B01-05](#B01-05) · [B01-07](#B01-07) · [B01-08](#B01-08) · [B02-04](#B02-04) · [B02-05](#B02-05) · [B03-03](#B03-03) · [B03-05](#B03-05) · [B05-03](#B05-03) · [B06-03](#B06-03) · [B10-03](#B10-03) · [B10-04](#B10-04) · [B12-01](#B12-01) · [B12-04](#B12-04) · [B12-05](#B12-05) · [B12-06](#B12-06) · [B12-09](#B12-09) · [B13-05](#B13-05) · [B13-07](#B13-07) · [B13-08](#B13-08) · [B14-01](#B14-01) · [B14-04](#B14-04) · [B15-02](#B15-02) · [B15-06](#B15-06) · [B15-07](#B15-07) · [B16-04](#B16-04) · [B17-03](#B17-03) · [B17-06](#B17-06) · [B17-08](#B17-08) · [B18-05](#B18-05) · [B18-06](#B18-06) · [B19-02](#B19-02) · [B19-03](#B19-03) · [B20-01](#B20-01) · [B20-02](#B20-02) · [B20-04](#B20-04) · [B20-07](#B20-07) · [C01-03](#C01-03) · [C01-06](#C01-06) · [C02-02](#C02-02) · [C02-03](#C02-03) · [C02-05](#C02-05) · [C02-06](#C02-06) · [C03-04](#C03-04) · [C03-07](#C03-07) · [C04-01](#C04-01) · [C04-02](#C04-02) · [C04-05](#C04-05) · [C05-02](#C05-02) · [C05-06](#C05-06) · [C06-02](#C06-02) · [C07-02](#C07-02) · [C07-06](#C07-06) · [C07-09](#C07-09) · [C07-10](#C07-10) · [C08-03](#C08-03) · [C08-12](#C08-12) · [C10-02](#C10-02) · [C10-03](#C10-03) · [C10-04](#C10-04) · [C10-05](#C10-05) · [C10-06](#C10-06) · [C11-01](#C11-01) · [C11-02](#C11-02) · [C11-03](#C11-03) · [C12-03](#C12-03) · [C12-04](#C12-04) · [C12-05](#C12-05) · [C12-06](#C12-06) · [C13-03](#C13-03) · [C13-05](#C13-05) · [C13-06](#C13-06) · [C14-03](#C14-03) · [C14-04](#C14-04) · [C15-01](#C15-01) · [C15-02](#C15-02) · [C15-03](#C15-03) · [C15-04](#C15-04) · [C16-03](#C16-03) · [C16-05](#C16-05) · [C17-04](#C17-04) · [C17-05](#C17-05) · [C18-04](#C18-04) · [C18-07](#C18-07) · [C18-12](#C18-12) · [C19-03](#C19-03) · [C19-04](#C19-04) · [C19-05](#C19-05) · [C20-09](#C20-09) · [C20-10](#C20-10) · [C20-12](#C20-12) · [C21-03](#C21-03) · [C21-04](#C21-04) · [C22-06](#C22-06) · [C23-01](#C23-01) · [C23-05](#C23-05) · [C23-10](#C23-10) · [C23-12](#C23-12) · [C23-13](#C23-13) · [C23-14](#C23-14) · [C23-15](#C23-15) · [C23-19](#C23-19) · [C23-20](#C23-20) · [C23-21](#C23-21) · [D01-06](#D01-06) · [D01-15](#D01-15) · [D01-17](#D01-17) · [D01-18](#D01-18) · [D05-05](#D05-05) · [D05-07](#D05-07) · [D05-10](#D05-10) · [D05-11](#D05-11) · [D06-04](#D06-04) · [D08-16](#D08-16) · [D09-05](#D09-05) · [D09-09](#D09-09) · [D09-12](#D09-12) · [D09-13](#D09-13) · [D09-16](#D09-16) · [D09-18](#D09-18) · [D09-20](#D09-20) · [D09-28](#D09-28) · [D09-32](#D09-32) · [E01-08](#E01-08) · [E01-14](#E01-14) · [E01-18](#E01-18) · [E01-20](#E01-20) · [E01-21](#E01-21) · [E01-22](#E01-22) · [E02-03](#E02-03) · [E02-07](#E02-07) · [E02-09](#E02-09) · [E02-19](#E02-19) · [E02-21](#E02-21) · [E02-22](#E02-22) · [E03-06](#E03-06) · [E03-12](#E03-12) · [E03-13](#E03-13) · [E03-18](#E03-18) · [E03-20](#E03-20) · [E03-21](#E03-21) · [E04-08](#E04-08) · [E04-10](#E04-10) · [E04-15](#E04-15) · [E04-32](#E04-32) · [E04-33](#E04-33) · [E04-35](#E04-35) · [E04-39](#E04-39) · [E04-41](#E04-41) · [F01-02](#F01-02) · [F01-06](#F01-06) · [F02-05](#F02-05) · [F03-04](#F03-04) · [F03-05](#F03-05) · [F03-06](#F03-06) · [F03-07](#F03-07) · [F03-09](#F03-09) · [F03-11](#F03-11) · [F03-16](#F03-16) · [F04-03](#F04-03) · [F04-04](#F04-04) · [F04-05](#F04-05) · [F04-15](#F04-15) · [F04-19](#F04-19) · [F04-20](#F04-20) · [F05-06](#F05-06) · [F05-08](#F05-08) · [F05-09](#F05-09) · [F05-10](#F05-10) · [F05-12](#F05-12) · [F05-13](#F05-13) · [F05-16](#F05-16) · [F06-02](#F06-02) · [F06-08](#F06-08) · [F06-10](#F06-10) · [F07-01](#F07-01) · [F07-02](#F07-02) · [F07-13](#F07-13) · [F07-14](#F07-14) · [F08-02](#F08-02) · [F08-06](#F08-06)

- **Partial**  [A01-01](#A01-01) · [A01-05](#A01-05) · [A02-10](#A02-10) · [A05-09](#A05-09) · [B15-03](#B15-03) · [E04-37](#E04-37) · [F04-16](#F04-16) · [F05-15](#F05-15)

- **Implemented**  [B12-10](#B12-10) · [C08-07](#C08-07) · [C08-11](#C08-11) · [C24-07](#C24-07) · [F08-05](#F08-05)

- **Proposal**  [B09-05](#B09-05) · [B11-03](#B11-03) · [C24-13](#C24-13) · [D07-02](#D07-02) · [D07-04](#D07-04) · [E04-43](#E04-43)

- **Refuted**  [A01-04](#A01-04) · [A06-08](#A06-08) · [A15-06](#A15-06) · [B10-01](#B10-01) · [C03-05](#C03-05) · [C20-01](#C20-01) · [D01-01](#D01-01) · [D08-20](#D08-20) · [D09-25](#D09-25) · [E02-18](#E02-18) · [E04-14](#E04-14) · [E04-38](#E04-38) · [F04-18](#F04-18) · [F05-07](#F05-07) · [F05-11](#F05-11) · [F05-14](#F05-14) · [F06-07](#F06-07)

[Journey](#map) · [Tickets](#tickets) · [World models](#models) · [Computational patterns](#patterns) · [Reading guide](#guide)
