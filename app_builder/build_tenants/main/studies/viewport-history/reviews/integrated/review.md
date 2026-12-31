# T-040 integrated candidate · integration and repair assessment

**Subject manifest**
`e5ff87c80441321fd982eb1d28f990eb1a1158ebbeffb994e110a95851178170  INPUTS.sha256`

**Result:** F1, F2, F4 and F5 are repaired, and F3 is repaired for the first recovery only. Within the stated limits I found no counterexample to pane independence, append-only recall, per-pane restoration or no-command behaviour. Two severity 4 findings remain. I ran nothing and computed no digests. Paths are under `build_tenants/main/studies/viewport-history/`.

## F1 to F5 revisited

| Prior | State | Evidence |
|---|---|---|
| F1 walk could not pass | Repaired | Drawer copy at `app.jsx:300` now matches the assertion. `evidence/browser.json` reports `passed`, `unexpected: []`, and study digest `85217b18…` equal to the `INPUTS.sha256` entry for the dist `index.html`. |
| F2 first layout lost | Repaired | `history.mjs:413-422` seeds "Opened workspace" as event 1. The walk closes B, then recalls event 1 to panes AB as event 3 (`browser.json` steps, `firstClose`). |
| F3 session-only dead end | Partly repaired | "Resume local history" exists (`history.mjs:375-389`, `app.jsx:387-391`). `evidence/recovery.json` shows `backupExact: true`. See R1. |
| F4 understated loss | Repaired | The message now reads "Could not confirm this change was saved. It may be lost on reload" (`history.mjs:364`, `history.test.mjs:702`). |
| F5 eviction and unpin | Repaired | Eviction favours layouts in the last eight slots (`history.mjs:210-215`). A last-copy unpin needs confirmation (`app.jsx:245-260`). `recovery.json` shows 84 actions, 80 events, 8 layouts kept, with cancel and removal both exercised. |

## Findings

**R1 · Severity 4 · Recovery works once per data revision (REQ-UX-002 safe exit).**
- The backup key is never removed. No `removeItem` exists in the study.
- If a backup already exists, recovery stops with "Recovery stopped. A backup already exists" (`history.mjs:339-342`).
- Reproduction: the `collision`, `identical` and `primary quota` cases at `history.test.mjs:626-634`. In the last, the backup is written and the primary stays damaged, so every later load refuses.
- The message is truthful, but there is no in-app exit. Reaching it requires a second unreadable state or a failed recovery write, which is rare for a single user.

**R2 · Severity 4 · Keyboard divider resize is not one record per burst.**
- Each arrow press, including OS key repeat, emits a Layout event (`app.jsx:133-136,150-157`, no `e.repeat` guard).
- Reproduction: `recovery.mjs:76-81`, where nine presses produce nine events.
- Consequence: a held key from 18% to 82% writes 32 Layout events, which will occupy all eight protected layout slots.
- The README claims one change only for a completed pointer drag, so this affects the brief's burst intent, not a stated claim.

## Claims supported

- **Gesture fidelity:** `evidence/gestures.json` shows middle drag, scroll pan, Ctrl-wheel and pinch each adding exactly one event (ids 2 to 6). `gestures.mjs:48,54-55,62` asserts the anchor point holds and the peer pane is untouched.
- **Burst boundaries:** native tokens delimit bursts (`Map.jsx:451-456,497`, `history.mjs:390-392`). Pin, focus and restore break a burst.
- **Restoration:** recalls of events 20 and 33 return the identical space hashes, with per-pane surface, drawing, overlay, camera and case readouts (`browser.json` `recovery`). Reload and restart hashes are equal.
- **Append-only recall:** each restore adds a Layout event and later events remain (`history.mjs:245-249`, `recovery.mjs:110`).
- **Save and reload symmetry:** I found no state that `step` produces and `decode` rejects, including the eviction gap and evicted-pin rules (`history.mjs:120-142`).
- **Size:** four full panes and 80 events measured 1,993,341 characters against the 4,000,000 limit (`evidence/history.tap:13`).
- **No command channel:** `connect-src 'none'` (`build.mjs:56`), and both browser scripts record zero external requests.
- **Baseline:** `baseline/compare.out` matches the bounded statements in `baseline/README.md`.

## Residuals

- **Evidence binding:** `gestures.json`, `recovery.json` and both tap files carry no subject digest. Only `browser.json` binds itself to the build.
- **Pinch synthesised:** WebKit gesture events are simulated in Chromium (`gestures.mjs:81`).
- **Size worst case:** the measurement was taken after unpinning. Twelve pins plus unbounded `kept` visits are unmeasured.
- **Burst titles:** a row is titled Pan or Zoom from its last sample only (`history.mjs:180`). The category is unaffected.
- **Unassessed:** keyboard, no-motion and text-view parity beyond what the scripts drive, physical hardware, multi-tab use and other browsers.
- **Independence:** cross-family, with expectations recorded before exposure. This is no qualification, adoption or release statement.

## Inspected

`history.mjs`, `app.jsx`, `Pane.jsx`, `gestures.mjs`, `recovery.mjs`, `README.md`, `baseline/README.md`, `baseline/compare.out`, all seven text evidence files, `INPUTS.sha256`, the interim review, the T-040 ticket and `Map.jsx:396-570`. `browser.mjs`, `history.test.mjs`, `build.mjs` and `navigation.mjs` were read by targeted search or section only. Not opened: both CSS files, both PNGs, `compare.sh`, `compare.sha256` and the dist HTML.
