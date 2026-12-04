Builder moves its basis from the method's private candidate 3.3.0-rc.14 to the private candidate 3.3.0-rc.18, and its use of the method's names record (D282, D283, D284) is designed as a calculus: closed carrier sets, each operation a total function, the laws, and a table of every cell the tests read. rc.15 to rc.18 keep the rule of reference binding and change, among what an adopter can meet: `--cited` lists only what the check reads; a generated-region marker counts only in its writer's place and form; an id that leaves the names record is withdrawn and never declared again, the record gains a `withdrawn` set, and `record-names` exits 1 while a page declares a withdrawn id again; `retarget --write` changes only the entries of the pages a move names and no longer repairs a record that is not current; an error that is not the manager's own exits 2 (the release note of rc.18, "Changes to the manager"). This ticket does not change the intent or the product definition.

How it is today. Read on the branch `release-prep/builder-3.3` at `a90e6ebc7` on 5 December 2026, and checked with rc.18's manager:

- `stdo check-references --definition stdo_builder.json --json` on rc.18's private store, which does not hold rc.14: a predicate, 0 breaches and 0 notes in 254 files, invalid for one reason alone: without the basis, a predicate cannot resolve the citations of the method's standards, "186 cite them in plain words". 5 places are not read: the 4 fixtures the definition declares and the licence. No destination is listed as not checked.
- The basis, the Purpose Context archive, its two provider pins and the trial query's sha256 name rc.14, in their binding places: the definition, the tenant's package manifest and the trial's query.
- Builder's use of the names record is stated by three decisions, each amending the one before, and by code comments; no page states its carrier sets, its operations as total functions or its laws, and no table names every cell.
- The checks service takes any exit of `stdo record-names --write` other than 0 as a check that cannot be run, and notes nothing (`services/checks.ts`). On rc.18 a scratch product whose names record lists an id as withdrawn, and whose page declares it again, has `record-names --write` write the record and exit 1, and the check then reports the declaration as a `double-declaration` breach, exit 1 (rc.18-work's `logs/probe-declared-again.txt`). So such a reading stops the run where the session could repair the page, and leaves the manager's write unnoted. As first written, this line said the next run would commit that write as the user's change by hand; the case built for it showed instead that the step's commit at the stop, which holds what the folder holds, holds the record beside the session's pages (Progress, below).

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

## Progress, 5 December 2026

By a Worker under the Executive of the method's ticket T-009, by hand, on `release-prep/builder-3.3` from `a90e6ebc7`, on the method's private candidate 3.3.0-rc.18.

- The move (`5a2cbe0b1`), by the move script (D276), with the pins computed from rc.18's own sources: the manifest's sha256; the Purpose Context archive's sha256; the canonical provider's pin, the sha256 of `purpose_context/PUBLIC_MANIFEST.json` in that archive; the source provider's pin, that file at the method's commit B of rc.18, `1808cf230`. Both manifests name rc.18 and its manifest as the provider's method. 3 files, 9 lines; the index id unchanged. `stdo adopt --dry-run` on the moved definition is refused: it asks the network, which the scratch environment does not give; on a scratch copy of the definition before the move it is refused as at rc.14, "STDO release is not installed: v3.3.0-rc.14". `stdo sync` verifies the basis; `stdo bootstrap` leaves the block in `AGENTS.md` and `CLAUDE.md` unchanged.
- The names record is current after the move: `stdo record-names --write` adds, drops and withdraws nothing and writes nothing. rc.18's check: a valid predicate, 0 breaches and 0 notes in 254 files, 5 not read (the 4 fixtures the definition declares and the licence), no destination listed as not checked, exit 0; the report's keys are those of rc.14's.
- The design (`58a935799`): [the names record page](../../../build_tenants/typescript/design/NAMES_RECORD.md) and D285 in the decisions, linked from the design's README. rc.18's manager then wrote the names record, 8 names added, the page's headings and D285's section, and it was committed alone (`6304b4c62`).
- The differences between the page and the code and tests, by class:
  - A, the code conforms and the design was missing: every cell of the page but those below. The cells the page marks "no case" are class A: the code gives each the result the page states, and a test of one would pass on the code before it, so it could not fail there for a stated reason.
  - B, built: the record command's exit 1, where a page declares again an id the record lists as withdrawn. One condition in `services/checks.ts` and two lines of comment, four lines of `INSTRUCTIONS.md`, and one case in `tests/references.scenario.test.ts`, with the manager `STDO_REFERENCE_MANAGER` names. The case was committed first (`a51c84da3`) and failed on the code before it for two stated reasons: the check of the step could not be run, and the step's commit at the stop held the record beside the session's pages. The case as first committed expected, for its second reason, the record to lie unnoted in the folder; the first run on the old code showed the step's commit holding it, so the assertion was rewritten to that, the commit amended, and D285's text and this ticket's second line corrected. A print added to see the reason was run and removed, never committed. With the change (`14d907d06`) the case passes, and `tests/references.scenario.test.ts` and `tests/usage.scenario.test.ts`, 30 cases, pass with rc.18's manager.
  - C, listed and not built, each on the page under "Open for the owner": a write of the manager's that the framework could not note, because the record command exited with another code, ran over, or the note was refused, is held by the stopped step's commit beside the session's work, against D284's commit of the record alone in every path; the names a reading records from a session's draft bind the later sessions of its step, and an id a later session renames is withdrawn; a record git cannot merge stops the run, though the manager repairs it; and D284's limit, a run killed between the manager's exit and the note.
- rc.18's check after the change: a valid predicate, 0 breaches and 0 notes in 255 files, 5 not read as before, no destination listed as not checked; the names record current.

The adopter's cost of the move: by script, the binding's 3 files; by hand, nothing. rc.18's manager was asked 10 times of Builder's definition for the move: `check-references` 2, `adopt --dry-run` 2, both refused, `sync` 1, `bootstrap` 2 and `record-names` 3; and 8 times for the design and D285: `record-names` 4, one of them the write, and `check-references` 4.

## Result, 5 December 2026

Closed by hand by the Worker under the Executive of the method's ticket T-009, on `release-prep/builder-3.3`, whose tenant's code is that of `14d907d06`, on the method's private candidate 3.3.0-rc.18.

Done when, as built and checked:

- `stdo check-references --definition stdo_builder.json` on rc.18's manager and store: a valid predicate, 0 breaches, 0 notes, no destination listed as not checked, as above.
- The design page exists and D285 names it; the one class B difference has its case, which failed on `a51c84da3` for its stated reasons and passes on `14d907d06`.
- The staged check on `14d907d06`, in the stages `tests/run.sh` orders, with rc.18's manager, compared with `b6f94782a` test by test: the type check passes; the tests but the cuts and the scale test, 1,126: 1,109 passed, 17 skipped, none failed; the cuts, 143: 126 passed, 17 skipped, as there; the scale test, 2 of 2; the compliance checks, no break in 163 modules. Two cases differ from `b6f94782a`, and one file stops as there under the stage's load:
  - the new case of D285 passes;
  - `tests/marks.test.ts`, the case of a process whose command changes between the lines the framework reads of it, which failed in the stage on `b6f94782a`, passes in this stage;
  - `tests/s4.scenario.test.ts`: its first hook passed its limit of 300 seconds again, so its 9 tests were skipped, as on `b6f94782a`. Run alone, 9 of 9 pass in 116.8 seconds.
- The files that wait on the outside assessment of the trial's query (D265) stop as on `b6f94782a`, with the same statuses: `tests/context_inputs.test.ts`, 2 passed and 7 skipped, stopping on the trial's missing `hello/assessment.json`, and `tests/context_provider.scenario.test.ts`, 17 skipped. The check's cache held rc.18's Purpose Context archive before the stage, put there by hand where the script's message names.

Not in this ticket, for the Executive:

- The class C differences above, and the Worker's choices D285 lists.
- The outside assessment of the trial's query (D265), which stays the owner's to start.
