# Navigation calculus 2 · offline study

Open [the lab](../../dist/multiverse-lab/navigation-calculus-2/index.html) directly in a browser. From this directory, `node build.mjs` regenerates the page and dataset with the tenant's existing dependencies. `node verify.mjs --node-only` runs Node and React checks and compares two builds with the current pins. The host browser journey is `node browser.mjs`.

## Run project recovery

Open [the offline page](../../dist/multiverse-lab/navigation-calculus-2/index.html) and choose **Run project recovery** under the initial Multiverse heading. On a phone, scroll the inspector below the map. The seven-world overview and other investigations remain available.

1. The supplied project opens at **Missing evidence**. The lab replays two real links, **uses** to the revision rule and **reads** to the saved place. **Project action** chooses how far to replay. With **Supplied models**, the second Follow takes the trail from 7 to 8.
2. Choose **See the outcome** → **Trace the action** → **Check admission**. Expand **Implementation** for the exact source excerpt, line and file digest. Compare **Messages and results** with the project before and after. **Open original record** leads to a separate source snapshot where offered.
3. Set **Model library** to **Omit transfer**. The second Follow fails and leaves the selection on the rule. **Edit transfer@1** produces a conflict. **Only transfer@2** still leaves revision 1 missing. The Product's recovery advice is displayed for inspection. No import is needed to run the lab.
4. Choose **Inspect** twice and expand the prior visit. Two lab **Back** actions recover the inspected view. Another Back undoes the last library change. **Product Back** under Project action instead runs the Product reducer on the replayed project.
5. From **Returned state**, choose **Inspect this trace**. Expand **Generated Model** and **Generated Project** to see what Multiverse is navigating. **Follow the decision** closes the loop.

The supplied [project](../../../../examples/project-recovery/project.json) and [models](../../../../examples/project-recovery/models.json) are ordinary inputs. The bundled [model](../../code/projects/model.ts) and [state](../../code/projects/state.ts) modules execute locally for each replay. Observed refers only to local execution with those inputs. Alternatives are hypothetical. A clear support check says the necessary references resolve. It cannot verify the fresh-browser premise or authorship.

The study builds a second, temporary Model from the result. The Product adds it to a new Project and selects or follows the current trace item. The inner Project shows the current hop. The lab keeps the full trail, captures and private bookmarks. A replay creates no persistent project. Explicit **Save place** stores the reader visit under the existing private key. Resume needs this dataset revision and recomputes local results. The generated model is separate from the 76 imported records across 61 pins.

## Try two other investigations

1. Find **Energy terminal** and set the overlay to **Evidence**. Compare **Original**, **Faster** and **Queued**. Change the standpoint or inbox completeness. Follow the reading and inspect the branch. At **Regional energy**, keep the audit appearance of R7, select the terminal appearance and revisit the kept one.
2. Find **Proposed payable**. At **As of UTC** 16:04 the correction is absent. At 16:05 it becomes visible. **Original** still selects the 15:55 publication because the cutoff is 16:00. At 16:10 choose **16:10 copy** to see USD 4,500.00 instead of USD 4,250.00. Follow **Eligible price**, choose **Inspect**, save, reload, resume and go Back twice. One further Back restores the original. Try **Latest only** for a blocked amount with a date, **Calendar gap** for the converse, or **Calendar B** to move the due date in a migrated copy.

The [G7 example](../../../../specification/requirements/TRADE.md) is synthetic. The lab assumes the confirmation and calendar are available throughout the six selectable viewing times. As-of filtering applies to the fixing events. Before cutoff a visible price and amount are provisional. The joined payable waits for cutoff. The default view is 16:10 to show a visible but excluded correction. Times are UTC on 6 March 2026. Integer MMBtu and integer USD cents suffice for this fixture. No trade, approval or payment occurs.

## Machine contract for local builds

The page is a closed bundle. To extend a disposable study copy with a trusted case, use the existing tenant dependencies.

1. Write a local module like `settlement.mjs`. Export a unique versioned `key`, a `revision`, subject IDs in `subjects`, `controls`, `available(d)` and a pure `read(d, values, node, via)`. Import the object and append it to `domains` in `domains.mjs`. Optional `inputs()` supplies `d.inputs[key]`. Optional `prepare(nodes)` runs before that module's bindings.
2. In `catalogue.mjs`, before the binding loop, add a reachable subject with e.g. `group('mv','sample/check','Sample check','Inspect the input.',{revision:'1',source:study+'sample.mjs',basis:'Implemented'})`. Include that ID in the module's subjects at revision `'1'`. Each subject binds once. Use `link(from,to,label)` for relationships. Include new source files via `text(study+'sample.mjs')` and track other inputs and tests in the build and evidence lists. Author the evidence, rules, gaps, placements, icons, discovery paths and any summary target. Check list and map at both sizes after rebuilding with `node build.mjs`. Changed data needs fresh evidence.
3. Declare control `key`, `label`, `initial` and typed `options` pairs [value, label]. Use `buttons:true` for buttons or `toggle:true` with a boolean instead of options. Seek edits the visit. A changed `branch:true` control pushes the prior visit. Settings live under `visit.cases[key]`. Machines interpret time and enforce cutoffs. G7 uses UTC minutes from midnight, Harbour seconds from noon.

### Reads and return

[The runtime](runtime.mjs) passes the dataset, machine settings, catalogue node and the visit's arrival. The fourth argument can be null or carry `from`, `label`, an origin address and an optional `edge` ID. Check that the edge targets the node being read, since the same visit also projects other nodes. The full view and camera are private to navigation.

- Return `answers` by question, `context` with kind, summary and [label, value] rows, and `panel` with id, title, primary reading, related [label, reading] pairs, notes and foot. Optional panel `trace` is text and `details` contains [title, text] disclosures. The runtime adds controls and values.
- For a link marked `guarded:true`, validate the hop in the destination machine and return top-level `arrival` equal to that edge ID only on success. Follow refuses a mismatch before pushing the visit. Ordinary links need no acknowledgement.
- Use `answer` and `missing` in `observation.mjs` for value, kind, standing, source and gap. The author must distinguish formal rules, reported observations, assumptions, local executions and hypothetical outcomes. The reader trusts those labels. Never carry an original outcome into a copy without support.

### Boundaries

Structure and Owner come from the catalogue. Only Evidence, Cost and Risk can use machine answers. Each surface has at most one roll-up target. All worlds summarises Harbour, so other active cases may be invisible there. Missing bindings prevent case actions. There is no plugin loader, sandbox for untrusted modules, general importer or automatic layout guarantee.

Back retains 128 prior visits and Inspect retains eight captures. Keep important visits separately. Only explicit Save writes the browser's private place, replacing the previous copy. Private files are trusted. A dataset revision change prevents resume without the original build. No migration is provided.

Recovery is tied to the supplied fixture. The excerpt mapping is authored. **Returned state** always shows the Back case, even after Follow used `visit()`. Source hashes identify build inputs, without runtime attestation or line tracing. The generated Model uses one basis for all its items, including authored descriptions. Read the lab's separate design and execution labels.

See [final decision and replay](reviews/RESULTS.md) when issued.

## Follow a shared revision

Find `history/proposal/delivery-review@B/adjust`, then follow **Ledger proposal**. The inspector identifies the history record for **Multiverse and oil**. Expand **Source appearances** for each review project and proposal revision. Keep this visit. Choose **Same item · Oil and power** to reach the separate Oil and power record for the same batch. Keep it too. Back restores the history route. Kept subjects shows both addresses. For a three-way comparison find `history/calculus@1/update`. Revision 2 has a separate pair.

A pin is the model ID and revision. An item adds its own ID. A record is one scoped copy of that pin. An appearance records a source occurrence, including a review or a stored model outside the review memberships. Matching content never selects an owner, grants authority or replaces a record.

| Shared pin | Records and projects |
| --- | --- |
| calculus@2 | The build chain (build-chain) and Sidecar calculus (sidecar-calculus) |
| calculus@1 | The build chain (build-chain/rev-1), Sidecar calculus (sidecar-calculus/rev-1) and Multiverse and oil (history) |
| stdo-ux@1, builder@1, multiverse@1, multiverse-computation@1 | The build chain (build-chain/rev-1) and Multiverse and oil (history) |
| oil-production@1, oil-deals@1, oil-valuation@1, oil-results@1, oil-delivery@1, oil-regulation@1, oil-accounts@1 | Oil and power (oil-app) and Multiverse and oil (history) |
| workstreams@1 | Parallel work (workstreams) and Multiverse and oil (history) |

Append / and the pin to the scope in parentheses for each record address. The dataset's pins list includes the other 47 single-record pins. Each model node lists its source appearances. Items point to their model record. A link of kind identity navigates to another record or its matching item using ordinary Follow.
