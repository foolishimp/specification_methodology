# Resume

**Family**: REQ-RESUME-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Resume" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-RESUME-001 An interrupted run is resumed by starting a run

After a run is interrupted, for instance by loss of power, the user starts a
run again and it goes on. The user is asked for no reset, clean-up or repair.

Acceptance:

- The framework and the session are killed in the middle of a step. The user
  starts a run, and the product is built.

From: intent, outcome "A run that stops is resumed from the workspace as it
stands, without a reset."

### REQ-RESUME-002 Work left partly written is kept

Files a session had written when the run was interrupted stay in the workspace.
The vector's checks judge them as they stand. The framework does not discard
them.

Acceptance:

- A step is interrupted after its asset was complete in the workspace. The
  next run closes the vector without starting a working session on it again.

From: intent, guard rails 2 and 3.

### REQ-RESUME-003 A run can go on without the event log

Where the event log is missing, has lost entries or cannot be read in part, the
framework works out where the work stands from the graph and the workspace
alone, by running the checks. It takes what it finds as its starting point and
tells the user that it could not compare what was built with what it was built
from. It goes on adding to the log that is there, or starts one where there is
none.

Acceptance:

- The event log of a half-built product is deleted. The user starts a run. The
  product is built. The new log shows no session started on a vector whose
  checks already passed, and the user was asked for no decision the workspace
  already records.
- The run says that the log was missing.

From: intent, guard rail 3, "Where a record and the workspace disagree, the
workspace is right."
