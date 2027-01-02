# T-014 Resume a proposal after restart

| Field | Value |
|---|---|
| id | T-014 |
| title | Resume a proposal after restart |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Resume an exact correction and its alternatives with the Executive after an interruption. |
| change_intent | Carry one proposal’s history between the reference host, command line and an assistant using MCP. |
| change_class | `product_reprice` |
| re_entry_point | [Authoring by conversation](../../../specification/PRODUCT.md#authoring-by-conversation) |
| affected_boundary | [Proposal review](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build), [recorded intake](../../../specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) and [project history](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked “my machine rebooted -- recover where we were at” and later “im currently out, continue on - dont block”. The [complete input](../../../examples/continuation/brief.json) includes his request to use a stable Multiverse to build its successor. |
| triaged_at | 2026-12-22T15:57:05+11:00 |
| created_at | 2026-12-22T15:57:05+11:00 |
| updated_at | 2026-12-22T16:11:13+11:00 |

The Executive assigned the local increment on `cb3709dccdf3ce362ee7287aad7ae053f810cb12` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). Use the [preserved candidate](T-013-embed-the-builder-review.md#successor-observations) to prepare this change. Managed execution stays `drafted`. Jim retains judgement.

## Requirement

**Constraint · target_truth.** Start with feedback the modeller actually shared about the whole proposal or one step. Keep their exact note, its scope and the revision they saw. Let the Executive propose a change, compare it with the original and return to the original to try a second alternative. A suggestion leaves every earlier revision and open decision intact.

**superseded_truth.** T-013 can pass a note to the host and retain an exported revision with its immediate predecessor. Closing the session loses unexported work. Add a portable history for one proposal, with the selected correction, branches and evidence.

The [preserved candidate](../../../examples/continuation/SOURCES.md) prepared revision `5ed3f4e0d91cb871a8dcb824c1bf5f8fa5ac0431a868b7a0faf4326f2fc9c65f`. The Executive confirmed the same request and seven references through the command line and MCP. Two alternatives were available within the session. Chromium and WebKit lost a shared step note on reload. That host offered no history export.

## Local proof

1. Share a step correction. Inspect the proposed change and its source. Return to the original and try a whole-proposal correction. Compare the two paths without replacing either.
2. Explicitly export the history. Restart without the previous chat. Open the selected file in the reference host, through MCP and on the command line. Recover the same branch, correction, original request, alternatives and undecided questions.
3. Visit the original and each alternative. A recorded Builder receipt applies only to its exact proposal revision. An absent or changed record cannot establish intake. A broken history must leave existing work intact.
4. Repeat with both supplied subjects and an unfamiliar proposal. Check that ordinary review makes no disk writes. Only an explicit file operation may retain or restore work. No path through this proof submits work or answers a decision.

- **evaluation_criteria** · Compare identities, parent links, note text and scope, selected revision and receipt evidence before and after restart.
- **proof_surface** · [Predecessor input and reproduction](../../../examples/continuation/SOURCES.md), saved history, cross-host observations and checks of damaged and conflicting inputs.
- **closure_law** · Demonstrate the change against the predecessor and return the results for evaluation and Jim’s decision.
- **non_closure_conditions** · Lost feedback, silent retargeting, invented authority, a mismatched receipt or an unexpected effect keeps the affected claim open. Local checks do not settle provider qualification, wider project persistence or release.

## Local observations

The [history contract](../../../build_tenants/main/design/EXECUTIVE.md#resume-one-proposal) binds each correction to the exact revision and scope the person saw. The [MCP tools](../../../build_tenants/main/design/MCP.md#history-across-sessions) return the selected history in memory. Use **Download history** or an authorised file operation to keep it. A packet alone may omit earlier ancestors.

The Executive tried ten edits on each of five proposals, retaining eleven revisions per proposal. The subjects covered this restart request, the embedded review, oil, a museum loan and a request with no steps. Parent links, duplicate checks and readback held. A failed file input and a late response left the current work intact.

On the development host with SHA-256 `0c5ca58395cc2d5e7ca87eb0e064024ba6c9c9158cb56d5cc8188a5896f7ffd9`, WebKit exported a pending correction. The command line reopened it. An SDK client over stdio proposed a step change and a whole-proposal alternative. Chromium reopened and exported that history to a fresh process. Both directions preserved the same content. Neither alternative inherited the original receipt.

## Candidate for review

Build `39187383b1db` produced two identical kits of 16 files. The disconnected suite passed 224 Node and server checks and 173 Chromium checks with no skips. The [reference host](../../../build_tenants/main/FLOWS.md#resume-a-proposal-after-restart), packaged command line and real MCP stdio clients with and without a view preserved the pending words, selected step and both alternatives between Chromium and WebKit in both directions. Unshared text stayed out of the export. Only the exact original could show the earlier Builder receipt when supplied with its evidence.

The extracted kit reproduced the predecessor’s review and proposal bytes. The two alternatives kept their earlier identities and now survived export. In the separate oil example, A holds the batch and B isolates one disputed delivery. Both start from the same original. **Open file** restored B at step `adjust`. Reopening A, the original and B preserved the history.

A fresh assistant on the same host used only the kit and oil history, without the earlier chat. It recovered both actions, the selected step, absence of a pending draft, the source references and the open policy question. It kept shipment quantities separate from the application design and identified how to continue. This was a read-only trial.

| Local evidence | SHA-256 |
|---|---|
| Kit manifest | `56dd212a96fb77c099c1495305886f4d206743d3af5d8b4f23d9270d4f67de20` |
| oil-alternatives.json | `31b3b85f0744cd39c82b41d7ca351e3838666417069221348d4d12d64c2ff967` |
| multiverse-continuation.zip | `500f5bfae7afb9a1d53a186cd7176e0a0c4de0ec5a65211aef21302d41bc75de` |

This local exercise made no Builder submission or external account connection. Jim retains the choice of host and the decision on the proposal. Earlier automated contrast checks, including dark playback, were inconclusive. Manual accessibility review and independent assessment remain open.
