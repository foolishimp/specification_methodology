# Higher-order graph functions

**Family**: REQ-HOG-*
**Status**: Deferred
**Category**: Capability

These requirements cover higher-order graph functions: graph functions that
compose other graph functions.

### REQ-HOG-001 A graph function may be made of other graph functions

A graph function may carry out its vector through inner vectors, each with its
own graph function and its own checks. How the inner vectors are arranged is
written in the graph language, and that is called an arrangement. The outer
vector is still closed only by its own checks. Each step of an inner vector
appears in the event log as any other step does.

Acceptance:

- An arrangement is added or changed with no change to the framework's code.
- An arrangement that runs to its end without the outer vector's checks
  passing leaves the outer vector open.

From: product definition, the term "Higher-order graph function".

### REQ-HOG-002 The arrangements are enough for the method's graph

The graph language provides the kinds of arrangement the method's graph needs.
No arrangement is coded in the framework for one graph.

Acceptance:

- The method's graph is written with the kinds of arrangement the graph
  language provides.

From: product definition, the term "Higher-order graph function"; intent,
model, "The graph carries the method."
