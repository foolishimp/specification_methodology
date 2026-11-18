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

### REQ-METHOD-002 A ticket is the method's ticket

A ticket is one file, in the place the definition file names for tickets. It
holds what the method requires of a ticket. Of that, the user writes only what
is wanted; the first vector of the method's graph settles the rest, as
REQ-CHANGE-003 says.

Acceptance:

- After the first step for a ticket, the ticket holds every field the method
  requires.

From: product definition, the term "Ticket"; intent, purpose, "specification,
ticketing, design and outcome-driven development".

### REQ-METHOD-003 What is wanted is agreed before it is designed

The vectors that produce the intent, the product definition and the
requirements each end in a decision by the user. No vector that produces a
design runs before the user has accepted the requirements.

Acceptance:

- A run of a new governed product waits for the user at each of the three.

From: intent, purpose, "what is wanted is written down and agreed before it is
designed, and designed before it is built."

### REQ-METHOD-004 The author of an asset is never its only judge

The tests are written from the accepted requirements, in a vector of their own,
before the vector that produces the code. They exercise the product from end to
end, as a user of it would. The design is evaluated against the accepted
requirements, and the built product is evaluated against them again. The last
vector ends in a decision by the user, who accepts the built product against
the requirements.

Acceptance:

- The vector that produces the code does not run before the tests exist.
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
