# T-040 targeted recheck of R1 and R2 (Reviewer, cross-family)

Subject manifest: `96823e6206798870e3e2f6d4de65eed4be502df0ba1d847d377d7602bc93e3a6  INPUTS.sha256`

Both severity 4 findings are repaired in source, and I found no material new counterexample. I read source, tests and retained results only: I executed nothing and could not recompute any hash.

## R1 · Repeated explicit recovery preserves previous bytes · repaired

- **Source.** `history.mjs:337-351` takes the first vacant or byte-identical slot among `.damaged`, `.damaged.1` and so on. An occupied slot with different bytes is skipped and never overwritten. The bound of `storage.length + 1` candidates guarantees a vacancy. The backup is read back before and after the primary write (`history.mjs:351,356`).
- **Tests.** `history.test.mjs:622-636` runs three successive recoveries that keep `first`, `second` and `third` plus unrelated storage. `history.test.mjs:638-665` shows a new controller after primary quota reusing the exact backup with a single primary write. This was the old dead end.
- **Retained result.** `recovery.mjs:67-84` damages storage a second time in the browser and asserts the first backup unchanged, exactly one added key holding the second bytes, and persistence across reload. `evidence/recovery.json` records `secondBackupExact: true`, `secondRatio: 48`. `evidence/history.tap:16-20` passes.

## R2 · Held keyboard divider coalescing · repaired

- **Source.** Only a fresh press opens a gesture (`app.jsx:179`). Repeats change the preview only (`app.jsx:184-187`). Keyup commits one `resize` and only if the ratio changed (`app.jsx:78,162-165`). Blur and Escape cancel (`app.jsx:159-161,88-93`).
- **Retained result.** `recovery.mjs:92-103` sends three downs with storage unchanged throughout, then one up adds exactly one Layout event at 56%. `recovery.mjs:104-113` shows Escape and blur revert with no write. `evidence/recovery.json` records `downs: 3, layouts: 1`.
- **Interleavings traced in source, not executed.** A second arrow, Home/End or a pointer press during a hold is ignored (`app.jsx:104,143,183`).

## Residuals (severity 5, not new findings)

- **No in-session retry.** A failed recovery clears `canRecover` (`history.mjs:387`, `history.test.mjs:728-737`). The warning is truthful, but retry needs a reload and loses the session's changes.
- **Backups accumulate.** The study still has no removal path. Under exhausted quota the backup write fails and the only exit is clearing storage by hand.
- **Discrete taps are not coalesced.** Each tap is one event: nine presses yield nine events (`recovery.mjs:126-131`). Eight or more taps still fill the protected layout slots. This is outside the held-key claim.

## Limitations

- The binding of evidence to the `dist/index.html` bytes rests on the retained manifests. The `recovery.mjs` hash agrees between `INPUTS.sha256:23` and `evidence/source.sha256:15`.
- OS key repeat is represented by Playwright repeated `keyboard.down`.
- The environment is a single local tab, so concurrent tabs are untested.
- `README.md` and the bundle were not opened.

## Inspected

`history.mjs` 296-410, `app.jsx` 56-198, `recovery.mjs`, `history.test.mjs` 583-737, `evidence/recovery.json`, `INPUTS.sha256`. By grep only: `evidence/history.tap`, `evidence/browser.json`, `evidence/source.sha256` and `reviews/integrated/review.md` (R1/R2 text).

No repair, priority or disposition is made here.
