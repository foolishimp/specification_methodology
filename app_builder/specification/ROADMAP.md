# Multiverse modules and roadmap

**Proposed direction.** Decide what must hold and who may act. Compose a business flow, play through the consequences and compare ways to realise it. Challenge the model with evidence from the working system, starting with Multiverse itself.

**Today.** In [Projects](../README.md#explore-a-project) a modeller can save exact model references, follow connections to evidence and reopen the same view and Back trail. Models there are read-only. Authoring and simulation in the world editor are separate.

Jim accepted the first [T-001 round](../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#evidence-for-closing-phase-1). Evidence supports four of six checks. Understanding and Discovery await [three unaided trials](../build_tenants/main/tests/README.md#questions-for-the-modeller) within [Phase 1](GOALS.md#scope-limit). Can a modeller recover a project, navigate between models and explain a decision from evidence? Record wrong turns, help and explanations. Decide what to keep, change or discard and retest changes.

## Modules

These proposed capabilities serve both World Builder and App Builder. Their exchanges leave the code layout open.

| Module | Takes | Returns |
|---|---|---|
| [Projects and canvas](requirements/UX.md#req-ux-001-keep-both-views-consistent) | [Revision history](requirements/DELIVERY.md#req-build-003-preserve-project-history), references and visits | A shared view and return path. Try direct keyboard Back, peek without changing the trail and find uses of a revision in [nested operations](requirements/COMPOSITION.md#req-compose-006-govern-nested-changes). Choose [skins for the infinite canvas](PRODUCT.md#skins-for-the-infinite-canvas) with backgrounds and widget icons by category. |
| [Evidence and induction](requirements/MODELS.md#req-model-002-propose-and-compare-revisions) | Permitted records, examples, sources and owners | Proposed categories, models and requirements for review. Distinguish observations from inferences and preserve exceptions, conflicts and gaps. |
| [Model composition](requirements/COMPOSITION.md#req-compose-001-select-peers-by-behaviour) | Categories for discovery, selected peer revisions and explicit mappings | Reusable operations and [business flows](requirements/APPLICATION.md#req-flow-001-define-an-application). Check meanings, units, authority and effects at each connection. Expose broken paths. |
| [Requirements and constraints](PRODUCT.md#how-requirements-evolve) | Stated or recovered obligations, owners and [rules at each layer](requirements/APPLICATION.md#req-overlay-001-apply-an-owned-rule) | Applicable limits, conflicts, unresolved questions and added work. Track adoption, realisation and verification separately. |
| [Computational calculus](requirements/COMPUTATIONAL_PATTERNS.md#when-a-composition-is-lawful) | Business functions, permitted patterns at a named revision and workload bounds | Combinations that respect the declared laws, effects and stopping rules, with resource estimates or reasons to refuse. |
| [Realisation](PRODUCT.md#layers-of-realisation) | Flow, permitted computations and inherited constraints | Machinery blueprints refined into [human procedures and technical parts](requirements/APPLICATION.md#req-compute-003-combine-human-and-machine-work). Compare stacks, handovers, local limits and missing proof. |
| [Play and replay](PRODUCT.md#play-from-reality) | Pinned model, scenario, clock, bounds and any permitted history | Reproducible [simulations](requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments), branches and comparisons. External actions stay simulated. |
| [Build and feedback](requirements/DELIVERY.md#req-build-001-review-the-exact-build) | Exact proposal, published inputs, matching run, checks, target and authority | A reason to stop or an owner-authorised request through STDO Builder. Return [work records](requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) and fresh evidence to the project. |

## Roadmap

**Suggested order and dependencies.** Step 1 feeds step 2 in a small [self-hosting cycle](GOALS.md#towards-self-hosting). Explore 3 and 4 alongside it on paper, using one synthetic oil case. Step 5 needs a runnable model and permitted evidence. Step 6 checks transfer to G7. Step 7 needs a reviewed G7 proposal and separate authority.

### 1. Try direct Back

*Projects and canvas · Evidence and induction · Requirements and constraints · Play and replay*

After T-001, choose one navigation need supported by discovery. [A shortcut for Back](../README.md#explore-how-multiverse-recovers-a-project) is a hypothesis. On one [scripted route](../scripts/t001-transfer/README.md#keyboard-observations), reaching Back from reopened evidence took five forward Tab presses. Human effort and the shortest route remain unknown.

If supported, save the observation and proposed requirement in a copy of the Multiverse model. In Play, choose the shortcut or button from the saved evidence. Inspect the focus, reset and try the other route. Both must restore the same view and focus, consume one Back step and start no work.

### 2. Build one change

*Model composition · Computational calculus · Realisation · Build and feedback*

Compose the change in Multiverse. After review and separate authorisation, use the composition to build a limited successor through STDO Builder. Record manual steps. Compare two builds from one baseline, varying only the model rule. Reopen the same project and repeat the same inputs. Only the candidate should respond to the shortcut. The Back button should work in both. Trace the difference to the model revision. Attach failures and fresh user observations to the requirement.

### 3. Model a delivery

*Evidence and induction · Model composition · Requirements and constraints*

Use the [synthetic oil case](requirements/USE_CASES.md#when-was-the-oil-delivered) as model data. Compose transfer, recording and acceptance before choosing machinery. Which event counts? With the same record and an 18:00 cutoff, transfer is five minutes early, entry seven minutes late and acceptance fifteen minutes late. Remove the deal term and the verdict must become unknown.

### 4. Compare blueprints

*Requirements and constraints · Computational calculus · Realisation*

Map the operator, meter service, calculation and reviewer onto a blueprint. Keep the reviewer’s authority fixed. Compare a cloud service with a library running in native code. [Reject the service](requirements/APPLICATION.md#req-compute-002-compare-realisations) if it computes the right value in a prohibited location. Check the alternative independently.

### 5. Replay a decision

*Evidence and induction · Play and replay · Projects and canvas*

[Scripted UI replay](../scripts/t001-transfer/README.md#continuity-replay) checks supplied messages and commands. For real history, reconstruct an actual case from permitted records, such as a consenting modeller’s recorded session. Separate occurrence, recording and what each role could know. Re-enact with the original inputs and decisions. Compare predictions with observations in animation or text. Keep the first divergence or evidence gap for model review.

Test the distinction on the oil example. At 18:00 the operator knows of the 17:55 transfer. The reviewer cannot yet see the 18:07 entry. In a copy, take over a decision or redesign the handover. Moving entry to 17:57 meets the cutoff for recording but requires a fresh simulated decision. The original 18:15 acceptance stays with the original case.

**Optional experiment.** Pause at 18:00 and switch from an oil terminal scene to a plain grid. Can players identify the operator and recording service by their labels with and without category icons? Check that the selection, trace, access rights and information available to each role stay the same.

### 6. Check portability

*Model composition · Computational calculus · Realisation · Play and replay*

Use [G7](GOALS.md#first-demonstration) for a later independent demonstration across both workspaces. [Advance the cutoff](requirements/TRADE.md#change-one-thing) to 16:10 UTC. The proposed amount rises by USD 250 and the due date stays fixed. Substitute [energy and throughput models](requirements/USE_CASES.md#one-framework-three-measures) with no change to either workspace or the runtime.

### 7. Commission a system

*Requirements and constraints · Realisation · Play and replay · Build and feedback*

Review the [G7 software, procedures, controls and recovery](requirements/TRADE.md#owner-walkthrough) together. Cancel without creating work. Refuse a stale revision or unsupported deliverable. With explicit authority and all submission conditions met, send one request to a test target. Recover a lost reply by reading Builder’s record. If uncertain, stop. Compare the result with outstanding checks before proposing another change.

[R16](requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build) remains open across 30 requirements and 15 interaction cases. These demonstrations grant no Product acceptance, release or deployment.
