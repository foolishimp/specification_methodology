# Findings: judge-build on ticket 261124-220448-c7ab, third evaluation

Verdict: **yes**. The second evaluation's one ground is met, and nothing else
has changed since it. Paths are from `build_tenants/typescript/` unless they
start with `specification/`.

## What was judged, and against what

- **Subject.** The design, tests and code as they stand in this folder:
  - HEAD d99c9d4. Its trees for the design, tests, `src`, `scripts` and
    `packaging` are the ones the second evaluation judged (54304ee).
  - One change not committed: `design/DECISIONS.md:477`.

  I read the whole change since 6728622, not only that line.
- **Against.**
  - `specification/requirements` as they stand, which are the ones the user
    accepted at f8c0720;
  - the ticket and its rulings;
  - the packet's rules.
- **Not read:** the method, the installation, the graph, the registry, the
  settings, the event log, what sessions printed, the working packets and what
  the checks found.

## The second evaluation's ground

- **`design/DECISIONS.md:477`, D206's italic pointer.** It no longer gives
  main taken in to D253.
  - Every subject it now gives is one D253 carries (`:702-705`):
    - git's version and `ps` (items 1 and 1b);
    - the processes the framework does not find (item 3);
    - the one merge a run completes (item 6);
    - a new release (item 7);
    - the files git ignores (item 8).
  - The change removes words from one line and adds none. It is the smaller
    fix the findings named.

## Checks

- **The requirement names: a check of form only.**
  - The requirements state 46 names, with HELLO left out.
  - Six sections say Deferred: REQ-ALG-013, REQ-FLOW-009, REQ-INTERFACE-001,
    REQ-INTERFACE-002, REQ-VERIFY-002 and REQ-VERIFY-003.
  - The design, the tests and the code each name all 40 of the others, and no
    name the requirements do not state. Yes, yes and yes.
- **The tests pass: yes.** I ran `sh build_tenants/typescript/tests/run.sh`
  once in this folder, and it exited with 0. It ran:
  - the typecheck;
  - 68 files with 854 tests;
  - the 8 files that cut a release, with 107 tests;
  - the scale test, with 2 tests;
  - compliance: 143 modules checked against 17 entries, 6 helpers and 46
    requirements, with no break.
- **The run changed nothing.** These were the same before the run and after
  it: `git status` with untracked files, HEAD, the refs, the stash, the
  working trees, the diff and the index.

## Results, read against the requirements

Only D206's pointer has changed since the second evaluation. I read the
whole change against the requirements again, and agree with that
evaluation's reading:

- **Design.** It says how each requirement the ticket changed is met, and
  names each one:
  - D248 (`design/DECISIONS.md:687`) for git's version;
  - D249 (`:691`) for the table of processes;
  - D250 (`:696`) for the take-in;
  - D251 (`:700`) for the exit with 2;
  - D252 (`:701`) for the install;
  - D253 (`:702`) for the pages;
  - D254 (`:706`) for the packet;
  - in CALCULUS, `gitOld`, `open`, `set-up`, `run'`, `take-in` and `answer`;
  - the parameter row in COMPUTATIONAL_ALGORITHMS.

  D201's note for the PO (`:442`) gives 2.38 for every product. D245 is not
  changed.
- **Tests.** They are written from the acceptance lines, and drive the
  product through its command line or the bundle's install. Each names the
  requirements it tests.
  - `git_version` uses the ticket's stand-in. It covers the seven commands
    and set-up of a folder not yet there.
  - `no_ps` covers REQ-FLOW-003's acceptance line.
  - `s14_not_over` covers `ps` failing when the session would be over.
  - `take_in_in_the_way` covers the three cases of REQ-FLOW-008's acceptance
    line, and one case outside the folder.
  - `usage` covers item 4's three cases.
  - `bundle` covers item 5.
  - `cases/brief.json` covers REQ-ALG-007.
- **The tests fail on 3.2.1-rc.4.** I reasoned this from the source at
  6728622 and did not run it. That source:
  - reads no version;
  - reads no table before the first session;
  - lets `read-tree -m -u` write over ignored files;
  - ends a parser failure with 1;
  - has the bundle's install end a failed `mkdir` with 6;
  - has the cut-off ask the user to end processes it does not name.
- **Code.** It does what D248 to D254 say, and names the requirements it
  carries out. On a test build, `--help` and `--version` end with 0 and a
  command it does not know ends with 2, as D251 says.
- **Pages.**
  - Each page names git's version once (`packaging/INSTALL.md:9`,
    `packaging/INSTRUCTIONS.md:17`) and names `ps` with procps.
  - The words for items 2, 3, 6, 7 and 8 are where the ticket asks, in
    `packaging/INSTRUCTIONS.md`:
    - item 2 at `:91-94`;
    - item 3 at `:184-191`;
    - item 6 at `:98-102`;
    - item 7 at `:361-365`;
    - item 8 at `:216-223` and `:263-266`.
  - The pages the cut writes point to `builder/INSTALL.md` for what is needed.

## Lines changed beyond strict need, ruled not grounds

The earlier evaluations ruled each of these lines not a ground. I judged each
again, and agree:

- `src/library/library.ts:260`;
- `src/programs/cli.ts:8-9`;
- `design/DECISIONS.md:442`, the closing clause;
- `packaging/INSTRUCTIONS.md:79` and `:171-178`;
- `packaging/INSTALL.md:7-13` and `:42-44`;
- the clauses on what `ps` does and that a clean machine may lack it
  (`packaging/INSTALL.md:10-11`, `packaging/INSTRUCTIONS.md:18-19`).

## Observations, not grounds

- **`ps` failing partway through the start of a run.**
  - The ending is then `alive`. Its words carry the one sentence and name no
    process.
  - But they still tell the user to end the processes
    (`src/library/library.ts:263`).
  - REQ-FLOW-001's words hold, and no test reaches this case.
- **An unreachable branch.** In `src/kit/supervised_child.ts:479`, the branch
  for a failure to read the table cannot be taken: `unplaced` reads no table.
- **D250's words and CALCULUS.**
  - D250 (`design/DECISIONS.md:698`) ties the refusal to a session of the
    ticket.
  - CALCULUS (`design/CALCULUS.md:226`) and the code tie it to a session of
    the run, as REQ-FLOW-008 does.
- **Item 2's words on the page.** No decision names them. The bullet on the
  instructions in D201 covers that section of the page, and D250 covers the
  refusal.
- **Item 8's pointer.** On cleaning, the page points to the cost under "One
  folder, a branch for each ticket" rather than saying it beside the
  sentence. The accepted REQ-FLOW-001 points the same way.
