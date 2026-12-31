# Consumer return · T-051

[First divergence](README.md) · [Proposed service split](SERVICES.md) · [Feature register](../../../FEATURES.md) · [Inputs and observations](SHA256SUMS)

## Triage

Keep T-051 open for the agreed investigation. The new observation is the refusal of exports made from an actual resumed investigation. A user can share a chosen place. The document does not identify a runnable instance or bind that place to a branch and event. This can be correct for a presentation-only export. It cannot discharge the cross-surface requirement.

Take this question into [T-042](../../tickets/backlog/T-042-project-exchange.md) first. Which model revision and evidence address may a recipient resolve? Compare the existing [T-038](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) reader and the [T-043](../../tickets/backlog/T-043-second-calculus-consumer.md) computational contract before choosing a provider. The first check should succeed in the absence of any renderer. Request the same authorised observation from two placements with different incoming links. Then withdraw access to one reader, require a permitted explanation, and verify that no command started a run. The implementation owner and general service contract are open decisions. No ticket or status change was made.

### Scope still open

- Two visits plus a kept item demonstrate separate return paths in one workspace. Independent simultaneous placements and private histories across different tools require a common case.
- The next authored copy must derive from that exact subject. The Harbour Works control and earlier independent observer fixture cannot substitute. Keep permission changes, interrupted commands, annotations and privacy in the end-to-end test.
- A provisional metadata comparison of STDO Common is recorded separately from verification of a candidate. Interim findings included CLI re-entry and completeness after policy change. Subsequent text checks covered CLI recovery and the two modelling-guide corrections. They leave the combined consumer handoff open. Consult [T-053](../../../../specification_methodology/v3/.ai-workspace/tickets/active/T-053-4.0.0-feature-closure.md) for the current disposition. New Common, Builder and model-tool deliveries can qualify for different uses.
- The feature list is a local index for challenge. Several responsibilities can intersect one outcome. Its chosen service column is a way to organise review. No requirement owner or transaction implementation is assigned by that column.

## A concrete interface question

**The builder, service, engine and viewer can themselves be computational realisations of world models.** Their definitions answer different questions. The same construction applies recursively. A world model of a service states what can be requested, what the service owns, what it may disclose and what each result means. A particular programme, human procedure or host is one way to realise those operations. The service's public contract can survive a change of host.

For example, the G7 definition describes the meaning of a receipt. An engine generates an event in a run or an authorised adapter reads an observed event. The model service identifies the contract and the published link. The run owner can say whether the event occurred in that run. Multiverse composes a permitted answer with its own project context. A HUD presents the result. A second HUD can show the same observation without another event or a second definition.

| Candidate operation | Caller supplies | Responsible service returns |
|---|---|---|
| Resolve a model relationship | Publisher, model, immutable revision, subject and typed relationship | World model service supplies the declared target and its interpretation, or a permission-safe unresolved answer. |
| Resolve a finding to an observation | Exact finding revision, evidence relationship and independently established reader context | The evidence owner supplies a reference to the instance owner, application and plan revisions, run, branch, event and observation coordinates. If the relationship is absent, stop here. |
| Read the recorded event | That exact reference, current authority, effective time and knowledge time | The instance owner returns a permitted reading with source, confirmed position and completeness, or an explicit unresolved answer. No command is executed. |
| Open the result twice | The permitted answer and two independent visit addresses | The Multiverse service and viewer recover each incoming link, placement and private HUD. Either can close without mutating the other or the run. |

This is a behavioural proposal. An operation can be local. It makes no choice of wire protocol, database or service vendor. In the actual exported example, the first row can name a review item. The second row needs more information. Inferring a run identity from the words in a label would make the result unreliable.

## Reproduce

From the Multiverse directory with the existing tenant dependencies, Chromium, Node 24 and Python 3.13, run

```sh
python3.13 -IB .ai-workspace/work/T-051/check.py --browser
python3.13 -IB .ai-workspace/feature-plan/check.py
```

The first check reads back the inventory, historical test receipts and review, then reruns the register UI and the T-051 investigation in isolated profiles. The second checks the earlier consolidation. To replay the separate controls with the locked Lake cache and Lean 4.35.0, use

```sh
export STDO_LEAN_PACKAGES="$HOME/src/apps/stdo-world-model-lean/.lake/packages"
bash build_tenants/main/design/induction/verify.sh
bash build_tenants/main/studies/observer-calculus/verify.sh
for receipt in .ai-workspace/work/T-051/results/tests/*.tap
do
    suite=$(basename "$receipt" .tap)
    node --test --test-reporter=tap "build_tenants/main/tests/$suite.mjs" || exit 1
done
```

The tests depend on local offline pages. Only the two retained Common consumers are rebuilt. Test durations vary. A clean browser profile is used for a recipient. There is no live account or provider identity assertion.

## Review and limits

[Initial Fable 5.2 assessment](review/initial/review.md) · [Focused recheck](review/recheck/review.md) · [Browser exit and page digests](results/browser-exit.log)

Fable read the frozen packets without executing the trials. Its recheck found no blocker for the corrected partial comparison and the owner distinctions as a discussion proposal. The Writer ran the tests. The final replay relabelled one field to say that the draft appeared in preview **before** restart. The other six JSON results matched exactly. The clipboard was an isolated in-memory stub. The note was copied, still present as a draft after the exports, and absent from those exports. No persisted annotation was tested. The same disposable author profile was reused for the three file attempts. A different browser profile exercised the shared export. Page digests identify the exercised HTML. They supply no build provenance between the HTML and inspected source.

[B-008 F5](../../tickets/backlog/B-008-independent-qa-review-8.md) reports misleading messages for an occupied port, a second request in flight and a guided view already used. This test involved no sidecar, concurrent request or guided view. The canvas issued one generic message covering format, revisions and connections. That message alone cannot tell us which check failed or establish the same defect. Preserve both observations. No issue attribution or ticket closure follows.
