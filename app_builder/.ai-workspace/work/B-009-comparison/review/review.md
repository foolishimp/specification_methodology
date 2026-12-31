**Scope.** Source reading only: nothing run, no hash recomputed, commit identity as given. Falsifiers are each finding's "Closes when" and rows 1–9 of the 21:45 post, fixed before reading `trial/`.

**Result at `26f86e6c`.** Each control reads as real; none covers its finding fully. Most material: F2's live path; recheck it first.

**F1 (rows 1–5).** Shown in the narrow form: six commands commit on a timer while HTTP readers poll; history, charges and evaluator calls match for zero, one and three readers. T-037 also records 17:00 as static.
- Coverage: each Run is synchronous (README) on the one thread that serves every read, so none coincides with computation. Control 5 injects a mislabelled cut where row 5 named a concurrent read. Pulses are counted, never timed.
- Counterexample: a reader that delays the owner leaves this evidence identical.
- Recheck: timestamp commits with no reader and an unthrottled one.

**F2 (row 7).** Shown for the static catalogue: the whole body less the revision is identical from 39 to 100,039 placements.
- Coverage: one window, detail only, rows injected after `catalogue()`; live path never grown.
- Counterexample: every live reply carries all committed events and run-wide status whatever its window; `correct()` in `live.test.mjs` requires it. At about 210 bytes an event, my arithmetic, replies pass 12,288 bytes near fifty commands and `read.mjs` refuses them. A cap in the unsupplied platform read would change this.
- Recheck: a 60-command schedule, then read `latest`.

**F3 (row 8).** Tested case: counts match a direct oracle inside the window, within budget; `grid.mjs` names no subject.
- Coverage: one 3×3 window of synthetic rows. The summary is at most four quadrant counts, so group count is inert; its meaning is decision 2.
- Counterexample: one scale only. Seventeen placements on one cell are counted at every window and never listed; a project over eight cells wide cannot be asked for whole.
- Recheck: read a 1×1 window over 17 stacked rows.

**F4 (row 9).** At the reader, content-derived ids refuse a removed section, keep its neighbour and refuse a stale revision.
- Coverage: sections only, by direct fetch. `pane.jsx` sends neither `target` nor `revision`. The neighbour keeps its cell because the test passes the earlier placements; `preview.mjs` never does, so each start places by list order.
- Counterexample: restart the Builder preview on a graph with one heading removed. The unchanged "Method sections" request returns the later sections one slot over, status 200.
- Recheck: `catalogue(changed)` without `before`; compare the neighbour's cell.

**F5 (row 6).** A check now counts 13 rows and 16 cells at four sizes, and the scan control fails.
- Coverage: the meter is the module's own proxy on `table`. `placements`, `cells` and `byID` stay in scope unmetered, as do index construction and the platform read.
- Counterexample: filter `placements`, then read `table[n]` for hits only: 13 rows, 16 cells, same body. Checks 6 and 7 stay green over a full scan.
- Recheck: add that as a second control.

**Beta.4.** No assessment changes. A local delta and the Writer's replay, outside the commit. One code line differs (the release pattern in `builder.mjs`); 33 of 34 input hashes, the graph and the Builder pin equal 3.3.6. Record and replay repeat all nine 3.3.6 outcomes except check 5's timing-dependent reply counts. Only the adapter's citation checks are release-sensitive: checks 1–5 never touch the release, 6–9 see graph-derived placements and synthetic rows, and the unchanged graph leaves F4 unexercised.

Disposition, F6–F7, T-038, placements, summaries and the shared interface stay with the owner.