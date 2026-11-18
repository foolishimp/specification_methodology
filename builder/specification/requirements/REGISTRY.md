# The registry

**Family**: REQ-REGISTRY-*
**Status**: Deferred
**Category**: Capability

This requirement covers the registry: the published list of graph functions
the framework may run.

### REQ-REGISTRY-001 Every graph function is listed

A graph function is written in the graph language. It says how a vector is
carried out: by one session, or through inner vectors (REQ-HOG-001). It holds
no code that the framework executes. Each graph function has one entry in the
registry, which gives its name, what it needs and produces, and what it is for,
in one sentence. The framework uses no graph function that is not listed. A
graph names a graph function and does not hold a copy of one. The user can list
the registry and read each entry.

Acceptance:

- Every entry has all three, and no two entries have the same name.
- From the list alone, a person can say what each graph function is for.

From: product definition, the terms "Graph function" and "Registry"; intent,
outcome 5.
