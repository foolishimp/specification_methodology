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
