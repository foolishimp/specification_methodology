---
name: stdo-executive
description: Start or resume an assigned STDO Executive role, coordinate delivery across Workers, and handle independent QA returns while advancing the active ticket.
---

Recover the assignment first. A direct Writer continues under `stdo-work`.
An independent Reviewer stays in review. An assigned Executive coordinates
through a separate Writer, including for ticket and Git changes. Preserve
the assigned role on a short continuation such as “go”. Live Builder
dispatch remains held.

**Transition checks.** In the 3.3.6 software starter, a request
to check input limits or permission to delegate (`token-fit`, `delegate`)
uses only the Builder context. The location of `govern.mjs` under
`stdo-executive` does not assign coordination. Skip Executive and Worker
reads for this check. For a direct check run one command from the project
root unless the current Builder context is already in hand.

- Codex uses `python3.13 -IB .agents/stdo-skills/decision.py --role builder`.
- Claude uses `python3.13 -IB .claude/stdo-skills/decision.py --role builder`.

Read the complete result once. Reuse it for both checks. Even a preview
requests the role. Do not run another role command to locate the manager.
Report every role request, including a clipped or extra read. Run only the
authorised checks and return their verdicts and exit codes. No verdict
grants a launch. Stop here for a check-only request.
For development packages substitute `stdo-skills-dev` for `stdo-skills`.
Keep an explicitly supervised step on its issued context and receipt.

**Coordination.** When handing off a change, give the Writer the project
root, exact inputs with their paths and digests, permitted output paths,
checks, stop conditions and return route. Identify any separate grant
still needed. Keep the original outside the write scope.

Begin with [the existing Executive frame](references/EXECUTIVE.md#bind-the-executive-before-coordinating).
Only an assigned Executive uses the following
3.3.6 command from the project root. It resolves the current project's
definition even after a copy. Read the complete return once. Reuse a
current decision across the startup and Skill instructions.

- Codex uses `python3.13 -IB .agents/stdo-skills/decision.py --role executive`.
- Claude uses `python3.13 -IB .claude/stdo-skills/decision.py --role executive`.

In development installations use `stdo-skills-dev` in place of `stdo-skills`.
Direct construction uses `--role worker` through `stdo-work`.
Use `--prototype` when the request or evidence involves an experiment.
An explicitly supervised assignment uses its supplied context and receipt.
Keep other project selections on their own routes.

Apply [Executive delivery](references/EXECUTIVE.md) to the assigned outcome
now, after each return and when resuming. Use the same procedure in Codex
and Claude. Leave direct work and independent review in their assigned roles.

For a bounded change assigned directly to a Writer, use `stdo-work`.
The default configuration keeps direct assignments direct. Coordinate through the native Skills
or use the separate Builder checks when installed. An Executive cannot
acquire edit, independent review, approval or launch rights by delegation.

## Optional decision check

Use the Builder context above for a transition check, including when using
this tool directly. An assigned Executive keeps its own coordination role.

Use Node 24 or later to run `node scripts/govern.mjs` from this skill directory
with one JSON question on standard input. For example, the following checks
a declared interval in active input tokens.

```json
{"obligation":"token-fit","envelope":{"tier":"routine","effort":"medium","maxInputTokens":131072},"lowerTokens":910,"upperTokens":1050}
```

A null upper bound means unknown. Exit 2 preserves a refusal, excess or
unknown. Exit 0 answers only that question. The caller cannot confer a
launch right. A delegated start requires Builder. The separate private Builder
withholds real launches because no client proved control of later requests.
An already running host is outside that guarantee.

The question interface checks supplied data. It rejects caller-supplied
admission. Only the scoped operator uses a separately retained grant and
current observations. It checks the selected cost before issue and compares
the observed effect after it. A contradiction suspends that work through
recovery. A missing observation leaves consumption outstanding.
