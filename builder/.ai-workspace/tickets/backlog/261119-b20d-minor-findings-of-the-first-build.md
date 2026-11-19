# Minor findings of the first build

- kind: fault
- from: the review of the first build,
  `.ai-workspace/comments/opus/20261119_REVIEW_first_build_compliance.md`

1. QA-08, severity 3: `show` runs check commands. It reports from what the
   last run found.
2. QA-13, severity 4: a fault exit is raw and not in the event log. It ends
   as one of the four endings and says what the user does next.
3. When the user accepts a moved main branch without putting it back, the
   next run commits main's folder as it is on disk and can undo what the move
   brought.
4. Three reads name a branch without its full name, so a tag of the same name
   changes what is read.
5. Accepting a changed link file on the checkout's side is not tested.

## Acceptance

- Each has a test that fails before its repair and passes after.
