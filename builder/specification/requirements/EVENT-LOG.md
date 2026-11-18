# The event log

**Family**: REQ-LOG-*
**Status**: Deferred
**Category**: Constraint / Guarantee

These requirements cover the event log: the framework's record of its own
events.

### REQ-LOG-001 One log, in the workspace, only added to, and the only record

Each governed product has one event log, kept in the workspace. The framework
adds entries to it and never changes or removes one. An entry it cannot read is
left in place. The framework keeps no other record of its own, in the workspace
or outside it.

Acceptance:

- After any number of runs, the earlier content of the log is unchanged at the
  start of the later log.
- Apart from the log and its commits, the framework writes into the workspace
  only what set-up writes, a user's answer and what checks find, and it moves
  tickets.

From: intent, model and guard rails 4 and 6.

### REQ-LOG-002 The log holds the framework's own events

The log records what the framework did and decided: set-up; a ticket taken up
or completed; a run started and how it ended; a session started, by vector and
by kind; a session returned or failed, with how long it took and what it
reported that it cost; a check passed or did not, by name; a vector closed or
left open; the user asked; an answer recorded, with its path. An entry for a
decision names the check or the answer that decided it. The log records nothing
else.

Acceptance:

- Every entry is of one of these kinds.
- From the log alone, a person can say why each vector was closed or left open.

From: intent, guard rail 6.

### REQ-LOG-003 An entry names things and does not contain them

An entry names nodes, vectors, graph functions, checks, tickets and workspace
files by name, by path or by content identity, and records a decision. It holds
no content of an asset, nothing a check found and none of a session's output
other than the cost it reported. Nothing is added to the log while a session is
at work.

Acceptance:

- A test in the product's own tests fails when an entry holds a line of an
  asset or of a session's output.
- No entry is larger than a fixed small size, which the design states. The
  size of the log grows with the number of steps and not with the size of the
  workspace or the length of a session.
- A session that lasts an hour adds as many entries as one that lasts a minute.

From: intent, guard rails 5 and 6; product definition, the term "Content
identity" and "How this product reads the method".

### REQ-LOG-004 A person can read the log

The log can be read by a person. Each entry gives the time, the kind of event
and what it concerns.

Acceptance:

- From the log alone, a person can say which steps ran, in what order, and how
  each ended.

From: intent, outcome "The person using the product acts as a user of it."
