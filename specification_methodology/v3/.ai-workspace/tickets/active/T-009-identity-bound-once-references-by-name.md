# T-009 An identity is bound once; every other page refers by a stable name

| Field | Value |
|---|---|
| id | T-009 |
| title | An identity is bound once; every other page refers by a stable name |
| type | defect (structural) |
| ticket_category | implementation_migration |
| status | active, all of it in 3.3.0: the rule, the tools for it, and the method's own pages brought to the rule |
| priority | set by the owner |
| owner | Jim |
| assigned | none |
| goal | A change to a release, a file or a section order repairs one generated record, not every page that mentions it. |
| change_class | `requirement_reprice` (proposed; the owner may rule it `product_reprice`) |
| re_entry_point | this source project's requirements, then the standards |
| intake_source | Owner, 1 Dec 2026: "when i have them build specifications and world models, a significant effort is spent refactoring versions numbers or identities witin documents, any time anything changes every refernce is broken and everthing needs to be repaired with cascading complexity"; then "this is a monumental waste of tokens when we should be applying every best of breed process for low coupling, inversion of control patterns, binding strategies, modularity etc." |
| owner ruling | 1 Dec 2026: "STDO internally violates this, but its stable and so not worth refactoring, thats probably a 3.4 rework, but for 3.3.0 new projects would adopt its guidance" |
| owner ruling 2 | 1 Dec 2026: "so we need to make this a constitutional process that we can late self adopt, and change for the installer etc." Executive's reading: 3.3.0 states it as a binding rule of the method with an adoption clause (a new project follows it from the start; a governed product and the method itself adopt it by their own work item); the method's self-adoption and the installer and manager changes come later, in Part B. If he meant installer changes in 3.3.0, Part A grows |
| owner ruling 3 | 1 Dec 2026: "i feel there is no value delayng this for 3.3.0, that i make this a feature of 3.3.0". Executive's reading: the rule and the tools that make a new project able to keep it (the manager's check, one binding place, the generated record of exact values) are in 3.3.0. Rewriting the method's own pages stays later by ruling 1 ("its stable and so not worth refactoring"), unless he says otherwise. Evidence scoped to the sections it rests on is sized before it is admitted, because it changes another Product (Purpose Context) |
| owner ruling 4 | 1 Dec 2026: "changing stdo is what i'm saying, moving it to our own rules as an example of what is correct. if i put a bad example into a context it will poison the attention". This corrects the Executive's reading of rulings 2 and 3: the method's own pages are brought to the rule in 3.3.0. Nothing of this ticket is deferred except by a later ruling |
| owner ruling 5 | 1 Dec 2026: "we can take 3.3.0 RC7 as a stable basis, but i cannot release with such a fundamental token burner". So rc.7 is not released; it stays frozen as the private basis this work stands on, and 3.3.0 is the cut that follows this ticket |
| owner, on scope | 1 Dec 2026: "i accept this is a major change, but its the value change needed" |
| owner, on the source project's own pages | 2 Dec 2026, asked whether they wait until after the cut: "yes work through it, i should have mandated this from the start". Executive's reading: all of it is worked through before the cut, the source project's specification pages included; its PRODUCT.md edits are a separate commit for his acceptance |
| dependencies | Part A changes the payload, so 3.3.0 is a new cut (rc.8) and rc.7's index, archives, Builder pins and assessor handoff are redone once |
| created_at | 2026-12-01 |

## The defect, with the evidence in hand

Authored pages carry identities that change for reasons unrelated to the page's meaning.

- Moving Builder from candidate rc.6 to rc.7, with no change of meaning: 15 files, 135 lines added, 98 removed (`5520d3f40..bed8d5777`). The move before it: 16 files.
- Rebuilding the Purpose Context index on rc.7: six rules amended because their grounds are anchored by line range.
- An outside verdict binds the whole cut, so any repair voids it.
- The method's own pages cite sections by number about 4,600 times (pattern count, unchecked), and a model writing a product's specification copies that pattern.

## Four kinds of identity, and the rule for each

| Kind | Today | Rule |
|---|---|---|
| Release identity | copied into the definition, start-up block, README, tests, fixtures, decisions | bound in one file; every other page says "the basis" |
| Content digest | quoted in authored text, which is itself hashed | held only in a generated lock; never in authored text |
| Position (section number, ordinal id, line range) | cited directly | cited by stable name; position computed at read time |
| Identity in a name (index id, archive name) | version inside the name | name states purpose; version lives in the lock |

## Design, in the terms the owner named

- **Low coupling.** A page depends on a name, never on a version, digest or position.
- **Inversion of control.** A page does not say which release it stands on. The product definition is the one composition root; the manager resolves a name to the exact member at read time and hands it to the session (the packet already does this in Builder).
- **Binding strategy.** Authored text binds late, by name. Exact binding exists in one place, a generated lock, as a package manifest and its lock file do. Evidence (a verdict, a qualification) binds exactly, but to the digests of the sections it rests on, so an unrelated change does not void it.
- **Modularity.** Each page publishes a stable interface: named sections and ids that are never renumbered. Reordering inside a page breaks no consumer. A reference breaks only when the named thing is removed or changes meaning.
- **One source, generated views.** Anything that must repeat an identity for a reader is generated and never edited.
- **Enforcement.** The manager's check refuses a version, digest, section number or line range in authored text outside the owning file. Without this a model reintroduces the pattern.

## Done when (draft, for the owner to amend)

1. A new cut of the method changes one generated file in a governed product and no authored page.
2. Inserting a section, requirement or decision changes no existing reference.
3. The manager's check fails a page that copies an identity, and passes the method's own pages and Builder's.
4. Editing a section voids only the evidence that rests on that section.
5. Measured on Builder: the rc.6 to rc.7 move, replayed, touches one file.

## Parts (after ruling 4; all in 3.3.0)

1. **The rule**, at one owner, written as one the method itself keeps. In work, with a census of every breach in the payload by kind and member.
2. **The check**, in the manager, built first as the test: it refuses a copied identity in authored pages and exempts owners by kind.
3. **The method's own pages** brought to zero breaches under that check; frames regenerated; consumers of section references repaired (Purpose Context anchors, Builder's graph terms, the section reader).
4. **One binding place and the generated record** in the installer and manager.
5. **Evidence scoped to what it rests on**: sized first, because it changes Purpose Context's verdict contract.
6. One review of the whole change, then the cut (rc.8), then the index, archives, Builder and the assessor handoff once.

## Builder (owner, 1 Dec 2026: "how is builder impacted, it should comply")

Builder is brought to the rule before its release, by its own ticket in its own lanes:

1. One binding for the method release Builder gives to products; the context inputs, fixtures, example binding, test pages and decision text derive from it or are generated.
2. Builder's authored pages pass the manager's check.
3. Its graph's method terms follow the method's headings as they stand after the rewrite.
4. A session that writes a product's specification or design meets the rule, and the framework runs the check on what the session wrote.
5. Measured: the next release move touches one file.

Not the Executive's to edit: `INTENT.md` and `PRODUCT.md`; breaches there are listed for the owner.

## Work record

| Step | Result |
|---|---|
| 1. The rule and the census | done 1 Dec: work branch `release-prep/stdo-3.3` head `f9edcd4b6`. The rule is the subsection "Reference binding" of the Spec Method, with its requirement first and an adoption clause; pointers from the bootstrapping procedure, the writing guide, Getting Started and two frames; source checks pass (127 frame tests, 4,732 links, package check on 97 members). Census by a rerunnable script (`census.py`, `CENSUS.json`): in 51 authored members, 6,689 positional references (4,380 by section number, 1,685 links to numbered-heading anchors, 560 numbered steps, items, rows or routes, 39 ordinal words, 25 "section N"), 32 version names, 45 versions inside names, 1 digest; 262 of 1,152 headings carry numbers and dropping them causes no title collision. By script from a number-to-heading map: 4,187 section references and the 1,685 links; needing reading: 295 section references, the 560 numbered parts and the 39 ordinals. A new project can keep the rule with the tools as they are. Tool changes the rule implies: the definition's schema address derived from the basis, a generated record of exact values, the check, the frame generator's labels and the section reader's heading without numbers, index grounds by heading |
| 2. The check, in the manager | done 2 Dec: work branch head `b9d4d141f`. Command `stdo check-references --definition <file>`; it learns authored surfaces from the definition and exempts by kind (binding places, release records, generated records and regions, third-party text), with no waiver list; stated once at the Product Definition standard's "Reference check". Eight kinds, each tested against its nearest lawful text. On the release payload: 7,224 breaches in 53 of 80 files (section number 4,496; numbered anchor 1,732; ordinal 650; numbered heading 271; version in a name 47; release version 28); differences from the census explained line by line. False breaches: 0 in a random 120 of the large kinds and 0 in 84 held out on Builder; it misses some ordinal words on purpose. Manager suite 233 tests, 12 new, the same 2 failures as before (an old installed release absent). A new project made from the shipped templates fails on 26 lines of the frame-basis template: the first target of step 3. Builder, read-only: 994 breaches in 108 of 246 files (ordinal 405, section number 176, release version 173, digest 101, version in a name 66, line range 56, numbered heading 17); INTENT.md none; PRODUCT.md two ("section 5", lines 23 and 114), the owner's. Executive's rulings for step 3: a test input that holds a breach on purpose is exempt by living where the definition declares check fixtures, and an oracle that pins a path and line is a breach to repair; a protocol or scheme id such as `stable-v1` is an id; tenant trees outside the release payload are not in this ticket |
| 3. The method's own pages to zero under the check | done 2 Dec, with three checks open: work branch head `f49ad8595`. The release payload is at zero breaches; a new project made from the shipped templates passes. Proof: 6,632 references resolve to the same target text as before, none unresolved; 36 read by hand. 271 headings lost their numbers; 307 table rows, 52 discriminators and 22 lists gained ids; 412 edits by reading. Consumers repaired: frame labels, the section reader's call, the templates, 128 glossary locators, and the Getting Started recipe, which now takes the release from one variable. The check gained two cases (a value a schema fixes is a protocol id; "claim 9" and a tag in a URL are reported). Open: `ticket-build` exceeds both byte limits (20,675 against 20,000; 45,040 against 44,000) because heading words are longer than numbers; one manager test fails that also fails at the step's start; nine references the Worker was unsure of, listed for the review. Index rules whose grounds moved: 39 of 40 in one index and 105 of 113 in the other, which is the defect this ticket names, measured. Not in the payload and not yet brought to the rule: the source project's own specification pages (1,021 breaches, 685 of them in the predecessor claims record) and its PRODUCT.md (55) |
| 4. Close the three open checks; the installer's single binding | done 2 Dec: work branch head `6017dab04`. `ticket-build` is within both limits again (19,990 and 43,884) with no limit raised. The failing manager test was the Worker's Python lacking a declared extra, not a defect; the suite's two remaining failures need an old release installed under the home directory and fail the same way on rc.7's source. The rule now says a protocol or scheme identifier a schema fixes is an id. The ten contributions have ids PL-1 to PL-10. The nine doubtful references were each read on both sides and are correct. **One binding place**: a definition's schema address is now the schema's own identifier and names no release; the manager reads the schema from the basis; existing definitions keep verifying; a new project made by the recipe holds its release on one authored line and adopting another release changes only that. No generated record of exact values is needed: after two templates stopped asking for a version and a digest, nothing a product authors has to copy one. Close: payload 0 breaches in 80 files; a fresh project from all shipped templates 0; proof 0 unresolved; 128 frame tests, 15 frame declarations within limits, 6,583 links, package check on 97 members all pass. For the cut: the release note must state the check and the schema address change; `adopt --dry-run` cannot see a schema identifier mismatch (the real adopt refuses before writing) |
| 5. The source project's own specification pages to the rule | done 2 Dec as far as edits without an owner's ruling go: work branch head `0a25591ef`. Breaches on declared current pages 391 to 60; 237 edits in 30 files, each proved to keep its target; payload still 0; all source checks pass. Separate commits for the owner to accept alone: PRODUCT.md `801c543a0` (36 edits, 51 of 55 breaches), AGENTS.md and CLAUDE.md `184888e7e`. Not rewritten: the predecessor claims record (684, a record of an immutable release) and the two tenant trees (33,007, outside the release). The 60 left each need a ruling: pages whose file names carry a version (`STDO_3_0_4.md`, `STDO_3_0_1.md`, `RELEASE_3_1.md`) and the 20 links to them; records that sit among the requirements and belong in a record lane; binding places the definition locates that the check does not yet recognise (the a_c dependency pins, the frame basis's projection digest); the definition still declaring both tenant trees as current HOW while PRODUCT.md says two tenants supply it. Stale statements found and listed, not corrected (the 3.0.4 builder, the 3.1 corrective cut, the pen statement). Check gaps found: abbreviated commit ids of 15 characters and two-part versions are missed. Record: `STEP5.md` in the work directory on the branch |
| 6. Context index grounds by heading (Purpose Context); the two check gaps; binding places the definition locates | done 2 Dec: work branch head `38be1d012`. A rule's ground is authored as member and heading (for example ACTIVATION, "Effects"); extents and digests live in generated records; new requirements PC-G01 to PC-G05; Purpose Context's INTENT.md and PRODUCT.md untouched. Both indexes converted from the rc.7 ranges by script (264 ranges; 191 exact, 73 widened to the smallest named unit), every residual difference read; both build reproducibly. Controls kept as tests: a paragraph inserted above a ground marks no rule; one sentence edited marks exactly the rules resting on it (five). Index ids no longer carry a release: `stdo-sdlc-workflow`, `stdo-python-pure-refactor`; Builder's binding and three tests must follow. The check now reports abbreviated commit ids and two-part versions, and exempts by property a page the definition locates as a composition contract or frame basis. Sized, not built, and the owner's decision: a verdict that survives an unrelated change needs a second, scoped kind of claim binding the query, the selection, the selected rules' ground digests and each covered member's ungrounded remainder; about 10 files and 12 tests. Found: the frame tooling pins a digest of each whole owner file, so an edit no frame routes to failed 17 frame checks: the same defect, to repair before the cut. Purpose Context's own pages: PRODUCT.md 20 breaches for the owner; history in three pages needs rulings; its generated records are not yet recognised by the check as generated |
| 7. Builder to the rule, by its own ticket | started 2 Dec |
| 8. One review, then the cut, then index, archives, Builder pins and assessor handoff once | last |
