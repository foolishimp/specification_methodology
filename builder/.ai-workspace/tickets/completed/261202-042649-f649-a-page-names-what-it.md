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

## Progress, 3 December 2026

By a Worker under the Executive of the method's ticket T-009, by hand, on `release-prep/builder-3.3` from `728321d6f`, on the method's private candidate 3.3.0-rc.10. The ticket stays active: the rule is not adopted.

- The move. The scripted move onto the candidate (`4236bf45e`) touched 3 authored files and 12 lines: the package manifest's binding 7, the trial's query 1, the definition file 4, two of them the schema's address and the override's address of ODD, which named the release. The definition then declares what the candidate's schema allows (`3dac32efa`): the schema by its identity, the override's `basis`, `what.dependencies` for the row of the least git version, the build tenant's `fixtures`, and the bootstrap's entrypoint by its place. The same move run again from there touches the binding places alone: 3 files, 9 lines.
- The measure, `stdo check-references --definition stdo_builder.json --json`: 149 at `728321d6f` (ordinal 102, release version 38, version in a name 3, content digest 3, line range 2, section number 1), 149 after the move, 138 after the declarations (ordinal 101, release version 37), 5 at `af5343c6a` and at `3e57605f5` (ordinal 3, release version 2). The intent and the product definition carry none.
- The repairs: D280, each place named by its name (`5769bdd13`, `4ca0603c6`, `db81261a7`, `2984f9b3b`, `3e57605f5`); D281, set-up names the bootstrap's entrypoint by its place, as the release's template does (`4a3db53f5`, `af5343c6a`); D279 amended, a run says every place the check did not read on any attempt (`ae27b563f`, `ddf70f563`).
- The check of the tenant, in the stages `tests/run.sh` orders, with the candidate's manager, on `af5343c6a`: the type check passes; the tests but the cuts and the scale test, 1,110: 1,100 passed, 8 skipped, 2 failed, the binding test on an index id D280 stated, repaired at `3e57605f5`, and a test of a process that changes its command, which failed under the stage's load and passes alone, 7 of 7; the cuts, 143: 126 passed, 17 skipped; the scale test, 2 of 2; the compliance checks, no break in 163 modules. On `3e57605f5` the first stage again: 1,110, 1,102 passed, 8 skipped, none failed. In each, the cases with a real provider, and the test of the inputs named for them, stop for want of their inputs.
- The full entry, `tests/run.sh`, stops before the type check and any test, at the context inputs: "context inputs: the trial of the tests is a folder with no hello/assessment.json, at build_tenants/typescript/tests/fixtures/context/hello/assessment.json".
- A run on the candidate's manager whose check listed a place it did not read, a symlink under the requirements, said it once, after the run's ending (D279).

What remains:

- Five lines the check reports are lawful and stay as they are (D280, "What stays, though the check reports it"): `build_tenants/typescript/tests/cases/trespass.json` lines 182 and 206, a case's content token; D50 of the decisions and `build_tenants/typescript/src/kit/exclusive_hold.ts` line 16, a comparison of the hold's file numbers; `build_tenants/typescript/tests/scenario_driver.ts` line 241, a place in the file system. The method's check reads each by its form, and its known limits give no waiver. Whose: the Executive's ruling, on the check or on these lines. Until then the definition records no adoption, and the judged check is not shown.
- The outside assessment of the trial's query (D265): the full entry and the cases with a real provider wait on it.

## Result, 3 December 2026

Closed by hand by a Worker under the Executive of the method's ticket T-009, on `release-prep/builder-3.3` at `c3f271212`, on the method's private candidate 3.3.0-rc.10. That commit names the five lines "What remains" listed (D280), so none is left with a reason, and the definition records that the product adopted reference binding.

Done when, as built and checked on `c3f271212`:

- The one binding place: `tests/binding.test.ts`, 6 of 6. The release set-up names, the archive, the provider pins, the index id and the trial's pins are read from the package manifest's binding, and stand elsewhere only in the definition file and the trial's query.
- `tests/cut_changed.test.ts`, 4 of 4: a copy with only the binding changed is cut, and its bundle and note follow.
- `tests/references.scenario.test.ts`, 12 of 12: with stand-in managers that have the command and that have not (REQ-METHOD-007-A1 to A7), and with the candidate's manager through `STDO_REFERENCE_MANAGER`.
- Builder's definition, `stdo check-references --definition stdo_builder.json` on the candidate's manager: a predicate, adoption recorded, 0 breaches in 254 files.
- Every other acceptance as before, compared test by test with the runs on `3e57605f5` and `af5343c6a`: the type check passes; the tests but the cuts and the scale test, 1,110: 1,101 passed, 8 skipped, 1 failed, the process test of `tests/marks.test.ts` under the stage's load, which passes alone, 7 of 7, as before; the cuts, 143: 126 passed, 17 skipped; the scale test, 2 of 2; the compliance checks, no break in 163 modules. No other test changed status.

The cases with a real provider, and the test of the inputs named for them, still stop for want of the outside assessment of the trial's query (D265). That assessment is not in this ticket and stays the owner's to start.
