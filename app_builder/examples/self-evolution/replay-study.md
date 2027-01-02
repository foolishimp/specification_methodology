# Can I replay the past without repeating the work?

**Restart after a request loses its reply.** The modeller should see the outstanding question again. Nobody should receive a second request.

Jim approved [event sourcing for Multiverse](../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse). The [saved project](project.json) preserves [his request, decision and Lean proposal](SOURCES.md#revisions-1-to-3) through [revision 4](SOURCES.md#revision-4). It supplies no event log.

These [T-019](../../.ai-workspace/tickets/backlog/T-019-rebuild-and-branch-from-events.md) histories are paper examples. The IDs, branches, faulty shortcut, correction and lost reply are invented. Keep each event’s source, branch, sequence, cause, inputs and rule revision. **Expect zero live calls throughout replay and Play.**

## One Back action

In `parallel-upgrades` revision 2, **Compare both versions** asks whether Back skips a visit. M0 retains the exact bytes of the [Project recovery save](../project-recovery/project.json) and [its pinned sources](../project-recovery/models.json), `transfer@1` and `recovery@1`.

| Saved visit | Selected item | Keyboard focus |
|---|---|---|
| 7 | Missing evidence · `recovery/gap` | Location |
| 6 | Open the project · `recovery/open` | **can reveal** leading to 7 |
| 5 | Project file only · `transfer/choose` | **then** leading to 6 |

**The trail alone loses information.** Remove only `transfer@1/place` from **Kept** in a copy. Both saves have the same seven visits and centred map at 100%. Drop the derived snapshots and rebuild each from its own bytes. The original must retain `transfer@1/resume` and `transfer@1/place` in order. The copy must retain only `transfer@1/resume`.

The modeller’s command is “go back once from 7” on the named branch at M0. Refuse a stale command without appending an event.

- **Original M1.** Record one return. Rebuilding gives 6, focus **can reveal**, five earlier visits.
- **Fork M1′ from M0.** Change only the shortcut’s return rule to skip a visit. The first return now gives 5, focus **then**, four earlier visits. A correct shortcut would match M1.
- **Correction.** Suppose a tester records “same destination” as C1. Append C2 citing C1 and both returns, correcting it to “skipped visit 6”. Rebuilding through C1 shows the earlier report. Through C2 it shows the correction. Neither return changed.

Retain the comparison for the [successor decision](models.json). Close the fork and reopen the original at 6. The stable build stays in use pending Jim’s decision.

## Shipment 42

Use the [synthetic case](../oil-power/SOURCES.md#try-another-explanation) and [revision 1 meter and clock](../oil-power/models.json). The duration comes from `oil-clock/interval`. The twenty visits describe an investigation.

| Input or result | Original run | Fork at O0 |
|---|---|---|
| O0 · select run | Auxiliary pump P3, Shipment 42 | Same starting point |
| O1 · constant power | `oil-meter/power` · 5 kW | `oil-meter/lower` · 4 kW, first difference |
| O2 · duration | 14:55 to 17:55, 3 h | Assume the same 3 h |
| Rebuilt energy | `energy` · 5 × 3 = 15 kWh | `revised` · 4 × 3 = 12 kWh |

The 3 kWh reduction applies only to this simulated run. Throughput, delivery and acceptance stay unknown there. The original 18:15 acceptance cannot cross the fork. Rewind to O0, discard the fork and rebuild O0–O2 on the original. Expect 15 kWh again. Application design and live facts stay unchanged.

Remove the interval. Withhold both energy results. Retain the power readings and service entry. A newer clock revision cannot fill the gap.

## Restart with a missing reply

Suppose request Q7 for a candidate review timed out. A host could restore a retry before the first replay transition.

**Check entry first.** Before any restorer or handler can run, require an isolated replay context with no live capabilities. Prior requests enter as inert records. If isolation cannot be established, refuse entry, preserve Q7 as outstanding and explain the failed check. Leave real queues untouched.

Once isolated, discard the snapshot, restart at the timeout and fork there too. Both views show `completion_unknown`. Hold retry and dependent work. Replay cannot even poll the reviewer.

A [separately authorised observation](../../specification/requirements/UX.md#req-ux-002-recover-interrupted-actions) can add evidence to the original. A later reply stays outside the earlier fork.

| Owner evidence | Original after replay |
|---|---|
| Completed review matching Q7 and candidate | Show the result. Keep adoption open. |
| Confirmed absence of effect for Q7 | Show `not_effected`. A retry requires a new decision. |
| Another request, missing evidence or silence | Keep Q7 unresolved. |

[B-005-F1](../../.ai-workspace/tickets/backlog/B-005-independent-qa-review-5.md) exposed a recovery gap. Preserve damaged bytes and keep verified records readable. Require a demonstrated way to resume saving without losing them, or explain exactly where saving remains blocked and the cost of starting over. Clearing storage destroys evidence.

## What could Lean prove?

For [T-020](../../.ai-workspace/tickets/backlog/T-020-check-executable-world-rules.md), start with Q7. The [Lean proposal](lean.json) would use one definition both to execute the transition and to prove a claim about it.

**Conditional claim.** Given safe entry and an empty live queue in the isolated context, every prefix of Replay or Play emits zero live requests and leaves none queued, including after restart, fork and refusal. One queued retry refutes this even with the handler offline.

Fix mode outside imported data. Supply state, rule revisions, ordered inputs, identities, time and replies explicitly. Check the initial state and each transition. Rebuilding identical inputs must reproduce the state and ordered command descriptions. [UX replay](../../contracts/ux/REVIEW.md#required-design-evidence) needs the exact messages too. Comparing a command never requires dispatching it.

| Challenge | Least evidence needed |
|---|---|
| Host restores Q7 before replay | Trace startup from before restoration. Show that isolation precedes handler access and Q7 stays inert, or that entry stops safely. This tests the premise independently. |
| A replay transition retries Q7 | Shortest failing prefix, rule revision and queued or emitted request. Check actual handler calls separately. |
| A false approval replays consistently | Compare with the owner’s independent record for that subject and revision. Without it, withhold reliance. |
| Permission was withdrawn | Replay the old approval. Separately assess a direct request at the effect boundary. Check current authority. Expect explicit refusal and a trace showing no dispatch. |
| The executable changed | Match definitions, assumptions, Lean checker and proof to compiler, build inputs and running binary. A mismatch breaks the claim for that binary. Check decoder, runtime and effect adapters separately. |

The transition could be correct while an adapter acts on a displayed request. That would defeat containment. A checked proof, implementation and independent challenge remain open.
