The method's names record is the file the method's manager wrote in a reading of the framework, and no other file of that name. Under D283 the framework takes any file at the record's place, beside the definition file with `.names.json` in place of its last extension, as the record: `trespass` leaves it out on every product, a step's commit takes it with the files the step wrote, and a run that completes a merge in progress commits it as the user's change by hand. An independent reviewer reproduced three faults of this on `b76752f98`, and the Executive of the method's ticket T-009 ruled on them on 4 December 2026. This ticket builds that ruling, then moves Builder onto the method's private candidate 3.3.0-rc.13. It does not change the intent or the product definition.

How it is today. Read on the branch `release-prep/builder-3.3` at `b76752f98` on 4 December 2026:

- The reviewer's three reproductions, as the Executive reported them: on a product that never recorded adoption of the rule, a working session overwrote a tracked JSON file outside what its step writes, whose name is the record's place, and the step committed the overwrite as the record, though the manager wrote nothing; after a real merge conflict, the record the manager wrote was committed as the user's change by hand; an ordinary step of the specification committed the record together with three authored files.
- In the code: `trespass` leaves the record's place out by its name on every product; `apart` holds that place on every product; `namesCommitted` commits whatever lies there where the product records adoption; `told` leaves the record to a merge in progress, so the commit that completes the merge takes it as the user's; the commit of a step holds what the folder holds, the record among it.
- Builder is bound to rc.12. rc.13's reference check is stricter: every explicit local link or image target must exist, whatever its kind.

The Executive's ruling, to be built as a decision that amends D283:

1. A file is the names record only where the manager wrote it in this reading: the framework itself ran `stdo record-names --write` for the definition file, the product records adoption of the rule, and the file holds what that call wrote. The name alone establishes nothing.
2. Any other change at that place is an ordinary change: a trespass where a session wrote it outside what its step writes, the user's change by hand where the user did. On a product that records no adoption the place has no standing at all.
3. The record the manager wrote is the step's result in every path, after a merge or a merge conflict too; it is never the user's change by hand.
4. It is committed alone, in a commit of its own, never with the files a step or a session wrote.

Wanted:

1. Tests first: the three reproductions as cases that fail on `b76752f98`, then pass; and the two paths the reviewer exercised that no test covers: the record committed before main is taken in, and a record main holds that lags its pages, recovered on a ticket's branch.
2. The decision that builds the ruling, and the code.
3. The basis and the pins moved to rc.13 in their binding places, by the move script (D276); the names record written by the command; rc.13's reference check on Builder's definition with no breach, each dead link it finds repaired by hand.

Done when:

- The three cases fail on `b76752f98`, each for the reason the ruling names, and pass on the head.
- `stdo check-references --definition stdo_builder.json` on rc.13's manager and store: a valid predicate, 0 breaches.
- The type check, the tests and the compliance checks give, test by test, what the staged check of record on `62b5508ce` gave, with the new cases; the cases that wait on the outside assessment of the trial's query (D265) stop as there.

What stands:

- Guard rail 3: the check reads the pages as they are now.
- The ids of requirements, steps, acceptances and decisions are not renumbered.

Not in this ticket:

- The intent and the product definition.
- Ticket lanes, comments and other records: they keep what they recorded.
- The outside assessment of the trial's query (D265), which stays the owner's to start, and the folder handed to its assessor, which is made outside Builder once this ticket is closed.

## Triage, by hand

- kind: bug
- class: design_reframe
- enters: design
- ends: code

No requirement changes: REQ-ALG-008 already says what the framework itself writes is not returned and that a file a session changed outside what its step writes is; REQ-FLOW-003-S1 commits as the user's change by hand only what is still not committed once a step's result is; the Commit row of REQ-FLOW-001 gives the result of each step to the ticket's branch. What changes is which file the design takes as the framework's own, which D283 decided by its name. A new decision, the code and the tests follow. The move to rc.13 is a move of configuration on top, as in ticket 261204-082245-e749.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-009, on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term.

## Progress, 4 December 2026

By a Worker under the Executive of the method's ticket T-009, by hand, on `release-prep/builder-3.3` from `b76752f98`, first on the method's private candidate 3.3.0-rc.12, then on 3.3.0-rc.13.

- Tests first (`d7ecec531`, corrected in `d26b9a50d` and `59d079169`): 8 cases in `tests/references.scenario.test.ts`, 2 of which replace cases of D283; the 2 cases of D283 in `tests/cases/trespass.json` turned; S8's oracle, which now asks the manager whether a changed record is current. On the code of `b76752f98`, with rc.12's manager, each reproduction fails for the reason the ruling names:
  - On a product that records no adoption, a session overwrites a tracked file at the record's place, outside what its step writes: the run "waits for your answer on write-specification"; it does not wait for the user's ruling on a trespass.
  - After a merge of main git could not make, which the user resolved by hand: the run's first words, "This run first committed what lay uncommitted", name `stdo_hello.names.json` among the user's change by hand.
  - An ordinary step: the commit "step write-specification: the user is asked" holds `specification/INTENT.md` and three files more, the record among them.
  - Also failing there: a session that writes the record with the manager's command, and a session that rewrites the record by hand, are not named to the user; the user's rewrite of the record by hand is not named as the user's change by hand; on the branch of the simplest ticket, which takes up the record main holds lagging its pages, the step's own commit holds the record; and the 2 trespass cases.
  - Passing there, as coverage of the path the reviewer exercised: the record a stopped run left is committed alone at the next run's start, before main, which moved, is taken in.
- D284 (`c3b7bf926`): the record is the file the manager wrote in this reading, as the framework notes it; it is committed alone in every path; `trespass` no longer leaves its place out; `apart` holds it only where the product records adoption. With rc.12's manager the D284 cases pass, and the rest of `tests/references.scenario.test.ts` and `tests/algorithms.test.ts`.
- The move (`bede5ace8`), by the move script (D276), with the pins computed from rc.13's own sources: the manifest's sha256; the Purpose Context archive's sha256; the canonical provider's pin, the sha256 of `purpose_context/PUBLIC_MANIFEST.json` in that archive; the source provider's pin, that file at the method's commit B of rc.13, `fc44c2cf7`. 3 files, 9 lines; the index id unchanged. `stdo adopt --dry-run` is refused on the candidate's store, "STDO release is not installed: v3.3.0-rc.12". `stdo sync` verifies the basis; `stdo bootstrap` leaves the block in AGENTS.md and CLAUDE.md unchanged.
- The names record (`ccdf7f695`), by `stdo record-names --write`: 1 name added, D284's heading. rc.13's `stdo check-references --definition stdo_builder.json` then gave 0 breaches and 2 notes of a possible digest, both the commit id by which D284 named the head the reviewer read; D284 names that head by this ticket now (`7e6e61e6f`). rc.13's stricter reading of links, by which every explicit local link or image target must exist, finds no dead link in Builder's pages; none was repaired.

The adopter's cost: by hand, 16 files of the tenant, 426 lines added and 69 removed (the tests 3 files, the code 10, the design and instructions 3); by script, the binding's 3 files; by the manager's command, the record. The manager was asked 9 times of Builder's definition: rc.12's, `record-names` without `--write` 1; rc.13's, `adopt --dry-run` 1, refused, `sync` 1, `bootstrap` 2, `record-names` 2 and `check-references` 2.

## Result, 4 December 2026

Closed by hand by the Worker under the Executive of the method's ticket T-009, on `release-prep/builder-3.3`, whose tenant's code is that of `ccdf7f695`, on the method's private candidate 3.3.0-rc.13.

Done when, as built and checked:

- The three reproductions fail on `b76752f98`, each for the reason the ruling names, as above, and pass on `ccdf7f695`.
- `stdo check-references --definition stdo_builder.json` on rc.13's manager and store, the record current: a valid predicate, 0 breaches and 0 notes in 254 files, 5 not read (the 4 fixtures the definition declares and the licence), exit 0.
- The staged check on `ccdf7f695`, in the stages `tests/run.sh` orders, with rc.13's manager, compared with `62b5508ce` test by test: the type check passes; the tests but the cuts and the scale test, 1,125: 1,117 passed, 8 skipped, none failed, where `62b5508ce` gave 1,119: 1,111 passed, 8 skipped, none failed; the cuts, 143: 126 passed, 17 skipped, as there; the scale test, 2 of 2; the compliance checks, no break in 163 modules. The statuses differ only by title: 4 cases of `62b5508ce` are gone, the 2 trespass cases and the 2 reference cases of D283 that D284 replaces; 10 cases pass that it did not hold, those 4 under their new titles and 6 added. The files that wait on the outside assessment of the trial's query (D265) stop as there: `tests/context_inputs.test.ts` and `tests/context_provider.scenario.test.ts`, each with the same statuses. In the stage the first stopped one step earlier, its archive not yet in the check's cache; run alone once the cache held it, it stops on the trial's missing assessment, as on `62b5508ce`. S4 passed in the stage in 237.3 seconds, under its limit of 300.

Not in this ticket, for the Executive:

- D284's limit: a run killed between the manager's exit and the framework's note leaves the record unnoted; the next run commits it as the user's change by hand and names it in its first words.
- The outside assessment of the trial's query (D265), which stays the owner's to start.
