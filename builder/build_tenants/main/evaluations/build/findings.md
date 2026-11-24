# Findings: judge-build on ticket 261125-043021-2fed

Verdict: **yes**. I judged the design, tests and code against the
requirements as they now stand. They are what the six results say they must
be, and the ticket's work requires every line the branch changed.

Paths are from `build_tenants/typescript/` unless they start with
`specification/`.

## What was judged, and against what

- **Subject.** The lines the branch changed from main's 7342276, whose
  design, tests, `src` and `packaging` trees are the ones last said yes to.
  That is 14 files changed and not committed, and
  `tests/committed_outside.scenario.test.ts`, which is new. `scripts/` is
  unchanged.
- **Against.**
  - `specification/requirements` as accepted at c1ef68b. That acceptance
    changed REQ-FLOW-001, REQ-FLOW-003 ending 1, REQ-FLOW-005 step 3,
    REQ-FLOW-008 step 2 and its laws, REQ-PARAM-001, REQ-ALG-007,
    REQ-INTERFACE-003 and S13.
  - The ticket's items, scope and rulings, and the packet's rules.
- **Not read:** the method, the installation, the graph, the registry, the
  settings, the event log, what sessions printed, the working packets and
  what the checks found.

## Checks of form

- **Naming.** I ran the three naming checks with a script of my own, built
  from the declared pattern. Sections that say `Deferred`, and the HELLO
  family, are left out. The design, the tests and the code each name every
  stated requirement that is not deferred, and none that is not stated. This
  is a check of form only.
- **The tests.** `sh build_tenants/typescript/tests/run.sh`, run in this
  folder, exited 0 after 615 s:
  - the typecheck passed;
  - 70 files, 882 tests passed;
  - the release cuts passed: 8 files, 108 tests;
  - the scale test passed;
  - compliance found no break.

  All 78 test files ran, the new one among them. The run left git's status,
  refs, stash and working trees as they were.

## Meaning, by the ticket's items

1. **After a session (REQ-FLOW-001, REQ-FLOW-005 step 3, REQ-PARAM-001).**
   - **Code.**
     - `noteNow` compares the commit the folder was on at the session's start
       with the one it is on after (`src/flows/changed.ts:411-416`, `:433-436`).
     - The comparison is one `diff-tree --no-renames --name-status`
       (`src/kit/three_way_merge.ts:592-605`). It reads trees and no file.
     - `notedWords` (`src/flows/changed.ts:480-496`) gives a sentence of its
       own. It names each file as added, changed or removed, and says the
       three things the requirement asks: it may have been the session or the
       user, none of it holds the ticket, and the merge takes it into the
       branch the ticket left.
     - Where either commit is not known, or git refuses, the sentence says
       instead that the run cannot tell.
     - At most 20 are named, counted apart from what changed.
     - A file the user only commits is now named as committed, and not among
       what changed.
   - **Tests.**
     - `tests/committed_outside.scenario.test.ts:142-184` covers five cases:
       - the measured case, a session that gives `git add -A` and
         `git commit`;
       - a session that writes `apps/made.txt` outside the folder and commits
         it, named as added;
       - no commit outside the folder, and so no sentence;
       - a branch with no commit, where the run says it cannot tell;
       - 25 files committed, of which 20 are named, with how many there are,
         apart from the tag.
     - `tests/changed_refs.scenario.test.ts:194-203` covers the law S13
       changes.
2. **At the merge (REQ-FLOW-003 ending 1, REQ-FLOW-008 step 2).**
   - **Code.**
     - `mergeIntoMain` reads main's tip after the ticket moves to the done
       lane and before `mergeInto`.
     - It compares that tip with the merge's commit
       (`src/flows/merge.ts:157-175`), and not with the sessions' notes.
     - `endingWords` (`src/library/library.ts:214-223`) adds one line. It adds
       none where nothing was taken in, or at the top of a repository.
   - **Tests.**
     - `tests/committed_outside.scenario.test.ts:186-212` covers three cases:
       - the files the sessions committed, and `w.txt`, which the user
         committed between two runs with no session at work;
       - a ticket that committed nothing outside the folder, which names none;
       - a product at the top of a repository, whose words are as they were.
     - `tests/changed_refs.scenario.test.ts:223-233` covers the merge in S13.
3. **The packet (REQ-ALG-007).**
   - **Code.** `Basis.inside` is set where the folder lies below the top
     (`src/flows/step.ts:241`). It adds the one sentence under Actor And
     Authority (`src/algorithms/brief.ts:455-457`, `:476`, `:504`). Every
     working packet holds it, the induction's among them, and so does every
     evaluating packet.
   - **Tests.** `tests/cases/brief.json`, acceptance 13, and
     `tests/committed_outside.scenario.test.ts:214-222`. Each checks a packet
     inside a larger repository and one at the top.
4. **The instructions (REQ-INTERFACE-003).** `packaging/INSTRUCTIONS.md`
   says all three things in both places the requirement names:
   - `:88-95`, under "Inside a larger git repository";
   - `:303-314`, after what a run notes.

   `INSTALL.md` does not speak of a larger repository. `GETTING_STARTED.md`
   is unchanged: its run commits nothing outside the folder, so its done line
   is still printed. The cuts that walk it passed.
5. **What stands.**
   - The run asks no ruling on a committed file, and a test asserts it.
   - Trespass, `show` and the event log are unchanged.
   - The note stays in the run's memory.
   - The framework's own commits are unchanged.

**S13.**
- `changed_refs` asserts the new end: `d.txt` is named as committed and as
  taken in, and main holds it as the user committed it.
- `setup_inside_repository` asserts the files committed on the ticket's branch
  are named, and the one main held already is not.

**Design.**
- D256 (`design/DECISIONS.md:721-733`) names each changed requirement. It
  says how each is met: the comparison, after a session, at the merge, the
  bound, the packet, the pages and the tests.
- It states the cost. A session's comparison runs one `diff-tree`, and only
  where the commit moved; the merge runs one more. That stays within
  REQ-PARAM-002.
- D201, D228, D240, D243, D253 and D254 point to D256.
- In `design/CALCULUS.md`, the `round` and `session` terms now say what is
  named (`:244`, `:298-299`, `:306`).

**Fails on 3.2.1-rc.6.** I did not run rc.6 here; the ticket's ruling
forbids commits in this folder, and a checkout would change it. The
evidence is this:
- The ticket measured rc.6 on 25 November 2026: what was committed outside
  the folder "is named at neither", after a session or at the merge.
- The packet's sentence first enters REQ-ALG-007 with this ticket.
- Main's code, which is later than rc.6, supports both: `notedWords` has no
  "were committed" sentence, `endingWords` has no "merge took" line, and
  `lines` has no `repository` line.

So each new positive assertion fails on rc.6.

## Lines changed, against the unchanged rule

I found no changed line that the ticket's work does not require. These lines
needed a judgement:

- **`tests/setup_inside_repository.scenario.test.ts:15-18, 28-30, 37,
  189-196, 329-332`.**
  - The ticket says this file passes "as they do", and it does: no line of
    its drive and no existing assertion changed.
  - Each kind of added line rests on its own authority:
    - `:189-196` assert S13's changed end, beside the assertion of that
      clause's first half the file already holds (`:180-187`). S13, as it
      now stands, requires them.
    - `:329-332` assert REQ-FLOW-008 step 2, which is ticket item 2, at the
      merge the file's second repository makes, in a block labelled S13.
      S13's clause on what the merge brought in did not change; the
      requirement and the item require these lines.
  - `:15-18`, `:28-30` and `:37` describe those lines and name the
    requirements they test.
- **`src/flows/changed.ts:403` (`topOf`) and `:463` (`atMost`).** Both were
  drawn out of inline code because `merge.ts` and `library.ts` now use them.
  The sentence of what changed reads as before.
- **`design/CALCULUS.md:579`, a row of section 9.** The `session` term showed
  no note. The ticket's scope names those lines, and section 9 records each
  such correction.
- **`committedOutside`.** It lies in `src/kit/three_way_merge.ts` beside
  `outside` and `heldBy`, the C13 reads of D243. `src/services/git.ts`
  exposes it, as the scope named.

## Readings and observations, not grounds

- **"Says how many there are"** (REQ-FLOW-001, REQ-FLOW-008 step 2). I read
  it as REQ-FLOW-001's earlier sentence is read: the count is given where
  more than 20 differ, and otherwise every file is named. `atMost` and D256
  read it the same way.
- **The bound in the done words.** No test reaches 20 there. The words use
  the same `atMost` that the session's case tests.
- **No "cannot" at the merge.** A git refusal to compare main's old tip with
  the merge's commit would fault the run after the merge is made. Git holds
  both commits, so I see no way for it to happen.
- **Two functions named `topOf`.** `src/flows/changed.ts:403` shares its name
  with `src/kit/three_way_merge.ts:130`, which asks git.
- **An order in CALCULUS.** `design/CALCULUS.md:306` reads the notes again
  after `note(session returned or failed)`, but the code reads them before.
  No log entry and no word differs.
