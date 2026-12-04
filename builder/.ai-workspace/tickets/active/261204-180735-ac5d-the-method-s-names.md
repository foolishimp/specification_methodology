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
