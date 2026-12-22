# How can Multiverse improve itself safely?

Use Multiverse to review its own next change. Jim approved [event sourcing for Multiverse](../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse). The fifth proposal asks how to protect the working system while people experiment. Lean is a goal. Implementation, proof and red-team assessment remain open.

## Explore the proposal

Save [project.json](project.json) and choose **Open file** in the assistant workspace. Under **Applications**, open **How can Multiverse improve itself safely?** The [earlier four applications](../one-project/SOURCES.md#develop-the-fourth-application) remain available.

1. Revision 4 opens at **One intention, three routes**. Choose **Map** (accessible name **Open map**). Follow **informed by** to **One typed intention** → **Preview the queue** → **Has the target changed?**. Should moving focus change the target of an earlier instruction?
2. Use **Back**. Follow **Inspect the candidate** → **What must match?**. Go back twice and try **Inspect the adjustment**. Both lead to the same proposed [UX interaction calculus](../../specification/requirements/COMPUTATIONAL_PATTERNS.md#ux-interaction-calculus) check. The map lets you inspect the plan without executing it.
3. **Close** returns to the step. **Changes** compares revisions. Use **Revision history** to open revision 3, then **Flow and sources** → **One source for rules and proofs**. Open **Map** and follow **informed by** to the source of the same name. On narrow screens reopen **Host context** to change revisions again.
4. Follow **What could we prove?** → **Who can act?** → **Compare the candidate** → **Keep or change course**. Use **Back** twice to return to **Who can act?** and try **Could false history cause work?** → **Assurance still open**.
5. Could resuming a branch repeat an action after permission was withdrawn? Close the map and choose **Challenge the boundary**. **Give feedback** → **Share with host** puts your note in the local draft. **Download project** keeps a copy.

## Reproduce the project

### Revisions 1 to 3

Start with the [four-application export](../one-project/SOURCES.md#develop-the-fourth-application) and [project kit](../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md#candidate-for-review) from build `050afcb49c80`. From `app_builder`, with Node 22.18 or later, add the two [model revisions](models.json) to a fresh copy.

```sh
lab=build_tenants/main/dist/multiverse-lab
kit="$lab/project"
out="$(mktemp -d)"
node "$kit/proxy.mjs" compose --project "$lab/parallel-upgrades.json" \
  --expect-project f79d38d4a6dfeb3b4f2ac11c91c2e14d8344fb289d9061b228b81360fefd2483 \
  --models examples/self-evolution/models.json --out "$out/sources"
```

Open one [local MCP session](../../build_tenants/main/code/executive/README.md#use-an-existing-mcp-host) with `--project "$out/sources/project.json"` and `--expect-project c5441a0d8cd30123368646ec96bf2fbb391f7d2e5ad6b7fa614fe5d4715e1b2a`. Pass each file’s contents as `brief`. For each revision supply the preceding review ID as `expected`. The request and feedback preserve Jim’s words. The Executive supplied the interpretation and proposed checks.

| Tool and input | Expected review ID |
|---|---|
| `multiverse_create` · [Request](request.json) | `72541618b01709cd664e111821ce96debba714c84833c0276e31fa2551df40d9` |
| `multiverse_revise` · [Event sourcing](events.json) | `83423df32b84932d3cfe6d76ebc4a12651d0ee5e9369cbdc52af1f135294ab20` |
| `multiverse_revise` · [Lean and the security question](lean.json) | `6bd2111db806631cdc944a7d0d9184649bc5d7ee8edcf9827a70b5fd75e59eb1` |

Call `multiverse_export` with `app` set to `self-evolution`, `expected` to the third review ID and `step` to `lean`. Save the complete structured result to `$out/project.json` with two-space indentation and one final newline.

```sh
node "$kit/proxy.mjs" present --project "$out/project.json" \
  --expect-project fb3e6b331ea1732cf5c646c32485b5484a97543ae6815e9b9c4730d52e44847f \
  --out "$out/page"
```

Open `$out/page/index.html`. Both the page and the exported file contain all five application histories, ten reviews and fifteen source revisions. The original four histories stay unchanged.

The local MCP and command line checks recovered the selected step. In Chromium at 1380 px and WebKit at 375 px, the Executive checked all three revisions, all three direct sources, **Back**, switching applications and restarting. **Play** showed eight proposal steps and four oil steps. The checks observed no outgoing requests after page load or writes to local storage. Reloading preserved the original export. These observations cover the viewer only.

### Revision 4

Use the export above or the same file from commit `a5f24af5c125160b4d591b67d7d606a94cffb659`. Add the [interaction model](interaction-model.json).

```sh
node "$kit/proxy.mjs" compose --project "$out/project.json" \
  --expect-project fb3e6b331ea1732cf5c646c32485b5484a97543ae6815e9b9c4730d52e44847f \
  --models examples/self-evolution/interaction-model.json --out "$out/interaction"
```

Start a fresh MCP session with `--project "$out/interaction/project.json"` and `--expect-project a7212586c404622c03f2ed22bcb709e68f8a248781e22f729ac09be9a1fdaf47`. Call `multiverse_revise` with [Jim’s feedback and the proposed revision](interaction.json) as `brief` and the third review ID as `expected`. Export as above with `expected` set to the new ID `83998f53ef068177618046691f9542d3f32fcf044056723164aa20208413e60e` and `step` to `interaction`. Save separately as `$out/four.json`.

```sh
node "$kit/proxy.mjs" present --project "$out/four.json" \
  --expect-project 5dcc047c37611b2ed168124652781b3706a00e21b4bb2dc483391daec0f89905 \
  --out "$out/four"
```

The export retained all ten earlier reviews and added one review and one source revision. In Chromium and WebKit the Executive followed both comparisons, returned with **Back**, reopened four revisions and used **Play** for nine proposal steps and four oil steps.

Starting from the same selection, pointer activation, Enter and MCP `multiverse_step` followed by `multiverse_export` produced identical project bytes within each case. Chromium showed **Compare the two versions** with three sources and WebKit showed **Review the record** in Oil and power with two. This checks selection and inspection only. Conversation interpretation, queue execution and authorised effects remain untested.
