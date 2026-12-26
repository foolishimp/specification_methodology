# One world, many views

Use **Pin time + role/trial** on A and **Inspect independently** on B after splitting to keep the controller fixed while examining another standpoint. **Task & notes** retains the prediction or explicit Skipped status, and provides a private post-play note and export with task, build, case and timestamps.

From the main tenant, build the local study:

```sh
node studies/one-world-play/build.mjs
```

Open `dist/multiverse-lab/one-world/index.html` directly. It needs no server, network or desktop integration. The page includes its code, font, styles and dependency licence notices. Before Predict or Skip, only the challenge is rendered: no visit, outcome, time navigation, storage controls or hidden evidence. Use a current Chromium browser for the isolated projection worker. The original Product entry points remain separate.

## A blind player task

Please do this before reading the technical return or test names. Record the build identity from `evidence/build.json`, the date and your own observations. No unaided result has been recorded for you.

> You are investigating one G7 trade at the close. Before revealing more evidence, record what you think the controller can use and what you would change. Keep the original close in view while investigating another time and standpoint. Choose a change you believe helps, compare its evidence with the original, and explain your conclusion. Find your way back to the original position without restarting. Then explore the Builder exercise and return to where you began.

Use whatever controls seem natural. If you need help, record exactly what help you received. Record your prediction before choosing **Record prediction & investigate**. **Skip prediction** explicitly records that you skipped it. It supplies no invented prediction.

| Observation | Your record |
|---|---|
| Build and start time | |
| Prediction before investigation | |
| Evidence you used | |
| Change chosen and reason | |
| Where you got lost; how you recovered | |
| Any instructions or assistance received | |
| Returned to original trial, time and selection without help? | |
| Keyboard, narrow layout or text-view difficulties | |
| Finish time and experience decision | |

## Controls and recovery

**Split view** starts a second visit at the same position. Time and subject follow together until you choose otherwise in **Visit settings**. Pinning time leaves subject linkage unchanged. A subject includes the trial and role. **Catch up** deliberately follows the other visit. Click or focus a control inside a visit to make it active; the single time bar then moves that visit. **Play history** advances the viewing cursor only.

Select a mark to inspect it. **Follow producer** opens a permitted producer path, where labelled relationship buttons lead to finer detail. **Back**, or **Alt+Left** within the visit, retraces navigation. Camera and zoom belong to that visit. The text camera supplies an ordered alternative. Responsibility groups use the permitted owner relationships, not a changed business history.

After recording or skipping your prediction, use **Read as** to investigate. **Record inspector** exposes the wider evidence and the **Trial** and **Policy** controls. Participant views keep private scenario descriptions out of their labels. Return to **Original** whenever you need it. The second exercise appears in the Trial selector as **Exercise 02 · Builder**. Its static catalogue has no clock; switching between a run and that exercise makes the selected visit independent so the other pane stays where you left it.

**Arrangement** offers save, download and reopen. Browser storage may be unavailable on a file page; the download remains usable. Saved references reopen paused without answers or permissions. Choose **Reopen local evidence** for a fresh local read. The original run is never rewritten. A saved arrangement is not a portable permission or a shared MCP origin.

**Detach to isolated projection** keeps the pane on this page but computes its scene in an offline worker. It opens no window and makes no host-integration claim. A failed worker offers an explicit failure; close that visit to continue locally. **Try failed refresh** and **Request latest** expose the local freshness states. Unknown freshness never means a new answer was confirmed.

## Reproduce the technical checks

Use the existing installed modules and Node 22.18 or later. No package installation is required.

```sh
node studies/one-world-play/check.mjs
node studies/one-world-play/check.mjs --negative
node studies/one-world-play/render-check.mjs
node studies/one-world-play/build.mjs
node studies/one-world-play/portable.mjs
node studies/one-world-play/browser.mjs
```

The first command stages the frozen T-035 implementations and these two view returns into a disposable directory, then runs native TypeScript tests. The negative command deliberately breaks disposable copies; nonzero test exits are the expected result. The render check exercises real React server rendering and declared colour contrast. It does not observe browser layout or focus.

Default check and build commands do not write evidence. To retain a run explicitly, append `--evidence evidence/my-run`; output is confined to this study. Previous evidence remains unchanged. The browser command builds and opens only a `file://` page in headless Chromium, blocks network requests, exercises keyboard/worker/restore paths, checks accessibility without saving screenshots. Set `CHROMIUM_PATH` only if using an already installed Chromium executable. In this Writer’s sandbox Chromium launch was refused by the macOS Mach-port permission boundary, so these browser assertions and screenshots remain unobserved. The exact parent-host rerun is the last command above, from the main tenant. No permission escalation or desktop fallback was attempted.

`inputs.json` pins the exact T-035 freeze and the returned view files. `repairs.json` records the sole view-source difference: accepting the platform’s real static `confirmed: null` answer. `DESIGN.md` binds scope and ownership. `RETURN.md` reports actual checks, timings, deviations and remaining work. The build imports no reference implementation from `parallel/`; its v3 JSON is input data. Both study directories and the controlled baseline files are sufficient for a fresh checkout; ignored session directories are unnecessary.

This is a local synthetic study, not Product acceptance. Cost is absent from the permitted answer and is not invented. The study compares the two standard policies; it makes no new optional-input claim. General model authoring, stack/location/weight acceptance, host consent, sensitive retention and release decisions remain outside this candidate.

## Final geometry correction

The neutral opening states the original receipt rule without revealing arrivals or outcome. Systems fits its permitted local neighbourhood at 100%; raised faces remain in isometric. Node numbers match the full relationship legend outside the wires. Follow controls stay above the map; higher zoom can scroll to the current node. Timeline receipt marks retain accessible actor names, with no duplicate handoff caption across the wires.

The final browser script restores the missing narrow-layout bounding box and checks document overflow. It also checks default systems fit and visible producer labels in both cameras at 1280×800. The parent’s earlier temporary repair passed 12 browser checks; that is predecessor evidence, not a pass for this changed script. Run the same browser command above for final verification. New local evidence is under `evidence/geometry-final/`; previous evidence is unchanged.
