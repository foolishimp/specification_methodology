# Harbour Works and the Builder window

[Current checks](evidence-recursive-v4.0.0-beta.4.json) · [Zones](evidence-zones-v4.0.0-beta.4.json) · [Wheel direction](evidence-direction-v4.0.0-beta.4.json) · [Shift target](evidence-shift-v4.0.0-beta.4.json) · [Detail and instruments](evidence-detail-v4.0.0-beta.4.json) · [Private moves](evidence-position-v4.0.0-beta.4.json) · [Arrange to fit](evidence-arrange-v4.0.0-beta.4.json) · [Drill through](evidence-drill-v4.0.0-beta.4.json) · [Initial tuning](evidence-tuning-v4.0.0-beta.4.json) · [Prior zoom](evidence-zoom-v4.0.0-beta.4.json) · [Split views](evidence-split-v4.0.0-beta.4.json) · [Example independence](evidence-independent-v4.0.0-beta.4.json) · [Earlier visits](evidence-visits-v4.0.0-beta.4.json) · [Earlier controls](evidence-controls-v4.0.0-beta.4.json) · [Composition](evidence-composition-v4.0.0-beta.4.json) · [First zoom](evidence-navigation-v4.0.0-beta.4.json) · [Earlier editor](evidence-editor-v4.0.0-beta.4.json) · [Design and controls](DESIGN.md) · [STDO beta.4 results](evidence-v4.0.0-beta.4.json) · [STDO 3.3.6 results](evidence-v3.3.6.json) · [T-037 restart](../../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#clean-restart) · [Independent findings](../../../../../.ai-workspace/tickets/backlog/B-009-independent-qa-review-9.md)

The local owner performed the same six commands with zero, one and three readers. Each run of the schedule produced the same command history, traces and simulated charges. Separately, a browser reading 13 Builder frames visited 13 placement rows even with 100,000 additional positions outside its window. Each of the nine checks detected a deliberately faulty implementation.

## Try it

Use the main tenant’s existing packages, Playwright Chromium, Node 24.7.0 and the private installation. From the repository root run

```sh
cd app_builder
. ../scripts/stdo-env.sh
cd build_tenants/main/studies/world-canvas/trial
node preview.mjs
```

Open the private loopback URL. The owner runs the first command immediately and another every four seconds until the sixth. Closing the tab leaves it running. Reopening connects to the current position. The process keeps all seven positions, including the starting state, for up to twelve hours. Ctrl+C stops it.

- Leave A following and B pinned at command 1. At command 6 choose **Show copy** in A. Its wind farm supplies the east terminal. The original remains visible in B.
- Select position 3 in B to compare the 15 kW terminal with the 5 kW copy. The figures show the last completed run at the selected position. Changing the camera or the position never issues a Run.
- Focus a map and use the arrow keys or Home. Choose a site to see its application and revision. A new terminal is a separate application with its own identities.

| Command | Application | Wind | Power charge | Net P&L |
|---|---|---:|---:|---:|
| 1 | Energy terminal | 10 kW | $6 | $15,894 |
| 3 | Revised terminal | 15 kW | $9 | $15,891 |
| 6 | East terminal | 5 kW | $3 | $15,897 |

For the static case run `node preview.mjs --builder`. Choose **Method sections** and pan down. The [verified adapter](../viewport/builder.mjs) reads 13 frames and 26 headings with 176 declared references. No agents run. The [original inspection page](../viewport/README.md) remains available for tracing individual references and the omission. Its previous 1,712-byte measurement applied to the index result alone.

## Repeat the nine checks

The current record pins the editor, its [Lean sources and generated
rules](../../../design/editor/README.md#governing-the-canvas-controls)
and the shared map adapter, model example and Navigation 5 sources. These nine
checks cover observation and execution. The
[editor journey](../../../tests/canvas-navigation.test.ts) separately checks
wheel and touch input, sideways travel, reversal, nested placements, a
replaced supply, edits to one copy, divider movement and reopening four
views. It also checks browser pinch on four maps, keeps a visit to East,
reopens a pinned question and moves the HUD. [Observer tests](../../../tests/observers.mjs) check access changes,
older saved layouts and input behaviour against the original experiment.

From the same directory run

```sh
node check.mjs --verify
node --test boundary.test.mjs
```

[check.mjs](check.mjs) runs the unmodified candidate first. For each control it starts a fresh test process with [one in-memory edit](mutate.mjs). The [same exercise](exercise.mjs) must exit unsuccessfully at the named check and report the observation. A missing import, ambiguous mutation or process failure fails the harness. The preview loads no faults. Use `node check.mjs` for a new observation without comparison. The optional `--record` creates a file named for the verified release, such as `evidence-v3.3.6.json`, and refuses to overwrite one.

## STDO 3.3.6 on 28 December 2026

All nine checks passed and all nine faulty versions failed the intended check. Replay matched 338 responses across positions 0–6. The mixed-position fault first appeared at position 1. The fixed window still used 16 cell probes, 13 placement reads and a 3,941-byte HTTP body at all four sizes.

The adapter checks the selected Method URI, manifest and each section receipt against the Multiverse definition. The [test clock](probe-owner.mjs) now pulses every 250 ms. A reader that first sees a later command explicitly selects saved position 1. The test requires a reply to that request, concurrent reads across at least three intermediate positions and a replay of every answer. The preview still advances every four seconds.

## Original STDO 3.3.5 results

The [original evidence](evidence.json) belongs to commit `6d2feaa0c` with its original 3.3.5 installation. Retain that source and environment together for historical comparison.

The first recorded run on 27 December 2026 observed the following. The number of concurrent reads varies with scheduling. Verification compares the source identities and the stable observations, and checks that the overlap and mixed-position assertions still hold.

| Check | Candidate result | What the faulty version did |
|---|---|---|
| 1 · No readers | Six commands, three evaluator calls, 54 steps, zero reads | Waited for the first read and committed nothing |
| 2 · Independent readers | Byte-identical histories with zero, one and three HTTP readers | Issued Run on first read, increasing the count to four and the steps to 72 |
| 3 · Stalled delivery | Six commits, one outstanding delivery and five notices coalesced | Waited for acknowledgement and stopped after command 1 |
| 4 · Hostile local reader | Six replies altered, six subsequent reads intact, unchanged history | Shared the last result, corrupting all six checks and the history |
| 5 · Single position | 180 answers matched replay across positions 0–6 | Returned the preceding status at position 1 |
| 6 · Work | 16 cell probes and 13 rows at 39, 390, 3,900 and 100,039 placements | Visited every row while rendering the same 13 controls |
| 7 · Payload | 3,941 bytes at every size, identical apart from revision | Leaked project totals, changing the body at each size |
| 8 · Crowding | 4,009 visible centres in four regions, 695 bytes, zero detail rows for both group counts | Included outsiders, counting 4,122, then exceeded the budget with 2,000 groups |
| 9 · Stable identity | Removing Types refused the saved lookup. Constitutional chain kept its name and position. | Reused the old address for Change classes |

The [additional checks](boundary.test.mjs) cover access withdrawn during a delayed read, invalid inputs, small byte budgets, crossed browser replies, pinning, closing every page during execution and reconnecting. They also exercise the desktop and narrow dark views with automated accessibility checks.

## What was measured

**Execution.** The [owner](owner.mjs) uses the original [workspace transition](../workspace.mjs) and [application evaluator](../candidate/machine.ts). Each timer pulse schedules one command. A commit retains the command, project digest and any run trace. The [child process](probe-owner.mjs) independently counts evaluator calls, including calls whose result might be discarded. The parent receives the final audit over private IPC. [Readers](live.test.mjs) query the same owner while commands are arriving. The three roles are following, pinned and panning. Replay and direct enumeration check answers against their named prefixes. A pulse is a logical position. The synthetic charges measure the business example. No machine time or hosting cost is inferred.

**Observation.** The [same adapter](read.mjs) uses the staged v3 platform read and reply checks on both paths. It supplies the owner’s local record grant, the request and a page of at most eight schedule events at a fixed position or the static catalogue root. A window and budget extend the question locally. The [shared protocol](../../../parallel/CONTRACT.md#public-calls) stays unchanged. The browser has no write route. A selection can name one identity in the authorised window. A page of coincident placements requires the same revision. Earlier schedule pages require the same saved position. A request bound to an obsolete layout revision is refused.

**Placement.** The [catalogue](catalogue.mjs) uses frame name and role or file and heading for identity, with saved cell coordinates retained across the tested change. A rename requires a new identity in this trial. The [grid](grid.mjs) indexes permitted centres at publication. Each read covers up to eight by eight whole cells. Dense reads sum cell counts only inside the question. [Growth checks](spatial.test.mjs) add synthetic, explicitly distant rows to the real 39 placements before indexing. They count table reads, rendered controls and the complete JSON response body received by Chromium, excluding HTTP headers. Both dense cases add 4,000 local placements, first in two groups and then in 2,000 groups. Outside rows must never enter the total.

## Limits

This is a new read-only pane using the existing canvas artwork and machine. The [authoring canvas](../README.md) now uses the same spatial index for its editable World and Systems views. The trial has one authorised local record scope and no multi-tenant visibility model. The grid takes space and construction work proportional to the project. Each retained position owns an index. The default schedule has six commands. A [longer check](../../../tests/observation.mjs) retained 600. Publication storage still grows with saved positions. Search, network latency, total memory, CPU time and arbitrary cameras have no measured bound here.

The schedule advances while readers observe. Each individual evaluation is synchronous. Continuous computation within one Run, cloud scheduling and production scale remain open. The checks are Writer evidence for the local trial. Independent recheck, product adoption, acceptance and release remain separate decisions.
