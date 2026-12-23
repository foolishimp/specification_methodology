# How to use STDO

**Start in the project with Codex or Claude.** Give the agent a named
outcome, the files or ticket it may work on, a completion check and any
decisions you reserve. Choose the role for the work. Builder is optional.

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

## Work directly with the native coding agent

For one bounded fix, start here. Codex or Claude uses its own editing and
testing tools with the STDO Skills. The agent can work without Builder,
a supervisor, a model server or an Executive session.

> $stdo-work Fix the empty CSV export in T-123. You may edit the exporter
> and its tests. Run the export tests and show me the result. Leave publishing to me.

For an assessment, give a separate eligible reviewer the exact change,
the acceptance criterion and the evidence. Keep the review read-only.

## Ask an Executive to coordinate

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

## Add Builder when you need recorded controls

Use the separate Builder preview for workspace setup, tickets, graph
inspection and repeatable admission checks. It can reject a missing effort
choice, conflicting settings or a stale assignment in the supported checks.
Its offline exercise uses fixtures. **Live model dispatch is disabled.**
A held step leaves the work unfinished. Inspect the reason and the ticket.
Use an authorised direct handoff for work that fits the native route.
Preserve the hold and record what actually ran. Direct work carries no
Builder enforcement or whole-session spending guarantee.

## Scenarios to avoid

- Do not enable live Builder model dispatch or promise a provider input limit.
- For controlled work start a fresh supported client in the intended, trusted
  project. Do not claim the same controls for old sessions, shell children,
  legacy clients or sessions started elsewhere.
- Do not inherit maximum effort for routine work.
- Keep delegation and provider overrides out of Builder commands, including
  `features.multi_agent`, `--enable`, `agents.*`, `model_provider` and `--oss`.
- Treat prompt fit as a check on that material alone. Later requests, tools,
  retries and context added by the client can consume more.
