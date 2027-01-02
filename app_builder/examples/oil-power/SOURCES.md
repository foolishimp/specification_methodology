# Shipment 42

**Was the delivery on time, and how much energy did it use?** Follow one fictional shipment from a well to a proposed ledger batch. All people, prices, instruments, records and rules are invented. Use one local clock, one day, US dollars and barrels (bbl) on a common volume basis.

Open the [Oil and power application](../oil-app/SOURCES.md) in Projects and choose **Scenario**. This is a simulated case within that application. The 20 visits follow an investigation. The times in **Sources** tell you when events occurred and who knew about them. To inspect the record on its own, import [models.json](models.json) followed by [project.json](project.json).

## Try another explanation

| Visit | What to look for |
|---|---|
| 1–4 · Delivery | The operator saw discharge end at 17:55. The reviewer could first see the service entry at 18:07. Against the [18:00 cutoff](../../specification/requirements/USE_CASES.md#when-was-the-oil-delivered), recording missed by seven minutes. Try **require transfer** or **require acceptance**. The physical finish was five minutes early and the 18:15 acceptance was fifteen minutes late. |
| 5–8 · Electricity | The [meter exercise](../../specification/requirements/USE_CASES.md#one-framework-three-measures) covers auxiliary pump P3 alone. At 5 kW from 14:55 to 17:55 it used 15 kWh, costing $3. At visit 6 choose **try 4 kW** and follow **Revised energy**. The same three hours give 12 kWh. The resulting throughput is unknown. |
| 9–11 · Shipment | The fictional port monitor measured a twelve-minute delay against a five-minute reporting rule. Follow **Filing receipt** to the open clearance decision. From **Production lot L42** trace 1,050 bbl of liquid less 30 bbl of water. The crew shipped 1,000 bbl and retained 20. A reservation alone moves nothing. |
| 12–15 · Trading | Sale D42 and swap H42 leave 200 bbl exposed to price changes. At 14:00 the desk valued the sale and hedge at $77,600 together. Planned costs of $62,003 include a pump allowance. The $15,597 forecast uses no later reading, credit or decision. |
| 16–18 · Fulfilment | The buyer accepted the whole order. The parties granted a $500 invoice credit for late recording. The price move added $800 after hedging, so shipment contribution rose by $300 to $15,897. |
| 19–20 · Finance | Only credit C42 offsets the $80,000 invoice. The swap payable stays separate. The [six proposed journal pairs](subledger.json) balance at $144,103 per side. Account review, duplicate checking and owner approval remain open. |

At visit 4 choose **record sooner**. A hypothetical 17:57 entry leaves three minutes for review. The original decision cannot answer what the reviewer would do in that copy. Likewise the lower power example leaves the original accounts intact.

## Check the limits

The [worked case](../../specification/requirements/USE_CASES.md#follow-shipment-42-from-well-to-ledger) has a supplied record. Play follows its links. **Try inputs** evaluates a selected calculation separately. Change **Index X** from 78 to 79 and recalculate. Contribution rises from $15,897 to $16,097. Return to the record to see the unchanged case. [World Builder → Sample → Oil P&L](../../.ai-workspace/tickets/backlog/T-010-oil-from-production-to-ledger.md#try-it) offers a separate simulated run of that calculation. The journal file is supporting evidence. Import only the models and project. Nothing is posted.

The [source tests](../../build_tenants/main/tests/projects-oil-power.test.ts) check clocks, quantities, power and alternative paths independently of the displayed results. The [book tests](../../build_tenants/main/tests/projects-oil-book.test.ts) check valuation and the proposed ledger. Run both from `build_tenants/main` with `node --test tests/projects-oil-power.test.ts tests/projects-oil-book.test.ts`.

Try withholding the exact run log. The power reading, recording result and earlier forecast remain accessible. The energy result and costs that need it are withheld. Without the service log, the recording result is withheld while energy remains available. A different revision cannot stand in for the missing one.
