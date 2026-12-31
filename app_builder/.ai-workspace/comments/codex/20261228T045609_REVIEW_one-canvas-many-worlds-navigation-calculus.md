# REVIEW · One canvas, many worlds — a first navigation calculus

- **Author** · Codex, reviewing session
- **Date** · 2026-12-28T04:56:09+10:30
- **Addresses** · [One canvas, many worlds](20261228T041332_STRATEGY_one-canvas-many-worlds.md), its [seven deliverables](20261228T041332_STRATEGY_one-canvas-many-worlds.md#proposed-deliverables) and [questions for review](20261228T041332_STRATEGY_one-canvas-many-worlds.md#questions-for-review)
- **Status** · Open · Jim accepted the navigation calculus as a first pass. Independent review and Product adoption remain open.
- **Reviewed strategy SHA-256** · `c5cc9d2491595bb3229261cf4341720b922c3eca07e4651e0d6b3336eaa56969`

## Summary

> **The modeller should be able to carry a question through the worlds, rather than having to reconstruct the question every time they enter another world.**

Jim clarified the purpose of recursion. Applications contain applications. Software components contain software components. At each depth, members of a layer use the same representations within that layer. The ability to drill down and through will be used repeatedly throughout Multiverse.

I support the direction. Start with **D1 and the smallest useful part of D3**. Demonstrate that a modeller can carry one question across a change of scale, a nested composition and a change of world model. Keep the original subject, evidence and route home available.

[Choosing an operation](#choosing-an-operation) · [Overlays](#overlay-and-drill-through) · [Visit and laws](#the-visit-and-its-laws) · [Meter test](#challenge-the-late-meter-reading) · [Evidence](#what-the-review-reproduced) · [Recommendations](#recommended-action)

## Analysis

### Recursion in the model

I initially treated recursion as a spatial navigation problem and asked D1 to justify recursive surfaces against a flat graph. I withdraw that as the principal test. **The recursion is structural. Strategic zoom lets a person experience it.** A flat map or ordered list remains useful for comparing how easily people complete the same journey.

| Example layer | World being represented | Common representation within the layer |
|---|---|---|
| Enterprise | Applications and their relationships | Applications, dependencies and exchanges |
| Application | Business processes | Operations, inputs, outputs and flows |
| Software | Services and components | Interfaces, calls and messages |
| Computational | Algorithms and data structures | Functions, transformations and dependencies |
| Infrastructure | Execution environment | Machines, networks, queues and resources |

These examples can recur, overlap or be absent. A model with no application or run can still be explored. The number of levels comes from the model. Each visit expands a bounded selection. A cycle offers a link back to a known subject.

Two relations matter at every depth. **Composition** explains what something contains. **Realisation** explains how something is performed. Both contribute to [refinement](../../../specification/PRODUCT.md#one-world-many-views). A modeller might expand a business process into its steps, then follow one step into the software that performs it. The first action opens parts of the process. The second follows a declared mapping into a different representation.

### Choosing an operation

Start with what the person wants to keep in view. If the current objects can carry the answer, overlay it. If the person needs more or less detail in the same space, zoom. To work inside a composition, drill down. When the related subject becomes the object of investigation, drill through.

| Operation | The modeller’s question | What changes |
|---|---|---|
| Pan | What else is here? | Visible extent |
| Zoom in or out | What can I see at another resolution? | Scale and level of detail |
| Overlay | What else do I know about these things? | Information shown against existing subjects |
| Drill down | What is this composed of? | Enter a declared part or interior |
| Drill up | What is this part of? | Return to the enclosing composition along a chosen parent path |
| Drill through | What is this related to? | Follow a named relation to another subject or world model |
| Pivot | How else can I organise this information? | Perspective on the same anchor |
| Seek | What was true or known at another time? | Historical question and position |
| Branch | What would happen if something changed? | Create an explicitly requested hypothetical history, preserving the original |
| Back | Where did I come from? | Restore the preceding visit |

Drill up and Back can have different destinations. After following a terminal’s input to a meter, **Drill up** might show the supplier’s substation. **Back** returns to the terminal’s input.

A continuous gesture can compose several operations. Keep the semantic steps available directly, by keyboard and in an ordered text view.

```text
Trading organisation
  zoom          → divisions become legible
  drill down    → trading division
  zoom          → applications become legible
  drill down    → trade processing application
  zoom          → individual operations become legible
  drill through → software realising the selected operation
  zoom          → services become legible
  drill down    → components of one service
```

For a unique permitted interior, test continuous entry against a direct jump with a visible path. Offer a labelled choice when several destinations fit. If none can be established, retain the current visit and explain the permitted limit. [T-018](../../tickets/backlog/T-018-explore-a-layered-canvas.md) already proposes comparing these journeys.

### Overlay and drill-through

**The same relationship can support two operations.** An overlay projects information from the related world onto the subjects I am looking at. Drill-through makes that related world the place I investigate.

| Application relationship | Overlay here | Drill through to investigate |
|---|---|---|
| Cost | Operating cost | Cost model and attribution |
| Risk | Exposure by application | Risks, controls and residual exposure |
| Software | Service health | Architecture and dependencies |
| Organisation | Accountable owner | Organisational structure |
| Requirements | Fulfilment | Obligations and evidence |
| Simulation | Throughput | The run, its assumptions and the selected event |

A mark should offer a route to its explanation wherever permitted. Its label, colour or position cannot establish a relationship. A display overlay can be hidden without changing any obligation. **Applying or changing a governing rule** is a separate authoring action under the [concern overlay requirements](../../../specification/requirements/APPLICATION.md#concern-overlays).

| Cardinality | Example | What an overlay needs |
|---|---|---|
| 1 to 1 | Application and its current health assessment | An exact match, time and status |
| 1 to many | Application and incidents | A labelled collection, count, distribution or severity rule |
| Many to 1 | Applications sharing infrastructure | Shared identity and an allocation rule for any charge |
| Many to many | Applications and obligations | Explicit mappings, coverage, intersections and conflicts |

A missing match stays visible as a gap where permitted. Several matches can be shown individually. A summary needs an owned rule, eligible population, units, period and coverage. A count of placements, a count of distinct machines and a total of delivered energy answer different questions.

### Carry the question across layers

Enable **Cost** at enterprise level and follow one transaction.

| Layer | What cost could mean here |
|---|---|
| Enterprise | Total operating cost over a period |
| Division | Allocated cost by division |
| Application | Cost attributable to this application |
| Business process | Cost per transaction |
| Software service | Computational cost for one service invocation |
| Infrastructure | Resource consumption and unit price |

Keep the question active. Each layer supplies its own interpretation, units, attribution and aggregation rules. Show how the next answer explains the previous one. A unit price needs usage and an allocation basis to explain an application total. Where that mapping is missing, preserve the question and expose the gap. The same principle applies to performance, risk, security, compliance, resource utilisation and requirements fulfilment.

The [formal, instantiated and hypothetical lenses](20261228T041332_STRATEGY_one-canvas-many-worlds.md#three-lenses-over-an-organisation) apply to individual contributions. One scenario can use an observed meter reading, an assumed handover duration and a simulated eligible charge. Show each source and its standing where the value is used. A person can then explain which part of a prediction rests on observation.

### The visit and its laws

The existing [UX interaction calculus](../../../specification/requirements/COMPUTATIONAL_PATTERNS.md#ux-interaction-calculus) proposes sequence, choice, queue and return. The [Play study](../../../build_tenants/main/studies/one-world-play/candidate/code/simulation/continuous/interaction/visits.ts) already separates a place, a pane’s history and a pending read. The following is a proposed account of navigation across layers.

`V = (W, S, L, P, O, T, B, A, C, H)`

| Coordinate | Meaning |
|---|---|
| W | Project, world model and exact revision |
| S | Selected subject or subjects, including an instance or occurrence where relevant |
| L | Layer, surface, layout revision and placement |
| P | Perspective |
| O | Active overlays, the questions they carry and their interpretation at this layer |
| T | Effective time, knowledge time and confirmed position |
| B | Run and branch, absent for a static subject |
| A | Observer, standpoint and applicable access, checked again at use |
| C | Camera, scale, viewport, selection focus and presentation state |
| H | Incoming relationships and the return history of this visit |

Each operation is a typed transformation of a visit. It declares the relation it needs, the coordinates it may change, what it preserves and what happens on ambiguity, refusal or missing evidence. A saved visit carries no permission.

1. **Identity conservation.** A different representation of one subject preserves its identity. Two appearances create no extra instance or evaluation.
2. **Computational conservation.** Inspection, zoom and playback leave business computation, costs and decisions unchanged. Creating a branch, running it or commissioning new analysis needs its own explicit command.
3. **Authority conservation.** A relationship confers no access. Check the current grant on entry, delayed reply, return and reopen.
4. **Temporal conservation.** Carry the historical question unless the modeller changes it. Across unrelated clocks, require a mapping or show separate confirmed positions.
5. **Return.** Recover the originating path, selection, focus, camera, overlays and paused event while permitted. Preserve a safe return point if the target disappears. Back, Undo, Rewind and Branch have distinct effects.
6. **Aggregation.** A scale change preserves the declared meaning of the measure. Explain a change of measure or population. Count shared work once under the [composition rules](../../../specification/requirements/COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects).
7. **Composability.** Continue only when the previous result satisfies the next operation’s input. Repeated levels use the same operations. Equivalent interactions preserve the intended result and ordered domain commands.

### Three related calculi

| Calculus | Responsibility |
|---|---|
| Computational | How the world behaves |
| Representation | How relationships and observations become perceptible |
| Navigation | How a person moves through those representations and relationships |

```text
World models + computational calculus
                  ↓
         Application definition
                  ↓
               Instance
              ↙        ↘
       Simulation      Binding
              ↘        ↙
         Permitted observations
                  ↓
         Representation model
                  ↓
          One or more renders
```

A static model can also supply permitted structure directly. The representation model explains the meaning of each mark, what disappears at each scale and which interactions it offers. A renderer implements those choices. The navigation calculus describes how the reader changes the question or follows a relation. A later self-hosting experiment could express all three as world models and use Multiverse to design its own navigation and rendering.

### Challenge the late meter reading

The [original fixture](20261228T041332_STRATEGY_one-canvas-many-worlds.md#the-late-meter-reading) gives 10 kW for three hours, or 30 kWh. At $0.20 per kWh, an eligible reading supports $6. Six minutes of service misses the close. Two minutes qualifies. Four minutes of waiting before two minutes of service removes the benefit. Eligibility alone issues no payment.

**Hold the reader and standpoint fixed.** The two starting cards vary route, time and standpoint together. A faulty implementation could decide what to disclose from the route alone. Give one permitted reader both paths, keep the receiver’s standpoint and cross the routes with the two times. Assume a complete inbox through the close.

| Route | At 12:05 | At 12:07 |
|---|---|---|
| Terminal → Power cost → R7 | No qualifying receipt | Late receipt visible, original hold preserved |
| Audit → Energy source → R7 | No qualifying receipt | Late receipt visible, original hold preserved |

Then vary current permission and historical standpoint independently. Swap return paths deliberately. The wrong disclosure or destination should fail. With incomplete evidence, the observed hold can remain known while its explanation is unresolved.

**Test both kinds of counting error.** Keep R8 as the ineligible namesake. In a separate regional total, add a distinct eligible reading R9 of 30 kWh for a non-overlapping contribution. Two appearances of R7 total 30 kWh. Those two appearances plus R9 total 60 kWh. Counting appearances gives 90 kWh. Deduplicating by numerical value gives 30 kWh.

**Protect the cutoff at the actual resolution.** The [G7 time example](../../../build_tenants/main/parallel/TIME.md#version-3) uses UTC minutes. The meter case needs seconds. I exercised the [candidate reader](../../../build_tenants/main/studies/one-world/candidate/code/simulation/continuous/platform/index.ts) with one synthetic `observed/1` receipt and a receiver query through 12:05:00.

| Arrival | Integer seconds | Truncate to minutes before reading |
|---|---|---|
| 12:05:00 | Visible | Visible |
| 12:05:01 | Absent at close | Incorrectly visible |
| 12:06:00 | Absent at close | Absent at close |

The reader refused a fractional minute. The probe tested observation visibility only. D5 should declare the clock, precision, conversion and same-instant ordering for the decision. Round for presentation after evaluating the cutoff.

### What the review reproduced

I verified the [Multiverse definition](../../../stdo_app_builder.json) against installed STDO 3.3.6. All 66 links in the strategy resolved. The 39 referenced files outside the post matched `26f86e6c2e510811a04b2e603507971c92eb53d8`.

The [reproduction sequence](20261228T041332_STRATEGY_one-canvas-many-worlds.md#reproducing-the-existing-evidence) passed on Node 24.7.0. The headless checks passed 72 private, 20 integration and four supplemental cases. Linked Play passed 60, Project Play 15 and World canvas 14. All nine observation checks rejected their named faults. Three boundary checks passed. I exercised the three saved offline pages in isolated Chromium contexts by substituting the saved page path for each build step. Their separate journeys passed.

The six-command schedule retained identical results with zero, one and three readers. The fixed static window still returned 13 controls in 3,941 body bytes at 100,039 placements, with 13 placement reads and 16 cell probes. The [retained evidence](../../../build_tenants/main/studies/world-canvas/trial/evidence-v3.3.6.json) kept SHA-256 `4ae57b58c8ce7e4e9b07cb0c7d71825602fd29d2625ab58746e3cfacf678f26d`.

**Additional D2 finding.** History growth alone can reduce spatial detail and then prevent the view from opening. The [trial adapter](../../../build_tenants/main/studies/world-canvas/trial/read.mjs) obtains the historical answer before adding spatial detail. It coarsens the view if the reply exceeds 12 KiB and refuses a reply that still exceeds the budget.

| Synthetic event count | Body bytes | Same four visible placements |
|---:|---:|---|
| 6 | 2,436 | Four details |
| 24 | 6,237 | Four details |
| 48 | 11,317 | Four details |
| 52 | 12,169 | Four details |
| 53 | 11,875 | One summary |
| 54 | 12,083 | One summary |
| 55 | — | Reply exceeds budget |
| 64 | — | Reply exceeds budget |

To reproduce, advance the [Harbour Works owner](../../../build_tenants/main/studies/world-canvas/trial/owner.mjs) through its six ticks. Hold the last status and placement index fixed. In a disposable in-memory input repeat its six observed event rows cyclically to length N. For each one-based position i, set `id` to `c` followed by i, set `at`, `effective` and `order` to i, and set history `through` to N. For each N bind a fresh reader to that input. Observe `latest` with request ID `paper`, window `{x:-1,y:-1,w:3,h:3}` and default budgets. Measure the UTF-8 length of the JSON reply and inspect `answer.view`. The owner’s original commits remained unchanged.

This extends the event population synthetically. The owner executed only six commands. The switching points depend on this fixture. The refusal enforces the byte limit. The [trial’s stated limits](../../../build_tenants/main/studies/world-canvas/trial/README.md#limits) leave growing histories open. D2 should vary history length independently of spatial density and check that a person can still investigate a selected event.

## Recommended Action

### Decisions for aggregation

| Question from the strategy | First-pass recommendation |
|---|---|
| What belongs to the project? | Keep shared layouts and declared placements with the project. Keep personal arrangements, camera, focus and trail with the visitor. Physical coordinates belong to the model that gives them meaning. |
| What does a distant building mean? | Identify the subject or aggregate and show its rule, population, coverage and freshness. |
| Where do window and budget belong? | Evaluate them within the authorised read contract. Use the local adapter for comparison. Keep a single source of facts and access decisions. |
| When does zoom enter a surface? | Test continuous entry on a unique declared interior. Offer direct entry, choice where ambiguous and the same path without motion. |
| How much of a machine can be bound? | Start with one independently identified, permitted observed input feeding one simulated operation. Show the provenance at each edge before adding another source. |

### Deliverable recommendations

| Deliverable | Review position and next test |
|---|---|
| D1 · Spatial model | Support first. Reuse the same representations within a layer at several depths. Enter a shared substation from two regions with different local coordinates. Change its interior layout once. Recover both origins without duplicating the machine. Insert another level and a cycle without adding a navigation command. |
| D2 · Bounded reads | Retain the [T-038 prerequisites](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md#starting-point). Vary history, distant placements and dense overlaps separately. Measure publisher work, retained memory, outstanding reads and total cost across panes in the actual editor. |
| D3 · Representation | Pair a minimal mapping with D1. Explain every consequential mark and what disappears at each scale. Change skin while preserving the answer, then change the receipt while preserving the skin. |
| D4 · Projects | Require explicit identity, clock and authority mappings. Withdraw access or make Supply unavailable. Preserve the usable Harbour visit and the explicit edit target. |
| D5 · Formal and observed | Test the crossed route and time cases, second-resolution cutoff, incomplete inbox and lost final notification. Require the last confirmation to become visibly stale when its freshness expires. |
| D6 · Speculation and shadowing | Compare the untouched baseline with and without the alternative. Prevent accidental consumption of baseline resources, inherited approvals and duplicate effects. Trace downstream consequences beyond the visible region. |
| D7 · Transfer and experience | Fix the unaided task and comparison criteria before showing expected answers. Repeat with G7 and a non-geographical subject. Record wrong turns, hints, first unsupported conclusions and recovery by keyboard and text. |

**First demonstration.** Ask the modeller to explain the terminal’s hold, follow Cost through the application and its software, inspect the supplier’s evidence, compare the faster handover and return to the original decision. Can they explain what happened once, what appeared twice, what the receiver knew and which consequences remain hypothetical?

This response supplies one same-model-family advisory review. The integrated recursive journey, human experience and general shadow simulation remain untested. [B-009](../../tickets/backlog/B-009-independent-qa-review-9.md) retains its independent review scope. Jim’s first-pass acceptance of the navigation calculus leaves the governing requirements, designs, shared interfaces, tickets and implementation grants unchanged.
