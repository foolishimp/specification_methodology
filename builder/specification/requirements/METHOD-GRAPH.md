# The method's graph

**Family**: REQ-METHOD-*
**Status**: Active
**Category**: Capability

These requirements cover the graph the product comes with: the method's own
work expressed as a graph.

### REQ-METHOD-001 The product comes with the method's graph

The product comes with one graph for software work under the method. Its nodes
are the intent, the product definition, the requirements, the design, the code
and the tests, in the method's order.

Acceptance:

- Set-up puts this graph in place for a governed product without the user
  writing a graph.

From: product definition, "Product boundary"; intent, purpose.

### REQ-METHOD-002 What is wanted is agreed before it is designed

The vectors that produce the intent, the product definition and the
requirements each end in a decision by the user. No vector that produces a
design runs before the user has accepted the requirements, and no vector that
produces code runs before the design's checks pass.

Acceptance:

- A build of a new governed product waits for the user at each of these points.

From: intent, purpose, "what is wanted is written down and agreed before it is
designed, and designed before it is built."

### REQ-METHOD-003 A request is recorded before work starts on it

What the user asks for is recorded as a ticket in the workspace before a step
runs for it.

Acceptance:

- For every build that changed the workspace, the workspace holds a ticket that
  states what was asked.

From: intent, purpose, "specification, ticketing, design and outcome-driven
development".

### REQ-METHOD-004 The graph checks that each asset comes from the one before

The checks of the method's graph include these: each requirement names the part
of the product definition it comes from; each design decision names the
requirements it serves; the code passes the tests that the requirements and the
design call for.

Acceptance:

- A requirement with no source, a design decision with no requirement, or a
  failing test leaves its vector open.

From: intent, purpose.

### REQ-METHOD-005 The method's graph is a graph like any other

The method's graph is written in the graph language and held to REQ-GRAPH. It
is what set-up puts in place by default. It is not built into the framework.

Acceptance:

- REQ-GRAPH-004 holds for it.

From: intent, model, "The graph carries the method."
