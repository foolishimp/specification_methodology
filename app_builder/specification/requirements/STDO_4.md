# STDO 4.0 working contract for Multiverse

**Adopted for Multiverse authoring, implementation and review.** Jim selected the changing STDO 4.0.0 RCx line. Use the [pinned development sources](../../contracts/stdo4/INPUTS.sha256) for the two interfaces below. The pins identify the working baseline selected on 29 December 2026. RCx names the changing candidate series.

The [Product Definition](../../stdo_app_builder.json) selects the installed STDO 4.0.0-beta.4 Method for new work under the [project frame](../REFERENCE_FRAME_BASIS.md#project-configuration). The migration preserves the source selections below, prior evidence, existing grants and the separate Builder binding. It establishes no upstream ratification, implementation conformance or qualification. STDO 4.0 release stays on hold pending complete checks and zero known unresolved issues.

## Ownership and use

STDO owns the common constitution, model semantics, composition rules and reusable construction and verification tools. They must be usable without Multiverse. Apply the [Product boundary](../PRODUCT.md#boundary) in the other direction too. Model owners define domain meaning and control publication. Each composition owns its mappings. Multiverse owns authoring, canvas, Play, storage and local formats. The application selects permitted patterns, implementations and runtime. Return gaps in general rules or tooling to STDO. Keep interaction and mapping defects with their local owners.

Read the [retained baseline](#check-the-baseline) under `specification/` or its verified live equivalent. The named sections below own the detailed rules. Apply their obligations to each claimed use and expose any missing capability. The local checks below guide application of those rules.

## World Models

Follow `requirements/WORLD_MODEL_CONSTRUCTION.md`, especially **Construction tooling**, **Guided world model builder** and **Required model structure**. The responsibilities run from `stdo` (constitution and limits) through `stdo.builder` (prerequisites, bounded work, checks, returns and resumption) to `stdo.builder.worldmodel` (guided modelling and result structure). Software delivery through `stdo.builder.sdlc` is a peer. These names imply no installed commands. An explanation or an explicit gap can complete a modelling enquiry without commissioning software.

Begin with the versioned structure, initial model showing gaps, worked example and checker. Record missing tools and any manual steps. Start from a question and permitted sources, or scope a question from a repository. Discover the decision and a possible disproof. Observe a rule through to its effect or gap. Interpret rival explanations, construct the model, then challenge it by varying one premise. Obtain independent assessment and hand over a reproducible account. Maintain it by tracing changes to affected claims and revising coverage. At each return include the question, applicable rules, evidence, gaps, next test, expected result and return destination. Enable challenge, inability reports and reserved decisions. Record why work was skipped or reopened.

Provide one resumable entry with typed references across seven record families.

| Record | What a reader must recover | Projects today in [model.ts](../../build_tenants/main/code/projects/model.ts) and [state.ts](../../build_tenants/main/code/projects/state.ts) |
|---|---|---|
| Model | Schema version, identity, revision, ancestry, owner, scope, standing and roots | `Model` records format, id, revision and owner. Member stamps check content drift. Ancestry is missing |
| Purpose | Question, beneficiaries, affected people, outcome, limits and disproof | `Model.summary` is free text. No structured beneficiaries or disproof |
| Knowledge | Required claims, evidence tests, source authority, times, assumptions and uncertainty | `Item.basis` marks standing including unknown. Evidence tests and knowledge times are missing |
| Identity and behaviour | Objects, boundaries, states, transitions and distinctions from rivals | `Item.id` and `kind` identify items. `Project.trail` records visits. Domain transitions remain unspecified |
| Evidence and claims | Observations with exact revisions and locators, support, counterevidence, dependencies and standing. Separate proposals from accepted entries | `Item.evidence` holds title, source and detail as text. No enforced revision or locator |
| Relationships and composition | Directed typed endpoints, grounds, pinned revisions, mappings and losses. Separate obligation, realisation and invocation | `Link.to` pins model, revision and item. Input links bind declared `requires` roles. No loss record |
| Assessment and change | Coverage, explicit gaps, disputes, decisions and authority, impact, corrections and supersession | `gaps()` reports support problems. No decision history or duty tracking |

Repeat this structure inside applications and their software. Purpose determines the evidence test and the distinctions needed. Revisit both when purpose changes. Separate formal rules, instantiated events and hypothetical alternatives. For each published entity follow the immutable cut through qualified ledger entries and assurance to observations. Account for **identity, boundary, authority, state, evidence, treatment, covariance and ambiguity** with a value, supported absence or justified non-applicability. A draft unknown cannot establish absence.

Keep existing [Projects records](../../build_tenants/main/code/README.md#import-a-model) and [application histories](../../build_tenants/main/code/executive/README.md#keep-a-project) as local representations. Trace projections to source. Preserve identities, meanings and evidence across exchange or disclose losses and hold affected uses. The upstream versioned schema, initial model with gaps, worked example and checker remain deliverables to verify. No local format substitutes for them. Report structural validity, reference resolution, evidence availability, semantic support and permission separately.

## Moral Calculus

Apply `requirements/MORAL_CALCULUS.md`, **Common articles**, **Duty holders and time** and **Calculation**, from acquisition through revision. Assess the goal and each proposed means separately. Return an impermissible goal to its owner. A failing implementation may leave another lawful option.

- The adopting owner must independently investigate affected people, combined effects and omissions beyond local records. Retain uncertainty. Give even an omitted claimant without a local identifier independent access to examine and challenge the account. Protect others through authorised confidential examination and contestable reasons. Provide a separate impartial decider empowered to order timely correction. Neither route may depend on the disputed party’s control.
- Bind delegated authority to its origin, scope, time and revocation. Intersect limits and justify joint effects separately. At effect require positive support for every applicable condition. Identify permitted actions that are owed. No check grants authority. Name duty holders, independent routes, triggers and finite deadlines. Hold materially unresolved dependent acts while preserving lawful duties, evidence and recourse. Record delivery or breach against the original clock.
- Use `F_D` for reproducible observations and checks, `F_P` for reasoned interpretations and challenges, and `F_H` for reserved authorised human judgement. Prediction cannot replace that judgement. Approval cannot waive a prohibition or rewrite history.

For each assessed predicate record witnesses or gaps and one result under `requirements/README.md`, **Single Result Algebra Requirement**. Use `satisfied`, `falsified`, `indeterminate`, `out_of_frame` or `invalid_basis`. Mark unassessed questions separately.

## First use in Multiverse

As a first example, model the [recorded keyboard journey](../../scripts/t001-transfer/README.md#keyboard-observations). This observation supplies evidence for applying the adopted contract. It does not commission a shortcut. On build `ca07ef92` the first forward route from reopened evidence took five Tab presses to reach Back. The scripted count leaves human effort and the shortest path unknown. Link the observation to the [proposed shortcut](../ROADMAP.md#roadmap) and the [existing visit update](../../build_tenants/main/code/projects/state.ts). Keep the observed button journey separate from the hypothetical shortcut.

Have a fresh authorised reader recover the route and challenge that interpretation. Compare identical inputs with and without the canvas. A different return target, lost focus, extra write or acceptance of a revoked grant defeats the relevant claim. Withhold the observation and check that the count loses support while the question of effort stays open. Break a typed reference or omit a cut aspect and require the checker to locate the defect. Preserve independent results. Apply **World model construction cases**, including **Guided builder cases** and **Model structure cases**, and **Constitutional Discriminators** in `conformance/README.md` with passing controls. Prepared examples alone leave unaided construction unproved.

Sharing a saved visit history could disclose another person’s activity. This example has no appointed independent examiner or empowered impartial decider and no remedy deadline. The adopting owner must arrange both independent routes, name duty holders and set a finite deadline. Withhold the dependent disclosure and report the defect. Preserve continuing duties and recourse.

## Check the baseline

The 29 December snapshot preserves source bytes and its own `INPUTS.sha256` as evidence only. Coverage includes the named rules and cases above, `INTENT.md` for purpose and the relevant requirements in `ASSURANCE.md` for preservation, effects and reassessment, `WORLD_MODEL_MESH.md` for purpose, knowledge and identity, and `DECISION_SUPPORT.md` for the constitutional core. T-043, T-046, T-047 and T-049 supply provenance only. Cross-references do not extend adoption recursively. Identify, pin and check further dependencies before relying on them. Resolve installed foundations through the verified Method selected by the Product Definition.

From `app_builder`, verify the archive and every retained file against its embedded selection, then print one original to standard output. Neither step needs the sibling checkout.

```sh
python3.13 -IB scripts/check_stdo4.py &&
  tar -xOzf contracts/stdo4/baseline-20261229.tar.gz specification/requirements/WORLD_MODEL_CONSTRUCTION.md
```

Separately compare the first selection with the working pins and check live sibling bytes.

```sh
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

A changed or missing file signals review of affected claims. A ticket edit alone changes no rule. Byte checks establish no conformance. Withhold unsupported conclusions and continue unaffected work.

For the next candidate compare exact old and proposed inputs, including referenced dependencies. Trace differences through models, mappings, implementations and decisions. Review the replacement under existing authority. Keep each previous archive, digest and embedded manifest intact. Retain a separately identified snapshot, update working pins explicitly and repeat affected checks and independent assessments. Never advance by label alone.

T-047 fixes feature scope and T-049 identifies guided construction. T-051 examines the private T-050 development work (`4.0.0-dev`, manifest SHA-256 `64fd8f9c23fe7248e937ed3e28f2938094be7f5766a19913afb05e58855a9f58`). This identifies assurance context only.
