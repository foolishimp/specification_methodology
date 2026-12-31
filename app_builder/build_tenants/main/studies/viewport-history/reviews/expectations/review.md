# T-040 Reviewer expectations, recorded before candidate exposure

**Basis.** Jim's 29 December instruction, the experiment brief, and REQ-UX-001 to 004 as representative obligations. I have seen no candidate, prior judgment or Worker summary. Same-family independence is undeclared, so it defaults to not independent for semantic judgment.

## Intended positives

1. One personal HUD holds 1–4 simultaneous native canvas panes in nested horizontal and vertical splits. Dragging a border bar resizes the adjacent panes.
2. Panes are independent instances. Each keeps its own Back, camera, representation, visible selection and overlay, plus local case/time where available.
3. History captures whole instanced workspaces automatically and by category, on meaningful actions. One drag or zoom burst yields one event. No Save prompt appears.
4. Returning to an older layout appends an event. Subsequent events survive.
5. Any history entry or the current workspace can be pinned without a label, named later, unpinned and recalled.
6. History and pins survive reload and reopen offline.
7. Personal observation is visibly distinct from changing a model or invoking a command. Layout actions emit no command and change no record.
8. A comparison with the T-039 single canvas and earlier A/B Play is stated and evidenced.

## Specific falsifiers

- A fifth pane opens, or panes mirror each other: pan, selection or Back in one moves another.
- Only one split direction works, nesting fails, or the border is not draggable.
- Recall restores geometry only, silently losing any pane's camera, representation, selection, overlay, Back or case/time.
- Recall truncates, reorders or rewrites later history.
- A burst produces many events or none, or history is uncategorised.
- Pinning demands a label or modal, naming alters the captured state, or unpinning deletes the history entry.
- Reload loses history or pins, or reopen needs the network.
- Resize, recall, pin or focus restoration issues a command, changes a model revision, alters Play inputs or results, or restores a permission.
- Tests assert on mocks, seeded history or element presence instead of restored per-pane state and the ordered command log. Absence of a command goes unchecked.
- The comparison rests on assertion without reproduced observation.

## Limits

- Scope is a single user, a local browser, fixed local data and a PoC only.
- A pass establishes no publication, external-system behaviour, production code, qualified UX, formal adoption, multi-user isolation or STDO 4.0 conformance.
- "Where available" means absent local case/time must be disclosed. Disclosed absence is not a failure.
- Keyboard, no-motion and text-view parity are representative obligations. I record gaps there as evidence-bound residuals unless the candidate claims them.
- Linked-pane follow semantics, Share view and sidecar behaviour are outside this claim.
- I assess the exact stabilised candidate identity, never a mutable tree. I make no repair, priority, disposition or next-action choice.
- Unsupported cause, blast radius or repair risk is recorded as uncertainty.
- Any material change of candidate, basis, evidence population or scope invalidates these expectations.
