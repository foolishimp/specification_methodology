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

## Progress, 4 December 2026

By a Worker under the Executive of the method's ticket T-009, by hand, on `release-prep/builder-3.3` from `0d1e11389`, on the method's private candidate 3.3.0-rc.14.

- The move (`b6f94782a`), by the move script (D276), with the pins computed from rc.14's own sources: the manifest's sha256; the Purpose Context archive's sha256; the canonical provider's pin, the sha256 of `purpose_context/PUBLIC_MANIFEST.json` in that archive; the source provider's pin, that file at the method's commit B of rc.14, `b51c185fb`. Both manifests name rc.14 and its manifest as the provider's method. 3 files, 9 lines; the index id unchanged. `stdo adopt --dry-run` is refused on the candidate's store, "STDO release is not installed: v3.3.0-rc.13". `stdo sync` verifies the basis; `stdo bootstrap` leaves the block in `AGENTS.md` and `CLAUDE.md` unchanged.
- The names record is current after the move: `stdo record-names --write` adds and drops nothing and writes nothing.
- rc.14's `stdo check-references --definition stdo_builder.json`: a valid predicate, 0 breaches and 0 notes in 254 files, 5 not read (the 4 fixtures the definition declares and the licence), no destination listed as not checked, exit 0. rc.14's stricter reading finds no dead reference in Builder's pages, so none was repaired.
- The new key. rc.14's report on the definition holds every key rc.13's held, the entries of `not_read` in the same shape, and one more, `destinations_not_checked`. The checks service reads `breaches`, `notes`, `not_read`, `invalid`, `standing`, `valid` and `error`, and no other key, so a destination listed as not checked is neither a breach nor a note to it. On a scratch copy of Builder with one external link added to a page, rc.14's check lists that link as not checked and still gives a valid predicate, 0 breaches and 0 notes, exit 0, which the service takes as a pass with no note.

The adopter's cost: by script, the binding's 3 files; by hand, nothing. rc.14's manager was asked 8 times of Builder's definition: `check-references` 2, `adopt --dry-run` 1, refused, `sync` 1, `bootstrap` 2 and `record-names` 2; and twice of the scratch copy.

## Result, 4 December 2026

Closed by hand by the Worker under the Executive of the method's ticket T-009, on `release-prep/builder-3.3`, whose tenant's code is that of `b6f94782a`, on the method's private candidate 3.3.0-rc.14.

Done when, as built and checked:

- `stdo check-references --definition stdo_builder.json` on rc.14's manager and store: a valid predicate, 0 breaches, 0 notes, no destination listed as not checked, as above.
- The staged check on `b6f94782a`, in the stages `tests/run.sh` orders, with rc.14's manager, compared with `ccdf7f695` test by test: the type check passes; the tests but the cuts and the scale test, 1,125: 1,107 passed, 17 skipped, 1 failed; the cuts, 143: 126 passed, 17 skipped, as there; the scale test, 2 of 2; the compliance checks, no break in 163 modules. Two files differ, each under the stage's load:
  - `tests/s4.scenario.test.ts`: its first hook passed its limit of 300 seconds, at 301.0, so its 9 tests were skipped. Run alone, 9 of 9 pass in 118.9 seconds. On `ccdf7f695` it passed in the stage in 237.3.
  - `tests/marks.test.ts`, the case of a process whose command changes between the lines the framework reads of it: in the stage the framework found the process alive under the session's mark, where the case expects it cannot place it. Run alone, the file passes, 7 of 7. Tickets 261202-042649-f649 and 261204-082245-e749 record a process test of this file failing under the stage's load and passing alone.
- The files that wait on the outside assessment of the trial's query (D265) stop as on `ccdf7f695`, with the same statuses: `tests/context_inputs.test.ts`, 2 passed and 7 skipped, and `tests/context_provider.scenario.test.ts`, 17 skipped. The check's cache held rc.14's Purpose Context archive before the stage, put there by hand where the script's message names, so the first stops in the stage on the trial's missing assessment.

Not in this ticket, for the Executive:

- The outside assessment of the trial's query (D265), which stays the owner's to start.
