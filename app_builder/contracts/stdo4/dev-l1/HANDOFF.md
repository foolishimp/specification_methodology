# T-053 consumer evidence · support through a dependency

**For W2, A1 and L2 triage.** This is a local return from Multiverse on Common `4.0.0-dev.l1`. Reuse the [existing finding](../../../../specification_methodology/v3/.ai-workspace/comments/codex/20261230T022646_REVIEW_T-053-stdo-4.0.0-red-team.md#a-dependency-can-carry-later-evidence-into-an-earlier-decision). The change belongs with the upstream reader. No second reader implementation or new primitive is requested without checking the existing library.

## What a consumer needs

Let a finding at 300 depend on a coverage claim, which itself depends on a receipt. Reconstruct the justification for the original decision separately from a later assessment about the same subject. Bind every claim to its own version, observer, interpretation and time. A grant is checked again for each disclosure.

| Case | Required distinction |
|---|---|
| Complete coverage known at 300 | A hold can be supported at 300 if the underlying rule supplies it. |
| Coverage first known and recorded at 420 | The original finding remains unknown when read at 420. A separate assessment at 420 may use the later coverage. |
| Qualifying receipt at 120 first known at 420 | The earlier positive finding is also unknown. A later assessment can recognise the timely receipt. |
| Independent receipt known at 360 | Preserve its permitted result if the first path is held. |
| Revocation during delivery | Withhold the dependent result and its aggregate. Preserve separately authorised work and the original duty clock. |

## What exists and what remains

[Observer.lean](../../../build_tenants/main/studies/observer-calculus/Observer.lean) extends `STDO.Common` with one consumer's linear support path. It uses the shared observation, visibility predicate, outcome-directed traversal, result and stop. For the fixture, each edge checks observed ≤ known ≤ recorded ≤ enclosing bound and passes its knowledge time to its own dependencies. Every row must match the declared scope and expected path. This is a sufficient local rule on one clock. An author may know a fact before another party formally records it. The general contract must distinguish when recording is required, how to map clocks, and whose knowledge is being reconstructed.

[Test vectors and disproofs](../../../build_tenants/main/studies/observer-calculus/trial.mjs) · [Observed outputs](../../../build_tenants/main/studies/observer-calculus/evidence/trial.json) · [Replay](../../../build_tenants/main/studies/observer-calculus/verify.sh)

Please exercise the same positive and negative cases in the shipped reader over a branching dependency graph and independently supplied interpretations. Require an explicit unknown for a missing prerequisite or unmapped clock. Prevent cycles and cross-version substitutions from standing in for support. Preserve the separate late assessment. The trial supplies no general graph completeness proof, host authentication or constitutional decision. Keep personal history, linked selections, camera and rendering policy downstream.
