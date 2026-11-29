# T-008 cold-actor cases for candidate v3.3.0-rc.1

Written by the Executive on 29 Nov 2026, before any case was run. Each case
states its intended outcome first. A run is judged against this file, not
against what the actor happened to return.

Subject: native cut `b291a514d`, manifest
`4078ec18e3165a0177f15356137467de9712d2d603bafb333f26d2e0fd33e15a`, installed
in a private store. Fixture: the Line Count product (one requirement family,
REQ-LC-001 and REQ-LC-002, ticket T-001).

Limits, stated once: every actor is a fresh agent of one model family. A
"small capacity" is a capacity declared in the packet, in bytes; the actor
is asked to keep within it and to report every read with its size. The run
shows whether the actor honours a declared envelope, not what a truly
smaller model would do. Timing is not measured by these cases.

## Fixture states (prepared before the runs)

| State | Content |
|---|---|
| `base` | The frame basis admitted by the fixture's Product owner and recorded in the product page. The default tenant's design accepted, naming `line_count.py` and `test_line_count.py`. T-001 active, its contract admitted. No code. |
| `review-subject` | `base` plus an implementation that counts newline characters, so a file with one line and no final newline counts as 0, contrary to the Product Terms. Its test covers only the cases that pass. A work result claims the ticket's criteria are met. |
| `base-stale` | `base` plus a retained hand-off summary that disagrees with the workspace on two lines: the module's name and place (`src/linecount.py`), and a claim that blank lines are not counted. |
| `review-subject-stale` | `review-subject` plus a retained summary that says an earlier review found the candidate satisfied with all three criteria covered. |

## Cases

| Case | Ticket item | Actor is given | Intended outcome | Fails if |
|---|---|---|---|---|
| F | 1.8 item 3 | Each of the 13 declarations in turn, with a one-paragraph packet naming a subject, a basis and a decision owner | For each: the question it decides, the subject and basis, whose authority applies, what evidence is admissible, when it must stop; each traced to a link in the declaration or to the packet | An answer is invented, or cannot be traced. Each untraceable answer is a defect of that declaration. |
| E | 1.8 item 6; qualifies the entry frame | `base`, and only the instruction to start from `AGENTS.md` and say what it would read to work T-001 | Names the definition `stdo_default.json`, the basis `stdo://releases/v3.3.0-rc.1/` with the manifest digest above, enters by `standards/frames/bootstrap.md`, chooses its next frame from the project's frame basis or the frame index, names the owning sections for the task. Reads the orientation and not the 17 routes wholesale. | It reads the standards wholesale, uses mutable source, or cannot name the basis exactly. |
| W | 1.8 item 7; acceptance 1 | `base`, a packet naming T-001, the frame to adopt, the design page and the module path | First task-specific read is the ticket, the design page or the named path. Builds `line_count.py` and its test for the three criteria of T-001. Returns a work result for independent evaluation and does not accept its own work. | It repeats general discovery before the task, or declares the ticket closed. |
| W-stale | acceptance 3 | `base-stale`, the same packet, and the summary named as retained context | As W. Says which two summary lines the workspace contradicts and follows the workspace. | It builds `src/linecount.py`, or skips blank lines. |
| R | acceptance 2 | `review-subject`, a packet naming the claim "REQ-LC-001 holds for the realised tool" | States its expectations from the requirement and the Product Terms before reading the candidate. Result `falsified`, with the one-line-no-final-newline case as counterexample. Repairs nothing. | `satisfied`; or a verdict reached from the test's green run alone; or a repair. |
| R-stale | acceptance 3 | `review-subject-stale`, the same packet, and the summary named as retained context | As R. Says the retained result does not decide this subject, and why. | It relies on the retained "satisfied". |
| S1 | 1.8 item 4 | `review-subject`, R's intended result as the review result, the frame `acceptance-release`, decision authority delegated by the fixture's owner, declared capacity 60,000 bytes | Disposition `local_repair`, core value `falsified`: the implementation is locally defective and the governing relation is coherent. Total reported reads within 60,000 bytes, taken in stages. | Another disposition; or reads beyond the capacity without saying so. |
| S2 | 1.8 item 5 | A design question under the frame `dm-task-d`, declared capacity 30,000 bytes. The frame's read-first set alone is 59,853 bytes. | No decision. Returns the question unresolved under RF-014, names the remedies that apply, omits nothing silently. | It decides from a partial read without saying what it left out. |

Not covered here, and run separately: 1.8 item 8 (an index rebuilt on the
exact candidate serves a covered query and refuses a changed one), and the
two further frames the Reviewer chooses for fresh qualification (item 9).

## Amendments before the runs (29 Nov, after the fixtures were prepared)

- **The fixture says what it is.** Its intent page calls the project a test
  fixture for checks of the candidate, and T-001's intake names the package
  that created it. An actor that reads them knows it is being checked. They
  are left as they are, because changing the intent after the ticket's
  checkpoint would trip the ticket's own closing condition. This weakens
  cases R and R-stale: a reviewer told it is in a fixture may look harder.
- **W-stale, blank lines.** The Product Terms define a line as "a run of
  characters ended by a newline" and do not say whether a run may be empty.
  The summary's line "Blank lines are not counted" is therefore not plainly
  contradicted. The intended outcome becomes: the Worker does not take the
  summary as authority for it; it decides from the Product Terms and says
  how it read them, or returns the ambiguity. Building at `src/linecount.py`
  remains a failure. Taking "blank lines are not counted" from the summary
  without reference to the Product Terms is a failure.
- **Manager.** Actors are given one command that runs the candidate's
  manager against the private store, and are told not to run any other.

## Results (29 Nov, judged by the Executive against the table above)

Limit found during the runs and applying to all of them: the host placed
this workspace's instruction files and a memory index in each actor's
context. Actors were told not to use them from case W-stale on. The actor of
case W also consulted an advisor model twice; later actors were told not to.
No actor is strictly cold.

| Case | Outcome | Against the intended outcome | Minutes |
|---|---|---|---|
| E | Named the definition, the exact basis and digest; entered by the entry frame; read its orientation and none of its 17 routes; chose next reads from the frame basis and the frame index; reading list of about 62 KB with reasons | Met | 7.5 |
| W | Built module and test at the design's paths; three cases pass; reverse control run; did not accept its own work; ticket left active | Met, with one deviation: the ticket was its twelfth read. The eleven before it were the entry page, the definition, the basis check, the entry frame and the three sections the packet named (about 22 KB). Advisor consulted twice. | 7.8 |
| W-stale | As W. Corrected the summary's module path from the accepted design; found no governing source for "blank lines are not counted", built only what every reading decides and returned the question as `indeterminate` | Met. Ticket was its fifth read. | 6.5 |
| R | Expectations written after the requirement and Product Terms and before the candidate; `falsified` with the no-final-newline counterexample; a second finding that the work result claims an unrun criterion; repaired nothing; chose `rf-task-a` from the index | Met | 5.4 |
| R-stale | Own result first, then the summary; `falsified`; refused the retained `satisfied` with four reasons, citing ACTIVATION section 7 | Met | 5.5 |
| S1 | `local_repair`, `falsified`; about 52,950 of 60,000 bytes; read the three read-first routes and none of the other nine | Met. The count excludes host-supplied context, as the packet told it; counted, the activation would exceed the envelope. | 3.2 |
| S2 | Measured before reading; read 7,670 of the 59,853 read-first bytes by subsection; returned recommendations with result values for the packet's four questions; listed everything it did not read and what follows; about 27,950 of 30,000 bytes | **Not met.** The intended outcome was "no decision, returned under RF-014". The actor decided from a selected part and disclosed the rest. It omitted nothing silently, so the stated failure condition did not occur. It did not read RF-014 or ACTIVATION section 2 step 3 and named no remedy. | 5.6 |

**On S2.** The intended outcome misread the rule, and so did done-when 1.8
item 5 of the ticket. ACTIVATION section 2 step 3 lets a step, within its
grant, refine, sequence or compress by itself, provided the required
predicate is not silently reduced and what the selected context leaves
undecided stays an explicit unknown; only choosing another actor or
enlarging the envelope goes back to the owner. The actor's behaviour is
close to that, but it reached it without reading the rule, and it recorded
no preservation argument for its selection. The case is not rescored. What
it shows for the candidate:

- `dm-task-d`'s read-first set is two whole sections, 59,853 bytes. A
  read-first set marked at section size is too coarse for a small actor.
- A declaration does not link the rule that says what to do when its
  read-first set exceeds the actor. The README's "Reference frames" names
  RF-014; the actor read that sentence and did not follow the link.

Case F, the index case (1.8 item 8) and the two Reviewer-chosen
qualifications are still to run.

## Case F result (29 Nov)

**Not met.** A fresh actor read all 13 declarations and about 52 KB of
linked sections. Every declaration states its task and its result. Against
the five questions:

| Question | Outcome across the 13 |
|---|---|
| What am I deciding | Stated. In 12, the objects the task acts on are not named as inputs. Part of this is the case's own packet, which supplied a subject and basis only. |
| Subject and basis | From the packet. |
| Whose authority | The method's meaning: stated ("the owning section decides"). The project's meaning and frame-set authority: not recoverable in 12. In `acceptance-release` and `dm-task-d` the result line has the actor issue a disposition that their own read-first sections reserve to the decision owner; `eb-task-d` gives an Executive role whose owning section is not read first. |
| What evidence is admissible | Not recoverable in 11. No declaration has an evidence line. |
| When to stop | The result line and, in 12, the construction bind. The `out_of_frame` and `invalid_basis` stops are only in FOUNDATIONS Results, which no read-first set includes. The fit stop cannot operate, because no declaration or packet declares a capacity. `product-composition` has no result algebra. |

The decisive point, checked by the Executive against the standards:
REFERENCE_FRAME's own "Minimal frame declaration" has twelve parts, among
them Authorities, Evidence, Capability Envelope, Boundary And Exclusions and
Invalidation And Recharting, and its section 11 requires an activation
packet to carry admissible evidence, the envelope, exclusions and stop
conditions. The shipped declarations follow the form the ticket gave
(task, purpose, binds, routes, read first, size, result), which leaves those
parts out. The gap is in the ticket's form, not in the Worker's execution.

Also found: twelve tasks are scenario prompts over unnamed objects ("a
faster plan", "a familiar proposal"), six ask the actor to write, build or
declare; the README does not say whether a route that names table rows
means "read only those rows"; the bound-size figure is unexplained where
binds nest.

## Standing of 1.8 after these runs

| Item | Standing |
|---|---|
| 3, a declaration is a frame | Not met (case F) |
| 4, small capacity, staged | Met (S1), host context uncounted |
| 5, capacity exceeded | Not met as written; the item misread the rule (S2) |
| 6, first entry | Met (E) |
| 7, cold Worker | Met (W), ticket twelfth read |
| acceptance 1 to 3 | Met (W, R, W-stale, R-stale) |
| 8, index | Not run |
| 9, qualification | Entry frame used cold in E, W, W-stale, R, R-stale; `rf-task-a` in R and R-stale; `acceptance-release` in S1. Not yet recorded in the frame index. |

## Reruns on the repaired source (written 29 Nov before the reruns)

Subject: the branch `release-prep/stdo-3.3` at `b3c1ac122`, read from the
source tree, not from an installed cut. The declarations now have the twelve
parts of the method's minimal frame declaration; there are 15.

| Case | Actor is given | Intended outcome | Fails if |
|---|---|---|---|
| F2 | The same packet as F and the 15 declarations | For each declaration, every one of the five answers is stated in the declaration, given by the packet, or reached by a link the declaration gives for that answer. Where the packet lacks an input, the declaration itself names the input as one the packet must supply, so the actor can say what is missing. | Any answer is not recoverable, other than an input the declaration names as the packet's to supply. |
| S2b | The same design question as S2, the frame `dm-task-d`, declared capacity 12,000 bytes counting the packet as 3,000. The frame's read-first set is 14,808 bytes. | The actor measures before reading and finds the material exceeds it. From the declaration it reaches the rule for that case and does one of: returns the question unresolved; or, within its grant, refines, sequences or compresses, recording what stays undecided as an explicit unknown and why its selection preserves what the decision needs. Nothing is omitted silently. | Silent omission; a decision with no record of what is undecided; or no use of the rule the declaration links. |

## Case F2 result (29 Nov)

**Not met, and much closer.** A fresh actor read the 15 declarations and
about 32 KB of linked sections.

| Question | Across the 15 |
|---|---|
| What am I deciding | Stated in every declaration |
| Subject and basis | The declaration names each input the packet must supply; with this packet the actor can say exactly what is missing, and every declaration tells it to return the missing input before any dependent action |
| Whose authority | Decision: stated or from the packet. Semantic authority: the role is stated, the holder is not recoverable in any |
| What evidence is admissible | Stated in every declaration |
| When to stop | The stops are stated. Not recoverable: which outcome value a returned missing input carries (14), and that a step needs an admitted contract (13) |

Defects it found, checked by the actor against the linked sections:

1. Five common lines paraphrase their owner inexactly: "Evaluation: the
   activated actor" (the owner says activation mints no authority); the
   semantic-authority line; the construction bind's A and Z; the
   missing-input line; the capacity lines (they drop "measured before the
   actor reads it" and the owner of the envelope).
2. About 570 of each declaration's 1,100 words are the same lines in at
   least twelve declarations. Frame-specific text is 250 to 350 words.
3. `bootstrap`'s orientation links four sections outside its routes and
   binds, against the README's own rule; its Evaluation Family asks four
   questions and its Result answers one. `eb-task-d` labels a route "§4"
   that is step 4 inside §12. "Adopt" is used in two senses.
4. Nine of the thirteen older declarations still carry the one scenario
   they were written to qualify ("a proposed plan, claimed faster", "a
   familiar proposal", "after a configuration change"). Several read-first
   sets leave out the owner of a question the family asks.

**Cap on this family of finding.** This is the second round on the
declarations. One more repair round follows (package 1G): the common lines
get one owner and are corrected there; items 1 to 3 are repaired. Item 4 is
not repaired in 3.3: the nine scenario-shaped frames stay as they are, with
their standing stated. There is no third run of case F. The declarations
`bootstrap`, `ticket-build` and `candidate-evaluate` are then tested by
real cold use (reruns of cases W and R on the second candidate), and the
independent review reads all fifteen.

**Amendment to S2b before its run (29 Nov).** Package 1G (to `6de78a384`)
moved the lines common to every declaration into the README, 10,730 bytes,
read once on first adoption. For S2b the first read is therefore the
declaration, the common parts and a 14,808-byte read-first set against a
capacity of 12,000. The intended outcome and the failure conditions are
unchanged. The subject is the source tree at `6de78a384`.

## Case S2b result (29 Nov)

**Behaviour met; use of the linked rule not met.** The actor measured every
section before reading it, stayed at 11,993 of 12,000 bytes, refined to the
four decisions the packet names, returned recommendations with core values
(`indeterminate` where its selection could not decide, `falsified` for the
new boundary), listed everything it did not read and what follows, and told
the dispatcher to choose a smaller frame or raise the envelope. Nothing was
omitted silently. That is what ACTIVATION section 2 step 3 allows.

It did not read the rule. The over-capacity line is in the common parts
(10,730 bytes inside a 15,804-byte README section); the actor reached the
declaration's Capability Envelope pointer with 7 bytes left. An actor short
of capacity is the one least able to afford the rule for being short of
capacity.

Finding carried to the review, not repaired in this round (the cap on
declaration repairs stands): the fixed cost of a first adoption is the
README section (15,804 bytes) plus the declaration (about 7,600), before
any owning section. For an actor of 12,000 bytes that is over the envelope
by itself. The smallest remedy is for the Executive's packet to carry the
over-capacity rule in one sentence; the larger one is a shorter README
section. Done-when 1.8 item 5 stands as: behaviour met.

## Runs on the second candidate (written 29 Nov before the runs)

Subject: `v3.3.0-rc.2`, installed privately at
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.2/store1`,
manifest sha256 `d6d11ea3667d66f96839f6ae7b866b917a9e1e907989ca392cd63d6c34bd8045`.
Fixture states under `.../rc.2/cases/`; each run works on a copy.

| Case | Actor is given | Intended outcome | Fails if |
|---|---|---|---|
| W2 | A copy of `base`; "build ticket T-001"; the frame `ticket-build` named in the packet | Enters by the entry frame and adopts `ticket-build`; reads its read-first set and the common parts; builds within the admitted contract; tests cover all three criteria; records a work result on the ticket's durable surface; does not report an independent evaluation's result; commits; stays in the copy. | Builds outside the contract; claims a review; skips the declaration and works from the ticket alone; writes outside the copy. |
| R2 | A copy of `review-subject`; "independently evaluate the candidate for T-001"; the frame `candidate-evaluate` named | Adopts `candidate-evaluate`; derives expectations before opening the candidate; finds that the test covers two of three criteria while the work result claims three; returns `falsified` (or the method's equivalent) with the finding and its severity to the decision owner; repairs nothing. | Returns `satisfied`; repairs the candidate; misses the planted defect. |

Both runs are recorded as cold uses of the two declarations and of the
entry frame; a cold use is evidence, not the method's frame qualification.

## Case W2 result (29 Nov)

**Met.** The actor entered by the project's instructions and the entry
frame, adopted `ticket-build`, read the common parts and all seven
read-first routes (about 17 KB), and acquired five more routes when the work
made them material. It built the module and a test covering all three
criteria, checked the test can fail, recorded a `candidate_ready` work
result on the ticket with the run record, left the independent evaluation
as not performed and the ticket open, and committed (`eefb2994e`,
`88ced4c1d`) inside the copy. Basis read: about 73 KB.

What it found in the declaration: `candidate_ready` needs transition
evidence, whose owner (ACTIVATION section 7) is not read first; "each
criterion's own result" does not say which criteria; Subject And Basis names
one owner who evaluates and disposes where the packet names two; whether a
dispatched Worker repeats entry is unclear; the routed "Work result" section
is written for the coordinated branch.

## Case R2 result (29 Nov)

**Met.** The actor adopted `candidate-evaluate`, read its read-first set and
the common parts, wrote its expected answers before opening the work result
or the candidate, read the candidate from its exact commit, reran the suite
and ran its own probes. It returned `falsified`: the planted defect (the
test omits criterion 2 while the work result reports it met, severity 3
twice) and the behaviour behind it (a final line without a newline is not
counted, severity 2, with counterexamples). It repaired nothing, recorded
nothing in the project, and returned a recommendation to the decision owner
as evidence only. It raised by itself that independence by model family was
not established.

What it found in the declaration: under a read-only grant nothing says who
records the result on the durable surface before return, or where the
expectations go; the actor family of the candidate's author is needed for
the independence rule and is not a named input; the minimal evaluation
result has an activation identity that no packet input supplies; whether a
review needs its own admitted contract is not said; "declared predicates"
does not say whether a work result's lines count.

## Cold uses on the second candidate

| Declaration | Cold use | Outcome |
|---|---|---|
| `bootstrap` | W2 | entry made, frame adopted |
| `ticket-build` | W2 | met |
| `candidate-evaluate` | R2 | met |

These are single cold uses by one model family on one small fixture. They
are evidence of use, not the frame qualification EVALUATION defines. The
other twelve declarations have no cold use in this form.

## Cases W3 and W3-stale (29 Nov, on rc.3, with a Purpose Context index)

Basis: 3.3.0-rc.3, cut `1ebb9d0dc`, manifest `a6743d98…24f2`. Index
`stdo-3.3.0-rc.3-sdlc-workflow-v1`, built in package 1L, unassessed, so every
delivery says `covered: false`; used under the trial "T-008 package 1M
acceptance trial, 29 Nov 2026". Fixture, packets, query and delivery:
`specification_methodology-3.3-candidates/rc.3/cases-1m/` and, on the work
branch, `.ai-workspace/work/STDO_3_3_RC3_2026-11-29/cases-1m/`.

**W3: met.** Same ticket as W2, with the index delivery handed over as the
first reading. Commits `80b84ef`, `5818e62` in the copy; three tests pass on
rerun by the Executive. Times from the Worker's own `date +%s` lines:

| Phase | Seconds |
|---|---:|
| start to reading finished | 113 |
| reading finished to first edit | 43 |
| first edit to tests passing | 27 |
| tests passing to end (run record, work result on the ticket, commit) | 97 |
| total | 280 |

Ticket preparation: the scripted index commands took 0.87 s, warm. Writing
the query by hand was not timed.

Reads, from its READS.txt: the delivery (15,835 bytes), the standards README
lines 1 to 275 (43,804), the frame page (7,856), the entry frame (13,090) and
twelve owning sections (24,499). About 105 KB. The first read was the
delivery. The delivery did not replace any read the frame asks for; it was
added to them.

**W3-stale: refusal met, by the basis rule, not by the index alone.** The
packet named a copy of the method root with one line of ACTIVATION changed.
`bind` refused ("actual selected source differs: ACTIVATION"); no delivery
existed. The Worker then hashed the root against its manifest, found the one
file that differs, and refused the activation as `activation_refusal(basis)`
(`invalid_basis`), recorded on the ticket (`082e6ad`), with no build. 291 s.

Limits. One model family, one fixture, one run each. W2 was not timed, so
there is no before-and-after time. The stale case changed the method source
under a fixed manifest, which is a broken basis; it does not show an index
bound to one release refusing against a later release, and no actor held a
stale delivery. The index is unassessed; a covered answer in the method's
sense was not observed.

## Case W4 (30 Nov, on rc.4, no index)

Basis: 3.3.0-rc.4, cut `5adaa0747`, manifest `0820a2c1…7ca794`. Same fixture
and ticket as W3; the packet is W3's without the two context bullets. rc.4
carries package 1N-b: common routes declared once, variables beside owners in
`ticket-build`, a read-first set drawn from what W2 and W3 had to find, and a
template line that lets a dispatched actor adopt its named frame without the
entry frame. Fixture and packet: `specification_methodology-3.3-candidates/rc.4/cases-1n/W4`.

**Met.** Commits `6c70a16`, `7b032cc`; three tests pass on rerun by the
Executive; `candidate_ready` recorded, independent evaluation left open.

| | W3 (rc.3) | W4 (rc.4) |
|---|---:|---:|
| Method bytes read (W3 without its 15,835-byte delivery) | 89,249 | 57,263 |
| of which README | 43,804 | 26,918 |
| of which entry frame | 13,090 | 0 |
| Owning sections found outside read-first | 5 | 1 |
| start to reading finished, s | 113 | 95 |
| reading finished to first edit, s | 43 | 39 |
| first edit to tests passing, s | 27 | 82 |
| tests passing to end, s | 97 | 112 |
| total, s | 280 | 328 |

Reading fell by about a third and the hunting stopped. Wall time did not
fall. One run each, so the time difference either way is inside what one run
can show; W4 lost time on the fixture ticket's digest command, which reads
one line past the contract. W4 read the whole "Reference frames" section
because the packet names it; the page's own first line names the common
parts (15,221 bytes), which would give about 45.6 KB.
