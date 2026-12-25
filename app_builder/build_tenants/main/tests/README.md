# Tests

Install dependencies with `npm ci` at the tenant root and make Playwright Chromium available there or set `CHROMIUM_PATH` to a compatible executable. Run `npm test` there or invoke [run.sh](run.sh) by path from any directory. The runner unsets `STDO_G7_SANDBOX`, builds the [candidate](../code/README.md#code), then runs Node, loopback server and disconnected browser tests. A failure stops the runner.

The separate `npm run test:handoff` exercises the [bridge](bridge.mjs) and [ticket journey](handoff-browser.mjs) with a private installed `STDO_PREFIX` and disposable local targets. It can create a real test ticket. Use only within the [private target decision](../../../specification/requirements/DECISIONS.md#private-g7-test-target).

## Simulation checks

For the frozen local comparison, give the participant only the [challenge](PLAYER.md). Use the [independent walkthrough](PLAY_REVIEW.md) separately. Verify the exact subjects before relying on the expected outcomes.

From this tenant with Node 24, run the [one-slot proof](../design/PLAY.md) and save its result in a fresh directory. The console example runs without a host. Open the saved file in `dist/play.html` using **Open run**.

```sh
unset STDO_G7_SANDBOX
npm run build
trial=$(mktemp -d)
node code/simulation/example.mjs > "$trial/decision.json"
node --test tests/simulation.test.ts tests/delivery-play.test.ts tests/runner-change.test.ts tests/queue-setup.test.ts tests/inspection.test.ts tests/simulation.mjs
```

If the original induction package is available, give its exact project to the [binding check](simulation.test.ts) and [MCP hosts](private-interchange.mjs). Compare the resulting run with the retained example.

```sh
export MV_INDUCTION="$PWD/dist/multiverse-lab/stdo-builder-induction/project.json"
node code/simulation/example.mjs "$MV_INDUCTION" > "$trial/from-review.json"
cmp "$trial/decision.json" "$trial/from-review.json"
node code/simulation/inspection/example.mjs "$MV_INDUCTION" > "$trial/evidence.json"
cmp "$trial/evidence.json" code/simulation/inspection/retained.json
node --test --test-name-pattern T-026 tests/simulation.test.ts tests/inspection.test.ts tests/private-interchange.mjs
```

The build [checks the rule source identities](../code/simulation/check-pins.mjs). Preserve older implementations when adding a revision. An intentional rules change needs a new identity and replay checks. Changing only the display leaves rule identities alone.

The [shipment tests](delivery-play.test.ts) check role visibility, cutoff, changed inputs, fresh decisions, invalid restarts and independent bundling. Both MCP workspace hosts test a private delivery trial without the induction. The [runner change checks](runner-change.test.ts) and [player journeys](simulation.mjs) cover both directions, replay through a rewound fork, semantic refusal, separate downloads and byte-for-byte return. These are bounded local cases. They do not supply a human walkthrough.

[Builder setup checks](queue-setup.test.ts) verify 256 combinations of slot count, bound and exact runner. The player checks run a complete copy, restore a rewound source and refuse a changed setting. For the packaged samples, load `two-slots.json` and `three-events.json` in turn. Return to the starting setup after each. Compare that run with `decision.json`. The [package check](play-package.test.ts) verifies both named view examples against the public file digests observed during the two-profile test.

With the verified induction, run `node --test --test-name-pattern scripts-only tests/simulation.mjs tests/private-interchange.mjs`. This checks the [packaged review](simulation.mjs) and a restricted workspace panel. Both keep the sandbox at scripts only. Exercise a two-slot setup copy, a personal bookmark and a named view without form submission. The normal workspace test also allows downloads for explicit transfers.

In [World Builder](world-view.mjs), exercise keyboard zoom and Fit with unchanged content. A separate first-layout case delays the observer for the board. The rendered model must match its actual viewport even before that notification.

The [board checks](play-panel.mjs) measure names, values, focus and the visible floor on restart. The [prediction journey](play-prediction.mjs) checks both cameras, the active track, a role switch and a rewind. Run the [private workspace cases](private-interchange.mjs) for the same prediction in a browser and scripts-only MCP App. Compare traffic before and after the player closes.

### Build one simulation capability

From the main tenant, run the [isolated source tests](play-modules.test.ts) and the [event checks](replay-boundary.test.ts) with the installed dependencies. Then copy the [local module export](../code/simulation/modules/README.md) to an empty location outside the checkout. Only the build needs the application dependencies.

```sh
node --test tests/play-modules.test.ts tests/replay-boundary.test.ts
example=$(mktemp -d)
node code/simulation/modules/build.mjs --only replay --out "$example/replay"
node "$example/replay/check.mjs" --example
node code/simulation/modules/build.mjs --out "$example/all"
(cd "$example/all" && shasum -a 256 -c SHA256SUMS && node check.mjs)
```

The [build](../code/simulation/modules/build.mjs) accepts one of `compose`, `replay`, `queue-1`, `queue-2`, `view-1` or `view-2`. Omit `--only` for all six Builder modules. The tests copy just the required sources into temporary checkouts. Each standalone build must match its counterpart byte for byte. They also replace just the second display in a disposable copy, run all four pairings, restore the earlier display and repeat. Never replace a retained candidate.

Select the independent [visibility comparison](../code/simulation/modules/VISIBILITY.md) with `--only visibility-1`. The [contract checks](visibility.test.ts) use permitted accounts and the real Shipment 42 projection. The isolated module needs no case file or simulation runner.

```sh
node --test tests/visibility.test.ts
node code/simulation/modules/build.mjs --only visibility-1 --out "$example/visibility"
(cd "$example/visibility" && shasum -a 256 -c SHA256SUMS)
```

### Handover checks

Run [the scheduler](schedule.test.ts) independently, then run [G7](handover.test.ts). Open the output files in **G7 handover**. The lost-reply examples stop before you check the record.

```sh
node --test tests/schedule.test.ts tests/handover.test.ts
handover=$(mktemp -d)
for scenario in reduced cycle away lost restricted other
do
  node code/simulation/handover/example.mjs "$scenario" > "$handover/$scenario.json"
done
```

Compare all 625 four-task, single-reply graphs to a separate reachability calculation. In the G7 case vary three or four workers, lock retention, availability, delivery of the reply, three record conditions and both decisions. This covers 96 combinations, including settings that have no effect after an earlier stop. Restore the file at every new branch event. The [workspace hosts](private-interchange.mjs) exercise the private examples, wrong-revision recovery, closing and reopening. No real decision is requested.

### Package the player

Build from the main tenant with Node 24. Start in a fresh directory. Include the verified project when it is available.

```sh
unset STDO_G7_SANDBOX
npm run build
play=$(mktemp -d)
node code/simulation/package.mjs --out "$play/examples"
(cd "$play/examples" && shasum -a 256 -c SHA256SUMS)
```

With `MV_INDUCTION` set as above, add the optional exact project and [test its public entry points](play-package.test.ts).

```sh
node code/simulation/package.mjs --out "$play/complete" --induction "$MV_INDUCTION"
(cd "$play/complete" && shasum -a 256 -c SHA256SUMS)
MV_TEST_SIDECAR="$play/complete/kit/mcp.mjs" node --test --test-name-pattern T-026 tests/private-interchange.mjs
```

Start with `index.html` and the [walkthrough](../code/simulation/WALKTHROUGH.md). The [packer](../code/simulation/package.mjs) checks the supplied project digest and retained evidence before creating the destination. Repeat into a different directory. Compare the files with `diff -qr`. Preserve the original directory if an operation stops partway through.

The [offline destinations tests](simulation.mjs) exercise **Projects** with and without the optional induction. Assert one explicit local navigation per link, an isolated tab, no referrer, no transfer of the run, and return to the paused event and camera. The ordinary `dist/play.html` has no project links.

## Sidecar checks

After `npm run build`, run `node --test tests/sidecar.test.ts tests/executive-sidecar.mjs`. The [replay](sidecar.test.ts) and [browser journeys](executive-sidecar.mjs) use the unchanged [challenge project](../../../examples/self-evolution/challenge-project.json). A local SDK client starts the stdio server. No provider, clipboard or remote service is needed.

The standalone case opens `sidecar.html` directly, checks both applications and rejects any network access. The pairing cases exercise refusal, local recovery, same-tab verification, cancellation, switching, closing, reopening, forgetting, local Revisit and Escape. The picker test injects file handles to check the folder hint, cancellation, changed contents, lost access and the standard fallback. Check the actual directory offered by each browser separately with two successful choices outside Downloads, then repeat after restarting the service.

To check an extracted kit, set `MV_TEST_SIDECAR` to its absolute `mcp.mjs` path. Set `MV_SIDECAR_WEBKIT=1` for Playwright WebKit. To retain the observed tool subject and before/after comparison plus four screenshots per keyboard journey, set `MV_SIDECAR_PROOF` to a new empty private directory. The test refuses to overwrite evidence.

The [walkthrough](../../../contracts/ux/REVIEW.md#a-delayed-answer) still needs a modeller and a live MCP host. Check which item the person recognises before any prompt that discloses the route. Observe the words, tool calls, source citation, consent, actual return and what happens on interruption.

Run `node --test tests/sidecar-memory.test.ts tests/sidecar-recovery.mjs` for the [private return](../design/MCP.md#private-trace-recovery). The [storage cases](sidecar-memory.test.ts) exercise stale writes, readback and missing support. The [restart cases](sidecar-recovery.mjs) use disposable browser profiles and new stdio MCP processes on one dedicated loopback port. Set `MV_RECOVERY_PROOF` to a new empty directory for the four private return comparisons and two named view transfers. The files contain sample data, project and place digests, visible state, disclosure and operation names. They omit capability values. The panel case in [workspace interchange](workspace-interchange.mjs) checks document-only recovery and withdrawal.

Use `node --test tests/workspace-interchange.mjs tests/interchange-calculus.test.ts` for the [workspace and pattern comparison](../../../examples/sidecar-calculus/README.md). The host uses the SDK over stdio and a sandboxed AppBridge. To capture the shelf and evidence states, set `MV_INTERCHANGE_PROOF` to an existing private output directory. The sandbox test uses sample data and keeps the design local. Run the host checks against an extracted kit with the same `MV_TEST_SIDECAR` setting.

After a build, run `node --test tests/project-views.test.ts tests/projects-starters.mjs tests/workspace-interchange.mjs` for [named model views](../design/DESIGN.md#personal-and-shared-views). These checks cover the three file formats, local save conflicts, a fresh recipient and two readers exchanging a project without sharing a selection over MCP.

### Verify named application views

Check the [Trace view contract](../design/MCP.md#named-application-views) in a fresh directory. After a build, run the checks with the local SDK host.

```sh
proof=$(mktemp -d)
MV_RECOVERY_PROOF="$proof" MV_VIEW_PROOF="$proof" node --test --test-concurrency=1 \
  --test-name-pattern 'T-025' tests/trace-views.test.ts tests/private-bookmarks.test.ts tests/sidecar-recovery.mjs tests/private-interchange.mjs
```

Compare the `companion` in each `*-view.json` with the recipient before and after Back. The two test records contain observations as well as the public view. Only the value of `companion` is the downloaded transfer. The separate panel and browser captures show the pending MCP citation and the received view. Verify that the original receipt still works after the visit. Repeat in a new directory with WebKit.

For [private bookmarks](../code/executive/README.md#keep-more-than-one-private-route), compare the two returned origins with their respective cameras. Check a stale removal, a denied write, a damaged neighbour, forgetting Resume and resetting appearance in a second project. Use the temporary browser link and panel to check that neither a companion nor a conversation selection contains the private marker. Files ending in `-book-add.png`, `-book-names.png` and `-book-plain.png` show the save result, personal menu and plain background.

## Project review

The [T-001 investigation](../../../contracts/ux/REVIEW.md#phase-1-investigation) and Jim’s decision are pending. For a focused automated check after building, run `node --test tests/projects*.test.ts tests/projects.mjs` from the tenant root.

### Questions for the modeller

Invite a modeller to try one continuous investigation. Ask permission to observe and take notes. Start on World Builder with an empty project library. Use the same identified build throughout. Agree the limit for each task before starting. Give only the question, without a walkthrough.

1. **Three minutes.** Can you create a project, save it empty, reopen it and add both STDO models? Which revisions can you get back after saving?
2. **Three minutes.** Can you find **Authority to start** from the overview and again by search, keep another item in view and follow the connection into the other model? Who chooses what to consider?
3. **Five minutes.** Why might T-001 wait, and what can you establish from the recorded checks? Save where you found the evidence. After closing and reopening in a fresh session, can you retrace your steps?

### Scoring key for the observer

Set the expected answers before the trial. Stop at the answer or agreed limit, or if the modeller asks to stop. A correct unaided demonstration passes. A wrong answer fails. Help, uncertainty or no answer by the limit makes the result inconclusive.

1. Reopen the named project with `stdo-method` and `stdo-builder` both at revision `1`.
2. Both routes reach `work-authority`. The kept item stays available. A person names the request. The application applies its selection policy. Starting work needs its own authority.
3. With one active ticket held, a limit of one blocks the named request. A limit of two permits selection. The actual limit is unknown in this example. Check that the modeller distinguishes recorded trials from a live decision. Verify the exact return path, view and focus, including the keyboard and list journey.

Record the build, inputs, elapsed time, route, wrong turns, assistance, explanation and result for each question. Decide what to keep or revise. Update requirements as warranted and repeat affected checks. Retain the original observations. For [transfer](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks), have someone else prepare an unfamiliar case after freezing the build. Use that domain’s own question and evidence. The supplied examples and automated checks leave this trial open.

## Test trace

This index connects selected cases to parts of the [requirements](../../../specification/requirements/README.md). The [capability map](../design/COVERAGE.md#requirements) records specific limits. Individual test attribution, full interactions, QA and STDO evaluation remain open. The disconnected runner alone cannot establish the private handoff result.

For [several applications in one project](../FLOWS.md#keep-several-applications-together), try an empty project and a model before adding applications. Export with a draft on one application and a different application active. Restart without the old session. Check the original branches, selected steps, feedback, shared revision and open decisions. Try a conflicting model under the same pin. The open work must remain intact.

| Cases | Observation | Requirements exercised in part |
|---|---|---|
| [Project data](projects-examples.test.ts), [navigation and files](projects.test.ts) | Exact revisions, missing inputs, drift, recovery and independent claims | REQ-MODEL-001, REQ-MODEL-003, REQ-MODEL-005, REQ-BUILD-003, REQ-UX-001 |
| [Portable project](executive-project.test.ts), [browser transfer](executive-project.mjs), [assistant commands](executive-cli.mjs), [MCP](executive-mcp.mjs) | Per-application history, exact shared sources, selected project and scope of a correction | REQ-BUILD-003, REQ-MODEL-003, REQ-UX-001 |
| [Review Trace](executive-trace.mjs), [events](executive-trace.test.ts), [policy](trace-policy.test.ts) and [project MCP](executive-mcp.mjs) | Exact source and return path, keyboard queue, interrupted motion, alternative inspection history, refused restore and [admission limits](../design/TRACE_POLICY.md) | REQ-UX-001, REQ-UX-002, REQ-UX-003, REQ-UX-004, REQ-RUN-002 |
| [Navigation log](executive-navigation-log.mjs) and [journal](navigation-log.test.ts) | Chronological return and refusal, selectable preview, explicit copy, manual fallback, clearing and review isolation | REQ-UX-001, REQ-UX-003, REQ-UX-004 |
| [Structural revision](executive-mcp.mjs), [flow comparison](executive-view.mjs) | From zero steps to a mixed flow, compare owners, order, namesakes, changed pins and proposed withdrawals | REQ-FLOW-001, REQ-BUILD-003 |
| [Host replay](projects-host.test.ts), [browser investigation](projects.mjs) | Ordered commands, uncertain saves, keyboard return, file transfer and narrow views | REQ-UX-001, REQ-UX-002, REQ-UX-003, REQ-UX-004, REQ-BUILD-003 |
| [Editor](world-view.mjs), [saved worlds](world-host.mjs), [revision history](world-storage.test.ts) | Author, reopen and compare local models and drafts. Retain earlier results and keyboard focus | REQ-MODEL-001, REQ-MODEL-002, REQ-COMPOSE-006, REQ-FLOW-001, REQ-BUILD-003, REQ-UX-001, REQ-UX-003 |
| [Measures](measure.test.ts), [dependencies](world.test.ts) | Validate model-specific units, missing ports and cycles | REQ-MODEL-005, REQ-FLOW-002, REQ-COMPOSE-001, REQ-COMPOSE-005 |
| [Transitions](replay.test.ts), [comparisons](repair.mjs), [shared inputs](manager.mjs), [walkthrough](browser.mjs) | Retain pins across paths, compare one change and trace unresolved recovery | REQ-MODEL-003, REQ-MODEL-004, REQ-COMPOSE-002, REQ-COMPOSE-004, REQ-COMPOSE-007, REQ-OVERLAY-002, REQ-UX-004 |
| [Trade variations](trade.test.ts) | Compare resource limits, people, rules, recovery conflicts and circular waits | REQ-COMPUTE-001, REQ-COMPUTE-002, REQ-COMPUTE-003, REQ-RISK-001, REQ-OVERLAY-001, REQ-RUN-003 |
| [Canvas](canvas.test.ts), [experiments](experiment.mjs), [storage outcomes](storage.test.ts) | Combine G7 views, step a result, isolate a fork and detect uncertain writes | REQ-COMPOSE-003, REQ-RUN-001, REQ-RUN-002, REQ-UX-002 |
| [Request validation](handoff.test.ts), [private receipt](handoff-browser.mjs) | Cancel or reject mismatched submissions. Recover one ticket only in the separate private test | REQ-BUILD-001, REQ-BUILD-002 |
