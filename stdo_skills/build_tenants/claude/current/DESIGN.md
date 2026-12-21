# Claude current design

Follow the shared [design](../../../specification/DESIGN.md). The installer creates
Claude native core wrappers and the shared stdo-context adapter. They acquire
purpose indexes at relevant task-constraint, build, review, handoff and refresh
points after native intake. Source-first independent review remains source first.
The installer preserves canonical native metadata and links; it does not duplicate
native control ownership.

The [shared installer](../../../scripts/manage_skills.py) implements this host binding.
Host pickup,
explicit invocation and local command execution remain separate tested claims.
