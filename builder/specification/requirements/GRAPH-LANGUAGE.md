# The graph language

**Family**: REQ-GRAPH-*
**Status**: Deferred
**Category**: Capability

These requirements cover the graph language: the notation in which graphs and
graph functions are written and published.

### REQ-GRAPH-001 A graph is declared in the graph language

A graph declares its nodes and its vectors. For each vector it declares the
assets it needs, the asset it produces, its checks, whether it has an
evaluation and against which assets, the constraints that bind the work, how
many attempts and how much time are allowed, and whether it ends in a decision
by the user. A vector's work is done by a session.

Acceptance:

- The method's graph is written in the graph language with nothing left to the
  framework's code.

From: product definition, the terms "Step", "Evaluation" and "Graph language".

### REQ-GRAPH-002 An asset is declared by where it is in the workspace

A node names its asset by the place of that asset in the workspace. The state a
node asks for is what the checks of the vector that produces the asset
establish.

Acceptance:

- For each node, the framework lists the files in the workspace that the node
  covers.

From: product definition, the term "Asset"; intent, guard rail 5.

### REQ-GRAPH-003 A graph is data

Adding a graph or changing one needs no change to the framework's code. What a
step means, when it is done and what follows it are declared in the graph. The
framework's code holds no rule about a particular node, vector or governed
product.

Acceptance:

- Scenario S6 ends as it should with no change to the framework.

From: intent, model, "The graph carries the method."

### REQ-GRAPH-004 A graph is checked before it is used

The framework checks a graph before using it and refuses one that is not well
formed. A graph is well formed when every asset a vector needs is either
produced by another vector or declared as given, every check names something
the framework can run, and every graph function it names is in the registry. A
given asset is one no vector produces, such as a request from the user.

Acceptance:

- A graph that fails any of the three is refused, with the reason, before a
  step runs.

From: intent, guard rail 1.
