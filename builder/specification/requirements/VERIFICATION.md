# Verification

**Family**: REQ-VERIFY-*
**Status**: Deferred
**Category**: Verification

These requirements say how the product is shown to work. The scenarios are in
[SCENARIOS.md](SCENARIOS.md).

### REQ-VERIFY-001 The product is shown to work by scenarios

Each scenario in [SCENARIOS.md](SCENARIOS.md) is run from its start to its end.
Scenario S1 is the first thing built. No later change to this product is
accepted while S1 does not end as it should.

Acceptance:

- Every scenario ends as it says it should.

From: goals, "First build".

### REQ-VERIFY-002 A scenario is driven by a user, on the installed product

A scenario is run on the product as a user installs it, in a new folder, with a
live LLM agent doing the work unless the scenario names a stand-in. It is
driven by a person, or by an LLM agent standing in for one. The driver is given
the product's instructions for users and the scenario's stated inputs, and
nothing else. The driver starts runs, writes tickets and gives answers. It
changes no other file of the governed product, and it neither reads nor changes
the framework's source. The sample products that scenarios build are inputs to
the scenarios and no part of this product.

Acceptance:

- Scenario S1 is run a second time, by a driver that has not seen the first
  run, and ends as it should.

From: intent, outcome "The person using the product acts as a user of it."

### REQ-VERIFY-003 A scenario is judged from the workspace it leaves

Whether a scenario ended as it should is decided from the workspace it leaves.
Where a scenario must show that something survived an interruption, the driver
places a marker in the workspace beforehand.

Acceptance:

- A second person, given only that workspace, reaches the same verdict.

From: intent, outcome "The result can be verified from the workspace alone."
