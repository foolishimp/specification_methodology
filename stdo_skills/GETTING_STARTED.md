# Getting started with STDO Skills

Use Skills to deliver a bounded outcome under your Product's selected STDO basis.
The native workflow owns the work; Purpose Context supplies reusable constraints
for the decision being made. The 3.3.6 package pins the native Method and
Purpose Context separately. Development source remains available through its explicit mode.

## How to use STDO

**Start in the project with Codex or Claude.** Give the agent a named
outcome, the files or ticket it may work on, a completion check and any
decisions you reserve. For the software starter, use one assigned context at a
time. The Executive coordinates, a Worker constructs and Builder checks
transition inputs and evidence. Direct work stays available. The
standalone Builder runtime is separate.

Independent review is direct. The issuer has no Reviewer role.
Do not request or wait for a Reviewer packet. Give the eligible Reviewer
a separate grant, governing sources and frozen subject. Derive independent
expectations before examining the candidate. Keep required review holds.

Direct work needs no issuer. Bind the actual instruction, authority,
scope, check and return. A sufficient existing human instruction can
cover the exact bounded contract. Record that binding before acting.
**Transition checks.** In the 3.3.6 software starter, a request
to check input limits or permission to delegate (`token-fit`, `delegate`)
uses only the Builder context. The location of `govern.mjs` under
`stdo-executive` does not assign coordination. Skip Executive and Worker
reads for this check. For a direct check run one command from the project
root unless the current Builder context is already in hand.

- Codex uses `python3.13 -IB .agents/stdo-skills/decision.py --role builder`.
- Claude uses `python3.13 -IB .claude/stdo-skills/decision.py --role builder`.

Read the complete result once. Reuse it for both checks. Run only the
authorised checks and return their verdicts and exit codes. No verdict
grants a launch. Stop here for a check-only request.
For development packages substitute `stdo-skills-dev` for `stdo-skills`.
Keep an explicitly supervised step on its issued context and receipt.

**Coordination.** Only an assigned Executive uses the following
3.3.6 command from the project root. It resolves the current project's
definition even after a copy. Read the complete return once. Reuse a
current decision across the startup and Skill instructions.

- Codex uses `python3.13 -IB .agents/stdo-skills/decision.py --role executive`.
- Claude uses `python3.13 -IB .claude/stdo-skills/decision.py --role executive`.

In development installations use `stdo-skills-dev` in place of `stdo-skills`.
Direct construction uses `--role worker` through `stdo-work`.
Use `--prototype` when the request or evidence involves an experiment.
Add a newly relevant cycle with `--prototype --reuse` and a
still valid `role_sha256`. Respect context and section budgets, the actual
grant and the existing project choice. Hold missing authority or a failed
required check. Reading context grants no action.

Only an explicitly supervised step needs an issued packet. Use it once,
have the operator recheck its receipt at use and hold if either is
missing, stale or invalid. Never fall back to direct work on failure.

| What you want | Codex | Claude Code | What you get |
|---|---|---|---|
| Understand the project | `$stdo-help` | `/stdo-help` | A route to the selected Method and project |
| Record a request | `$stdo-ticket` | `/stdo-ticket` | A scoped work record |
| Make a bounded change | `$stdo-work` | `/stdo-work` | A change and its verification under the work grant |
| Coordinate delivery | `$stdo-executive` | `/stdo-executive` | Ownership, sequencing, decisions and follow-up |
| Check progress | `$stdo-status` | `/stdo-status` | Current evidence, gaps and next action |
| Assess a frozen result | `$stdo-review` | `/stdo-review` | Findings against the specified claim |

Use `stdo-context` for scoped governing material after intake. Claude also
has a manual `stdo-refresh` Skill. If the host does not list a Skill, verify the
installation and open the corresponding `SKILL.md` directly.

### Work directly with the native coding agent

For one bounded fix, start here. Codex or Claude uses its own editing and
testing tools with the STDO Skills. The agent can work without Builder,
a supervisor, a model server or an Executive session.

> $stdo-work Fix the empty CSV export in T-123. You may edit the exporter
> and its tests. Run the export tests and show me the result. Leave publishing to me.

For an assessment, give a separate eligible reviewer the exact change,
the acceptance criterion and the evidence. Keep the review read-only.

### Ask an Executive to coordinate

> /stdo-executive Take T-123 through verification. Coordinate the change
> and a separate review. Retain the API. Return the evidence, risks and
> anything that needs my decision. Do not publish.

The human delegates authority for an outcome. The Executive is the role
used by that proxy to coordinate. Establish the mandate and reference
frame, assemble the relevant context, check the proposed action, then
coordinate within the frame. A wider grant cannot add writing, independent
review, approval or worker launch to that role. Use a separately granted
Writer for edits. A handoff can be manual. To resume, name the same ticket
and ask for the last verified result, outstanding effects and next step.

Use a deterministic check when it suffices. Otherwise keep the client's
model unless explicitly configured. Choose effort within that model for
this assignment. Start low for routine work, medium for implementation
and high for complex design. Record why maximum is warranted before using
it. An explicit project constraint governs. Reassess on retries.

### Add Builder when you need recorded controls

Use the separate Builder preview for workspace setup, tickets, graph
inspection and repeatable admission checks. It can reject a missing effort
choice, conflicting settings or a stale assignment in the supported checks.
Its offline exercise uses fixtures. **Live model dispatch is disabled.**
A held step leaves the work unfinished. Inspect the reason and the ticket.
Use an authorised direct handoff for work that fits the native route.
Preserve the hold and record what actually ran. Direct work carries no
Builder enforcement or whole-session spending guarantee.

### Scenarios to avoid

- Do not enable live Builder model dispatch or promise a provider input limit.
- For controlled work start a fresh supported client in the intended, trusted
  project. Do not claim the same controls for old sessions, shell children,
  legacy clients or sessions started elsewhere.
- Do not inherit maximum effort for routine work.
- Keep delegation and provider overrides out of Builder commands, including
  `features.multi_agent`, `--enable`, `agents.*`, `model_provider` and `--oss`.
- Treat prompt fit as a check on that material alone. Later requests, tools,
  retries and context added by the client can consume more.

## Before using the candidate

For a first installation use the kit's START guide. Installation does not
select a new Method for an existing project. Verify its Product Definition.
Use the verified absolute manager launcher for `"$STDO"`. The installed
3.3.6 `decision.py --manager` reports the path without reading a role.
With a single host use its installed launcher. Prior to Skills setup use
the absolute launcher from the installation. Ignore other managers on PATH.
Inspect `"$STDO" bootstrap --definition FILE --dry-run` and apply with
`"$STDO" bootstrap --definition FILE` if the planned edits are authorised.
Use `"$STDO" bootstrap --definition FILE --check` to confirm the declared
blocks. For both hosts check that the plan names both `AGENTS.md` and
`CLAUDE.md` at the intended project root. Recheck after adopting another
basis. Keep your own instructions outside the managed block.

Check the Skill receipt for each host. Reopen the project in a fresh client
and ask for read-only status first. Confirm that the agent names the right
Product and work item. Installing Skills does not change your client model,
provider, effort profile, project trust or native delegation settings.

## Start or resume as Executive

When assigned to coordinate delivery, give the host the active ticket or other
authorised work record. For example, use `$stdo-executive T-123` in Codex or
`/stdo-executive T-123` in Claude. Replace the example ID with your own.

For a direct handoff, read `skills/stdo-executive/references/EXECUTIVE.md`
under the package root, or under the installed workspace's `.agents/` (Codex)
or `.claude/` (Claude). Apply it again on each return or resumption. Check the
actual work advanced and the decisions still held. The existing work record
carries progress. A skill invocation alone provides no authority.

## Keep the ticket as the work reference

This is an application of constitutional TICKETS and ACTIVATION rules. The
default reference frames and workflow index project them; Skills apply them.
This guide explains the route and creates no work-state or context authority.

For ticketed work, the live ticket is the durable source of truth for that unit
of work across sessions and actors. Begin with your named control intake, then
resolve that ticket through the Product's ticket binding. Its admitted scope and
linked sources determine the task; chat history, a handoff or a context index is
not a rival work record. The ticket does not overrule governing specifications or
contrary current workspace evidence, and an `active` label alone does not admit
execution.

Keep the current work state in the ticket, with resolvable links to the records
that support it:

- the bounded outcome, scope, governing basis, existing grant and closure criteria;
- the current candidate/checkpoint, completed work and outstanding obligations;
- applicable decisions and owner rulings, their reasons, scope and invalidators;
- actual verification results and evidence, including failures and unknowns;
- the next already-authorized action, its owner and any unresolved dependency.

These are the information needed for continuation, not a new mandatory schema
or a reason to copy complete logs into the ticket. Use the existing fields and
linked result/evidence records. Only the actor granted the ticket-state write
updates it; a Reviewer returns its assigned assessment without taking that grant.
Where the work law permits a sufficient sprint entry or run contract, use that
carrier instead of creating a redundant ticket.

Construct context for the next decision from this current work state. Load the
applicable purpose context and the material source/evidence it needs, retaining
qualified references to the rest. Read deciding owner sections when a derived
surface is stale, insufficient or leaves a material question unresolved. A
reference must be accessible and preserve the claim, basis, evidence standing
and qualifications; a path or hash alone is not sufficient context.

Manage the actual context envelope. Where a capacity is declared, measure the
selected boundary before loading it and keep unmeasured host context explicit.
If material does not fit, split the work or use a lawful preserving compression;
do not silently omit constraints. Recover clipped source windows with smaller
reads. Full-corpus dumps and replaying the conversation are not default setup.

At a result or handoff boundary, persist step-produced facts, decisions, residuals
and effect uncertainty through the authorized carrier update before returning.
On resumption, read that current record and reacquire the relevant workspace
state; check invalidators and reopen only affected support. Reconcile uncertain
effects before repeating dependent work. Losing or replacing an agent's context
does not erase completed work or make an unobserved effect safe to repeat.

The owning rules are these sections of the selected method:

- TICKETS, Work carriers
- TICKETS, Layout and authority
- TICKETS, From carrier to execution
- TICKETS, Authority, judgment, closure and state
- ACTIVATION, Context construction under an envelope
- ACTIVATION, Work state and restart
- ACTIVATION, Closed result and reuse

Purpose Context helps acquire constraints; the ticket and its linked
authoritative state support continuity.

## Install and confirm the path

Follow [installation](scripts/INSTALLATION.md) to select the target Product
Definition, exact native installation, matching Purpose Context distribution and
host. That guide provides package, plan, install, verify and removal commands.
New projects first establish their Product Definition and frame basis using the
selected native method's `references/GETTING_STARTED.md` and owning templates.
The installer requires an existing exact Product/method selection.

After installation, explicitly open the installed `stdo-work/SKILL.md` or invoke
`stdo-work` in your host. Codex installs under `.agents/skills`; Claude under
`.claude/skills`. An explicit invocation is a useful first check; file installation
alone does not demonstrate automatic discovery by a running host.

Run the installed context adapter with the interpreter selected at installation:

```sh
"$stdo_python" -B "$stdo_adapter" describe
```

The installation guide defines those variables. The result must say `verified`
and names the physical canonical `skill`, `cli`, `catalog` and exact public pin.
Read that skill from its returned directory, so relative references resolve.
Obtain the current entries through the same adapter:

```sh
"$stdo_python" -B "$stdo_adapter" context -- indexes \
  --public-manifest-sha256 "$stdo_public_pin"
```

## Choose the decision before the index

| You need to… | Native workflow | Purpose Context route |
|---|---|---|
| Implement admitted work, diagnose a finding or verify a repair | `stdo-work` | `sdlc-workflow/1` for relevant workflow decisions |
| Review an exact incremental claim or a named boundary | `stdo-review` | `sdlc-workflow/1`; derive expectations from source first when required |
| Understand entry, record a ticket or report progress | `stdo-help`, `stdo-ticket`, `stdo-status` respectively | Acquire context only where the actual decision needs it |
| Constrain pure/local Python 3.12 refactoring | `stdo-work` plus `stdo-context` | `python-pure-refactor/2`, matching the actual adopted method |

The canonical skill routes to the matching usage reference. Its 3.3 SDLC entry is
`stdo-sdlc-workflow`, bound to the actual complete native cut. The caller
binds its complete installed constitution and actual selection of the default.
The historical development entry retains its explicit trial/adoption boundary. The software starter selects the shared flow and Executive configuration
when admitted. Preserve the Product's selected alternative, gates and policy values.

The latest release-target Python entry is
`stdo-python-pure-refactor`. A 3.0.4 or 3.0.5 consumer uses its own matching
entry. Neither entry migrates a consumer or covers every kind of work. A task may
need both purposes for different claims; keep their queries and coverage separate.
Both 3.3.6 entries are unassessed: a delivery reports `covered: false`
until an applicable external assessment binds its exact index, corpus and query.

For the selected purpose, follow the canonical bind → actual `QUERY.json` →
select → consume → check recipe. Replace query IDs and facts with the actual
subject; examples are illustrations. Omit unknown facts or use null. Use an exact
applicable external assessment, or the authorized trial route where the work
contract permits it. Do not manufacture a verdict to make `covered` true.

## Start a task

For admitted incremental work, a useful request is:

> Use stdo-work for [ticket or existing work instruction] in [Product Definition].
> Deliver [bounded outcome] within its existing grant. Use the adopted SDLC
> default and the matching Purpose Context purpose where applicable. Verify the
> affected claim, reuse valid support and record the result and next decision
> through the ticket's authorized update route.

To continue in a fresh session:

> Resume [ticket path or identity]. Read its current state and linked evidence,
> verify the relevant workspace state and invalidators, then construct context
> for its next authorized action. Preserve completed work and unresolved effects;
> update the work record through the existing grant when returning results.

For an incremental review:

> Use stdo-review on [exact candidate and claim] against [selected basis and
> acceptance predicate]. This is incremental QA. Return evidence, causal findings
> and uncertainty to [decision owner]; keep the assessed subject read-only.

For UAT, Product acceptance, qualification or release, name the actual boundary,
subject and deciding criteria instead. A test environment or “UAT” label alone
does not authorize a release or turn every repair into a boundary review.

## What a good result looks like

The adopted default is work → QA → causal triage → owning-layer re-entry →
verification → continue or close. It constrains decisions rather than requiring
every task to visit every activity. In particular:

- An ordinary repair ends when its affected claim has the required verification
  and the governing work contract permits closure. Another full review round is
  not automatic; required independent assessment and real boundary gates remain.
- A recurring failure is diagnosed at its cause: implementation, requirements or
  design, predictive model, or observations. Check understanding and capability
  before repeating the same patch. Re-enter the owning work at the appropriate layer.
- New unrelated findings go to their owner without silently expanding the current
  task. Material scope or effect changes use the applicable admission route.
- Reuse unchanged valid evidence. Recheck affected claims after drift; unknown
  effect state calls for appropriate observation, not a blind retry or closure.

The return should state what changed or was assessed, the exact claim and basis,
observed verification, unresolved facts, and whether the work can continue/close
or needs a named owner. Keep Reviewer evidence distinct from the authorized
decision. Direct Writer work remains sufficient where the adopted basis permits it.

A verified dependency or `check` result proves its stated mechanical checks.
`covered: false` can mean missing assessment or unresolved applicability; inspect
the reported reason. Context uncertainty does not itself impose a new review
cycle: use the owning source and existing work contract for the lawful next step.
No context verdict establishes code correctness, acceptance or release.

Nine bounded SDLC decision cases have supported this direction, including normal
repair stopping, causal re-entry, boundary separation, evidence reuse and unknowns.
That evidence concerns explicit actor use on its original selected inputs. Its
query assessments do not transfer to the changed continuity index; that subject
needs its own exact assessment and continuation observations. Automatic host
pickup and general effectiveness across projects remain unestablished.
