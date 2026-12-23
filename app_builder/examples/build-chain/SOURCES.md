# Can replay change a saved project?

**On the route tested, Play left the saved project alone.** Choose a different visit in Play, close it, then use Back on the working project. Check the saved record and the focus on reopening. Compare that with explicitly saving a changed view. An import can also write a project.

**Revision 2** of [the seven models](models.json) and [their project](project.json) uses the released STDO Method 3.3.5. Open **Projects → The build chain → Play → Sources**. The first visit shows the effect rule. At **Keep the project intact**, visit Save to see how a write would work. Close Play before saving the working project. Follow the named relations across products. An input names a dependency of the described operation. A link carries no permission to run it. The calculus model proposes comparisons between patterns.

## What the sources establish

| Subject | Where to look | Limit |
|---|---|---|
| STDO Method | Installed `stdo://releases/v3.3.5/standards/UX.md` under **State transitions**, **Effect membrane** and **Continuation and replay**. The last includes **Msg-replay proof**. | An update selects commands. A handler performs a command and reports the result. Reproducing messages and commands still leaves any unresolved effect open. |
| Method reader | In that release, `plugins/spec/scripts/read_basis.py` under `verified`, `run`, `headings` and `sections`. | The reader verifies the basis and member, selects a unique section and returns its text and identity. It supplies no verdict on the code. |
| STDO Builder | Installed standalone `3.3.3-dev.w52b.g771c83dda8`. See `src/algorithms/brief.js` under `brief`, `methodOf` and `lines`, then `src/flows/step.js` under `unreadable`, `unreadableSection` and `session`. | The graph supplies work and evaluation frames separately. With required reading enabled, a missing reader or invalid reply can stop a session before it is counted. The user retains any decision the graph assigns to them. |
| Multiverse | [Graph](../../.stdo-builder/graph.json), [UX contract](../../contracts/ux/REVIEW.md#required-design-evidence), [Play reducer](../../build_tenants/main/code/projects/play/route.ts), [host](../../build_tenants/main/code/projects/host.ts), [command handler](../../build_tenants/main/code/projects/runtime.tsx) and [storage](../../build_tenants/main/code/projects/storage.ts). | Play operates on a temporary route. A save request follows a separate path through a command, storage readback and a correlated receipt. |
| Shared patterns | [Proposed entries](../../specification/requirements/COMPUTATIONAL_PATTERNS.md#proposed-entries) and Builder’s installed `src/kit/calculus.js` under `each` and `decide`. | Rendering a line per term and calling a reader per term both traverse a list. Only the second needs a service. The applications retain their own effects and rules. |

## What we checked

**23 December 2026 · revision 2.** The [Multiverse definition](../../stdo_app_builder.json) selected `stdo://releases/v3.3.5/`, manifest SHA-256 `7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4`. The verified release points to `ea7a9f4e20af69cb8cceb132bf7f81600ec9ecf0`. The UX, TICKETS, ACTIVATION and WORLD_MODEL standards and the reader match their installed 3.3.3 counterparts byte for byte. Both startup templates changed. They now explicitly direct the Executive to recheck the assignment on entry, return and resumption and to choose sufficient effort within the current model.

The [local probe](../../scripts/probe_build_chain.mjs) projected work and evaluation for design, build, tests and code with the manifest-checked W52B function. All eight projections had the same 13 UX headings. Removing the release path yielded no sections. Omitting **Effect membrane** removed just that heading. The installed reader resolved each distinct UX heading, the nested **Msg-replay proof**, four TICKETS headings, two ACTIVATION headings and **STDO Bootstrap** in both templates. All 22 replies matched the definition, release, member bytes, requested heading and digest of the returned section. No Builder session ran.

In [STDO investigation](../stdo/models.json), follow **Authority to start → Who coordinates delivery?** to compare the assigned Executive with the Writer. Follow **Work intake → Owner decision → Work selection → Choose a task → Recorded checks** for a separate question about eligibility. With a synthetic board, one held active ticket, no ruling owed and T-001 named in backlog, W52B returned `none/limit` for one slot and `T-001/backlog` for two. This establishes neither the real capacity nor admission of a run.

At Multiverse source `73f96912562ed53c695c135f3eebca1f3503e7b5`, the UX requirements and contract add personal recovery, delayed replies and completion. The pattern catalogue adds the interaction calculus and the route from a trial to a pattern. Projects and Play support scenarios, temporary branches and reading sources. The [storage adapter](../../build_tenants/main/code/workspace-store.ts) selects local browser storage or a document-private store in an MCP Apps panel without browser storage. Readback in the latter lasts only until the panel closes. The [browser check](../../build_tenants/main/tests/projects-play-joint.mjs) still watches an imported project through branch, close and reopen. The [command check](../../build_tenants/main/tests/projects-chain.test.ts) distinguishes visiting Save from requesting one write and receiving the matching result.

**22 December 2026 · revision 1.** The following observations concern Method 3.3.3 and the original sources.

On 22 December 2026, after checking all 67 Builder source members against its manifest, the Executive called the pure `methodOf` function with the observed release path, manager, reader, definition path and graph frames. Both roles for `write-design`, `write-build`, `write-tests` and `write-code` returned 13 UX sections each, including the three above. The common reader command was tried once per named section. Each reply contained just the requested heading and section on the selected basis.

Omitting the release path in memory returned no sections in all eight cases. Removing only **Effect membrane** from each frame lost that section and retained the other two. This tests the supplied inputs to packet construction. No Builder session was dispatched. Whether an agent read or applied a rule in a particular run remains unknown.

The [browser check](../../build_tenants/main/tests/projects-play-joint.mjs) covers one imported project, a branch, return and reopen. The [host tests](../../build_tenants/main/tests/projects-host.test.ts) replay messages and inspect ordered commands. A trail preserves visited views. It cannot reconstruct every message, exact click, elapsed time or real-world outcome. These checks leave wider UX conformance open.

## Check the source snapshot

The original Multiverse code and graph are from source `14052d79e260997ebe75824b3711d8d84930cba2`, published as `b59cb45bdb6f0711a33c8736c3dec2745ed5d946`. The observed working configuration used Method 3.3.3 and standalone Builder W52B during a separate migration. The tracked [definition](../../stdo_app_builder.json) and [settings](../../.stdo-builder/settings.json) at that checkpoint still selected Method 3.3.2 and Builder 3.3.3-dev.1.

**T-008 recheck.** The later [Play view](../../build_tenants/main/code/projects/play/Play.tsx) pauses when you open **Sources**. Its `readVisits` lookup in [route.ts](../../build_tenants/main/code/projects/play/route.ts) withholds item details if the source or required evidence is unavailable. These edits leave branch selection and the Save path unchanged. The [build-chain tests](../../build_tenants/main/tests/projects-chain.test.ts) check that visiting Save in a branch leaves storage alone, while explicitly saving the working project requests a write.

**23 December 2026.** Multiverse commit `9deb75b61db883656f3511457a95315cce5d8df7` records the observed Method 3.3.3 and standalone Builder W52B bindings. The [clean checkout check](../../.ai-workspace/tickets/backlog/T-008-trace-the-build-chain.md#binding-checkpoint) reproduced the intake adapter's four file digests. Four source files have changed since the T-008 study at `3d04fe4ec`. The project part of the historical check therefore reports `UNVERIFIED` on the newer source. Its earlier conclusion applies only to the recorded snapshot.

For revision 2, source `. scripts/stdo-env.sh` at the repository root and run the following from `app_builder`.

```sh
python3.13 -IB scripts/check_build_chain.py
node scripts/probe_build_chain.mjs
```

The [first check](../../scripts/check_build_chain.py) only reads files. It verifies the source files, eight graph frames, publications, bindings and installation members. The probe repeats that check before loading the installed pure Builder functions and invoking the reader. The offline starters need neither installation.

The revision 2 publication checked 16 source files. The [T-025 recheck](../../.ai-workspace/tickets/backlog/T-025-project-and-personal-memory.md#named-views-in-model-projects) checks 22 together because named views now participate in local save and readback. Mixing the earlier host or storage adapter with the new views fails verification. The published evidence and examples keep their original bytes.

The [original models](rev-1/models.json) and [original project](rev-1/project.json) retain their exact bytes. For a revision 1 brief in the current command line kit, pass `--models examples/build-chain/rev-1/models.json` from `app_builder`. Use `--starter chain` for revision 2. A frozen review keeps its own models. A saved starter copy can recover its old publications only with their matching revisions and stamps.
