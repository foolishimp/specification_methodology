# T-028 independent QA receipt for the shared Multiverse kit

- **Custodian** Codex, shared Writer
- **Date** 2026-12-27T00:49:43+10:30
- **Addresses** [T-028](../../tickets/backlog/T-028-one-world-contract.md) and [T-034](../../tickets/backlog/T-034-show-one-subject-in-several-views.md)
- **Subject** [Shared kit](../../../build_tenants/main/parallel/CONTRACT.md) in commit 14b9e204cdaaef7a6ab170bd681b9e6b4422b005, tree 61163d3502485004deb368037541332683cc864e
- **Result** Pass for handing the kit to sessions

## Origin

Jim authorised one high effort Claude Code recheck. The independent session used Claude Sonnet 5.5 (session ae2d0303-04f6-4cfe-80b5-ecad5394a241). It had access to three MCP tools for recording its expectations once, reading allowlisted evidence and rerunning fixed checks. The gate provided the governing ticket and Product at 29a625270 with installed STDO 3.3.5. No candidate read was available before the expectations were recorded at 2026-12-26T14:15:12.770Z. First access was 2026-12-26T14:15:13.970Z. The separate review at cea6bf4f3 and all constructor evidence followed that record.

The Writer supplied the test harness, adapters and board logs and wrote this receipt. Claude formed the assessment and did no repair. The two public records below preserve the original wording. The expectations digest includes its final newline. The return digest ends at its last full stop.

## Recorded expectations

SHA-256 ebecbaa64baa6990116777fb69d0475f131fc4aed223159d2db61beb08b01c46

~~~text
Expectations derived from the governing T-028 ticket, Product and ROUND sources, lodged before opening the candidate. Time: 6 March 2026 New York (EST); P&L received 16:51; baseline receipt 17:32 NY maps to 09:32 on 7 March Sydney by an explicit authorised mapping, never inferred. Six cases (start; compute+record+deliver min; desk record; controller receipt; hard close; wait rule): Baseline 17:00, 1+7+24, 17:08, 17:32, Blocked, Ready 17:32. Slow calculation 17:00, 25+7+0, 17:32, 17:32, Blocked, Ready 17:32. Immediate delivery 17:00, 1+7+0, 17:08, 17:08, Blocked, Ready 17:08. Restore unrelated worker earlier 17:00, 1+7+24, same as baseline (control unaffected). Withhold through trial end 17:00, 1+7+withheld, desk 17:08, controller none, Blocked, Waiting. Start earlier 16:28, 1+7+24, desk 16:36, controller 17:00, Admitted (equal-time receipt processed before the 17:00 seal), Ready 17:00. Both results mandatory for the hard rule; an absent one blocks and later evidence cannot reopen it. Calculation, recording, desk visibility, controller delivery and each decision are recorded separately, with ordering kept for equal timestamps. No future receipt in the plan. Obligations per input; admission and consumption recorded independently; a received but unused P&L is allowed; an unsealed incomplete import cannot establish absence. Independence and access: six sessions build against the same versioned contract (multiverse.g7-flow/3) without importing another implementation; providers have no UI or consumer-specific field; descriptive links supply no computation; a read names branch, causally complete prefix, effective and knowledge time, standpoint; simulated role is knowledge, real caller needs current permission; stale grant denied and rechecked; readers never issue commands; local synthetic data only, no desktop automation. Checker must reject constant answer, copied plan, substituted revision, impossible ordering, missing cause, wrong-trial answer. Finding 3a scope limit must be explicit that it is not a catalogue migration. Assessment is of the exact immutable subject, read-only, no repair, at STDO 3.3.5 installed basis, no successor adoption.
~~~

## Returned assessment

SHA-256 27c0b793a9b47608ff22ac747c3b2095cedaaae982a68ebe1b013272dbb2c694

**T-028 independent QA recheck: 27 Dec 2026, Adelaide**

**Result: PASS for T-028 handoff only.** I found no remaining blocker. This is not acceptance, assignment or release. Closure still needs the Writer's reconciliation, a new board digest and `round.json` set to `assignable`. It is still `contracts` at `round.json:2`.

**Subject.** The proposed kit is git tree `61163d3502485004deb368037541332683cc864e`. It sits on the original kit `cea6bf4f3`, tree `a263ccb814ee4361ae5d631e18a3e13b9eb80d60`. The fixed checks showed `g7-v3.json` with sha256 `892ccc71…`. Basis is STDO 3.3.5, with no successor adoption.

**Expectations.** I recorded them before opening anything. All six time cases reproduce in the printed examples in minute coordinates:
- Baseline, restore and slow: controller receipt at 17:32.
- Immediate: 17:08.
- Withheld: blocked under the hard rule, waiting under the wait rule.
- Start 16:28: receipt at 17:00 and admitted before the seal (`run-56`).

The 09:32 Sydney reading is stated in `TIME.md:7`. It is covered by a passing test. I did not see the string itself.

**Findings**
- **1, hard close keyed to schedule or run name: closed.** Rows `start-before-late` (1319) and `within` (1280) now run under the hard rule (`v3/check.mjs:75-76`). The by-name probe (`m3`) fails at `within/hard`. The by-forecast probe (`m5`) fails at `start-before-late/hard`. Both fail at seeds 4242, 815 and 999983. The `m3`/`m5` source shows the failure comes from the decision lines.
- **2, responsibility perspective: closed.** The reference now groups by the owner relation (`v3/views.mjs:34-38`). A copy of the old timeline-only `project` now fails (`same`). The adapter that groups by actor passes (`grouped`). The Writer's scratch probe also passes.
- **3a, scope limit: explicit.** `CONTRACT.md:56` says the typed links cover the trade only. It also says extending the format needs a separate Product decision and no existing catalogue migrates. `CONTRACT.md:100` repeats this. Static reads of a missing item now return a gap with its owner (`v3/reader.mjs:49-51`).
- **3b, rule, actor and audience as data: closed.** Mode and required inputs come from the publication's `policies` (`owner.mjs:93-94`). Actors and audiences come from the application. The `alternate` row renames the operation, owner and audience and uses a new rule. Test `v3.test.mjs:343-364` covers this. The test at `v3.test.mjs:415` shows a misleading rule name no longer selects behaviour.
- **a–f: all resolved.**
  - **a:** correction is specified (`CONTRACT.md:71`). Two corrections are printed, one after a packet formed.
  - **b:** evidence order is stated, and the `sample-reverse` row has risk before P&L.
  - **c:** the contract states the supported-prefix rule (`CONTRACT.md:80`). The withheld case returns four mechanism steps (`v3.test.mjs:386`).
  - **d:** six participant reads and three commands are printed.
  - **e:** `TIME.md:9` and `CONTRACT.md:71`.
  - **f:** `TIME.md:5` and `TIME.md:11`. The incompatible-clock refusal is tested.

No direct regression found. The v1 and v2 checks pass unchanged. No future receipt appears in the plan.

**Non-blocking notes**
1. `grouped` passes because a fact's `actor` equals its owner relation by construction. The check cannot tell whether an adapter followed the relation. This is for T-034's brief.
2. The `inbox/1` event vocabulary stays fixed in the reference. Examples are the stage ids, the correction target `desk` (`owner.mjs:213,246`) and the path at `reader.mjs:78`. No rule name selects behaviour.
3. `ROUND.md:37-46` doesn't repeat the 3a limit. The contract does. T-034 should carry the matching sentence.

**Run myself:** the deterministic suite, the adapters suite, and the examples suite. The deterministic suite covered `check.mjs` and 48 of 48 node tests. The adapters suite ran mutation and positive probes at three seeds. It used the earlier reviewer's `m3`, `m5`, `same` and `grouped` adapters and the Writer's scratch `simulator`. I wrote no adapter of my own.

**Inherited, read but not rerun:** the board prepare, platform-in-copy, drift and join evidence. That includes `tsc` clean, 17 of 17, 7 of 7, the headless refusal and the Python 12 of 12 session tests. I did not see the prompts and did not independently confirm they name v3 and not v2.

**Not tested:** my own adapters for models, platform, analysis, interaction or visualisation. Also the browser suite, any typed-link use on the three catalogues (outside 3a scope), and real worker or host integration.

This is the only requested recheck. I edited nothing and ran no other commands. This recheck is not the previous reviewer's.
