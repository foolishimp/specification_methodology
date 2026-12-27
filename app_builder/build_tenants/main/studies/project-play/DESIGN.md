# Follow the selected item and return

This is the next local [T-036](../../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md) experiment under installed STDO 3.3.5. The question is whether one selection rule works across a simulated event and published model references. Preserve [project entry](../../../../specification/PRODUCT.md#multiverse-projects), [one world, many views](../../../../specification/PRODUCT.md#one-world-many-views), the [interaction checks](../../../../contracts/ux/REVIEW.md) and the [PoC return](../../../../contracts/POC.md#returning-computational-patterns). Independent assessment of this design and the player experience is open.

## Observe before changing the program

At `4d3ca0baa` in the [Play study](../one-world-play/model.mjs), choose the record at 17:32. Selecting `P.in` then Follow producer jumps to `R@3` via `start`. Back lands on `start`. Both are defects. Selecting `start` itself has a valid producer, and Back should return there. Keep that positive case. An owner relationship alone supplies no producer. A prediction is part of the blind test and has no role in project navigation.

## Induce an operation

Use [filter, map, fold, Choice, Sequence and Return](../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md). A finite answer supplies named outgoing references. For a selected item s, keep only permitted links from s, group identical references without changing order and offer the remaining choices. Zero gives a visible gap. One permits an explicit follow. Several require an explicit choice. Recompute against the current read before moving. Reject expired choices even when another read has the same text. Preserve distinct paths to equal-looking targets. A first-match search fails on two different links. Guessing from an actor, timestamp or nearby event fails on P&L.

The formal candidate in `candidate/` accepts typed data and returns a decision. It imports no study, browser, clock or application code. Only the consumer knows what counts as a permitted link. G7 maps a producer relation supported by the selected event to its result root, then follows declared system edges. A catalogue link names an exact published item, with its own meaning and revision. It confers no producer, execution or approval semantics. A missing endpoint, a cycle or an unsupported path cannot silently select another item. For n outgoing observations the operation makes one ordered scan, retaining at most n distinct references. Bound this claim to the decision, excluding graph acquisition and rendering.

## Compose the next experiment

```mermaid
flowchart LR
  Project -->|explicit open or run| Reader
  Reader -->|permitted answer| Adapter
  Adapter -->|selection and references| Choice
  Choice -->|current explicit selection| Visits
  Visits -->|question and place| Reader
  Visits -->|local Back| View
```

Use the frozen compiler, simulation, permissioned read, system inspection and visit reducer through the existing [scratch stage](../one-world-play/stage.mjs). The new app owns project choice, display and the operation binding. The two fixtures are the pinned build-chain project and G7 simulation inputs. Open neither by default. Only Run may create a G7 history. A project change discards the old session. The only browser persistence is the existing theme preference. No pairing, live data, network, file import or build command.

One accepted inspection moves once in its own pane. Reuse visit history for Back, including path, focus and camera. Show the source identity and links, expose gaps in text, use the same native buttons for keyboard and pointer, and restore focus on return. Keep private panes independent in this slice. Preserve the separate [full Play controls and trial](../one-world-ux/README.md) for comparison.

## Checks before any wider use

Compare baseline and candidate at identical times and roles. For an unmatched item require no movement or extra Back entry. Exercise multiple choices in both orders, old answers and expired permissions, a real Builder link, a second view and return after a nested path. Replay the same inputs and compare decisions, places and the ordered command log. Assert that inspecting, returning and switching views never runs a simulation. Include keyboard focus, dark and light, narrow layout and offline checks. Retain the original pin and record any withheld claims. A successful local comparison supports only further experiment.
