# STRATEGY — STDO App Builder from raising capital to settlement

- **Author** Codex
- **Date** 2026-12-20T15:06:59+11:00
- **Updated** 2026-12-20T15:14:21+11:00
- **Addresses** [Product definition](../../../specification/PRODUCT.md), [first demonstration](../../../specification/GOALS.md) and [initial scope handoff](20261220T144400_HANDOFF_app-builder-scope.md)
- **Status** Open for owner review

## Summary

App Builder lets an author compose the algorithms of peer world models and apply a hierarchy suited to the question at hand. Each model retains its own meaning, evidence and authority.

Use one connected business story to explore the seven pillars. Each business raises capital for a different purpose, from developing a gas field to financing a grain harvest. Follow the contracts, physical deliveries, currency obligations and cash back to the providers of capital. The author can change one assumption and see which organisations and decisions it affects. Risk management applies across that full cycle, starting before anyone commits capital.

Keep a short, domain-neutral example in the Product definition and detailed use cases alongside it. Start the business walkthrough with capital raising. Start implementation with the existing gas trade. It already gives us quantities, prices, dates and a human decision to check. The seven pillars and the direction of the story come from the owner. The particular businesses, numbers and build sequence are proposals.

## Analysis

### What exists today

The [Product](../../../specification/PRODUCT.md) already defines an application revision independently of the business domain. The [21 proposed requirements](../../../specification/requirements/README.md) cover two surfaces, and the [UX review cases](../../../contracts/ux/REVIEW.md) connect them to the [trade walkthrough](../../../specification/requirements/TRADE.md). The project has a [Builder workflow](../../../.stdo-builder/graph.json). The interactive surfaces, evaluated design, tests and working demonstration are still to be built.

### Where examples belong

Keep the Product readable with a short illustration like this one.

> A team moves preparation from a person to software. An independent reviewer still owns the decision. The author can see the new queue, the access it requires and what happens if the decision is recorded but the reply is lost.

Keep general capabilities and guarantees in the requirements. Use Goals to select the cases for the current delivery. Give each use case a business outcome, source models and owners, choices for people and machines, applicable rules, operating conditions and observable results. Link each selected case to its requirements and executable tests. A worked case can expose a missing capability and prompt a specification change. Its local rules apply only where explicitly selected.

For example, the core needs to represent an authorised handover. A second reviewer is a rule in one case. A process with no reviewer should be equally expressible. Changing the price convention should change a model. Adding a previously inexpressible kind of handover deserves a Product review.

### Peer world models, algorithms and hierarchy

A category describes the kind of knowledge a model contributes. Each world model expresses its behaviour through algorithms. These can include a procedure for a person, a calculation for a machine or a rule for scheduling work. The model gives each algorithm its meaning, inputs, conditions, expected results, effects and limits. Categories can be useful for discovery without fixing which model leads a particular composition.

| Example category | Example peer models | Algorithms an author can select |
|---|---|---|
| Business domain | Trading, Supply Chain, Treasury | Determine contractual obligations, identify eligible stock, establish available funds by deadline |
| Risk | Delivery Risk, Liquidity Risk | Measure a delivery shortfall, stress a cash requirement, reassess exposure after a response |
| Governance and protection | Security, Regulatory Governance | Check decision rights, determine evidence obligations |
| Operations | Recovery, Resilience | Reconcile an interrupted decision, evaluate capacity after a failure |
| Computation | Human Work, Machine Execution, Operating System | Define a handover, schedule a calculation, detect a circular wait |

These examples leave room for other classifications. The seven industry pillars describe where we apply the models. They need not determine the model categories.

**Composition** connects algorithms through explicit mappings. For a delivery assessment, Trading determines what is due, Supply Chain determines what qualifies, and Delivery Risk compares the two. An [overlay](../../../specification/requirements/APPLICATION.md#concern-overlays) selects a rule for that assessment, such as requiring independent review when a shortfall appears. The Risk model can also assess a manufacturing commitment against stock released after a quality hold.

**Hierarchy** lets an author group those relationships for a purpose. A composition can expose an operation of its own and participate as a peer in a larger composition through its published contract. Each level preserves the source revisions and the interpretation of the results it uses.

| Purpose | From the top of the hierarchy to the evidence |
|---|---|
| Fulfil one trade | Trade fulfilment → delivery readiness → eligible quantity and delivery shortfall → qualifying lots and contract obligations |
| Assess portfolio exposure | Portfolio risk → commodity book → delivery risk by trade → the same shortfall and supporting lots |

The delivery assessment participates in both hierarchies. A higher level can introduce a new algorithm. Suppose two trades each require 100 tonnes by the same deadline. In isolation each can claim the same eligible 100-tonne lot and show zero shortfall. Across the book the lot can be allocated only once, leaving 100 tonnes uncovered. A portfolio algorithm checks competing claims and exposes the shortfall. An explicit allocation rule determines which trade can use the lot. Grouping models alone grants no authority to change a source or override a rule.

### Applying Risk throughout the process

In World Model Manager, inspect the model's published measures, assumptions and limits of use. In App Builder, choose the affected commitments, the relevant policy and the events that trigger reassessment. Before committing and whenever the facts change, compare exposure with the limits, assign any exception, simulate an authorised response and reassess the remaining exposure. A machine can detect a breach. The selected policy identifies who can decide what to do about it. A missing observation leaves the assessment open.

### From capital to cash

Each row is a proposed use case that can stand alone. Together they follow a synthetic gas-to-grain supply chain. Financial services, trading and supply chain recur across the four producing industries. The sequence follows the reader's questions. A sale, a funding commitment or an FX trade can occur before production.

| Step | Who does what | What passes to the next participant |
|---|---|---|
| 1. Raise capital | **Financial services** firms bring issuers, investors and lenders together. Each business proposes a use of funds, arranges equity or debt and demonstrates when funds become available. | Separate commitments, conditions, drawdowns, cash balances and obligations for each business. A commitment alone cannot fund a purchase. |
| 2. Contract for inputs and output | **Trading** connects sellers and buyers. They agree quantities, quality, pricing, currencies, delivery windows and evidence of fulfilment. A participant may separately agree an FX trade against an expected foreign currency receipt. | A physical commodity contract and any currency contracts have separate parties, dates and outstanding obligations. |
| 3. Produce gas | **Resources** uses project funding for wells and gathering equipment. The producer extracts, processes and measures a quantity of gas. | A measured quantity, location, quality and time for comparison with the supply contract. |
| 4. Supply energy | **Energy** uses funded transport capacity to schedule gas, reconcile meter readings and confirm delivery to the plant. | A delivery record linked to the contract. The existing gas payable exercise fits here. |
| 5. Make fertiliser | **Manufacturing** finances plant and working stock, takes gas as feedstock and converts inputs into fertiliser. A quality hold can delay release. | Released lots, quantities and availability. A model of the production process relates gas consumed to tonnes produced. |
| 6. Grow grain | **Primary industry** draws seasonal funding for fertiliser, seed and labour. A grower applies inputs and harvests a crop under uncertain weather. | Graded, measured stock available for sale. Expected yield and available grain remain separate. |
| 7. Fulfil the commodity sale | **Supply chain** connects every handover, from pipeline to plant and fertiliser depot to farm. For grain, a logistics operator funds vehicles or storage, books freight and moves lots through silo and port to the buyer. | Custody records, accepted quantity and quality, discrepancies and the balance still due under the sale. |
| 8. Settle and reconcile | **Trading and financial services** match accepted delivery to the invoice and receipt. They separately verify the currencies paid and received on the FX value date. | Reconciled cash by currency, outstanding deliveries and any unresolved payment or FX exposure. |
| 9. Return capital | **Financial services** follows each business's cash through operating costs, debt service, available working capital and any authorised distributions or reinvestment. | Evidence of what was repaid, what remains owed and what can fund the next cycle. |

Run the same questions at every link. Who financed the capacity? What was promised? What was delivered and accepted? What cash changed hands? Who can resolve a difference? Keep each organisation's evidence and authority separate. A common identifier cannot establish that two records mean the same thing.

### Futures delivery and funding risk

Consider a synthetic short futures position intended for delivery. Exchange rules differ by contract, so the selected instrument must supply the delivery procedure and admissible evidence. A separate physical sale hedged with futures has its own fulfilment record and may retain exposure to differences between local and futures prices. See CME Group on [physical delivery](https://www.cmegroup.com/articles/brochures-and-handbooks/101-overview-delivery.html) and [grain basis](https://www.cmegroup.com/education/courses/introduction-to-agriculture/grains-oilseeds/learn-about-basis-grains).

Use fictional terms of ten contracts of 100 tonnes each. Test two events on the same position.

| Event | What the model should show | Simulated response |
|---|---|---|
| A quality hold leaves only nine lots eligible under the delivery rules. | One contract, or 100 tonnes, lacks eligible cover by the deadline. | Operations checks a replacement lot for eligibility and prior commitments. Count it only after confirmation. |
| The settlement price rises USD 20 per tonne while all ten contracts remain open. | Assume a USD 20,000 variation payment with USD 12,000 available by its deadline. The funding gap is USD 8,000. | Treasury checks available funding by that deadline. Later sale proceeds cannot meet an earlier cash need. |

The payment example isolates [cash settlement of futures price changes](https://www.cmegroup.com/education/courses/clearing/what-is-clearing) and omits other account activity. The decisive replay restores the tenth eligible lot. The delivery gap falls to zero while the funding gap remains USD 8,000. The two exposures have distinct owners and evidence. All actions remain simulated.

### A separate export sale and FX commitment

A grain exporter contracts to supply 1,000 tonnes at USD 250 per tonne. It separately agrees to deliver USD 250,000 in exchange for AUD on a specified date. For this example the buyer pays for accepted tonnes, and the exporter has no other USD available.

A shipment delay leaves only 900 tonnes accepted and paid for by the FX date. The operator should see **100 tonnes still due, USD 225,000 received and a USD 25,000 shortfall** against the original FX obligation. Trace the shortfall to the affected lot and contract. Assign the delivery exception to logistics and the currency exception to treasury. Preserve both original agreements. Receiving payment for the remaining grain later cannot establish that the FX trade settled on time.

Compare that run with on-time delivery and with a lost acknowledgement after settlement. A designated person can reconcile the missing acknowledgement against simulated evidence or escalate it. No case authorises a live transaction. This future use case tests whether the Builder can connect independent processes without assuming their clocks, owners or decisions coincide.

### First build in one private workspace

Each increment ends with something the owner can try. The stages describe delivery priorities inside the existing [project workflow](../../../specification/REFERENCE_FRAME_BASIS.md). They confer no decisions.

| Increment | What the owner can do | Evidence to look for |
|---|---|---|
| 1. Compose and explain | In World Model Manager, inspect the confirmation, fixing, calendar and obligation revisions. In App Builder, connect their operations, save, reopen, run and follow a value back to evidence. | G7 yields USD 4,250 due Tuesday 10 March 2026. Move the cutoff from 16:00 to 16:10 UTC in a copy and see USD 4,500 on the same date. Remove the eligible price and the date remains visible. |
| 2. Change the organisation | Compare human and software preparation. Add independent review and trace the resulting queue, access rule, evidence and recovery procedure. | Both routes produce the same amount, date and evidence for review. A second login cannot turn the preparer into an independent reviewer. Shared work is counted once. A conflict over recovery access identifies both rules and blocks the affected plan. |
| 3. Exercise failure and recovery | Select an operating system model. Step through resource allocation, a delayed reviewer, a circular wait and a lost reply. Compare a revised handover and a reduced capacity run. | Show the lock and the two dependencies. Release the lock before waiting and bind approval to the reviewed revision. Recover one recorded decision or escalate an unknown. The four-worker estimate of 850 ms for 1,000 calculations becomes 1,102 ms with three workers. The copy requiring completion within one second under reduced capacity misses by 102 ms. The original still meets its normal target. |
| 4. Review and commission | Compare a proposed model revision, inspect affected consumers and migrate a copy after confirmed publication. Review software, procedures, controls, recovery instructions, target and outstanding tests together. | Preserve old runs. Cancel with zero requests. Refuse stale or unsupported work. With explicit owner action on an eligible test target, observe exactly one Builder request and recover its identity after restart. Actual performance remains to be measured. |

### Construction choices and risks

I propose a local browser interface and a small TypeScript host so the interface and the local tools can share a single set of contracts. Share validated types for model references, application revisions, runs and requests. Store readable revision records and ordered traces. Both views use the same state transitions and typed commands. Only the command handler performs authorised effects. Prove keyboard use, focus recovery, contrast and replay with supplied clocks, identities and responses from the first increment.

Keep the bounded simulation separate from STDO Builder. The operating system model supplies scheduling, queues and resource ownership. Scenarios supply human responses and simulated effects. The existing Builder constructs this Product and handles authorised work through its configured workflows. A simulated approval cannot commission a build.

Check the target early for model publication, mixed deliverables and reliable request lookup. If any route is unavailable, show the missing capability and keep the affected action disabled. A simulated response can test the interface. Handoff evidence requires records from the real test target. Core requests T-017 through T-020 cover setup, Method checks, changed inputs and recovery of a lost submission reply. They remain proposals for triage. The early work can proceed with the existing isolated checkout and checks. If Builder cannot identify a submitted request after a lost reply, keep it unresolved and prevent a duplicate submission.

## Recommended Action

Take the current scope into a fresh dedicated Builder checkout for the owner's specification decision. Use the [UX cases](../../../contracts/ux/REVIEW.md) for design and test evaluation before code. Make the first demonstration an author editing the process and comparing two runs. In the existing gas case, let the author inspect the payable as one operation, expand it into its amount and calendar branches, and trace each to its source without recalculating a different result. Use the futures delivery and export sale cases as separate paper exercises during design review. Keep the first build to the existing synthetic trade, with no live trading, payment, deployment or release.

After that proof, extend the same case in three steps. First add financing and upstream gas delivery. Then connect the plant, grower and freight operators. Finally exercise the export sale, FX settlement and return of funds together. At each step show which existing capabilities worked unchanged, which new models were supplied, and which gaps need a Product decision.
