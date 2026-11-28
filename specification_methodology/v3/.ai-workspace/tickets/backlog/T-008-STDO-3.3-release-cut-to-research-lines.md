# T-008 STDO 3.3: a smaller core, a short entry route, and a decision on each specialist promise

| Field | Value |
|---|---|
| id | T-008 |
| title | STDO 3.3: a smaller core, a short entry route, and a decision on each specialist promise |
| type | feature |
| ticket_category | implementation_migration |
| status | backlog |
| priority | set by the owner |
| owner | Jim |
| assigned | Codex (pen for `build_tenants/common/`); Builder work is on Builder's own route |
| goal | The 3.3 release holds the method a working session and a product owner use, and says exactly which specialist profiles it supports. |
| change_intent | Part 1 removes duplicated reading material and shortens entry. Part 2 moves the formal apparatus out of the release and keeps the operational decisions it supports. Part 3 decides, profile by profile, whether a specialist profile stays supported. |
| change_class | Part 1: `requirement_reprice`. Parts 2 and 3: `intent_reprice` (see "What each part changes for a user") |
| re_entry_point | Part 1: this source project's requirements, then the standards. Parts 2 and 3: `specification/INTENT.md`, then `specification/PRODUCT.md`, then requirements, then the standards |
| migration_strategy | move, repair every consumer, then cut; no compatibility copies in the release |
| library_usage | none |
| library_rationale | The work removes or moves members and repairs references; it builds no code on a library. |
| intake_source | Owner instruction, 28 Nov 2026: "prepare a detailed ticket for 3.3 release which cuts redundant areas out of the release build and into research lines as suggested". Revised the same day after a read-only review of the first draft (commit `076447e5f`), which the owner passed on. |
| affected_boundary | The standards tree of this source project; its product definition; the consumers named in "Consumers" |
| dependencies | Builder 3.2.2 is cut and qualified first, on Builder's own route (recommended; the owner's decision S1). Part 1 needs decisions P1-a to P1-c. Part 2 needs the accepted redline of package A. Part 3 needs one decision per profile. |
| triaged_at | 2026-11-28 |
| created_at | 2026-11-28 |
| updated_at | 2026-11-28 |

Paths are relative to `specification_methodology/v3/` unless they start with a
product folder of the repository. "The standards" means
`build_tenants/common/standards/`.

## What changed in this revision

The first draft treated three decisions as one. The review separated them, and
this revision follows it:

1. removing duplicated reading material (most of the size, no change to what
   anyone can build or claim);
2. retiring the formal apparatus from the release (changes what the release
   commits to);
3. withdrawing supported domain profiles (changes what a team can build and
   claim under the method).

Each part now has its own decision, its own done-when, and can be cut without
the others. A 3.3 release is possible after Part 1 alone.

Corrected from the first draft:

- There are 13 verbatim frames and one manifest, not 14 frames.
- The glossary stays. It is 3,535 words and already a locator from a term to
  the clause that owns it.
- The acquisition rule of ACTIVATION section 2 stays as it is. The first draft
  would have sent every actor to the deciding owner sections and removed the
  route through a current derived surface. That would have brought back the
  start-up cost the covered index removes.
- Builder's product definition does more than cite ODD. It takes the graph
  terms from ODD section 5 and states five rules of its own under the
  override. The first draft said the section had nothing left to override.
  That was wrong.
- The 235,000-word ceiling is now a reported measure.
- Moved definitions go to the member that owns the decision. The first draft
  said "the member that uses it most".

## Starting subject

- **Comparison subject for every "before":** the released method at tag
  `specification_methodology/v3.1.0`, commit `b2e21ad0a`. The tag
  `v3.1.0-rc.3` names the same commit. Its Markdown measures 456,324 words.
- **Source to edit:** not fixed by this ticket. Local `main` and the public
  line diverged on 8 Nov 2026; the release tools that cut `v3.1.0` are on the
  public line. In this checkout `specification/PRODUCT.md`, `GOALS.md`,
  `REFERENCE_FRAME_BASIS.md` and two requirement files differ from the commit,
  and about 590 files under this source project are uncommitted. The
  sentences quoted below were read from the committed `INTENT.md` and the
  committed `PRODUCT.md` at `076447e5f`. The Executive fixes the starting tree
  and writes it into the checklist before package A is drafted.

## What each part changes for a user

| Part | Leaves the release | Words | What a user gains | What a user gives up |
|---|---|---|---|---|
| 1 | The 13 verbatim frames, their manifest and their tooling. The entry point becomes a short page. | 173,168 (38 % of the release) | A short entry route; no copied sections to regenerate or find stale | Ready-made reading selections for twelve named tasks. Reference-frame declarations, activation packets, covered-index reuse and the glossary all stay. |
| 2 | AXIOMATIC_CALCULUS, TRAVERSAL_OCCURRENCE, the deterministic-contracts example | 27,715 | A method release can be understood and qualified without a formal interpretation delivered beside it | The release's commitment to a recoverable formal account, and the specialised model of traversal history and effects. The operational decisions they support stay (package C). |
| 3 | Per decision: ODD, UX, WORLD_MODEL | 28,516 in total | Ordinary projects do not carry a graph-runtime, interface or world-model discipline | Whatever each profile's supported claim gave: see Part 3 |

These are words distributed, not words a Worker loads. No measurement here
shows that removing them shortens a piece of work. Part 1 is justified by
duplication and by the entry route; Parts 2 and 3 by what the release should
promise.

## Decisions

The reviewer's recommendations are recorded as recommendations. Nothing below
is accepted until the owner says so.

| | Decision | Recommendation (Executive and reviewer agree unless stated) |
|---|---|---|
| S1 | Is Builder 3.2.2 cut before 3.3, or folded into it? | Before. 3.3 changes the entry point, governing sources and index basis at once; a working 3.2.2 lets a regression be placed. Tickets E, N and the phase review stay on Builder's route. |
| P1-a | Remove the verbatim frames from the release (Part 1). | Yes. |
| P1-b | Replace `frames/bootstrap.md` (13,632 words, read at every entry) with a hand-written `BOOTSTRAP.md` of at most 1,500 words. | Yes. |
| P1-c | Where a research line lives. | `specification_methodology/v3/research/<line>/`, in this repository with its git history, outside `build_tenants/`, in no release manifest, each with the last release that supported it. |
| P1-d | Version and identities. | Bundle name 3.3. The method, Builder and each companion record their own identities. The release note states the breaking changes: the entry point, and each profile whose standing changes. |
| P2 | The redline of the intent and the product definition (package A). | Authorise the Worker to draft it now. Proposed direction, the reviewer's words: "STDO is the method for specifying, constructing, evaluating and releasing products. Its documents own the governing rules. A release identifies its supported profiles and the evidence for their claims. Formal interpretations may be developed and assessed independently." The owner accepts the redline explicitly before any standards file of Part 2 or 3 changes. |
| P3-ODD | ODD: supported optional profile, or research? | Out of default reading in either case. The graph vocabulary of section 5 keeps an exact owner, because Builder takes its graph terms from it. See Part 3. |
| P3-UX | UX: supported optional profile, or research? | The owner's to say. Research unless a consumer is named: a supported profile needs an owner, a version and upkeep of its conformance cases. |
| P3-WM | World model: supported optional profile, or research? | As P3-UX. |
| P4 | Companions in the 3.3 bundle. | Builder, the Skills plugin and Purpose Context, each separately packaged. Visual and research tools stay separately available and do not ride. (Changed from the first draft, which made Purpose Context conditional.) |

On P4: the reviewer reports from the comparison of 28 November that an
assessed index prepared two briefs in 0.37 and 0.34 seconds against 47.39 and
26.99 seconds for a brief built from the sources, with all twelve recipient
decisions correct in both arms, larger index briefs, and authoring and upkeep
of the index not measured. The Executive has not reproduced those figures.
Read as reported, they support reuse of an assessed index for a recurring
question and a short source-written brief for a one-off.

## Part 1. Duplicated reading material and the entry route

Can start once S1, P1-a, P1-b and P1-c are answered. It does not touch the
intent or the product definition.

### 1.1 Requirements

Change the requirements of this source project that oblige the release to
carry verbatim frames (`COMPLETE_RELEASE.md`, `INSTALLED_DOCUMENTATION.md`,
`INSTALLED_TOOLING.md`, and any other found by
`grep -rn 'frames' specification/requirements`). Add one requirement that
states the release's member set as a closed list.

### 1.2 Move the frames

1. Create `research/context-surfaces/`. Move `frames/` (13 frames and
   `FRAME_INPUTS.json`) there with `git mv`.
2. Move with them every script that only builds or checks frames. Find them
   with `grep -rln FRAME_INPUTS --include='*.py' .` outside `.ai-workspace/`.
3. Write the line's `README.md`, at most 200 words: what it holds; that it is
   research, decides nothing and is in no release; the last release that
   carried it (`v3.1.0`); the condition under which it could return (a named
   consumer and the owner's acceptance).

### 1.3 What stays, stated so it is not removed by mistake

- REFERENCE_FRAME: the frame as a declared object, the frame set, the
  activation packet.
- ACTIVATION section 2, Acquisition, with its rule unchanged: an actor uses a
  current derived surface where one covers the question, and acquires the
  deciding owner sections where coverage is missing, stale or insufficient.
  Edit only the two examples it gives of such a surface: remove "the verbatim
  frames in `frames/`"; treat the surface projected from an a_c
  interpretation under Part 2. A covered index remains a derived surface
  under this rule.
- The subsection that owns when a derived surface is current and when it is
  stale.
- GLOSSARY, whole.

### 1.4 The entry point

Write `BOOTSTRAP.md`: what the method is; how to resolve the basis and the
one applicable product definition; the result values by name; links to the
owning sections. It copies no section and states no rule. Put it in the
README's documents table, in `templates/AGENTS_TEMPLATE.md` and
`templates/CLAUDE_TEMPLATE.md` (each kept minimal), and in
`templates/PRODUCT_DEFINITION_TEMPLATE.json` in place of the bootstrap frame.

### 1.5 References to the frames

- `README.md`: 13 links. Remove the frames table and the paragraph on frames
  under "Library and installed basis"; rewrite the last row of the routes
  table ("acquire what a task needs") to state the acquisition rule without
  the frames. Put the SDLC defaults first among the routes.
- `PRODUCT_DEFINITION.md` section 11: the rule on a stale frame becomes the
  rule on a stale derived surface, or points at ACTIVATION's, whichever
  leaves one owner. Section 12 points at `BOOTSTRAP.md`.
- The five skills and `plugins/spec/references/REFRESH.md`,
  `PRODUCT_BASIS.md`, `GETTING_STARTED.md`: an instruction to read a frame
  becomes an instruction to follow the acquisition rule from `BOOTSTRAP.md`.
- `schemas/product-definition.schema.json`: confirm it requires no path under
  `frames/`. A needed schema change is listed in the return.

### 1.6 Release tooling

1. Remove the frames from the release manifest, the documentation build, the
   installed tooling and the root source check
   (`scripts/check_development_source.py`).
2. Add one check to the release build, run on every cut: every relative link
   and anchor in the release resolves inside the release, and no manifest
   path lies under `research/`.

### 1.7 Done when (Part 1)

1. The candidate's manifest lists no file under `frames/` or `research/`, and
   every link and anchor in it resolves inside it.
2. `research/context-surfaces/` holds the frames with their history
   (`git log --follow` reaches commits before the move).
3. The acquisition rule's meaning is unchanged: the diff of ACTIVATION
   section 2 against `b2e21ad0a` shows only the removed example.
4. **First entry into an unknown project:** a cold session, given only a new
   product's `AGENTS.md`, reaches the product definition, the basis and the
   owning section for its task, through `BOOTSTRAP.md`.
5. **Dispatch of a cold Worker to a known task:** a Worker given a packet
   that names its source or test reaches it without repeating general
   discovery. Its first task-specific read is recorded.
6. **Covered context still serves, and still refuses:** on the installed
   candidate, one covered query is answered from an index rebuilt on the
   exact 3.3 basis, and one changed query is refused.
7. The return reports the candidate's word count against 456,324.

## Part 2. The formal apparatus

Starts only after the owner accepts the redline of package A.

### A. Redline (drafted now if P2 is authorised; nothing else in Part 2 starts)

Sentences of the committed text that state what Part 2 removes:

- `specification/INTENT.md`: "The product consists of method documents and
  their interpretation in the axiomatic calculus, a_c."
- `specification/INTENT.md`: "The product is a standalone body of method
  documents and their formal representation in the axiomatic calculus, a_c."
- `specification/PRODUCT.md`, first paragraph: the same statement as the
  product's definition.
- `specification/PRODUCT.md`: the pillars table, row "Axiomatic calculus",
  and the paragraph on the a_c interpretation of the method.

The Worker reads the whole of both pages for consistency with the proposed
direction, including the later statements on a_c and on build-tenant binding,
and shows each changed sentence as before and after. The pages stay in the
present tense, with no account of what was removed and no version names. The
Worker does not treat a draft as accepted.

After acceptance: `A_C_DEPENDENCY.md` and `PROOF_READER.md` are retired or
moved to the research line as the accepted wording implies; `PRINCIPLES.md`
and `PREDECESSOR_CLAIMS.md` lose each obligation that names a moved member.

### B. Move

`AXIOMATIC_CALCULUS.md`, `TRAVERSAL_OCCURRENCE.md`,
`examples/DETERMINISTIC_CONTRACTS.md` and `examples/deterministic_contracts.py`
move to `research/formal-calculus/` with `git mv` and a README as in 1.2.
The frames `ac-task-a.md` and `traversal-task-f.md` are already in
`context-surfaces`.

### C. Conserve the operational decisions

The formal members support decisions that matter to human and automated work
alike. Each stays in the release with one owner. At least these four:

| Decision | Stays as |
|---|---|
| What a projection or derived surface must preserve of its source | a clause of the member that owns derived surfaces |
| What invalidates evidence | a clause of EVALUATION |
| How to treat an effect whose completion is unknown | a clause of ACTIVATION, with its stop or result value |
| How a build tenant shows that its implementation meets the specification | SPEC_METHOD section 11 with EVALUATION section 6 |

Rules for the work:

1. **Ownership.** A conserved rule goes to the member that owns the decision.
   The Worker names that owner and the reason in the return.
2. **Disposition of every claim.** Each claim of a moved member receives one
   disposition under RELEASE section 9: conserved, superseded, intentionally
   removed, or inapplicable. "Intentionally removed" cites the accepted
   product wording that removes it. The table of dispositions is part of the
   return and is what the reviewer reads first.
3. **Two cases per material move.** For each conserved rule, one case that
   should proceed and one that should stop or re-enter, each run and its
   result recorded.
4. **Anything unclear stops.** A sentence that is neither a citation to
   remove nor a rule to conserve goes to the Executive with the two readings.

Links to repair, measured on the current source:

| Kept member | AXIOMATIC_CALCULUS | TRAVERSAL_OCCURRENCE |
|---|---|---|
| FOUNDATIONS | 25 | 6 |
| ACTIVATION | 9 | 2 |
| EVALUATION | 9 | 0 |
| REFERENCE_FRAME | 8 | 0 |
| RELEASE | 8 | 1 |
| SPEC_METHOD | 7 | 0 |
| README | 7 | 3 |
| IDENTITY | 3 | 0 |
| DESIGN_MODULE | 1 | 0 |
| PRODUCT_DEFINITION, PROFILES | 0 | 1 each |

FOUNDATIONS names AC-010 among the sources of commitment P0, and its section
5 carries hypotheses about the calculus. CONFORMANCE has cases whose subject
is the calculus; they move with it, and the numbering of the remaining cases
is kept where a skill or check cites a case by number.

### D. Done when (Part 2)

1. The owner accepted the redline (wording and date in the checklist).
2. The disposition table covers every claim of the moved members.
3. Each conserved rule has its two recorded cases.
4. An independent reviewer confirms, for each kept rule that cited a moved
   member, that the rule still decides what it decided.

## Part 3. The specialist profiles

One decision per profile. For each, the two outcomes and what each requires:

| Outcome | What it means | What the work is |
|---|---|---|
| Supported optional profile | The release still supports a conformance claim under it. It is out of default entry and default reading. | The profile gets a named owner and its own version. PROFILES indexes it. Nothing in the core requires it. Its conformance cases are kept and run. |
| Research | The supported claim is withdrawn from 3.3. Consumers pinned to an earlier cut keep it. | Move to its research line as in 1.2. Each of its claims gets a disposition under RELEASE section 9. Kept members lose their alignment to it under the rules of Part 2 C. |

What a user gives up under "research", profile by profile:

- **ODD (graph development).** The clearest downstream cost. Builder's
  product definition takes its graph terms from ODD section 5 and overrides
  the rest; under that override it states what closes a vector, that the
  event log is not the proof, that there is one event log, how a missing
  event is repaired, and that the framework never rolls the workspace back.
  Whatever is decided: (a) the graph vocabulary of section 5 keeps an exact
  owner, either as a small retained member or as Builder's own (Builder's
  requirements already define a graph language); (b) Builder's five rules
  stay in Builder's product definition when its owner changes the override.
  Neither is Codex's to edit.
- **UX.** A team building an interface loses the shared contract for
  messages, effects and replay.
- **World model.** A source-integration team loses the rules that separate
  authoritative facts, derived views and publishable claims.

Links from kept members that either outcome must handle:

| Kept member | WORLD_MODEL | ODD | UX |
|---|---|---|---|
| DESIGN_MODULE | 3 | 7 | 14 |
| ACTIVATION | 4 | 9 | 4 |
| FOUNDATIONS | 9 | 6 | 6 |
| SPEC_METHOD | 0 | 8 | 5 |
| REFERENCE_FRAME | 0 | 7 | 3 |
| RELEASE | 2 | 7 | 0 |
| PROFILES | 1 | 7 | 2 |
| PRODUCT_DEFINITION | 3 | 5 | 1 |
| IDENTITY | 5 | 0 | 0 |
| TICKETS | 0 | 1 | 3 |
| README | 4 | 3 | 4 |
| ASSURANCE, EXECUTIVE_BASELINE | 0 | 1 each | 0 |

Under "supported optional profile" these become links from the core to an
optional member, which the import rule of PROFILES section 1 must permit or
the core sentence must lose. Under "research" they are handled by Part 2 C.
DESIGN_MODULE section 2 ("Graph-execution alignment and escalation") is the
largest single case: keep the design rule each sentence states and assign it
to the member that owns the decision.

Terms the core uses that ODD originated (scenario, installed proof, the
evaluator kinds): confirm a kept member owns each before a link is removed.

## Consumers

| Consumer | What depends on a changed member | What this ticket requires |
|---|---|---|
| Builder (`builder/`) | Entry point `standards/frames/bootstrap.md` in `stdo_builder.json` and in `build_tenants/typescript/src/flows/setup.ts`; the ODD import and override described in Part 3; anchors in SPEC_METHOD and TICKETS named by its graph; REFERENCE_FRAME section 11 | On Builder's route, after 3.2.2: entry point becomes `BOOTSTRAP.md`; the override is changed by Builder's owner with its five rules retained; the anchors resolve; a Builder rebuild on the candidate passes its whole check and scenario S1. |
| Skills plugin and `stdo_skills/` | References to frames | Repaired in 1.5; each of the five skills walked once on the installed candidate. |
| Purpose Context | `python-pure-refactor/2` names a_c, ODD and UX directly; `sdlc-workflow/1` binds kept owners that Parts 1 and 2 edit | Each index is rebuilt on the exact 3.3 basis or explicitly retired, by its owner. Both need revalidation. Done-when 1.7 item 6 is run on a rebuilt index. |
| Representation Tools (`a_c/`), STDO Representation, Axiom Indexer | Built over the calculus and the interpretation of the method | No edit by this ticket. They stay separately available, pinned to `v3.1.0` or re-pointed at `research/formal-calculus/`: their owner's choice. |
| This source project's `stdo_3.json` | Entry point `standards/frames/bootstrap.md` on basis `v3.0.4` | Unchanged while the basis is an earlier cut. Changed when the basis moves to 3.3. |
| Root pages (`AGENTS.md`, `CLAUDE.md`, `DEVELOPMENT.md`, `DEVELOPMENT_PRODUCTS.json`) | Describe the products and the frames entry | Updated to the 3.3 standing. They hold other sessions' uncommitted changes: coordinate through the Executive first. |

## Out of scope

- The commitment tags on each clause (about 1,200 in the kept members), the
  family tables and the non-entailment arguments. A ticket of their own after
  3.3 if the owner wants it.
- The heavy apparatus inside kept members (frame sets and coverage ledgers,
  sprints and escrow, the testing taxonomy, the specialist families).
- Any change to a kept rule's meaning beyond the conservation rules of
  Part 2 C.
- Released cuts, tags, installed stores and release pages. Every earlier
  release stays as it is.

## Acceptance of the release

Installing on a clean machine, resolving links and running the five skills
once show that the candidate operates. They do not decide acceptance. The
candidate is accepted on these:

1. A cold Worker, given an ordinary task on a product set up on the
   candidate, reaches the intended decision.
2. An independent Reviewer, deriving its expectations from the governing
   sources first, reaches the intended verdict on a prepared subject.
3. A Builder rebuild on the candidate passes its whole check and scenario S1.
4. Each of the three still reaches the intended decision when a cached
   answer has gone stale: the stale answer is refused and the sources are
   read.
5. One independent reviewer, fresh to the work and at maximum effort, has
   read the complete diff of the kept members against `b2e21ad0a` and every
   published file of the candidate, and returns a verdict with exceptions. A
   check of form alone is reported as form alone. No finding of severity 1 or
   2 is open.
6. The clean-machine install and the five skills pass.
7. Nothing is tagged, pushed or published. The owner decides the cut.

## Not done if

- A kept member links into `research/`, or a kept rule cites a definition
  that no kept member owns.
- A copy of a moved member, or a stub that redirects to one, remains in the
  release.
- A claim of a moved member has no disposition.
- A released cut, a tag, the owner's installed store or a global install was
  changed.

## Working rules

- One status line per package in the checklist; no other record.
- No new compatibility layer, alias or redirect. A removed path is removed.
- A question the owner's recorded rulings answer is settled by citing the
  ruling. One they do not answer goes to the Executive with one
  recommendation.
- The Executive answers for compliance. The reviewer returns a verdict and
  exceptions only.

## Checklist

- [ ] S1: 3.2.2 before 3.3 (owner)
- [ ] Starting tree fixed and stated here (Executive)
- [ ] P1-a to P1-d answered (owner)
- [ ] Part 1: requirements; frames moved; entry point; references; tooling; candidate (manifest digest, word count)
- [ ] Part 1 done-when items 4 to 6 (first entry, cold Worker, covered and refused query)
- [ ] P2: redline authorised, drafted, accepted (wording, date)
- [ ] Part 2: moved; disposition table; conserved rules with two cases each
- [ ] P3-ODD, P3-UX, P3-WM decided (owner), and each carried out
- [ ] P4: companions; each index rebuilt or retired
- [ ] Builder on the candidate (Builder ticket id)
- [ ] Acceptance items 1 to 6 (report path, verdict)
- [ ] Owner's decision on the cut

## Links

- The standards: `build_tenants/common/standards/`
- Comparison subject: tag `specification_methodology/v3.1.0`, commit `b2e21ad0a`
- First draft of this ticket: commit `076447e5f`
- Acquisition rule: `build_tenants/common/standards/ACTIVATION.md`, section 2, "Acquisition"
- Successor conservation: `build_tenants/common/standards/RELEASE.md`, section 9
- Builder's reading of the method: `builder/specification/PRODUCT.md`, "How this product reads the method"

## Bug items

None.
