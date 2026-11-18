# The graph language

**Family**: REQ-GRAPH-*
**Status**: Deferred
**Category**: Capability

These requirements cover the graph language: the notation in which graphs and
graph functions are written and published.

### REQ-GRAPH-001 A graph is declared in the graph language

A graph declares its nodes and its vectors. For each vector it declares:

- the assets it needs and the asset it produces;
- what must be true of the result;
- its checks;
- whether it has an evaluation, against which assets, and where the findings
  and the verdict are written;
- how many attempts and how much time are allowed;
- whether it ends in a decision by the user;
- the condition under which it applies, where it has one, as a check on the
  workspace;
- the vector that runs when it cannot close, where there is one.

A vector's work is done by a session. A vector whose condition does not hold
does not apply: it is neither open nor closed, and takes no part in a run. A
graph may also declare one vector as the first for a ticket (REQ-CHANGE-003).

Acceptance:

- The method's graph is written in the graph language with nothing left to the
  framework's code.

From: product definition, the terms "Step", "Evaluation" and "Graph language".

### REQ-GRAPH-002 An asset is declared by where it is in the workspace

A node names its asset by the place of that asset in the workspace. An asset
has one content identity, whatever its size. Files that git is set to ignore
are no part of an asset. The state a node asks for is what the checks of the
vector that produces the asset establish.

Acceptance:

- For each node, the framework lists the files in the workspace that the node
  covers.

From: product definition, the terms "Asset" and "Content identity"; intent,
guard rail 5.

### REQ-GRAPH-003 A graph is data

Adding a graph or changing one needs no change to the framework's code. What a
step means, when it is done and what follows it are declared in the graph. The
framework's code holds no rule about a particular node, vector, asset or
governed product.

Acceptance:

- Scenario S6 ends as it should with no change to the framework.
- The code that traverses a graph names no node, vector or asset of the
  method's graph.

From: intent, model, "The graph carries the method."

### REQ-GRAPH-004 A graph is checked before it is used

The framework checks a graph before using it and refuses one that is not well
formed. A graph is well formed when every asset a vector needs is either
produced by another vector or declared as given, every check names something
the framework can run, and every graph function it names is in the registry. A
given asset is one no vector produces, such as a ticket the user writes.

Acceptance:

- A graph that fails any of the three is refused, with the reason, before a
  step runs.

From: intent, guard rail 1.
