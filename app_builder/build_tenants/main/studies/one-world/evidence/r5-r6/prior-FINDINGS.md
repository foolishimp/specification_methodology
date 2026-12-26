# Findings and final corrections

The unmodified returns passed their original comparator and 72 private tests but fail four integration regressions. Current fixes affect only candidate platform/index.ts and simulation/index.ts. Simulation/evidence.ts retains its exact supplied bytes. No Product, kit, join or private receipt changed.

| Finding | Cause | Correction and owner |
|---|---|---|
| R1 | Platform required future pins when reading an early restored prefix. | Validate actual pins only when due through that prefix, while retaining argument declarations. T-032 platform validation. |
| R2 | Platform filtered decision evidence by required roles, wrongly rejecting actual admitted optional receipts. | Keep all admitted receipt/admission pairs in arrival order. Consume.roles still determines consumption. T-032 platform validation. |
| R3 | Platform accepted observed cross-clock causes without a common coordinate. | Require the same clock or explicitly shared UTC-minute coordinates. T-032 platform validation. |
| R4 | Simulation emitted an admission immediately after each receipt, interleaving phases when receipts tied. | Schedule admissions at priority 15 after receipts 10/11 and before seal 20, in actual receipt order. T-030 simulation scheduling. |

## Preserved earlier subjects

The first Writer attributed R2 to simulation and removed optional pairs. That repair was incorrect and is withdrawn. CONTRACT.md, History and decisions 2 and the public owner generation/validation require all admitted evidence. The strengthened R2 test reproduced that mistake; evidence/correction/r2-before.log and prior-* retain its exact subject. The corrected platform accepts original optional evidence and refuses omitted pairs.

The next return exposed an additional tied P/R raw-history difference and left it open. The coordinator now resolves it under the frozen v3 phase order (owner.mjs lines 182–216 and TIME.md). evidence/r4/prior-* preserves that previous return. evidence/r4/before.log shows the test-first R4 failure on its exact candidate: P.in, admit-P, R.in, admit-R instead of P.in, R.in, admit-P, admit-R. This discrepancy is now repaired, not normalized away.

## Final evidence

R4 checks hard, waiting and P-only policies with tied receipts before, at and after cutoff. Whole histories retain supplied-first receipts, admissions in receipt order, then seal/consume/decision. Prefix replay and reads agree with full-history reads. JSON RunState restarts preserve every committed event. The initial restart test incorrectly replaced owner state with a read-only prefix, dropping future pins; its test and failure remain under prefix-resume-test-before.mjs and candidate-first. The final test resumes real owner snapshots instead. No implementation workaround was added for that test error.

The separate comparator makes unconditional exact raw-history assertions for all six extra inputs, including the original tie. All four public outputs are compared. It imports no oracle into candidate execution. Existing 16 decision cases, process faults and non-tied controls remain in the main proof. Pristine reconstruction preserves the exact original source hashes and reproduces all four regression failures. Both candidate and pristine TypeScript checks pass. See evidence/r4/ for current results and repairs.patch for every implementation difference.

Independent review and acceptance are unclaimed. The coordinator’s original-platform host rerun (17/17) is separate evidence. No further scheduling or product expansion is proposed.
