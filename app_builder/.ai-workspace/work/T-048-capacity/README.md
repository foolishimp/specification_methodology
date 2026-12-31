# T-048 · Did one application delay another?

[Ticket](../../tickets/backlog/T-048-shared-capacity-test.md) · [Source](../../../build_tenants/main/design/capacity/) · [Schedules](capacity.json) · [Controls](controls.log) · [Diagram](diagram.log) · [Result](result.log)

**Bounded result.** Two identical job histories can come from shared capacity or from two private workers with one outage. The schedule needs the worker identity, reservation, availability, release and order to explain a missed deadline. Elapsed time alone loses the cause.

First rerun the [declared inputs](../../../build_tenants/main/design/capacity/INPUTS.sha256) through the [comparison script](../../../build_tenants/main/design/verify-beta4.sh). The earlier queue, replay, stack, inspection and lifecycle suites contributed 66 passing controls, overlapping the complete offline suite. C24 separately switches tables and tiles and shows the same events under three civil clocks and three policies. It is an illustrative diagram recorded in the local lab, outside the application source. If the pinned lab page is unavailable the comparison must report it.

## Hand calculation

The Cargo manifest releases at 0 and sums 120, 80 and 50 kg. Fees releases at 1 and totals 2 × 100 and 3 × 25 cents. One row occupies a worker for a half-open tick and costs two illustrative credits. Completion by ticks 3 and 4 respectively meets each deadline. Dispatch is by arrival then input order. An interruption reserves the worker without doing any work. Cancellation is effective before dispatch on its tick. It retains earlier costs and yields no completed result.

| Input | Cargo working ticks | Fees working ticks | Wait in ticks, Cargo / Fees | Release, Cargo / Fees | Total credits |
|---|---|---|---|---|---|
| Alone, independent | 0 1 2 | 1 2 | 0 / 0 | 3 / 3 | 6 + 4 |
| One worker | 0 1 2 | 3 4 | 0 / 2 | 3 / 5 | 10 |
| Private workers, Fees offline at 1 and 2 | 0 1 2 | 3 4 | 0 / 2 | 3 / 5 | 10 |
| Two available | 0 1 2 | 1 2 | 0 / 0 | 3 / 3 | 10 |
| Cancel Cargo at 1 | 0 | 1 2 | 0 / 0 | 1 / 3 | 6 |
| One worker paused at 1 | 0 2 3 | 4 5 | 1 / 3 | 4 / 6 | 10 |
| Tie at 0, Cargo first | 0 1 2 | 3 4 | 0 / 3 | 3 / 5 | 10 |
| Tie at 0, Fees first | 2 3 4 | 0 1 | 2 / 0 | 5 / 2 | 10 |

The retained [scheduler](../../../build_tenants/main/code/simulation/schedule.ts) selects work on each lane. The [stack comparison](../../../build_tenants/main/code/simulation/stacks/capacity.ts) estimates a single bound batch with a supplied credit value. That value cannot charge a second job or refund a cancellation. The [local adapter](../../../build_tenants/main/design/capacity/jobs.mjs) supplies the missing reservation and cost rules for this example. No new upstream operator proposed.

[Capacity.lean](../../../build_tenants/main/design/capacity/Capacity.lean) models the ordered pair, with the first worker held from tick 0 and an optional stop before release. The [host comparison](../../../build_tenants/main/design/capacity/test.mjs) agrees on 432 inputs for both releases, second start and wait and total charge. The counterexample theorem covers a constant wait projection. Ties, ordering, storage replay, negative controls and cancellation use executable checks. Observer and preference are local projections only. No multi-tenant scheduling, physical performance, measured costs or acceptance claimed.

## After independent challenge

[First report](review/review.md) · [current schedules](recheck/capacity.json) · [new checks](recheck/result.log). The reviewed schedules above remain the earlier inputs. The private row is two single-job runs in distinct pools. The other two-lane outage example still uses a common pool. Its first worker becomes available when Cargo releases. Removing Cargo makes Fees finish at 3 in either common pool. Fees still finishes at 5 under its private outage. The test now asserts the occupant and availability of each waiting tick and rejects both a fabricated free worker and an erased occupant. Pool and lane together identify a worker in the comparison.

The existing queue handles eligibility and a release. The existing scheduler picks an exclusive holder per lane. The stack estimator splits a batch. None alone accounts for this cross-application timeline. The local example composes the scheduler with reservations, interrupted occupancy and charged work. Work costs 10 credits for either pool size. Idle capacity and retained reservations are free by assumption. The viewer selects and scores an existing result and cannot change the run.

The 432 comparisons concern ordering and a stop on the first lane. A separate Lean counterexample now computes both identical waits and two different releases after removing Cargo. It does not prove the scheduler or general resource pricing.
