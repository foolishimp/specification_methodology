# One project, several applications

[T-016](../../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md) exercises [project history](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) in the [shared project design](DESIGN.md#proposed-shared-canvas-and-project-state). A modeller can set aside one proposal, inspect another and reopen both in a fresh session with the Executive.

## Interaction

In the reference host, open **Projects**. Start a named empty project, choose the [example](../../../examples/one-project/SOURCES.md) or explicitly open a saved file. Add existing models without an application. Add an application from a complete history. Open any application to review its request and alternatives. Switching applications preserves each selection and draft. **Share with host** hands a note to the selected application. An unshared note stays outside the file.

From **World models**, inspect an item, its evidence and the applications using the exact model revision. Follow a use to the relevant application revision. From a cited step, [Map](REVIEW_MAP.md) follows the supplied relationships and returns to that step. A model used by one application gives no other application permission to rely on it. Keep the same controls for keyboard and narrow screens, with focus and a textual explanation on refusal.

## Contents and effects

| Part of `multiverse.project/2` | Meaning |
|---|---|
| `id`, `name` | Stable project identity and display name. |
| `applications` | One [complete history](EXECUTIVE.md#resume-one-proposal) per proposal ID. Each holds all revisions, exact source models, current review, selected step and any shared draft. |
| `models` | Explicitly added world model revisions. A project may have no members. |
| `active` | Selected application ID, or null without applications. Each application retains its own position. |

Check one project at a time. Group sources by model ID and revision, check content at every occurrence and retain the consumer application and revision. The same title proves no match. Keep different revisions distinct. Do not list generated proposal models twice. Refuse a conflicting pin, duplicate identity, unavailable active application, missing ancestor or stale correction before replacing valid work.

**Download project** or an explicit command line output retains the whole file. A host opens a user-selected file. A command line correction checks the project digest, chosen application and expected review before writing to a fresh destination. MCP exposes the operator-selected project in memory. The host must save an explicit export to resume it. A whole file includes the other applications’ sources and shared drafts. Share it only with authorised readers. No route submits work or supplies an owner decision.

| Interface | Scope |
|---|---|
| Command line | `compose` creates a project from a name, optional ID, histories and models. For an existing file, require `--project` and `--expect-project` to extend it or correct a review. An application and review can be selected explicitly. `render` produces a scoped viewer. |
| MCP | The operator selects `--project` at launch. `multiverse_project` lists applications and sources. The ordinary review tools inspect or propose against an exact review. `multiverse_export` returns the complete project. |

Use `present --project` with the exact file digest and a new output directory to put a copy of the whole project in one offline HTML page. It opens at the saved application and step. A recipient can read every history and included source. Choose `render` for a single review packet. Neither view rewrites its source file.

## Develop a flow

[T-017](../../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md) uses the existing [brief and review](EXECUTIVE.md#contract). In a project session, `multiverse_create` accepts a brief with an empty step list. Save that application before choosing a process. The Executive can propose the next complete brief through `multiverse_revise` in a project or `revise --project` on the command line. Check the exact parent and source revisions before appending. Keep the application ID, original request and open questions. A structural edit cannot answer a question or erase a pending note.

**Changes** compares the selected revision with its own parent. Match steps by ID, including namesakes. Show added and removed steps, moves with earlier and new positions, changes of owner, human or program role and action. Identify added and removed sources by model, revision and item. A moved step can also change hands. Mark added and removed constraints and checks explicitly, retaining the originals in history. Proposed withdrawals grant no approval, eligibility or evidence.

Reopen the requirement, the first mixed flow and its revision. Check both the browser and the assistant. Compare the neighbouring applications before and after. A missing source, changed request, reused revision name or stale parent blocks the revision. This proposal describes the sequence and responsible parties. It cannot run the flow or resolve a decision.

## Checks and limits

Open the example. Inspect one source shared by two applications. Leave a draft on one. Compare the oil alternatives, export on B, then restore in a fresh host and through the assistant. Check that correcting a single review preserves the other applications, their open choices and explicit models. Repeat with an unrelated subject, a model alone, a damaged branch and a source with the same name at a different pin.

This slice carries proposal histories and supplied model publications. The earlier [Projects library](DESIGN.md#projects-in-world-builder) still owns its separate revision references and canvas view. A proposal history, a project and an external Builder receipt have different scopes. Keep any receipt with its exact review. This increment makes no automatic migration, recovery of unsaved work or general deployment claim.
