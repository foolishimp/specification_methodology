# Upgrade one part of Projects

Open **World Builder → Projects** or go straight to `#projects`. Try all three parts in one investigation.

| Owner and ticket | Try it | Module and interface |
|---|---|---|
| A · [T-002 Starters](../../.ai-workspace/tickets/backlog/T-002-open-a-starter-project.md) | Choose **Project recovery**. The copy opens at **Missing evidence**. Save to keep it. | [Starters](code/projects/starters/Starters.tsx) takes `send` and `disabled`. It sends `start` with a [catalogue](code/projects/starters/catalogue.ts) key. |
| C + E · [T-004 Feedback](../../.ai-workspace/tickets/backlog/T-004-capture-feedback-in-projects.md) | Choose **Feedback**, write a note and close it. The draft stays in this tab until cleared or reloaded. | [Feedback](code/projects/feedback/Feedback.tsx) reads `s: Host`. Its [draft](code/projects/feedback/note.ts) retains the build and original references. |
| B · [T-003 Trail](../../.ai-workspace/tickets/backlog/T-003-return-to-a-visit.md) | Choose **Trail → Project file only** two steps back. Later visits leave the trail. Reopen **Feedback** and check the note still refers to **Missing evidence**. | [Trail](code/projects/trail/Trail.tsx) takes a `Panel` and requests `retrace` by step count in [project state](code/projects/state.ts). |

Review the preview, choose **Copy feedback** and paste into chat yourself. **Clear draft** starts a note at the new visit.

## Return a checked upgrade

Each owner changes their module, style and test pair together. A integrates the [host](code/projects/Projects.tsx), shared navigation, browser effects, stylesheets and test registration. Send A a failing example first if a shared interface needs to change.

From `build_tenants/main` with [dependencies and Chromium ready](tests/README.md#tests), build in your own copy and run the pair for your part.

```sh
unset STDO_G7_SANDBOX
npm run build
node --test tests/projects-starters.test.ts tests/projects-starters.mjs
node --test tests/projects-feedback.test.ts tests/projects-feedback.mjs
node --test tests/projects-trail.test.ts tests/projects-trail.mjs
```

Return the changed files, build label from Feedback, example, expected and actual result, test results and remaining limits. A runs `node --test tests/projects-upgrade.mjs` on the combined build to check all three parts alongside an earlier project with missing sources. Run `npm test` for the offline suite.

Before replacing a build, **Save** in the earlier version. Under **Files** export models and project. Import both in that order in a clean profile on the candidate. Reopen the saved visit and compare exact revisions, selection, kept items, view, focus and Back. Keep the previous build and exports if anything differs unexpectedly.

## Where the next work fits

Of the [seven flows](../../specification/requirements/CANVAS_FLOWS.md), Projects supports **1** create and browse, **2** find, **3** trace evidence, **4** investigate across linked models and **7** resume. **5** deriving a model from evidence and **6** comparing a changed draft remain future work. Feedback captures an observation only.

Use the [workstream boundaries](../../specification/WORKSTREAMS.md#what-each-stream-owns) for independent next checks.

| Stream | Next deliverable |
|---|---|
| A and B | A restores a saved view. B checks recognition with and without category icons at the same visit. |
| C and E | C links a note to its source. E drafts a testable requirement and leaves adoption open. |
| H · Play | Compare two standalone [return traces](../../specification/WORKSTREAMS.md#first-joint-check) from one saved visit. Report the first skipped step. |
| D · Composition | Remove a G7 fixing and withhold only the affected amount. |
| F · Calculus | Map three confirmations and keep the missing middle price visible. |
| G · Realisation | Compare two service locations against a supplied location rule. |
| I · Build | Reconcile a missing reply against sample receipts. Leave live submission separate. |
