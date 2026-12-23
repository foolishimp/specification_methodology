# T-012 Conversation to next Multiverse

| Field | Value |
|---|---|
| id | T-012 |
| title | Conversation to next Multiverse |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Use one stable Multiverse to help construct and check its successor. |
| change_intent | Let Jim shape the application in conversation and inspect what the Executive understood before a change crosses into delivery. |
| change_class | `goal_reprice` |
| re_entry_point | [Towards self-hosting](../../../specification/GOALS.md#towards-self-hosting) |
| affected_boundary | [Authoring by conversation](../../../specification/PRODUCT.md#authoring-by-conversation), [review](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) and [readback](../../../specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked to use the conversation as the primary interaction, with “human interaction -> (stable muliverse poc) -> ( building next multiverse )”. |
| triaged_at | 2026-12-22T15:26:16+11:00 |
| created_at | 2026-12-22T15:26:16+11:00 |
| updated_at | 2026-12-23T12:16:19+11:00 |

The Executive assigned the local proof on `e607e139e03b7cde8c4ee23d601a453ac47ffc55` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) and [Product Definition](../../../stdo_app_builder.json) on installed Method 3.3.3. Writers share a host. Managed execution remains `drafted`. Jim retains owner decisions. [Phase 1](T-001-build-the-phase-1-multiverse-prototype.md) and its open checks keep their own scope.

## Requirement

**Constraint · target_truth.** In chat, describe a need and correct the Executive’s interpretation. Use Multiverse to inspect each revision, try the proposed flow and trace an improvement to feedback. Use the frozen predecessor’s output to request the change, then demonstrate it in a separate successor.

**superseded_truth.** The earlier [construction and simulation](T-011-separate-construction-and-simulation.md) examples start from supplied designs. Keep those entry points. Add a way to start with a person’s words.

Jim wants to keep working through his existing assistant. Reuse its conversation, delegation and coordination tools. Open Multiverse from the host or select a step in Multiverse and return a scoped question to the host. Neither direction transfers decision rights.

Jim’s words for the successor were “i just realised if our builder was a microfronted + mcp interface” and “i coudl embed the capabiity”. Use the **frozen seed** to propose an embeddable Multiverse review of the Builder request. Implement that interface only in the successor. Leave STDO Builder itself unchanged.

## Candidate design and interaction

1. The Executive acts as `human_proxy`. Make the request, interpretation, people, programs, evidence, open questions and checks separately visible in the [review](../../../build_tenants/main/design/EXECUTIVE.md). Revisit a step and return feedback with its revision. A correction creates a successor with a link to the earlier review. Leave owner choices unresolved until answered by their owner.
2. Freeze a reproducible standalone local kit. Use that kit to prepare one proposed improvement to Multiverse. Inspect the exact words and digest. Under separate authority, [rehearse intake](../../../build_tenants/main/design/DESIGN.md#conversation-and-successor-review) once in a clean, private Multiverse checkout with the installed standalone STDO Builder. Preserve evidence of the observed backlog entry. On a lost reply check the original target. Never retry a write to resolve uncertainty.
3. Return the proposal and receipt. Under the direct development grant implement one change in a separate candidate. Compare both kits on the same input, show a changed result and a preserved behaviour, record manual steps and return the comparison to Jim. Use that candidate again only by explicit selection.

## Evidence and decisions

- **evaluation_criteria** · Follow Jim’s words to a review, a correction and a checkable proposal. Exercise a different subject with the same tools. Reject a changed review or wrong target. Give a fresh session only the frozen kit and private project records. Recover the exact revision, result, evidence, actual decisions, open questions and receipt without chat history or another ticket.
- **proof_surface** · [Interaction evidence](../../../contracts/ux/REVIEW.md#required-design-evidence), [adapter controls](../../../build_tenants/main/tests/executive-builder.test.ts), kit identities, review files, exact proposal, ticket readback and before-and-after observations.
- **closure_law** · Account for each observed difference against the proposal and obtain the required evaluations and Jim’s decision on the specific successor.
- **non_closure_conditions** · A preview, simulated receipt, backlog entry or successful build alone leaves the loop open. A lost predecessor, ambiguous write or invented decision blocks the affected claim. No managed run, Builder answer, publication, release or acceptance follows from the rehearsal.

## Seed and handoff

Keep the assistant’s brief outside the [standalone kit](../../../build_tenants/main/code/executive/README.md). From that kit create the review in a new private directory. Read back the source request, selected evidence, open decisions and exact proposal before considering intake.

```sh
node proxy.mjs create --starter chain --brief "$work/embed-review.json" --out "$lab/request"
node proxy.mjs verify --starter chain --packet "$lab/request" --expect "$review"
node proxy.mjs resume --packet "$lab/request" --expect "$review"
node builder.mjs preview "$lab/request"
```

For a separately authorised rehearsal use a new `mktemp -d /tmp/mv-boot-XXXXXXXX` folder. In its `app_builder` subdirectory initialise a standalone Git repository on `main` with no remote. Copy only the selected Multiverse sources and verified local Method and Builder bindings. Omit ignored files and prior Builder state. Record a clean commit. Keep the review and receipts outside this checkout.

Use the verified installation and Node 24. Pass the reviewed proposal digest once to `node builder.mjs rehearse "$lab/request" "$checkout" "$digest"`. Retain its JSON response. Use `node builder.mjs status "$lab/request" "$checkout"` for any later readback. Keep the original folder and its attempt record even if the response is missing. With the retained review, receipt and ticket, `node builder.mjs verify REVIEW.json RECEIPT.json TICKET.md` checks consistency offline. It cannot establish authorship or the current board state.

## Local evidence · 22 December 2026

The Executive reported 370 passing checks and two matching kit builds. The six disconnected adapter checks include substitute Git and Builder operations for lost replies and recovery without a second write. The following observation used the installed standalone Builder and the working Method binding in a separate local checkout.

| Subject | Observed identity |
|---|---|
| Seed build and manifest SHA-256 | `535c57fd6e5d` · `b737da659669c46ce9fd637e1a538bff2d4b4d839bbbe7849103753d4e3c8ff8` |
| Review of the proposed embedded interface, revision 1 | `7d5083238f73aab4d0a64aa5195813a892088b46551e3a675764fc6056ca8b8e` |
| Private Multiverse checkout and standalone Builder | `7f83b9306c09329ead20231b417cb56c25136aee` · `3.3.3-dev.w52b.g771c83dda8` |
| Exact proposal and observed ticket SHA-256 | `fff99ee96d9148e74dcdf1b8baa2d10e3b9911dcf761a8b51a73e4b7381cb6b8` |
| Receipt SHA-256 | `e7dd7c1e247b7dc9f1c3539bb2aed2f07c760347bc60232b509fc8b2b9692c9e` |

The Executive supplied the interpretation. The frozen kit constructed the review and ticket words. Builder recorded one backlog ticket, `261222-153654-092f-proposal-review-a-multiverse`. A fresh process read the original board and returned the identical receipt. A separate process with an empty environment verified the retained copies. No work started. The proposed integration, choice of live host, successor comparison and owner judgement remain open.

## Self-evolution through the working kit

Jim approved [event sourcing for Multiverse](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse). The [fifth application](../../../examples/self-evolution/SOURCES.md#explore-the-proposal) models how to challenge a change before implementation. The team saved two design checkpoints using the existing kit. No new build or Builder request followed.

| Checkpoint | Local commit | Published Multiverse commit |
|---|---|---|
| [Revisions 1–3](../../../examples/self-evolution/SOURCES.md#revisions-1-to-3) | `9bcf922fdbf7096bc662a17c86d93c25b08ad94e` | `a5f24af5c125160b4d591b67d7d606a94cffb659` |
| [Revision 4](../../../examples/self-evolution/SOURCES.md#revision-4) | `c37033ab43825209fc321ad9b446cee96257f061` | `c5a7f6e76222034a78dd588f0f530c7e9af6ee07` |

The four open decisions concern [what a player can change](T-018-explore-a-layered-canvas.md), [which events and permissions support a branch](T-019-rebuild-and-branch-from-events.md), [what Lean can establish and what needs outside evidence](T-020-check-executable-world-rules.md), and [when the user must choose an action](T-021-compose-contextual-actions.md). Jim retains those decisions. The [review history](T-017-develop-a-requirement-into-a-flow.md#the-fifth-application) records proposals. Implementation, red-team challenge and acceptance remain open.

Jim’s “ok accepted checkin and push” and “everything should go up that is multiverse dont lose history if reasonable” continue to cover scoped Multiverse commits and history-preserving publication to `origin/codex/multiverse-t-001` only. Leave the separate migration and unrelated work untouched. This authority grants no release or deployment.

## Conversation and canvas

**23 December 2026.** The local [embedded review](T-013-embed-the-builder-review.md), [Trace](T-022-trace-a-review-without-effects.md) and [navigation log](T-023-share-a-navigation-log.md) support inspection and deliberate sharing. [T-024](T-024-multiverse-sidecar.md) carries the next interaction trial. Max holds the conversation while Multiverse displays evidence alongside it. Check that a reply remains tied to the shared selection as the modeller explores elsewhere. Live pairing and an unaided trial are outstanding.

The [T-008 binding checkpoint](T-008-trace-the-build-chain.md#binding-checkpoint) at `9deb75b61` matches the four workspace files pinned by the intake adapter. This establishes a reproducible local basis for B-006-F1. It supplies no new observation of the original Builder board. B-006-F2 stays open.

## Fable review 6

Claude Fable 5.2 reported B-006 in `B-006-independent-qa-review-6.md`, SHA-256 `3abc672dc0c9d1256574e3f24b7f1c8ba7bcd6973a45af61bb50b2990c4617f1`. Fable read source, records and Git history at local `6e2c56bc2ac21fe84e4be98e74a05e8bccb10294`, published `1fb0172ccd60198de6226ca99fa9d8dd416b8fcf`, and the working files at 17:03 Sydney on 22 December 2026. At `c37033ab4` Fable also rechecked the quoted text and tracked bindings. Fable ran no product checks and did not assess the new functionality. Fable owns the findings and severity. The Executive assigned priority and disposition here and in [T-008](T-008-trace-the-build-chain.md#bug-items) and [T-016](T-016-keep-applications-in-one-project.md#bug-items).

**Ungraded observations.** T-001 through T-017 stayed in backlog and independent evaluation remains open. Jim’s scoped publication authority is recorded above. Assess the path in the earlier B-001 publication separately for privacy, preserving the original report and history. The rehearsal stopped at intake. The team built [the successor](T-013-embed-the-builder-review.md) directly. Self-hosting remains open.

## Bug items

| ID | Source | Severity | Priority and reason | Cause and owner | State | Disposition and proof to return |
|---|---|---|---|---|---|---|
| B-006-F2 | [B-006 §F2](#fable-review-6) | S4 | First, before relying on intake claims. A saved ticket and receipt establish consistency with a review. The original board evidence is temporary. | Evidence retention and status wording · T-012 intake owner with [T-013](T-013-embed-the-builder-review.md#historical-intake) | open | Preserve the original intake evidence durably or record what is unavailable. Recheck after restart. Correct the public status and design so copies alone show historical consistency only. Return exact matching, missing and mismatched cases with no new request. |

## Design challenge before implementation

Jim’s earlier “i want to discuss this scope, and red team challenge it before implementing” prompted a further proposal. The Executive resumed that request on the [existing project](../../../examples/self-evolution/project.json) under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope) at local `127ca9c40117e379602815b2deae92da1f866194` with published project inputs at `6794bf648751e8701655d22deacf9378fe23b73b`. The [new file](../../../examples/self-evolution/challenge-project.json) preserves that input separately. The [reproduction record](../../../examples/self-evolution/SOURCES.md#reproduce-the-challenge) holds the exact identities and checks.

The Writers used native `stdo-work` on the shared host under the working Method 3.3.3. MV18-V drew [two routes](T-018-explore-a-layered-canvas.md#paper-study). MV19-E traced [replay](T-019-rebuild-and-branch-from-events.md#paper-study) and [the proof boundary](T-020-check-executable-world-rules.md#paper-study). MV21-D compared [six interactions](T-021-compose-contextual-actions.md#paper-study) and used the frozen kit to revise the proposal through local MCP. The Executive supplied the interpretation. Jim retains the decision to narrow the work, commission an experiment or stop. The studies leave implementation, verification and acceptance open. Managed execution stays `drafted`.

Jim’s subsequent “implement” authorised the bounded [T-022 Trace candidate and its checks](T-022-trace-a-review-without-effects.md#local-implementation). The broader decisions remain open.

### Peer challenge

MV-CHALLENGE was a same-family reading of two written studies. It found three gaps before implementation. The authors revised the studies. The peer did not assess the corrections or test a runtime.

| Original study SHA-256 | What could pass incorrectly | Revised check |
|---|---|---|
| [Interaction](../../../examples/self-evolution/interaction-study.md) · `7bb92cd0207e888390fc2aee3280b041e329d371b39d39ca64a551fe4cb54e53` | Both targets were already selected. | Start elsewhere. Verify selection before Inspect on every route. |
| [Replay](../../../examples/self-evolution/replay-study.md) · `c50addc17160dcff77d5144cef0c4e2cb30dc2cb16a0364a2d63035a827b1a21` | Two saves can have identical visits and different Kept items. A retry could escape before the first replay step. | Vary only Kept and check its order. Isolate replay before restoration or refuse entry. |
