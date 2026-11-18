# The method's graph

**Family**: REQ-METHOD-*
**Status**: Deferred
**Category**: Capability

These requirements cover the graph the product comes with: the method's own
work expressed as a graph.

### REQ-METHOD-001 The product comes with the method's graph

The product comes with one graph for software work under the method. It covers
the method's order: from a ticket, through the intent, the product definition,
the requirements and the design, to tests, code that passes them and the
user's acceptance. The design, the tests and the code are built in a build
tenant, as the definition file declares.

Acceptance:

- Set-up puts this graph in place for a governed product without the user
  writing a graph.

From: product definition, "Product boundary"; intent, purpose.

### REQ-METHOD-002 The first vector for a ticket says what the method requires

The method's graph declares the first vector for a ticket (REQ-CHANGE-003). Its
session writes what the method requires a ticket to say of the change: its
kind, its class, and the node at which it enters, which is the method's
re-entry point. No status is written in a ticket: the lane it lies in is its
status (REQ-CHANGE-006).

Acceptance:

- After the first step for a ticket, the workspace holds each of the three for
  it.

From: product definition, the term "Ticket"; intent, purpose, "specification,
ticketing, design and outcome-driven development".

### REQ-METHOD-003 What is wanted is agreed before it is designed

The vectors that produce the intent, the product definition and the
requirements each end in a decision by the user. For work confirmed as small
(REQ-CHANGE-003), the user is asked once, after the requirements are written,
to accept all three. No vector that produces a design runs before the user has
accepted the requirements.

Acceptance:

- A run of a new governed product that is not small work waits for the user at
  each of the three.
- In scenario S1, where no vector fails and the user says yes each time, the
  user is asked three times: to confirm the ticket, to accept the
  specification and to accept the built product.

From: intent, purpose, "what is wanted is written down and agreed before it is
designed, and designed before it is built"; product definition, "Ask".

### REQ-METHOD-004 The author of an asset is never its only judge

The tests are written from the accepted requirements, in a vector of their own,
before the vector that produces the code. They exercise the product from end to
end, as a user of it would. The design, the tests and the built product are
each evaluated against the accepted requirements. The vector that produces the
code ends in a decision by the user, who accepts the built product against the
requirements.

Acceptance:

- The vector that produces the code does not run before the tests exist and
  have been evaluated.
- The vector that produces the tests does not name the code among the assets
  it needs.
- A run does not end as done before the user's last decision is recorded.

From: product definition, the term "Evaluation"; intent, purpose, "have an LLM
agent build it reliably".

### REQ-METHOD-005 Nothing is orphaned

Every requirement is named in the design, in at least one test and in the code
that carries it out, or is marked as deferred in the requirements the user
accepted. Nothing in the design, the tests or the code names a requirement that
is not there. Checks establish both.

Acceptance:

- A requirement with no test leaves the vector that produces the tests open.
- Code that names a requirement which does not exist leaves the vector that
  produces the code open.

From: product definition, "Build", "until the two agree"; the method's rule
that requirements are traced into the design, the tests and the code.

### REQ-METHOD-006 A vector that cannot close leaves a ticket

Where a vector cannot close, the method's graph has a session write a ticket
for it: what could not be closed, what the checks found, and where the repair
should enter the graph, which may be above the vector that failed. The
framework takes that ticket up at once, beside the ticket whose work failed.
The run waits for the user to confirm it, as any other, and the work goes on
from its node.

Acceptance:

- Scenario S5 ends as it should.

From: product definition, "Ask", "Work that cannot be closed comes back to the
user as a ticket."
