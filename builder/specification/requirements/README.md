# Requirements

Requirements are decomposed from [the product definition](../PRODUCT.md) and
[the intent](../INTENT.md). Every family is marked deferred until the product
owner accepts it.

| Family | File | Covers |
|---|---|---|
| REQ-SETUP-* | [SETUP.md](SETUP.md) | Setting up a governed product |
| REQ-BUILD-* | [BUILD.md](BUILD.md) | Traversing the graph, one step at a time |
| REQ-AGENT-* | [AGENT.md](AGENT.md) | Starting the agent and taking its return |
| REQ-CHANGE-* | [CHANGE.md](CHANGE.md) | Building a change |
| REQ-RESUME-* | [RESUME.md](RESUME.md) | Going on after an interruption |
| REQ-SHOW-* | [SHOW.md](SHOW.md) | Showing where the work stands |
| REQ-GRAPH-* | [GRAPH-LANGUAGE.md](GRAPH-LANGUAGE.md) | The graph language |
| REQ-REGISTRY-* | [REGISTRY.md](REGISTRY.md) | The registry of graph functions |
| REQ-HOG-* | [HIGHER-ORDER.md](HIGHER-ORDER.md) | Higher-order graph functions |
| REQ-LOG-* | [EVENT-LOG.md](EVENT-LOG.md) | The event log |
| REQ-METHOD-* | [METHOD-GRAPH.md](METHOD-GRAPH.md) | The method's own work as a graph |
| REQ-VERIFY-* | [VERIFICATION.md](VERIFICATION.md) | How the product is shown to work |

The scenarios are in [SCENARIOS.md](SCENARIOS.md).

## Which requirements keep each guard rail

The guard rails are stated in [the intent](../INTENT.md#guard-rails). This
table is a reading aid.

| Guard rail | Kept by |
|---|---|
| 1. The framework is deterministic and controls the agent | BUILD-002, BUILD-004, BUILD-005, GRAPH-004 |
| 2. The workspace is never frozen, copied or rebuilt | AGENT-002, BUILD-007, BUILD-010, SETUP-004 |
| 3. The workspace is the truth | BUILD-006, BUILD-008, CHANGE-002, RESUME-003, SHOW-001 |
| 4. Everything is in the workspace | SETUP-003, SETUP-006, BUILD-008, SHOW-002, LOG-001 |
| 5. References, never copies | AGENT-001, LOG-003 |
| 6. The log holds the framework's own events | LOG-001, LOG-002, LOG-003 |
| 7. No opinion on how the agent works inside a step | AGENT-002, BUILD-007, BUILD-010 |
