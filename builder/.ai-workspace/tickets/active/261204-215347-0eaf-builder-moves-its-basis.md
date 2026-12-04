Builder moves its basis from the method's private candidate 3.3.0-rc.13 to the private candidate 3.3.0-rc.14 and keeps the Reference binding rule there. rc.14 keeps the rule and reads every destination of a link and of the definition's fields once: a path from `/` is a dead citation; a placeholder is a whole path or a whole fragment; a page's fragment is checked whatever it opens with; a path must name a file in the letter case the file system holds; a field of the Product Definition that names a file of any kind must name one that exists; a destination with a scheme or a host is listed as not checked, after the summary and in the JSON as `destinations_not_checked` (the release note of rc.14, "Changes to the manager"). This ticket does not change the intent or the product definition.

How it is today. Read on the branch `release-prep/builder-3.3` at `0d1e11389` on 4 December 2026, and checked with rc.14's manager, `stdo check-references --definition stdo_builder.json --json`:

- On rc.14's private store, which does not hold rc.13: a predicate, 0 breaches and 0 notes in 254 files, invalid for one reason alone: without the basis, a predicate cannot resolve the citations of the method's standards, of which "186 cite them in plain words". 5 places are not read: the 4 fixtures the definition declares and the licence. No destination is listed as not checked.
- The basis, the Purpose Context archive, its two provider pins and the trial query's sha256 name rc.13, in their binding places: the definition, the tenant's package manifest and the trial's query.
- The checks service reads the report's `breaches`, `notes`, `not_read`, `invalid`, `standing`, `valid` and `error`, and no other key (`src/services/checks.ts`).

Wanted:

1. The basis and the pins moved to rc.14 in their binding places, by the move script (D276), and the release's own step for a move within the version line run where it can run.
2. The names record written by the command, and rc.14's check a predicate with no breach; each dead reference the stricter check finds repaired by hand.
3. The new key of the check's report shown to be neither a breach nor a note to the checks service.

Done when:

- `stdo check-references --definition stdo_builder.json` on rc.14's manager and store: a valid predicate, 0 breaches; its notes and the destinations it lists as not checked are given.
- The type check, the tests and the compliance checks give, test by test, what the staged check of record on `ccdf7f695` gave; the cases that wait on the outside assessment of the trial's query (D265) stop as there.

What stands:

- Guard rail 3: the check reads the pages as they are now.
- The ids of requirements, steps, acceptances and decisions are not renumbered.

Not in this ticket:

- The intent and the product definition.
- Ticket lanes, comments and other records: they keep what they recorded.
- The outside assessment of the trial's query (D265), which stays the owner's to start, and the folder handed to its assessor, which is made outside Builder once this ticket is closed.

## Triage, by hand

- kind: chore
- class: realization_refactor
- enters: code
- ends: code

It is a move of configuration: the release and the pins Builder is bound to change in their binding places, and a dead reference the stricter check finds is repaired by hand. No requirement, design decision, intent or product sentence changes; the check and the tests are the proof of no upstream drift. If the move needs a design change, the work stops and the ticket is triaged again.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-009, on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term.
