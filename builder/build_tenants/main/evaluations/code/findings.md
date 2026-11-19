# Evaluation of the code: findings of the first use on itself

Subject: `build_tenants/typescript/src`, `scripts` and `packaging` as they
stand in the checkout over HEAD `67049aa`. The code is not committed. Seventeen
files differ from HEAD, with these blobs (`git hash-object`, nothing written):

- `packaging/INSTRUCTIONS.md` `be72389`
- `src/flows/`: `gather.ts` `478f3aa`, `question.ts` `e31c12c`, `run.ts`
  `7a15f45`, `setup.ts` `ecd39ad`, `show.ts` `ba484db`, `step.ts` `945c9a7`,
  `workspace.ts` `6433ad8`
- `src/graph/`: `terms.ts` `5c1b6a7`, `written.ts` `72e39ac`
- `src/kit/`: `supervised_child.ts` `5bcf5ee`, `three_way_merge.ts` `7d69ea8`
- `src/library/library.ts` `d360778`
- `src/services/`: `checks.ts` `23f6798`, `git.ts` `010ecdf`, `sessions.ts`
  `d0c735a`, `stand_in.ts` `c4fc1b7`

`scripts/` (tree `ee1edc9`) and `src/method/` are as at HEAD.

The meaning was tested against:

- `specification/requirements/` at HEAD, tree `cafc439`. For this ticket that
  means the new row of REQ-FLOW-001 and its new acceptance line, the new
  paragraph of REQ-FLOW-002 and its acceptance line, REQ-FLOW-006 step 3 and
  its first law, and the new paragraph of REQ-METHOD-005 and its two new
  acceptance lines.
- The design's D79, D80, D81 and D83.
- The intent's guard rails 3 to 6.
- The ticket's acceptance: "Each of 1, 2, 3 and 5 has a test that fails before
  its repair and passes after."

The code is judged as small work: does it cover items 1, 2, 3 and 5, and no
more? Item 4 is withdrawn and item 6 is the product owner's, so neither is
counted.

## Check of form

"The code names every requirement and no other" was run as my own `rg`
search, with the graph's pattern `REQ-(?!HELLO-|VERIFY-)[A-Z]+-[0-9]+`. The
requirements state 39 names. The code's three places name 38 of them and no
other. The one not named, REQ-ALG-013, is under "Deferred"
(`ALGORITHMS.md:293`). The search is mine, not the framework's run of the
check. This is a check of form, and the verdict does not rest on it.

## What was run

- `sh build_tenants/typescript/tests/run.sh` exited 0. `tsc --noEmit`
  passes. Vitest ran 33 files and 401 tests, and all passed. `compliance.mjs`
  checked 94 modules against 43 requirements and found no break. `git status`
  was the same before and after the run.
- The tests' evaluation ran the four new test files against `src` before the
  repair and found that each fails on its fault. The files are the same bytes
  at HEAD: `1ee1d94`, `90d3c7a`, `5aeb7ec` and `aa2b016`. This run shows that
  they now pass. So the ticket's acceptance holds for items 1, 2, 3 and 5.
- A probe of my own, run outside the checkout and then removed. It called
  `supervise` and the command sessions layer directly, with three kinds of
  child. A child that runs past its deadline gave
  `printed: "before-deadline\nerr-line\n"`, and the session gave the same text
  with "it ran longer than allowed". A child that exits 3 gave its output and
  its errors as one text. A command that is not there gave why it could not
  start. The case "stopped without returning" was not probed.

## Tested against the meaning

- **Item 1 (REQ-FLOW-002, D79). Met.** `setUp` asks git where the folder lies
  before it writes anything (`setup.ts:181-185`). If the folder is not there
  yet, it asks in the nearest folder on the path that is.
  - A folder below a repository's top is refused. So is a folder that is not
    there yet but lies inside a repository. The library then gives exit 2,
    with words that name the repository and say where the product may be set
    up (`library.ts:129`).
  - Only a folder in no repository is made a repository
    (`setup.ts:189`). Making the folder moved out of the library to after the
    decision. A refusal returns before any note, so it writes nothing and adds
    nothing to the log.
  - `topOf` (`three_way_merge.ts:77`) treats only "not a git repository" as
    no repository, and it reads that in English (`LC_ALL=C`). Any other
    refusal is `GitRefused`, so set-up makes no repository where git could not
    say.
  - S8 sets up over the top of an existing repository and passes.
- **Item 2 (REQ-FLOW-006 step 3, D80). Met.**
  - `answer` calls no `gather` and uses no `Checks`. It reads the record
    (`question.ts:113`) and the identities now, through `assetsNow`, which
    runs no check (`question.ts:117`).
  - It compares the two by C2 at the standing keys of every vector the answer
    is written for (`question.ts:123`). Where they differ, the answer is
    refused and nothing is written or committed. The workspace is right where
    the record and the workspace disagree (guard rail 3).
  - The answer is written on the identities now. The record is written again,
    with the answer added, by the same write-beside-and-rename as before
    (`question.ts:140`).
  - The `Given` it adds holds the same path that `gather` gives
    (`answerPath`). So after an answer, `show` reads what a gathering would
    give.
  - `answer_runs_no_check` shows that neither the refused answer nor the
    written one runs the tests' `run.sh`. This repairs F4 of the last
    evaluation.
- **Item 3 (REQ-FLOW-001, D81). Met.**
  - `step.ts:174-177` writes `end.printed` for every session, returned or
    failed, at `.stdo-builder/local/printed/<vector>.<kind>.txt`, before the
    log entry of its end. Each write replaces the last of that vector and
    kind.
  - For a session that could not start, `printed` is why
    (`sessions.ts`, `stand_in.ts`). C12 now reads the output as it comes, so
    a child cut off at its deadline keeps what it printed
    (`supervised_child.ts:74-83`). My probe confirms this.
  - `RunState.failed` holds each failed session's place once. It is used only
    in the words of each of the four endings (`library.ts:166`) and in no
    decision.
  - `session failed` in the log still gives the why alone (guard rail 6). The
    folder is ignored by git, so the text is in no history and no snapshot
    (guard rail 4).
  - The tests' F2 found no test for a returned session, for why a session
    could not start, for a session that ran over, or for keeping only the
    last. The code covers each of these, by my reading and my probe. The
    missing tests are still the tests' gap.
  - Guard rail 5: what an agent prints may quote the workspace. The ticket
    says item 3 rests on the reading of that rail that the user accepted at
    the first placing.
- **Item 5 (REQ-METHOD-005, D83). Met.**
  - `traced` gains an optional `others` (`terms.ts`, `written.ts`). A graph
    without it reads as before.
  - An entry that is not capital letters alone gives `cannot`. So does a
    declared family that the requirements have, found by the method's form of
    a name whatever the check's own pattern leaves out (`checks.ts:165-172`).
  - Names in `into` of a declared family are taken out before the comparison
    (`checks.ts:175`). The families are part of the memo's key.
  - Neither the method's graph nor `.stdo-builder/graph.json` was changed, as
    D83 says.
- **No more than the ticket asks. Met.** Each of the seventeen files serves
  one of the four items:
  - Item 1: `setup.ts`, `three_way_merge.ts`, `git.ts`, and `library.ts`'s
    set-up and `opened`.
  - Item 2: `question.ts`. `assetsNow` is split out of `gather.ts`, and
    `recordIn` and `keep` move from `show.ts` and `gather.ts` to
    `workspace.ts` so that the answer can use them.
  - Item 3: `step.ts`, `run.ts`, `sessions.ts`, `supervised_child.ts`,
    `stand_in.ts`, `workspace.ts`'s `printedPath`, and `library.ts`'s ending
    words.
  - Item 5: `checks.ts`, `terms.ts` and `written.ts`.
  - `INSTRUCTIONS.md` tells the user of items 1, 2 and 3.

  Nothing carries out item 4: `step.ts` gains only the write of what a session
  printed, and D38's order stands. Nothing carries out item 6.

## Findings

Severity is on the frame basis's scale. None is new. F4 of the last
evaluation is repaired by this ticket, through D80. The rest were read again
in the code as it now stands. Each still holds, is outside this ticket, and
does not block it.

- **F2. Severity 5. Carried.** A fault after take-up and before any step is
  logged without its ticket. `faultEnding`'s refused branch drops `at.ticket`
  (`run.ts:80`), so `logStep` passes the entry over (`stands.ts:54`).
- **F3. Severity 5. Carried.** When a run stops on a vector's first attempt,
  the record names no found file. The step writes `found/<v>.md` after its
  last gathering (`step.ts:297`), and `gather` sets `found` only where that
  file is already there (`gather.ts:147`).
- **F5. Severity 5. Carried.** A fault after the last step, in the merge for
  example, ends as stopped at that step's vector (`run.ts:76-81`). D75
  accepts this.
- **F6. Severity 5. Carried.** An active ticket with no record is shown only
  as active. D74 chooses this. Since D80, an answer on such a ticket is also
  refused until a run has gathered.
- **F7. Severity 5. Carried.** The library's `run` calls `opened` before the
  run flow (`library.ts:214-218`), outside D75's bound. `opened` now asks
  `topOf`, so a git refusal other than "not a git repository" there gives
  exit 4 with git's words, where it was "not set up" with exit 2. D79 says
  `opened` uses `topOf`.
- **F8. Severity 5. Carried.** The comment at `checks.ts:14-15` says the memo
  keeps a step's own time within REQ-PARAM-002. Item 2 removed the answer's
  runs of every check. A run's gathering still runs every vector's checks,
  and the memo is keyed on the root of the whole checkout. So any change in
  any step runs write-code's `sh run.sh` again. `tests/measure.mjs` was not
  run.

Count: none of severity 1 to 4, six of severity 5 (F2, F3, F5, F6, F7, F8),
all carried. No finding breaks a guard rail, and none is inside the ticket's
acceptance.

For the product owner (PO), and not findings of the code:

- `.stdo-builder/graph.json` can declare `others: ["HELLO"]` only once an
  installed release reads it (D83). Until then the `HELLO-` lookahead stays.
  D83's question on REQ-VERIFY in the code's check is still open.
- D79: a folder below another repository's top is refused even where that
  repository ignores it.
