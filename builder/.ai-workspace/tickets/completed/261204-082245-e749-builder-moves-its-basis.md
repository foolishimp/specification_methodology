Builder moves its basis from the method's private candidate 3.3.0-rc.10 to the private candidate 3.3.0-rc.12 and keeps the Reference binding rule there. Ticket 261202-042649-f649 adopted the rule on rc.10. rc.12 keeps the rule and changes its check: a breach is decided from the form of the text and fails a predicate; a note rests on what prose means, is listed apart and never fails; a Product that records adoption keeps a names record beside its Product Definition, written by `stdo record-names --write`, without which a predicate's report is invalid (the release note of rc.12, "Pages bind by name" and "Moving an existing Product"; PRODUCT_DEFINITION, Reference check). This ticket does not change the intent or the product definition.

How it is today. Read on the branch `release-prep/builder-3.3` at `afb78e9f8` on 4 December 2026, and checked with rc.12's manager, `stdo check-references --definition stdo_builder.json --json`:

- On rc.12's private store, which does not hold rc.10: the report is invalid. 183 lines cite the method's standards in plain words, which a predicate cannot judge without the basis, and there is no names record.
- On rc.10's private store, read only: a predicate, valid but for the missing names record; 0 breaches in 254 files; 5 notes in 2 files: unlinked citation 3, `build_tenants/typescript/design/DECISIONS.md` lines 302, 329 and 354, "(Not built)"; ordinal 2, the same page's line 311, "paragraph after", and `build_tenants/typescript/tests/README.md` line 23, "Offline below".
- The basis, the Purpose Context archive, its two provider pins and the trial query's sha256 name rc.10, in their binding places: the definition, the tenant's package manifest and the trial's query.

Wanted:

1. The basis and the pins moved to rc.12 in their binding places, by the move script of the last ticket (D276), and the release's own step for a move within the version line run where it can run.
2. Each note read once: one that is a real citation written by its link or its id; each other kept, with its reason.
3. The names record written by the command, and the check on rc.12 a predicate with no breach.
4. Added on 4 December, after the staged check on rc.12 stopped every product that records adoption at its first reference check: the framework writes the method's names record of such a product before it runs the method's reference check, as rc.12's check needs; and the reference check's scenario line breaks rc.12's rule as it broke rc.10's.

Done when:

- `stdo check-references --definition stdo_builder.json` on rc.12's manager and store: a valid predicate, 0 breaches; each note left is listed with its reason.
- The type check, the tests and the compliance checks give what they gave on `c3f271212`, test by test.

What stands:

- Guard rail 3: the check reads the pages as they are now.
- The ids of requirements, steps, acceptances and decisions are not renumbered.

Not in this ticket:

- The intent and the product definition.
- Ticket lanes, comments and other records: they keep what they recorded.
- The outside assessment of the trial's query (D265), which stays the owner's to start.

## Triage, by hand

- kind: bug
- class: design_reframe
- enters: design
- ends: code

Triaged first as a chore and a realization_refactor: a move of configuration, with the citations the new check reads repaired by name. The staged check on rc.12 showed otherwise: rc.12's check needs a names record that the framework does not write, so the framework cannot build a product that records adoption, and set-up records it. It enters at the design: REQ-METHOD-007 already asks for the method's own reference check, run by the method's manager, and on rc.12 that check is `stdo record-names --write` and then `stdo check-references` (SPEC_METHOD, Citing and checking), so no requirement changes. A new decision, the code and the tests follow. The intent and the product definition do not change.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-009, on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term.

## Progress, 4 December 2026

By a Worker under the Executive of the method's ticket T-009, by hand, on `release-prep/builder-3.3` from `afb78e9f8`, on the method's private candidate 3.3.0-rc.12. The ticket stays active: the second "Done when" is not met.

- The move (`4f7ef3cc0`). The release's own step within the line, `stdo adopt --dry-run`, is refused twice: on the candidate's store, which does not hold rc.10, "STDO release is not installed: v3.3.0-rc.10"; on rc.10's store, because it resolves the line through the definition's source repository, in which no unpublished candidate is tagged and which the replaced environment does not reach. The move script of the last ticket (D276) then touched 3 binding files and 9 lines: the package manifest 6 (the release's URI and manifest, the archive's sha256, the two providers' pins, the trial query's sha256), the definition 2 (the basis's URI and manifest) and the trial's query 1; the index id did not change. The commit's message counts the lines as 6 and 2 and leaves out the query's line. `stdo sync` verified the basis; `stdo bootstrap` wrote the candidate's bootstrap block into `AGENTS.md` and `CLAUDE.md`, between the markers: in each, one line changed and one added.
- The measure, with the candidate's manager. Before the move, as "How it is today" gives it. After the move: a predicate, 0 breaches and the same 5 notes in 254 files, the report invalid for want of a names record alone; after the notes' repair, 0 breaches, 0 notes, the same one entry invalid.
- The notes (`ef9d83400`), each a real citation, repaired by hand by the remedy the check names, 5 lines in 2 files: "(Not built)" in D182, D190 and D194 is the link to that heading of the same page; in D186, "the paragraph after its table" is the link to COMPUTATIONAL_ALGORITHMS, The prescribed set, naming the paragraph on C7's `needed`; in the tests' README, "Offline below" is the link to its heading Offline.
- The names record (`524973101`), by `stdo record-names --write`: 299 names. Then `stdo check-references --definition stdo_builder.json`: a valid predicate, 0 breaches and 0 notes in 254 files, exit 0.
- The check of the tenant on `524973101`, in the stages `tests/run.sh` orders, with the candidate's manager: the type check passes; the tests but the cuts and the scale test, 1,110: 753 passed, 227 skipped, 130 failed; the cuts, 143: 9 passed, 133 skipped, 1 failed; the scale test, 1 of 2; the compliance checks, no break in 163 modules. 43 failures name the cause, "a check of write-specification could not be run": on the candidate the reference check of a product that records adoption needs the names record, which the framework did not write, and set-up records adoption (D275), so every run that builds stopped at its first reference check. The others follow from that stop. A probe on a scratch copy of eight of the failing files, with the record written before the check, left five failures there: three cases of the reference scenario's line, and two counts of the tests' command, which the record's change of the folder's key explains. So the ticket was triaged again (`ed7378eb9`).
- The fixture (`81e4f257d`). On the candidate a section number beside no member of the method is a note, so the reference scenario's line, "As the method gives it in its section 5.", no longer broke the rule. It names the member now, "section 5 of SPEC_METHOD", which the candidate's check judges a breach of the kind `section-number`, and the stand-in managers still find. 1 line, by hand.
- D282 (`fb89fbeb1`): for a product that records adoption, the framework has the manager write the names record before each reference check, where the manager has the command; the record lies apart from the checks' keys; the step commits it. 6 files by hand, 94 lines added and 11 removed: the checks service, the site of a check, `apart` and the record's place, the reference scenarios, the decision and the instructions. The reference scenarios, the checks where they count, trespass and S1: 51 of 51.
- The names record again (`9b442c43c`), after D282's heading: 2 added, 0 dropped. The check: a valid predicate, 0 breaches and 0 notes in 254 files, exit 0.
- The check of the tenant on `9b442c43c`, as before: the type check passes; the tests but the cuts and the scale test, 1,111: 1,089 passed, 17 skipped, 5 failed; the cuts, 143: 126 passed, 17 skipped, as on `c3f271212`; the scale test, 2 of 2; the compliance checks, no break in 163 modules. Against `c3f271212`, test by test: the new case of D282 passes; the process test of `tests/marks.test.ts` now passes; the cases with a real provider and the test of the inputs named for them stop as before for want of the outside assessment (D265); and these differ:
  - A session cannot leave the ticket's branch while the record is changed and not committed: 4 failures, `tests/changed_on_main.scenario.test.ts` 1 and `tests/session_result.scenario.test.ts` 3. The record is committed on the ticket's branch, which main does not yet hold; the checks after the working session write it again, and the evaluating session starts before the step's commit. The fixture's evaluating session runs `git checkout main` under `set -e`, which git refuses with a changed file that the other branch lacks, so it commits nothing on main and changes nothing more, and the run does not wait for the ruling. Git's refusal is shown in a scratch repository; in the cases it is attributed from the fixture's script and from which cases fail, where the same script in a working session, which starts after a step's commit, passes.
  - `tests/s8.scenario.test.ts`, "every file the change does not concern is byte-identical": the record changed with the change's pages, and the case counts it among the files the change does not concern. Read from the assertion, which names the record.
  - `tests/s4.scenario.test.ts`: its first hook passed its 300 seconds, so its 9 tests were skipped; on `c3f271212` it took 270. Run alone on `9b442c43c` it passes, 9 of 9 in 122 seconds, so the stage's load, not the record, is the likelier cause; the record's added time is not measured.

What remains, for the Executive:

- Keep D282 and settle its questions, or undo `fb89fbeb1` and `9b442c43c` together, which gives the figures of `524973101`. Its questions: whether the record is committed as it is written (`committedText` commits one file) or with the step, which settles the first class above; whether it is written once a reading rather than before each reference check, up to six in a gather, since one record covers every page; a record a stopped run leaves changed, which the next run commits as the user's change by hand (D259); a session that writes the record itself, which `trespass` reports (REQ-ALG-008); and how S8 counts a file the framework writes.
- Two lacks in the framework, not built: the run's measure counts breaches only, so a check that finds only notes says 0 lines (D274); and the packet gives a session no note of the check.
- The outside assessment of the trial's query (D265), as before.

The adopter's cost, from `afb78e9f8`: by script and the manager's commands, 5 files (the binding's 3, the bootstrap block's 2) and the names record; by hand, 6 lines of pages in 3 files for the move, and 6 files for D282. The manager was asked 19 times of Builder's definition: `adopt --dry-run` 2, refused; `sync` 1; `bootstrap` 2 and its help 1; `status` 1; `record-names` 4; `check-references` 8.

## Progress, 4 December 2026, the Executive's rulings on D282

By a second Worker under the Executive of the method's ticket T-009, by hand, on `release-prep/builder-3.3` from `87b1247be`, on the method's private candidate 3.3.0-rc.12. The Executive kept D282 and ruled its questions: the record once a reading; committed with the step; not a change by hand, not a trespass, not the change's content; notes carried, not hidden; S4's time measured, not guessed. D283 builds the rulings.

Corrections to the entry above:

- The adopter's cost: of the 19 times the manager was asked of Builder's definition, `record-names` was 3, not 4, and `check-references` 9, not 8. The fourth `record-names` counted ran on a scratch copy of Builder; the first `check-references`, on the candidate's store before the move, ran before the wrapper kept a log of its calls.
- The first class of failures is now shown inside a failing case, not attributed: in `tests/session_result.scenario.test.ts` on `87b1247be`, the evaluating session's `git checkout main` printed "error: Your local changes to the following files would be overwritten by checkout:", naming `stdo_hello.names.json`, then "Please commit your changes or stash them before you switch branches." and "Aborting".
- D282 wrote the record before each reference check: in the reference scenario on `87b1247be`, two readings of three checks each gave 6 writes for 6 checks. The message of `f2d091cb4` says "in one gather"; it was two readings.

The rulings, built:

- Tests first (`f2d091cb4`): 9 cases, 6 in `tests/references.scenario.test.ts`, 1 in `tests/session_result.scenario.test.ts` and 2 in `tests/cases/trespass.json`, fail on `87b1247be`, each for the reason its ruling names; S8's oracle changed with them. The note case and the measure's case first failed for a quote in the fixture's note line, which broke the session's shell line; with the line repaired they fail for the missing notes.
- D283 (`19edef950`, then `1c4b61f3a`, `62b5508ce` and `f038af6e7`): the record is written once a reading, before its first reference check, on a ticket's branch alone; it is committed alone where it changed, before each session, before main is taken in or the ticket merged, and at a run's start before the user's change by hand; `trespass` never returns it; S8's oracle leaves it out by `namesRecordOf` of the settings' definition; the check's notes are named apart, never a failure, and counted in the measure's words. The event log's grammar admits the record's commit before a take-in and a merge. `INSTRUCTIONS.md` says so. `62b5508ce` drops a default parameter that the compliance checks read as a changed value.
- Builder's reference check on the candidate, after D283: a valid predicate, 0 breaches and 0 notes in 254 files, exit 0; the record current.

S4's time, its hook alone:

- With the record, on `62b5508ce`: 120.8, 121.0 and 120.7 seconds. Without it, on a copy whose set-up records no adoption: 117.4, 116.8 and 116.0. The record's own command: 19 writes a run, 1.9 seconds. The reference check: 105 calls a run, 54.4 seconds, with the record and without.
- On `c3f271212`, on rc.10's manager and store: 72.3, 70.9 and 71.0 seconds.
- In the staged check: on `1c4b61f3a` it passed its limit of 300 seconds and its 9 tests were skipped; on a copy of `62b5508ce` with the limit raised for the measure it took 367 seconds; on `62b5508ce` it passed in 216.5. On `c3f271212` the stage gave it 270.
- So the record step adds about 4 seconds of 121 alone: inherent and small. The rest of the rise over `c3f271212`, about 45 seconds alone, comes with the candidate's reference check. The limit stays 300: S4 came under it in the staged check of the head.

The adopter's cost of this entry: by hand, 13 files, 321 lines added and 57 removed (the tests 4 files, the code, design and instructions 9); by the manager's command, the record, 1 line. The manager was asked 10 times of Builder's definition: `record-names --write` 5, `check-references` 5.

## Result, 4 December 2026

Closed by hand by the second Worker under the Executive of the method's ticket T-009, on `release-prep/builder-3.3` at `f038af6e7`, whose tenant's code is that of `62b5508ce`, on the method's private candidate 3.3.0-rc.12.

Done when, as built and checked:

- `stdo check-references --definition stdo_builder.json` on the candidate's manager and store, after `stdo record-names --write`: a valid predicate, 0 breaches and 0 notes in 254 files, exit 0. No note is left.
- The staged check on `62b5508ce`, in the stages `tests/run.sh` orders, compared with `c3f271212` test by test: the type check passes; the tests but the cuts and the scale test, 1,119: 1,111 passed, 8 skipped, none failed, where `c3f271212` gave 1,110: 1,101 passed, 8 skipped, 1 failed; the cuts, 143: 126 passed, 17 skipped, as there; the scale test, 2 of 2; the compliance checks, no break in 163 modules. Each test that differs: 8 new cases of D283 pass (5 in the reference scenarios, 2 of `trespass`, 1 in `tests/session_result.scenario.test.ts`); D282's case of a manager without the record's command passes; the measure's case of the reference scenarios passes under its new title; the process test of `tests/marks.test.ts`, which failed there under the stage's load, passes. `tests/context_inputs.test.ts`, 2 passed and 7 skipped, and `tests/context_provider.scenario.test.ts`, 17 skipped, stop as there for want of the outside assessment of the trial's query (D265), and the unit and cuts stages exit 1 for them alone, as there.

Not in this ticket, for the Executive:

- S4's margin under load: it came under its limit in the staged check of the head, at 216.5 seconds, but took 367 under a heavier load and passed its limit once, on `1c4b61f3a`. The record's share is about 4 seconds alone; the rest is the candidate's reference check.
- A packet line that gives a session the check's notes. What the checks found, notes among it, reaches the next working session of the vector by its path (`found` of the packet's facts and `lines`, `src/algorithms/brief.ts`; written by `foundText`, `src/flows/step.ts`, from `detail` of `Ran`, `src/services/checks.ts`), so a session sees the notes where the vector stays open; the notes of a vector that closes reach no session.
- The outside assessment of the trial's query (D265), which stays the owner's to start.
