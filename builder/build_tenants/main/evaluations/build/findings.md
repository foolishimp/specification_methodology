# Build evaluation: a session is over when the framework has ended it

Verdict: yes.

Ticket: `261123-185201-a149-a-session-is-over`.

## What was judged, and against what

The subject is the design, the tests and the code as they stand in this
folder. That is `HEAD` `90d31a5`, whose `build_tenants/typescript` is the
content the last evaluation said no to (`git diff 89e7d3c HEAD --
build_tenants/typescript` is empty), plus uncommitted changes to 14 files and
two files git does not yet hold: `tests/s14_shell.scenario.test.ts` and
`tests/s14_shell_time.scenario.test.ts`.

The meaning was tested against:

- the requirements, tree `3f7bbde0`, which has not changed since the last
  evaluation: REQ-FLOW-001, -003, -005, -006 and -007, and scenario S14;
- the ticket: its rule, its bug items, its triage, and the direction given
  after the third evaluation, which governs where it differs from the rule.

The requirements have not changed and the build has, so a gap can open only in
what the build changed. This session read every changed line against those
requirements and against each of the last evaluation's five grounds.

## Checks of form

These check names and exit codes, not meaning.

- The design, the tests and the code each name every requirement and no
  other: yes. The requirements state 46 names. Four are Deferred:
  REQ-ALG-013, REQ-FLOW-009, REQ-INTERFACE-002 and REQ-INTERFACE-005. HELLO
  is left out, and VERIFY too for the code. None is missing and none is extra.
- The tests pass: yes. `sh build_tenants/typescript/tests/run.sh` exited with 0
  after 335 s: the typecheck, then 63 test files with 786 tests, all passed.
  The last evaluation's run had 61 files and 778 tests. The two new files add
  six tests and `marks.test.ts` adds two, so both new files ran. Compliance
  checked 127 modules and found no break. `git status --porcelain --ignored`
  was the same before and after. No process of the test scripts was left
  alive: none running `further.zsh`, `agent.mjs`, `agent.zsh`, `reexec.cjs`,
  `survivor.cjs` or `inner.cjs`.

## The last evaluation's grounds, as the build now stands

### 1. A process is known by its parent, its group and its mark, and stays known: met

REQ-FLOW-001 (`FLOWS.md:31`–`49`).

- **The agent's own process.** A session's agent is started as the leader of
  a session of processes of its own (`supervised_child.ts:533`). Its start is
  read at once (`:551`–`553`). Its number and start are the first process the
  framework knows, and its number is the first group (`knownFrom`, `:212`–`215`;
  `:556`). This holds whether or not the table shows the agent's environment.
- **The group.** The reading now gives `pgid` (`:132`, `:143`). `place` knows a
  process by its group: a group that a known process is in or led, while some
  process is in it. It never takes the group of the framework's own process
  or of a process it was started from (`:242`–`275`).
- **Known until ended.** `endMarked` keeps what it knows across every reading.
  Each round it signals every known process alive by number and start
  (`:419`, `:425`–`430`), and it sends the kill signal to any that outlive the
  grace (`:431`–`439`). It counts a process only when no reading has it by
  number and start (`:413`–`416`). A process that loses its parent while it is
  being ended is still ended.
- Design: D222 (`DECISIONS.md:560`) and D213 (`:545`).
- Tests:
  - `marks.test.ts:124`: an agent that is a shell is known only from its
    start, and its further shell by its parent.
  - `marks.test.ts:138`: a shell that ignores the terminate signal and loses
    its parent while being ended is still ended.
  - `marks.test.ts:151`: a shell is known by the group the agent led, and the
    group of the test's own process is never taken.
  - `s14_shell.scenario.test.ts:51`, `:67`, `:89` and `:147`.

### 2. A process the framework cannot place is looked for and named: met

REQ-FLOW-001 (`FLOWS.md:51`–`58`), REQ-FLOW-003 step 1, REQ-FLOW-005 and
REQ-FLOW-006.

- `unplaced` (`supervised_child.ts:340`–`360`) applies the requirement's five
  tests: started no earlier than the session, no parent alive, of the session
  in none of the three ways, no environment shown, and current folder in the
  session's folder.
- It reads current folders only for processes that pass the other four tests:
  on macOS with `lsof`, on Linux from `/proc` (`:303`–`326`).
- It looks in three places:
  - at the session's end (`:445`);
  - at the start of a run where a cut-off run left its hold, from the start
    the hold's file names (`run.ts:215`; `exclusive_hold.ts`, `left`);
  - in the answer (`question.ts:199`–`204`).
- It ends no such process. It names each one by number, start and command
  (`supervised_child.ts:363`).
- D212's limit is now REQ-FLOW-001's (`DECISIONS.md:544`). D223 (`:561`) says
  how the current folder is read on macOS and on Linux.
- Tests:
  - S14 case 10 (`s14_shell.scenario.test.ts:104`). The run is cut off. It
    names the shell by its number, its start and `/bin/zsh` with its script,
    says it cannot place it, and tells the user what to do. Nothing follows
    `session started` in the log, and the branch stays on the session's
    commit. A second run and an answer are each refused, and each names the
    shell. Once the user ends the shell, a run notes `run cut off` and
    starts a session.
  - `marks.test.ts:175`: a shell in the session's folder is named. One
    elsewhere, or started before the session, is not.
  - `marks.test.ts:202` and `s14_not_over.scenario.test.ts:159`.

### 3. A known process alive with the hold free is ended: met

REQ-FLOW-003 step 1 (`FLOWS.md:218`–`224`).

- At the start of a run, where the hold is free and a known process is alive,
  the run ends every process it knows. It notes how many and goes on. It is
  refused only where one is still alive afterwards, or, after a cut-off run,
  where it finds one it cannot place (`run.ts:215`–`223`). Where the table
  cannot be read, it ends nothing and is refused (`:218`).
- A process the reading cannot tell by its mark no longer stops the ending.
  After its readings the framework takes the last one (`supervised_child.ts:284`–`289`)
  and still ends every process it knows. This follows the direction: "the
  ones it knows it still ends".
- Design: `CALCULUS.md:164`–`172`, D215 (`DECISIONS.md:549`) and D224 (`:562`).
  The instructions say the same (`INSTRUCTIONS.md:140`–`162`).
- Test: `s14_not_over.scenario.test.ts:133`. The answer is refused and names
  the process. The next run ends it, logs `session processes ended` with 1
  as its second entry, and starts a session.

### 4. The words of a session that is not over say what the user can do: met

REQ-FLOW-005 (`FLOWS.md:460`–`461`).

- At the session's end: "End each process named here, then start a run again"
  (`step.ts:322`). The tests check it (`s14_shell.scenario.test.ts:104`,
  `s14_not_over.scenario.test.ts:60`).
- The run's refusal says "End them, then start a run again"
  (`library.ts:239`).
- The answer's refusal says "End each of them, then answer"
  (`question.ts:191`–`197`).

### 5. The tests of S14 cases 8 to 10, with a shell: met

SCENARIOS.md S14 (`:183`–`216`).

- The script's `shell-` cases start `/bin/zsh` as the further process. The
  shell takes no notice of the terminate signal and writes into the checkout
  (`script_agent.ts`). It runs in a session of its own for case 8, in the
  script's own group for case 9, and in a session of its own in the checkout
  for case 10.
- Case 8 as case 1 is `s14_shell_time.scenario.test.ts:49`; as case 4,
  `s14_shell.scenario.test.ts:51`; as case 7, `:67`. Case 9 is `:89` and
  case 10 is `:104`. Each checks that no process of the session is alive when
  the framework goes on. It also checks that the last line written in the
  checkout is no later than the entry of processes ended, and that the count
  is in the log.
- Each waits within a bound (`until`). None judges after a fixed pause.
- The design names these tests (D220, `DECISIONS.md:558`, and its list of
  tests, `:563`).

## Read and not a ground

- `CALCULUS.md:275`, the answer's term, reads "the live processes of the
  ticket's sessions" and is refused unless there are none "and the framework
  can tell". The term does not spell out the search for a process the
  framework cannot place. REQ-FLOW-001 says of such a process that the
  framework "cannot tell whether it is of the session", so the term agrees
  with REQ-FLOW-006. D223 and D224 state the answer's search.
- `library.ts:238` asks the user, for `cannot tell`, to "end the processes it
  names where they are of a session on the ticket". That refusal now comes
  only where the process table or the current folders cannot be read. The
  words still say what the user can do.
- `marks.test.ts` lost its tests holding "cannot tell" for a process that
  starts a new program again and again. The file is not on main. The tests
  that replace them hold "cannot place" under the amended REQ-FLOW-001.
- Tests that expect exit code 1 for a run cut off where its session is not
  over: no requirement gives that code.
- Linux is not tested, as D212 and D223 say.

## Lines unchanged from main

Since main's accepted content (`9c38209`), the branch changes 34 files git
holds and adds two it does not yet hold. The last evaluation read every changed
line of 15 of those files, and the others where its findings cite them. Its
verdict was no, so no yes covers any of those lines.

This session read every line changed since `9c38209`:

- `git diff HEAD` over the 14 files, and the two new files;
- the changes from `9c38209` to `HEAD` in the files the last evaluation did
  not read in full;
- in `DECISIONS.md`, the changes outside D212 to D224 as well.

`git diff -w` gives the same count as `git diff` for every file, so no change
is whitespace alone.

What the changes before this round carry:

- the hold that names its process and its start (G-13);
- the signals and the refusal inside a session (G-3);
- a file for each session's print (C-13);
- failures in a row broken by a return (C-11);
- S2 with a session that is a process of its own;
- S14 cases 1 to 7;
- the design's pointers from D32, D38, D41, D50, D67, D81, D205, D210 and E2
  to the ticket's decisions.

Each line changed in this round carries the direction:

- the three ways and the agent's own process;
- known until ended;
- the search for a process the framework cannot place, and its naming;
- ending the known processes where the hold is free;
- the words of a session that is not over;
- the tests of S14 cases 8 to 10 and of each way;
- the design and instructions that state these.

`startKey` (`supervised_child.ts:188`–`192`) replaces the key C11 had of its
own, and adds a check of the year. That key now also sets the start a process
the framework cannot place is measured from (D223), taken from the hold's
text in `left`. So a text that is not a time gives no key, and the time the
file was written is used. The work needs that.

No line was found that neither the ticket's work nor the last findings
require. No part the ticket does not ask for was found.
