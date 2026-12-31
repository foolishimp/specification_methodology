# Morning operations · Four views in one personal HUD

**[Open the offline experiment](../../dist/multiverse-lab/viewport-history/index.html)** in a persistent browser profile.
Use one tab. The walkthrough starts with empty history. No server, sign-in or Save prompt. If the file is missing, build a private copy below.

## Try a comparison you didn't plan to keep

1. Leave **A** on the overview. With A active, choose **Split below**. The new pane **C** starts as an independent copy.
2. In C click the title with the magnifier (**Find a subject**). Type `project/self-build` and press Enter for **How Multiverse works**.
   In **View settings** choose **Process**. Press Esc to close the panel.
3. Choose **B** in the top bar. Leave **Energy terminal** on **Original** at **12:05:00**. Choose **Split below** to make **D**.
4. In D open **Simulation**, choose **Faster** under **Compare R7 handovers** and set **Knowledge time** to **12:07:00**.
   Under **View settings** choose **Operations**, then set **Overlay** to **Evidence**. Compare D with B.
5. Drag the middle divider, then the divider between B and D. With D active choose **Close pane**.
6. Open **History** and filter **Recent** by **Investigation**. Choose D’s **Evidence overlay** row.
   Look for all four panes at their earlier sizes. Return to **Layout** in History and choose the last **Resized split**
   to see the adjusted sizes again. The close is still there too. Each restore adds a new Layout entry.
7. Choose **Pin layout** for the current workspace, or use the pin beside any earlier row without opening it.
   Leave it unnamed. Later, under **Pinned**, choose **Add name**, type *Morning operations* and press Enter.
   Use the pencil to rename or clear it. Esc cancels an edit.
8. Change a pane, reload, then close and reopen the same file offline. Check the latest workspace first.
   Choose the pin to revisit the comparison. If the event is still in **Recent**, **Unpin** removes the shortcut immediately.
   Once the event has left **Recent**, choose **Remove last copy** to discard the pin or **Cancel** to keep it.

## Choose a search result

**Find a subject** shows each result’s title, path and ID. Try `Energy terminal`. Two results have that exact title.
One is directly under **Harbour Works** (`terminal`). The other is under **Working applications** (`machine/terminal`).
Other rows can match through their path or description.

Enter opens an exact ID, a unique exact title or a sole result directly. Otherwise Enter focuses the first row.
Use Tab or Shift+Tab to reach the row you want and press Enter, or click it. Searching and focusing results add no history.

## What History remembers

On first mount with empty history, **Opened workspace** records the starting pair as a real Layout event.
Choose it to reverse even the first change. **Back** in a pane retraces only that pane’s visits.

| Filter | What changed |
|---|---|
| Layout | Open, split, resize, close or restore a workspace |
| Navigation | Find, select, enter, follow a link, go back, pan or zoom |
| Representation | Map or List, renderer, detail or scroll input |
| Investigation | Change the overlay |
| Simulation | Local case, standpoint, inbox or knowledge time where available |

Each row captures the split directions, order, ratios, active pane and every pane instance.
It restores each path, incoming link, visible selection, Back trail,
camera centre and zoom, representation, detail, scroll preference, overlay and local case settings.
Recall skips transient popovers, search text and results, list and page scroll positions and DOM focus.
Focus alone adds no row. A completed divider drag or continuous camera drag or zoom burst produces one change.

Use **Split right** or **Split below** on any active pane, keeping 1–4 panes.
Tab to a divider and press an arrow along its travel to move by two percentage points.
Hold the arrow to preview the size. Release it to record one resize, or press Esc to cancel.
Home and End set 18% and 82%. Enter or double-click centres it. Esc also cancels a divider drag.
Small windows can scroll to preserve pane sizes. On the map, drag or use arrows to pan,
pinch or use Ctrl-wheel or +/− to zoom, and press 0 to fit. Check **Scroll input** for wheel behaviour.

## What stays private

One person explores fixed local data. Case times are synthetic. History timestamps use the browser clock.
Changing a standpoint changes what you see. Recall grants no permissions, edits no model and runs no domain command.

Keep the same file path, browser profile and data revision. Reopening depends on valid local storage.
Browsers can restrict storage for local files or discard it after private browsing.
**Recent** holds up to 80 events, including the latest eight **Layout** entries even during long stretches of navigation.
Each pane keeps up to 12 Back visits. Up to 12 separate pins survive Recent turnover.
Names allow 80 characters. Unpin one to make room. The storage record is limited to 4,000,000 characters.

If the saved history is unreadable, loading it leaves the original untouched. Changes stay in this session until
you choose **Resume local history**. This stores an unchanged local backup of the unreadable data and continues
with the current session. While storage is available, each recovery keeps earlier backups and may reuse a
byte-identical backup. Recovery does not decode or restore old visits. If storage is denied, history stays session-only.
Check for a storage warning before closing the tab.

## Rebuild and repeat locally

From `build_tenants/main` use Node 22.18+ with the tenant’s locked dependencies installed
(`npm ci` in a fresh checkout) and Playwright Chromium available for the browser scripts.

```sh
study=studies/viewport-history
out=$(mktemp -d)
node "$study/build.mjs" "$out"
printf 'Open %s/index.html\n' "$out"
node --test "$study/history.test.mjs"
node "$study/gestures.mjs" "$out/index.html"
node "$study/recovery.mjs" "$out/index.html"
node "$study/browser.mjs" "$out"
```

Use a fresh directory each time. The build refuses to overwrite `index.html`.
Keep `studies/navigation-calculus-5` unchanged. Build and history tests use the pinned T-039
`dist/multiverse-lab/self-build/world/dataset.json`. Only if absent, they use `unzip` to read
`Multiverse/world/dataset.json` from `studies/self-build/05-offline/Multiverse.zip`. Check mismatches against the sprint pins.

The comparative `browser.mjs` run also needs the actual pinned dataset and both earlier pages under
`dist/multiverse-lab` at `self-build/world/index.html` and `one-world/index.html`.
Without those files, use the first four Node commands only. Restore exact inputs in a disposable checkout before comparing.

The [pinned baseline walk](baseline/README.md) found one T-039 map with separate named HUD layouts and saved views.
Earlier Play had independent A/B times and zoom with manual arrangement reopen. Its measured widths stayed unchanged
in one drag attempt. Try recovering the unplanned four-pane comparison here and count the steps.

See [SPRINT-040](../../../../.ai-workspace/sprints/SPRINT-040-viewport-history.md) for the T-040 record.
