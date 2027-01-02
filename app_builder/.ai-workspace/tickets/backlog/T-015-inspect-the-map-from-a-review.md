# T-015 Inspect the map from a review

| Field | Value |
|---|---|
| id | T-015 |
| title | Inspect the map from a review |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Follow the evidence for a proposal step and return to correct that same step. |
| change_intent | Bring the existing world model canvas into the shared standalone and embedded review. |
| change_class | `requirement_reprice` |
| re_entry_point | [One canvas for both workspaces](../../../specification/PRODUCT.md#one-canvas-for-both-workspaces) |
| affected_boundary | [Consistent views](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) and [keyboard operation](../../../specification/requirements/UX.md#req-ux-003-operate-without-a-pointer) |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| intake_source | Jim asked to “focus on the core world model canvas and navigation” and observed “i coudl embed the capabiity”. |
| triaged_at | 2026-12-22T16:00:55+11:00 |
| created_at | 2026-12-22T16:00:55+11:00 |
| updated_at | 2026-12-22T17:42:15+11:00 |

The Executive assigned this local increment on `cb3709dccdf3ce362ee7287aad7ae053f810cb12` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). Managed execution stays `drafted`. Owner judgement remains open.

## Requirement

**Constraint · target_truth.** From the whole proposal or a selected step, open its map. Follow a named connection into the exact source revision and inspect its evidence. Use Back, close the map and return a correction on the originating step. Carry the same behaviour into the embedded review.

**superseded_truth.** The [earlier review](T-013-embed-the-builder-review.md) shows a flow and selected sources. Let people explore the surrounding relationships in the supplied models without opening a library or changing the proposal.

## Local proof

- **evaluation_criteria** · In each view open a step, cross a model boundary, inspect evidence and return by keyboard. Check exact item, focus and feedback scope. Repeat on a narrow screen and a second subject. Show an absent source as unavailable.
- **proof_surface** · [Map design](../../../build_tenants/main/design/REVIEW_MAP.md) and [browser checks](../../../build_tenants/main/tests/executive-review-map.mjs).
- **closure_law** · Return a scoped demonstration with the original proposal unchanged, including its selected step and revision. Preserve the [history work](T-014-resume-a-proposal-after-restart.md) across the visit.
- **non_closure_conditions** · A substituted source, broken return, retargeted correction, unexpected write, import or work request leaves the relevant check open. This proof cannot settle external provider compatibility or release.

## Local observations

The five map checks passed alongside 28 review, host and Projects checks in a private build. In WebKit, closing by pointer initially lost focus. Releasing the modal before restoring focus returned to **Open map** at 320, 375, 970 and 1344 pixels. Back returned to the same connection.

In Chromium and WebKit the Executive followed two links in a fresh museum loan example and retraced them. Both items called *Permission* retained their identities. An absent link stayed unavailable. A proposal without steps also opened. Feedback still addressed the original selection.

The [integrated candidate](T-014-resume-a-proposal-after-restart.md#candidate-for-review) repeated these checks in both browsers. The path from map to source, Back and Close restored focus. Private unshared text stayed out of the download. A shared note led to one proposed revision. External host and manual accessibility evaluation remain open.

## Return from the interaction map

In the [revision 4 walkthrough](../../../examples/self-evolution/SOURCES.md#revision-4), Chromium and WebKit opened **One intention, three routes**, followed both the candidate and adjustment to **What must match?**, inspected the stale target and returned with **Back**. Both reopened all four revisions and played nine proposal steps and four oil steps.

From the same starting selection, pointer, Enter and MCP `multiverse_step` followed by `multiverse_export` produced byte-identical exports of the [whole project](T-016-keep-applications-in-one-project.md#five-applications) within each case. Chromium reached **Compare the two versions** with three sources. WebKit reached **Review the record** in Oil and power with two. These observations cover selection and inspection. Conversation interpretation, queue execution and authorised effects remain open.
