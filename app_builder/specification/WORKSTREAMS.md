# Parallel work on Multiverse

**Next round.** Start with [T-028](../.ai-workspace/tickets/backlog/T-028-one-world-contract.md). One integration Writer prepares the shared contract and its failing examples. The [round boundary](../build_tenants/main/parallel/ROUND.md) maps six capability tickets to the 24 capabilities and defines the four returns needed for a headless demonstration. Jim assigns sessions after the contract is ready. The four-session example below concerns earlier recovery work.

**Proposed split.** The [roadmap](ROADMAP.md#roadmap) orders demonstrations. These nine streams describe responsibilities. Split [Projects and canvas](ROADMAP.md#modules) between A and B. Keep the other seven modules intact in [one build tenant](../build_tenants/main/design/DESIGN.md#implementation-baseline).

In **Projects**, choose **Import JSON** for [models.json](../examples/workstreams/models.json), then [project.json](../examples/workstreams/project.json). Open **Parallel work**.

## P0 Project persistence and recovery

[T-025 · Project and personal memory](../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md) runs alongside [T-024 · Sidecar](../.ai-workspace/tickets/backlog/T-024-multiverse-sidecar.md). Stream A owns the distinction between saved work, local preferences, each person's place in each project and temporary session state. For every remembered value, apply the [ownership and recovery rules](requirements/DELIVERY.md#who-remembers-what).

Start with [two people opening one project](../contracts/ux/REVIEW.md#two-people-one-project). B supplies distinct camera positions and focus targets. H checks that reopening an experiment leaves playback stopped. The sidecar checks that reconnecting restores no share or permission. Return separate evidence for **Save project**, **Resume**, **Share view** and forgetting local state.

## Start with four sessions

| Session | First question |
|---|---|
| A Project state and navigation | What must survive a return to a saved visit? |
| B Canvas and skins | Can someone find the same item on the map and in the list? |
| C Evidence and induction + E Requirements and constraints | Which observation supports a proposed change, and what would test it? |
| H Play and replay | Can we compare two choices from the same starting point? |

With more capacity, start D, F, G and I independently. Each stream shares a short design note, example input and expected result. Only the owner changes an output. A client requests a change with a failing example, then both sides check the revised contract.

## What each stream owns

| Stream | Exclusive output and client | First independent check | What waits for integration |
|---|---|---|---|
| **A Project state and navigation** | Project references, [memory scopes](#p0-project-persistence-and-recovery), saved visits and navigation actions for B and H | In [Project recovery](../README.md#explore-how-multiverse-recovers-a-project), reopen without the models. Restore the exact revision and intended focus. | Restoring focus in a rendered view needs B’s named targets. |
| **B Canvas and skins** | Map, list, focus targets and [skins](PRODUCT.md#skins-for-the-infinite-canvas) for A and H | Sketch the oil scene with and without icons. Keep the operator identifiable by keyboard and text. | Saving a skin needs A’s view. Icons need stable category IDs from the source. Pausing needs H’s event. |
| **C Evidence and induction** | Sourced observations and candidate interpretations for D and E | From the [keyboard observations](../scripts/t001-transfer/README.md#keyboard-observations), recover five Tab presses on one route. Leave human difficulty unknown. | Attaching the interpretation to a saved subject needs A’s exact reference. |
| **D Model composition** | Explicit operation bindings and composed flows for G and H | In [G7](requirements/TRADE.md#select-and-compose), remove the fixing. Withhold the amount and preserve the due date. | Connecting a saved project to operations needs A’s pins and verified source contracts. |
| **E Requirements and constraints** | Revisioned obligations, scope and conflicts for G and I | In the [oil case](requirements/USE_CASES.md#when-was-the-oil-delivered), change the cutoff event from transfer to acceptance. Remove the term and withhold the verdict. | Tracing a recovered rule needs C’s evidence. Applying it to steps needs D’s flow. |
| **F Computational calculus** | Permitted patterns, laws and cost assumptions for G | Apply [map](requirements/COMPUTATIONAL_PATTERNS.md#proposed-entries) to three confirmations. Keep a missing price in the middle result. | Checking actual business functions and bounds needs D’s operations and E’s constraints. |
| **G Realisation** | Alternative blueprints and handovers for H and I | Compare two [stacks](requirements/APPLICATION.md#req-compute-002-compare-realisations). Reject a prohibited service location even if the result matches. | Selecting parts for a real flow needs D’s bindings, E’s limits and F’s permitted choices. |
| **H Play and replay** | Bounded event traces, branches and first divergence for B and I | [Pause at 18:00](PRODUCT.md#play-from-reality). Hide the 18:07 entry from the reviewer. Move entry to 17:57 in a copy and leave acceptance open. | Comparing a realised flow with history needs G’s blueprint and C’s permitted observations. |
| **I Build and feedback** | Review package, submission checks and receipt history for the owner and C | With [sample receipts](requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work), lose a reply. Recover the same work or stop unresolved. | Review needs E’s checks, G’s deliverables and H’s matching run. Live submission needs separate authority. |

## Shared contracts

[Projects](../build_tenants/main/code/projects/model.ts) reads items by model, revision and item ID. The [world editor](../build_tenants/main/code/world-core.ts) resolves operations by model, revision and operation key with typed ports. [G7](../build_tenants/main/code/contracts.ts) permits a finite set of key and revision pairs.

D owns mappings between these contracts. Name both ends, check units and input roles and expose missing mappings. Matching labels imply no binding. Keep G7’s enumeration local. A coordinates the [shared browser entry](../build_tenants/main/code/browser.tsx) one reviewed change at a time.

Of 46 [source files](../build_tenants/main/code/README.md), 20 directly import or re-export from `contracts.ts`, counting types. Start smaller. The only local import in `projects/state.ts` is `projects/model.ts`. The editor’s `world-core.ts` has none.

Follow specification, design, tests and code within each stream. In the [work graph](../.stdo-builder/graph.json), design and tests share requirements and the [UX contract](../contracts/ux/REVIEW.md) as prerequisites. Code needs those inputs and both evaluations.

## First joint check

1. **Input.** A supplies the saved [Project recovery visit](../examples/project-recovery/project.json) at **Missing evidence**. C traces the scripted observation to **A shortcut for Back**. E keeps that proposal unadopted.
2. **Expected.** B offers the existing action and a proposed keyboard route. H compares both from the same visit. Each returns to **Open the project**, focuses **can reveal**, restores the view, removes one visit and starts no work.
3. **Failure.** Give H a trace that skips a visit. Flag the first mismatch. Repeat on a different trail, taking the expected destination from the prior visit each time.

**In parallel, on paper.** Take fixed copies of E’s oil deal term and separate location rule, plus H’s sample trace. D binds the flow, F checks the calculation, G compares service locations and I refuses the prohibited location without submitting anything. This needs neither a new interface nor a shortcut decision.

[T-001](../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md#evidence-for-closing-phase-1) stays unchanged. Understanding and Discovery still need [unaided trials](../build_tenants/main/tests/README.md#questions-for-the-modeller). Use those observations to choose any [successor change](GOALS.md#towards-self-hosting). Compare two builds varying only that rule. Keep [G7](GOALS.md#first-demonstration) for portability. Hold live STDO Builder work for [separate authorisation](requirements/DELIVERY.md#req-build-001-review-the-exact-build).

## Existing checks

From `build_tenants/main` with `STDO_G7_SANDBOX` unset, these groups ran concurrently on Node 24.7.0. All 93 passed without skips. They cover [current behaviour](../build_tenants/main/design/COVERAGE.md#requirements) only.

```sh
node --test tests/projects.test.ts tests/projects-host.test.ts
node --test tests/projects-examples.test.ts
node --test tests/world.test.ts tests/measure.test.ts
node --test tests/experiment.test.ts tests/replay.test.ts tests/handoff.test.ts tests/trade.test.ts
```
