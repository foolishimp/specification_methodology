# Verification

**Family**: REQ-VERIFY-*
**Status**: Active
**Category**: Verification

These requirements say how the product is shown to work. The scenarios are in
[SCENARIOS.md](SCENARIOS.md).

### REQ-VERIFY-001 The product is shown to work by scenarios

Each scenario in [SCENARIOS.md](SCENARIOS.md) is run from its start to its end
on the product as a user receives it.

Acceptance:

- Every scenario ends as it says it should.

### REQ-VERIFY-002 A scenario is driven by a user

A scenario is driven by a person, or by an LLM agent standing in for one, who
uses only the product's own instructions. The driver does not read or change
the framework's source and is given no help by the product's authors during the
run.

Acceptance:

- The driver is given the product's instructions and nothing else.

### REQ-VERIFY-003 A scenario is judged from the workspace it leaves

Whether a scenario ended as it should is decided from the workspace it leaves,
and from nothing kept outside it.

Acceptance:

- A second person, given only that workspace, reaches the same verdict.

### REQ-VERIFY-004 The guard rails are checked in every scenario

The checks of REQ-RAIL are run in every scenario.

Acceptance:

- A scenario in which a check of REQ-RAIL fails has not ended as it should.
