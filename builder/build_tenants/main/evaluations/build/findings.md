# Findings: judge-build on ticket 261124-055459-1851

Verdict: **yes**.

Judged: the design, tests and code the packet names, as they stand in this
folder (12f4610 with the five files changed since and the new folder
`tests/fixtures/stand-in/s1-name/`), against `specification/requirements` as
they now stand, the ticket and its rulings, and the packet's rules. The method
was not read.

## Checks

- Of form only: the design, the tests and the code each name every `REQ-`
  name the requirements state, but for the six of 46 whose sections say
  Deferred, and none other (HELLO left out). Yes, yes and yes.
- The tests pass: yes. `sh build_tenants/typescript/tests/run.sh`, run once in
  this folder, exited 0 in 8 minutes: the compiler; 760 tests in 61 files;
  then 105 in the 8 files that cut a release; then the scale test's 2; then
  the compliance check, no break. The run left this folder as it found it.

## The earlier findings

The earlier findings are those of the evaluation at 79fab59:
`git show 79fab59:build_tenants/main/evaluations/build/findings.md`. Their
numbers are kept here.

6. The guide's answers and the walk's questions: fixed. Tested against
   REQ-INTERFACE-003, "It gives the exact commands and what the product
   printed".
   - The walk now keeps how each command ended (`scripts/guide.mjs:90-131`).
     A command that ends other than 0 stands only as the last of its block,
     followed by a block that gives a line it printed. Any other refusal
     fails step 4, which names the command and its line
     (`scripts/release.mjs:334`).
   - So the answers each part gives must equal the questions its walk asks.
     One answer too many is refused, and the cut fails. One too few leaves a
     question open. For the second ticket, the line of the work done, now
     given at `packaging/GETTING_STARTED.md:140-142`, is then not printed. For
     the change by hand, the refusal at line 188 is then not printed.
   - The second ticket's sessions use S1's fixtures with
     `tests/fixtures/stand-in/s1-name` laid over them. They add `--name` to the
     product, its requirements and its build (D236), so the walk asks three
     questions.
   - These fixtures are not bent to fit the code. A ticket that adds `--name`
     changes the requirements, and S1's fixtures alone wrote the old ones
     back. The walk over them gives the session counts the real run recorded
     (below).
   - `tests/cut_fails.test.ts:85-105` gives one answer too many. The cut
     fails at step 4 and names line 138 and the refusal. The test passed.
   - I cut a release from this folder: 9.9.9-judge.2, into the ignored
     `release/`, removed after. It ended with 0, having run the guide's 28
     commands. I then walked its guide again, logging each command's code and
     its last line:
     - the first ticket asked three questions, then ended done at line 98;
     - the second asked three (induct, specification, build), then ended done
       at line 137;
     - the change by hand asked three (intent, product, requirements), then
       ended done at line 172;
     - line 182 alone ended with 2, "nothing to build", as the page gives.
   - `show` then gave 4, 4 and 2 sessions, the counts the page states. The
     change by hand left the design, the tests and the code as they were.
8. Fixed by the same change. The block of the work done resets what was
   printed, so the block at lines 158-160 is checked against what lines
   154-155 printed, and nothing earlier.

## What holds

Tested against REQ-INTERFACE-003, 004 and 005 and the ticket's bug items, by
the run above and by the cut I ran.

- My cut's download, read with Python's `tarfile`: 964 members. Each is a
  plain file with owner 0 and no names, and none is a side file. They are
  exactly the manifest's files and the manifest. Each file but the manifest
  has the sha256 the manifest gives it.
- The bundle's manifest gives profile `stdo-builder.release-bundle/1`, the
  product and the version. It names two parts, each with its manifest's
  sha256: `stdo-builder 9.9.9-judge.2` and `stdo://releases/v3.1.0-rc.3/`
  (`2b3a7391…`).
- The bundle's note puts Builder's own files and the standards under the
  Apache License 2.0, and names each shipped library with its own licence
  (five, MIT). It names as put off exactly the six requirements whose
  sections say Deferred.
- The rest stands as the earlier findings give it. The lines judged there
  have not changed.
- Earlier finding 7 still stands as a reading, not a ground. D233 reads the
  ticket's "a store of its own through STDO_STORE where it installs
  standards" as applying only to a test that installs a release other than
  the one in the tests' store. Every other cut uses the default store, where
  step 2 resolves v3.1.0-rc.3. The user may rule otherwise.

## Lines changed

Since the last judgment the branch changed these:

- D236 in `design/DECISIONS.md`;
- `packaging/GETTING_STARTED.md:140-143`;
- `scripts/guide.mjs`;
- `scripts/release.mjs:99-101` and `:334-335`;
- `tests/cut_fails.test.ts`;
- the new folder `tests/fixtures/stand-in/s1-name/`.

Each line is required by finding 6 or by the ticket's rule for the guide:

- the line numbers in `guide.mjs` name the refused command's line;
- the fixture sets give the second ticket its build;
- the rest is the refusal check, its test and its design.

No line changed from b1f9676 is a ground for no.

## Not judged

- Whether each section of the method that is cited says what is cited.
  - The only sections a brief names are the graph's three for
    induct-ticket. `tests/method.test.ts` (REQ-METHOD-002) finds each heading
    in the installed v3.1.0-rc.3, and it passed.
  - `packaging/INSTRUCTIONS.md` names no section of the method.
  - Reading what a section says needs the method, which the packet says not
    to read. No acceptance line asks more than that the sections are there.
- How many questions a live agent's second ticket asks. The walk judged here
  is the stand-in's.
