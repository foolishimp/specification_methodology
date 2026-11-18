# Ask and change

**Family**: REQ-CHANGE-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Ask" and "Change" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-CHANGE-001 The user asks for work in a ticket

The user asks for work by writing a ticket in their own words: a new product,
or a change to one. Nothing else is asked of them to start. The user may
instead change an asset directly, and the framework then builds from what it
finds. In neither case is the framework given a list of what changed.

Acceptance:

- Scenario S1 starts from a ticket of one paragraph and nothing else.
- A change made by hand to an asset is built with no input other than the
  changed workspace.

From: product definition, "Ask"; intent, outcome "The person using the product
acts as a user of it."

### REQ-CHANGE-002 A change re-opens what depends on it

When a vector closes, the framework records in the event log the content
identity of each asset the vector needed and of the asset it produced. A vector
stays closed only while those assets still have those identities and its checks
pass. The framework finds this out itself, for every vector alike. A content
identity is used to notice a change and for nothing else.

Acceptance:

- After a requirement of a built product is changed, the next run reports the
  vectors that depend on it as open, without being told what changed.
- The run starts no session on a vector that is still closed.

From: product definition, "Change" and the term "Content identity"; intent,
guard rail 3.

### REQ-CHANGE-003 A ticket enters the graph at one node

The first step for a ticket settles at which node the work enters, and writes
that in the ticket. The user confirms it before anything else is built for the
ticket. A ticket for a new product enters at the top. Vectors above the
ticket's node are not run for it. Going back above that node is the user's
decision alone.

Acceptance:

- For a ticket confirmed at the code, no session is started on a vector that
  produces the specification or the design.
- No session moves a ticket's node after the user confirmed it.

From: product definition, "Ask" and the term "Ticket".

### REQ-CHANGE-004 Moved

A change by a session outside its vector is now covered by REQ-AGENT-005.

### REQ-CHANGE-005 A change is built as an amendment

A change leaves every asset it does not concern exactly as it was. For an asset
it does concern, the session is told what changed, as REQ-AGENT-001 says, and
the user is shown how much of the asset was changed, as REQ-SHOW-001 says.

Acceptance:

- After scenario S4, every asset that does not depend on the changed
  requirement is byte-identical.

From: product definition, "Change".

### REQ-CHANGE-006 A ticket is done when its work is

A ticket is completed when every vector from its node down is closed and the
user's last decision for it is recorded, and not before. Where a ticket lies
among the tickets is never taken as proof of anything.

Acceptance:

- A ticket moved by hand to the completed tickets while a vector is open is
  still built.

From: product definition, the term "Ticket"; intent, guard rail 3.
