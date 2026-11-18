# Ask and change

**Family**: REQ-CHANGE-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Ask" and "Change" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-CHANGE-001 The user asks for work in a ticket

A ticket is a work order: it says how the workspace is to be amended. The user
writes one in their own words, as a file in the waiting lane: a new product, or
a change to one. Nothing else is asked of them to start.

The simplest ticket asks only that the workspace be built to the specification
as it stands. A run started when no ticket waits or is in work is that ticket,
and the framework writes it in the lane for tickets in work. It names no
change, so nothing is settled or confirmed for it: its work is every vector
that is open. A user who has changed an asset by hand starts a run, and that is
the ticket. In no case is the framework given a list of what changed.

Acceptance:

- Scenario S1 starts from a ticket of one paragraph and nothing else.
- A change made by hand to an asset is built under the simplest ticket, with
  no input other than the changed workspace.
- A run started on a workspace with no ticket and nothing open ends with the
  work done and starts no session.

From: product definition, "Ask"; intent, outcome 5.

### REQ-CHANGE-002 A change re-opens what depends on it

A vector is closed when its checks pass on the workspace as it is now. When a
vector closes, the framework writes in the workspace, with what its checks
found, the content identity of each asset the vector needed and of the asset it
produced. Where one of those assets has since changed, the vector is open
again, whatever its checks would say. The framework finds this out itself, the
same way for every vector, from the workspace alone: the event log plays no
part in it. What the framework wrote never closes a vector or keeps one closed:
before a run reports the work done, every check is run again (REQ-BUILD-009).
A content identity is used to notice a change and for nothing else.

Acceptance:

- After a requirement of a built product is changed, the next run reports the
  vectors that depend on it as open, without being told what changed.
- The run starts no session on a vector that is still closed.
- Both hold after the event log is deleted.
- A file that is part of no asset is changed so that a test fails. The next run
  does not report the work done.
- Scenario S9 ends as it should.

From: product definition, "Change", "How this product reads the method" and the
term "Content identity"; intent, guard rail 3.

### REQ-CHANGE-003 A ticket enters the graph at one node

The first vector for a ticket, which the graph declares, settles at which node
the work enters and whether it is small work: work whose whole specification
the user can accept in one decision. Its session writes that in an asset of its
own and does not change what the user wrote. The user confirms it before
anything else is built for the ticket. A ticket for a new product enters at the
top. The framework adds a confirmed ticket to what the vector at its node
needs: that opens the vector, and the ticket reaches its session as any needed
asset does. Vectors above that node are not run for the ticket. Going back
above it is the user's decision alone. The simplest ticket has no first step
(REQ-CHANGE-001). Under a graph that declares no first vector for a ticket, no
other ticket is taken up, and the framework says so.

Acceptance:

- For a ticket confirmed at the code, no session is started on a vector that
  produces the specification or the design.
- After the first step for a ticket, what the user wrote is byte-identical.
- A new ticket opens no vector but the one at its node and those that depend
  on it.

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

### REQ-CHANGE-006 One ticket at a time, and where a ticket lies is never proof

The framework takes up one waiting ticket at a time, in the order of their
names, when no ticket is in work, and moves it to the lane for tickets in work.
When a run ends with the work done, it moves the tickets in work to the lane
for tickets that are done. The lane a ticket lies in is its status under the
method. It is the framework's bookkeeping and is never taken as proof of
anything: what is built is judged from the workspace.

Acceptance:

- A second ticket written while one is in work waits, and is built after it.
- A ticket moved by hand to the done lane while a vector is open: the vector
  is still built.

From: product definition, the term "Ticket" and "on one ticket at a time";
intent, guard rail 3.
