# T-035 integration Writer return

**Recommendation: pass for the repaired bounded headless candidate; revise the original returned sources before adopting them.** Independent review is pending. No Product acceptance, ticket closure, checkpoint, UI trial or release is claimed. This is a frozen technical return to the coordinator.

Prepared at 2026-12-26T18:40:22.166120+00:00. Construction began at 2026-12-26T18:24:41.028729+00:00 (creation timestamp of the design). The construction/reporting wall interval is 941.1 seconds; earlier read-only intake was not timed. The unmodified assembled comparator first completed at 2026-12-26T18:24:43.289189+00:00. The final repaired proof completed at 2026-12-26T18:35:30.274Z. High effort was used for integration and fault boundaries; the host effort configuration was not independently observable. No independent review interval occurred.

Run `node studies/one-world/check.mjs` from the main tenant. See [README.md](README.md) for staging and T-036 use. The candidate has no dependency on a session copy. It stages 18 selected baseline files and 18 returned additions, with explicit proof membership. The input manifest SHA-256 is `cef51ea6485410bddb30be0390eb75d911b6719f3a190f059c04ed8ce1582709`. `FREEZE.json` inventories the complete delivered subject separately.

The exact board is `9bcbc0579c1a6df4e4d5a002d3801530eeedce70e9cab8cbb9fb7a1af9a18204`. Root checkpoint `b87ba2489f1564ec991900dd1ecba6979cf6306d` is coordinator-supplied, not re-queried through Git. The Product and installed Method verified again with no failures. The four return identities remain:

| Return | Helper digest |
|---|---|
| models | `c9b637189d36c265a4dcda1f13b7088ed63b71f614f7cef0b215af02fb7e2694` |
| simulation | `4cbd375d45325226a096dc9adc0b272572a1a2ce9ca5e7ee36ad2e8d85f9d684` |
| platform | `3a2d6b238484a957a07801b333fff7e9d07caf340355a02e1ea228058f375251` |
| analysis | `0caa948f0cba1628a2074419ddb60c35f3e6abe617e23240f3572dd0b0d3d724` |

The real four-way join and all original sources remain unchanged. The [findings](FINDINGS.md) identify three defects missed by its green comparator and 72 private tests: early prefixes were rejected, optional input evidence was misassembled, and unmapped observed clocks were accepted. Repairs affect only candidate `simulation/evidence.ts` and `platform/index.ts`. Original and modified digests are both retained. The reversed repair reconstruction reproduces all three failures against the exact original bytes without any private copy.

## Delivered and checked

- `candidate/`: ten implementation files, four design documents and four private suites from the named returns; two implementation files carry the bounded repairs.
- `inputs.json`, `stage.mjs`, `check.mjs`: explicit source selections, verified disposable staging and the main entry point. `.gitignore` retains the study’s evidence transcripts for the coordinator’s scoped checkpoint.
- `regressions.test.mjs`, `proof.test.mjs`, `process.test.mjs`, `runtime.mjs`, `fixtures.mjs`, `substitute.mjs`, `perspective.mjs`, `evidence.mjs`: direct consumers, separated test fixtures, independent diagnostic substitution, downstream perspective and proof.
- `repairs.json`, `repairs.patch`, `compare-kit.mjs`, scope/design/intake documents and `evidence/`: reversible differences, optional isolated comparator, actual traces and timing.

| Command or check | Actual outcome |
|---|---|
| Unmodified join: `node parallel/check.mjs headless`, seed 4242 | 17 trial/rule pairs and rejection checks pass |
| All four private suites together, original and candidate | 72/72 pass |
| Final `node studies/one-world/check.mjs --output ...` | 72 private + 17 integration tests pass; 2.120 s + 14.842 s |
| Returned-source reconstruction, `check.mjs --returned --output ...` | 72 private pass; three regressions fail as expected; exit 1 |
| `node studies/one-world/compare-kit.mjs` | Repaired staged candidate passes 17 pairs at seed 4242 |
| Scoped native TypeScript source check | Pass; exact command in `evidence/typecheck.json` |
| Exact default command `node studies/one-world/check.mjs` | 72 private + 17 integration pass again; runner durations 1.016 s + 6.474 s |
| Final helper status and selected-file hash comparison | Assigned board/receipts unchanged; every joined addition still matches its return |

Final proof evidence covers all 16 decisions, both policies, participant and record standpoints, 92 event prefixes, 1,408 positions and 2,816 authorised prefix reads. Zero/one/three real process readers preserve command/event history, cost and queue assumptions. Twenty-four additional arithmetic/identifier variants are checked from both standpoints. Lost final notice, failed refresh, duplicate replies, stale grants and crossed time/trial/branch responses have actual before/during/after views. Recovery adds no command. Four counterfeit operations are rejected. Hidden ready and hard-blocked cases have identical observer answers. Four subject transfers preserve all five oil stops and explicit clock gaps. Static evidence paths retain unresolved realisations. The forward-support substitute uses the same unchanged consumer checks.

The initial exhaustive-minute run passed that prefix test but failed an overly strict descriptive-link order assertion. The second full run timed out and remains incomplete evidence. Final checking removes only repeated empty initial intervals, preserving every distinct prefix and active minute. An optional Node type-declaration flag was removed from the scoped compiler invocation after its unavailable-package failure; no dependency was installed. Original failures and exact later results remain in evidence.

## Limits and next Writer

This establishes the synthetic headless domain only. The runner executes one bound call; two distinct calls compile to twice the cost but are explicitly refused for execution. Resource evidence is the declared workload cost and independent queue assumption. No conversion from ticks or local minutes to G7 UTC is invented. Legacy catalogue traversal is descriptive and cannot infer compliance. The independent substitute is compatible on the exercised authorised answer domain, not a qualified hostile-input replacement.

T-032’s earlier loopback EPERM and the coordinator’s independent offline MCP/browser rerun retain their own status. No new permission blocker prevents this local headless result. No browser, desktop, live service, Builder, external message, Git or ticket operation was performed. Retention after revocation, unaided play, continuous UI and production authority remain open.

The next separately assigned Writer can call `stage()` or `node studies/one-world/stage.mjs`, overlay only the two authorised UI additions, and consume the actual `read` reply and matching `diagnose` result. Keep owner commands separate from `host.reader`; apply replies through `createReader.accept`, render lease expiry even with no notification, and reopen paused with fresh authority. Do not adopt the unmodified T-030/T-032 files over these repairs. The coordinator owns source-owner re-entry, scoped checkpoint, independent review, disposition and the briefing to Jim. All outputs freeze at return.
