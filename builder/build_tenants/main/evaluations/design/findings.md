# Evaluation of the design: every flow goes through the calculus

Subject: `build_tenants/typescript/design/` as it stands in the checkout's
working tree. `CALCULUS.md` and `COMPUTATIONAL_ALGORITHMS.md` are changed on
top of `2acabf9` and not committed. `DECISIONS.md` and `README.md` are as
committed.

This is a fresh review of the repair of the last evaluation's findings, F1 to
F5. That review left part of its subject untraced (not every scenario's log),
and a repair of a design has no test that failed before it and passes after.

Judged as small work: on whether it covers what the ticket asks and no more.

Tested against:

- `specification/requirements/` at tree `cafc439`, as `git rev-parse` gives
  it. This ticket changes no page of the specification.
- The ticket `261120-e8b1-every-flow-goes-through-the-calculus`, items 1 to 4
  and its three acceptance lines, with its placing (`design_reframe`, enters
  at the design, small). `git hash-object` of the ticket file gives
  `4176f9d`, the content the user's yes was given on.
- The code that the page's claims about the code name.

What was done:

- Read `git diff HEAD` of the two pages, and both pages whole.
- Read REQ-ALG-001, REQ-ALG-004 and REQ-PARAM-003, and decisions D35, D59,
  D67, D74, D75, D81 and D84.
- Read, to test the page's claims of the code:
  - `src/library/library.ts` whole;
  - `src/services/checks.ts:99-210`, `src/kit/memo.ts`,
    `src/algorithms/passes.ts` and the `@uses C4` lines of every module;
  - `src/flows/run.ts:83-150`, `src/flows/merge.ts`,
    `src/flows/setup.ts:215-235`, `src/flows/ticket.ts:27-54` and
    `src/services/hold.ts`;
  - every `note` of `src/flows/`, against section 8's grammar;
  - every export of `src/kit/`, for a value that changes after it is made;
  - the C16 rule of `scripts/compliance.mjs`.

The tests were not run and nothing was built. Not every scenario's log was
traced through the grammar.

## Check of form

Run from the checkout's folder:

```
grep -rhoE 'REQ-[A-Z]+-[0-9]+' <folder> | grep -v '^REQ-HELLO-' | sort -u
```

Over `specification/requirements` and over `build_tenants/typescript/design`
it gives the same 43 names. The design's one `REQ-HELLO-` (`DECISIONS.md:118`)
is the prefix, not a name. This is a check of form only.

## The last evaluation's findings

- **F1, the round of `build`.** Repaired on the code side, as asked.
  - The round is bounded by the run's limit of minutes (`CALCULUS.md:153`).
  - L6 holds for it (`:76`), and `:249-253` says where the limit is read.
  - Section 9's row (`:398`) says the code is corrected.
  - `run.ts:110-124` reads no limit today, so the row is true of the code.
  - The question to the owner is gone.
- **F2, the memo.** Repaired on the page side:
  - C4's row (`COMPUTATIONAL_ALGORITHMS.md:21`), K2 (`CALCULUS.md:39`),
    L2 (`:72`), the reading of `snapshot` (`:101-102`) and `passes` (`:89`);
  - item 2 of section 9 (`:371-380`).

  The code is as the item says:
  - `checks.ts:199-207` keeps each result under a key that begins with the
    checkout's tree identity;
  - `ticket_kept`, which reads main, is never kept (`:202`);
  - `standing` makes a memo of one entry (`passes.ts:66-72`).

  REQ-ALG-004 allows this: "Its result may be used again for exactly that
  content, and for no other".
- **F3, what section 6 claims.** Repaired.
  - A flow may not import C4, and may not call anything that changes an object
    in place (`CALCULUS.md:267-272`). No other module of the kit gives a value
    that changes.
  - Recursion outside `repeat` is named as left to the evaluation of the code
    (`:280-283`).
  - The row at `COMPUTATIONAL_ALGORITHMS.md:141` and the self-test
    (`:144-146`, now with a planted import of C4) follow.
  - A smaller gap of wording remains: G3.
- **F4, the grammar.**
  - The set-up term now notes set-up first (`CALCULUS.md:131`), as
    `setup.ts:231-232` does. Section 9 says so (`:392`).
  - `last` (`:342-345`, `:353-358`) lets a commit with no closing entry end
    `build`, both after the move to done and in a take-in.
  - Traced against `merge.ts` and `run.ts:101-127`: each `note` there fits.
- **F5, the smaller differences.**
  - `answer` now refuses a graph that is not `well_formed` (`:208`).
  - L9 (`:79`) and C16 (`COMPUTATIONAL_ALGORITHMS.md:33`) now name the order
    of `take_up` and the simplest ticket's identity. `ticket.ts:53-54` writes
    `written` into the text whose identity names it.
  - Section 9 says so (`:390`).

## Tested against the meaning

- **Item 1.** C17 is one module of the kit, added to the set by the owner's yes
  on the placing (`COMPUTATIONAL_ALGORITHMS.md:34-38`). Each flow is a term of
  it (sections 2 and 5). The new row "Every command" (`CALCULUS.md:391`) moves
  the library's own decisions into the flows, so that the library "reads and
  decides nothing itself" (`:105-109`). `library.ts:89-103`, `:119-123`,
  `:152` and `:235-236` are those decisions, as the row lists them. Met.
- **Item 2.** The check refuses the constructs of section 6, and a planted
  break shows it for four of them. What it cannot refuse is named. Met, with
  G3.
- **Item 3.** The scenario driver applies the check to every workspace's log,
  and a planted log with one entry out of order is refused (section 8). Met.
- **Item 4.** Each row of section 9 that was tested says which side is
  corrected, and the memo and the round are now corrected (F1, F2). Met.
- **No more than the ticket asks.** Only the two design pages change. Each new
  piece serves one item:
  - `open`, set-up's reading of the method, and the new branches of `answer`
    and `ticket` serve item 4, the row "Every command";
  - "Where a limit is read" and the round's bound serve item 4, F1;
  - `last` serves item 3;
  - the changes to K2, L2, L9, C4 and C16 serve item 4.

  Met.

## Put to the product owner, and no finding here

- The repair changes two entries of the prescribed set, which section 1 of
  the set's page reserves to you. Your yes on the placing named C17 alone.
  - C4 now keeps the result of a check, which is an effect term, as well as
    that of a pure function.
  - C16's law now lets the clock decide the order in which `take_up` takes
    tickets, and enter the identity of the simplest ticket.

  Both state what the code already does, and both rest on the requirements
  (REQ-ALG-004; D35, D59).
- `CALCULUS.md:252-253` says that a run at its last session whose work is
  done is merged. REQ-PARAM-003 says "A run that reaches it ends as stopped".
  The page follows D67, which reads the limit before a session starts. It does
  not count a limit as reached by the session that uses it up.
  - If "reaches" counts the session that uses the limit up, then the page,
    D67 and the code all break REQ-PARAM-003.
  - That behaviour is older than this ticket (D67). It would be a ticket of
    its own, and no part of this ticket's delivery.

## Findings

Count: severity 1: 0. Severity 2: 0. Severity 3: 0. Severity 4: 1.
Severity 5: 3.

**G1. With no limit set, the round's `repeat` is not C9.** Severity 4.

- Reviewed: `CALCULUS.md:153`, L6 (`:76`), K7 (`:44`); C9 and C17 at
  `COMPUTATIONAL_ALGORITHMS.md:26` and `:34`.
- Claim broken: C17 carries "a repeat under C9", and C9 "ends within the
  bound". K7 lets the measure be left out because "the bound alone then ends
  it".
- Evidence: where the settings set no minutes, the round has neither a measure
  nor a bound. L6 says so in words ("goes again only while main has moved").
  The set has no entry for that loop.
- What depends on it: the claim that every flow is built from the prescribed
  set. No scenario's ending changes, since REQ-PARAM-003 sets no limit there.
- Way round: say in K7 and C17 that a `repeat` whose bound is a limit that
  the settings do not set ends only when its body leaves, or put the entry to
  the owner.

**G2. `open` names two things.** Severity 5.

- Reviewed: `CALCULUS.md:90`, `:112`, `:380`.
- Claim broken: each name on the page means one thing.
- Section 4's `open` is the algorithm `not passes` (`src/algorithms/open.ts`).
  Section 5's new `open` is the reading of the workspace's folder. Item 2 of
  section 9 uses the first ("through `open`").
- Fix: give the term of section 5 another name.

**G3. Section 6 says a flow "decides and holds only through C17".**
Severity 5.

- Reviewed: `CALCULUS.md:273-276`, `:284-285`, `:61-63`.
- Claim broken: without the refused constructs, a flow decides and holds only
  through C17, and what is not caught is listed.
- An `if` statement is not among the refused constructs, and what is not
  caught names only "a conditional expression".
- The hold service's `holding(file, body)` (`services/hold.ts`) can be called
  through `using`, which holds without `held`.
- Neither is in what is not caught.
- Fix: name both there.

**G4. Two statements of the page lag the repair.** Severity 5.

- Claim broken: the row for L9 states L9 as it now reads, and item 2 of
  section 9 states what the code does.
- Section 6's row for L9 (`CALCULUS.md:265`) says "the clock is imported only
  by the modules that set a bound or write a note". L9 now names a run's id
  and a ticket's name and text too, and D59's check lets every flow and
  service import it (`compliance.mjs:108`).
- Item 2 of section 9 (`:379-380`) says the other algorithms name C4 for the
  results of `passes`. `brief.ts:69` and `stands.ts:145-150` name it for
  `standing`.
- Fix: reword both.

## Verdict

The verdict is yes. The design covers the four items of the ticket and its
three acceptance lines, and goes no further. The three things the last
verdict found not covered are covered: the memo, the round of `build` and the
claim of section 6. F4 and F5 are repaired too. G1 to G4 are of severity 4 and
5. None breaks a guard rail or the steel thread.
