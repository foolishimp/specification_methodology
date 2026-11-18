# Requirements

Requirements are decomposed from [the product definition](../PRODUCT.md) and
[the intent](../INTENT.md). Every family is marked deferred until the product
owner accepts it.

| Family | File | Covers |
|---|---|---|
| REQ-SETUP-* | [SETUP.md](SETUP.md) | Setting up a governed product |
| REQ-BUILD-* | [BUILD.md](BUILD.md) | Traversing the graph, one step at a time |
| REQ-AGENT-* | [AGENT.md](AGENT.md) | Starting a session of the agent and taking its return |
| REQ-CHANGE-* | [CHANGE.md](CHANGE.md) | Asking for work in a ticket, and building a change |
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
| 1. The framework is deterministic and controls the agent | BUILD-002, BUILD-004, BUILD-005, CHANGE-003, GRAPH-004 |
| 2. The workspace is never frozen, copied or rebuilt | AGENT-002, AGENT-005, BUILD-007, BUILD-010, SETUP-004 |
| 3. The workspace is the truth | BUILD-006, BUILD-008, CHANGE-002, CHANGE-006, RESUME-003, SHOW-001 |
| 4. Everything is in the workspace | SETUP-003, SETUP-006, BUILD-008, SHOW-002, LOG-001 |
| 5. References, never copies | AGENT-001, LOG-003 |
| 6. The log holds the framework's own events | LOG-001, LOG-002, LOG-003 |
| 7. No opinion on how the agent works inside a step | AGENT-002, SETUP-007, BUILD-007 |

## Which requirements guard against the ways earlier builds failed

This table is a reading aid.

| Earlier builds failed when | Guarded by |
|---|---|
| An agent lost or rewrote what the owner had decided | BUILD-008, AGENT-005, CHANGE-003, METHOD-003 |
| The agent, or code around the framework, decided what came next | BUILD-001, BUILD-004, BUILD-005, CHANGE-003 |
| Work was called done on something other than the real work | BUILD-006, BUILD-009, METHOD-004, METHOD-005, VERIFY-002 |
| A copy or a second record was treated as the truth | AGENT-002, CHANGE-002, RESUME-003, LOG-003, SHOW-002 |
| A small request became a rewrite | CHANGE-003, CHANGE-005, AGENT-005, SHOW-001 |
| The framework's own weight and cost grew | BUILD-011, AGENT-001, AGENT-002, LOG-003 |
| Reviews and tickets multiplied, and passed work that had drifted | BUILD-003, BUILD-007, METHOD-004, VERIFY-001 |
| Every failure started the work again | BUILD-007, RESUME-001, RESUME-002, CHANGE-005 |
