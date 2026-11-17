# Change

**Family**: REQ-CHANGE-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Change" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-CHANGE-001 The user changes the workspace, and that is enough

The user makes a change by changing an asset in the workspace. The framework is
given no list of what changed.

Acceptance:

- A change is built with no input other than the changed workspace.

From: product definition, "Change"; intent, outcome "The person using the
product acts as a user of it."

### REQ-CHANGE-002 A change re-opens what depends on it

An asset names the assets it was made from, exactly. A vector's checks include
that those names still match the workspace as it is now. A vector is closed
only while its checks pass. The framework does not rely on an earlier decision
that it was closed.

Acceptance:

- After a requirement of a built product is changed, the next run reports the
  vectors that depend on it as open, without being told what changed.
- A file is changed by hand between two runs. The second run's answers follow
  the file.
- The run starts the agent on no vector whose checks still pass.

From: product definition, "Change"; intent, guard rail 3.

### REQ-CHANGE-003 A change may enter at any node

A change may be made to any asset: the intent, the product definition, the
requirements, the design, the tests or the code. The run proceeds from the node
of the changed asset along the graph.

Acceptance:

- A change made to the design starts the agent on no vector that produces the
  requirements.

From: product definition, "Change".

### REQ-CHANGE-004 A change by the agent outside its vector is a change like any other

The framework does not ask who changed an asset. Where the agent changes an
asset other than the one its vector produces, REQ-CHANGE-002 and REQ-BUILD-008
apply as they do to any change.

Acceptance:

- During the code step the agent changes an accepted requirement. The next run
  asks the user to accept the requirements again before any later step.

From: intent, outcome "The agent takes no step the graph does not allow."
