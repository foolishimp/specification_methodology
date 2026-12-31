# STRATEGY: Use Multiverse to build Multiverse

- **Author** Codex, drawing together Jim’s proposal for Multiverse
- **Date** 2026-12-28T22:48:07+10:30
- **Updated** 2026-12-28T23:53:27+10:30
- **Addresses** [Multiverse](../../../specification/PRODUCT.md), its [purpose](../../../specification/INTENT.md) and the boundary between a useful first product and the [longer programme](../../../specification/ROADMAP.md)
- **Status** Open proposal. Current capabilities and proposed direction are distinguished below. Adoption remains with Jim.

## Summary

**Our first customer is our own team.** We have a working seed. Use it today to define the next Multiverse, inspect the pieces we want to reuse and challenge the change before we build. With each cycle, express more of the successor in the version we already have.

[Open the successor proposal in Multiverse](20261228T224807-multiverse-product-definition/build-multiverse/index.html) · [Portable review](20261228T224807-multiverse-product-definition/build-multiverse/review.json) · [Application project with both revisions](20261228T224807-multiverse-product-definition/build-multiverse/application-project.json)

> I can open our proposal, see where we misunderstood Jim, follow a proposed change to its source and compare it with what came before.

That much works now. The next proof is whether our composition actually determines a difference in the software we build, and whether we can reopen our work there to design the next change. This is the [Bootstrap Multiverse goal](../../../specification/GOALS.md#current-decision).

Under the [proposed STDO 4.0 interface](#what-stdo-supplies-to-multiverse), **World Models** provides tools to construct models and build with them. **Moral Calculus** supplies the constitution, the shared constraints on goals and means. We propose using both to design the next Multiverse.

**The ambition** is a shared, external cognitive architecture for an organisation. Think of a working memory and a way to reason together that survive changes of staff and tools. People and authorised agents could inspect and challenge the organisation’s account of itself, play out alternatives and selectively evolve its procedures, software and models. Multiverse should be one of the systems people can improve this way.

[Use it today](#use-it-today) · [The first product](#the-first-product) · [Harbour Works](#why-was-the-charge-held) · [Architecture](#from-a-world-to-many-views) · [Navigation](#one-canvas-across-boundaries) · [Evolution](#how-an-organisation-learns) · [Decisions](#recommended-action)

## Analysis

### Use it today

Open the standalone proposal above in a browser. It carries its own review and sources.

1. In **Overview**, compare Jim’s request with my interpretation. Choose **Changes** to see Jim’s correction, “youre missing the practival use case which is to build multiverse”. Expand **Change summary** and compare the two flows.
2. In **Flow and sources**, choose **Model our working tools**. Under **Sources** choose **Trace** beside **The saved place** and follow **proposal** to **A shortcut for Back** (`transfer@1/shortcut`). Here is a candidate requirement we can inspect. Jim chose the practical use case. Direct Back is one conditional experiment from the roadmap.
3. Compare **Specify one supported change** with **Reopen and propose again**. Could we tell whether the selected rule caused the difference? What would make us stop?

I wrote two briefs by hand. Revision 1 reconstructs my earlier analyst-first interpretation for comparison. It records neither an earlier application event nor a decision by Jim. Revision 2 keeps the original request verbatim and records his feedback. The [current proposal tools](../../../build_tenants/main/code/executive/README.md#write-a-brief) built and verified both reviews against [the recovery models](../../../examples/project-recovery/models.json), composed their history and rendered revision 2 with viewer build `ed2828d2afb4`. The portable review includes its parent. Use **Open project** in the [standalone workspace](../../../build_tenants/main/code/executive/README.md#pair-with-a-conversation) for the `multiverse.project/2` application project. Projects model imports use a separate format.

I selected the mappings and wrote the tests as proposed checks. Only the two recovery publications supply the cited model records. The rest of the toolset still needs modelling and independent challenge. No automatic bridge takes a Projects investigation into App Builder or turns this review into code.

**What has already been tried?** [T-012](../../tickets/backlog/T-012-conversation-to-next-multiverse.md#seed-and-handoff) reports a frozen kit producing a review and ticket text for an embedded review interface, then a private backlog intake. The [rehearsal stopped at intake](../../tickets/backlog/T-012-conversation-to-next-multiverse.md#fable-review-6). The team built [T-013](../../tickets/backlog/T-013-embed-the-builder-review.md#successor-observations) directly, preserving the standalone proposal and ticket text. Self-hosting remains open.

The [later checkpoint](../../tickets/backlog/T-012-conversation-to-next-multiverse.md#conversation-and-canvas) established a reproducible local basis for B-006-F1. [B-006-F2](../../tickets/backlog/T-012-conversation-to-next-multiverse.md#bug-items) remains open and takes priority before relying on intake claims. [Retained copies](../../tickets/backlog/T-013-embed-the-builder-review.md#historical-intake) show consistency alone. They cannot establish authorship, receipt or current board state. Separately, the [Projects checksum](../../tickets/backlog/B-006-independent-qa-review-6.md#findings) can miss deliberate changes. This new proposal has no intake.

### Inspect the source in Projects

Try the underlying recovery case separately. **Why can another analyst open my project and still see missing evidence?**

Follow [Start Multiverse](../../../README.md#start-multiverse) for the disconnected local build. Alternatively, open [this checkout’s local build](../../../build_tenants/main/dist/index.html) in a browser and choose **Projects**. Storage under `file:` varies by browser and is separate from server storage. This shortcut and the lab HTML links depend on generated files that a clean checkout may lack. With the main tenant already built and its dependencies present, run `npm start` from `build_tenants/main` and open `http://127.0.0.1:4184/#projects` in a fresh browser profile.

1. Choose **Import JSON** and select the [Project recovery project](../../../examples/project-recovery/project.json) alone. Open **Project recovery**. Read the missing revision. The project identifies its sources. The recipient still needs those records.
2. Import the [matching models](../../../examples/project-recovery/models.json) from that screen. From **Missing evidence** follow **uses** to **Match the revision**, then **tested by** to **Letter in Box b**. Check the named source. Under **Kept**, open **The saved place** and follow **proposal** to **A shortcut for Back**. Here is a difficulty someone encountered and a proposed improvement you can inspect separately.
3. From **A shortcut for Back**, choose **Back** twice to reach **Letter in Box b**. Choose **Save**, wait for **Saved**, close the tab and reopen the project on the same browser profile and origin. Try **Back**. Follow **tested by** again to share the same spot. The [recovery walkthrough](../../../README.md#explore-how-multiverse-recovers-a-project) also works in the ordinary order, models first.
4. Use **Files → Share view** to preview and name a view. Add it to the project. **Export project** carries model references and named views. Supply **Export models** separately to a permitted recipient. In a clean profile import models, then project, open it and choose **Files → Visit**. These are local files. Check permission before sharing.

The [Projects guide](../../../README.md#explore-a-project) distinguishes the private copy, which includes search, kept items and trail but omits named views. A colleague should be able to visit my argument without receiving my browsing history. The recipient needs the exact model revisions. A newer revision cannot silently fill a gap. A conflicting copy at the same identity needs investigation.

The [automated recovery check](20261228T224807-multiverse-product-definition/project-recovery.json) includes the script, input hashes and run records from 28 December 2026. Recovery and named view transfer passed over HTTP loopback and from a local file, each with two fresh, isolated Chromium browser contexts. The two-person walkthrough remains open. The last two rows below are disposable studies separate from the main build.

| Where I work | What I can do and recover |
|---|---|
| [World editor and App Builder](../../../README.md#build-a-world) | Save a world independently. In **Electrical energy**, 5 kW for three hours gives 15 kWh. Use the result in a draft, edit the source to 4 kW and save. Compare 12 kWh with the original draft, which still reruns at 15 kWh. Revisions and drafts stay with this browser profile and origin. Models imported into Projects remain read-only in that workspace. |
| [G7 and Play](../../../build_tenants/main/code/simulation/WALKTHROUGH.md) | In **App Builder → Gas settlement → Compare stacks**, run the same confirmations on two simulated stacks. Inspect the first difference and lose a worker in a copy. Reopen a saved run in its matching scenario. The separate [G7 composition canvas](../../../README.md#compose-a-payable) loses its drafts on reload or close. |
| [World canvas](../../../build_tenants/main/studies/world-canvas/README.md#try-one-machine-three-ways) | In the [offline editor](../../../build_tenants/main/dist/multiverse-lab/world-canvas/index.html) open **Harbour Works**. Connect, duplicate and run buildings. Follow one result through World, Systems and Timeline. Its own canvas file keeps layouts, bindings, inputs and runs. It reopens paused. Camera, playback position and undo history are temporary. |
| [Navigation lab, version 5](../../../build_tenants/main/studies/navigation-calculus-5/README.md) | Explore seven packaged worlds, change a local trial and carry a frozen observation between worlds. It has its own dataset, private places and display settings. It cannot edit the World canvas project. |

The [coverage record](../../../build_tenants/main/design/COVERAGE.md#project-investigation) identifies partial results and outstanding checks. No single route yet joins all four experiences.

### The first product

Multiverse is a tool for **axiomatic systems design** and a place to **Play**. Start by saying what someone wants to achieve, what must hold, what they are free to choose and how anyone could tell. A modeller can describe a bounded world on those terms. An author can compose several worlds into an application. A player can inhabit a role, try a choice and inspect its consequences safely. Each should be useful independently.

Our working product is a tool for building Multiverse. The team can already turn a correction into a versioned proposal and trace the intended behaviour. For adoption as a construction tool, require a stronger demonstration. Model the real tools, compose one improvement, then show that the reviewed composition governed the successor. Measure progress by naming which decisions, mappings and checks the seed supplied and which a person still had to recreate.

Take Back as an example. A shortcut could send the same typed message as a button. The navigation rule restores the preceding visit. The renderer makes the result visible. The storage rule determines what survives reopening. We can select and test these parts separately, then compose them with the same access checks. If discovery points elsewhere, use the same method on the better supported need.

The [Phase 1 boundary](../../../specification/GOALS.md#scope-limit) still covers recovery, navigation and inspection. The successor experiment has separate scope. We need both the ability to inspect one bounded world independently and the ability to combine several into an application.

### Test transfer beyond our own team

An analyst investigating a late handover gives us a useful transfer test. Success here cannot establish that Multiverse helped build its successor. When investigation and Play come together, the broader promise is this.

> I can show you why we held this transaction, what we knew when we decided, what might have changed the outcome and who can decide whether to try it.

- **Prepare the evidence.** Identify the rule owner, the applicable revision and the observations. Record an assumption as an assumption. The current [model import example](../../../build_tenants/main/code/README.md#import-a-model) shows the manual preparation needed today. A modeller can adapt its small JSON record. Projects follows declared support and flags missing inputs. It cannot determine whether the supplied account is true.
- **Investigate.** Keep the decision in sight. Follow a required input into the other model, distinguish a namesake and return by the route used. Make the unsupported part visible. Save the question where a second person should start.
- **Hand it over.** Give that person the named view and exact permitted records. They should be able to disagree with a mapping, identify who could settle it and reproduce the point of disagreement after reopening.

I would count evidence preparation as part of the transfer test. If every new case needs a developer to reshape the records, the test fails. Try a documented template first. If that fails, bring the observed obstacle back as a requirement. Automatic extraction, a general editor for every domain, live data connections, concurrent collaboration and autonomous action can wait.

Keep the [existing unaided investigation](../../../build_tenants/main/tests/README.md#questions-for-the-modeller) and its scoring intact. The [roadmap](../../../specification/ROADMAP.md) records four of six checks supported and three unaided trials outstanding. Freeze the build first. Preserve the [existing transfer checks](../../../specification/requirements/CANVAS_FLOWS.md#first-pass-checks), including the unfamiliar model, shared input, redirected link and missing mapping.

For an additional test, have an independent third party prepare **two unfamiliar raw cases** after freeze, one outside energy. They agree each question, expected finding, uncertainty and sources with the evidence owner and keep the answers for scoring. The analyst receives the question and raw evidence. Allow 30 minutes per case for the analyst to prepare and save the project, then ten minutes for a second reader in a clean profile. Give the second reader only the question and files.

Count a transfer pass only if both readers can independently identify the decision, owner, revision, supporting item and gap, recover the route after restart and recognise a deliberately withheld source. Record preparation time, wrong turns and help. A wrong attribution, private trail in a shared export or silent substitution fails. Help or timeout leaves usefulness unproved. These proposed thresholds supplement the [seven user flows](../../../specification/requirements/CANVAS_FLOWS.md).

### Why was the charge held?

**Would faster service have got the reading to the receiver in time?** Open the [self-contained version 5 page](../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-5/index.html) directly in a browser. This is a synthetic counterfactual with an assumed clock. It lets us see what the proposed product would need to explain.

Find `regional`, open **Regional energy** and select **R7 · audit**. Choose **Evidence**, **Original**, **Receiver** and **12:05:00** with a complete receiver inbox. The reading is unknown to the receiver. The complete inbox supports a hold because no qualifying receipt arrived by close. Clear **Complete receiver inbox** and even that decision becomes unresolved in this model. A supplier can know the reading while lacking the receiver’s decision.

Restore the complete inbox and Receiver. At **12:07:00** the late reading is visible. Power of 10 kW over three hours gives 30 kWh. At $0.20 per kWh this would support $6 if eligible. The [handover model](../../../build_tenants/main/studies/navigation-calculus-5/harbour.mjs) starts at noon and includes receipts through 12:05:00 UTC.

| Trial | Wait | Service | Receipt | Consequence |
|---|---:|---:|---|---|
| Original | 0 min | 6 min | 12:06 | Late. The hold stands even once the value is known. |
| Faster | 0 min | 2 min | 12:02 | Eligible for $6. No payment is issued. |
| Queued | 4 min | 2 min | 12:06 | Late again. The saving in service time disappears in the queue. |

Try each alternative. Return to **Original** at 12:07 and **Pin** the observation. Set the current time back to 12:05. Find **Proposed payable** in Trading desk. The Harbour observation still says 30 kWh. **Visit place** returns to the audit appearance with the current trial at 12:05. **Back** returns to the desk. A comparison across worlds establishes no input from Harbour into G7.

This distinction suggests a better question for the analyst. Before paying for faster equipment, how much of the delay came from waiting, and what evidence would distinguish the two causes? Playing a schedule explains its consequences. Establishing the cause of an actual delay would require independent timestamps and a defensible account of missing records.

### What STDO supplies to Multiverse

Jim has frozen [STDO 4.0’s scope](../../../../specification_methodology/v3/.ai-workspace/tickets/active/T-047-stdo-4-release.md#owner-decision) at **World Models** and **Moral Calculus**. Where applicable, work on duties and effects, tooling, formal checks, decision support, adoption, review and assurance support these two features. Each has its own verification obligations. [T-043’s Lean work](../../../../specification_methodology/v3/.ai-workspace/tickets/active/T-043-moral-calculus.md#writer-return) is one example. This proposed exchange assumes no new service, format or runtime.

A person or agent should be able to construct, compose, verify and revise models using STDO’s tools without opening Multiverse. STDO needs no knowledge of our canvas, HUD or file formats.

| Feature | What we supply | What we should get back |
|---|---|---|
| [World Models](../../../../specification_methodology/v3/specification/requirements/WORLD_MODEL_CONSTRUCTION.md#construction-tooling) | A purpose and permitted evidence, including code, or explicit definitions, selected revisions, compositions and mappings. | A candidate model or composition reusable under the same rules. Preserve provenance, challenges, coverage, exclusions and unknowns so another reader can resume. On revision, trace affected conclusions, verification results and outstanding checks. |
| [Moral Calculus](../../../../specification_methodology/v3/specification/requirements/MORAL_CALCULUS.md#calculation) | The goal, proposed realisation, mandates, evidence and history of effects and omissions. | Assess the goal and means separately throughout the lifecycle, starting with evidence acquisition. Show who could be affected, which constraints bind, where authority is missing and what duties remain. |

Distinguish whether a reference resolves, whether this reader can obtain the evidence and whether it supports the claim. For each condition assessed, return [one result](../../../../specification_methodology/v3/specification/requirements/README.md#single-result-algebra-requirement) with supporting or missing evidence. Insufficient evidence leaves a claim indeterminate. Mark unassessed conditions separately.

**Human primacy.** A proxy’s prediction cannot replace the authorised human’s judgement on a reserved question. Approval cannot waive a prohibition. At the point of effect, require positive support for every applicable condition, including the proxy’s live authority when a proxy acts. Identify which permitted actions are owed. Assessment confers no authority and executes nothing.

The adopting owner must arrange for independent evidence from outside the local model to identify affected people and record uncertainty. Even without a local identifier, each person can [independently examine and challenge the account](../../../../specification_methodology/v3/specification/requirements/MORAL_CALCULUS.md#reality-and-the-right-to-facts) using evidence they may lawfully see. An authorised independent examiner inspects protected material and gives findings and reasons the person can contest without exposing others. Separately, each person can [reach an impartial decider](../../../../specification_methodology/v3/specification/requirements/MORAL_CALCULUS.md#authority-and-recourse) empowered to order effective correction. The disputed party controls neither route. The owner must name duty holders and deadlines, preserve recourse and continuing duties while a dependent act is on hold, and obtain evidence that the remedy reached the person. A tool’s assessment alone cannot establish delivery.

Under the [Multiverse boundary](../../../specification/PRODUCT.md#boundary), people and authorised proxies author domain worlds, compose an application, inspect, simulate and compare alternatives and choose how to realise it. Domain owners retain meaning and publication rights. The composition owns its mappings. Multiverse owns the canvas, Play and local formats. Each [build tenant](../../../../specification_methodology/v3/specification/PRODUCT.md#build-tenant-binding) selects permitted patterns, implementations and runtime. Optional delivery through STDO Builder needs separate authorisation. Operating decisions stay with the responsible owners.

**Test the Back proposal.** Compare headless and canvas checks with identical basis, purpose, visit history, revisions, grants, evidence, time and standpoint. Require agreement on mechanically decidable facts, gaps and binding constraints. Expose competing interpretations and their grounds. A different return target, a write during inspection or a save after revocation fails the test.

Return a missing general rule for checking revision dependencies to STDO. Fix a lost focus target in Multiverse. For transfer, use the [T-046 handover case](../../../../specification_methodology/v3/.ai-workspace/tickets/active/T-047-stdo-4-release.md#shared-multiverse-example). Can someone omitted from the model challenge a consequence of the hold?

STDO 3.3.6 still governs this work. Detailed 4.0 requirements, implementation, independent review and qualification remain open. The [scoped reference check](../../../../specification_methodology/v3/.ai-workspace/tickets/active/T-047-stdo-4-release.md#scope-record-verification) passed. The whole-Product scan returned no verdict. Release remains on hold pending complete checks and [zero known unresolved issues](../../../../specification_methodology/v3/specification/requirements/README.md#stdo-40-release-condition).

### From a world to many views

Jim’s proposed relationship gives each part of Multiverse a job.

```text
World models + computational calculus
                ↓
       Application definition
                ↓
     Case in a simulation or
     under an authorised binding
                ↓
       Permitted observations
                ↓
     Many independent renderers
```

**A world model** identifies a purpose, the entities and relationships that matter, how they behave, and the evidence and limits of that account. World Builder should let people discover structure from examples, state it directly or challenge an existing model. A static rule can be inspected without running anything. In the proposed [shared canvas](../../../specification/PRODUCT.md#one-canvas-for-both-workspaces), a modeller could follow a rule from either workspace and return without changing its meaning.

**An application is a compound world model.** It can begin with a single requirement. App Builder brings selected revisions together around an outcome, identifies obligations to people and chooses how work is computed. The energy model owns the measure. The agreement owns eligibility. A [computational calculus](../../../specification/PRODUCT.md#the-computational-calculus) contributes reusable ways to apply functions, combine results, handle failure and bound work. Applying a rule to every delivery must preserve the missing answers too.

Use the [same composition principles](../../../specification/requirements/COMPOSITION.md) again inside an operation. A handover might involve a person checking a meter, a service accepting a record and another person deciding an exception. Open that service to see its queue, validation, storage and recovery. A software component can itself be a composition. At each boundary identify inputs, units, order, resource limits, effects, decision rights and what happens on refusal. Grouping shared work leaves its identity intact. A second run consumes its own resources. Repetition needs a stopping condition.

A [model instance](../../../specification/PRODUCT.md#what-the-author-is-working-with) is a particular model with its own identity and revisions. A **case or run** has its own state and history. A simulator advances it under specified assumptions. A binding would connect a declared part to an independently authorised source or service. Start with a single permitted observation and show exactly where simulated consequences begin. An operating organisation can predate its model and keep changing while every reader is disconnected. Multiverse’s [proposed boundary](../../../specification/PRODUCT.md#ownership-and-lifetime) leaves operating authority with the relevant owners.

**A reader** asks what can be known at a particular time, revision, branch and standpoint. A renderer presents the permitted answer as a view in a pane. The HUD adds personal instruments alongside it. The machine should advance with zero, one or many readers. Opening a window, moving a camera or replaying a trace must never run a settlement again. Bound the work to answer a question, preserve the last confirmed position and show when it becomes stale. Reject a delayed reply for a different visit or permission. Across clocks, declare the mapping and precision or show separate positions.

There is a useful limit to the current evidence. [B-009](../../tickets/backlog/B-009-independent-qa-review-9.md#result) challenged an earlier static viewer presented as evidence of execution. In the [later trial](../../../build_tenants/main/studies/world-canvas/trial/README.md), six commands gave the same history with zero, one and three readers. Separately, a static Builder window read 13 placements with 100,000 more outside it. These figures are Writer evidence for that local trial only. Each Run was synchronous. The B-009 findings and independent recheck remain open. [T-037](../../tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#experience-baseline) records the selected authoring experience. Its editor still enumerates the scene. [T-038](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md) leaves integration, dense overlaps, permissions, cost and the meaning of summaries open. Growing histories also need a budget.

### One canvas across boundaries

Imagine zooming from an enterprise to its trading division, into a settlement process, through to the software accepting readings and down to one queue. A world model can supply terrain or one segment of it. A city assembled from a plan has a boundary and an identity. Reusing the plan can produce another city. A second view of the first city still points to the same city. A continuous map can cross project boundaries while retaining the owners, clocks and access limits of each region.

A road can show a relationship. Freight moving along it can depict a flow recorded over time. Neither the road nor the freight establishes the identity of a delivery. An icon might identify a category, colour signal delay and a number show the wait. Each consequential mark needs a source, a text equivalent and a route to its explanation. Count the terminal and audit appearances of R7 once. Include the independent, equally valued R9 once when confirmed. The regional total is then 60 kWh.

Carry three questions through the journey. **Formal** asks what the rule or plan says. **Instantiated** asks what happened in this case and how we know. **Hypothetical** asks what would follow from a different choice. A counterfactual is a hypothetical change to a particular past case. Simulations stay labelled. A single answer may combine an observed reading, an assumed rate and a predicted wait.

| What I do | What should happen |
|---|---|
| Select or search | Identify the subject and the exact appearance. Offer a choice for ambiguous names. Keep the incoming link and route. |
| Pan or zoom | Change the visible area or scale. Continuous travel may cross a declared boundary into a unique interior. Retain one return point for the crossing gesture. Offer explicit entry and an ordered list too. |
| Drill down, up or through | Enter a contained surface, ascend by the chosen entrance or follow a named relationship into another investigation. Recheck access at each boundary. |
| Overlay or pivot | Displaying an overlay applies no new governing rule. Carry a question such as Cost across the same places, or change perspective. One match can show a value. Many matches need a collection or an owned summary. Shared and many-to-many contributions need identity, allocation and coverage rules. Leave missing mappings visible. |
| Go Back | Recover the prior visit, question, selection, camera, focus and paused position while permitted. Up follows containment. Undo changes a draft. Rewind moves a cursor. Branch preserves the original. |

The [original strategy](20261228T041332_STRATEGY_one-canvas-many-worlds.md) and [navigation analysis](20261228T045609_REVIEW_one-canvas-many-worlds-navigation-calculus.md) set out this first pass. Jim accepted the navigation calculus as a first pass. The studies show how the idea changed through [self-inspection](../../../build_tenants/main/studies/navigation-calculus/README.md), [project recovery](../../../build_tenants/main/studies/navigation-calculus-2/README.md), [continuous travel](../../../build_tenants/main/studies/navigation-calculus-3/README.md), [regional detail](../../../build_tenants/main/studies/navigation-calculus-4/README.md) and [three drawings with a personal workspace](../../../build_tenants/main/studies/navigation-calculus-5/README.md). Product adoption remains open.

In version 5, drag to pan, use the middle mouse button over a place or roll the wheel to zoom at the pointer. On a Mac, slide two fingers to pan and pinch to zoom. Choose Mouse or Trackpad if automatic detection misreads a gesture. Use the minimap for global bearings and move its window to travel. Show maximum detail everywhere, hold the open regions or pin different detail choices to particular areas. Terrain, Process and Operations change how places and relations appear. Smooth or Instant changes motion independently of trial time.

**What should survive a different drawing?** [Fable 5.2’s first review](../../../build_tenants/main/studies/navigation-calculus-5/reviews/initial/REVIEW.md) found that one zoom step out in Harbour at Maximum left ten keyboard-selectable places in Terrain, nine in Operations and zero in Process. After the change to shared selection geometry, [the recheck](../../../build_tenants/main/studies/navigation-calculus-5/reviews/REVIEW.md) found the same ten at that scale in all three. The proposed lesson for [consistent, accessible interaction](../../../specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) is to determine reachable targets independently of artwork and test their identities as well as their count. Two steps out, all three offered zero. Retain List and test the human journey.

The personal heads-up display (HUD) keeps local evidence beside global context. Dock or float Location, Observations and the minimap. Save different layouts for investigation and comparison. **Keep** recalls a visit. **Pin** freezes inputs for a reading recomputed on this dataset. **My views** recalls a map arrangement with the current trial. **Save place** preserves navigation, history, kept visits and private placements. **Resume** needs the matching dataset. The HUD saves up to 20 observations and 12 layouts apart from the private place. Drawing and motion use a separate preference. Named map views have their own store. Blocked storage can limit persistence. Activity is a session record. [Copilot and agent seats](../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md) are disconnected.

A binding connects systems. In [conversational authoring](../../../specification/PRODUCT.md#authoring-by-conversation), the Executive acts as `human_proxy` to translate a person’s request into a proposed revision. A future personal proxy could monitor selected readings for that person. Each role needs its own explicit grant. For a future proxy I would specify the owner, recipient, purpose, records, allowed action, duration, cost ceiling and revocation path. Recheck at use and report the outcome. Reading my selected item grants no right to inspect the rest of my project or act on my behalf. A layout restores no permissions.

### How an organisation learns

In Jim’s shorthand **Instance → conception → successor**, the starting point is an existing working system at a chosen revision. The Product term “model instance” refers to a particular model. A person notices a held charge. With colleagues they build an account of the process, imagine another arrangement and decide which parts deserve a trial. The changed organisation supplies fresh evidence. Its tools, including Multiverse, belong inside that account.

The [Evolution view](../../../specification/PRODUCT.md#one-world-many-views) reads branch history. Organisational evolution is itself a subject we can model. Which variants were tried, under what conditions, who selected what, what was inherited and who bore the cost? It is also a relationship across layers. A changed business obligation may require a different handover, a software change, a new observation and new training. A better observation alone may retire a mistaken explanation.

An organisation’s internal representation of itself is necessarily partial. **Interoceptive** signals come from within the chosen boundary, such as queue length, staff load and failed writes. **Exteroceptive** signals report the environment, such as supplier receipts, weather and market prices. The boundary matters. A supplier’s internal measurement arrives as external evidence at the terminal. Keep four things distinct over time.

- What actually happened, including events we may never observe.
- What each participant could know, when, from which source and with what uncertainty.
- What people intended, which outcomes they valued and which limits they accepted.
- What changed around them while they were deciding.

A **descriptive** account reconstructs the hold. A **predictive** account estimates tomorrow’s queue. A **prescriptive** comparison asks which change to prefer given service commitments, staffing, safety and cost. Waiting can explain what caused the delay. Why we want to reduce it depends on whose time we value. That purpose gives a discrepancy direction. The gap might lie between a promise and a result, between a forecast and an approaching limit, or between the present and a better possibility someone has conceived. Any of these can generate intent. Check the instrument, the explanation and the goal before trying to change the world.

In STDO terms we can work from **A**, the starting situation, towards **Z**, an outcome we can recognise. **Where does Z come from?** Curiosity can start a search. Discovery makes a new choice visible. Aspiration gives it value. Optimisation might seek **Z + 1**, another minute saved. Creativity allows Jim’s **“Z + banana”**. Suppose we replace “How quickly can we close?” with “Can a customer contest a late reading without losing service?” That introduces a different class of problem, affected people and criteria for success.

Even perfect predictions and fulfilment of every current requirement leave room for a new aspiration. Bringing a city and its freight network into organisational modelling is another leap across categories. Test whether people can locate and measure a queue delay they previously missed.

An experiment can have a learning Z before a product target exists. Ask whether the available timestamps can separate waiting from service. Specify which observation would distinguish them, the cost limit and when to stop. Discovering that the clocks cannot be reconciled is a useful result. It changes what we can claim and what to measure next.

Two loops interact.

1. **Revise knowledge.** Compare predictions with independent outcomes, retain contradictions and revise confidence, measurements or the model. Reserve unseen handovers, predict before seeing their results and compare errors by workload and role. Replaying timings supplied by the author tests consistency. Validating predictive accuracy requires independent evidence.
2. **Change operations.** Vary a procedure or design in isolation. Evaluate alternatives, select with the responsible people, inherit only justified changes and observe the successor. A faster terminal might exhaust a reviewer or shift delay to a supplier. Hard constraints rule out some variants. Others are only partially ordered because one costs less and another is safer. Conditions and priorities change. A successor can be worse.

**Fitness** depends on purpose, constraints, environment and perspective. Establish admissibility before optimising. Computation makes variation, evaluation, selection and inheritance repeatable. A system that models its own appraisal can propose new criteria too. Score both versions on the same cases under both rules, first by average delay, then including the worst waits. Did the process change, the judgement change or both? Check actual waits and who benefits before calling a variation an improvement.

Preserve earlier decisions and criteria for challenge. Induction infers a candidate model or category from examples. Owners separately decide which lessons to adopt. A failed renderer taught us to separate targets from artwork. Keep the counterexample alongside the rule, including the scale where parity still left no keyboard targets.

Mathematics helps us ask which processes travel. A logistics queue and a compute queue might share an ordering rule. Treat “functor” as shorthand for a proposed mapping only where it preserves identities and composition. Check that doing nothing maps to doing nothing and that mapping two successive transfers gives the same result as composing their mapped steps. Copying information can leave the sender with a copy. Shipping a unique crate cannot. Test that counterexample before carrying a conservation rule across domains.

Jim’s [Constraint and Emergence v3](https://github.com/foolishimp/constraint_emergence_ontology/blob/942d4bda15c5b0f5ec5162737353cde3d06e28f3/constraint_emergence_ontology_v3.md#meaning-evaluation-and-self-maintenance) and [organisational concepts brief](https://github.com/foolishimp/constraint_emergence_ontology/blob/942d4bda15c5b0f5ec5162737353cde3d06e28f3/corporate_os/concepts_brief.md) frame questions about meaning, evaluation and self-maintenance. They supply inspiration here. A complete set of axioms and empirical support remain open. Ideas discussed for STDO 4.0 likewise carry no ratified standing here.

### What we could build with current technology

Imagine an analyst whose revocable, read-only personal proxy flags a forecast shortfall in the HUD. She zooms from the organisation into the handover queue. Over a read-only operating baseline she overlays a proposed second shift, tests it in isolation and keeps only the changes that survive peak demand. Authorised people can revise the goal, correct the model or leave operations alone.

Suppose they choose a change. An [App Specification](#evidence-before-a-successor) would be a separately reviewable specification for one application or change. After review, the owner may separately authorise STDO Builder to construct one successor through the [reviewed build](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build). Deployment and operation each require their own owner’s decision. Compare both versions against independent outcomes before deciding whether to retain the original, roll forward or return. Preserve observed history and outstanding obligations throughout.

Now the analyst follows a missed warning into Multiverse’s own forecasting tools. The same process can describe Multiverse, specify a change to itself and supply the reviewed instructions for building its successor. No step authorises the next.

A functional analogy with [Yann LeCun’s proposed architecture, page 6](https://openreview.net/pdf/315d43ba26f55357a84cec9a7ed15a6610094f79.pdf#page=6) helps separate responsibilities. A **configurator** sets the question and relevant context. **Perception** turns permitted signals into observations. A **world model** predicts possible consequences. An **actor** proposes a course of action. **Cost** evaluates consequences against purpose and constraints. **Short-term memory** holds the working investigation. A person can perform several of these functions.

Start with people and language models proposing mappings, databases retaining revisions and provenance, simulators running isolated trials and authorised services returning attributable observations. This needs no custom computing substrate. [V-JEPA 2](https://ai.meta.com/research/publications/v-jepa-2-self-supervised-video-models-enable-understanding-prediction-and-planning/) offers a research comparison for learning and prediction from video. Whether Multiverse can learn organisational dynamics or exercise reliable agency remains unproved.

Test transfer against the [seven worlds](../../../build_tenants/main/dist/multiverse-lab/navigation-calculus-5/dataset.json). Trace authority in **STDO & Builder** and a recovery refusal inside **Multiverse**. Compare a handover in **Harbour Works** with Shipment 42 in **Oil & power**. Follow logistics from finance to harvest in **Capital to crops**. For a future test, trace [G7 settlement](../../../specification/requirements/TRADE.md) in **Trading desk** to a service in **Cloud & compute**. A terabyte Monte Carlo workload would test whether a reader can inspect a distribution, sample provenance and missing partitions without fetching every sample. The catalogue offers examples and partial results. That workload and a connected enterprise remain prospective.

## Recommended Action

### Decisions for Jim

Here “product definition” means proposed purpose and scope. The [governing Product Definition](../../../stdo_app_builder.json) stands. Decide each horizon separately. A yes would support drafting the following changes for review.

- **Today.** Keep the disconnected build as the baseline and its limitations visible. Leave current goals and evidence standing unchanged.
- **First adoption.** Keep the bootstrap outcome in [GOALS](../../../specification/GOALS.md). Propose the construction comparison below for the [requirements](../../../specification/requirements/README.md) and roadmap. Retain analyst handover as a transfer check.
- **Long term.** Propose shared organisational learning in [INTENT](../../../specification/INTENT.md) and recursive self-modelling in [PRODUCT](../../../specification/PRODUCT.md#boundary). Keep live operation outside Multiverse. Any live binding or delegation needs separate scope and authority. Only the owning workflow can promote a candidate model.

None of these choices grants edits, execution or adoption.

| Choice | Horizon and proposed page | Recommendation |
|---|---|---|
| What should earn first adoption? | Building Multiverse · [GOALS](../../../specification/GOALS.md) | Require one traceable change built from the seed’s composition, both builds reopening the same work and the successor proposing another change. |
| What should be common? | Longer term · consider for [PRODUCT](../../../specification/PRODUCT.md) | Share identity, composition, observation and return rules. Keep meaning and decisions with model owners. Keep declared placements with the project and personal arrangements private. |
| What may change? | Longer term · consider for [model requirements](../../../specification/requirements/MODELS.md) | Preserve immutable revisions and evidence. Pin, share or branch explicitly. Let each consumer retain a pin or migrate a copy after impact review. Rollback cannot undo external effects or restore revoked rights. |
| How far should agency go? | Longer term · consider for [INTENT](../../../specification/INTENT.md) | Begin with inspectable proposals under narrow, revocable access. Reserve consequential decisions for authorised owners and include affected people in evaluating alternatives. |

### Evidence before a successor

The five stages below support [roadmap steps 1–2](../../../specification/ROADMAP.md#1-try-direct-back) and [T-012](../../tickets/backlog/T-012-conversation-to-next-multiverse.md). Keep [T-028](../../tickets/backlog/T-028-one-world-contract.md) first for the shared reader contract. T-037 supplies study evidence and T-038 retains the editor integration question. [Steps 3–4](../../../specification/ROADMAP.md#3-model-a-delivery) can challenge composition on paper with oil and alternative blueprints. [Steps 5–7](../../../specification/ROADMAP.md#5-replay-a-decision) still need runnable replay, independent G7 transfer and separately authorised commissioning. Ticket status, mandates and prerequisites stand.

1. **Freeze the proof of concept.** Freeze the seed build, tools, dependencies, saved project and source models. Retain the exact study page, catalogue, source, failed examples, [review results](../../../build_tenants/main/studies/navigation-calculus-5/reviews/RESULTS.md) and unanswered questions. Record which outcomes were observed and which are proposed.
2. **Model the working product in Multiverse.** Model the actual operations, storage, proposal history and review tools. For the UX, test eight candidate boundaries. Spatial locates appearances. Navigation preserves visits. Representation projects marks and values. Movement transforms the camera. Interaction selects an admissible action. Observation establishes what can be known. Personal workspace owns preferences. Agency limits who may act. Several may reduce to arguments of the same operation.
3. **Challenge the reduction.** Start with the [existing manifest](../../../specification/requirements/COMPUTATIONAL_PATTERNS.md) and [sidecar precedent](../../../examples/sidecar-calculus/README.md). Trace each contract to evidence, typed inputs, permitted writes, bounds and a counterexample. Try map, fold, Update, View, commands, Sequence, Choice and Return first. Queuing user actions remains a proposal and confers no execution rights. [Expand and replay](../../../contracts/POC.md#returning-computational-patterns) successes, refusals and interruptions against recorded states and ordered effects without repeating external actions. Make the result navigable as [native models](../../../build_tenants/main/code/projects/model.ts) (`multiverse.model/1`) in a [Projects file](../../../build_tenants/main/code/projects/state.ts) (`multiverse.project/1`). Preserve [application review histories](../../../examples/self-evolution/challenge-project.json) (`multiverse.project/2` containing histories) separately and record any loss in translation.
4. **Define the first App Specification after challenge.** “App Specification” is proposed local language for an application-level account of one Multiverse improvement. It would sit within Multiverse requirements, linked to matching design, source pins, permissions, recovery, tests, evidence and review. It introduces no Method term or new Product. Independent work unconstrained by Multiverse needs the [separate Product route](../../../contracts/POC.md#try-the-alternatives). Seek independent challenge from Fable 5.2 on each closed result between stages, alongside unaided human trials. Earlier reviews do not assess this corrected scope. Reopen a disputed claim before relying on it.
5. **Build only under separate authority.** Under the [reviewed build conditions](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build), show exactly which frozen specification and model composition STDO Builder consumed. Keep the seed usable. Record every manual translation, missing binding and external dependency. STDO 3.3.6 governs the work. Multiverse supplies the composition and review, the separately authorised Builder implements it and Jim decides what to retain.

**Pass or stop.** Vary one selected rule with other inputs held fixed. For direct Back, reopen the same saved evidence in both builds. Measure key presses, trail length, restored selection, camera, focus and ordered commands. The button must work in both builds and the shortcut only in the successor. Both routes must consume one visit and start no domain work. An empty trail must stay empty. If an invariant fails or the rule was ignored and someone independently hard-coded the difference, the construction claim fails.

For this shortcut alone, I propose freezing the build recipe and mapping. Before connecting the rule, have an independent reviewer locate the decision in both and trace it to the model content. If the rule merely selects a hard-coded shortcut, report useful reuse only. That gives no evidence that the model defines the behaviour. After separate review and authorisation, build from independent clean copies of one source baseline in the order old, new, new, old. Vary only the rule revision, with no fresh instructions or source edits. Trace each build’s recorded inputs to its output and observed behaviour. Compare repeats within each revision first and record any Builder variation. Reverting the rule alone must remove the difference. These repeats cannot exclude all noise. Report all manual work. If the comparison is incomplete or unexplained variation affects the conclusion, construction from the model remains unproved.

Finally reopen our model of Multiverse in the successor, propose another change and check the old version still opens the original work. That is the practical test for us. Can we use what we built this time to build more of Multiverse next time?
