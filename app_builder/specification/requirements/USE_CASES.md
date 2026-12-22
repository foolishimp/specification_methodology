# Industry use cases

The [first demonstration](TRADE.md) uses one synthetic trade. These fictional cases test the [Product definition](../PRODUCT.md) against future work. Each can be exercised separately. No case supplies an organisation's policy, a real contract specification or authority to act.

## One framework, three measures

Test [REQ-MODEL-005](MODELS.md#req-model-005-keep-domain-measures-in-peer-models) with these synthetic definitions. Start with G7. Change only the selected model definitions between rows. The other rows test portability within the first build and commission no industry applications.

| Measure and evidence | Original definition and expected result | Revised input and expected result |
|---|---|---|
| Commodity settlement · G7 confirmation and fixing | 1,250 MMBtu × 3.40 USD/MMBtu = 4,250 USD | 3.60 USD/MMBtu gives 4,500 USD |
| Electrical energy · meter record and interval log | Constant 5 kW × 3 h = 15 kWh | 4 kW gives 12 kWh |
| Manufacturing throughput · accepted count and operating log | 90 accepted pieces ÷ 1.5 operating hours = 60 pieces/h | 75 accepted pieces gives 50 pieces/h |

For each row, author the inputs and operation in World Builder. Simulate, save the revision and pin its output in App Builder. Compare the revised result with the original. Reopen and rerun the original pin. Its value, unit, evidence and source revision must remain unchanged. None of these operations has a live effect.

Remove the interval log. Energy becomes unknown while measured power remains visible. Offer an energy reading in kWh as the required power input in kW, giving both the same label and category. Reject the binding and explain the incompatible quantities. Comparing the three outputs as interchangeable numbers must also fail.

## One chain from capital to returns

Follow gas from a funded project through energy supply and fertiliser manufacture to an export crop. Financial services, trading and supply chain recur throughout. Each company has its own funding, owners, controls and evidence. A contract can be agreed before the goods exist. This reading order sets no global execution order.

| Stage | Outcome and contributing models | Assumption to challenge |
|---|---|---|
| Raise capital | Financial services connects issuers, investors and lenders. Each business identifies how much equity or debt is committed, available and drawn. | A facility is approved subject to a condition. Show the planned investment and the gap in immediately usable funds separately. |
| Agree purchases and sales | Trading records quantities, quality, pricing, currency, delivery terms and evidence. Risk assesses the proposed commitments before they are made. | A forecast is entered as a confirmed supply. Show the exposed quantity and which promise depends on it. |
| Produce gas | Resources uses project funding for wells and gathering equipment. Production records quantity, quality, place and time. | Two systems describe the same measured delivery. Require evidence before summing or merging them. |
| Supply energy | Energy schedules funded transport capacity and reconciles meter readings and delivery obligations. The [payable exercise](TRADE.md) fits here. | A correction arrives after the pricing cutoff. Preserve the original decision and show the result under a later cutoff. |
| Manufacture fertiliser | Manufacturing finances plant and stock, schedules production, converts gas into product and releases lots after inspection. | A quality hold reduces usable stock. Reassess customer commitments and workload. A process model is needed to relate gas consumed to output produced. |
| Grow grain | Primary industry draws seasonal finance for inputs, labour and equipment. A grower plans harvest and records graded yield. | Weather shortens the harvest window. Two teams need the same crew. Show which work can complete under each staffing assumption. |
| Fulfil the commodity sale | Supply chain links a carrier, depot, silo, port and buyer. Track custody, quantity accepted and exceptions at each transfer. | A dispatch record arrives without buyer acceptance. Keep the remaining obligation visible and identify who can reconcile it. |
| Settle the obligations | Trading and financial services reconcile deliveries, invoices, receipts and each foreign exchange obligation by currency and date. | One shipment arrives late. Identify what is missing at the FX deadline even if later receipts balance the books. |
| Return or reinvest capital | Financial services follows operating cash, debt service, permitted distributions and funds available for another cycle. | A receivable is included as spendable cash. Expose the timing assumption and the party that can confirm settlement. |

## When was the oil delivered?

This synthetic [Play exercise](DELIVERY.md#req-run-001-exercise-a-process) uses one shipment, one day and one local clock. A terminal operator sees the physical transfer finish at 17:55. A service records it at 18:07, when the reviewer can first see the entry. The reviewer accepts at 18:15.

Try three invented deal terms against an 18:00 cutoff. Use the same evidence in each replay.

| Event the deal requires | Result with the full record |
|---|---|
| Transfer finishes | Met, five minutes early |
| Service records the transfer | Missed by seven minutes |
| Reviewer accepts | Missed by fifteen minutes |

Pause at 18:00. The operator knows the transfer finished. The reviewer cannot yet establish that fact. A replay showing the entry to the reviewer at 17:55 diverges there. Without a rule choosing the event, leave the deal outcome unresolved.

If the deal requires **acceptance** by 18:00, the recording service and reviewer share the five minutes after transfer. Review can start only once the entry is available.

In a copy, have the service record the transfer at 17:57. This meets the **recording** cutoff and leaves three minutes for review under the acceptance rule. Check the reviewer’s availability and authority separately. Take over as reviewer. Acceptance remains open until a new simulated decision. The original 18:15 decision stays with the original case.

## Construct an oil and power application

**Proposed verification.** Start with [Oil and power](../../examples/oil-app/SOURCES.md). Inspect the [application revision](../PRODUCT.md#how-requirements-evolve) without opening a case. Ask how the producer hands custody to a carrier, who can accept a delivery and which inputs a valuation needs. Follow each policy to its owner. Remove the valuation model and withhold the dependent profit calculation while retaining the stock and acceptance rules.

The application calls for a quantity of oil measured on a declared basis. A particular load of 1,000 barrels belongs to a simulation. Change the load for a trial, then change the rule for eligible deliveries in a separate design revision. Check that the original design and saved case remain identifiable and unchanged.

## Follow Shipment 42 from well to ledger

Choose **Scenario** in the application to inspect [Shipment 42](../../examples/oil-power/SOURCES.md). Join the [delivery cutoff](#when-was-the-oil-delivered) and [meter exercise](#one-framework-three-measures) for one fictional producer, one terminal day and US dollars. Can a modeller explain how the same shipment affects seven decisions?

| Question | What to check |
|---|---|
| What did the producer ship? | Trace 1,050 barrels of liquid through separation and the grade check to 1,020 saleable barrels. Follow 1,000 onto the barge and through discharge. Reserving the load leaves stock in place. Loading leaves 20 barrels ashore. |
| Which promises did the desk make? | Separate sale D42 to North Quay from swap H42 with another party. The sale covers 1,000 barrels at index X plus $2. The swap fixes X on 800 barrels. |
| What remains at risk? | Revalue both legs at the same time. A $1 rise in X adds $200 after hedging. Reduce the firm volume and let the risk team recheck its 80% limit. |
| What was the profit or loss at each point? | Ask for the shipment contribution at 14:00 using only the plan and prices then available. Reconcile the $15,597 forecast with $15,897 after the final price, actual costs and credit. |
| Did the customer receive the order? | Follow the buyer’s quantity, quality and acceptance evidence. Zero barrels remain due. The separate $500 credit concerns late recording. Changing the delivery event changes the test and calls for a fresh credit decision. |
| What did the observer report? | Compare a 12-minute entry delay with Tidewater’s invented five-minute limit. Find the filing and identify the officer who must decide. Leave clearance open. |
| What may finance submit? | Net the credit against D42 alone. Trace the $79,500 receivable and separate swap payable into a balanced proposal. A missing account review, duplicate check or approval holds submission. |

Remove the run log. Withhold pump energy and dependent actual costs while keeping the deadline and forecast readable. Try 4 kW in a copy and keep its 12 kWh separate. Use the same navigation and evidence checks on [the build chain](../../examples/build-chain/SOURCES.md), with each domain supplying its own rules and units.

In [T-011](../../.ai-workspace/tickets/backlog/T-011-separate-construction-and-simulation.md), **Try inputs** runs a selected calculation on demand. Close the scenario and return to the same design view. [T-010](../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#try-it) offers a separate simulated run of that calculation in **World Builder → Sample → Oil P&L**. A simulation supplies no authority to trade, certify or post.

## Two promises, one lot

Can local success coexist with a shortage? Trades A and B each require 100 tonnes at the same time. Both qualify for the same exclusive lot of 100 tonnes. There are no other supplies or prior claims in this exercise.

1. Examine each trade independently. Each plan shows zero shortage under the assumption that the lot is free.
2. Group the two results by team. No allocation occurs. Summing their local shortfalls would incorrectly suggest that the portfolio is covered.
3. Select a portfolio assessment that compares all simultaneous claims against distinct usable stock. Show demand of 200 tonnes, stock of 100 tonnes and **100 tonnes uncovered**. Allocation is still undecided. Reversing display order cannot choose a winner.
4. In a copy, supply a mandatory rule giving A priority. Show 100 tonnes assigned to A and 100 tonnes outstanding on B. The portfolio gap remains the same. Add a mandatory rule giving B priority under the same conditions. Expose the conflict and withhold the allocation.
5. Remove the evidence that the two references identify the same lot. Neither a zero nor a 100-tonne shortfall is established without knowing whether the stock is distinct. Explain the uncertainty. Try the same experiment with one qualified person promised to two simultaneous shifts.

This exercises [shared resources](COMPOSITION.md#req-compose-004-preserve-identity-quantity-and-effects) and the difference between a view and an algorithm.

## Which contract is being fulfilled?

Model two separate strategies. In one, an open short futures position is intended for delivery under the selected contract. In the other, a seller uses futures to manage price exposure on a separate physical sale. For that hedge, compare the local cash price and the futures price over time. A change in their difference can leave price exposure. Keep the sale, futures position and any currency agreement separately identifiable.

Use the instrument owner's actual terms before drawing conclusions about any real product. CME Group describes [product-specific delivery](https://www.cmegroup.com/articles/brochures-and-handbooks/101-overview-delivery.html) and [grain basis](https://www.cmegroup.com/education/courses/introduction-to-agriculture/grains-oilseeds/learn-about-basis-grains). The numerical tests here use invented terms.

**Negative check.** Supply evidence that fulfils only the physical sale. It must not also discharge a futures or FX obligation. Where the strategy is unspecified, preserve both alternatives and withhold a claim of fulfilment.

### Delivery and liquidity move separately

In a fictional delivery exercise, ten open short contracts each represent 100 tonnes. A quality hold leaves nine eligible lots of that size. While all ten contracts remain open, the settlement price rises by USD 20 per tonne. Assume an immediate variation payment on that change alone, with USD 12,000 available before the deadline. This simplifies the [cash settlement of futures price changes](https://www.cmegroup.com/education/courses/clearing/what-is-clearing).

| Observation | Delivery shortfall | Cash shortfall | Decision boundary |
|---|---:|---:|---|
| Only nine lots qualify and USD 20,000 is due | 100 tonnes | USD 8,000 | Operations investigates eligibility. Treasury checks the payment deadline. |
| A replacement lot is proposed | 100 tonnes | USD 8,000 | The proposal supplies no evidence of eligibility or availability. |
| The tenth eligible lot is confirmed free of other claims | 0 tonnes | USD 8,000 | Delivery cover is restored. No payment has been made. |
| Another USD 8,000 becomes available in time | 0 tonnes | USD 0 | The resources now suffice. Completion still requires delivery and payment evidence. |

Replay with the extra cash arriving after the deadline. The earlier funding shortfall remains in the trace. A recovered acknowledgement must correlate with the original action. Apply [risk reassessment](COMPOSITION.md#req-risk-001-assess-and-reassess-exposure) after every change.

### Export sale and FX

A separate exporter supplies 1,000 tonnes at USD 250 per tonne and agrees to deliver USD 250,000 for AUD on a specified date. Assume payment for accepted tonnes only and no other USD available. Only 900 tonnes have been accepted and paid for by the FX date. Show **100 tonnes still due, USD 225,000 received and a USD 25,000 funding gap**. A later receipt cannot prove timely FX settlement. Neither this exporter nor its inventory is implicitly shared with the previous exercises.

## How an example changes the Product

Change the price convention and the relevant domain model should change. Change which participant may approve and the applicable policy and authority must be rechecked. If the author cannot express the shared lot or trace a nested result without adding an industry-specific exception to Multiverse, revisit the [composition requirements](COMPOSITION.md). A failure of the example is a reason to examine the model, mapping, policy, evidence and Product boundary before prescribing software.
