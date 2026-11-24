# Findings: judge-build on ticket 261124-190535-753f, second evaluation

Verdict: **yes**. The ground for the first evaluation's no is gone, and I
found no other ground.

## What was judged, and against what

I judged the design, tests and code the packet names, as they stand in this
folder:
- the trees d7c2e46 holds for them. 610349e, the commit the first
  evaluation judged, holds the same: `build_tenants/typescript` is 5b9137c
  at both;
- the one change not yet committed, in `packaging/INSTRUCTIONS.md`.

`git rev-parse HEAD:build_tenants/typescript/packaging` gives 526a791, the tree
the packet names as the code as it was. So that change is all that changed
since the no.

I judged them against these:
- `specification/requirements` as they now stand. Since 133911b they have
  changed in REQ-ALG-008, REQ-FLOW-001, REQ-FLOW-003, REQ-FLOW-005,
  REQ-FLOW-006, REQ-FLOW-007 and REQ-FLOW-009, which is Deferred.
- The ticket and its rulings, among them the ruling at 2ab645e that keeps
  every cleaning out of this folder.
- The packet's rules.

Every change since 133911b was judged again. The first evaluation's findings
only pointed me to where to look. I did not read the method, the
installation, the graph, the registry, the settings, the event log, the
printed output, the working packets or what the checks found. Paths are from
`build_tenants/typescript/` unless they start with `specification/`.

## Checks

- **Of form only.** The requirements state 46 names, HELLO left out. Six
  sections say Deferred: REQ-ALG-013, REQ-FLOW-009, REQ-INTERFACE-001,
  REQ-INTERFACE-002, REQ-VERIFY-002 and REQ-VERIFY-003. The design, the tests
  and the code each name all 40 of the others, and no name the requirements
  do not state. Yes, yes and yes.
- **The tests pass: yes.** `sh build_tenants/typescript/tests/run.sh`, run
  in this folder, exited 0:
  - the typecheck;
  - 64 files with 831 tests;
  - the 8 files that cut a release, with 106 tests;
  - the scale test, with 2 tests;
  - compliance: 139 modules checked, no break.

  What I compared after the run:
  - Taken before the run, and the same after it: the status with ignored
    files, the diff, and the entries of git's own directory. Only that
    directory's own time moved. It has no `stdo-builder` folder.
  - Taken while the run was at work, and the same after it: the refs, the
    stash list, the working trees, and the names under
    `.stdo-builder/local/`.
  - The refs are as the session began: main at 133911b, the branch at
    d7c2e46.

## Results, read against the requirement lines

- **Design.** It says how each changed line is met, and names it:
  - D245: the place under `rev-parse --absolute-git-dir`, one folder for each
    workspace.
  - D246: the stand-in after every session. `standing` serves the start of a
    run and an answer. It covers the refused answer and the one sentence.
  - D247: the log that is gone.
  - In CALCULUS: L12, `run'`, `session`, `answer` and section 8.

  Together they meet:
  - REQ-FLOW-001: "Write its own files", "Hold", "Commit", the new paragraph
    and the laws;
  - REQ-FLOW-003: step 1 and the law on the log;
  - REQ-FLOW-005: steps 3 and 4;
  - REQ-FLOW-006: the sentence in step 1, and the law that refuses the answer;
  - REQ-FLOW-007: the entry and the law;
  - REQ-ALG-008: its signature, the stand-in and its law.

  D34, D50, D201, D205, D216, D221, D224, D226, D227 and D241 named the old
  place, or said that the run goes on. Each now points to D245 or D246.
- **Tests.**
  - `cleaned.scenario.test.ts` carries bug items 1a to 1f and 2. They are
    REQ-ALG-008's acceptance lines 9 to 12, and the new acceptance lines of
    REQ-FLOW-003 and REQ-FLOW-007.
  - The agent's command starts each session as a process of its own. Each
    cleaning is given in a repository under the system's temporary folder.
  - The assertions check what those lines state:
    - the three files are named, and none the step writes;
    - nothing is committed, and nothing is committed by hand;
    - in 1f, the sentence is said once, and after the yes the step's result
      is committed and the work goes on;
    - for bug item 2, the new log's first entry carries the release of
      `run started`, and the words say so once.
  - In 1c, after the kill only the next run can write that the session's
    processes were ended. After the interrupt, the run that got the signal
    ends them, which the acceptance line allows ("where any is alive").
  - These changed only where a requirement changed:
    - `changed_process`, `one_folder_cases` and `setup_inside_repository`
      (S13);
    - `cases/trespass.json`, `algorithms.test.ts` and `event_log_terms.ts`.
  - "Acceptance 9" became "acceptance 8" because a REQ-ALG-008 acceptance line
    was removed. Each test names the requirements it tests.
- **Tests fail on 3.2.1-rc.4.** I reasoned this from the source at 133911b
  and did not run it.
  - At 133911b the record and the hold lie under `.stdo-builder/local/`, and
    each cleaning removes them. The old step then says it cannot tell what
    changed, and goes on.
  - With the hold gone, the old run after a cut-off commits the files as
    changed by hand.
  - 1f removes the record at the new place, which the old build does not use.
  - The old log service starts a new log and says nothing.
- **Code.**
  - `notesOf`, `holdOf` and `gitDirOf` give the place.
  - `recordOf` gives four states.
  - `afterSession`, `standing` and `stoodIn` give the stand-in after every
    session and at the start of a run.
  - `missingWords` and `standInRefused` give the words.
  - `trespass` returns the files, and whether the identities were missing.
  - `EventLog.gone`, `note` and `closing` give the new log and the run's
    words, once.
  - "It decides nothing from their lack, and goes on" and `cannotTell` are
    gone from `src`, `scripts`, `packaging`, the design and the tests.
  - In `packaging/INSTRUCTIONS.md`, "See where the work stands" is again as
    main holds it, so the first evaluation's ground is gone.
    `GETTING_STARTED.md` names only the event log's place, which does not
    move.

## Lines changed beyond strict need, ruled not grounds

- `packaging/INSTRUCTIONS.md:228-235`, on where the hold and the identities
  lie.
  - At 133911b the instructions named no place for them, so the ticket's
    scope for the instructions does not reach this paragraph.
  - It rests on REQ-INTERFACE-003, "what the framework does in a larger git
    repository that the workspace lies inside (REQ-FLOW-001)". REQ-FLOW-001's
    changed law keeps the hold and the identities in git's own directory.
    Inside a larger repository, that directory is the repository's.
  - It also rests on "what a run commits as the user's own change", which a
    cleaning no longer alters.
- `packaging/INSTRUCTIONS.md:226`, `:237-245` and `:253` replace main's lines
  226-228 and 236-238, which carried the words that go.
  - The refused answer (REQ-FLOW-006's law) replaces what the old text said
    an answer then does.
  - The last sentence, the ticket's accepted limit, says what a run then
    commits as the user's own change (REQ-INTERFACE-003). Without it, the
    paragraph would claim a stand-in where the run cannot know that a session
    worked.
- `design/DECISIONS.md:573` (D226, "The comparison").
  - The line has to change, for what `trespass` returns.
  - The same edit drops words about the ticket's checkout and a folder for
    each file, which were already untrue at 133911b. It adds nothing.
- `tests/script_agent.ts:212-217` and `:223`, which were lines 215-219 at
  133911b.
  - REQ-ALG-008's acceptance lines 9 and 10 need a first act, which runs a
    script once.
  - `first` and `do` share one helper, and `do` behaves as before. AGENTS.md
    says to state each thing in one place.

## Observations, not grounds

- No test drives the stand-in from a record that cannot be read, or from one
  that names a step the graph does not hold. No acceptance line asks for
  either. A tree git no longer holds is tested, in `changed_process`.
- D245, "For the PO", covers a change of release.
  - The new release does not read a record or a hold that an earlier release
    left under `.stdo-builder/local/`.
  - So a ruling awaited across the change is not asked again, and the next run
    commits by hand. No requirement covers an earlier release's record.
  - This workspace's active ticket is such a case: the build in use keeps its
    record there. Rule on or finish active tickets before installing the
    release this ticket builds.
- For a run whose log was started anew, `event_log_terms.ts` checks only that
  `new log started` is its first entry. CALCULUS section 8 says so.
- D245 claims that, with the notes put back, ten of "the file's twelve tests"
  fail. I did not run that. The file meant is `cleaned.scenario.test.ts`,
  which has twelve tests, but the sentence follows the one on
  `one_folder_cases`.
