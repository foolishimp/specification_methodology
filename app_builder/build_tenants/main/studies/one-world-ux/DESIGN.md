# Consistent controls in Play

Jim's 27 December UX pass covers the playable [T-036](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md) study at 4d3ca0baa. The [UX requirements](../../../../specification/requirements/UX.md) and [interaction checks](../../../../contracts/ux/REVIEW.md) apply to the G7 and static Builder routes exercised here. Keep the [frozen design](../one-world-play/DESIGN.md), commands, answers, exercise boundary and disclosure rules. No changes to Product meaning, other clients or world models.

## What should become easier

The old 1280 × 800 view spent most of the first screen on repeated labels and control rows. The decision inputs fell below the map. A separate hard-coded palette lost the Product's theme choice. A player should be able to identify the time being controlled, the current reader, what the decision could use and where Back will take them.

* Introduce the two local clocks together. Until a prediction or explicit skip, withhold all results, even from the accessibility tree. Keep the task and private note together afterwards.
* Put shared actions in the header and the playback target beside the time controls. A second visit uses the same controls as the first. Show the active letter and both link modes when comparing. Explain that a pin protects against changes from the other visit.
* Keep reader, trial and policy together. Keep the view switch, camera, zoom and Back in stable positions. A pane owns its settings. Show the event and decision inputs beside a wide map or directly below a narrow one. Keep source identities and the full ordered record reachable. Mark exact time, causal links, selection and uncertainty in both palettes.
* Use the existing theme component, native form fields, keyboard-operable event marks and dismissible dialogs. Use a single DOM order across widths. Keep code, icons and font local.

## State, messages and effects

```mermaid
flowchart LR
  User -->|predict or skip| Study
  User -->|seek, split, mode, select, follow, Back| Study
  Study -->|permitted answer and visit| Projection
  Projection -->|matched scene| View
  View -->|intent and visit id| Study
  Study -->|place references| Layout
  Layout -->|paused until explicit reopen| Study
  Theme -->|palette only| View
```

The existing study owns navigation, reader, permissions, grant lifetime and simulation. The UI owns draft notes, dialogs, playback timer, focus return, display preference and local files. The presentation reads only a current result. An isolated worker receives permitted input and a token. Discard mismatched replies and immediately hide results when access is absent. The two palettes share one component tree. No change to storage keys or downloaded record fields.

## Checks planned before implementation

Exercise prediction, skip, both themes, keyboard and pointer, contrasting outcomes, independent time and subject, catch-up, producer/part return, text and cameras, role limits, Builder without a clock, isolated projections, freshness, paused restore, file round-trip and refused storage. Check responsive bounds, contrast and reduced motion. Recheck the baseline in a disposable copy. Keep scripted evidence separate from an uncoached trial and owner acceptance.
