# Inspect a proposal on the map

[T-015](../../../.ai-workspace/tickets/backlog/T-015-inspect-the-map-from-a-review.md) applies the [shared canvas](../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) to the [review](EXECUTIVE.md). A modeller deciding whether to correct a step can follow its sources before replying.

## Enter and return

**Open map** opens a read-only dialog from the selected step. From the whole proposal it opens the proposal model. The map and the inspector show the same selected item. Follow **informed by** into a source and inspect its named relationships, assumptions and evidence. **Models** shows the supplied revisions. **List** gives a non-spatial route. On a narrow screen jump directly to **Details**.

**Back** retraces visits, restoring the view and originating control. Closing returns focus to **Open map**. **Give feedback** retains the original step or whole proposal, even after visiting another model.

## Boundary

`ReviewMap({review, step})` receives the verified review and a zero-based step index, or −1 for the whole proposal. Reuse the matching view from the proposal trail. Start a separate empty navigation trail. Resolve only the supplied project members and models by exact pin and item. An unavailable link stays visible with its reason. Missing support still withholds the affected conclusion.

Use Projects’ map, item list, read-only inspector and pure navigation. The dialog handles focus, size, pointer capture and local view changes. Ignore other messages. It has no library, imports, persistence, starter registry or host commands. Closing or switching revisions discards the temporary view. A visit cannot alter a pending correction, start work or share feedback.

## Proof

Run `node --test tests/executive-review-map.mjs` after building. Check the [standalone and embedded surfaces](../tests/executive-review-map.mjs) with keyboard navigation, exact source and return focus, an absent revision, unrelated inputs and explicit feedback. Check that the map causes no storage write, request or handback. External host evaluation and owner acceptance remain open.
