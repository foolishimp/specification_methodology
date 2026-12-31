# Phase 0 · Can Multiverse explain and correct its own behaviour?

**Proposed Product revision · 30 December 2026 · Owner decision open**

[Open the interactive comparison](index.html) · [Read the proposed wording](PRODUCT-addition.md) · [Inspect the exact change](product.patch) · [Review the four proposed obligations](../../../build_tenants/main/design/induction/requirements.md)

Start with a question a modeller can answer by using Multiverse. **I selected a receipt, followed its source and came back somewhere else. Which decision should change?**

One earlier implementation chose a different event. The later implementation preserves the receipt. Switching projects still loses the visit. The [current Resume guarantee](../../requirements/UX.md#req-ux-001-keep-both-views-consistent) already tells us what should happen when we return. Keep that guarantee.

## What the owner would adopt

Add [one section](PRODUCT-addition.md) to the current [Product](../../PRODUCT.md) before “How requirements evolve”. Require a modeller to be able to follow an outcome through its realisation and trace an observation back to the decisions and assumptions that shaped it. Show what is missing. Let the owner change the first decision the evidence shows to be inadequate, preserve earlier evidence and recheck affected uses.

Every world model owes a Lean definition from its first requirement. A draft can exist with that work outstanding and visible. Formal reliance and publication require a checked definition. A compound application has its own obligations alongside those of every participating model. This is a proposal for **Multiverse**. The [working agreement](../../requirements/STDO_4.md) keeps the common constitution, model semantics and reusable tools with STDO.

The active Product and all ticket lanes retain their earlier contents. This proposal continues the [formal induction discussion](../../../.ai-workspace/comments/codex/20261229T180941_STRATEGY_formal-induction.md). Accepting the addition would trigger review of the existing requirements and their consumers. It would not close a ticket or establish delivery.

## Inspect it in Multiverse

1. Open [Projects](../../../build_tenants/main/dist/index.html#projects) in a local browser. Use **Import JSON** twice, first for [models.json](project/models.json), then for [project.json](project/project.json). These are local review copies.
2. Open **Why did I lose my place?** In Inspector follow **Requires → Formalised locally by**. Inspect both inputs to the rule. Back returns to the connection.
3. Follow **Implemented by → Explains the earlier failure → Compare the same receipt**. Return to the binding and choose **Checks a valid move → Change the project → Reopen the decision**. Follow incoming links from the gap back to the requirement and Product.
4. For the running example, open [Project Play](../../../build_tenants/main/dist/multiverse-lab/project-play/index.html). Choose **G7 trade → Run simulation**. Compare **P&L received** with **Valuation begins → Follow producer → Back**. A project change ends this study's session. Use a disposable visit.

The review project contains three projections and eleven items about Multiverse itself. It carries source references. It runs no proofs and grants no access. In a fresh local browser the project imported, saved and reopened at the evidence. Back restored focus on the source link. When given only a later Record revision, or changed content under the same revision, Projects withheld the dependent conclusion. [Browser observations](evidence/browser.json)

## How to trace the decision

| Question | Where the answer lives |
|---|---|
| Why this work? | [Bootstrap Multiverse](../../GOALS.md#current-decision) and [Intent](../../INTENT.md). Use the existing product to examine its own successor. |
| What must remain true? | [Product](../../PRODUCT.md#multiverse-projects), [REQ-UX-001](../../requirements/UX.md#req-ux-001-keep-both-views-consistent), REQ-UX-003 and [REQ-BUILD-003](../../requirements/DELIVERY.md#req-build-003-preserve-project-history). Keep the private visit separate from shared project state. |
| Where does work enter? | [T-051](../../../.ai-workspace/tickets/backlog/T-051-investigation-continuity.md) calls for the C22-01 comparison first. A ticket records the proposed change and points back to its governing decisions. |
| What has meaning here? | The [local Lean definitions](../../../build_tenants/main/design/induction/Return.lean) below describe an event, a visit and their composition. Each belongs at the step that relies on it. |
| How is the choice made? | [Design and computation](../../../build_tenants/main/design/induction/requirements.md) select the producer relationships for this event, map them to choices and resolve the current key. The host checks the labelled path. |
| What realises it? | [Earlier producer](../../../build_tenants/main/studies/one-world-play/model.mjs), [later binding](../../../build_tenants/main/studies/project-play/visits.mjs), [choice resolution](../../../build_tenants/main/studies/project-play/candidate/selection.ts) and [project exit](../../../build_tenants/main/studies/project-play/app.jsx). |
| Can I challenge it? | Start from [observed cases](evidence/cases.json) or [visible screens](evidence/play.json), compare the same question, follow the code and the rule back to the requirement. Withhold attribution if the evidence cannot distinguish causes. |

### One example, three definitions

| Local definition at `mv.return.2` | What Lean checks | What the host still supplies |
|---|---|---|
| `Record` | Each visible producer has a matching witness. Every valid matching relation contributes a target. A different disclosed scope yields none. | Exact subject, trial, branch, role, position and the disclosed rows for that reading. |
| `Visits` | Enter then Back restores the starting place and the previous stack. | A faithful snapshot, separate private stacks, focus and camera behaviour. |
| `Inspection` | A current eligible choice succeeds. Mismatched reads, events and unavailable reads fail. A refusal preserves the visit. A successful move has a source witness and an exact return. | Key decoding, current permissions and the correct binding of each occurrence. |

These three definitions share a file and a draft revision. The [eleven proof dependency reports](evidence/axioms.txt) record the axioms used. The example covers local composition. A complete application definition naming each imported revision, an independently owned computational model and a checked mapping to the host remain open. [T-042](../../../.ai-workspace/tickets/backlog/T-042-project-exchange.md) concerns exchange and [T-043](../../../.ai-workspace/tickets/backlog/T-043-second-calculus-consumer.md) concerns a second calculation. Neither settles those whole-application questions.

## What was actually compared

**At 17:32 New York time**, in `G7.trade@2`, `run-51/hard@1`, branch `main`, the record inspector can see both events. Only `start` has a disclosed producer.

| Selected event | Earlier behaviour | Later behaviour | Consequence |
|---|---|---|---|
| `P.in`, P&L received | Fallback selects `start`, opens `R@3` and returns to `start` | Offers no producer and keeps `P.in` | The earlier fallback conflicts with the selected-event rule. |
| `start`, Valuation begins | Opens `R@3` and returns to `start` | Same route, with Back restoring focus to Follow producer | A blanket refusal would also fail. |
| `P.in`, then another project | Earlier version untested for this route | The picker returns to setup. Only a deliberate new run opens one pane without the receipt. | The later Play study gives no loss notice. Resume across projects remains open. |

The [host trial](../../../build_tenants/main/design/induction/journey.mjs) checks equality of the disclosed answers before comparing behaviour. Four readers at five times give 67 event selections. The 37 record-inspector selections contain 32 wrong jumps in the earlier implementation and five valid moves. The other 30 selections stay in place. All five valid moves are the **same edge**. Lean and the later host implement two readings of those shared inputs. The ordinary requests submit the current offer if one exists. Agreement is limited to the menu, move, selection and return projection.

[Five additional refusals](evidence/comparison.json) use keys from real offers. Rows 68 and 71 isolate another session and an expired generation. Rows 69, 70 and 72 combine differences for a peer pane, another event and a closed session. Fresh session identifiers are consistently renamed in order of appearance. An empty identifier indicates no offer. Availability is inferred from the host read state. The host separately checks the actual places, stacks, an untouched peer, nested Back and the command log. Lean never executes either application. [Raw requests](evidence/requests.json) · [Host decisions](evidence/actual.json) · [Lean decisions](evidence/lean.json) · [Comparison code](../../../build_tenants/main/design/induction/compare.mjs)

The browser exercised local Back and a project change at 1280 and 390 pixels. A distinct file test found that [World Canvas](../../../build_tenants/main/dist/multiverse-lab/world-canvas/index.html) rejected this Projects file but reopened its own Harbour Works download. That test covers only direct file exchange. These are separate observations. They do not establish an end-to-end journey, rule out another handoff or identify the earliest inadequate decision in the older work.

**Next investigation.** Keep [T-051](../../../.ai-workspace/tickets/backlog/T-051-investigation-continuity.md) open. Track one source through two placements, an authored copy, Play and return after restart. Preserve the selected event, route, incoming link, private view and evidence. Repeat with changed permission, a missing revision and a different recipient. Include ordered text, feedback, route comparison and privacy checks. Record the first unsupported handoff and compare it with the [existing failures](../../../build_tenants/main/design/induction/requirements.md#scope-of-the-challenge) before assigning a cause. No claim of unaided usability, full T-051 coverage or adoption follows from this example.

## Independent review and follow-up

Fable 5.2 [returned three blockers](review/initial/review.md) on the first draft. It [closed all three](review/recheck/review.md) on `mv.return.2` **for a proposal and one partial comparison**. The reviewer read the frozen subjects. The Writer executed the trials. [First receipt](review/initial/receipt.json) · [Recheck receipt](review/recheck/receipt.json)

The following clarifications and observations came after that review.

- In the review project, “Explains the earlier failure” is a comparison link from the later design. The fallback itself is in [the earlier producer function](../../../build_tenants/main/studies/one-world-play/model.mjs). “Still fails on exit” compares [the Play study's documented discard](../../../build_tenants/main/studies/project-play/README.md) with the wider Resume requirement.
- [The actual Inspector text](supplement/inspector.json) identifies why the conclusion was withheld. The exact [missing revision](supplement/missing.json) and [same-revision conflict](supplement/conflict.json) catalogues are retained. [Direct digests](supplement/assembled.sha256) identify the staged interaction files and G7 fixture. The Common log lists the work actually built with the package cache.
- In two extra [model-only challenges](supplement/premises.json), change availability alone or the disclosed branch alone. The [Lean outcomes](supplement/outcomes.json) lose the target in each case. These controls are outside the 72 host comparisons. The `revision` field of `Record.Scope` names the run in this example. It cannot identify the definition of the G7 model.
- The canvas rejection groups format, revisions and connections into one message. Like [B-008 F5](../../../.ai-workspace/tickets/backlog/B-008-independent-qa-review-8.md), this raises a question about the explanation. It does not identify a single cause. Keep this direct file refusal unrouted alongside the other observations.

## Replay and version choice

From `app_builder` with the existing main tenant dependencies, Playwright Chromium, Node 24, Python 3.13, Git, Lean 4.35.0 and the nine cached Lake packages, run

```sh
export STDO_LEAN_PACKAGES="$HOME/src/apps/stdo-world-model-lean/.lake/packages"
bash build_tenants/main/design/induction/verify.sh
python3.13 -IB specification/proposals/formal-induction/check.py
```

The [verifier](../../../build_tenants/main/design/induction/verify.sh) checks [input identities](INPUTS.sha256), applies the patch in scratch, builds the pinned Common consumer, reruns 15 Play checks, evaluates the Lean claims and compares regenerated evidence and native project files. The browser uses the three pinned local HTML files. It does not rebuild them or qualify an installed end-to-end application. [Tool versions](evidence/toolchain.txt) · [Common build](evidence/common-build.log) · [Package revisions](evidence/lake-manifest.json) · [Replay](evidence/replay.log)

The [packet check](check.py) reconstructs the assignments, verifies the delivered subjects and reruns the [supplementary browser observations](../../../build_tenants/main/design/induction/observe.mjs). Pass the path of an already built scratch Common `consumer` as its optional argument to rerun the two extra Lean challenges.

The installed Method remains verified at [3.3.6](evidence/method.json). The [working agreement](../../requirements/STDO_4.md) is unchanged. The [private 4.0.0-dev.l1 snapshot](../../../contracts/stdo4/dev-l1/README.md) supplied `STDO.Ref`. Its retained bytes verified. The [live comparison](evidence/live.txt) flags three changed upstream files. No stable 4.0 release appeared in the local store or tags on 30 December. When one arrives, verify its immutable identity, compare affected declarations and obligations, replay both controls and keep the earlier evidence and pin until the change is accepted.
