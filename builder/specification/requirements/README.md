# Requirements

Requirements are decomposed from [the product definition](../PRODUCT.md) and
[the intent](../INTENT.md). Every family is a draft. Its status reads Deferred,
the method's word for an obligation that is not yet in force. None is accepted
until the product owner accepts it.

The product's functions are stated as algorithms and process flows. How much,
how fast and for how many is stated apart, as parameters. No page names a
technology stack: that is bound last, in the build
([how work is done](../REFERENCE_FRAME_BASIS.md)).

| Family | File | Covers |
|---|---|---|
| REQ-ALG-* | [ALGORITHMS.md](ALGORITHMS.md) | What the product decides, as fourteen algorithms |
| REQ-FLOW-* | [FLOWS.md](FLOWS.md) | What happens and in what order: set-up, a run, a ticket, a step, a question, the event log, merging |
| REQ-PARAM-* | [PARAMETERS.md](PARAMETERS.md) | Every number: scale, cost and limits |
| REQ-GRAPH-* | [GRAPH-LANGUAGE.md](GRAPH-LANGUAGE.md) | The graph language and the registry |
| REQ-METHOD-* | [METHOD-GRAPH.md](METHOD-GRAPH.md) | The method's own work as a graph |
| REQ-INTERFACE-* | [INTERFACE.md](INTERFACE.md) | The library and the four ways it is instanced; the workspace; installing |
| REQ-VERIFY-* | [VERIFICATION.md](VERIFICATION.md) | How the product is shown to work |

The scenarios are in [SCENARIOS.md](SCENARIOS.md).
