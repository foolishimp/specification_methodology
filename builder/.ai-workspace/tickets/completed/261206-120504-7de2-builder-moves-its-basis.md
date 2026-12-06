Builder moves its basis from the method's private candidate 3.3.0-rc.20 to the private candidate 3.3.0-rc.24, and meets the six changes of the method's manager between them where its design says it must. The six, as the Executive named them: every write of the manager is whole or nothing, and a failed command says what it did and its rerun completes; a names record that cannot be read is a declared state, refused and never rebuilt in silence, and `record-names --rebuild-without-withdrawn` writes over it, forgetting the ids it withdrew; `record-names --write` withdraws a removed id nothing cites, and drops a heading name nothing cites, in one write, and a check of a record that is not current exits 2 naming that command; a printed remedy is checked against the address it proposes; `retarget` re-bases the links of the text it moves, a section move carries its sub-headings, and the check after `retarget --write` reads the record as current; no report or JSON output changed for the core-value ruling. The Executive also asked for log-based attribution of what a session wrote on a restart, if the requirements allow it. This ticket does not change the intent, the product definition or the requirements.

How it is today. Read on the branch `release-prep/builder-3.3` at `821bb1425` on 6 December 2026, and checked with rc.24's manager:

- The basis, the Purpose Context archive, its two provider pins and the trial query's sha256 name rc.20, in their binding places: the definition, the tenant's package manifest and the trial's query.
- D285 says an id whose declaration is removed stays held until a drop withdraws it, and D286 that the manager writes the record in one write a stop can cut short and replaces a record it cannot read; both are rc.20's manager.
- The reviewer's two restart cases and the double-refusal cell of D286: where the run is killed after the manager wrote the record, where git refuses the step's own commit, and where the note is refused and git refuses the record's commit as well, the next run commits what the session wrote as "what the user changed by hand", in the first and third with the record beside it.

Wanted:

1. The basis and the pins moved to rc.24 in their binding places, by the move script (D276); rc.24's check a valid predicate with no breach.
2. For each of the six changes, where Builder meets it and whether it is still right by its design; where it is not, design first, then a case that fails on the code before, then the code.
3. D285's wording agrees with: removing a declaration from a retained page leaves the id held until withdrawal, which the next `record-names --write` makes where nothing cites it.
4. Log-based attribution on a restart: the paths the session wrote, each with its sha256, and the held note, added to the event log before the commit, and a restart that attributes from the log, with a total table on the design page, tests and code; where that cannot be met without changing the intent, the product definition or a requirements page, the ticket says so and stops that part.
5. The reviewer's two restart cases and the double-refusal cell reproduced end to end against rc.24, on `821bb1425` and on the head after this ticket.

Done when:

- `stdo check-references --definition stdo_builder.json` on rc.24's manager and store: a valid predicate, 0 breaches.
- Each of the six changes has its place in D287, and each case new to this ticket failed on the code before it for its stated reason and passes on the head.
- The type check, the tests and the compliance checks give, stage by stage, what the staged check on rc.20 gave, with the new case.

What stands:

- Guard rail 3: the check reads the pages as they are now.
- The ids of requirements, steps, acceptances and decisions are not renumbered.
- D283 to D286's rulings, but where this ticket corrects D285's sentence and D286's paragraph on a record written in part to rc.24's manager.

Not in this ticket:

- The intent, the product definition and the requirements.
- Ticket lanes, comments and other records: they keep what they recorded.
- The outside assessment of the trial's query (D265), which stays the owner's to start.

## Triage, by hand

- kind: change of basis, with a bug
- class: design_reframe
- enters: design
- ends: code

No requirement changes for parts 1 to 3 and 5: REQ-METHOD-007 asks for the method's own reference check; REQ-FLOW-005 stops a run at a check that cannot be run, and its S5 has the framework write what the checks found; REQ-INTERFACE-003 asks that the user be told what to do. Part 4 asks for a change the requirements forbid; see its stop below.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-009, on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term.

## Progress

By a Worker under the Executive, 6 December 2026, on the branch `release-prep/builder-3.3`.

- **The move** (`3b499f56a`), by the move script, D276: the basis in the definition, the tenant's package manifest's binding of the method's release, the Purpose Context archive's sha256 and its two provider pins, and the trial query's `operative_basis` with its sha256; 3 files, 9 lines; the index id unchanged. rc.24's manager found the names record current. Its check of the whole product: a valid predicate, 0 breaches, 0 notes in 255 files, 5 not read. Its report's top-level keys are rc.20's; the `basis_standards` object differs in its keys, and Builder reads no field of it. The references and usage scenarios, 32 of 32.
- **Probes of rc.24's manager** on a scratch product, in the forms Builder calls it: a declaration removed and nothing citing it, the check first exits 2, "not current", naming `record-names --write`, and that write withdraws the id and drops the heading's name, exit 0; declared again after, exit 1, a `double-declaration`; removed while cited, the id is kept held, the check given the requirements' place reports the citing line, the whole product's check the record's line as well, and the write after the citation goes withdraws it; a heading renamed by hand, nothing citing it, its name dropped in one write; a page removed, its ids nothing cites withdrawn, and its entry kept, which the check given the requirements' place reports at the record's lines; a record cut short and one of another shape, the check invalid and the write refused, exit 2, nothing written, the words naming `git log`, `git restore` and the rebuild; compact JSON written whole, exit 0; a record with a merge's marks repaired, exit 0.
- **Where Builder meets each change**, D287: no code changes for the whole writes, the one-step withdrawal, the checked remedy, `retarget` or the JSON output; the page's operational assumption, its write, content, trespass and by-hand cells, its content law and two open items, D285's sentence and D286's paragraph on a record written in part are corrected. One change of code: a check that cannot be run at a step's first reading wrote no found file, so the manager's refusal of a record the user cut short reached the user as an exit code, without the restore it names. Design (`e6e88bcc0`), the names record (`0cd60c2a1`), the case (`a23f464f1`), which failed on the code before for its stated reason, then the code and the instructions (`bf7f4c5e6`). Builder has no code that names the rebuild, and the case checks that no call asks for it.
- **Part 4, stopped.** Log-based attribution cannot be built without changing requirements:
  - REQ-FLOW-007-L2: "The framework takes no decision from the log. It is there for a person to see what happened."
  - REQ-FLOW-003-L3: "A run reads the workspace and not the event log."
  - The ALGORITHMS preamble: "Only `stands` reads the event log."
  - REQ-FLOW-003-S1: what a session left is told from what the user left "by the identities kept from that session's start and what its step writes (REQ-ALG-008), and by nothing else".

  A restart that attributes from the log takes a decision from the log, in a run, outside `stands`, by something other than the kept identities. The product definition's sentence on "the log lacks an event or a detail" leans toward such a use; the requirements forbid it, so the conflict is the owner's. No table, case or code was made. An option within the requirements, not built: REQ-ALG-008 keeps a session's identities "from the session's start until the result of its step is committed", where the code settles them when the session returns with nothing changed outside its step (D227, D260); kept until the step's commit, the identities would tell the session's pages from the user's on a restart after a refused step commit, and put the record to the user as a change outside what the step writes rather than commit it as the user's.
- **The reproductions**, by a scratch scenario kept outside the tenant (`rc.24-builder-work/repro/`), copied into the tree's tests for each run and removed after; S1 to the user's answer on the specification, with a stand-in manager whose check judges and whose record command is rc.24's. A stand-in for git refuses the chosen `update-ref`, since Builder commits with `core.hooksPath=/dev/null` and no hook of the repository's can refuse its commits. On an archive of the tenant at `821bb1425` and on the head `bf7f4c5e6`, the outcomes are the same, as part 4 is stopped:
  - killed after the manager wrote, the note refused: the next run's "what the user changed by hand" holds the three pages and the record;
  - git refusing the step's own commit: the record's commit holds it alone, and the next run's "what the user changed by hand" holds the three pages;
  - the note refused and git refusing the record's commit: the run stops on git's refusal, and the next run's "what the user changed by hand" holds the three pages and the record.

## Result, 6 December 2026

Closed by hand by the Worker under the Executive of the method's ticket T-009, on `release-prep/builder-3.3`, on the method's private candidate 3.3.0-rc.24, with part 4 stopped.

Done when, as built and checked:

- `stdo check-references --definition stdo_builder.json` on rc.24's manager and store: a valid predicate, 0 breaches, 0 notes in 255 files, 5 not read, on the head. Before `e6e88bcc0` it reported one breach, the release named in D287's opening lines, and four notes, a commit id and three ordinals, which that commit rewrote.
- D287 gives each of the six changes its place. Its one new case failed on the code before it for its stated reason, the found file holding the earlier reading's findings, and passes on `bf7f4c5e6`.
- The staged check on `bf7f4c5e6`, in the stages `tests/run.sh` orders, with rc.24's manager, compared with the staged check on rc.20 (`73f1ba084`):
  - the type check passes;
  - the tests but the cuts and the scale test, 1,129: 1,112 passed, 17 skipped, none failed. Two files stopped as before: `tests/context_inputs.test.ts`, which waits on the outside assessment of the trial's query (D265), 2 passed and 7 skipped; and `tests/s4.scenario.test.ts`, whose first hook ran past its limit of 300 seconds under the stage's load, so its 9 tests were skipped. Run alone, 9 of 9 pass, in about two minutes by the clock. `tests/marks.test.ts` passed in the stage, 7 of 7;
  - the cuts, 143: 126 passed, 17 skipped; `tests/context_provider.scenario.test.ts` stops as before, 17 skipped; `tests/cut_changed.test.ts`, 4 of 4, its mirror holding the other release's tag;
  - the scale test, 2 of 2;
  - the compliance checks, no break in 163 modules.

  Against rc.20's: one test more, D287's, and no test that passed there fails here.
- The reproductions of part 5, on `821bb1425` and on `bf7f4c5e6`, with the outputs kept beside the scratch scenario.
- The commit after `bf7f4c5e6` adds this ticket alone.

Not in this ticket, for the Executive:

- Part 4, stopped on the requirements named above, with the option the Progress gives, not built.
- The cells of D286 and of the reproductions that do not meet the law that the record is committed alone, and the items open for the owner on the names record page, among them a record the manager refuses, which stops the run until the user restores it, and a removed page's entry, which keeps the vector open until the user drops it.
- The outside assessment of the trial's query (D265), which stays the owner's to start.
