# Oil and power

**How should a producer organise the work from production to the corporate ledger?** Open **Oil and power** in Projects. The [application](../../specification/requirements/USE_CASES.md#construct-an-oil-and-power-application) defines requirements, inputs, decisions and handoffs. It can be inspected before anyone supplies a cargo, prices or readings.

## Trace the design

From **Application structure**, follow any of the seven capabilities. **Play** visits a selection of their links. The order is for reading. It sets no execution schedule.

| Start here | Follow the handoff |
|---|---|
| Available stock | The meter service and lab supply volume and grade. The dispatcher reserves eligible stock. The carrier signs for what actually leaves the tank. |
| Sale terms | Trace the order to dispatch and the separate hedge mandate to the risk team. |
| Open exposure | Check how the committed volume and hedge combine. Follow the separate valuation rule to its market input. |
| On-demand P&L | The analyst chooses a basis. Inspect the valuation, shipment cost and credit rules that determine a contribution. |
| Buyer acceptance | Check who can accept a delivery and which event the contract measures. |
| Report an exception | Trace the reporting policy, the monitoring service and the officer’s decision. |
| Ledger proposal | Follow eligible offsets and account checks. A proposal grants no authority to post. |

At **Sale terms**, go directly to **Open exposure** or follow **Hedge policy** first. Changing the mandate requires a new rule revision. A missing valuation model leaves the dependent calculation unresolved while the custody rules remain readable.

## Try a case

Choose **Scenario** to inspect [Shipment 42](../oil-power/SOURCES.md). **Try inputs** runs a selected calculation in memory. Edit a declared input, choose **Recalculate** and open **Calculation steps**. **View record** returns to the supplied case. Close the scenario to return to the design. These actions leave the application and the recorded transactions intact.

The [models](models.json) and [project](project.json) stand alone. Their source notes describe proposed contracts. The [starter catalogue](../starters.json) separately links the registered design to the sample case and calculation. Importing the design alone gives no such link. The [construction checks](../../build_tenants/main/tests/projects-oil-app.test.ts) exercise that independent structure. The [trial checks](../../build_tenants/main/tests/projects-run.test.ts) exercise model calculations. Neither demonstrates a deployed application.
