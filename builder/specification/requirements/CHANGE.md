# Change

**Family**: REQ-CHANGE-*
**Status**: Active
**Category**: Capability

These requirements decompose "Change" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-CHANGE-001 The user changes the workspace, and that is enough

The user makes a change by changing the specification in the workspace. The
framework is given no list of what changed.

Acceptance:

- A change is built with no input other than the changed workspace.

From: product definition, "Change"; intent, outcome "The person using the
product acts as a user of it."

### REQ-CHANGE-002 A change re-opens what depends on it

When an asset changes after a vector that needs it was closed, the framework
does not rely on its record that the vector was closed. On the next build the
vector is closed only if its checks pass on the workspace as it is now.

Acceptance:

- After a requirement of a built product is changed, the next build reports
  the vectors that depend on it as open, without being told what changed.

From: product definition, "Change"; intent, guard rail 3.

### REQ-CHANGE-003 Only what is affected is built again

A vector whose needed assets did not change and whose checks still pass stays
closed. The framework does not build the product again from the start.

Acceptance:

- After one change, the build runs no step for a vector that does not depend
  on the changed asset.

From: product definition, "Change", "the framework builds the difference".

### REQ-CHANGE-004 A change may enter at any node

A change may be made to any asset: the intent, the product definition, the
requirements, the design, the code or the tests. The build proceeds from the
node of the changed asset along the graph.

Acceptance:

- A change made to the design runs no step for a vector that produces the
  requirements.

From: product definition, "Change".
