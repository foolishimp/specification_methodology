# T-035 final R4 corrective return

**Recommendation: pass for the corrected bounded headless candidate.** R4 is resolved; no tied-history gap remains for the exercised cases. Independent review and acceptance remain pending. Prepared 2026-12-26T18:50:52.336173+00:00. This same-Writer corrective activation began 2026-12-26T18:48:13.398936+00:00; elapsed wall time is 158.9 seconds, including verification and reporting. High effort was used for scheduling/replay; host effort telemetry is not independently observable.

Run `node studies/one-world/check.mjs` from the main tenant. Public interfaces and T-036 staging are unchanged. The input manifest SHA-256 is `63dc1981a2ab77cc3c5dd2a8792f6fed8f7567df9bab45d3341e77e465dff081`; FREEZE.json identifies this final snapshot.

## Correction

Candidate simulation/index.ts now schedules admissions as separate tasks at priority 15, after receipt priorities 10/11 and before seal 20. Admission task order follows recorded receipt order, including the supplied-first tie. Existing facts are never sorted or rewritten, and no oracle is used at runtime. Platform/index.ts retains R1–R3. Simulation/evidence.ts retains its exact supplied bytes, preserving optional admitted receipt pairs independently of consumption.

Only those two implementation files differ from their original returns. inputs.json and repairs.json retain both original and candidate hashes. Reversing the repairs reconstructs pristine returns without any session copy. The R4 regression failed first on the previous corrected candidate; before.log records the interleaved order. Prior discrepancy reports and candidate metadata remain under evidence/r4/prior-* and evidence/correction/. They are historical, not unresolved findings on this final subject.

## Results

| Check | Actual result |
|---|---|
| Candidate private suites together | 72/72 pass; 0.998 seconds |
| Candidate integration proof | 18/18 pass; 5.009 seconds |
| R4 regression | Nine combinations: hard, wait and P-only ties at 1311, 1320 and 1321; ordered receipts/admissions, optional evidence, prefix reads/replay and JSON RunState resumption pass |
| Separate frozen-kit comparator | 17 existing seeded trial/rule pairs pass; all six extra inputs match entire raw histories and the other public outputs exactly, with no normalization or conditional escape |
| Pristine reconstruction (`check.mjs --returned`) | 72 private tests pass; R1–R4 all fail as expected, exit 1 |
| Scoped TypeScript checks | Candidate and pristine returns both exit 0 |

Current evidence is in evidence/r4/candidate/, returned/, comparator.log and typecheck-*.json. All earlier non-tied decision, arithmetic, reader/process fault, transfer, correction and fork checks remain passing. The comparator remains separate from ordinary proof execution; no shared kit file changed.

An initial R4 resume test incorrectly substituted a read-only prefix for owner RunState, losing declared future pins. That test failure and exact test bytes are retained in candidate-first/ and prefix-resume-test-before.mjs. The corrected test resumes actual serialized owner states and separately checks restored-prefix replay. No implementation workaround was introduced for this test error.

## Handoff and limits

T-036 can stage this frozen candidate, overlay its separately authorised UI additions and consume the same read/diagnose/reader APIs. No new dependency or unresolved R4 gap blocks that bounded use. The proof remains limited to the declared synthetic v3 mechanism, one executable bound call, explicit clock mappings and the tested fault model. It does not establish arbitrary scheduling, UI usability, production authority, sensitive retention, independent QA or release readiness.

The coordinator’s original-platform host rerun passed 17/17 according to its separate report; that is not a host evaluation performed by this Writer or acceptance of the integrated candidate. No new join, Git action, shared Product/kit/private-receipt change, play edit, dispatch or independent review occurred. All output amendments are within studies/one-world. This result freezes on return.
