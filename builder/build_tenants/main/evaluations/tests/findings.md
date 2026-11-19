# Evaluation of the tests: findings of the first use on itself

Subject: `build_tenants/typescript/tests/` as it stands in the checkout over
`6ee6b75`. The tracked files are main's, unchanged. Four new files are
untracked, with these blobs:

- `setup_inside_repository.scenario.test.ts`, `1ee1d94`
- `answer_runs_no_check.scenario.test.ts`, `90d3c7a`
- `session_printed.scenario.test.ts`, `5aeb7ec`
- `traced_others.scenario.test.ts`, `aa2b016`

The tests are tested against:

- `specification/requirements/` at `6ee6b75`. For this ticket that means
  REQ-FLOW-001's new row and acceptance line, REQ-FLOW-002's new paragraph
  and acceptance line, REQ-FLOW-006 step 3 and its first law, and
  REQ-METHOD-005's new paragraph and two acceptance lines.
- The ticket `261120-9636-findings-of-the-first-use-on-itself` and its
  acceptance: "Each of 1, 2, 3 and 5 has a test that fails before its repair
  and passes after."
- The design at `6ee6b75`, for D79, D80, D81 and D83.

The tests are judged as small work. The question is whether they cover items
1, 2, 3 and 5 and no more. Item 4 is withdrawn and item 6 is the product
owner's to decide, so neither is counted.

What was done:

- The four files, the scenario driver, the stand-in's S1 fixtures and the
  intent's guard rails were read.
- Each new test drives the built command line through the scenario driver
  from end to end, as the user would. `traced_others` edits main's graph by
  hand as the user does.
- `tsc --noEmit` over `src`, `tests` and `scripts` exits 0. The tenant has no
  vitest config, so the default include of `pnpm check`, which `run.sh` runs,
  takes in all four files.
- The four files were run with vitest against `src` as it is now, before any
  repair. The results are below. The whole of `run.sh` was not run. It now
  exits non-zero, as it must while the four tests fail before their repairs.
- "Passes after" cannot be judged at this step. The repairs are write-code's
  to make and to show. It is counted neither way here.

## Check of form

The tests' `traced` check was read again over every file in the tests' place,
the four untracked files included, with the graph's pattern
`REQ-(?!HELLO-)[A-Z]+-[0-9]+`. The requirements state 43 names. The tests name
42 of them and no other. The one left out, REQ-FLOW-009, is Deferred. Yes.

Each new file names, by `@is`, the requirement of its item and
REQ-VERIFY-002. `traced_others` builds the sample's name `REQ-SAMPLE-001`
when it runs, so the file itself names no requirement that Builder does not
have.

This is a check of form only. The verdict does not rest on it.

## Tested against the meaning

For each item, the run before the repair was read for two things. The
assertions of the fault must fail on the fault itself. The guards and the
controls must pass, so that no assertion fails or passes for some other
reason. No `beforeAll` threw or ran out of time.

- **Item 1, set-up inside another repository.** Tested against REQ-FLOW-002:
  refused, names that repository, says the folder may be in no repository
  or the top of one, and leaves the folder and the repository as they were.
  Also tested against D79. Both cases are covered: a folder that is there
  and holds a file of the user's, and a folder not yet there. Before the
  repair, all nine assertions fail. Set-up exits 0 and makes a repository
  inside the user's repository: 81 and 71 paths change, and the folder that
  was not there is made. The other branches of the paragraph, a workspace at
  a repository's top and one in no repository, keep their tests in S8 and
  S1. Met.
- **Item 2, the answer runs no check.** Tested against REQ-FLOW-006 step 3
  and its first law, and D80. A counter outside the workspace notes each run
  of the tests' `run.sh`. Before the repair the control passes: the run
  that asks on the code runs `run.sh` (six times). Both assertions of the
  fault fail. The refused answer runs `run.sh` once (7 against 6). The
  accepted answer runs it twice (11 against 9), once for each gathering that
  D80 removes. The refusal on content changed since the question already
  passes, and so do "asked again" and the final merge. These guard that the
  repair keeps the law, that an answer is given only on the content it was
  asked on. They are also guard rail 3: where the record and the workspace
  disagree, the workspace is right. The counter lies outside the workspace
  because inside it, it would change the content the answer is given on. It
  belongs to the test, and the product takes no proof from it. Met.
- **Item 3, what a failed session printed.** Tested against REQ-FLOW-001's
  row "Keep what a session printed", its law that a run naming a failed
  session names where the output is kept, and its acceptance line. Also
  tested against D81. Before the repair, the stand-in has no `print` and no
  `fails` fixture (D81 adds both in `src`). The placing session returns, and
  the run stops after two attempts. Two assertions fail. "Session failed"
  fails because of the missing fixture. "The run names where it is kept, and
  the line is there" fails on the fault itself: no file named in the run's
  words holds the line. "Not in the event log" and "not in the history" pass
  now only because nothing was printed. After the repair they are real
  guards. Keeping the line in the workspace is guard rail 4. Keeping it out
  of the log is guard rail 6. Keeping it as the framework's own file, and not
  as a copy of the workspace's content, is the reading of guard rail 5 that
  the user accepted at the placing. Met for the acceptance line. See F2 on
  the rest of the row.
- **Item 5, `traced` and another product's names.** Tested against
  REQ-METHOD-005's new paragraph and its two acceptance lines, and D83. Three
  workspaces are used. With the sample's family declared, the check must not
  say no and the vector must close. With nothing declared, which is the
  control, the vector must stay open. With S1's own family declared, the
  check must give `cannot`. Before the repair, the control passes. The other
  two cases fail where the graph is read, `run.others: Expected no excess
  property`: the graph has no way to declare another product's family, which
  is the fault as the ticket states it. Only the tests' check is exercised,
  and that is the check the acceptance lines name. Met.
- **No more than the ticket asks.** `git status` lists only the four files.
  No tracked test changed. Each file tests one item, and the requirements it
  names are the ones that item changes.

## Findings

Severity is on the frame basis's scale.

- **F1. Severity 5.** `setup_inside_repository`: the check "as they were"
  compares git's own folder byte for byte. That is stricter than the
  requirement. A repair that refreshes git's index, by `git status` for
  example, would fail the test even though the repository is as it was.
  D79 reads with `rev-parse` alone, so the test holds for the design as
  written. Nothing depends on this unless the code departs from D79.
- **F2. Severity 4.** REQ-FLOW-001's new row also covers:
  - a session that returns;
  - why a session could not be started;
  - keeping only the last output of each vector and kind.

  D81 adds a session that runs over. None of these has a test. Only the
  acceptance line has one, for a session that prints and fails. Under small
  work this covers item 3 and the ticket's acceptance. Without more tests,
  code that keeps only a failed session's output would still pass. This is
  bounded to that row.
- **F3. Severity 5. This is F5 of the last evaluation, carried.**
  REQ-INTERFACE-002's second half still has no test. `tests/measure.mjs`
  still asserts nothing against REQ-PARAM-002, and `run.sh` does not run it.
  Both were there before this ticket, and they do not block this step.

Count: severity 4, one (F2). Severity 5, two (F1, F3). None of severity 1, 2
or 3. The tests were read against guard rails 3, 4, 5 and 6, and no finding
breaks one.
F1 to F4 of the last evaluation, one missing test per item, no longer hold.
