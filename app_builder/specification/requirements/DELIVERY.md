# Runs and handoff

## REQ-RUN-001 Exercise a process

- **Status** Active
- **Category** Capability

The author can choose a saved revision, provide a small scenario, bound its work and advance one step or run to a stop. Show the path taken, intermediate inputs and outputs, decisions, time, resources and source evidence. Allow pause, reset, a changed assumption and a side-by-side comparison from the first divergence. Preserve the original run. Explain a stop and offer the relevant input, mapping, model or constraint for correction.

## REQ-RUN-002 Contain and reproduce experiments

- **Status** Active
- **Category** Constraint / Guarantee

A toy run binds the revision, scenario, model and algorithm identities, clock, calendar, any randomness, permitted resources and simulated effect responses. Repeat with those inputs to reproduce the same ordered observations. Stop at an unmet precondition or exhausted bound. Record a proposed external effect as a simulated observation only. Runs cannot submit work, publish, book, pay, deploy or act on live systems.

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

For every required deliverable identify the responsible party, supported route and acceptance check. Show all mandatory scenarios, including failed and untested ones, beside the selected run. Record which checks are due at submission and which require the built system. If the timing of a material obligation is undecided, leave readiness unresolved. An outstanding later check cannot be reported as passed.

## REQ-BUILD-002 Observe and resume Builder work

- **Status** Active
- **Category** Capability

Show the resulting work identity, accepted inputs, current step, checks, findings, required owner decisions and output references from STDO Builder's records. Distinguish submitted, running, waiting, blocked, failed and completed work. A decision names the exact subject, consequences and owner. Route it through STDO Builder, retain rejection reasons and read back its result. Support returning after restart, viewing earlier results and rechecking changed inputs. Keep build completion, acceptance, release and deployment distinct.

Reopening one authorised request in another session must lead to the same work. Two independently authorised requests may have the same description. If reliable correlation or protection against duplicate submission is unavailable, explain the [target limitation](DECISIONS.md#r04-can-a-lost-reply-cause-a-second-request) before offering an effect. An uncertain prior result requires observation or escalation.

## REQ-BUILD-003 Preserve project history

- **Status** Active
- **Category** Governance

On opening or rebinding a project, verify its Product, configured workflows and tool identities before offering writes. Expose unavailable or drifting bindings and allow inspection of retained records. Keep local provenance for model and application changes, run traces, requests, decisions and failures. Show which records refer to retired revisions. A user can archive a project without losing those links. Reinstallation cannot replay earlier writes.
