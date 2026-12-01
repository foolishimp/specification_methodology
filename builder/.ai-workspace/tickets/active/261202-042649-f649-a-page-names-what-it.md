A page names what it cites by a stable name, and Builder keeps each exact identity in one place. The method release that follows the private cut 3.3.0-rc.7 gains a binding rule, "Reference binding" (SPEC_METHOD): a page depends on a stable name, never on a release version, a content digest or a position (a section number, an ordinal, a line range); the release a product stands on is bound in one place; exact values live only in binding places, generated records and evidence. The method's manager gains a command that checks it, `stdo check-references --definition <file>` (PRODUCT_DEFINITION, "Reference check"). A product on an earlier basis adopts the rule by its own work item; this is Builder's. This ticket does not change the intent or the product definition.

How it is today. Read in the source on the branch `release-prep/builder-3.3` at `d3cd9a29a` on 2 December 2026, and checked with the manager's command from the method's work branch at `38be1d012`, against `stdo_builder.json`.

- The check reports 1,053 breaches in 112 of 246 files: ordinal 464, section number 176, release version 173, content digest 101, version in a name 66, line range 56, numbered heading 17. By group: design 397, tests 376, src 106, scripts 101, requirements 62, GOALS 6, packaging 3, PRODUCT 2. INTENT.md has none. (The same check at the method's step 2 reported 994; it has since learned more ordinal words, two-part versions and longer abbreviated ids.)
- The method release Builder gives to products, `RELEASE` in `src/library/library.ts`, is typed again in `scripts/context_inputs.mjs`, in tests, in `packaging/CONTEXT_BINDING.example.json`, in `tests/README.md` and in the decisions D262, D265 and D266. So are the pins of the Purpose Context archive and providers and the index id. The move from the candidate rc.6 to rc.7, with no change of meaning, changed 15 files.
- A session that writes a product's specification or design reads nothing of the method, so it cannot keep a rule of the method by remembering it. Nothing checks what it writes against that rule.

Wanted:

1. One binding place for what Builder gives and tests on: the method release set-up names where the user names none, and the Purpose Context archive, its provider pins, its index id and the trial's pins. Code, scripts, tests and the example binding read it there or are written from it at the cut; pages name it by its role. Changing the bound release touches that one authored file.
2. The framework checks the pages of a product's specification and design by the method's reference check, as a check the governing graph declares, in the place it runs its other checks. A breach is that check's no. The packet's check line says in one clause that pages name things by stable name and that the framework checks it. Where the method's manager the framework runs has no such command, the framework says so once in the run's words and runs no such check.
3. Builder's own pages and code brought to the rule with no change of meaning: references into the method by member and heading; Builder's requirements, steps, acceptances and decisions cited by ids that are never renumbered; test oracles that pin a path and a line repaired to stable names; versions and digests moved to the binding place; versions in names renamed where the name is Builder's.

Done when:

- A test shows every reader of the bound release, pins and index id takes them from the one binding place, and that the values stand in no other authored file of the tenant but the evidence subject of the trial.
- `tests/cut_changed.test.ts`: a copy of the source with only the binding changed is cut, and its bundle and note follow.
- With a stand-in manager that has the command and one that has not, on a built product: a breach written into the requirements fails that check, the step is left open and what the check found names the line; with no command, the run says so once and the step closes as before. With the manager of the method's source, through a test wrapper, the same holds on the real command.
- Builder's own definition, checked by the method's command, gives no breach, or each one left is listed with its reason and whose it is.
- Every other acceptance passes as it does now.

What stands:

- Guard rail 1: the framework, not the agent, runs the check and decides by it; the check is deterministic.
- Guard rail 3: the check reads the pages as they are now.
- Guard rail 5: the packet's clause names the rule and the check, and copies nothing of the method.
- Guard rail 7: the clause says what the pages must hold, not how the session writes them.
- The product definition's term "Check": a test that the graph declares of an asset, which the framework runs and which uses no language model.

Not in this ticket:

- The intent and the product definition. Their two references by section number ("section 5" of the method's outcome-driven development standard) are listed for the owner.
- Ticket lanes, comments and other records: they are records and keep what they recorded.
- A change of the method release, the trial query or its assessment.

## Triage, by hand

- kind: bug
- class: requirement_reprice
- enters: requirements
- ends: code

It enters at the requirements. Item 2 changes what the graph language, the method's graph and the brief state: a new kind of check, declared on the specification and design. Items 1 and 3 are a realisation refactor under the same ticket: they change ids and references, not truth; the acceptance lines gain ids in their requirement's own form so tests and decisions can cite them. The design, the tests and the code follow. The intent and the product definition do not change.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-009 (step 7), on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term.
