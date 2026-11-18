# The agent

**Family**: REQ-AGENT-*
**Status**: Deferred
**Category**: Constraint / Guarantee

These requirements say how the framework starts a session of the agent and what
it takes from the session's return.

### REQ-AGENT-001 A session is given references

For a step the framework gives the session the vector's contract and the paths
of the assets the vector needs. The contract is what the vector needs, what it
must produce, what the graph declares must be true of the result, and the
checks that will be run. For a change, the session is also told which assets
changed. For another attempt, it is told where the findings of the last one
are. All of this is given by name or path. The framework gives a session no
content of an asset.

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

- A session works in the workspace itself, reached by its URI, never in a copy.
- No session is continued from an earlier one.

From: product definition, the term "Session"; intent, guard rails 2, 4 and 7.

### REQ-AGENT-003 The agent is a setting, vector by vector

Which LLM agent does a vector's work, and which makes its evaluation, are
settings in the settings file (REQ-SETUP-002). They may differ from one
vector to another. Changing them needs no change to the graph, the registry or
the framework.

Acceptance:

- Scenario S10 ends as it should.

From: product definition, "a vector's work and its evaluation may be given to
different agents."

### REQ-AGENT-005 Two writers

A working session writes the asset its vector produces, and an evaluating
session its findings and its verdict. Only the framework writes the event log,
the user's answers and what checks find, and moves a ticket from lane to lane.
A session may not change an asset its vector does not produce, a ticket that
was already there, the definition file, the settings file, the governing graph,
the registry or anything the framework wrote. It may add a ticket to the
waiting lane. Elsewhere in the workspace it does as it needs.

The framework takes the content identity of each of those when a session
starts and again when it returns, and keeps no copy of any. Where one has
changed, the step does not close and the run ends as stopped, naming the
files. A change made by hand while a session is at work is treated the same:
the framework cannot tell who made it. The framework does not put a file back.
The next run builds from the workspace as it then is.

Acceptance:

- Scenario S7 ends as it should.
- An evaluating session that changes the asset it judges leaves the vector
  open.
- A session that writes files in places the graph and the definition file do
  not name does not stop the run.

From: product definition, "neither writes the other's"; intent, guard rail 7
and outcome 2.
