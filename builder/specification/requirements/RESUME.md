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

- Scenario S2 ends as it should.

From: intent, outcome 4.

### REQ-RESUME-002 Work left partly written is kept

Files a session had written when the run was interrupted stay in the workspace.
The vector's checks judge them as they stand. The framework does not discard
them.

Acceptance:

- A step is interrupted after its asset was complete in the workspace. The
  next run closes the vector without starting a working session on it again.

From: intent, guard rails 2 and 3.

### REQ-RESUME-003 A run goes on without the event log

Resuming reads the workspace and not the event log. Where the log is missing or
cannot be read, the run goes on as it otherwise would and says that the log was
not found. It adds to the log that is there, or starts one where there is none.

Acceptance:

- Scenario S3 ends as it should.

From: intent, guard rail 3.
