# The graph language

**Family**: REQ-GRAPH-*
**Status**: Deferred
**Category**: Capability

These requirements cover the graph language: the notation in which graph
functions are written and published, and the registry that lists them.

### REQ-GRAPH-001 A graph function is a term, and a graph is a graph function

A graph function is written as one of four terms:

- **a vector**: one transition between two nodes, done by one session;
- **a sequence**: terms one after another, in the order written;
- **a workflow**: nodes, and the vectors between them;
- **a reference**: the name of a graph function in the registry.

A term may hold other terms. The governing graph of a product is the outermost
graph function. The order the graph declares is the order in which its terms
are written. The graph language has no other term, and none that runs two
sessions at once.

Acceptance:

- The method's graph is written in these terms, with nothing left to the
  framework's code.

From: product definition, the terms "Graph language" and "Higher-order graph
function"; intent, model, "The graph carries the method."

### REQ-GRAPH-002 What a vector declares

- the assets it needs and the asset it produces;
- what must be true of the result;
- its checks;
- whether it has an evaluation, against which assets, and where the findings
  and the verdict are written;
- how many attempts and how much time are allowed;
- whether it ends in a decision by the user;
- the condition under which it applies, where it has one, as a check on the
  workspace;
- the vector that runs when it cannot close, where there is one;
- whether it is the first vector for a ticket. A graph has at most one.

A given asset is one no vector produces, such as a ticket the user writes.

From: product definition, the terms "Step", "Evaluation" and "Check".

### REQ-GRAPH-003 An asset is declared by where it is in the workspace

A node names its asset by the place of that asset in the workspace, and the
state the asset must be in. That state is what the checks of the vector that
produces the asset establish. An asset has one content identity, whatever its
size.

Acceptance:

- For each node, the framework lists the files in the workspace that the node
  covers.

From: product definition, the terms "Asset" and "Content identity"; intent,
guard rail 5.

### REQ-GRAPH-004 A graph is data

A graph is a file of data that a person can read. Adding a graph or changing
one needs no change to the framework's code. What a step means, when it is done
and what follows it are declared in the graph. The framework's code holds no
rule about a particular node, vector, asset or governed product.

Acceptance:

- Scenario S6 ends as it should with no change to the framework.
- The code that traverses a graph names no node, vector or asset of the
  method's graph.

From: intent, model, "The graph carries the method."

### REQ-GRAPH-005 Every graph function is listed in the registry

Each graph function has one entry in the registry: its name, what it needs and
produces, and what it is for, in one sentence. The framework uses no graph
function that is not listed. A graph names a graph function and does not hold a
copy of one. A graph function holds no code that the framework executes. The
user can list the registry and read each entry.

Acceptance:

- No two entries have the same name.
- From the list alone, a person can say what each graph function is for.

From: product definition, the terms "Graph function" and "Registry"; intent,
outcome 5.

### REQ-GRAPH-006 An outer vector is closed only by its own checks

Where a vector is carried out through inner terms, each inner vector has its
own checks, and each of its steps appears in the event log as any other. The
outer vector is still closed only by its own checks.

Acceptance:

- Inner terms that run to their end without the outer vector's checks passing
  leave the outer vector open.

From: intent, guard rail 3.
