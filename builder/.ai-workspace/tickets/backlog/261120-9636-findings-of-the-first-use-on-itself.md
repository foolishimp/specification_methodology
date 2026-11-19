# Findings of the first use of Builder on itself

- kind: fault
- from: the run that built `261119-b20d-minor-findings-of-the-first-build`,
  19 and 20 November 2026

1. Set-up, in a folder that lies inside another git repository, makes a second
   repository inside it. It refuses, or works in the folder as it is.
2. `answer` runs every check, the tests' command among them, before it records
   the answer. On Builder that is five minutes.
3. What a failed session printed is not kept, so the user cannot see why it
   failed.
4. When an evaluating session fails, a working session is started in its
   place, and work already done is done again.
5. A `traced` check has no way to leave out names that belong to another
   product's data held in the same place. The pattern was bent to do it.
6. Two placings of the same ticket, by two sessions, entered at different
   nodes.

## Acceptance

- Each of 1 to 5 has a test that fails before its repair and passes after.
- For 6, the product owner says whether it matters.
