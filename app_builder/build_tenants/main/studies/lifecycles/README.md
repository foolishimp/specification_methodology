# One trade, two views

Jim asked to explore an open time axis with several business lanes. His follow-up defines the pivot. Pick something that happened to the trade and inspect the mechanism and objects behind it. Try going back to the *same* event without hunting for the trade again.

## What the trader needs to see

- Which event created work, how long it ran, what overlapped and when the business outcome was available.
- Which particular revision a calculation consumed, what it emitted and who had to wait for it.
- What the business knew at a chosen instant. Looking ahead in the viewport must never make an unfinished result available.
- How to return from a system or a related object to the corresponding item on the same trade's time axis.

Open the local HTML and ask **what held up the close for G7?** Try the close time first, then inspect the object in Systems. Step through the handoff, follow an input and return. Repeat for another trade. A useful result would be a trader explaining the delay without reading system names first, then identifying the exact missing object. Scripted checks cannot answer the usability question.

## Compare close rules

Keep G7 selected. At **Latest**, choose **Receipt by 17:00**. Inspect the close in Systems. The same risk result now misses the cutoff. Select risk to see the valuation at 17:00, computation at 17:01, recording at 17:08 and receipt at 17:32 UTC. A later receipt does not revise the original decision. Choose **Wait for both** and the ledger can start at 17:32. At the cutoff neither view discloses the later value.

The [receipt rule](../../code/simulation/time.ts) consumes the gate's declared dependencies. A required result with no receipt leaves the gate unresolved. The separate [shared example](../../parallel/TIME.md) tests calendar mappings with a New York cutoff on a different clock.

## Design under test

The horizontal axis represents UTC business time. The five lanes are business concerns. A diamond is an event, a span is work and hatching represents time spent waiting. The same clock bounds the timeline, the event list and the systems view. Scrolling is independent of that clock. There are no invented events beyond the short record.

The system layout follows producers and consumers. It has no time axis. A trade revision can feed several calculations, and several outputs can be prerequisites of one handoff. Use the selected calculation cycle to disambiguate a reused input. Each activity keeps a trade key, object identity, producer, start, finish and input IDs. While work is in flight its result remains unavailable. The inspector separates the order from its eventual output. Switching views preserves the selected object, clock and cycle. Back restores a prior visit including its viewport.

The G7 study takes quantity and the eligible fixing from the local [G7 evaluator](../../code/trade.ts) for the [declared example](../../../../specification/requirements/TRADE.md#select-and-compose). The cutoff stays fixed. The example's settlement amount is a different quantity from P&L. All bookings, amendments, marks other than the eligible fixing, order times, other trades, P&L and risk rules, owners and the EOD gate are invented for the study. The displayed risk measure is a hypothetical price shock. No live financial calculations, accounts or actions are involved.

This is a standalone read-only study for the [Play journey](../../../../specification/PRODUCT.md#play-from-reality). The [interaction](../../../../specification/requirements/UX.md) and [run](../../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process) obligations inform the probes. This study does not change either contract or claim a ticket result. Keep the original player, shared origin, six session copies and source pins intact. No host assumptions, pairing, desktop automation, server, storage or outbound requests. Host interchange, if adopted later, belongs to [MCP](../../design/MCP.md#workspace-interchange) and would need an explicit share.

## Local work record

On 25 December 2026 the Executive scoped the exploration. The same client entered its separately authorised direct Writer assignment for this study, tests and offline export only. The user added the systems pivot before implementation. Existing context retained. High reasoning for temporal visibility and identity across projections, deterministic checks for mechanical claims. This client cannot change or confirm its issued effort. Return to Jim in the current conversation. No independent review, adoption or publication.

Run from this directory with the tenant dependencies already installed. Use Node with native TypeScript support.

    node --test model.test.mjs
    node build.mjs
    node --test browser.test.mjs

Open ../../dist/multiverse-lab/lifecycles/index.html directly. The export is self-contained.

### Result for the modeller

The trial has three synthetic cases. G7 waits for risk, N4 waits for P&L and W2 has both results by 17:00. For G7, the day-end order starts at 17:00, the controller receives G7·R3 at 17:32 and the ledger produces G7·EPL at 18:28. A handoff connects an existing output to a consumer. A dashed line names a still-needed result. Follow one and use Back to find the same calculation cycle.

The independently changeable parts are the trade example, the as-of projection, the producer/consumer graph, the timeline geometry and their views. For another application we would need a binding from its own evidence to event, order, object revision, effective and observation times, producer and consumer identities. The study covers one UTC day and one subject. Book-wide aggregation is outside the example. Commercial trading rules, inferred timings and live systems remain outside the exercise.

The local Writer began around 10:25 Adelaide time, first ran the model checks at 10:29 and ran the first browser walkthrough at 10:34. A visual pass found a clock edge obscured by the risk engine. The repaired route bypasses both calculators. Headless Chromium and WebKit checked the pivot, work order and output, cutoff, rewind, selection, Back, date, zoom, case switch, playback and viewport widths. A Chromium axe scan of the three default modes reported no violations for the selected WCAG 2.0 and 2.1 A and AA tags. These checks leave independent evaluation and the trader walkthrough open. Local return to Jim around 10:39 on 25 December 2026. The next decision is whether this pair of views helps explain a real workflow.
