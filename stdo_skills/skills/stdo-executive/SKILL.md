---
name: stdo-executive
description: Start or resume an assigned STDO Executive role, coordinate delivery across Workers, and handle independent QA returns while advancing the active ticket.
---

Recover the assignment first. A direct Writer continues under `stdo-work`.
An independent Reviewer stays in review. An assigned Executive coordinates
through a separate Writer, including for ticket and Git changes. Preserve
the assigned role on a short continuation such as “go”. Live Builder
dispatch remains held.

Begin with [the existing Executive frame](references/EXECUTIVE.md#bind-the-executive-before-coordinating).
In a project with the 3.3.6 companion Skills, run the matching command
from its root for direct coordination. It resolves the current project's
definition even after a copy. Read the complete return once. Reuse a
current decision across the startup and Skill instructions.

- Codex uses `python3.13 -IB .agents/stdo-skills/decision.py --role executive`.
- Claude uses `python3.13 -IB .claude/stdo-skills/decision.py --role executive`.

In development installations use `stdo-skills-dev` in place of `stdo-skills`.
Substitute `--role worker` for construction or `--role builder` for controls.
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
