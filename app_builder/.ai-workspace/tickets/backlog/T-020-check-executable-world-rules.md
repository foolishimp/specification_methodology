# T-020 Check executable world rules

| Field | Value |
|---|---|
| id | T-020 |
| title | Check executable world rules |
| type | spike |
| ticket_category | ordinary |
| status | backlog |
| goal | Know which claim a proof would support and where independent checks are still needed. |
| change_intent | Test the scope of using the same Lean definitions to run a world rule and prove its properties. |
| change_class | `design_reframe` |
| re_entry_point | [Assurance goal and first proposed claim](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse) |
| affected_boundary | [Experiment containment](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) and [effect handling](../../../build_tenants/main/design/DESIGN.md#interaction-contract) |
| intake_source | Jim wants Lean world models as underlying executable source and asks whether that would make tampering harder. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-22T17:42:56+11:00 |
| created_at | 2026-12-22T17:42:56+11:00 |
| updated_at | 2026-12-22T18:59:00+11:00 |

## Which rule would the proof cover?

Open [the project](../../../examples/self-evolution/project.json) at [self-evolution revision 3](../../../examples/self-evolution/lean.json) (`6bd2111db806`), step `lean`. In [assurance revision 1](../../../examples/self-evolution/models.json), follow both paths from **One source for rules and proofs**. Compare **What could we prove?** with **Which executable ran?**. The [recorded walkthrough](../../../examples/self-evolution/SOURCES.md#revisions-1-to-3) establishes that the proposal can be inspected. At that stage the example carried no Lean check or security result.

Take one transition from [T-019](T-019-rebuild-and-branch-from-events.md). State the claim over the same definitions intended to execute it. Every prefix of replay and simulation, including fork and restart, must issue zero live requests. A simulated result can be displayed. A single live request refutes the claim.

## Where could it still fail?

- Trace the definitions and assumptions through the proof checker, compiler, executable and effect handler. Swap the executable revision on paper. Show where reliance on the earlier proof must stop.
- Give a reviewer a false history that replays consistently. Ask which independent source can establish its authenticity. Missing support must remain visible.
- Separately consider a direct call after permission was withdrawn. Require a fresh authority check at the effect boundary. Expect refusal with no dispatch, even with an earlier approval.

Bring a claim, trust assumptions, counterexamples and remaining gaps to Jim. He decides whether to commission a bounded proof experiment or stop. [T-012](T-012-conversation-to-next-multiverse.md) coordinates. [T-017](T-017-develop-a-requirement-into-a-flow.md) holds the observations. Discussion only. Execution stays `drafted`. Goals, intent, Product, requirements and release scope stand.

## Paper study

[What could Lean prove?](../../../examples/self-evolution/replay-study.md#what-could-lean-prove) tests the wording against the [lost reply](T-019-rebuild-and-branch-from-events.md#paper-study). A disconnected handler could receive no calls while a retry waits in a live queue. Check isolation before any recovery handler starts, include the initial live queue in the claim and inspect the receiver separately. A consistent but false approval still needs independent evidence.

Ask Jim whether to isolate one restart transition in executable Lean. Before relying on any proof, identify the definitions, assumptions and exact executable and check the real effect boundary. No proof or security verdict follows from this study.

The [T-022 follow-up](T-022-trace-a-review-without-effects.md) uses the no-dispatch condition for inspection from the initial state through every replay prefix. Any formal claim needs its own definitions and evidence.

## First executable rule

Jim’s instruction to implement the reviewed design led to a bounded check for [T-022](T-022-trace-a-review-without-effects.md). The [Lean source](../../../build_tenants/main/code/executive/trace/Policy.lean) defines the rule used to generate the [Trace table](../../../build_tenants/main/code/executive/trace/policy.ts). In every finite prefix the rule admits only isolated inspections and refuses all live requests and retries. It can allow inspection of an unanswered request while the outcome remains unknown.

Lean 4.24.0 checked the four [claims and assumptions](../../../build_tenants/main/design/TRACE_POLICY.md#claim-and-assumptions) with no reported axiom dependencies. The regenerated table matched byte for byte. [Tests](../../../build_tenants/main/tests/trace-policy.test.ts) check all 192 combinations, 28 allowed and 164 refused. The rule relies on correct inputs, isolation before recovery and an empty live queue. It cannot establish those conditions, the truth of the history or the behaviour of an external handler. Keep the [reproduction check](../../../build_tenants/main/design/TRACE_POLICY.md#reproduce-the-check) with the exact build.
