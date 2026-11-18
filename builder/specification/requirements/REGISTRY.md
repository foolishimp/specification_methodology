# The registry

**Family**: REQ-REGISTRY-*
**Status**: Deferred
**Category**: Capability

These requirements cover the registry: the published list of graph functions
the framework may run.

### REQ-REGISTRY-001 Every graph function is listed

Each graph function the framework may run has one entry in the registry. The
entry gives its name, the vector it carries out and what it is for, in one
sentence. The framework runs no graph function that is not listed. A graph
names a graph function and does not hold a copy of one.

Acceptance:

- Every entry has all three, and no two entries have the same name.
- The method's graph and the graph of scenario S6 name at least one graph
  function in common.

From: product definition, the terms "Graph function" and "Registry".

### REQ-REGISTRY-002 The user can read the registry

The user can list the registry and read each entry.

Acceptance:

- From the list alone, a person can say what each graph function is for.

From: intent, outcome "The person using the product acts as a user of it."
