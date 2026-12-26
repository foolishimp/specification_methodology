# Which result could the controller use?

## Version 3

Use the [contract](CONTRACT.md) and [inputs](g7-v3.json) for this round. Minutes run from midnight UTC on 6 March 2026. Valuation, ledger, inbox and calendar each declare the same coordinate in this example. No conversion from queue milliseconds, Builder ticks or Shipment 42 local minutes exists. The offset on the New York cutoff must round-trip. A missing mapping stops the binding.

Both valuation arguments are pinned by 16:20 New York. Starting at 16:28 or 17:00 is permitted. The effective coordinate of the simulated work is its start. P&L is an independent supplied receipt at 16:51. The scheduler derives every risk time. A withheld delivery stays absent through 17:40. A slow calculation spends 24 extra minutes computing and saves 24 in transit. Both it and the baseline arrive at 17:32, which is 09:32 on 7 March in Sydney. An observer needs the permitted mechanism to tell them apart.

Within a minute process the work in cause order, record desk visibility, process receipts and admissions, then seal for the hard rule. Both results are mandatory for the original two rules. Order evidence by receipt time with the supplied input first on a tie. The wait rule first decides at the cutoff, even if both results are already in. A sealed incomplete inbox blocks the original packet. The other rule waits for both results. Keep a received and admitted P&L distinct from its use in a packet. A historical read sees only its permitted prefix. Correcting a record later leaves the earlier decision intact.

Additional hard trials distinguish a 16:59 start delivering at 17:31 from a 16:20 start delivering at 16:52. Only the latter meets the cutoff. A waiting trial delivers risk at 16:50 before P&L at 16:51 and consumes both at 17:00. A separate policy requires P alone. A ledger in local minutes without an authorised mapping to UTC minutes is rejected. T-030 owns any further conversions.

## Earlier time study

This was the shared experiment for T-026 and T-027. Apply REQ-FLOW-002 to the mapping, REQ-COMPOSE-005 to the observation and REQ-RUN-001/002 to playback and restart. The two cases share a contract. There is no inferred conversion from elapsed queue milliseconds to a business day.

1. A model names the operation, schedule, source revisions, requirement, permitted clock mapping and calendar. The application selects a hard receipt rule or a wait rule. A weight is a separate preference.
2. A fact names its causes, actor and source. For a risk result, valuation time describes exposure, occurrence describes computation, recording puts the result on file and visibility is the controller's first receipt. A missing receipt or unmatched mapping leaves eligibility unresolved. The business clock supplies a cutoff on one dated calendar. Each category can have several clocks. A different display axis never adds a causal edge.
3. The close consumes only the declared input IDs. In the first case risk describes 17:00, is recorded at 17:08 and reaches the controller at 17:32. P&L is already available. Receipt by 17:00 excludes risk from the original close. Waiting for all permits a new decision at 17:32. Both use the same result identity. Equality at the deadline qualifies. Use [the lifecycle study](../studies/lifecycles/README.md) to inspect the same dependency in time and by producer.

## Boundary of the example

The clock adapter maps numeric minutes from its explicit UTC origin into instants. A dated calendar names the time zone and the local cutoff together with its UTC offset. Verify both before use. The synthetic New York and Sydney readings show one instant on different business dates. The separate study retains its UTC day. No holiday, settlement, regulator or arbitrary daylight-saving rule has been adopted. Distinct categories need their own mappings before joining.

Run the old queue as a regression case. In the new cases, time and capacity changes can affect facts, policy can change the close, and camera changes can only affect a view. A role at a time sees only facts visible by then. Inspect an outcome by following its cause IDs to a rule and an input. Both projections consume one result. Pause and restart preserve the local cursor. Compare the saved plan and facts against the selected run before restoring it. Sharing and permission to move are session-only.

Only receipts mapped to the observer's clock and already visible to that observer may be translated into calendar readings. A close packet that does not require P&L cannot authorise a P&L ledger entry, even if all its other inputs have arrived.

The earlier joint check compares required fields, preserves extension fields between capabilities and exercises changed inputs. It tests data, including simulated private visits. It cannot verify a real host's focus, unaided play or arbitrary new models. Independently evaluate the same challenge with a player before claiming understanding.
