# Guard rails

**Family**: REQ-RAIL-*
**Status**: Active
**Category**: Constraint / Guarantee

The guard rails are stated in [the intent](../INTENT.md#guard-rails) and are
not restated here. Each requirement names one rail and says how its keeping is
checked.

### REQ-RAIL-001 Guard rail 1 is checked

Acceptance:

- The framework's code makes no call to a language model. The only use of one
  is the agent, started on a step the graph declares.
- Given the same graph, the same workspace and the same results of steps, the
  framework makes the same decisions.

### REQ-RAIL-002 Guard rail 2 is checked

Acceptance:

- During a build the framework makes no copy of the workspace or of an asset,
  inside the workspace or outside it.
- The agent works in the workspace itself.

### REQ-RAIL-003 Guard rail 3 is checked

Acceptance:

- Every decision that a vector is closed follows a run of its checks against
  the workspace in the same build.
- A file is changed by hand between two builds. The second build's answers
  follow the file.

### REQ-RAIL-004 Guard rail 4 is checked

Acceptance:

- A copy of the workspace folder alone, on another machine with the product
  installed, is enough to show where the work stands and to run every check
  again.
- The framework writes no file outside the workspace during a build.

### REQ-RAIL-005 Guard rail 5 is checked

Acceptance:

- A test in the product's own tests fails when anything the framework writes,
  or anything it gives the agent, holds the content of an asset.

### REQ-RAIL-006 Guard rail 6 is checked

Acceptance:

- REQ-LOG-002 and REQ-LOG-003 hold.
- A test in the product's own tests fails when an entry of the event log holds
  output of the agent.

### REQ-RAIL-007 Guard rail 7 is checked

Acceptance:

- The framework has no code that watches or steers what the agent does during
  a step.
- What the agent is given says nothing about how to do the work, beyond the
  vector's contract.
