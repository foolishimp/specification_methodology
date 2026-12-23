# Tests

Install dependencies with `npm ci` at the tenant root and make Playwright Chromium available there or set `CHROMIUM_PATH` to a compatible executable. Run `npm test` there or invoke [run.sh](run.sh) by path from any directory. The runner unsets `STDO_G7_SANDBOX`, builds the [candidate](../code/README.md#code), then runs Node, loopback server and disconnected browser tests. A failure stops the runner.

The separate `npm run test:handoff` exercises the [bridge](bridge.mjs) and [ticket journey](handoff-browser.mjs) with a private installed `STDO_PREFIX` and disposable local targets. It can create a real test ticket. Use only within the [private target decision](../../../specification/requirements/DECISIONS.md#private-g7-test-target).

## Sidecar checks

After `npm run build`, run `node --test tests/sidecar.test.ts tests/executive-sidecar.mjs`. The [replay](sidecar.test.ts) and [browser journeys](executive-sidecar.mjs) use the unchanged [challenge project](../../../examples/self-evolution/challenge-project.json). A local SDK client starts the stdio server. No provider, clipboard or remote service is needed.

The standalone case opens `sidecar.html` directly, checks both applications and rejects any network access. The pairing cases exercise refusal, local recovery, same-tab verification, cancellation, switching, closing, reopening, forgetting, local Revisit and Escape. The picker test injects file handles to check the folder hint, cancellation, changed contents, lost access and the standard fallback. Check the actual directory offered by each browser separately with two successful choices outside Downloads, then repeat after restarting the service.

To check an extracted kit, set `MV_TEST_SIDECAR` to its absolute `mcp.mjs` path. Set `MV_SIDECAR_WEBKIT=1` for Playwright WebKit. To retain the observed tool subject and before/after comparison plus four screenshots per keyboard journey, set `MV_SIDECAR_PROOF` to a new empty private directory. The test refuses to overwrite evidence.

The [walkthrough](../../../contracts/ux/REVIEW.md#a-delayed-answer) still needs a modeller and a live MCP host. Check which item the person recognises before any prompt that discloses the route. Observe the words, tool calls, source citation, consent, actual return and what happens on interruption.

Run `node --test tests/sidecar-memory.test.ts tests/sidecar-recovery.mjs` for the [private return](../design/MCP.md#private-trace-recovery). The [storage cases](sidecar-memory.test.ts) exercise stale writes, readback and missing support. The [restart cases](sidecar-recovery.mjs) use disposable browser profiles and new stdio MCP processes on one dedicated loopback port. Set `MV_RECOVERY_PROOF` to a new empty directory for the four before and after comparisons. The files contain sample data, project and place digests, visible state, disclosure and operation names. They omit capability values. The panel case in [workspace interchange](workspace-interchange.mjs) checks document-only recovery and withdrawal.

Use `node --test tests/workspace-interchange.mjs tests/interchange-calculus.test.ts` for the [workspace and pattern comparison](../../../examples/sidecar-calculus/README.md). The host uses the SDK over stdio and a sandboxed AppBridge. To capture the shelf and evidence states, set `MV_INTERCHANGE_PROOF` to an existing private output directory. The sandbox test uses sample data and keeps the design local. Run the host checks against an extracted kit with the same `MV_TEST_SIDECAR` setting.

After a build, run `node --test tests/project-views.test.ts tests/projects-starters.mjs tests/workspace-interchange.mjs` for [named model views](../design/DESIGN.md#personal-and-shared-views). These checks cover the three file formats, local save conflicts, a fresh recipient and two readers exchanging a project without sharing a selection over MCP.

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
