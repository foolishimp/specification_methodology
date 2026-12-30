# Lean interface and measured coverage

[Getting started](README.md) · [Proof and dependency inventory](interface.jsonl)
· [Common inventory](graph.jsonl) · [Executable controls](Checks.lean)

The dependency direction is Common → Builder → domain consumer. No consumer
type occurs in Common. The 952 Common declarations appear unchanged in
the combined audit. Counts include generated declarations.
The audit traverses proof dependencies and accepts only `propext`,
`Classical.choice` and `Quot.sound`. It does not prove correspondence to
a running program.

| Where to start | Use |
|---|---|
| [STDO.Common](stdo/lean/STDO/Common.lean) | Scoped references, cut obligations, partial knowledge, basis, typed paths, evidence, result algebra, reliance and moral predicates |
| [WorldModel](stdo/lean/WorldModel.lean) | Model composition, observation, discrimination, typed graphs, refinement, application, parallel work, time and realisation |
| [STDO.Computational](stdo/lean/STDO/Computational.lean) | Ordered observations, stop propagation, the intake residual, role and evidence checks |
| [STDO.Projection](stdo/lean/STDO/Projection.lean) | When an observation suffices for a question under fixed assumptions |
| [Procedures.Builder](lean/Procedures/Builder.lean) | Stage, Profile, Scope, Return, valid order, consistency, eligibility to present and refusal without a grant |
| [Procedures.Binding](lean/Procedures/Binding.lean) | Software and world model profiles from the existing export. Use the versioned binding for the CLI. |
| [Procedures.Computations](lean/Procedures/Computations.lean) | The C1–C17 and H1–H6 definitions and explicit model boundaries below |
| [Procedures.Workflow](lean/Procedures/Workflow.lean) | Ticket choice, participation, openness, next vector, aggregate completion and progress over supplied observations |

### Additional imports from Procedures

[Decision support](lean/DecisionSupport.lean) and [its definitions](lean/Definitions.lean)
cover bounded ambiguity, risk and proportionality. [Constitution](lean/Constitution.lean)
applies [duties](lean/Duties.lean) to a publication case. The fixture's
clock and mandates have no general authority. [Adjudication](lean/Procedures/Adjudication.lean)
uses the existing Common `Moral.Basis` and `Decision`. The consumer supplies
the governing comparison and the actual authenticated event.

Feed `Workflow.progress` only checks that were performed. Use the Builder's
`isDone` criterion before reducing to `Tri`. Omit an unperformed check.
A performed check that could not run contributes a failure.

## Which computations are portable

Names in the second column belong to `STDO.Builder.Computation`.
A host obligation requires an external witness. These Lean definitions
do not implement file operations, scheduling, Git, processes or clocks.

| Builder | Definition | Scope |
|---|---|---|
| C1 | `Addressing.verified` | The host binds content to an address and supports readback. |
| C2 | `difference` | Unique keys in map iteration order. Returns added, removed and changed paths. |
| C3, C8, H2 | `walk`, `all`, `firstMatch`, `firstByName` | One traversal, stop or finish. Keep cannot precedence, first match, UTF-16 ordering and first on ties. |
| C4 | `keep` | Functional cache by typed list key. A producer must justify determinism. |
| C5 | `Term.fold` and `Term.normal` | Flatten nested sequences and drop inert children within a sequence. Domain wrappers preserve boundaries. |
| C6 | `definitionOf` | Follow direct name references on distinct keys. Missing or cyclic chains yield no definition. |
| C7 | `ordered` | Select in declared order using distinct item identities. Retain blocked remainder. |
| C9, C17 | `goesOn`, `sequence`, `branch`, `repeatBounded`, `held` | Pure outcome and bounded repetition over natural counts. The first call occurs even at zero. The body, fault, measure and observations come from the caller. |
| C10 | `appended` and `fold_after_append` | One whole entry and a prefix law. Separate host proof of durability and atomicity. |
| C11, C12 | `exclusive` and `Supervision.settled` | Observed holder count and a deadline report with no live children. No claim of exclusion throughout time or termination by the OS. |
| C13 | `overlap` | Jointly affected paths. A Git merge still requires an external operation. |
| C14 | `Codec.roundTrip` | Each supplied codec must prove the round trip. |
| C15 | `createIfAbsent` | Existing value is preserved in the state transition. |
| C16 | `elapsed` | Reject unmatched clocks and reverse order. |
| H1, H3 | `covers`, `holdsWhiteSpace` | Relative component boundary and ECMAScript whitespace on Unicode scalar text. No filesystem access check. |
| H4, H5, H6 | `namesIn`, `valuesOf`, `field`, `withPath` | Matcher supplied by caller, already parsed fields, one brief path substituted into arguments. |

The [Lean export](Export.lean) must regenerate the same two profiles and
960 Boolean-input rows consumed by the CLI. There are 928 Boolean results and 32 nullable verdict labels. [Lean samples](Compare.lean)
and [Builder replay](compare.mjs) compare 5,565 results across conjunction,
rule selection, name selection, progress, ticket selection and next/completed
decisions. The 108 workflow cases call the installed implementation of
`passes` through `next` and `done` on small supplied graphs. The Lean side
takes the checked vector results as input. It does not infer the truth of
evidence, parse all business terms or reproduce the entire host. Finite
comparison gives regression evidence for those inputs.

## Worked examples

The [Back fixture](back/observation.json) supplies nine synthetic Tab counts. The [consumer](consumer/Back.lean)
holds the count only for its recorded revision. The [draft](back/work.json)
leaves all eight aspects unassessed. Independent source access, an examiner
and a remedy decision remain external. The synthetic `example/work.json` in the archive
tests an assessed route. Its private register cannot confer any rights.
No disclosure is authorised. Nothing here changes a
Multiverse file or authorises external effects.
