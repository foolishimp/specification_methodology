# The agent

**Family**: REQ-AGENT-*
**Status**: Deferred
**Category**: Constraint / Guarantee

These requirements say how the framework starts the agent on a step and what
it takes from the agent's return.

### REQ-AGENT-001 The agent is given references

For a step the framework gives the agent the vector's contract and the paths of
the assets the vector needs. The contract is what the vector needs, what it
must produce and the checks that will be run. The framework gives the agent no
content of an asset.

Acceptance:

- A test in the product's own tests fails when what the agent is given holds a
  line of an asset.
- The size of what the agent is given does not grow with the size of the
  assets.

From: intent, guard rail 5; product definition, "Build".

### REQ-AGENT-002 The agent works in the workspace

The framework starts the agent in the workspace. The agent reads and writes the
workspace itself, with its own tools. The framework gives it no instruction on
how to do the work of the step.

Acceptance:

- The agent's working folder is the workspace itself, never a copy.
- What the agent is given holds nothing beyond REQ-AGENT-001.

From: intent, guard rails 2, 4 and 7.

### REQ-AGENT-003 The agent can be replaced

Which LLM agent does the work is a setting of the governed product, kept in the
workspace. Changing it needs no change to the graph, the registry or the
framework.

Acceptance:

- A run is repeated with a second LLM agent by changing that setting only.

From: product definition, "The framework does not depend on which LLM agent
does the work."

### REQ-AGENT-004 An agent that fails

An agent that cannot be started, that stops without returning, or that runs
longer than the graph allows for the vector, is a step that did not close.
REQ-BUILD-007 then applies.

Acceptance:

- Each of the three cases ends the step and is named as the reason if the run
  stops.

From: intent, guard rails 3 and 7.
