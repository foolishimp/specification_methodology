# Runs and handoff

## REQ-RUN-001 Exercise a process

- **Status** Active
- **Category** Capability

The author can choose a saved revision, provide a small scenario, bound its work and advance one step or run to a stop. Show the path taken, intermediate inputs and outputs, decisions, time, resources and source evidence. Allow pause, reset, a changed assumption and a side-by-side comparison from the first divergence. Preserve the original run. Explain a stop and offer the relevant input, mapping, model or constraint for correction.

For a [build proposal](../PRODUCT.md#one-canvas-for-both-workspaces), replay the matching run as animation on the canvas or as an ordered text account without motion. Both modes must expose the same events, timing, causes and outcomes. Support pause and single steps from the keyboard. From a wait, follow the affected operation to its requirement or constraint and return to the same paused event. Playback starts no new execution and grants no approval or permission to build.

In either workspace a player can [reconstruct a case](../PRODUCT.md#play-from-reality) from permitted observations. Distinguish when an event happened, when it was recorded and what each role could know at the time. Show later evidence separately. Preserve gaps, disputed order and conflicting accounts. Withhold restricted details even when playing another role.

Re-enact the [oil delivery](USE_CASES.md#when-was-the-oil-delivered) with pinned inputs, rules and recorded decisions. Keep the observed outcomes separate for comparison. In both animation and text, locate the first point where a prediction differs from the record. If a gap prevents comparison, identify the missing evidence. Test that the reviewer cannot use the later entry at the cutoff.

## REQ-RUN-002 Contain and reproduce experiments

- **Status** Active
- **Category** Constraint / Guarantee

A toy run binds the revision, scenario, model and algorithm identities, clock, calendar, any randomness, permitted resources and simulated effect responses. Repeat with those inputs to reproduce the same ordered observations. Stop at an unmet precondition or exhausted bound. Record a proposed external effect as a simulated observation only. Runs cannot submit work, publish, book, pay, deploy or act on live systems.

At a chosen point let the player take over a role or change a rule, blueprint or part in a copy. Preserve earlier events and the original record under its access and retention rules. Carry forward only inputs known to be independent of the change. Recompute affected outcomes, seek new simulated decisions or leave them unknown. Verify that a changed handover cannot inherit a later recorded acceptance. The original must still replay unchanged.

For [several readers](../PRODUCT.md#one-world-many-views), reconstruct answers from the same branch history. Identify the question, standpoint, applicable revisions, effective and knowledge times and exact position answered. Distinguish a participant's knowledge from the reader's current access. A permitted inspection of the record can explain a cause the participant could not know. Check permission when answering and reject a superseded request or grant before applying any result. Preserve the [data owner's decision about retention](DECISIONS.md#r07-what-can-still-be-proved-after-access-changes).

Compare the same commands with zero, one and several readers, including a reader in a separate process. Domain events, decisions, simulated costs and resource usage must agree. The same permitted question at the same position yields the same answer. A reader cannot send a simulation command to fill a gap. Only the owner can confirm coverage through a position. A failed refresh leaves the last confirmed answer visibly dated or unavailable.

## REQ-RUN-003 Explain progress and interruption

- **Status** Active
- **Category** Capability

An operator can select an operating system model for a bounded run. Show ready, running, waiting, interrupted and completed work, the scheduling choices, held resources, communications and dependencies that explain each transition. Represent human availability and decisions explicitly. Waiting for a person does not imply consent or a deadlock.

On the same process compare a normal run, reduced capacity and an interrupted handover. Identify a circular wait from the actual dependencies, distinguish a timeout from proof of a cycle, and expose the first difference after a change. A recovery trace shows which effects are known, which remain uncertain, and which action can safely resume. Report the conditions explored and any untested cases. The [mixed trade scenarios](TRADE.md#handover-and-recovery) define concrete observations.

## REQ-BUILD-001 Review the exact build

- **Status** Active
- **Category** Governance

The owner sees the outcome, target workspace, model pins, mappings, flow, execution choices, applicable overlays, constraint results, chosen run and outstanding checks together before selecting Build. Identify the requested software, human procedures, controls and recovery instructions and the target's ability to deliver each. An unsupported required deliverable blocks submission. The owner can return to editing without side effects. Build requires confirmed authority, published inputs, an available target workflow, an unblocked process, a matching completed run and satisfied submission conditions. Explain each unmet condition and link to its cause.

Build submits only that reviewed revision and permitted effects to the separate STDO Builder application. Revalidate at submission. A change in any material input, evidence, authority or target cancels readiness until reviewed again. Repeated activation cannot create duplicate work. A successful run alone grants no execution authority.

After reviewing an experiment, an author may propose a revision and link the comparison to it. Confirm that the prior revision and its build state remain unchanged. Trace any later claim of actual improvement to new evidence from the implemented revision.

For [conversational authoring](../PRODUCT.md#authoring-by-conversation), compare the original request with the proposed outcome, assumptions, open decisions and checks. Correct one step and verify the previous review is still readable. Before an authorised backlog intake, show the exact revision and text. Reject a change to either after review. Recording a proposal confers no permission to start a build.

Compare the standalone review with a tool response and an [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview) view for the same revision. All three must identify the same steps, sources and open decisions. Keep the tools usable when the host cannot display the view. Return the selected step, revision and correction only on request. Refuse stale selections. Accept only material the operator chose to provide.

Use the actual shared note to prepare a correction. Show the note and the proposed replacement separately. Compare the affected step or whole proposal with its parent. Return to that parent and create a second alternative without overwriting the first.

For every required deliverable identify the responsible party, supported route and acceptance check. Show all mandatory scenarios, including failed and untested ones, beside the selected run. Record which checks are due at submission and which require the built system. If the timing of a material obligation is undecided, leave readiness unresolved. An outstanding later check cannot be reported as passed.

## REQ-BUILD-002 Observe and resume Builder work

- **Status** Active
- **Category** Capability

Show the resulting work identity, accepted inputs, current step, checks, findings, required owner decisions and output references from STDO Builder's records. Distinguish submitted, running, waiting, blocked, failed and completed work. A decision names the exact subject, consequences and owner. Route it through STDO Builder, retain rejection reasons and read back its result. Support returning after restart, viewing earlier results and rechecking changed inputs. Keep build completion, acceptance, release and deployment distinct.

Reopening one authorised request in another session must lead to the same work. Two independently authorised requests may have the same description. If reliable correlation or protection against duplicate submission is unavailable, explain the [target limitation](DECISIONS.md#r04-can-a-lost-reply-cause-a-second-request) before offering an effect. An uncertain prior result requires observation or escalation.

For backlog intake, distinguish the expected proposal from the ticket and lane actually observed at the intended target. Interrupt the reply after the write. Recover the matching record by inspection alone or report the uncertainty. Repeat with an altered ticket and with an unavailable target. Neither case establishes a match.

When a host has only a saved receipt and ticket, identify the observation as historical. Verify both against the exact reviewed proposal. Missing evidence, changed bytes or a successor revision must leave that match unconfirmed. Reading the record must issue no ticket, run or owner answer.

After reopening a proposal history, visit each branch and return to the revision named by the evidence. Show the recorded intake only there. Without the matching record, leave intake unresolved.

## REQ-BUILD-003 Preserve project history

- **Status** Active
- **Category** Governance

Save and reopen an empty or populated [Multiverse project](../PRODUCT.md#multiverse-projects) in its own versioned format. Preserve the identity and history of each model and application, including incomplete revisions. Resolve each reference to the selected identity and revision. Retain proposals, run traces and evidence against their exact subjects. Keep [resumable views](UX.md#req-ux-001-keep-both-views-consistent) separate from those records. Preserve unresolved outcomes for inspection without restarting playback, execution or submission.

For one [conversational proposal](../PRODUCT.md#authoring-by-conversation), explicitly export its history and reopen it in a fresh host or assistant session. Recover every branch, the selected revision and step, any pending correction and the original request without chat history. Refuse a broken parent link, conflicting revision or correction for a different selection. Preserve the open work on refusal. Inspection alone writes no history.

Carry several application histories and independently selected world models in one portable project. Preserve the saved starting application, each application's declared selection and shared draft independently of each reader's last visit. From a model revision, find the applications and revisions that use it. Correct one proposal, reopen the project on another host and check that every other history and source remains intact.

Check the format version and referenced revisions before relying on them. Explain an unsupported version and preserve the original. If a reference is missing, show the affected uses, withhold dependent results and keep verified independent work readable. Never substitute a newer revision. Restore access to the exact reference and recheck it before use.

On opening or rebinding a project, verify its Product, configured workflows and tool identities before offering writes. Expose unavailable or drifting bindings and allow inspection of retained records. Keep local provenance for model and application changes, run traces, requests, decisions and failures. Show which records refer to retired revisions. A user can archive a project without losing those links. Reinstallation cannot replay earlier writes.

### Who remembers what

For every value Multiverse remembers, identify its owner, where it applies, how long it survives, who can read or change it, how to recover it and how to remove or retire it. Distinguish the two durable owners, the project and the local user. Some personal choices apply to one project only.

| Scope and owner | What survives | Recovery and removal |
|---|---|---|
| Project · authorised project contributors | Models, applications, revision pins, experiments, decisions, evidence and explicitly shared views travel with the saved work. | Reopen the verified history. Change or retire shared views under project authority. Preserve evidence and the history of earlier decisions. |
| Local user · this person's local profile | Recent projects, last folder, appearance, shortcuts and workspace defaults can survive a restart across projects. | Let the person inspect, change, reset or forget these choices. Removing a shortcut leaves the file and its contents intact. Identify any browser-managed history that remains. |
| Local user in one project · this person | The private return point, actual path, camera, panels, kept items, focus and personal bookmarks belong to this person and project. | Resume only against verified identities and permitted revisions. Let the person replace or forget that place and manage bookmarks separately. Preserve other projects and other people's places. |
| Session · participants in the current interaction | Active pairing, pending questions, temporary visits, navigation log and permission to follow evidence expire with their interaction or session. | Withdraw, dismiss or disconnect. A restart requires fresh consent. Keep separately recorded unresolved work available for reconciliation without replaying it. |

**Save project** includes only project content. Exclude private locations, local paths, preferences, unshared notes, conversation state and capabilities from ordinary project saves, transfers and exports. **Share view** is a deliberate choice of what to add to the project. Check the reader's access again when opening it. Sharing a view grants no access to restricted records and sends nothing to an assistant.

If the client cannot isolate or retain personal state, explain the limitation and allow temporary use. A failure to remember or forget a place must leave confirmed work intact. A project save and a personal save have separate outcomes. Protect the last confirmed copy of each and report which operation succeeded, failed or remains uncertain.
