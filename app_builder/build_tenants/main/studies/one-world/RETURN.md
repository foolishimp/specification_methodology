# T-035 R5/R6 corrective return

**Recommendation: pass for the corrected bounded headless candidate.** R1–R6 pass within the tested scope. Independent QA, adoption and Product acceptance are not claimed. Prepared 2026-12-26T18:54:29.928958+00:00; activation started 2026-12-26T18:51:52.839307+00:00, with 157.1 seconds wall time including tests and reporting. High effort focused on the knowledge boundary; no independent host effort telemetry is available.

Run `node studies/one-world/check.mjs` from the main tenant. T-036’s interfaces and staging route are unchanged. The manifest SHA-256 is `317ab79c8057d50843d85362c82cc43fc389ac8d8efc9103fa7295c057c22010`. FREEZE.json binds the exact updated subject.

## Changes

R5: platform/index.ts supplies path only when the start fact survives the existing visibility/time filtering. The terminal receipt comes from protocol.derived, not a hardcoded R.in. Complete/partial pre-start histories and actual absence reveal no path. Neither later record position nor a larger effective bound supplies an unseen start. Participants retain their narrower projection; the first visible start supports only the first mechanism link.

R6: analysis/index.ts no longer compares the effective query bound to confirmed coverage. Position, knowledge and effective application remain separate. Every existing per-fact occurrence, knowledge, effective-bound, identity and confirmation check remains. The regression includes known less than effective and the converse, actual reader acceptance of valid replies, and rejection of attempted future disclosure or crossed identity.

These are the only implementation changes since R4. The aggregate candidate still differs from original returns in simulation/index.ts, platform/index.ts and analysis/index.ts; R1–R4 are retained exactly. Simulation/evidence.ts remains byte-identical to its supplied source. Both new failures were demonstrated before repair in evidence/r5-r6/before.log. Earlier notes, freeze, test and repair metadata are retained as prior-*; the coordinator’s separate archives are not touched.

## Verification

| Check | Actual result |
|---|---|
| Full candidate private suites | 72/72 pass, 0.983 seconds |
| Full integration proof | 20/20 pass, 5.185 seconds; includes R1–R6 and the existing headless/process/transfer checks |
| Separate exact comparator | 17 existing trial/rule pairs, six complete extra raw histories and 28 permitted read/diagnosis windows pass exact assertions |
| Pristine returns reconstructed with `--returned` | 72 private tests pass; all six regressions fail as expected, exit 1 |
| Scoped TypeScript | Candidate and pristine returns both exit 0 |

Current logs and exact commands are under evidence/r5-r6/. Compact output retains test logs, counts and new question/fact/diagnosis observations without duplicating the earlier large trace sets. Use `check.mjs --compact --output /tmp/one-world-review` for the same compact capture. Earlier traces remain tied to their original subjects. The optional comparator remains outside ordinary proof execution; no reference implementation or coordinator temporary script enters the proof.

## Handoff and limits

The candidate is ready for the coordinator’s independent QA handoff and T-036’s separately authorised use of the stable APIs. No unresolved R5/R6 dependency remains. The proof covers declared synthetic v3 histories, explicit clocks, one executable bound call and the tested disclosure/fault cases. It is not a claim of unaided play, arbitrary scheduling, production authority, sensitive-retention compliance, adoption or acceptance.

The coordinator’s reported 17/17 original-platform host rerun remains separate evidence, not a host evaluation performed by this Writer. No Play, Git, shared implementation/kit, private-copy/receipt, additional join, dispatch, review or other-session action occurred. All amendments stay in studies/one-world. This result freezes on return.
