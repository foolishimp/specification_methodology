# Ask and change

**Family**: REQ-CHANGE-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Ask" and "Change" in
[the product definition](../PRODUCT.md#what-the-product-does). What they say of
tickets is declared in the method's graph, as REQ-METHOD-002 says.

### REQ-CHANGE-001 The user asks for work in a ticket

The user asks for work by writing a ticket in their own words: a new product,
or a change to one. Nothing else is asked of them to start. The user may
instead change an asset directly, and the framework then builds from what it
finds. In neither case is the framework given a list of what changed.

Acceptance:

- Scenario S1 starts from a ticket of one paragraph and nothing else.
- A change made by hand to an asset is built with no input other than the
  changed workspace.

From: product definition, "Ask"; intent, outcome 5.

### REQ-CHANGE-002 A change re-opens what depends on it

When a vector closes, the framework writes in the workspace the content
identity of each asset the vector needed and of the asset it produced. The
vector stays closed only while those assets still have those identities. Where
one has changed, or what the framework wrote is missing, the vector is open.
The framework finds this out itself, the same way for every vector, from the
workspace alone: the event log plays no part in it. A content identity is used
to notice a change and for nothing else.

Acceptance:

- After a requirement of a built product is changed, the next run reports the
  vectors that depend on it as open, without being told what changed.
- The run starts no session on a vector that is still closed, and runs none of
  its checks again.
- Both hold after the event log is deleted.
- Scenario S9 ends as it should.

From: product definition, "Change" and the term "Content identity"; intent,
guard rail 3.

### REQ-CHANGE-003 A ticket enters the graph at one node

The first vector for a ticket settles at which node the work enters and whether
it is small work. It writes that beside what the user wrote, which it does not
change, and the user confirms it before anything else is built for the ticket.
A ticket for a new product enters at the top. The vector at the ticket's node
needs the ticket: that opens the vector, and the ticket reaches its session as
any needed asset does. Vectors above that node are not run for the ticket.
Going back above it is the user's decision alone.

Acceptance:

- For a ticket confirmed at the code, no session is started on a vector that
  produces the specification or the design.
- After the first step for a ticket, what the user wrote is byte-identical.
- No session changes a ticket's node after the user confirmed it.

From: product definition, "Ask" and the term "Ticket".

### REQ-CHANGE-005 A change is built as an amendment

A change leaves every asset it does not concern exactly as it was. Before a
working session is started on an open vector whose asset is already there, the
framework runs the vector's checks and, where the vector declares an
evaluation, has it made again. A working session is started only where one of
them finds the asset lacking, or where an asset the vector needs has changed
and the vector declares no evaluation. That session is told what changed, as
REQ-AGENT-001 says, and the user is shown how much of the asset it changed, as
REQ-SHOW-001 says.

Acceptance:

- After scenario S4, every asset that does not depend on the changed
  requirement is byte-identical.
- A change to a requirement that the design already meets starts no working
  session on the design.

From: product definition, "Change".

### REQ-CHANGE-006 A ticket is done when its work is

A ticket is done when the vector at its node and every vector that depends on
it are closed and the user's last decision stands. That is worked out from the
workspace. A mark on a ticket, or where it lies among the tickets, is never
taken as proof of anything.

Acceptance:

- A ticket marked or moved by hand as done while a vector is open is still
  built.

From: product definition, the term "Ticket"; intent, guard rail 3.
