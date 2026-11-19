# Minor findings of the first build

- kind: fault
- from: the review of the first build,
  `.ai-workspace/comments/opus/20261119_REVIEW_first_build_compliance.md`

1. QA-08, severity 3: `show` runs check commands. It reports from what the
   last run found.
2. QA-13, severity 4: a fault exit is raw and not in the event log. It ends
   as one of the four endings and says what the user does next.
3. `show`, asked while a run is at work, and the run can both write git's
   index for the same checkout at one moment, and the one that loses fails.

## Acceptance

- Each has a test that fails before its repair and passes after.
