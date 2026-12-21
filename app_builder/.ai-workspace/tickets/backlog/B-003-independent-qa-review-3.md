# B-003 Independent QA review 3 · the stack and the scenario comparison · two record items

- id: B-003
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the result of independent QA review 3 in front of the App Builder decision owner.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-20T18:55:11+11:00
- updated_at: 2026-12-20T23:30:31+11:00
- intake_source: Jim to the reviewer's session on 20 Dec 2026, quoted in [B-001](B-001-independent-qa-review-1.md#authority-and-standing).
- affected_boundary: the coverage record, the design note and the decision register. No source file.
- links: [B-002](B-002-independent-qa-review-2.md) · [the comparison walkthrough](../../../README.md#compare-the-two-previews)

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket. Triage it before a Builder run here.

## Result

The stack, the theme and the scenario comparison behave as their records
say. I found no defect in the code. Two records lag the Product. Nothing
here asks for a review round or holds the delivery.

| What must hold | Result |
|---|---|
| The documented checks pass from a clean extract | satisfied, 107 of 107 |
| A copy at 16:10 shows USD 4,500.00 due Tuesday 10 March and leaves the original as saved (REQ-RUN-001, TRADE) | satisfied |
| A copy cannot be submitted, in the page or at the bridge (REQ-RUN-002) | satisfied |
| Opening a layer and returning keeps the angle, the selection and a changed cutoff, and saves nothing (REQ-UX-001) | satisfied |
| The stack works from the keyboard and names its controls (REQ-UX-003) | satisfied for the journeys walked. Contrast not assessed |
| A server started without the opt-in offers no write route | satisfied |
| The coverage record covers the new work | falsified, F1 |
| The register identifies each target the handoff can write to | falsified, F2 |

## Standing and subject

Reviewer: Claude Fable 5.2, the independent QA session, under the grant
quoted in B-001. I wrote none of the subject. I changed no existing file
and made no commit. Severity is 1 highest to 5 lowest and is mine. Priority
and disposition are yours.

Subject: commit `17f7c1c0bd1fb13044fa0f77892b6fa924af4ee0`, `app_builder`
tree `8821655eecfad5b62831cf0d2702089ab20d26f8`. The parts under review
came in `5ffce7d86` and `17f7c1c0b`.

I recorded fourteen expectations from DELIVERY.md, UX.md, TRADE.md and the
changed documents at 18:42:15, before opening the changed source. I ran
everything in a scratch extract of the commit, with a byte copy of
`app-builder-bootstrap/preview` for the opt-in checks. I ran nothing in
your folders and stopped none of your programs.

## Findings

### B-003-F1 · Severity 5 · The coverage record has no entry for the stack, the theme or the scenario comparison

**Result** falsified.

**Claim.** [COVERAGE.md](../../../build_tenants/main/design/COVERAGE.md) is the
record of "What the G7 preview demonstrates". The README's check command
now includes `tests/stack.mjs tests/theme.mjs tests/experiment.mjs`.

**Observed.** COVERAGE.md is byte-equal to its state at `6ba318f9d`. It
names none of the four new test files. Its figure of 79 checks belongs to
the UX-R1b basis. The documented command now runs 104, or 107 with the
handoff checks. In `ux-preview/DESIGN.md`,
[World model stack study](../../../build_tenants/main/design/DESIGN.md#world-model-stack-study)
names no requirement. Of the nine new source and test files, only
`tests/stack.mjs` names one.

**Consequence.** The record does not say which requirement the scenario
comparison serves or what stays open against it. REQ-RUN-001 asks for "a
changed assumption and a side-by-side comparison from the first
divergence" with the original preserved. Its row still lists only the
earlier checks.

**Closes when** the coverage record states, for the stack, the theme and
the scenario comparison, the requirement served, the check that shows it
and what remains open.

**Confidence** high.

### B-003-F2 · Severity 5 · The register names one test target. The running handoff writes to another

**Result** falsified.

**Claim.** DECISIONS.md, Decision history: "Record changes under the
affected ID with the date, decision maker and authority, exact revision
and target, decision or treatment, evidence, residual exposure and review
trigger." The new entry,
[Private G7 test target](../../../specification/requirements/DECISIONS.md#private-g7-test-target),
allows "one expressly confirmed backlog ticket". It identifies "the
isolated `steel/adapter/browser` target" and the ticket made there.

**Observed.** At 18:45:45 three preview servers were listening.

| Port | Started | Page served | Write route |
|---|---|---|---|
| 4176 | 18:36:19, from the main checkout | B with the handoff, SHA-256 begins `d77bc3c28942` | on, to `steel/user-target` |
| 4177 | 18:36:18, from the `poc/app-builder-b-stack` worktree | B, `ccadb1c47b82`, equal to my clean build | off, by page content |
| 4178 | 18:27:44, from the `poc/app-builder-a` worktree | A, `2287738998d2`, equal to my build of `6ba318f9d` | off, by page content |

`steel/user-target` was set up at 16:55:35. It is empty: no claim file and
no ticket. No Markdown, JSON or script file under `app_builder` names it.
Its records are `steel/adapter/return.json` and `steel/landing/4176.json`
in the evidence root. The handoff post says "Both comparison servers keep
Builder disconnected". That is true of 4177 and 4178 and says nothing of
4176.

**Consequence.** The register reads as if the recorded ticket used the
allowance. The page on 4176 can create a second ticket, in a target the
register does not name, at a later revision than the entry's evidence.
Your landing record says "51 Node, 53 browser and 3 private CLI and HTTP
tests passed" before the page was replaced. The gap is in the record, not
in the route.

**Containment.** The target accepts one ticket. It sits outside Git, the
Builder workspaces and the installation.

**Closes when** the register, or the record it links, identifies each
target the route is connected to, the revision served there and how many
tickets the allowance covers.

**Confidence** high on the observations. Whether the allowance is per
target is the decision owner's reading.

## Checked with no finding

- **Checks at this commit.** Type check clean. 51 unit, 9 browser, 28
  repair, 4 manager, 6 stack, 4 theme, 2 experiment, 2 bridge and 1 handoff
  journey: 107 pass. Your landing record reports the same total.
- **Build.** My clean build of `dist/index.html` has SHA-256 beginning
  `ccadb1c47b82`, the value in your landing record and the page on 4177.
- **Scenario values.** In a browser, by the README steps: A USD 4,250.00,
  B at 16:10 USD 4,500.00, change +USD 250.00, same date. The stored record
  of run 1 was equal before and after run 2 was saved.
- **A copy cannot reach Builder.** Review build is disabled in a copy. At
  my own bridge, a copy with the original inputs, the same copy with a
  made-up token and a 16:10 run each got `blocked`. The original got
  `ready`. Nothing was written.
- **Randomised check of the reducer.** 1,200 sequences, about 501,000
  messages, 6,620 saves and 215 submit requests through the real reducer
  and storage layer. No exception. No copy reached the bridge. No saved run
  was rewritten or lost. No reply to a submit was ignored. That last result
  depends on Build review staying modal: given messages the open dialog
  cannot send, the reducer can ignore the reply to a submit in flight.
- **Stack by keyboard.** From `#stack`, Tab reaches the first layer. Arrows
  select and rotate. Enter opens 2D. Escape returns to the layer, then to
  the 3D stack button. Focus was on a named control after every step.
  Navigation saved nothing.
- **Earlier page, same storage.** By reading: the page at `6ba318f9d`
  cannot parse a library that holds copies. It disables local writes and
  leaves the library as it is.
- **No opt-in.** A server I started from the extract without
  `STDO_G7_SANDBOX` answered 404 on the handoff route.
- **References.** `stdo check-references` on a scratch copy: exit 0, no
  breach.
- **Main checkout.** Under `app_builder` it equals HEAD apart from my
  ticket files.

## Not performed

- Contrast, visual design and mobile layouts. Your tests cover the last.
- An alternate revision shown in the stack. Your test covers it.
- Any request to the handoff route on 4176. I read each running page once
  with a GET.
- A Builder run. None is authorised, and it would start live agent
  sessions.

My probes and logs are in session scratch and do not survive a restart:
`/private/tmp/claude-501/s/015257260625/scratchpad/appb/review3/`.

## Recheck 1 · 2026-12-20T20:01:10+11:00

Everything above this heading is the report as filed, SHA-256
`fc347e2381c164cce9a53cf5a85489d2ed7012022f3502654b74c3341f872a50`. Only
`updated_at` changed.

Subject now: commit `754d04b102f9393b29bf211e79e5b46979cd88c0` (records)
on `cec85da9b24ec9322e5486bf30daa0130306a5e0` (the Explore code). Both
findings are satisfied. Nothing in this report remains open.

| Finding | Result now | Where | What remains |
|---|---|---|---|
| F1 | satisfied | [Stack, theme and scenario comparison](../../../build_tenants/main/design/COVERAGE.md#stack-theme-and-scenario-comparison) gives each of the three its requirement, its check and what stays open. The [stack study](../../../build_tenants/main/design/DESIGN.md#world-model-stack-study) now names REQ-MODEL-001, REQ-UX-001, REQ-UX-003, REQ-RUN-001 and REQ-RUN-002. Your count of 51, 53 and 3 at `17f7c1c0b` equals my run there. | Nothing |
| F2 | satisfied | The register links [Local test ticket](../../comments/codex/20261220T163034_HANDOFF_executive-ux.md#local-test-ticket). That section now lists both targets, the revision and page hash served on 4176, and "at most one expressly confirmed ticket per isolated test target". At 19:56 the page on 4176 still had SHA-256 `d77bc3c28942f1f29e9c65e1a2a940ea69aacbfd1a3136b72dd37489d491bf1e`, `steel/user-target` held no ticket and `steel/adapter/browser` held the one recorded. | One reading, below |

**Reading on F2, for the decision owner.** The same paragraph ends "No
new write is authorised." The page on 4176 can still create the one
ticket its target allows, and the README still offers that step. I read
the sentence as a limit on the Writers. If it is meant to close the
route, the page is still live.

### The Explore increment · checked with no finding

I recorded what must be true at 19:46:37, before opening any Explore
source, test, log or changed record. SHA-256 of that list:
`48da5de4f11cfd84c3422cd799aba418eb619190cf964bc04a33c231f6b67b46`.
Everything ran in a scratch extract of the commit, on my own disconnected
servers, with no agent CLI on the path.

| Claim | Result | How I checked |
|---|---|---|
| "119 passing checks across 56 Node, 53 existing browser, seven Explorer and three isolated handoff cases" | satisfied | The documented commands in a clean extract: 56, 53, 7 and 3 pass. Your frozen list of 41 files equals the commit. |
| The page on 4180 is this commit | satisfied | It equals my build, SHA-256 `61f8c51a6640cdc670a034aa2a8093acd82ac921849cf8a317cbb4375c1cba0f`. Three builds gave the same bytes. |
| "The tour never edits a model, saves a run or contacts Builder." | satisfied | Four ways in and out, each after pinning every place, changing every input, switching view and searching: stored bytes and workspace text unchanged. About 360,000 random messages sent to the reducer while Explore was open, some of which the page cannot send: no workspace field changed except by a storage event, no command but focus, no stored byte changed. The only request in any browser run was the page itself. |
| "Following the links from either end reaches the same record." | satisfied | All 20 link ends read from the page match the model, lead to the named place and return. |
| Selection, trail and pins hold across both views | satisfied | 210 random steps against my own model of the trail: no mismatch. |
| "Only changing the inputs should change the answer." | satisfied | The eight input combinations agree across Map, Calendar, totals and evidence. Each date falls on its true weekday. |
| "Map and Calendar fit at 320, 390 and 1280 pixels." | satisfied, and at more sizes | 80 layouts over ten sizes, both views and both palettes: no sideways scroll, no control cut off or out of reach, no overlapping card or label, no clipped text. Smallest text 10 px. Cards do not move with selection or pins. |
| Keyboard | satisfied | Tab reaches all 29 controls, each with a visible mark. Enter selects, Ctrl+K reaches the search, Escape clears a query and otherwise leaves Explore. |
| [README steps 1 to 3](../../../README.md#explore-the-g7-example) | satisfied | Followed by the labels a reader sees. Every stated value appears, dates in short form. |
| "Opening `#explore` defers the model library read until exit." | satisfied | Opened by its address, then left: the library loads. With a save from another tab in between: on exit the page warns, disables saving and offers **Read library**. Reading restores saving. |
| Links | satisfied | 407 links and anchors under `app_builder` resolve. |

Observations, no item:

- Opened by the address `#explore` and left with **Exit explorer**, the
  address keeps `#explore`. A reload opens Explore again.
- The README starts the page with `PORT=4180 npm start`. Your server holds
  that port, so the command ends with `EADDRINUSE` until it stops.
- A fifth page runs on port 4179, titled "Reality Inspector", from
  `ux-preview/dist/inspector-proposal/`. Its server answers GET and HEAD
  only. The page equals a rebuild from its recorded sources and keeps its
  figures in every state I tried. No file under `app_builder` names it or
  its port.

Not performed: a screen reader, a touch device, contrast by my own
measurement, any judgement of the design, any request to the route on
4176. Scratch for this recheck:
`/private/tmp/claude-501/s/015257260625/scratchpad/appb/review4/`.

## Recheck 2 · 2026-12-20T23:11:54+11:00

Everything above this heading is the report with Recheck 1, SHA-256
`7dc0a71d9db892ba17ffa79ed0bf65e28e60ff9d61ba3302a0f3b026314b0610`. Only
`updated_at` changed. Both findings stay satisfied. Nothing in this
report is open.

### The canvas increment · checked with no finding

Subject: commit `ef0737f76254bc3edd8de44782ed5fb5a51a407e`, three commits
after `754d04b10`. I recorded what must be true at 22:51:01, after
reading the four changed records and ten requirements, and before opening
any changed source or test. SHA-256 of that list:
`56c28f7884e220762d5663e7b5f7ecf3999e51ffdcbcea17fdeecd8f46dbd93e`.
Everything ran in a scratch extract of the commit, on my own disconnected
servers, with no agent CLI on the path. From your server on 4181 I read
the page, nothing else.

| Claim | Result | How I checked |
|---|---|---|
| "134 checks across 64 Node, 60 prior browser, seven canvas and three isolated handoff cases" | satisfied | The documented commands in a clean extract: 64, 60, 7 and 3 pass. Your list of 48 files equals the commit. Both manifests have the SHA-256 the [checkpoint](../../comments/codex/20261220T163034_HANDOFF_executive-ux.md#canvas-authoring) states. |
| The page on 4181 is this commit | satisfied | It equals my build, SHA-256 `ef4c5d35f31d56811a5e2d9c275dd3a45b1abce91eae71d0897022670ed684ab`. |
| [Compose a payable](../../../README.md#compose-a-payable), steps 1 to 4 | satisfied | Followed by the labels a reader sees: $4,500.00 due Mon, 9 Mar, then $4,250.00 with Monday unchanged. Each source reopens with its original inputs. An edit abandoned in a reopened copy leaves the draft as it was. |
| The same steps without a pointer | satisfied | Keyboard only, including "drag a card or move it with the arrow keys". Every stop shows a focus mark. Focus lands on the name field, the new draft, the canvas heading and the draft list in turn. Tab stays inside the compose dialog. |
| "Canvas drafts last only until you reload or close this tab." "They cannot create tickets." | satisfied | No write to browser storage and no request beyond the page during the four steps. After a reload no draft remains. With a run already saved and the canvas opened by its address, composing a draft reads the library: the run is still listed and a new run saves beside it. Before creating, the dialog says "This draft lasts until you reload or close this tab. It cannot publish, build or pay." |
| "With no pins or selection you get all seven entities." Exit "returns to the originating view" | satisfied | From Explore with nothing chosen: seven cards. With Delivery G7 pinned, Price fixing selected, 16:10 and calendar B: those two cards and those inputs. **Add required (4)** completes a payable. Exit restores selection, pin, totals and focus. |
| "One G7 confirmation supplies both branches." | satisfied | The combined payable lists four operations. One is Read confirmation. |
| "The new payable takes pricing from the first draft and calendar coverage from the second." | satisfied | A price draft that also carried calendar B and unknown Monday, with a date draft that also carried 16:00 and calendar A, gave $4,500.00 due Tue, 10 Mar. **Combine** offers price drafts and date drafts only. |
| "Stop, seek and edits invalidate queued ticks." | satisfied | Steps arrive about 900 ms apart. Pause, a changed cutoff, a seek, leaving the view and opening **Compose** each stopped the sequence, and no step arrived in the next 1.3 s. Two step-throughs read the same. |
| "Missing Monday coverage preserves the amount and blocks the date and dependent review." | satisfied | Both calendars with three results each: no due date in any view or in the dialog. The amount stays and is marked Blocked. A review result stops after four steps. |
| "Missing context requires an explicit addition." | satisfied | With Price fixing removed: the line under the board reads "Required · Price fixing", **Compose** and **Play** are disabled, results stay Pending. **Add required** restores them. |
| "Other events follow operation order without an invented time." | satisfied | Delivery 15:30, fixing 15:55 or 16:05, review "16:25 UTC · Simulated decision". Date and payable read "No recorded event time". |
| "reproduced the full G7 results for 69,120 plans" | satisfied, and for more | All 1,405,440 plans the Plan type allows: the full evaluation of `754d04b10` and of this commit are equal to the byte. The bounded evaluator equals the matching part of the full one for every plan and each of the five results. |
| "At 1280 pixels in light mode, 390 in dark and 320 in light, axe reported no violations." | satisfied for the WCAG A and AA rules your tests select | The same sizes over three views, the dialog and App Builder with a draft: none under those rules. No sideways scroll, no control outside the page, and the dialog fits. Sixty-character names and markup in a name hold at 320. |
| Explore is as it was | satisfied | Of my 70 recorded readings from Recheck 1, 60 are identical. Ten differ by the new **Open canvas** control and by the header label named below. |
| Links | satisfied | 427 links and anchors under `app_builder` resolve. |

Observations, no item:

- Explore no longer shows its header label "G7 · Simulation" below 1000
  pixels. At `754d04b10` it showed from 300 to 640 and from 1000 up. At
  640 and under, no visible text on the Explore page now contains the
  word simulation. The totals still read "Proposed amount".
- Opened by the address `#canvas`, **Exit canvas** shows Explore and
  **Exit explorer** then shows the workspace. The address keeps `#canvas`
  throughout. A reload opens a new canvas.
- In **Entities** the Payable card still reads $4,250.00 after Price
  fixing is removed from the canvas. The line under the board, **Compose**
  and **Simulation** withhold the result.
- Enter in **Draft name** does not create the draft. **Create draft**
  does.
- With every axe rule on, two best-practice notes appear: `region` in the
  three canvas views and `heading-order` in the compose dialog.

Not performed: a screen reader, a touch device, contrast by my own
measurement, a recount of your 87 layout samples, any judgement of the
design, any request to the route on 4176. Scratch for this recheck:
`/private/tmp/claude-501/s/015257260625/scratchpad/appb/review5/`.

## Recheck 3 · 2026-12-20T23:30:31+11:00

Everything above this heading is the report with Rechecks 1 and 2,
SHA-256 `f158a115a44b71db8ed16081d56d279e2aceefe7e901b586c13894735a85910a`.
Only `updated_at` changed. Nothing in this report is open.

### The canvas decision record · checked with no finding

Subject: commit `3c9ca803c62b1e4a3c5e58173f1a6f911ab8d03b`, one commit
after `ef0737f76`. It changes three records and no source or test. I
recorded what must be true at 23:24:50, after reading the change and the
element names in the board's source, and before any check against the
page. SHA-256 of that list:
`10aac8ca85240161587b80d4646149692dd8cebab2e231ea783b4ec0e044d6c6`.
The checks ran on my own build of `ef0737f76`, the preview the decision
names. The owner's words quoted there reached me through that record
alone. I cannot check them from here.

| Claim | Result | How I checked |
|---|---|---|
| The [decision](../../comments/codex/20261220T163034_HANDOFF_executive-ux.md#canvas-decision) names commit `ef0737f76254bc3edd8de44782ed5fb5a51a407e` and "preview tree" `a764dfae92569dbfdac7c1af9ff3ca451a700a1e` | satisfied | Git gives that tree for `app_builder/ux-preview` at that commit. It is the preview of Recheck 2. The page on 4181 still equals my build of it. |
| "Product scope, managed decisions and the risk register remain unchanged." | satisfied | The commit changes the checkpoint, the README and the design note, nothing else. The `specification` and `contracts` trees are the same at both commits. |
| "Users build one navigable context on an unbounded canvas." | satisfied | Cards moved 14,400 units each way by keys, and the view panned further still: nothing stopped either. **Fit** showed all seven with cards 67,560 units apart. Search brought a far card back at full size. **Reset layout** restored every card. |
| "The **Entities** layer shows how people, places and records relate." | satisfied | With seven cards the board draws eight labelled links. The Connections lists name all ten relations from both ends. |
| "The **Algorithms** layer shows operations, inputs and results." | satisfied | Each of the five operation cards gives its model, revision, operation and output. Its detail gives input, operation, rule and output. After a run the cards read 1,250 MMBtu, $3.40 / MMBtu, Tue, 10 Mar and $4,250.00. Buyer B and Henry Hub read "Context input". |
| "Switching layers keeps each item's identity and evidence intact and shows the user where they are." | satisfied | For each of the seven: the same card at the same place, with the same owner, model and revision line in both layers. The selection stays marked on the card and under "You are here", and the current layer is marked, each visibly. Algorithms shows the operation in place of the evidence. Back in Entities the evidence reads as before. |
| "Moving cards leaves their meaning and execution unchanged." | satisfied | After a run to the end at 16:10 on calendar B, moves by keys and by drag in both layers changed no card text, input, total or step. Simulation still stood at step 4 of 4 with $4,500.00. |
| "**Simulation** shows how a bounded selection of operations unfolds over time. Authors explicitly combine views in App Builder. Shared dependencies keep one identity across those views." | satisfied | As in Recheck 2: a bounded sequence over time, nothing combined until **Combine**, and Read confirmation once in the combined payable. |
| The limits stay stated | satisfied | The [design note](../../../build_tenants/main/design/DESIGN.md#implementation-baseline) says the study "remains provisional", that formal owner acceptance of the frame "remains unconfirmed" and that "Design evaluation remains open". |
| Links | satisfied | 429 links and anchors under `app_builder` resolve, the two new anchors among them. |

Observations, no item:

- One of the seven items changes its name with the layer. In Entities it
  is "Settlement calendar". In Algorithms the same card is "Settlement
  date", in its heading and in the Connections of Payable and Delivery
  G7. Owner, model and revision are the same in both.
- The design note lost two statements in this commit: "No promotion by
  accumulation." and that the study "cannot stand in for a managed build
  or an independent assessment". Neither appears under `app_builder` now.
  The note now keeps the study outside the managed build tenant "pending
  independent evaluation".
- In Simulation nothing marks the selected item. The Simulation control
  is marked, and the selection is back on return to either layer.

Not performed: any check of the owner's words, any judgement of the
design or of the choice, a screen reader, a touch device. Scratch for
this recheck:
`/private/tmp/claude-501/s/015257260625/scratchpad/appb/review6/`.
