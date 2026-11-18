# Build

**Family**: REQ-BUILD-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Build" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-BUILD-001 The user starts a run, and it goes on without them

The user starts a run by naming the workspace. The run goes on without the user
until it ends in one of the ways REQ-BUILD-009 lists.

Acceptance:

- A run starts with no input but the workspace.
- In scenario S1 the run asks the user only for the decisions the graph
  declares.

From: product definition, "Build" and the term "Run".

### REQ-BUILD-002 The framework finds the vectors that may run next

From the governing graph and the workspace as it is now, the framework works
out which vectors are closed and which may run next. A vector may run when the
assets it needs are present in the state it needs and it is not closed. Who or
what wrote an asset makes no difference.

Acceptance:

- Given the same graph and the same workspace, the framework names the same
  vectors.
- A person working by hand from the graph and the workspace names the same
  vectors.
- An asset the user wrote by hand is judged as one a session wrote.

From: product definition, "Build"; intent, guard rails 1 and 3.

### REQ-BUILD-003 One step at a time, one ticket at a time

The framework runs one step at a time in a workspace. It takes up one ticket at
a time, the oldest first, and takes up the next when the workspace is again
what its specification says it should be.

Acceptance:

- A second run asked for on a workspace where a run is under way is refused.
- A second ticket written while one is being built waits, and is built after
  it.

From: product definition, "One session works in one workspace at a time, on one
ticket at a time."

### REQ-BUILD-004 The graph decides which vector runs next

Where more than one vector may run next, the framework takes them in the order
the graph declares. No session chooses the next vector.

Acceptance:

- Given the same graph and the same workspace, the framework runs the same
  vector next.

From: intent, guard rail 1; intent, model, "The graph fixes where the agent can
be in the work and where it can go next."

### REQ-BUILD-005 The framework calls no language model

The framework's own code calls no language model. The only use of one is a
session, started on a step the graph declares. The framework's own code decides
from the graph, the places of assets, their content identities and the results
of checks. Reading what an asset says is left to the checks and evaluations the
graph declares.

Acceptance:

- With the agent replaced by a program that only writes fixed files, a run
  completes without any call to a language model.

From: intent, guard rail 1.

### REQ-BUILD-006 What closes a vector

When the working session returns, the framework starts the evaluation the
vector declares, if it declares one, in a new session. It then runs the
vector's checks against the workspace as it is now. The vector is closed only
if the checks pass. No session's own report is a check. A verdict stands only
for the content it was given on, as a user's answer does.

Acceptance:

- A session that reports success without producing the asset leaves the vector
  open.
- An evaluation that finds the asset does not meet what it was made from leaves
  the vector open.
- Running the checks again on an unchanged workspace gives the same result.

From: product definition, the terms "Step", "Evaluation" and "Check"; intent,
guard rails 3 and 4.

### REQ-BUILD-007 A step that does not close

Where the checks do not pass, the framework records that and may run the step
again over the workspace as it stands, telling the next session where the
findings are. It changes no asset. A vector is attempted no more often than the
graph allows, and the framework stops sooner when an attempt leaves no fewer
checks failing than the attempt before it. The run then ends as stopped.

Acceptance:

- A file a session wrote in a step that did not close is still there,
  unchanged, when the run stops.
- The event log shows no vector attempted more often than the graph allows.
- Two attempts in a row that fail the same checks end the run.

From: product definition, "How this product reads the method"; intent, guard
rails 2 and 7.

### REQ-BUILD-008 Decisions that belong to a person

Where a vector declares a decision that belongs to a person, the framework asks
the user and waits. The question says in plain words what is being decided,
what it rests on and what follows from each answer. The answer is recorded in
the workspace, with the content identity of what it was given on, where the
vector's checks read it. When that content changes, the answer no longer
stands. The framework does not take a session's answer in place of the user's.

Acceptance:

- A run does not pass such a vector unless the workspace records the user's
  answer.
- An accepted asset is changed. The next run asks the user again.
- In scenario S1, a person who has not read the framework's source answers each
  question from the question and the asset it names.

From: product definition, the terms "User" and "Content identity"; intent,
purpose, "what is wanted is written down and agreed before it is designed";
intent, guard rails 3 and 4.

### REQ-BUILD-009 How a run ends

A run ends in exactly one of four ways:

1. the workspace is what its specification says it should be;
2. the run is waiting for the user;
3. the run has stopped, and it states the vector and the reason: a check that
   did not pass, a session that failed, attempts used up, no progress, a file
   changed that the step may not change, or a limit the user set;
4. the run was refused before any step, and it states why.

It never reports the first while a vector is open. Where the framework cannot
do what the graph declares, it stops and says so, and does nothing else in its
place. Each ending is shown to the user in plain words, with what the user can
do next.

Acceptance:

- A run reports the first only when every vector's checks pass on the
  workspace as it is.
- A check that cannot be run ends the run as stopped, and its vector stays
  open.

From: product definition, "Build"; intent, outcomes.

### REQ-BUILD-010 The workspace's history is kept and never rewritten

The workspace is kept under git. When a vector closes, and when a user's answer
is recorded, the framework commits what changed, with a message that names the
vector or the decision. It never reverts, resets or rewrites anything in the
history, and it sends nothing outside the machine.

Acceptance:

- After any run, every commit that was in the workspace's history before the
  run is still there.
- After scenario S1 the history holds one commit for each closed vector and
  each answer.

From: product definition, the term "Content identity"; intent, guard rails 2
and 7.

### REQ-BUILD-011 The framework's own work is small, and a run can be limited

Between one session and the next, the framework's own work takes a short time,
which the design states and which does not grow with the length of the event
log or the number of earlier runs. The user may set a limit on the sessions or
the time of a run. A run that reaches the limit ends as stopped.

Acceptance:

- On a workspace whose event log holds ten thousand entries, the framework's
  own time for a step is within the time the design states.
- A run limited to three sessions ends as stopped after the third.

From: product definition, "The framework's own work for a step is small and
does not grow with the history of the work."
