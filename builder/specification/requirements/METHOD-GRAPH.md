# The method's graph

**Family**: REQ-METHOD-*
**Status**: Deferred
**Category**: Capability

These requirements cover the graph the product comes with: the method's own
work expressed as a graph.

### REQ-METHOD-001 The product comes with the method's graph

The product comes with one graph for software work under the method. It covers
the method's order: from what the user asks for, through the intent, the
product definition, the requirements and the design, to code that passes its
tests.

Acceptance:

- Set-up puts this graph in place for a governed product without the user
  writing a graph.

From: product definition, "Product boundary"; intent, purpose.

### REQ-METHOD-002 The user says what is wanted in a request

The user says what is wanted by writing a request in the workspace. A request
is a given asset. The first vector of the method's graph reads it.

Acceptance:

- Scenario S1 starts from a request of one paragraph and nothing else.

From: product definition, the terms "User" and "Request"; intent, purpose,
"specification, ticketing, design and outcome-driven development".

### REQ-METHOD-003 What is wanted is agreed before it is designed

The vectors that produce the intent, the product definition and the
requirements each end in a decision by the user. No vector that produces a
design runs before the user has accepted the requirements.

Acceptance:

- A run of a new governed product waits for the user at each of the three.

From: intent, purpose, "what is wanted is written down and agreed before it is
designed, and designed before it is built."

### REQ-METHOD-004 The code's author is not the only judge of the code

The tests are written from the accepted requirements in a vector of their own,
before the vector that produces the code. The last vector of the graph ends in
a decision by the user, who accepts the built product against the requirements.

Acceptance:

- The vector that produces the code does not run before the tests exist.
- A run does not end as done before the user's last decision is recorded.

From: intent, purpose, "have an LLM agent build it reliably"; REQ-BUILD-006,
"The agent's own report is not a check."
