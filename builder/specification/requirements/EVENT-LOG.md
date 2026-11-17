# The event log

**Family**: REQ-LOG-*
**Status**: Active
**Category**: Capability

These requirements cover the event log: the framework's record of its own
events.

### REQ-LOG-001 One log, in the workspace, only added to

Each governed product has one event log. It is kept in the workspace. The
framework adds entries to it and never changes or removes one.

Acceptance:

- After any number of builds, the earlier content of the log is unchanged at
  the start of the later log.

From: intent, model and guard rail 6.

### REQ-LOG-002 The log holds the framework's own events

The log records what the framework did and decided: set-up; a build started and
how it ended; a step started; the agent returned or failed; checks were run and
what they found; a vector was closed or left open; the user was asked and what
the user answered. It records nothing else.

Acceptance:

- Every entry is of one of these kinds.

From: intent, guard rail 6.

### REQ-LOG-003 An entry names things and does not contain them

An entry names nodes, vectors, graph functions and workspace files by name or
path, and records a decision. It holds no content of an asset and none of the
agent's output.

Acceptance:

- No entry is larger than a fixed small size, which the design states.
- The size of the log grows with the number of steps. It does not grow with
  the size of the workspace or with the length of the agent's work.

From: intent, guard rails 5 and 6; product definition, "How this product reads
the method".

### REQ-LOG-004 The log is a record and not the truth about the work

Nothing the framework decides about the state of the work rests on the log
alone.

Acceptance:

- REQ-RESUME-003 holds.

From: intent, guard rail 3.

### REQ-LOG-005 A person can read the log

The log can be read by a person. Each entry gives the time, the kind of event
and what it concerns.

Acceptance:

- From the log alone, a person can say which steps ran, in what order, and how
  each ended.

From: intent, outcome "The result can be verified from the workspace alone."
