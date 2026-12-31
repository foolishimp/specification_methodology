# T-041 independent assessment (author: Codex)

Not approved: code reading finds no leak or workload change in the supplied outputs, but the evidence does not establish the owner's claim on the points below.

## Falsifiers derived first
- **F1:** a finding as of 300 rests on a row known or recorded after 300.
- **F2:** Ben receives anything beyond his grant, or anything resolved under Ada's.
- **F3:** a reader, HUD or the alternative changes `run-1`.
- **F4:** a delayed, expired, revoked or re-granted ticket delivers.
- **F5:** the Lean replay is cited for behaviour it never decides.

## Holds on reading
- **F3:** `compare()` asserts control equality after every step, the two hashes in `evidence/trial.json` match, and the 600-cent charge sits only in `alternative-1`.
- **F4, exercised cases:** `can()` checks grant identity and `clock < until`; tickets are single use.
- **F2, Show:** resolves under the recipient's grant (Ada `held`, Ben `unknown`).
- **Query count:** my hand count (117+63+6+96) matches `policy.queries` = 282.

## Blockers for this limited experiment
1. **F1, retrospective.** `project()` returns `supported/held, asOf:300` from coverage known at 420 (`knowledge[5]`: `"retrospective":"held"`). Only `assessedAt` distinguishes it, and the evidence keeps just the decision string. This needs an owner ruling.
2. **F1, alternative untested.** Replace `at` with `time` in the non-held branch of `project()` and every assertion still passes, because fast R7 is known at 120. Original R7 is observed at 360, so it never tests a 300 finding; only the `coverageAt:420` case does, for `held`.
3. **F5, Lean scope.** Lean answers only `status` on JS-authored queries.
   - `current`, the cut and the rows are caller inputs.
   - Most denials return before any policy query: Ben on fast, the six mutated questions, swap, reuse and post-revocation views.
   - The six refused reader queries carry empty `need` and `rows`.
   - No theorem links `status` to `witnessed`; `late_link` and `refused` stop short of it.
4. **Response delay.** No ticket is requested, then delivered successfully after an owner or clock advance. The HUD never navigates between request and delivery; the one mismatch is hand-built (`challengeDelivery`, `ask(300)`).
5. **Ben's independence is one-directional.** Ben never pins or recalls, and his decision is always `unknown`. "Linked subject" is two sequential selects inside Ada's HUD, and `question()` ignores `pick`.
6. **Boundary contradicts the header.** `project()` calls `readings(data, …)` on the full catalogue with no branch, though the header says only `advance()` evaluates Harbour. `prefix()` filters R7 by `observed`, so the reader holds R7 kWh at 360 and only policy withholds it.
7. **Common-mode control.** Control and observed owners share one mutable `data` with both HUDs, so a mutation there moves both identically.
8. **Vacuous persistence check.** Answers never enter the HUD, so the `"kWh"` storage assertion cannot fail.

## Production gaps
- Actors are bare strings with no authentication.
- Reader and owner clocks are set by hand and separately.
- Expiry opens no duty, and `withdraw` only stamps a time.
- Re-granting overwrites silently while a duty is still open.
- The evidence's only duty outcome is `missed:true`.

## Not verified
- The seven hashes (no tools).
- The 3.3.6 text, `STDO.Common`, the T-040 controller and Harbour `observe`/`readings` (not supplied).
- The byte-for-byte replay: `queries.json`, `lean.json` and the Lean build are not supplied.
- Provenance of `evidence/trial.json`: `trial.mjs` writes `evidence.json`.
