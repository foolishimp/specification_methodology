# From a gas delivery to a proposed payment

A synthetic example. The question is “What does the buyer owe, on which business day, using only information available at the cutoff?” The dates, price convention, units and machine limits belong to this scenario. No market convention or authority to trade is implied.

## From purpose to evidence to entities

Read each row from left to right, then follow an entity back to the decisions it supports.

| Model | Teleology · decision served | Epistemology · what supports it | Ontology · what must be distinguished |
|---|---|---|---|
| Confirmations | Identify what the buyer received | The confirmed G7 record, its source and the time it was known | Buyer, delivery, commodity, hub, quantity, unit and delivery day |
| Fixings | Select the price knowable by the cutoff | Dated publications, matching basis, publication time and correction history | A fixing, each revision, its effective day and the event that made it available |
| Settlement calendar | Decide when the obligation falls due | The selected calendar revision, coverage and known closures | Calendar, business day, closure and successor day |
| Obligations | Determine what this buyer owes | The applicable terms, quantity and price mapping, rounding and due-date rule | Buyer, obligation, amount, currency, due date and links to the same delivery |
| Combined process | Determine whether this exact case can proceed to independent review | Trace of both branches, the common case identity, review policy, preparer and authority evidence | Case revision, proposed payable, handover, participants and decision record |

**Change the purpose.** A source retains only the latest price. It may support a current quotation but cannot by itself reconstruct the 16:00 decision. Ask for the historical amount. The author should see a missing publication history, the affected fixing and the blocked payable, while the date stays available. Restore the history and replay. A later publication cannot retroactively justify the earlier choice.

## Select and compose

| Selected publication | Algorithm and mapping | Inspectable result |
|---|---|---|
| Confirmations, revision A | Read confirmed delivery G7 on Friday 6 March 2026 | Buyer B, Henry Hub gas, 1,250 MMBtu, delivery day D |
| Fixings, revision A | Match hub, day, price basis and unit. Select the latest publication known by 16:00 UTC on D | USD 3.40 per MMBtu published at 15:55. Exclude the 16:05 correction to USD 3.60 |
| Obligations, revision A | For this buyer, multiply delivered quantity by the eligible price. Round the final amount to cents | A payable of USD 4,250.00 |
| Settlement calendar, revision A | From D advance one open day. Saturday, Sunday and Monday 9 March are closed for this example | Tuesday 10 March 2026 |
| Obligations, revision A | Join the amount and due date for the same confirmation and buyer | A proposed payable for B and G7. No payment instruction is sent |

The calendar branch can run as soon as D is known. The amount waits for the price. Select the payable to trace both paths back to evidence. A similarly numbered oil booking supplies no gas identity or missing booking timestamp.

## Inspect the same work twice

Use the saved G7 revision for both hierarchies. The first groups the result by outcome, with amount and due date beneath the payable. The second groups the same operations by responsibility, with preparation and review beneath the case. The case, delivery, cutoff and selected publications stay fixed. The author can follow both the price and calendar branches back to the same confirmation.

| Author action | Expected result and failure to exclude |
|---|---|
| Expand the payable, collapse it and switch to responsibility | Both views show USD 4,250.00 due Tuesday. The existing trace, charges and review are unchanged. Navigation issues no calculation, approval or Build request. |
| Show the confirmation under both branches | Both references identify one read in this run. No second delivery, cost or effect appears. |
| In an experiment, deliberately ask two participants to check the same confirmation separately | Record two checks with independent identities and workload. There is still one delivery. Matching inputs cannot collapse distinct work. |
| Ask for the amount to depend on the final payable that already needs the amount | Expose the dependency path and reject execution without a stopping rule. Retain the draft and the unaffected date branch. |
| Try to remove the approval by dragging review beneath preparation | A display edit cannot change the rule. A proposed policy change needs explicit authority and review of a new revision. |
| Advance the cutoff in a copy | Both views of the copy point to USD 4,500.00. The earlier run remains readable. The due date stays Tuesday and the earlier approval cannot cover the changed case. |

When exposing the payable as a combined operation, compare its result with the expanded steps at both cutoffs and with the fixing missing. The missing price must remain visible through the combined operation. This local exercise grants no authority to publish the composition.

## Apply a computational model

Use a batch of 1,000 independent confirmations. The example compute model assigns 3 ms to each complete per-trade calculation, plus 100 ms once per batch. Workers take equal shares rounded up to whole trades. Shared memory is 4 MiB plus 2 MiB per worker. Ignore other costs only for this exercise. Preserve output order by confirmation. The target allows at most four workers, 12 MiB peak and 1,000 ms elapsed for the calculation stage alone. Measure time waiting for approval separately.

| Candidate | Estimated elapsed | Estimated peak | Calculation limits |
|---|---|---|---|
| One worker | 3,100 ms | 6 MiB | Misses deadline by 2,100 ms |
| Four workers | 850 ms | 12 MiB | Fits with 150 ms and zero memory margin |
| Eight workers | 475 ms | 20 MiB | Exceeds worker and space limits |

The economic result must be identical across the alternatives. This exercise allows estimates at submission and requires measurement before accepting the built application. No estimate establishes actual performance.

### Add a resilience requirement

In a copy, require the same deadline when one of the four workers is unavailable **before the batch starts**. One worker takes 334 trades and the other two take 333 each. The longest share takes 1,002 ms. Adding the 100 ms batch overhead gives **1,102 ms** elapsed and 10 MiB peak. The plan misses the deadline by 102 ms. Show the new rule and the failed case together. The normal run still stands for normal conditions. The copy is blocked until a plan meets both conditions or the rule owner changes the requirement.

## Handover and recovery

Keep the original cutoff. An example organisational rule requires a reviewer other than the preparer. In one run the preparer looks up the eligible price, calculates the amount and checks the calendar. In another the four-worker service does those calculations for the preparer. Both routes must give the reviewer the same case, amount, date and supporting sources. The machine timing estimate says nothing about the time a person needs.

The handover puts the case in the reviewer's queue. The reviewer compares the confirmation, eligible price and date, then records approval, refusal or a request for correction. A reviewer opening G7 at 16:10 still sees USD 4,250.00 under the 16:00 cutoff. This example uses supplied human responses.

For a risk exercise, suppose a simulated policy requires review by 16:30. At 16:20 the assigned reviewer becomes unavailable until 16:40. Show the threatened deadline and the ten-minute gap before that reviewer can start. Proposing a substitute changes no authority. In one run supply an authorised independent substitute and a decision at 16:27. In another, leave the substitute's authority unknown. The second run retains the unresolved exposure. Both retain the same amount, due date and cutoff. These times say nothing about real staffing.

The rule creates further work. An example security policy restricts the queue to authorised roles. A synthetic regulatory policy requires evidence of the reviewed revision, reviewer and decision. Recovery requires access to that evidence and an operator authorised to reconcile it. These are scenario assumptions. They establish no real regulatory obligation or authority to pay.

| Toy run | What the operator can observe |
|---|---|
| Reviewer unavailable | The case waits in the queue. Elapsed waiting time grows. No decision is inferred. |
| Preparer uses a second login | The same person is still the preparer. Refuse approval. If identities cannot be resolved, leave authority unknown. |
| Circular wait | The calculation task holds the exclusive case lock until approval. The reviewer needs that lock to record a decision. With no other release action, both wait. Show the two dependencies. |
| Revised handover | Release the lock before waiting and bind the decision to the revision reviewed. The reviewer can act. A changed case needs fresh review. The amount and date for the unchanged case stay fixed. |
| Approval response lost | Consult the simulated decision record for that case and revision. Recover the existing outcome once. If the record is inaccessible, leave the case unresolved and escalate. Never invent or repeat approval. |
| Recovery access conflicts with policy | A required evidence record is visible only to a role barred from reconciliation. Identify the two rules, affected action and owners. Keep the plan blocked. |

The operating system model explains the waits, resource ownership and order of events. The human model supplies the procedure and the scenario supplies the person's response. Neither model grants decision rights. A successful recovery of the business case gives no permission to commission software.

## Change one thing

| Action | Expected observation |
|---|---|
| Advance the knowledge cutoff to 16:10 UTC | The correction becomes eligible. USD 4,500.00 is USD 250.00 more. The date stays the same. Retain the earlier run. |
| Remove the early fixing at the original cutoff | Price is unknown. Show the date and the blocked amount. No fallback to the future price or a zero amount. |
| Supply a quote per barrel | Show the incompatible quantity unit. Require a lawful mapping or another quote. |
| Remove calendar coverage for Monday | The amount remains known. The date and final payable are blocked. |
| Publish calendar B with Monday open | Keep A pinned. In a migrated copy only, Monday 9 March becomes due. Show the changed branch and require fresh review. |
| Tighten memory to 10 MiB for the four-worker plan | Preserve the amount and date. Block that plan and show the 2 MiB deficit. |
| Edit a pin after reviewing Build | Refuse stale submission. Show the affected input and rerun before another review. |
| Lose the response after Builder receives the request | Recover the original work identity by reading Builder. A second click or restart must not create another ticket. |
| Open the same pending request in a second session | Recover the same request. A separately authorised request with identical wording retains its own identity. |
| Select a test target that accepts software only | Identify the missing human procedure and recovery deliverables. Cancel without creating a partial request. |
| Lose the response with no reliable readback | Remain unresolved. Do not offer a blind retry. |

## Owner walkthrough

Use the keyboard to choose the models, inspect the fixing, connect the steps and run the one-worker plan. Follow the deadline failure to change the plan. Run again, open the amount, compare the later cutoff and return to the early cutoff. Compare the resilience copy and the two handovers. Trace the recovery procedure back to the approval rule.

For a separate submission exercise, use a test target authorised for the mixed deliverables and the normal case with the revised handover. Review the four-worker plan for USD 4,250.00 due Tuesday, the human procedure and the applicable controls together. Cancel once and verify no work exists. Submit the unchanged selection only on the owner's explicit action with all required checks satisfied. Confirm exactly one request, with runtime measurement still outstanding. The failed resilience copy remains blocked. The simulated approval and the owner's Build action are distinct.
