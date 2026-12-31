# T-041 recheck: source reading only

**Result:** I find no blocker to the narrowed claim. Six comments are repaired and two are narrowed by disclaimer. Adoption remains Jim's decision.

## The eight comments
1. **Retrospective: repaired.** `at = retrospective ? time : close.at`, and evidence keeps `kind`, `aboutClose` and `assessedAt`. `knowledge[5]` shows original `unknown` at 300 and retrospective `held` at 420. The 300 re-ask at clock 420 is asserted unchanged.
2. **Alternative: repaired.** `lateAlternative` (`fastKnownAt:420`) kills the `at`→`time` mutant.
3. **Lean scope: narrowed.** `status_exact` now ties `status` to `witnessed`. Still true, now disclaimed:
   - `current`, cut and rows are caller inputs.
   - Seven reader refusals carry empty `need`/`rows`; other denials issue no query.
   - JS/Lean agreement rests on 320 replayed queries, not proof. My hand count (117+6+94+6+97) agrees.
4. **Delay: repaired.** Ben's ticket from 300 delivers at 360 after owner and clock advance, still the 300 projection. `staleLocation` is refused through real HUD navigation. Thin: that payload is all null/`unknown`.
5. **Ben: repaired.** Ben pins, recalls and reaches `held` after re-grant. Storage is checked both ways, and `question()` uses `pick`.
6. **Boundary: repaired.** `prefix()` filters on `recorded`, and `readings` folds only permitted rows.
7. **Common mode: repaired.** Control uses a separately parsed, deep-frozen catalogue.
8. **Persistence: still cannot fail.** `paint` has no write path, so this is structure, not a test.

## Surviving limitations in the experiment
- **`status` mislabels non-terminal subjects.** `frames[1].original` has `status:"supported"`, `subject:"substation"`, `readingKWh:null`. It describes the close finding, not the focus. This needs an owner ruling.
- **Surviving mutants.** Deleting `sender.share` from `request()` passes every assertion, because Ada always shares. `project()`'s `withheld` return never runs.
- **Retrospective is hand-built.** `hud.question()` cannot ask one. `assessedAt` is the question's cut, not the reader clock.
- **Catalogue custody.** Both HUDs hold the full catalogue; withholding exists only on the reader path.

## Generalisation gaps
- **Trusted stamps.** The original's stability rests on owner-authored `recorded` values. Counterexample: an owner appending `row('coverage',300,300)` at 420 flips the 300 finding, and Lean answers `supported`.
- **Authority model.** There is no authentication, and the clocks are separate and hand-set. `grant()` overwrites without a duty and expiry opens none. The only evidenced duty outcome is `missed:true`.

## Not verified
- The seven hashes and Lean compilation (no tools).
- `queries.json`, `lean.json` and the bytewise replay.
- `STDO.Common`, the T-040 controller and the dataset.
- Harbour `observe`/`readings`, which control and observed share.
