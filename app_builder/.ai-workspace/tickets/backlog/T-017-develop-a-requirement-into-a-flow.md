# T-017 Develop a requirement into a flow

| Field | Value |
|---|---|
| id | T-017 |
| title | Develop a requirement into a flow |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Start an application from a request and develop a proposed human and programmatic flow with the Executive. |
| change_intent | Compare structural revisions of a proposal in an existing project, preserving the original request and decisions. |
| change_class | `requirement_reprice` |
| re_entry_point | [REQ-FLOW-001](../../../specification/requirements/APPLICATION.md#req-flow-001-define-an-application) |
| affected_boundary | [Authoring by conversation](../../../specification/PRODUCT.md#authoring-by-conversation) and [project history](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim described “the additional composing of world models into an app” with computation “both human and programmatic” and said “primary interaction is i have it with you”. |
| triaged_at | 2026-12-22T16:43:50+11:00 |
| created_at | 2026-12-22T16:43:50+11:00 |
| updated_at | 2026-12-22T17:42:15+11:00 |

The Executive assigned this direct local increment alongside [T-016](T-016-keep-applications-in-one-project.md) under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). Managed execution stays `drafted`. Jim retains judgement.

## Requirement

**Constraint · target_truth.** Save an application with the person’s request and no steps. Ask the Executive to propose a flow using the same application identity and available source revisions. Compare who would do what, in which order, with what evidence. Keep the original request, unanswered questions and other applications intact. Show additions and proposed withdrawals of constraints and checks. Preserve the earlier obligations in history.

**superseded_truth.** The prior correction can change one action or the proposal text. A structural revision can also add, remove, move or reassign steps and change the sources they cite. The revision remains a proposal.

## Local proof

- **evaluation_criteria** · Add a fourth application to the example project. Reopen its initial requirement. Propose a mixed flow, then revise it. Check the changes and exact source pins. Reopen all generations and compare the three earlier applications.
- **proof_surface** · [Develop a flow](../../../build_tenants/main/design/ONE_PROJECT.md#develop-a-flow), real MCP and command line results, and **Changes** in the shared review.
- **closure_law** · Demonstrate the returned flow, its predecessor and outstanding questions across a fresh session. Leave owner decisions open.
- **non_closure_conditions** · Refuse a stale parent, altered original request, lost question or unsupported citation without damaging the project. A displayed flow proves no execution, acceptance or approval.

## Construction evidence

Two local MCP clients reproduced [the fourth application](../../../examples/one-project/SOURCES.md#develop-the-fourth-application) over stdio. The original request had no steps. The second review added five and retained the adoption question. Export selected **Compare both versions**. The three other histories and the separately added world model matched their inputs.

In a separate trial, two steps moved and one changed owner. Changed sources and earlier checks stayed visible. A wrong identity, altered request, omitted question, reused revision and bad citation each failed. The [comparison tests](../../../build_tenants/main/tests/executive-view.mjs) initially found no step rows. They passed in a private build at 1180 px in light mode and 320 px in dark mode. The WebKit check allowed only local files because its offline setting blocked the page itself. The trial leaves the example on revision 2.

In the [extracted candidate](T-016-keep-applications-in-one-project.md#candidate-for-review), `create` then `revise` on the command line agreed with the corresponding MCP tools. Selecting `replay` matched the exported project. Chromium and WebKit both showed the transition from zero steps to five and all the cited sources. The standalone page SHA-256 is `ce62044831b2cd283e53882a2488376d481b018f1b9fa74eb873906694ea5bad`. Its [walkthrough](../../../build_tenants/main/FLOWS.md#from-a-request-to-a-proposed-flow) leaves the upgrade decision to Jim.

## The fifth application

The [working kit](T-016-keep-applications-in-one-project.md#five-applications) used MCP to create `self-evolution` and revise it three times. Each revision after the first records the preceding review ID as its parent. The files preserve Jim’s words separately from the Executive’s interpretation.

| Revision and input | Jim’s request or feedback | Review ID |
|---|---|---|
| [1 · Request](../../../examples/self-evolution/request.json) | “to safely play and learn, that means i cant break anything, i can saftely do all kinds of things” | `72541618b01709cd664e111821ce96debba714c84833c0276e31fa2551df40d9` |
| [2 · Events](../../../examples/self-evolution/events.json) | “event sourcing is fundamental approved” and “but it is part of the self evolution we can map this out within multiverse” | `83423df32b84932d3cfe6d76ebc4a12651d0ee5e9369cbdc52af1f135294ab20` |
| [3 · Assurance](../../../examples/self-evolution/lean.json) | “i wanted world model lean representations as the ultimate assurance and the underlying source code” and “this should making hacking even more difficult” | `6bd2111db806631cdc944a7d0d9184649bc5d7ee8edcf9827a70b5fd75e59eb1` |
| [4 · Interaction](../../../examples/self-evolution/interaction.json) | “ux method -> ux interaction calculus as you suggested above” | `83998f53ef068177618046691f9542d3f32fcf044056723164aa20208413e60e` |

The request grew from zero steps to six, eight and nine. Earlier questions stayed open. [T-012](T-012-conversation-to-next-multiverse.md#self-evolution-through-the-working-kit) records the decision and the four work packages.
