# Which interface can support which claim?

**Question for tasks 4–6.** Can an author trace a saved visit and one proposed improvement back to governing meaning, source evidence, runnable operations and the person who can decide? Start at [STDO 4.0 for Multiverse](../../../../../specification/requirements/STDO_4.md) and the [recorded keyboard case](../../../../../scripts/t001-transfer/README.md#keyboard-observations). The seed provides useful readers and counterexamples. Native conformance remains unestablished.

## Exact inputs and owners

The [definition](../../../../../stdo_app_builder.json) selects installed STDO 3.3.6 for work. Its WORLD_MODEL sections Flow, Materialisation law and Publishing a cut distinguish observed operational facts, an immutable model cut and derived readings. The local adoption binds two working interfaces from the changing 4.0 RCx line. The [twelve pins](../../../../../contracts/stdo4/INPUTS.sha256) have SHA-256 `082bbcaa70b41227f102ef1cd3a411b1db4b9033c3f16279944028fcf01077c7` as a file. Their [retained archive](../../../../../contracts/stdo4/baseline-20261229.tar.gz) has SHA-256 `a0dc0108f78ecf6e89fa9df712416a777de6ee9adfa167063287a843b058fc34`. The [checker](../../../../../scripts/check_stdo4.py) and live comparison passed. The names below locate members within that archive. Hash prefixes select rows in the full selection.

| Pin | Source and use |
|---|---|
| 0f960722fd23 | specification/requirements/WORLD_MODEL_CONSTRUCTION.md lines 171 onward. Tooling, guidance, record families and exchange. |
| 22ba8b16b275 | specification/requirements/MORAL_CALCULUS.md lines 10, 95 and 124. Common articles, duties and calculation for purpose and each means. |
| b22530de15fc · 5af0e72bf175 | specification/requirements/README.md, Single Result Algebra Requirement, and specification/conformance/README.md lines 9, 38, 55 and 156. Construction, guided builder, structure and constitutional tests. |
| 72fdc8747b9e · 2a1452dc3a80 · 4bb13f30f184 · d5ee983fe90c | specification/INTENT.md for purpose and requirements/ASSURANCE.md, WORLD_MODEL_MESH.md and DECISION_SUPPORT.md under specification for preservation, effects, reassessment, purpose, knowledge, identity and constitutional limits. |
| 8d7dae8a8631 · 82638c258c8d · 1d97bae3d889 · 2b4908c78941 | Active upstream tickets T-043, T-046, T-047 and T-049 in that order. Provenance only. T-049 records the guided builder and prescribed structure. Its delivery checklist leaves shipping and cross-model exchange open. |

STDO owns the common semantics and reusable tools. `stdo` provides the constitution and limits. `stdo.builder` governs prerequisites, scope, checks, returns and resumption. `stdo.builder.worldmodel` must provide a versioned schema, initial model with gaps, worked example, reader, checker and guided construction independent of Multiverse. No such complete native toolchain was verified for this task. Its software delivery peer `stdo.builder.sdlc` is separate. These are responsibilities, with no assumption of available commands. Model owners control publication and domain behaviour. The consuming composition owns translations. The application chooses bindings and runtime. Multiverse owns the local authoring, navigation, projection, Play and persistence paths. No other upstream source or independent STDO World Model is imported.

## Temporary mappings to inspect in the seed

Use [model.ts](../../../code/projects/model.ts), [state.ts](../../../code/projects/state.ts), [application histories](../../../code/executive/history.ts) and [project verification](../../../code/executive/project.ts) as local representations only. Keep one entry and typed references to the full records alongside any display model. Reapply purpose → knowledge test → identity to each constituent, composition, application and software layer. The right column identifies data that must survive separately or block reliance. Retire each temporary mapping when verified native exchange preserves its meaning and the negative and positive controls pass.

| Required record family | Temporary local witness | Loss and test before reliance |
|---|---|---|
| Model | Model format, id, revision, owner, project members and stamp. History gives parent links for reviews. | Add context, roots, scope, standing and model ancestry. Change a peer revision without changing its title. Refuse silent rebinding. |
| Purpose | Model summary, saved question and proposed brief. | Identify beneficiaries, other affected people, outcome, exclusions and disproof. Changing purpose reopens the evidence test and distinctions. |
| Knowledge | Item basis and [visibility examples](../../../tests/visibility.test.ts). | State required claims, admissible sources, authority, occurrence and knowledge times, uncertainty and assumptions. Withhold a receipt and forbid a conclusion about an unseen event. |
| Identity and behaviour | Item id and kind, pinned reference, saved visit, update and [recovery machine](../../navigation-calculus-5/recovery.mjs). | Distinguish subject, appearance, transition and actual event. Trace two routes to one subject. Duplicate an id and substitute a rival. Preserve state boundaries and the reason for identity. |
| Evidence and claims | Evidence title, source, detail, observed or interpreted labels and review records. | Bind exact revision and locator, subject, kind, support, dependencies, contrary evidence, standing and decision authority. Move the locator, flip the value, then remove the source. Preserve each old reading. |
| Relationships and composition | Link from, kind, label, to and optional declared input role. [Contract](../../../parallel/CONTRACT.md) separates published definitions from application mappings. | Add edge identity, scope, grounds, endpoint types, losses and exact participants. Distinguish obligation, realisation and invocation. Break a target kind and require a localised refusal. |
| Assessment and change | State gaps, comparison, correction history and [review record](../../navigation-calculus-5/reviews/RESULTS.md). | Keep coverage, disputes, decisions with authority, duty clocks, affected claims, corrections and supersession. Reverse the interpretation while retaining valid structure and require fresh assessment. |

For publication follow cut → qualified attribute ledger entry → assurance → located observation. Require **identity, boundary, authority, state, evidence, treatment, covariance and ambiguity** individually. Each needs a value, supported absence or justified non-applicability. An unknown stays open. Remove each surface in turn and substitute a proposal for a ledger entry. Require the checker to point to the precise defect and pass the intact control. These checks remain to be implemented or demonstrated.

## Shared readers and execution boundaries

Start at [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) and its [public calls](../../../parallel/CONTRACT.md#public-calls). The [v3 example](../../../parallel/g7-v3.json) matches SHA-256 `892ccc719472ba3dd96b6d6a29099cdf2d4534bf4baca3dbd6922b413344e20a`. The reviewed kit at `14b9e204c` used 3.3.5. Reuse its questions and rejection cases within that scope. The [current run](smoke.txt) checked v1 timing, four v2 regressions and sixteen v3 **reference** exchanges. The [one-world assessment](../../one-world-review/README.md) has a separate bounded subject. Neither supplies general adapters for this successor.

| Direction | Test to retain |
|---|---|
| Publications + application + inputs → compile → plan | Reject substituted pins, display fields upstream and predicted receipts in the plan. |
| Plan + commands → simulate → history | Only the owner advances ordered branch state. Reject impossible ordering, missing causes and copied plans. Preserve the original when a rule changes. |
| History + question + request + grant → read → permitted reply | Check role, clock, trial, coverage and authority at use. A partial history cannot prove absence. Drop the last notice and require explicit uncertainty. |
| Answer → diagnose → explanation | Identical 17:32 receipts can reflect slow calculation or slow delivery. Require distinguishing evidence. |
| Visit + command → navigate → next visit | Save a camera and follow a relationship. No new operation, grant, clock tick or domain write follows from travel. |
| Permitted answer + diagnosis + next visit → project → scene | Change the drawing and compare reachable identities and return targets. A screen cannot add an input or permission. |

Keep the [sidecar precedent](../../../../../examples/sidecar-calculus/README.md) and [pattern manifest](../../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md) as candidates for reduction. Compare Update, View, commands, map, fold, Sequence, Choice and Return on ordered effects. A queue proposal supplies no right to execute. No direct bridge from a project/1 trail to project/2 history or from a review to constructed code is established.

## Duties and an example that can fail

**Purpose.** Determine whether a person can regain a prior view without domain work. **Means.** Examine the recorded scripted counts and synthetic saved examples locally under the Writer grant. Exporting someone's visit history, combining a selected item with private context, and taking action on their behalf are distinct effects. Omitting a person, hiding a failed return or failing to respond can also cause harm. Consider authors, readers, subjects named in linked records, downstream recipients and people inferable only by joining records. This list is incomplete.

| Holder and trigger | Required evidence and hold |
|---|---|
| Adopting owner at proposal, material change and before effect | Independently investigate people, rights, omissions, combined effects, thresholds, time horizon and alternatives. Return an impermissible goal for reconsideration. A failed means leaves lawful alternatives open. |
| Preparer at each decision or update | Show the actual sources, contrary observations, assumptions, omissions and account used. Refer defects immediately within the original correction bound. |
| Executor at first material effect | Trace delegation to origin, scope, act, expiry and effective revocation. Intersect restrictions, justify joint effects separately and require positive support for every condition. Unknown ordering holds reliance. Log effects and omissions. Determine separately which permitted actions are owed. |
| Independent custodian at observation or decision | Preserve lawful evidence through challenge and disputes. Report loss or expiry within the notice bound. No retention grant follows from a duty. |
| Independent examiner and separate empowered impartial decider at a plausible claim, refusal or discrepancy | Accept challenges even without a local identifier. Provide one timely, affordable, accessible route satisfying all restrictions, confidential examination, contestable safe reasons and effective remedy. Require independent appointment and jurisdiction or conflict review outside the disputed party's control. |
| Duty bearer after breach, missed performance or correction | Notify, remedy and prove delivery to the correct beneficiary against the original trigger and finite deadlines. Substitution and later approval leave prior breaches intact. |

The [local contract](../../../../../specification/requirements/STDO_4.md#first-use-in-multiverse) records missing independent routes and remedy deadline for disclosure. No complete population enquiry, appointments, grants or finite response, notice and remedy bounds are established here. **Hold dependent disclosure.** Preserve lawful evidence, unrelated duties and recourse. Refer missing arrangements to the adopting owner. For challenge pair a valid control with omitted claimants, disjoint examiners, combined permissions without joint authority, revocation at effect and an overdue positive duty. Reassess after correction without erasing history.

## Next return to the Executive

1. **Discover and observe.** Follow [the keyboard record](../../../../../scripts/t001-transfer/README.md#keyboard-observations) on `ca07ef92` to the Tab-only row, visit 1. Five presses reached Back. A distinct [roadmap proposal](../../../../../specification/ROADMAP.md#1-try-direct-back) concerns a shortcut. The [current reducer](../../../code/projects/state.ts) consumes a visit. It cannot establish that earlier key count.
2. **Interpret and construct.** Bind the formal return rule, historical observation and hypothetical shortcut separately. A focus-order issue could explain the count. An alternative route could be shorter. Preserve the rival and record the missing human evidence. Trace the seven families through the software.
3. **Challenge.** Withhold the row and require the count to lose support while the human question stays open. Compare identical states with and without the canvas. A different target, lost focus, extra write or accepted revoked grant defeats its claim. Repeat with intact controls.
4. **Assure, hand over and maintain.** Give a fresh authorised reader only the frozen handover. Test interruption, a held-out domain, an unfamiliar repository with and without a question and a declared non-frontier model under separate authority. Preserve interventions and skipped steps. Recheck affected uses on drift. Return evidence, inability, challenges or requests for reserved decisions to the Executive. No software commission is needed to report a gap.

| Predicate | Evidence and result |
|---|---|
| F_D · Selected bytes, structural validation of the two saved examples, matching member references and recovery refusals | [Smoke transcript](smoke.txt) and [probe](projects.mjs) · satisfied within these fixtures |
| F_D · Complete historical review environment recoverable from this archive | 24 client inputs omitted from each manifest · falsified |
| F_D · Recorded key count available at the specified locator | Tab-only first entry in the retained table · satisfied for the record only |
| F_P · The five presses establish human difficulty or the shortest route | No human effort or shortest-route comparison · indeterminate |
| F_P · Disclosure has the required protection arrangements in the selected example | Named omissions in the adopted local contract · falsified |
| F_H · Selecting the change or approving release as this Writer | Reserved to authorised humans · out_of_frame for this role |

Native guided construction, semantic adequacy of a successor, actual permission for a new effect, independent assessment and human acceptance are unassessed. A changed basis cannot support reuse until rechecked. Preserve any invalid_basis result separately from missing evidence.
