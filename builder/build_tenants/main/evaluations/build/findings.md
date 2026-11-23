# Build evaluation: what changed while a session worked

Verdict: yes.

Ticket: `261124-001024-40f8-what-changed-while-a`.

## What was judged, and against what

- The subject is the design, the tests and the code in this folder: `39dd33f`,
  which holds the same subject as `b92b2e1`, with the rework left uncommitted
  in 11 files (161 lines added, 33 removed).
- Every line changed since main's accepted content (`52261ba`) is in scope:
  48 files, 2,298 lines added and 434 removed. No file is untracked.
- The meaning was tested against the requirements as they stand:
  - chiefly REQ-FLOW-007's entry for a run cut off and its acceptance on S2
    and S14 (`specification/requirements/FLOWS.md:696-700`, `:746-749`);
  - REQ-FLOW-003 step 1 and its law on a run cut off (`:246-265`, `:297-303`).
- It was also tested against the ticket's rule and the user's ruling on
  `4c1d4d93`.
- The evidence:
  - read in full: the rework;
  - read by their changed lines since `52261ba`:
    - `design/CALCULUS.md`;
    - `tests/s14.scenario.test.ts` and `tests/s14_shell.scenario.test.ts`;
  - read in their place:
    - `src/flows/run.ts:150-305` (`build` and the start of a run);
    - `src/flows/question.ts:248-267` (the answer's hold);
    - `src/kit/exclusive_hold.ts:1-184`;
    - `src/kit/calculus.ts:82-89`;
    - D215, D221, D227 "At the start of a run" and D232
      (`design/DECISIONS.md:549-605`);
  - read by their names: the tests that carry each of the ten bug items and
    the ruling's three corrections:
    - `s14.scenario` case 11 (C-1);
    - `changed_process.scenario` (C-2, C-3, G-3, G-4, G-16, R-13, C-18);
    - `trespass.scenario` (C-2, C-18);
    - `changed_refs.scenario` (G-9 in a repository of its own, R-12, and the
      cut at twenty);
    - `scale_repository.scenario` (15,000 files, 7,500 paths, under 3
      seconds);
  - one full run of `run.sh`.
- Not read again: the other changed lines of the 48 files. The last
  evaluation read them and found no ground beyond the one closed below. Here
  they are covered only by the checks of form and by the tests.

## Checks of form

These check names and exit codes, not meaning.

- The design names every requirement and no other: yes.
  - The requirements state 46 names.
  - Four sections say `Deferred`: REQ-ALG-013, REQ-FLOW-009,
    REQ-INTERFACE-002 and REQ-INTERFACE-005.
  - The other 42 are named, and none is extra.
- The tests name every requirement and no other: yes. The same 42 are named,
  and none is extra.
- The code names every requirement and no other: yes. With the REQ-VERIFY
  family left out, 38 are required. All are named, and none is extra.
- The tests pass: yes. `run.sh` exited 0.
  - The type check passed.
  - 65 test files, with 838 tests, passed. Then the scale file passed alone,
    with 2 tests.
  - Compliance reported no break: 131 modules, 46 requirements.
  - That is 840 tests in all: the 836 of the last evaluation and the 4 new
    ones.
- The run left nothing git does not ignore. Before and after it, the folder
  held the same 11 changed files and no untracked one.

## The last evaluation's ground: closed

### A run cut off was not logged where the next run waited for the ruling

- The start of a run now notes `run cut off` (`src/flows/run.ts:246-253`,
  used at `:283`).
  - It comes after the session's processes are ended (`:219-239`) and after
    the run says what it cannot tell (`:242-245`). It comes before the run
    compares (`:256-272`). So the entry is logged whether the run then waits,
    is refused or goes on.
  - It is noted for each active ticket whose hold a cut-off run left, whether
    or not a process was still alive. That closes the case the last findings
    read at the old `:229-231`.
  - The run then takes that hold and lets it go. So `build` (`:180-184`) and
    later runs note it no second time.
- The answer no longer frees a hold a cut-off run left. It lets go as it
  found it (`src/flows/question.ts:267`; `keeping`,
  `src/kit/exclusive_hold.ts:133-183`).
  - So where the user rules before any run, as `show` lets them, the next run
    still finds the hold left.
  - That run notes the cut-off and says what it cannot tell among the
    branches, tags and stash (REQ-FLOW-003 step 1).
  - `held` (K8, `src/kit/calculus.ts:88-89`) only forwards to the service's
    `holding`. So the answer changed only in how it lets go.
- The design says the same:
  - D232 (`design/DECISIONS.md:601-605`) and D215's line (`:553`);
  - D227 "At the start of a run" (`:582`);
  - in `design/CALCULUS.md`: the term `run'` (`:175`), `build` (`:192`),
    `answer` (`:289`), the S2 row (`:417`) and the grammar (`:471`).
- The tests that carry it:
  - a run that waits: case 7 (`tests/s14.scenario.test.ts:138`) and case 11
    (`:165`). The entry comes right after `session processes ended` and
    before `user asked`.
  - noted once: a further case runs on through a second run and the user's
    yes (`:175-205`). The log holds one entry, added by the run after the
    kill.
  - the answer before any run, with no process alive at the next run:
    `:207-227`.
  - the shell: case 10, its third and fourth runs
    (`tests/s14_shell.scenario.test.ts:147`, `:157-158`).
  - the hold kept: `tests/kit_effects.test.ts:280-292`.
  - the order the log's grammar allows: `tests/event_log.test.ts:158-169`
    and `tests/event_log_terms.ts:98-99`.
  - S2: `tests/s2.scenario.test.ts:81-89`, unchanged. It holds one entry,
    after the kill.
- By reading, each new assertion fails on the code at `b92b2e1`. There the
  start of a run noted no cut-off, and the answer let the hold go free. They
  were not run there.
- The two assertions of main that the last findings named as dropped are
  back, in a stronger form (`tests/s14.scenario.test.ts:138`,
  `tests/s14_shell.scenario.test.ts:147`).

## Lines changed that the work does not need

None was found in the lines this session read.

- The rework changes `src/kit/exclusive_hold.ts` and `src/services/hold.ts`.
  The ticket's list of code does not name either file. Both changes are
  needed: the last findings named the answer's release of the hold as the
  reason no later run found it left (`src/kit/exclusive_hold.ts:131-147`,
  `:150-153`, as they were).
- `src/flows/question.ts:22` drops the import of `held`, which the answer no
  longer uses.
- D215's line (`design/DECISIONS.md:553`) said the cut-off is noted later, in
  `build`. D232 made that false.
- `tests/run.sh` runs the scale test alone, after the other tests (D228).
  This is needed for the reasons the last findings gave: REQ-PARAM-002
  counts the framework's own time, and the script still runs every test.
- D225 and `src/kit/supervised_child.ts` are unchanged since `52261ba`, as
  the ticket says they stand.

## Observation, not a ground

- D221 (`design/DECISIONS.md:559`) is unchanged since main. It says that once
  no process is alive, the next run notes the cut-off "and goes on". That run
  may now wait for the ruling (D227), and D232 says where the entry is noted.
