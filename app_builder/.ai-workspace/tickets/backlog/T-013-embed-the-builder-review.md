# T-013 Embed the Builder review

| Field | Value |
|---|---|
| id | T-013 |
| title | Embed the Builder review |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Inspect a proposed change and its recorded Builder intake inside an assistant, then return a correction from the relevant step. |
| change_intent | Make the same Multiverse review available through tools and as an embedded view. |
| change_class | `product_reprice` |
| re_entry_point | [Towards self-hosting](../../../specification/GOALS.md#towards-self-hosting) and [authoring by conversation](../../../specification/PRODUCT.md#authoring-by-conversation) |
| affected_boundary | [Review](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) and [recorded intake](../../../specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim wrote “i just realised if our builder was a microfronted + mcp interface” and “i coudl embed the capabiity”. |
| triaged_at | 2026-12-22T15:40:06+11:00 |
| created_at | 2026-12-22T15:40:06+11:00 |
| updated_at | 2026-12-22T17:42:15+11:00 |

The Executive assigned the local successor on `2e0f72e256b90c509e83ecd25327d8f2187dfaeb` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). This direct grant covers Multiverse only. Managed execution stays `drafted`. Use the [exact request and evidence](../../../examples/embedding/SOURCES.md) from the [frozen predecessor](T-012-conversation-to-next-multiverse.md#seed-and-handoff). Preserve both versions for comparison.

## Requirement

**Constraint · target_truth.** Start with the same proposal in the standalone viewer, an MCP tools client and an assistant that supports an embedded view. Inspect a step, its source and the evidence of intake. Return a correction to the host on request. Prepare a changed revision without changing the earlier one. Keep the owner’s unanswered questions open.

**superseded_truth.** The predecessor required opening a separate review page to inspect the flow visually. Retain that route and add the embedded view. STDO Builder remains a separate application.

## Interaction and ownership

The operator chooses the review and any receipt and ticket files. The host owns the conversation and decides whether to display the [MCP App](https://modelcontextprotocol.io/extensions/apps/overview). Multiverse supplies the [same review and sources](../../../build_tenants/main/design/DESIGN.md#embedded-review) in either mode. The Executive prepares revisions. Only the responsible owner may make a decision. This interface offers no live Builder operation.

## Local use checklist

These are local technical checks. Jim’s review remains open.

- [x] Recreate the predecessor output from the original brief. Compare all five steps, eight source references, four checks and the unanswered host question with the successor.
- [x] Use the tools with and without a view. In the reference host select a step, inspect the evidence and return one correction deliberately. Repeat on a different subject. Check keyboard access, narrow screens and a fresh session.
- [x] Match the recorded ticket to the exact review. Remove or alter the evidence and try another revision. Withhold the match in each case. Check for unintended writes or contact with an external service.
- [x] Repeat from the packaged successor. Keep the standalone review and earlier kit usable. Record differences, failed checks and the steps that still require a person.

- **evaluation_criteria** · Reconcile the checklist against the [seed proposal](../../../examples/embedding/ticket.md).
- **proof_surface** · [MCP checks](../../../build_tenants/main/tests/executive-mcp.mjs), [host checks](../../../build_tenants/main/tests/executive-embed.mjs), both kits and the retained evidence.
- **closure_law** · Return the candidate and comparison to Jim for evaluation.
- **non_closure_conditions** · Lost identity, an inferred owner answer, a mismatched receipt or an unexpected effect keeps the affected claim open. Local use leaves provider qualification, formal acceptance, release and deployment undecided.

## Predecessor observations

A fresh assistant session used only the predecessor’s guide, CLI and request. It checked all nine kit files and recovered the request, identity, five steps, eight references, checks and open host decision. Without the receipt, submission stayed unknown. The Executive also checked the original page in Chromium and WebKit. Both showed the same five steps and digest. The copied correction named the selected step. The review stayed unchanged on altered input and the probes recorded no writes. These checks cover the predecessor.

A [clean offline rebuild](../../../examples/embedding/SOURCES.md#reproduce-the-predecessor) from the published seed reproduced every kit and review file. It matched the exact ticket and receipt and refused an altered ticket and a missing receipt.

Two local packs of `multiverse-seed.zip` produced SHA-256 `f4178991781d55d142f09717ccbfaea0dd3a2bb39f5f270b0769144621efce79`. A fresh extraction preserved the manifest and all nine files. With an empty environment the extracted commands recreated the original review directory byte for byte, resumed it and verified the recorded ticket offline. The archive includes getting-started instructions and dependency notices outside the kit.

## Successor observations

Build `e7b210e1eef4` adds an embedded view and five local MCP tools. The original standalone proposal and exact ticket text are unchanged. The integrated suite passed 214 Node checks, one server check and 164 Chromium checks with no skips. The disconnected preview served the same bytes. An earlier dark playback contrast check remains inconclusive.

Two packs matched across all 16 files. Manifest SHA-256 `bd9f6ff26bd49285fb7b1e637be5dcdf7eb7b4058844dc04a0a2a8615a87a6c6`. Two copies of `multiverse-dogfood.zip` matched SHA-256 `15d7a4c55124f403a3b6a8ad993386fa4002f215a4c8ae8df3f4cb4af816211f`. A fresh extraction recreated the same review and verified the recorded receipt offline.

An SDK client connected to the extracted kit over stdio. It read the complete original packet and eight references without a view, then obtained the exact display resource with Apps enabled. An early check exposed reuse of revision 1 after reopening revision 2. The packaged fix refused that reuse in a fresh process and accepted revision 3. Only revision 1 retained the ticket. Missing and altered records could not establish a match.

The Executive’s separate local SDK AppBridge check used the final kit over stdio in Chromium and WebKit. A selected correction produced revision 2 without a receipt. Reopening revision 1 recovered its own receipt. A host without handback support offered the copy route. The Apps, tools-only and unsupported HTML modes agreed on all eight sources, corrections and a fresh library example.

Both subjects worked through the served reference host and standalone page on wide Chromium and phone-sized WebKit. These checks and the 320 and 1344 px keyboard probes found no site storage writes. Offline host tests recorded no external requests. GET and POST to the old handoff route returned 404. The operator still chooses what to share and must export any correction to keep it after disconnect. No external assistant account, live delivery or owner decision was exercised.

A clean export of published successor `992e60187da6cfc0466da0c0e10db97bd7525d5e` initially lacked a cached dependency. With a populated private cache, `npm ci --offline --no-fund --no-audit` and `npm run successor` reproduced all 16 files byte for byte. The tracked Method and Builder bindings stayed intact.

**Narrow-screen correction.** WebKit made the reference host 377 px wide at viewport widths of 320–375 px. The review selector now keeps its focus without horizontal page scrolling. The Executive checked 28 widths from 320 to 1370 px per subject in both Chromium and WebKit. At 320 px both subjects returned corrections with separate evidence and no storage writes. Only `embed.html` and its manifest changed. The standalone page and embedded review resource kept their identities.

**Candidate for local review.** All 379 checks passed again without skips. Two 16-file packs matched manifest SHA-256 `8583ce935ba164fa49334c42a0ff255d425d78a603bdec2b8ff5420a55e32037`. Use `multiverse-candidate.zip` with SHA-256 `01661831b70f0781b93b4e771d4e522cf05b4682b6b924c74a163a674cc88d03`. A fresh extraction reproduced the original proposal and verified its receipt. The stdio checks recovered all eight sources, refused the conflicting revision after restart and accepted revision 3 without carrying the earlier receipt forward.

## Historical intake

[The T-012 finding](T-012-conversation-to-next-multiverse.md#bug-items) qualifies the earlier receipt checks. A matching [saved pair](../../../examples/embedding/SOURCES.md#what-came-from-where) shows consistency with the reviewed proposal. It cannot establish who recorded the ticket, whether Builder received it or what the board holds today. Check the [tool description](../../../build_tenants/main/design/MCP.md#who-chooses-the-subject), `multiverse_builder_status` and displayed wording together against [REQ-BUILD-002](../../../specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work). Return evidence to T-012.
