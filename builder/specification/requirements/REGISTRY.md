# The registry

**Family**: REQ-REGISTRY-*
**Status**: Active
**Category**: Capability

These requirements cover the registry: the published list of graph functions
the framework may run.

### REQ-REGISTRY-001 Every graph function is listed

Each graph function the framework may run has one entry in the registry. The
entry gives its name, the vector or vectors it carries out, the assets it
needs, the assets it produces, and its purpose in one sentence.

Acceptance:

- Every entry has all five.
- No two entries have the same name.

From: product definition, the terms "Graph function" and "Registry".

### REQ-REGISTRY-002 The framework runs only what is listed

The framework runs a graph function only if it is in the registry. A vector
whose graph function is not listed cannot run, and the framework says so before
the build starts.

Acceptance:

- A graph that names an unlisted graph function is refused before a step runs.

From: product definition, the term "Registry"; intent, guard rail 1.

### REQ-REGISTRY-003 The user can read the registry

The user can list the registry and read each entry.

Acceptance:

- From the list alone, a person can say what each graph function is for.

From: intent, outcome "The person using the product acts as a user of it."
