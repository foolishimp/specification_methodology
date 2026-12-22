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
| updated_at | 2026-12-22T18:25:00+11:00 |

## Which rule would the proof cover?

Open [the project](../../../examples/self-evolution/project.json) at [self-evolution revision 3](../../../examples/self-evolution/lean.json) (`6bd2111db806`), step `lean`. In [assurance revision 1](../../../examples/self-evolution/models.json), follow both paths from **One source for rules and proofs**. Compare **What could we prove?** with **Which executable ran?**. The [recorded walkthrough](../../../examples/self-evolution/SOURCES.md#revisions-1-to-3) establishes that the proposal can be inspected. No Lean check or security result exists here.

Take one transition from [T-019](T-019-rebuild-and-branch-from-events.md). State the claim over the same definitions intended to execute it. Every prefix of replay and simulation, including fork and restart, must issue zero live requests. A simulated result can be displayed. A single live request refutes the claim.

## Where could it still fail?

- Trace the definitions and assumptions through the proof checker, compiler, executable and effect handler. Swap the executable revision on paper. Show where reliance on the earlier proof must stop.
- Give a reviewer a false history that replays consistently. Ask which independent source can establish its authenticity. Missing support must remain visible.
- Separately consider a direct call after permission was withdrawn. Require a fresh authority check at the effect boundary. Expect refusal with no dispatch, even with an earlier approval.

Bring a claim, trust assumptions, counterexamples and remaining gaps to Jim. He decides whether to commission a bounded proof experiment or stop. [T-012](T-012-conversation-to-next-multiverse.md) coordinates. [T-017](T-017-develop-a-requirement-into-a-flow.md) holds the observations. Discussion only. Execution stays `drafted`. Goals, intent, Product, requirements and release scope stand.

## Paper study

[What could Lean prove?](../../../examples/self-evolution/replay-study.md#what-could-lean-prove) tests the wording against the [lost reply](T-019-rebuild-and-branch-from-events.md#paper-study). A disconnected handler could receive no calls while a retry waits in a live queue. Check isolation before any recovery handler starts, include the initial live queue in the claim and inspect the receiver separately. A consistent but false approval still needs independent evidence.

Ask Jim whether to isolate one restart transition in executable Lean. Before relying on any proof, identify the definitions, assumptions and exact executable and check the real effect boundary. No proof or security verdict follows from this study.
