# The agent

**Family**: REQ-AGENT-*
**Status**: Deferred
**Category**: Constraint / Guarantee

These requirements say how the framework starts a session of the agent and what
it takes from the session's return.

### REQ-AGENT-001 A session is given references

For a step the framework gives the session the vector's contract and the paths
of the assets the vector needs. The contract is what the vector needs, what it
must produce, the constraints the graph declares for it and the checks that
will be run. For a change, the session is also told which assets changed. For
another attempt, it is told where the findings of the last one are. All of
this is given by name or path. The framework gives a session no content of an
asset.

Acceptance:

- A test in the product's own tests fails when what a session is given holds a
  line of an asset.
- The size of what a session is given does not grow with the size of the
  assets, the length of the event log or the number of earlier steps.

From: intent, guard rail 5; product definition, "Build" and "Change".

### REQ-AGENT-002 A session works in the workspace and starts from it

The framework starts each session in the workspace. The session reads and
writes the workspace itself, with its own tools. Every working session and
every evaluation is a new session: nothing passes from one session to the next
except the workspace. The framework gives a session no instruction on how to
do its work.

Acceptance:

- A session's working folder is the workspace itself, never a copy.
- What a session is given holds nothing beyond REQ-AGENT-001.
- No session is continued from an earlier one.

From: product definition, the term "Session"; intent, guard rails 2, 4 and 7.

### REQ-AGENT-003 The agent is a setting, vector by vector

Which LLM agent does a vector's work, and which does its evaluation, are
settings of the governed product, kept in the workspace. They may differ from
one vector to another. Changing them needs no change to the graph, the registry
or the framework.

Acceptance:

- Scenario S10 ends as it should.

From: product definition, "a vector's work and its evaluation may be given to
different agents."

### REQ-AGENT-004 A session that fails

A session that cannot be started, that stops without returning, or that runs
longer than the graph allows for the vector, is a step that did not close.
REQ-BUILD-007 then applies.

Acceptance:

- Each of the three cases ends the step and is named as the reason if the run
  stops.

From: intent, guard rails 3 and 7.

### REQ-AGENT-005 Two writers

A working session writes the asset its vector produces. An evaluating session
writes its findings and its verdict. The framework writes the event log, the
user's answers and what checks find, and moves a ticket when it takes it up or
completes it. Where a session has changed anything else, the step does not
close and the run ends as stopped, naming the files. The framework does not put
them back.

Acceptance:

- Scenario S7 ends as it should.
- An evaluating session that changes the asset it judges leaves the vector
  open.

From: product definition, "The agent writes the product's assets and the
framework writes its own files; neither writes the other's"; intent, outcome
"The agent takes no step the graph does not allow."
