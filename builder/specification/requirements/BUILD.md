# Build

**Family**: REQ-BUILD-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Build" in
[the product definition](../PRODUCT.md#what-the-product-does). A run is one
execution of a build, from its start until it ends.

### REQ-BUILD-001 The user starts a run

The user starts a run by naming the workspace. A run goes on until it ends in
one of the ways REQ-BUILD-009 lists.

Acceptance:

- A run starts with no input but the workspace.

From: product definition, "Build".

### REQ-BUILD-002 The framework finds the vectors that may run next

From the governing graph and the workspace as it is now, the framework works
out which vectors are closed and which may run next. A vector may run when the
assets it needs are present in the state it needs and its own checks do not yet
pass.

Acceptance:

- Given the same graph and the same workspace, the framework names the same
  vectors.
- A person working by hand from the graph and the workspace names the same
  vectors.

From: product definition, "Build"; intent, guard rails 1 and 3.

### REQ-BUILD-003 One step at a time

The framework runs one step at a time in a workspace. It starts no step there
while another is running.

Acceptance:

- A second run asked for on a workspace where a run is under way is refused.

From: product definition, "One agent works in one workspace, one step at a
time."

### REQ-BUILD-004 The graph decides which vector runs next

Where more than one vector may run next, the framework takes them in the order
the graph declares.

Acceptance:

- Given the same graph and the same workspace, the framework runs the same
  vector next.

From: intent, guard rail 1; intent, model, "The graph fixes where the agent can
be in the work and where it can go next."

### REQ-BUILD-005 The framework calls no language model

The framework's own code calls no language model. The only use of one is the
agent, started on a step the graph declares.

Acceptance:

- With the agent replaced by a program that only writes fixed files, a run
  completes without any call to a language model.

From: intent, guard rail 1.

### REQ-BUILD-006 The checks decide whether a vector is closed

When the agent returns, the framework runs the checks the vector declares
against the workspace as it is now. The vector is closed only if they pass. The
agent's own report is not a check.

Acceptance:

- An agent that reports success without producing the asset leaves the vector
  open.
- Running the checks again on an unchanged workspace gives the same result.

From: product definition, "Build" and "How this product reads the method";
intent, guard rails 3 and 4.

### REQ-BUILD-007 A step that does not close

Where the checks do not pass, the framework records that and may run the step
again over the workspace as it stands. It changes no asset. No vector is
attempted more often in one run than the graph allows. When the attempts are
used up, the run stops.

Acceptance:

- A file the agent wrote in a step that did not close is still there,
  unchanged, when the run stops.
- The event log shows no vector attempted more often in one run than the graph
  allows.

From: product definition, "How this product reads the method"; intent, guard
rails 2 and 7.

### REQ-BUILD-008 Decisions that belong to a person

Where a vector declares a decision that belongs to a person, the framework asks
the user and waits. The answer is recorded in the workspace, where the vector's
checks read it. An answer is tied to the exact content it was given on: when
that content changes, the answer no longer stands. The framework does not take
the answer of the agent doing the step in place of the user's.

Acceptance:

- A run does not pass such a vector unless the workspace records the user's
  answer.
- An accepted asset is changed. The next run asks the user again.

From: product definition, the term "User"; intent, purpose, "what is wanted is
written down and agreed before it is designed"; intent, guard rails 3 and 4.

### REQ-BUILD-009 How a run ends

A run ends in exactly one of four ways:

1. the workspace is what its specification says it should be;
2. the run is waiting for the user;
3. the run has stopped, and it states the vector and the reason: a check that
   did not pass, an agent that failed, or attempts used up;
4. the run was refused before any step, and it states why.

It never reports the first while a vector is open. Each is shown to the user in
plain words, with what the user can do next.

Acceptance:

- A run reports the first only when every vector's checks pass on the
  workspace as it is.

From: product definition, "Build"; intent, outcomes.

### REQ-BUILD-010 The workspace's history belongs to the user and the agent

The workspace is kept under git. The framework never reverts, resets or rolls
back anything in it.

Acceptance:

- After any run, every commit that was in the workspace's history before the
  run is still there.

From: intent, guard rails 2 and 7.
