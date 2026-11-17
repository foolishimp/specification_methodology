# Build

**Family**: REQ-BUILD-*
**Status**: Active
**Category**: Capability

These requirements decompose "Build" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-BUILD-001 The user starts a build

The user starts a build of a governed product by naming its workspace. The
build runs until the workspace is what its specification says it should be, or
until it ends in one of the other ways REQ-BUILD-008 lists.

Acceptance:

- A build starts with no input but the workspace.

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

- A second build asked for on a workspace where a build is running is refused
  or waits. Two agents never work in one workspace at once.

From: product definition, "One agent works in one workspace, one step at a
time."

### REQ-BUILD-004 The graph decides which vector runs next

Where more than one vector may run next, the framework takes them in the order
the graph declares. Where the graph gives the choice to a judgement, that
judgement is itself a step.

Acceptance:

- Given the same graph, the same workspace and the same results of earlier
  steps, the framework runs the same vector next.

From: intent, guard rail 1; intent, model, "The graph carries the method."

### REQ-BUILD-005 The checks decide whether a vector is closed

When the agent returns, the framework runs the checks the vector declares
against the workspace as it is now. The vector is closed only if they pass. The
agent's own report is not a check.

Acceptance:

- An agent that reports success without producing the asset leaves the vector
  open.
- Running the checks again on an unchanged workspace gives the same result.

From: product definition, "Build" and "How this product reads the method";
intent, guard rails 3 and 4.

### REQ-BUILD-006 A step that does not close

Where the checks do not pass, the framework records that and may run the step
again over the workspace as it stands. It changes nothing in the workspace
itself. After the number of attempts the graph allows for the vector, the build
stops.

Acceptance:

- After a step that did not close, the workspace is exactly as the agent left
  it.
- No vector is attempted more often than the graph allows.

From: product definition, "How this product reads the method"; intent, guard
rails 2 and 7.

### REQ-BUILD-007 Decisions that belong to a person

Where a vector declares a decision that belongs to a person, the framework asks
the user and waits. The answer is recorded in the workspace, where the vector's
checks read it, and the event log notes that it was given. The framework does
not take an agent's answer in place of the user's.

Acceptance:

- The build does not pass such a vector unless the workspace records the
  user's answer.

From: product definition, the term "User".

### REQ-BUILD-008 How a build ends

A build ends in exactly one of three ways:

1. the workspace is what its specification says it should be;
2. the build is waiting for the user;
3. the build has stopped, and it states the vector, the check that did not pass
   and what the user can do next.

It never reports the first while a vector is open.

Acceptance:

- The build reports the first only when every vector's checks pass on the
  workspace as it is.
- Each of the three is shown to the user in plain words.

From: product definition, "Build"; intent, outcomes.
