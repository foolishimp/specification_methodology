# One world, many readers

**Start with [T-028](../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md).** Can two people inspecting the same run get different, correct answers, then follow the evidence to the same underlying mechanism? This round ends with a reproducible answer without a screen. A linked dashboard is the next demonstration.

The [v3 candidate](CONTRACT.md) and its [input cases](g7-v3.json) are available for review. Use the [session guide](README.md) to run reference checks. The live assignment phase remains in [round.json](round.json).

## Checkpoint

- `3360533d8` holds the executable baseline. Keep [G7 v1](g7.json), [v2](g7-v2.json), the [time study](TIME.md), [Shipment 42](../design/PLAY.md#shipment-42-and-the-cutoff) and the queue replays as controls. V2 supplies future receipts and has no sealed controller inbox. Its passing checks cannot demonstrate v3.
- `7209ec1b0` preserves the [working model, revision 2](../../../.ai-workspace/comments/codex/20261226T162504_REVIEW_grand-unification.md), the [initial handoff](../../../.ai-workspace/comments/codex/20261226T173149_HANDOFF_grand-unification-implementation.md), both review rounds and [independent QA](../../../.ai-workspace/comments/claude/20261226T044126_REVIEW_independent-qa-before-the-next-round.md). The six v2 copies at `77a1f90379df` had no claims or additions. The coordinator archived them intact. Old prompts expire here.
- Jim clarified the [Product boundary](../../../specification/PRODUCT.md#boundary) on 26 December. Use the [Claude review](../../../.ai-workspace/comments/claude/20261226T175026_REVIEW_grand-unification-revision-2-follow-up.md) for one history-backed read and the [Codex review](../../../.ai-workspace/comments/codex/20261226T173253_REVIEW_grand-unification-r2-readers.md) for freshness and stale answers. These tickets replace the earlier assignment to push a feed of changes. The reviewed posts stay frozen.

## Order of work

1. One integration Writer prepares [T-028](../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) in the shared kit. Publish the exact contract, failing examples, checks and intended private outputs together. Return a commit or digests to Jim and an independent reviewer. Preserve feedback against that subject. Only a reconciled v3 kit can supply a new board and prompts.
2. Jim chooses the sessions. Open just the ticket for the assigned row and the [private write boundaries](README.md#write-boundaries). Read the linked Product pages and tickets in the shared checkout. Each copy carries this guide. A session can design and test against fixed inputs while a producer is pending. No imports from another session's private files.
3. Join the four data capabilities for [T-035](../../../.ai-workspace/tickets/backlog/T-035-prove-one-world-without-a-screen.md). Interaction and visualisation can prepare examples alongside them. Neither is required to run the proof. Return the real adapters, exact inputs, observed outputs and unresolved findings. Preserve every private return until the coordinator acknowledges collection.
4. After the proof, [T-036](../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md) joins the two view capabilities for an unaided trial. No integration of a dashboard, remote worker deployment, production policy, live Builder, release or self-hosting claim forms part of this round. [T-012](../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) retains its separate successor proof.

| Ticket | Session | Owns | First failure to expose |
|---|---|---|---|
| [T-029](../../../.ai-workspace/tickets/backlog/T-029-compile-models-and-bindings.md) | models | Public model contracts and separate application bindings | A shared valuation is counted twice or a display choice enters a model. |
| [T-030](../../../.ai-workspace/tickets/backlog/T-030-record-and-replay-one-branch.md) | simulation | Commands, events, clock mappings, inbox seal and replay | Removing tomorrow's evidence changes yesterday's decision. |
| [T-031](../../../.ai-workspace/tickets/backlog/T-031-explain-a-delay-from-evidence.md) | analysis | Permitted causes and the first difference between trials | Two identical receipts are assigned the same cause without evidence. |
| [T-032](../../../.ai-workspace/tickets/backlog/T-032-serve-independent-readers.md) | platform | Authorised reads in an isolated process | A quiet reader mistakes a stale answer for current knowledge. |
| [T-033](../../../.ai-workspace/tickets/backlog/T-033-link-and-pin-visits.md) | interaction | Split, follow, pin and return | Moving a cursor advances a run or moves a pinned peer. |
| [T-034](../../../.ai-workspace/tickets/backlog/T-034-show-one-subject-in-several-views.md) | visualisation | Timeline, systems and text from an answer | A label or count reveals a hidden result. |

## What crosses an interface

- **Provider.** Expose the identities, typed relationships, behaviour, evidence and limits that the model owns. It can stand alone. A descriptive relationship supplies no computation. The consuming application owns cross-model mappings, stack and requirement weights. A new perspective over existing facts must leave the provider untouched.
- **Traversal.** Follow a part or realisation for refinement, a producer, consumer, owner or governing rule for a change of perspective, and an ordered cause on a branch for evolution. Keep both a definition and its individual performances identifiable. A camera mode has no domain meaning. A relationship can be absent, ambiguous or unavailable. Never substitute a label.
- **Read.** Ask about a pinned subject and revision. During a run name the branch, a causally complete prefix of its recorded order, effective time, knowledge time and standpoint. A simulated role describes knowledge. A real caller needs current permission. An authorised record inspection can explain more than a participant knew. An answer identifies its question and confirmed position. Check the current request and grant before applying any field. The shared result is deterministic for an identical permitted question. Request identifiers travel separately.
- **Freshness.** A cache or change notice can speed up a read. Only the owner confirms the latest permitted position. If a notice is lost or a refresh fails, show the last confirmed position and unknown freshness. Distinguish a historical pin, a stale live answer and a confirmed wait. No global counter may disclose hidden activity. Readers never issue simulation commands.
- **Scope.** Local synthetic records and pinned examples only. Use host-independent MCP interchange and a browser fallback. Keep desktop automation off. Deny a stale grant and recheck on resume. [R07](../../../specification/requirements/DECISIONS.md#r07-what-can-still-be-proved-after-access-changes) stays with the data owner for sensitive evidence and retention.

## Four first-class uses

| Subject | Prove with the same public interfaces |
|---|---|
| [STDO](../../../examples/stdo/models.json) | Follow an obligation to its source and evidence. Report a missing realisation without inventing compliance. |
| [STDO Builder](../../../examples/build-chain/SOURCES.md) | From a decision follow the procedure and rule. Replay a local queue branch without dispatching work. |
| [Multiverse](../../../examples/project-recovery/models.json) | Trace a missing reference into recovery. Inspecting a past visit leaves the saved project and the other reader unchanged. |
| Business | Compare the G7 cases in [T-028](../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) and recover the two [oil delivery accounts](../design/PLAY.md#shipment-42-and-the-cutoff) through the same read. |

Static inspections need no invented events. Treat a missing connection as a result with a named owner. A special path selected by the example's name fails the transfer check.

## Outstanding checks from independent QA

The [reports](../../../.ai-workspace/comments/claude/20261226T044126_REVIEW_independent-qa-before-the-next-round.md) describe earlier candidates. Recheck affected claims against the new subject. Preserve the original severities and owner decisions.

| Finding | Where to test it again |
|---|---|
| [B-007](../../../.ai-workspace/tickets/backlog/B-007-independent-qa-review-7.md) F1–F5 | T-028 checks the contract, prompt, recoverable baseline, rejected shortcuts and drift. T-035 verifies collected results. |
| B-007 F6–F8 | T-036 retains the unaided trial. T-030 and T-031 test actual dependencies and a withheld result. [T-027](../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md) retains weights and placement. |
| [B-008](../../../.ai-workspace/tickets/backlog/B-008-independent-qa-review-8.md) F4 | T-028 and T-032 must run the platform check inside its permitted copy. |
| B-008 F1–F3 and F5 | Before claiming host integration, [T-025](../../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md) must address temporary saves, changed projects and forgetting. [T-024](../../../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md) retains guided focus, consent and accurate refusals. Local reader tests leave those claims open. |
