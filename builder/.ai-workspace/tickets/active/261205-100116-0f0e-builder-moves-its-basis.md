Builder moves its basis from the method's private candidate 3.3.0-rc.14 to the private candidate 3.3.0-rc.18, and its use of the method's names record (D282, D283, D284) is designed as a calculus: closed carrier sets, each operation a total function, the laws, and a table of every cell the tests read. rc.15 to rc.18 keep the rule of reference binding and change, among what an adopter can meet: `--cited` lists only what the check reads; a generated-region marker counts only in its writer's place and form; an id that leaves the names record is withdrawn and never declared again, the record gains a `withdrawn` set, and `record-names` exits 1 while a page declares a withdrawn id again; `retarget --write` changes only the entries of the pages a move names and no longer repairs a record that is not current; an error that is not the manager's own exits 2 (the release note of rc.18, "Changes to the manager"). This ticket does not change the intent or the product definition.

How it is today. Read on the branch `release-prep/builder-3.3` at `a90e6ebc7` on 5 December 2026, and checked with rc.18's manager:

- `stdo check-references --definition stdo_builder.json --json` on rc.18's private store, which does not hold rc.14: a predicate, 0 breaches and 0 notes in 254 files, invalid for one reason alone: without the basis, a predicate cannot resolve the citations of the method's standards, "186 cite them in plain words". 5 places are not read: the 4 fixtures the definition declares and the licence. No destination is listed as not checked.
- The basis, the Purpose Context archive, its two provider pins and the trial query's sha256 name rc.14, in their binding places: the definition, the tenant's package manifest and the trial's query.
- Builder's use of the names record is stated by three decisions, each amending the one before, and by code comments; no page states its carrier sets, its operations as total functions or its laws, and no table names every cell.
- The checks service takes any exit of `stdo record-names --write` other than 0 as a check that cannot be run, and notes nothing (`services/checks.ts`). On rc.18 a scratch product whose names record lists an id as withdrawn, and whose page declares it again, has `record-names --write` write the record and exit 1, and the check then reports the declaration as a `double-declaration` breach, exit 1 (rc.18-work's `logs/probe-declared-again.txt`). So such a reading stops the run where the session could repair the page, and leaves the manager's write unnoted, which the next run would commit as the user's change by hand.

Wanted:

1. The basis and the pins moved to rc.18 in their binding places, by the move script (D276), and the release's own step for a move within the version line run where it can run; the names record written by rc.18's manager through the path D284 defines; rc.18's check a valid predicate with no breach.
2. The design of Builder's use of the names record, on the tenant's design surface beside D282 to D284: carrier sets, operations as total functions with their code units and tests, laws, and a table of every cell, a record holding a withdrawn set and a record `retarget` changed in part among them.
3. Every difference between that design and the code and tests, in classes: A, the code conforms and only the design was missing; B, a small change, with its size; C, a larger change or one for the owner. Class B built, tests first, each failing on the code before it for its stated reason; class C listed and not built.

Done when:

- `stdo check-references --definition stdo_builder.json` on rc.18's manager and store: a valid predicate, 0 breaches; its notes and the destinations it lists as not checked are given.
- The design page exists, the decisions name it, and each class B difference has a test that failed on the code before it for its stated reason and passes on the head.
- The type check, the tests and the compliance checks give, test by test, what the staged check of record on `b6f94782a` (the tenant's code at `a90e6ebc7`) gave, with the new cases; the cases that wait on the outside assessment of the trial's query (D265) stop as there.

What stands:

- Guard rail 3: the check reads the pages as they are now.
- The ids of requirements, steps, acceptances and decisions are not renumbered.
- D283 and D284's rulings: they are built on, not reopened.

Not in this ticket:

- The intent and the product definition.
- Ticket lanes, comments and other records: they keep what they recorded.
- Class C differences: listed for the Executive and the owner.
- The outside assessment of the trial's query (D265), which stays the owner's to start, and the folder handed to its assessor, which is made outside Builder once this ticket is closed.

## Triage, by hand

- kind: bug
- class: design_reframe
- enters: design
- ends: code

No requirement changes: REQ-METHOD-007 asks for the method's own reference check, run by the method's manager; REQ-ALG-008 says what the framework itself writes is not returned and a file a session changed outside what its step writes is; REQ-FLOW-003-S1 commits as the user's change by hand only what is still not committed once a step's result is; REQ-FLOW-005 stops a run at a check that cannot be run. What changes is the design surface, which gains the calculus of the names record, and, where the code differs from it in a small way, the code. The move to rc.18 is a move of configuration on top, as in tickets 261204-215347-0eaf and 261204-180735-ac5d; the second of those is the precedent for one ticket that holds a design change and a move.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-009, on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term.
