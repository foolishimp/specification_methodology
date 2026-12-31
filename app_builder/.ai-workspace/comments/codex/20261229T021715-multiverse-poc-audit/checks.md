# How to read and check the PoC audit

[Decision guide](README.md) · [Coverage](coverage.md) · [Comparison](comparison.md) · [Feature register](audit.md) · [Source hashes](sources.sha256)

## What counted

The audit covers the Multiverse working copy on 29 December 2026 UTC, including untracked experiments. Commit `26f86e6c2e510811a04b2e603507971c92eb53d8` supplies a historical comparison. The [Product Definition](../../../../stdo_app_builder.json) pins installed STDO 3.3.6, verified against manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The Executive also verified the [STDO 4 RCx working contract](../../../../specification/requirements/STDO_4.md#check-the-baseline). Its [12 retained inputs](../../../../contracts/stdo4/INPUTS.sha256) matched both the preserved snapshot and the live sources.

Start with the question and variant in the register. Follow the proof to the recorded action, inputs and outcome. Check who supplied the account and whether a later review challenged it. Keep a repair with the version that exercised it. Source hashes identify bytes. They cannot establish that an experiment ran.

Feature statuses describe the evidence available for that row.

- **Observed** includes preserved outputs and contemporary ticket accounts of runs, including negative tests and refusals. Some rows have only the written account. A later claim alone cannot establish an earlier run.
- **Partial** marks limited or mixed evidence. **Refuted** points to a counterexample or review finding that overturns the claim.
- **Implemented** identifies code or tests without a recorded result for the behaviour. Compilation establishes only that the checked source compiled. **Proposal** leaves the behaviour to demonstrate, including ideas with no implementation.

## Targeted checks by the Executive

The Executive ran these selected checks locally on 29 December UTC. Fable reviewed documents and did not independently re-execute the checks. Other recorded runs retain their original authorship. Paths below start in the [main tenant](../../../../build_tenants/main/tests/README.md) unless specified.

1. **Sidecar.** With Node 24.7.0, [tests/sidecar-study.mjs](../../../../build_tenants/main/tests/sidecar-study.mjs) regenerated 25 runs and 245 transitions. A separate readback compared parsed `study()` JSON by deep equality with [comparison.json](../../../../examples/sidecar-calculus/comparison.json), [models.json](../../../../examples/sidecar-calculus/models.json) and [project.json](../../../../examples/sidecar-calculus/project.json). All three matched.
2. **One world.** `node studies/one-world-verification/check.mjs` exited 0 for the headless check and supplement. Both manifests stayed unchanged. The [supplemental findings](../../../../build_tenants/main/studies/one-world-verification/RETURN.md) cover actual adapter substitutions. The earlier output edits cannot establish those controls.
3. **World canvas, STDO 3.3.6.** In [world-canvas/trial](../../../../build_tenants/main/studies/world-canvas/trial/README.md), `node check.mjs --verify` passed, rejected all nine named faulty controls and matched retained outcomes within allowed scheduling variance. `node --test boundary.test.mjs` passed 3/3. The [browser test](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L83) checks crossed replies and local pan. On reopening it expects A at 6 and B at 1. B starts at 1, so the pass cannot distinguish restoration from default selection.

   The Writer’s [27 December 3.3.5 record](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L48) reports byte-identical histories and 180 replayed answers at commit `6d2feaa0c`. The [28 December 3.3.6 record](../../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json#L90) shows matching commit digests, three evaluations and 54 steps per schedule. Its [338 replayed answers and revised timing](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L42) belong to that run. The Executive verified 3.3.6 with variable read counts. This leaves the original 3.3.5 environment unreproduced here.
4. **Navigation.** Direct SHA-256 comparisons against current files gave the following matches.

| Variant and review manifest | Matching entries |
|---|---:|
| [2 · final-inputs](../../../../build_tenants/main/studies/navigation-calculus-2/reviews/final-inputs.sha256) | 440/445 |
| [3 · review-inputs](../../../../build_tenants/main/studies/navigation-calculus-3/reviews/review-inputs.sha256) | 427/432 |
| [4 · review-inputs](../../../../build_tenants/main/studies/navigation-calculus-4/reviews/review-inputs.sha256) | 431/436 |
| [5 · review-inputs](../../../../build_tenants/main/studies/navigation-calculus-5/reviews/review-inputs.sha256) | 442/447 |

Each manifest differed at `specification/GOALS.md`, `specification/PRODUCT.md`, `specification/REFERENCE_FRAME_BASIS.md`, `specification/requirements/README.md` and `stdo_app_builder.names.json`. For every mismatch the Executive independently hashed the historical bytes from `git show HEAD:app_builder/<path>`. All matched the corresponding review entries. The current review inputs have therefore changed.

5. **Self-build.** In [03-calculus](../../../../build_tenants/main/studies/self-build/03-calculus/check.py), piping `check.py --report` to `cmp - summary.json` gave an exact byte match with 436 baseline inputs verified. The [review checker](../../../../build_tenants/main/studies/self-build/reviews/check.py) reported zero failures, including QA5 subject 317/317, context 526/526 and 50 ZIP entries.
6. **T-040.** All 24 [viewport history recheck inputs](../../../../build_tenants/main/studies/viewport-history/reviews/recheck/inputs.sha256) matched. In that study `node --test history.test.mjs` passed 21/21. The [browser walkthrough](../../../../build_tenants/main/studies/viewport-history/evidence/README.md) remains retained evidence.

## Decide one predicate at a time

Apply the [single result algebra](../../../../specification/requirements/STDO_4.md#L43) once per assessed claim with its conditions and witness. Evidence can establish, contradict or leave the claim undecided. Use `out_of_frame` when the question exceeds the declared scope and `invalid_basis` when the basis cannot support a valid assessment. A refusal can satisfy a requirement to reject an action. No feature label automatically determines a result.

| Scoped predicate | Result | Witness or gap |
|---|---|---|
| In the Writer’s local Harbour trial under one record grant, the six commands yielded matching histories, traces and simulated charges with zero, one and three HTTP readers. | `satisfied` | [Writer evidence and limits](../../../../build_tenants/main/studies/world-canvas/trial/README.md#L78), [schedule comparison](../../../../build_tenants/main/studies/world-canvas/trial/live.test.mjs#L126) and later Executive rerun in check 3. Independent recheck remains open. |
| Every current navigation v2 input matches its review digest. | `falsified` | Five counterexamples in check 4 |
| Given only the 17:32 controller receipt, calculation took 25 minutes in that run. | `indeterminate` | [Two compatible histories](../../../../build_tenants/main/studies/one-world-review/README.md#L47) give one or 25 minutes. Inspect intermediate timestamps to decide. |

**Unassessed here** are independent users recovering private HUDs across multiple instances over shared event history and unaided human confirmation. [Four panes in one tab](../../../../build_tenants/main/studies/viewport-history/README.md) leave that combined case open. These targeted checks supply no full historical rerun, live effect authority, blanket conformance, adoption or release qualification.
