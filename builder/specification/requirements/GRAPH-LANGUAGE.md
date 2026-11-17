# The graph language

**Family**: REQ-GRAPH-*
**Status**: Active
**Category**: Capability

These requirements cover the graph language: the notation in which graphs and
graph functions are written and published.

### REQ-GRAPH-001 A graph is declared in the graph language

A graph declares its nodes and its vectors. For each vector it declares the
assets it needs, the asset it produces, its checks, how many attempts and how
much time are allowed, and who does its work: the agent, the framework or the
user.

Acceptance:

- The method's graph for software work is written in the graph language with
  nothing left to the framework's code.

From: product definition, the terms "Graph" and "Graph language".

### REQ-GRAPH-002 An asset is declared by where it is in the workspace

A node names its asset by the place of that asset in the workspace, and names
the state the asset must be in.

Acceptance:

- For each node, the framework lists the files in the workspace that the node
  covers.

From: product definition, the term "Asset"; intent, guard rail 5.

### REQ-GRAPH-003 A graph is data

Adding a graph or changing one needs no change to the framework's code.

Acceptance:

- A second graph, different from the method's graph, is run by the unchanged
  framework.

From: intent, model, "The purpose of the framework is to constrain the agent on
a graph."

### REQ-GRAPH-004 The framework's code holds no rule about a particular graph

What a step means, when it is done and what follows it are declared in the
graph. The framework's code holds no rule about a particular node, vector or
governed product.

Acceptance:

- The framework's source contains no name of a node or vector of the method's
  graph.

From: intent, model, "The graph carries the method."

### REQ-GRAPH-005 A graph is checked before it is used

The framework checks a graph before using it and refuses one that is not well
formed. A graph is well formed when every asset a vector needs is either
produced by another vector or declared as given, every check names something
the framework can run, and every graph function it names is in the registry.

Acceptance:

- A graph that fails any of the three is refused, with the reason, before a
  step runs.

From: intent, guard rail 1.
