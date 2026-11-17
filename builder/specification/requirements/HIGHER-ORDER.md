# Higher-order graph functions

**Family**: REQ-HOG-*
**Status**: Active
**Category**: Capability

These requirements cover higher-order graph functions: graph functions that
compose other graph functions.

### REQ-HOG-001 A graph function may be made of other graph functions

A graph function may carry out its vector by running other graph functions in a
declared arrangement. The arrangement is written in the graph language.

Acceptance:

- An arrangement is added or changed without a change to the framework's code.

From: product definition, the term "Higher-order graph function".

### REQ-HOG-002 The arrangements

Four arrangements are provided:

1. one after another;
2. the same graph function for each of several assets, one at a time;
3. repeat until the checks pass or the allowed number of attempts is reached;
4. choose one of several graph functions by a judgement, where the judgement
   is itself a step.

Acceptance:

- The method's graph for software work is written with these four and no
  other.

From: product definition, the term "Higher-order graph function".

### REQ-HOG-003 The outer vector stays the contract

Whatever the arrangement inside it, a vector is closed only by its own checks.

Acceptance:

- An arrangement that runs to its end without the vector's checks passing
  leaves the vector open.

From: product definition, "How this product reads the method".

### REQ-HOG-004 The same rules hold inside an arrangement

Each graph function run inside an arrangement is a step. One step runs at a
time, the agent is given references, the checks decide, and the framework
records its decision.

Acceptance:

- No graph function runs inside an arrangement in a way REQ-BUILD, REQ-AGENT
  or REQ-LOG does not allow.

From: intent, guard rails.

### REQ-HOG-005 A graph function may need any asset already in the workspace

A graph function inside an arrangement may need any asset already in the
workspace, not only the one the function before it produced.

Acceptance:

- In an arrangement of three, the third uses an asset produced by the first.

From: product definition, the term "Asset"; intent, guard rail 5.
