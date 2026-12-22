# Conversation to proposal

Under [T-012](../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) a modeller asks for a change in conversation. The assistant acting as `executive.human_proxy` writes a brief, shows its interpretation and returns a portable proposal. The human retains judgement. This is a candidate for [bootstrapping Multiverse](../../../specification/GOALS.md#epic--bootstrap-multiverse), [defining an application](../../../specification/requirements/APPLICATION.md#req-flow-001-define-an-application) and [reviewing an exact build](../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build).

## Contract

The assistant and browser use the [same types and projection](../code/executive/review.ts). The human's request stays verbatim. Interpretation, desired outcome, assumptions, unresolved questions, constraints, checks and the proposed change have separate fields. Each proposed step names a responsible role, an action, who performs it and any sources. People, programs and mixed work use one ordered plan. Empty source lists allow a request before any model exists.

A `Review` holds the brief, its predecessor identity, the cited models and an ordinary [Projects](DESIGN.md#projects-in-world-builder) model and project. Each step becomes an interpreted item. It connects to its exact evidence by model ID, revision and item ID. A relation to the next item leads to the intended outcome. The trail follows that reading order. It claims no execution. Keep the independent source revisions and any required supporting publications together. Refuse ambiguous revisions and unsupported references. Exclude unrelated publications. Scenario inputs and outputs stay in their own experiments.

A canonical typed projection gives the review its SHA-256 identity. Check supplied material by reconstructing that projection and comparing all fields. A digest can detect change against retained bytes. It cannot identify who authorised the work. A `Packet` contains the review and, for a revision, the exact preceding review. An edit preserves the request and proposal identity, supplies human feedback and a fresh revision, and binds the previous digest. Compare both versions by named field and step. A changed source at the same pin blocks the revision.

## Actions and effects

| Input | Decision and visible result | Effects |
|---|---|---|
| Catalogue, search, inspect | Show available models, published items, exact references and missing support | Read selected local data |
| Create or revise | Check the brief and sources, the expected parent on revision and changed terms | Make a fresh directory only after validation |
| Verify or compare | Reconstruct the packet and show the identity or the first mismatch | Read only |
| Render | Present a verified packet in the offline viewer and preserve JSON and plain text | Write a fresh copy, check every byte |
| Pack a seed | Bundle the local assistant, separate Builder adapter, viewer, samples, guide and file digests | Write only the requested new kit |
| Resume from the review file | Recheck the request, current proposal, parent, feedback, unresolved decisions and next checks | Read only |
| Trial a named sample | Check exact field keys against the [scenario](../code/projects/play/scenario-run.ts), compare baseline with temporary edits and report gaps | No project change |
| Preview Builder intake | Use the exact same proposal text and identity | No ticket or owner answer |

The [CLI](../code/executive/proxy.mjs) accepts declarative JSON. It never interprets model values as code, selectors or file names. A portable page carries base64 data in an inert element. The browser must check the packet before offering the candidate. Keep examples out of error recovery. On interrupted output, preserve the destination, report the failure and regenerate in a new directory from a verified review or the original brief. Keep explicit Builder actions outside this command path.

## Checks and limits

Use the [interaction cases](../../../contracts/ux/REVIEW.md) with two designs and fresh, unrelated data. Test that a changed interpretation can keep its source, a changed authority cannot be inferred, tampered content and a stale parent fail before writing, and the original plan can be reopened. Confirm identical results from a copied kit outside the checkout with Node alone. Compare the offered proposal text and the separate intake preview exactly. This slice exercises proposals and feedback. It leaves publication, adoption, commissioning, review of the resulting implementation and release to their owners.

## Resume one proposal

[T-014](../../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md) adds a [portable history](../code/executive/history.ts) to the two-review packet. The file has one initial review, subsequent reviews in parent order and a current review ID. Two alternatives can name the same predecessor. Keep a selected step ID or the whole proposal. A pending note independently names the exact review and step where the modeller shared it. Changing the view leaves the note in place.

| Action | What the reader can verify |
|---|---|
| Open an exported history | Recompute each review, check a single unchanged request and ID, unique revisions and consistent source pins. An absent parent, corrupt selection or unrecognised format blocks replacement of the open work. |
| Edit feedback | Keep the modeller's words separate from a proposed action and revision name. Retain the draft across navigation until deliberately changed, discarded or applied. |
| Propose an alternative | Require the selected parent and the note's original scope. Replace only the chosen action or the proposed change. Keep the request, questions, siblings and earlier evidence intact. |
| Save and resume | Write a new history explicitly. Compare its file digest against an independently retained value when available. A file alone cannot prove that a newer alternative does not exist elsewhere. |

The browser, assistant command and [MCP session](MCP.md#history-across-sessions) share these checks. The assistant can export the selected ordinary review packet with its immediate parent and a standalone page. A packet missing earlier ancestors remains readable with its limited context. It cannot establish a complete history. An application with no published sources may still have a history.

Use the [history cases](../tests/executive-history.test.ts) to exercise a pending note, a whole-proposal correction, two branches from one parent, a restart and damage to an unselected revision. Also try a different proposal with no ticket. A history grants no answer or Builder action.
