# Seven ways to explore a world model

The Product owner supplied the opening flow. The other six are proposals. Each describes a goal a person can pursue on the [shared canvas](../PRODUCT.md#one-canvas-for-both-workspaces) without creating an application.

| # | User flow | What I do and learn |
|---|---|---|
| 1 | **Create a project and browse a model** | I create a project, add existing world models and open one. I browse from its overview into an area that interests me. I can explain what the model describes and where that area fits. |
| 2 | **Find something I know** | I look for a familiar entity or operation. I tell similar matches apart by their role in the model, follow the connections of the one I recognise and return to the overview knowing where it belongs. |
| 3 | **Explain a result** | I follow a result back to the operation that produced it, its inputs and their sources. When I return to the result, I can explain what the evidence supports and where the gaps are. |
| 4 | **Investigate a question across models** | I bring related items from several models into my own view. I can see where each came from, which links help answer my question and which connections I still need to establish. |
| 5 | **Start a model from evidence** | I start a new model in my project from a document, an existing system or someone’s account of their work. I map what I know, mark what is missing and browse the partial model to decide what to investigate next. |
| 6 | **Explore a possible change** | I try a change in a draft of an existing model. I follow its connections to see who or what would be affected and compare the draft with the unchanged original. |
| 7 | **Resume an investigation** | Someone else explores the project after me. When I return, I can [resume my own place](DELIVERY.md#who-remembers-what), retrace my path and see the items I kept in view. I can open a view they shared and come back to mine. |

Use each flow to identify the initial [requirements](README.md), then work through the decisions and exceptions that need detailed requirements.

## Phase 1 initial requirements

In [T-001](../GOALS.md#phase-1-discovery) a modeller needs to keep a project, find their way through it and explain a decision from its sources. They must be able to stop at the evidence, come back later and retrace their steps. One investigation joins flows 1–4 and 7. Starting a new model and changing its meaning in a draft (flows 5 and 6) remain separate authoring work.

## First pass checks

These proposed checks apply the existing requirements to that investigation. Use existing models and local data. An application is optional.

| What I need | What I can check |
|---|---|
| [Keep a project](DELIVERY.md#req-build-003-preserve-project-history) | Name and save an empty project. Reopen it, add two read-only models by exact revision and save again. Tell saved work from unsaved changes. Open a local copy elsewhere and identify its sources. If a save fails or two copies conflict, the last confirmed version stays readable. |
| [Find my place](UX.md#req-ux-001-keep-both-views-consistent) | Start at a model’s overview or search for an item directly. See the project, purpose, model, revision and path. Distinguish same-name matches by context and identity. A search with no matches leaves a way back. Keep a second item in view across model changes. Removing it leaves the selected revisions intact. |
| [Explain the decision](MODELS.md#req-model-001-discover-and-inspect) | Follow labelled connections from an obligation to the process, who decides, what a program does and what supports that account. Tell a relationship from an input or supporting evidence. When labels match, use stable input role IDs on the map and in the inspector in both views to tell which source supplies each role. Swap the assignments and check the difference in visible text and accessible names. Inspect the owner, source and reason for each claim. Distinguish observation, interpretation, assumption, derivation and unknowns. |
| [Respect the source](MODELS.md#req-model-003-respect-model-authority) | Show required inputs even if the supplying link is deleted. Use only declared requirements and mappings. Names and prose cannot supply either. Identify the missing input or revision and withhold the dependent conclusion. Keep independent evidence, claims and the overview available. Save and reopen with the source missing. Restore the exact revision and check that focus returns to the original place and survives another restart. Never substitute a newer revision. If the same ID and revision hold different content, preserve existing data and explain how to recover in a clean browser profile. |
| [Resume](UX.md#req-ux-003-operate-without-a-pointer) | Save at the evidence. In a fresh session reopen the same item, position, zoom, layer, retained items and focus. Back retraces actual visits, including different paths to the same item. Complete this by keyboard in a structured list with visible focus and text for changes and blocks. |
| [Check transfer](MODELS.md#req-model-005-keep-domain-measures-in-peer-models) | Reorder the same model data and recover the same references. If the content behind a saved revision changes, flag it and preserve the pin. Try an unfamiliar model with a shared input. In a separate copy redirect a link and remove one mapping. Verify the changed route and the one affected conclusion using the same interface and engine. [Replay](UX.md#req-ux-004-prove-interaction-behaviour) the journey and verify that navigation and reopening start no work. |

### Check both cases after a shared change

For each change to the shared Projects interface or engine, repeat the affected checks on the real STDO Method → Builder → Multiverse chain and the design of the synthetic [oil and power application](USE_CASES.md#construct-an-oil-and-power-application). Use the same controls to inspect a result, follow an input to evidence, try a different route in Play and return to the saved view. Repeat with unfamiliar data under different names and identifiers, imported without changing the interface.

Keep construction and simulation distinct. I can inspect what the application requires before choosing a case. For example, the design requires a shipment quantity. The 1,000 barrels belong to a particular shipment in a scenario. Trying different values there must leave the design, its saved references and the original record unchanged.

Under the [Product boundary](../PRODUCT.md#boundary), the model supplies the domain rules and meanings. The check fails if a control depends on a particular subject, a missing source leaves its conclusion visible, an unrelated answer disappears or exploring a branch changes the saved project. Record what the modeller could inspect. A supplied answer alone cannot establish that the application computed it.
