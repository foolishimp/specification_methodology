# Show

**Family**: REQ-SHOW-*
**Status**: Active
**Category**: Capability

These requirements decompose "Show" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-SHOW-001 The user can ask where the work stands

At any time, including while a build runs, the user can ask where the work
stands. The answer names the vectors that are closed, the vector that is
running or would run next, and anything that is waiting for the user.

Acceptance:

- The answer agrees with what a person finds by hand from the graph and the
  workspace.

From: product definition, "Show".

### REQ-SHOW-002 The answer comes from the workspace

The answer is worked out from the graph, the workspace and the event log. The
framework keeps no other store for it.

Acceptance:

- A copy of the workspace folder, on another machine with the product
  installed, gives the same answer.

From: intent, guard rails 3 and 4; intent, outcome "The result can be verified
from the workspace alone."

### REQ-SHOW-003 The answer is in plain words

The answer uses the names the graph gives its nodes and vectors. For a build
that has stopped, it states the check that did not pass and where in the
workspace that check's output is.

Acceptance:

- A person who has not read the framework's source can say from the answer
  what is done, what is next and what is asked of them.

From: intent, outcome "The person using the product acts as a user of it."
