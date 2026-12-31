**Verdict.** The arithmetic holds. The bounded result survives only in narrowed form: the coincident-wait explanation rests on the two concatenated single-job runs alone. I traced by hand against `capacity.json` and ran nothing.

**Criteria from T-048.** (1) Alone, then together, against a hand calculation. (2) Observer and preference buy no capacity; extra worker, cancellation and replay traced. (3) Ties and interruption show no hidden resource, double charge or silent progress; existing operators judged. Goal: tell a shared worker from coincident waits.

**Hand calculation.** All eight rows reproduce from `jobs.mjs` and match the ten retained schedules.

**Defect 1: row 3's two-lane run is contention, not private workers.** `run` has no job-to-lane binding. In `offline`, Fees works ticks 3–4 on `worker0`, the lane Cargo released.
- Counterexample: `{jobs:[fees],workers:2,offline:[['worker1',1],['worker1',2]]}` puts Fees on `worker0` at ticks 1–2, release 3, on time. So Cargo is a but-for cause.
- Only `cargo` plus `privateOutage` is private. Both lanes are named `worker0`, so the recorded label is not a worker identity.
- Recheck: relabel `offline` as pooled, then remove Cargo under each history. Fees should release at 3 when shared and at 5 under private outage.

**Defect 2: the cause-bearing fields are unasserted.**
- `notDeepEqual(together.reservations, down.reservations)` passes on lane count alone.
- `verify` reads reservations only at work ticks. Setting `privateOutage` tick 1 from `[worker0,null,false]` to available is accepted, leaving the wait unexplained. Only same-code replay would catch it.
- Recheck: assert the wait-tick cells (`Cargo,true` shared, `null,false` private) and add those flips to the refusals.

**Unsupported inference: the operator decision.** The adapter never calls the pinned `queue.ts`, and the README never assesses it. It supplies the reservation and charge rules itself, so existing operators evidently fall short, yet no decision is recorded. Check 3 requires one.

**Stated scope, limits to record.**
- Lean never tests the coincidence: `missing_cause` holds for any constant function, `separate` forces a non-shared wait of 0, and all 432 trials put any outage on Cargo's lane.
- Credits are work-only: 10 in every non-cancel row. A second worker or a paused reservation costs nothing, so the budget cannot show capacity.
- Observer and preference cannot buy capacity by construction: `view` never reaches `run`.

**Not verifiable here.** Hashes, `verify-beta4.sh`, the test sources and `STDO.*`. The T-048 adapter, test and Lean file are unpinned.