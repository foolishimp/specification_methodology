# Resume

**Family**: REQ-RESUME-*
**Status**: Active
**Category**: Capability

These requirements decompose "Resume" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-RESUME-001 A stopped build is resumed by starting a build

After a build stops for any reason, including loss of power, the user starts a
build again and it continues. The user is asked for no reset, clean-up or
repair.

Acceptance:

- The framework and the agent are killed in the middle of a step. The user
  starts a build, and the product is built.

From: intent, outcome "A run that stops is resumed from the workspace as it
stands, without a reset."

### REQ-RESUME-002 Work left partly written is kept

Files the agent had written when the build stopped stay in the workspace. The
vector's checks judge them as they stand. The framework does not discard them.

Acceptance:

- A step is interrupted after its asset was complete in the workspace. The
  resumed build runs the checks and closes the vector without starting the
  agent on it again.

From: intent, guard rails 2 and 3.

### REQ-RESUME-003 A build can be resumed without the event log

Where the event log is missing or cannot be read, the framework works out where
the work stands from the graph and the workspace alone, by running the checks.
It then starts a new log.

Acceptance:

- The event log of a half-built product is deleted. The user starts a build.
  The product is built, and no step runs for a vector whose checks already
  pass.

From: intent, guard rail 3, "Where a record and the workspace disagree, the
workspace is right."
