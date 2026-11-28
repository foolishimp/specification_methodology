# T-008 STDO 3.3: cut the redundant areas out of the release build and into research lines

| Field | Value |
|---|---|
| id | T-008 |
| title | STDO 3.3: cut the redundant areas out of the release build and into research lines |
| type | feature |
| ticket_category | implementation_migration |
| status | backlog |
| priority | set by the owner |
| owner | Jim |
| assigned | Codex (pen for `build_tenants/common/`); Builder work in package F is assigned separately |
| goal | The 3.3 release holds only the method a working session and a product owner use. |
| change_intent | Remove from the release the members that exist to compensate for limits of attention and capability that current models no longer have. Keep them, with their history, as research lines outside the release. |
| change_class | `intent_reprice` (see "Why this is an intent change") |
| re_entry_point | `specification/INTENT.md` of this source project, then `specification/PRODUCT.md`, then requirements, then the standards |
| migration_strategy | move, then repair every consumer, then cut; no compatibility copies in the release |
| library_usage | none |
| library_rationale | The work removes members and repairs references; it builds no code on a library. |
| intake_source | Owner instruction, 28 Nov 2026: "prepare a detailed ticket for 3.3 release which cuts redundant areas out of the release build and into research lines as suggested". The suggestion is the Executive's review of the same day, restated below. |
| affected_boundary | The standards tree of this source project; its product definition; the consumers named in "Consumers" |
| dependencies | The owner's decisions D1 to D6 below. D1 blocks everything. |
| triaged_at | 2026-11-28 |
| created_at | 2026-11-28 |
| updated_at | 2026-11-28 |

Paths below are relative to `specification_methodology/v3/` unless they start
with a product folder of the repository. "The standards" means
`build_tenants/common/standards/`.

## What the owner asked for and why

The review of 28 November graded each area of the method by one test. A rule
that compensates for an actor's limited attention or capability loses value as
models improve. A rule about who decides, what counts as truth and who may
judge whose work does not. The areas that failed the test are cut from the
release here. The areas that passed, and the areas where the rule is sound but
the apparatus is heavy, stay as they are in this ticket.

The released standards measure 456,324 words (cut `v3.1.0-rc.3`). The members
this ticket removes measure about 231,000 of them. One figure shows the
problem: the only product that runs the method mechanically, Builder, names
three sections of the standards in its governing graph (two of SPEC_METHOD, one
of TICKETS) and one section more for its packet (REFERENCE_FRAME section 11).

## Why this is an intent change

The accepted intent and product definition of this source project state the
members this ticket removes. No standards file may change before the owner has
accepted new wording for them.

- `specification/INTENT.md` line 15: "The product consists of method documents
  and their interpretation in the axiomatic calculus, a_c."
- `specification/INTENT.md` line 27: "The product is a standalone body of
  method documents and their formal representation in the axiomatic calculus,
  a_c."
- `specification/PRODUCT.md` line 5: the same statement, as the product's
  definition.
- `specification/PRODUCT.md` lines 113 to 120: the pillars table, with the
  rows "Algebraic calculus", "Reference frames", "Computational calculus and
  execution binding" and "Axiomatic calculus".
- `specification/PRODUCT.md` line 173: "Profiles include outcome-driven
  development of typed graph programs, user-interface construction from typed
  state and messages, and world modelling over authoritative source systems."
- `specification/PRODUCT.md` line 175: the a_c interpretation of the method.
- `specification/requirements/A_C_DEPENDENCY.md`, `PRINCIPLES.md`,
  `PREDECESSOR_CLAIMS.md` and `PROOF_READER.md` rest on those statements.

Package A drafts the new wording. The owner accepts it or changes it. The
Worker does not treat a draft as accepted.

## Scope

### Leaves the release (moves to a research line)

| Member | Words | Research line |
|---|---|---|
| `frames/` (14 verbatim frames and `FRAME_INPUTS.json`) | 173,168 | `context-surfaces` |
| `GLOSSARY.md` | 3,535 | `context-surfaces` |
| `AXIOMATIC_CALCULUS.md` | 12,430 | `formal-calculus` |
| `TRAVERSAL_OCCURRENCE.md` | 13,418 | `formal-calculus` |
| `examples/DETERMINISTIC_CONTRACTS.md`, `examples/deterministic_contracts.py` | 1,867 | `formal-calculus` |
| `WORLD_MODEL.md` | 11,535 | `world-model` |
| `ODD.md` | 8,868 | `graph-development` |
| `UX.md` | 8,113 | `interface-profile` |

Each frame moves whole. The two frames that copy cut members
(`ac-task-a.md`, `traversal-task-f.md`) go with the other frames to
`context-surfaces`, because the frame tooling reads them as one set.

### Stays in the release, unchanged except for reference repair

FOUNDATIONS, REFERENCE_FRAME, ACTIVATION, IDENTITY, EVALUATION, SPEC_METHOD,
PRODUCT_DEFINITION, ASSURANCE, TICKETS, RELEASE, CONFORMANCE, PROFILES,
EXECUTIVE_BASELINE, DESIGN_MODULE, SDLC_DEFAULTS, POSTING_GUIDE,
WRITING_GUIDE, the README, `schemas/`, `templates/`, the other examples,
`documentation/`, `tooling/`, and the plugin with its five skills.

### Out of scope, by decision of this ticket

- **The commitment tags on each clause** (`(P0, P2)` and the like: about
  1,200 in the kept members), the family tables and the non-entailment
  arguments. The review graded them redundant. Removing them edits every kept
  member and changes every section digest, for no change a user would notice
  in 3.3. They get a ticket of their own after 3.3 if the owner wants it.
- **The heavy apparatus inside kept members** (frame sets and coverage
  ledgers, sprints and escrow, the testing taxonomy, the twelve specialist
  families, module taxonomy). The review said to trim these only as a product
  needs it.
- **Any change to a rule's meaning.** Where a kept rule cites a cut member,
  the citation is repaired by the rule in package C. No kept rule is
  strengthened, weakened or reworded beyond that.
- **Released cuts, tags, installed stores and release pages.** Every earlier
  release stays as it is. A consumer pinned to an earlier cut keeps every
  member that cut holds.

## Decisions the owner makes before work starts

Each has the Executive's recommendation. D1 is required; the others take the
recommendation if the owner says nothing against it at the time D1 is
accepted.

| | Decision | Recommendation |
|---|---|---|
| D1 | The new wording of the intent and the product definition (package A). | Required. The product is the method documents. A formal interpretation is research that may inform them and is not part of the product. |
| D2 | Where the research lines live. | `specification_methodology/v3/research/<line>/`, in this repository, outside `build_tenants/`, in no release manifest. One README per line. |
| D3 | The version of the standards cut. | `v3.3.0`, so the standards, Builder and the bundle carry one number. Members are removed, so the cut is not a patch of 3.1.0. |
| D4 | What replaces `frames/bootstrap.md` as the entry point of a governed product. | A new hand-written member `BOOTSTRAP.md`, at most 1,500 words, that copies no section: what the method is, how to resolve the basis and the one product definition, the result values by name, and links to the owning sections. The bootstrap frame is 13,632 words and is read at every entry. |
| D5 | The sections of DESIGN_MODULE that exist to align with the cut profiles (section 2, "Graph-execution alignment and escalation"; 14 links to UX, 7 to ODD). | Keep the design rule each sentence states, remove the alignment to the cut profile, and move a passage to the research line only where nothing of it stands without the profile. List each such passage in the return for the owner. |
| D6 | Which companion products ride in the 3.3 bundle. | Builder and the Skills plugin. Purpose Context rides only if its comparison of 28 Nov shows a saving. Representation Tools, STDO Representation and Axiom Indexer serve the formal line and do not ride. |

## Work packages

Do them in order. Each ends with one line of result in this ticket's
checklist. There is one review, at the end.

### A. Intent, product definition and requirements (blocks the rest)

1. Draft the changed sentences of `specification/INTENT.md` and
   `specification/PRODUCT.md` named under "Why this is an intent change". Show
   each as before and after. Keep the pages in the present tense, with no
   account of what was removed and no version names.
2. Remove the "Axiomatic calculus" pillar row and reword the profiles sentence
   to name the profiles that remain (the Executive configuration and the
   software-design profile).
3. Give the draft to the owner. Stop until it is accepted.
4. After acceptance, bring the requirements into line:
   - `A_C_DEPENDENCY.md` and `PROOF_READER.md`: retire, or move to the
     `formal-calculus` line with its documents, as the accepted wording
     implies;
   - `PRINCIPLES.md`, `PREDECESSOR_CLAIMS.md`, `COMPLETE_RELEASE.md`,
     `INSTALLED_DOCUMENTATION.md`, `INSTALLED_TOOLING.md`: remove each
     obligation that names a cut member; keep the rest;
   - add one requirement that states the release's member set as a closed
     list, so a later addition is a visible change.
5. Update `specification/GOALS.md` to state this wave.

### B. Move the members

1. Create the research lines under the location D2 fixes. Move each member
   with `git mv`, so its history follows it.
2. Each line gets a `README.md` of at most 200 words that states: what the
   line holds; that it is research, decides nothing and is in no release; the
   last release that carried each document (`v3.1.0`); and the condition
   under which a document could return (a named consumer and the owner's
   acceptance).
3. Move the frame generator's inputs and any script that only builds or
   checks frames to `context-surfaces`. Find them with
   `grep -rln FRAME_INPUTS --include='*.py' .` outside `.ai-workspace/`.
4. Links inside a research line may point at the released standards by
   relative path. Nothing in the release may point into a research line.

### C. Repair every reference in the kept members

Measured on the current source, links from kept members into cut members:

| Kept member | AXIOMATIC_CALCULUS | TRAVERSAL_OCCURRENCE | WORLD_MODEL | ODD | UX | GLOSSARY | frames |
|---|---|---|---|---|---|---|---|
| FOUNDATIONS | 25 | 6 | 9 | 6 | 6 | 0 | 0 |
| REFERENCE_FRAME | 8 | 0 | 0 | 7 | 3 | 0 | 0 |
| ACTIVATION | 9 | 2 | 4 | 9 | 4 | 0 | 0 |
| IDENTITY | 3 | 0 | 5 | 0 | 0 | 0 | 0 |
| EVALUATION | 9 | 0 | 0 | 0 | 0 | 0 | 0 |
| SPEC_METHOD | 7 | 0 | 0 | 8 | 5 | 0 | 0 |
| PRODUCT_DEFINITION | 0 | 1 | 3 | 5 | 1 | 4 | 0 |
| ASSURANCE | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| TICKETS | 0 | 0 | 0 | 1 | 3 | 0 | 0 |
| RELEASE | 8 | 1 | 2 | 7 | 0 | 0 | 0 |
| PROFILES | 0 | 1 | 1 | 7 | 2 | 0 | 0 |
| EXECUTIVE_BASELINE | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| DESIGN_MODULE | 1 | 0 | 3 | 7 | 14 | 0 | 0 |
| README | 7 | 3 | 4 | 3 | 4 | 4 | 13 |

CONFORMANCE holds no such link and 17 lines that name a cut member in words.
`examples/GENERIC_REGISTER.md`, `templates/PRODUCT_DEFINITION_TEMPLATE.json`
(line 28, the bootstrap frame) and three plugin references
(`plugins/spec/references/REFRESH.md`, `PRODUCT_BASIS.md`,
`GETTING_STARTED.md`) also name cut members.

The rule for each reference, applied in this order:

1. **The sentence is a source citation, an example or a "see also".** Remove
   the reference. Keep the sentence if it still says something; remove it if
   it does not.
2. **The kept rule uses a definition that only the cut member owns.** Move
   the smallest owning definition into the kept member that uses it most, as
   that member's own clause, and point the other kept users at it. One owner
   per definition. List every such move in the return: these are the changes
   a reviewer reads first.
3. **The sentence exists only to bind the cut member** (an import rule for a
   profile, a conformance case for the calculus, a release rule for a_c
   layers). Remove it with the member. Where it is a numbered section,
   keep later numbers stable only if anchors elsewhere depend on them;
   otherwise renumber.
4. **Anything else.** Stop on that sentence and put it to the Executive with
   the two readings. Do not choose.

Specific places:

- `README.md`: rewrite the routes table and the documents table for the kept
  members; remove the frames table and the paragraphs on frames, the calculus
  and the glossary under "Library and installed basis". Put the SDLC defaults
  first among the routes.
- `PROFILES.md`: the index of profiles becomes the two that remain; the core
  boundary and the import rule of section 1 stay.
- `FOUNDATIONS.md` section 5, Hypotheses: remove the hypotheses that concern
  only cut members.
- `ACTIVATION.md` section 2, Acquisition: an actor acquires the deciding
  owner sections. Remove the alternative of a verbatim frame and of a
  constraint surface projected from an interpretation.
- `PRODUCT_DEFINITION.md` section 11: remove the rule on stale frames;
  section 12 and the template point at the D4 entry point.
- `CONFORMANCE.md`: remove the cases whose subject is a cut member; keep the
  numbering of the cases that remain if any skill or check cites a case by
  number (check with grep before renumbering).
- `schemas/product-definition.schema.json`: confirm it requires no path
  under `frames/`. If it does, that is a schema change and is listed in the
  return.
- The five skills and their references: every instruction to read a frame or
  the glossary becomes an instruction to read the owning section or the D4
  entry point.

### D. The entry point (per D4)

Write `BOOTSTRAP.md`. It is new text, held to the writing guide, and it
states no rule: every sentence that decides something links to its owner. Add
it to the README's documents table, to the agent templates
(`templates/AGENTS_TEMPLATE.md`, `templates/CLAUDE_TEMPLATE.md`) and to
`templates/PRODUCT_DEFINITION_TEMPLATE.json` in place of the bootstrap frame.

### E. Release tooling and the cut

1. The release manifest, the documentation build under `documentation/`, the
   installed tooling under `tooling/` and the source check
   (`scripts/check_development_source.py` at the repository root) list or
   walk the members. Remove the cut members from each list. A check that
   exists only to verify frame digests moves to `context-surfaces`.
2. Add one check to the release build, run on every cut: every relative link
   and anchor in the release resolves inside the release, and no path in the
   manifest lies under a research line. The cut fails where either does not
   hold.
3. Build a release candidate `v3.3.0-rc.1` locally. Do not tag, push or
   publish.

### F. Consumers (each in its own product, by its own owner's route)

| Consumer | What depends on a cut member | What this ticket requires |
|---|---|---|
| Builder (`builder/`) | `stdo_builder.json` line 31 and `build_tenants/typescript/src/flows/setup.ts` line 123 name `standards/frames/bootstrap.md` as an entry point; `stdo_builder.json` line 66 overrides `ODD.md`, on the authority of `specification/PRODUCT.md#how-this-product-reads-the-method`; the graph names anchors in SPEC_METHOD and TICKETS | Entry point becomes the D4 member. The override of ODD and the product-page section that grants it have nothing left to override: the section is the owner's to remove from Builder's product definition. Confirm the three anchors the graph names still resolve. Scenario S1 passes on a product set up on the new cut. This is Builder work: it is built through Builder's own ticket route and is not Codex's to edit. |
| Skills plugin (`build_tenants/common/plugins/spec`, and `stdo_skills/`) | references to frames and the glossary | Repaired in package C; each of the five skills is walked once on an installed candidate. |
| Purpose Context (`purpose_context/`) | `python-pure-refactor/2` binds DESIGN_MODULE with conditional ODD and UX branches; `sdlc-workflow/1` binds kept owners only | No edit by this ticket. The return names each index whose bound sources change in 3.3, so its owner can rebuild or retire it under its own rules. |
| Representation Tools (`a_c/`), STDO Representation, Axiom Indexer | built over AXIOMATIC_CALCULUS and the interpretation of the method | No edit by this ticket. They keep their pin to the last cut that carries the calculus (`v3.1.0`), or re-point at the `formal-calculus` line: their owner's choice. They leave the 3.3 bundle (D6). |
| This source project's own definition (`stdo_3.json`) | entry point `standards/frames/bootstrap.md` on basis `v3.0.4` | Unchanged while the basis is an earlier cut, which still holds the frame. Changed to the D4 member when the basis moves to 3.3. |
| The repository's root pages (`AGENTS.md`, `CLAUDE.md`, `DEVELOPMENT.md`, `DEVELOPMENT_PRODUCTS.json`) | describe six products and the visual-documentation products | Updated to say which products are in the 3.3 release and which are research. The root pages have uncommitted changes of other sessions: coordinate through the Executive before touching them. |

## Done when

1. The owner has accepted the new intent and product wording, and the
   requirements state the release's members as a closed list.
2. The candidate's manifest lists none of the members in "Leaves the
   release", and no file under a research line.
3. Every relative link and anchor in the candidate resolves inside the
   candidate. The check that proves it runs in the release build.
4. `grep -rnE 'AXIOMATIC_CALCULUS|TRAVERSAL_OCCURRENCE|WORLD_MODEL|GLOSSARY|frames/|\bODD\b|a_c\b' ` over the candidate's standards, templates, schemas and plugin returns only lines the return lists and justifies one by one.
5. The candidate's standards measure at most 235,000 words; the return states
   the measured figure.
6. Each research line holds its members with their git history
   (`git log --follow` reaches the commits before the move) and a README as
   package B states.
7. The return lists every definition moved into a kept member under rule 2
   of package C, with its old and new place. No other sentence of a kept
   rule changed meaning.
8. On a clean machine with an empty store: the candidate installs; a new
   product is set up on it from the templates; its definition file verifies
   with `stdo status --definition <file> --verify`; each of the five skills
   runs once.
9. Builder, built on the candidate through its own ticket, passes its whole
   check and scenario S1, and its three method anchors resolve.
10. One independent reviewer, fresh to the work and at maximum effort, has
    read the complete diff of the kept members against `v3.1.0` and every
    published file of the candidate, and returns a verdict with exceptions.
    The reviewer is told to test meaning: for each kept rule that cited a cut
    member, whether the rule still decides what it decided. A check of form
    alone is reported as form alone.
11. Nothing is tagged, pushed or published. The owner decides the cut.

## Not done if

- A kept member links to a research line, or a kept rule now cites a
  definition that no kept member owns.
- A copy of a cut member, or a stub that redirects to one, remains in the
  release.
- A finding of severity 1 or 2 from the review is open.
- A released cut, a tag, the owner's installed store or a global install was
  changed.

## Risks the Worker should expect

- **A kept rule that silently depends on the calculus.** FOUNDATIONS has 25
  links to AXIOMATIC_CALCULUS and P0 names AC-010 among its sources. Most are
  source citations (rule 1). Some will be rule 2. This is where the meaning
  can change, and where the reviewer's time goes.
- **Reference frames remain; verbatim frames go.** REFERENCE_FRAME, the frame
  as a declared object and the activation packet stay in the release. Only
  the folder of byte copies and its tooling leaves. Do not remove a sentence
  about a reference frame because it contains the word "frame".
- **ODD is the origin of terms the kept members use** (scenario, installed
  proof, the evaluator kinds). Where SPEC_METHOD, ASSURANCE or ACTIVATION use
  such a term, check that a kept member owns its definition before removing
  the link.
- **Two lines of history.** Local `main` and the public line diverged on
  8 Nov 2026; the release tools that cut `v3.1.0` are on the public line, and
  this checkout holds about 590 uncommitted changes under
  `specification_methodology/v3/`. Fix the starting commit with the Executive
  before package B, and state it in this ticket.

## Working rules

- One status line per package in the checklist below; no other record.
- No new compatibility layer, alias or redirect. A removed path is removed.
- A question the owner's recorded rulings answer is settled by citing the
  ruling. A question they do not answer goes to the Executive with one
  recommendation.
- The Executive answers for compliance. The reviewer returns a verdict and
  exceptions only.

## Checklist

- [ ] D1 accepted by the owner (wording, date)
- [ ] D2 to D6 as recommended, or as the owner changed them
- [ ] Starting commit stated
- [ ] A. Intent, product definition, requirements
- [ ] B. Members moved
- [ ] C. References repaired (count of rule 2 moves; count of rule 4 stops)
- [ ] D. Entry point
- [ ] E. Tooling and candidate `v3.3.0-rc.1` (manifest digest, word count)
- [ ] F. Consumers (Builder ticket id; indexes named; root pages)
- [ ] Clean-machine install
- [ ] Independent review (report path, verdict)
- [ ] Owner's decision on the cut

## Links

- The standards: `build_tenants/common/standards/`
- The last full release measured: `stdo://releases/v3.1.0-rc.3/`
- Builder's status and consistency check of 28 Nov 2026: reported to the
  owner in session; Builder 3.2.2 is not cut, and its tickets E and N are
  unbuilt. The owner decides whether 3.2.2 is cut before 3.3 or folded into
  it.

## Bug items

None.
