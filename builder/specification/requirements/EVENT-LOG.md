# The event log

**Family**: REQ-LOG-*
**Status**: Deferred
**Category**: Constraint / Guarantee

These requirements cover the event log: the framework's record of its own
events.

### REQ-LOG-001 One log, in the workspace, only added to

Each governed product has one event log, kept in the workspace. The framework
adds entries to it and never changes or removes one. An entry it cannot read is
left in place. The framework keeps no other record of its own events, in the
workspace or outside it. It takes no decision from the log: the log is there
for a person to see what happened.

Acceptance:

- After any number of runs, the earlier content of the log is unchanged at the
  start of the later log.

From: intent, model and guard rails 3, 4 and 6.

### REQ-LOG-002 The log holds the framework's own events

The log records what the framework did and decided: set-up; a ticket taken up
or done; a run started and how it ended; a session started, by vector, kind and
agent; a session returned or failed, with how long it took and what the agent
reported it cost; a check passed or did not, by name; a vector closed or left
open; the user asked; an answer recorded, with its path; a commit made. An
entry for a decision names the check or the answer that decided it. Each entry
gives the time, the kind of event and what it concerns, and a person can read
it. The log records nothing else.

Acceptance:

- Every entry is of one of these kinds.
- From the log alone, a person can say which steps ran, in what order, how each
  ended and why each vector was closed or left open.

From: intent, guard rail 6 and outcome 5.

### REQ-LOG-003 An entry names things and does not contain them

An entry names nodes, vectors, graph functions, checks and workspace files by
name, by path or by content identity, and records a decision. It holds no
content of an asset, nothing a check found and none of a session's output other
than the cost the agent reported. Nothing is added to the log while a session
is at work.

Acceptance:

- A test in the product's own tests fails when an entry holds a line of an
  asset or of a session's output.
- The size of an entry does not depend on the size of any asset. The size of
  the log grows with the number of steps and not with the size of the workspace
  or the length of a session.

From: intent, guard rails 5 and 6; product definition, the term "Content
identity" and "How this product reads the method".
