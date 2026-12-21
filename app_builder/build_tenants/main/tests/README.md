# Tests

Install dependencies with `npm ci` at the tenant root and make Playwright Chromium available there or set `CHROMIUM_PATH` to a compatible executable. Run `npm test` there or invoke [run.sh](run.sh) by path from any directory. The runner unsets `STDO_G7_SANDBOX`, builds the [candidate](../code/README.md#code), then runs Node, loopback server and disconnected browser tests. A failure stops the runner.

The separate `npm run test:handoff` exercises the [bridge](bridge.mjs) and [ticket journey](handoff-browser.mjs) with a private installed `STDO_PREFIX` and disposable local targets. It can create a real test ticket. Use only within the [private target decision](../../../specification/requirements/DECISIONS.md#private-g7-test-target).

## Test trace

This index connects selected cases to parts of the [requirements](../../../specification/requirements/README.md). The [capability map](../design/COVERAGE.md#requirements) records specific limits. Individual test attribution, full interactions, QA and STDO evaluation remain open. The disconnected runner alone cannot establish the private handoff result.

| Cases | Observation | Requirements exercised in part |
|---|---|---|
| [Editor](world-view.mjs), [saved worlds](world-host.mjs), [revision history](world-storage.test.ts) | Author, reopen and compare local models and drafts. Retain earlier results and keyboard focus | REQ-MODEL-001, REQ-MODEL-002, REQ-COMPOSE-006, REQ-FLOW-001, REQ-BUILD-003, REQ-UX-001, REQ-UX-003 |
| [Measures](measure.test.ts), [dependencies](world.test.ts) | Validate model-specific units, missing ports and cycles | REQ-MODEL-005, REQ-FLOW-002, REQ-COMPOSE-001, REQ-COMPOSE-005 |
| [Transitions](replay.test.ts), [comparisons](repair.mjs), [shared inputs](manager.mjs), [walkthrough](browser.mjs) | Retain pins across paths, compare one change and trace unresolved recovery | REQ-MODEL-003, REQ-MODEL-004, REQ-COMPOSE-002, REQ-COMPOSE-004, REQ-COMPOSE-007, REQ-OVERLAY-002, REQ-UX-004 |
| [Trade variations](trade.test.ts) | Compare resource limits, people, rules, recovery conflicts and circular waits | REQ-COMPUTE-001, REQ-COMPUTE-002, REQ-COMPUTE-003, REQ-RISK-001, REQ-OVERLAY-001, REQ-RUN-003 |
| [Canvas](canvas.test.ts), [experiments](experiment.mjs), [storage outcomes](storage.test.ts) | Combine G7 views, step a result, isolate a fork and detect uncertain writes | REQ-COMPOSE-003, REQ-RUN-001, REQ-RUN-002, REQ-UX-002 |
| [Request validation](handoff.test.ts), [private receipt](handoff-browser.mjs) | Cancel or reject mismatched submissions. Recover one ticket only in the separate private test | REQ-BUILD-001, REQ-BUILD-002 |
