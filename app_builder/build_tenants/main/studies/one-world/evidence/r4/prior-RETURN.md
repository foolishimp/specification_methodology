# T-035 corrective integration return

**Pass for the R2 correction and the existing bounded headless cases.** The additional tied-receipt raw-history comparison remains open for coordinator disposition. Independent review and acceptance remain unclaimed. Prepared 2026-12-26T18:46:03.810844+00:00; this corrective activation began 2026-12-26T18:43:15.908700+00:00. Exact elapsed timing and source identities are in `evidence/correction/scope.json`.

The prior R2 repair was wrong. CONTRACT.md, History and decisions 2, and the frozen public oracle require all admitted receipt pairs in receipt order, irrespective of which roles are consumed. The stronger regression first failed on that prior candidate. Simulation/evidence.ts is now restored exactly to its supplied SHA-256 `e711f455d99bbba8d8d68bf7e761f2cb6321bea1a2afe5c0654b4f6f60279699`. Only candidate platform/index.ts differs from its return. Its validator now accepts every actual admitted receipt pair, keeping R1 and R3 intact.

For optional R before or at cutoff, both consume and close cite R.in/admit-R in arrival order; R has required=false, available=true, admitted=true, consumed=false. Consume.roles remains only P. After-cutoff R neither enters the earlier evidence nor reopens the decision. Six regression variations cover starts 1280, 1288, 1289 and 1320 plus reversed/tied receipt order. Omitted optional evidence is refused.

## Reproduce

From the main tenant, run `node studies/one-world/check.mjs`. It uses no session copies. The public interface and T-036 staging route in README.md are unchanged.

| Check | Result and evidence |
|---|---|
| Strengthened R2 against previous candidate | Expected failure: missing R.in/admit-R; `evidence/correction/r2-before.log` |
| Corrected candidate | 72 private + 17 integration tests pass; `evidence/correction/candidate/` (1.088 s + 5.772 s wall) |
| `check.mjs --returned` | 72 private pass; all three platform regressions fail as expected, exit 1; `evidence/correction/returned/` |
| `node studies/one-world/compare-kit.mjs` | 17 existing seeded pairs pass; five extra P-only histories and all four public outputs match exactly. Sixth tied-receipt history mismatch is explicitly retained; `evidence/correction/comparator.log` |
| Scoped TypeScript check | Exit 0; exact command in `evidence/correction/typecheck.json` |

The kit is unchanged and remains outside ordinary proof execution. Existing failures are retained. Prior notes, regression, freeze, manifests and repairs are preserved under `evidence/correction/prior-*`; the coordinator separately preserves the original frozen subject. Current manifests and reversible repairs reconstruct the exact original platform without a join. README.md and FINDINGS.md correct the earlier root-cause attribution. FREEZE.json binds this updated subject.

## Residual and next Writer

At start=1280, compute=1, record=7, deliver=23, P and R tie at minute 1311. Original simulation interleaves P.in, admit-P, R.in, admit-R; the oracle groups P.in, R.in, admit-P, admit-R. Consume/close records agree exactly. The initial raw assertion failure remains in `comparator-tie-before.log`; the current comparator reports this limit rather than treating histories as equal. Preserve original simulation and route this additional ordering question to its owner through the coordinator. Full raw-history oracle equality for this extra workload is withheld.

T-036 can use the corrected platform with the original simulation and unchanged read/diagnose/reader APIs. No new implementation dependency blocks that bounded use. The coordinator reports its separate original-platform host rerun passed 17/17 in the parent environment; this Writer did not perform or inherit that evaluation. UI, independent review, acceptance and the tie-order disposition remain separate.

No second join, play edit, Git action, Product/kit/private-receipt change, dispatch or independent review occurred. All amendments are confined to studies/one-world. Outputs freeze at this corrective return.
