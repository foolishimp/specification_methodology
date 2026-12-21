# Interaction guarantees

## REQ-UX-001 Keep both views consistent

- **Status** Active
- **Category** Constraint / Guarantee

Opening an algorithm from a process in App Builder must reveal the same identified model revision in World Builder and a return path to the selected step. Show confirmed changes consistently wherever the changed record is used. Consumers pinned to an earlier revision retain it and can inspect the difference. Distinguish local navigation, unsaved drafts, pending actions and confirmed records. Only an admitted typed action on the owning contract can change a record. Missing authority, a stale revision, an invalid payload or an absent action must leave it unchanged and explain the next available step.

When a shared operation is reached through more than one hierarchy, keep the current path visible. Explain whether a proposed edit changes this view, a use of the operation or its published source. Show affected consumers before an authorised change. Restoring focus after navigation must not reissue a consequential command.

## REQ-UX-002 Recover interrupted actions

- **Status** Active
- **Category** Constraint / Guarantee

For every consequential action show the subject and the action's identity. Distinguish confirmed completion, confirmed absence of effect and unknown completion. Correlate late results to the original request. On interruption or an ambiguous result, restore the pending item and consult the owner before retrying or starting dependent work. If ownership cannot be established, keep the action unresolved. Never substitute an optimistic local result for that observation.

## REQ-UX-003 Operate without a pointer

- **Status** Active
- **Category** Capability

Every action, including connecting steps, inspecting evidence, comparing runs and responding to STDO Builder, must work from the keyboard. Provide a structured reading order and a list equivalent for spatial flows. Give controls accessible names and visible focus. Announce changes and blocking reasons in text, move focus predictably on navigation and restore it on return. Use WCAG AA contrast and never use colour alone to convey state.

## REQ-UX-004 Prove interaction behaviour

- **Status** Active
- **Category** Verification

For both surfaces, replay representative successful, refused, interrupted, resumed and superseded interactions from the declared initial state. Check the final view state and the complete ordered commands, including the absence of a command on refusal. Supply time, identities and responses as inputs. Demonstrate keyboard completion, focus recovery and source traceability for the [trade scenarios](TRADE.md). Independent evaluation of design and behaviour remains separate from these examples.
