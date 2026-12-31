# T-040 interaction review · interim source-and-test stage

**Subject manifest**
`535ecce6fd3843aad571b521f735c8e5b78780671d96633d54de349bd78d07a1  INPUTS.sha256`

**Result:** the reducer semantics largely match Jim's revised interaction, but two substantive findings stand: the retained browser walk cannot pass against this `app.jsx`, and the opening layout is unrecoverable after the first action. I ran nothing. Every statement below is from reading source and tests.

All paths are under `build_tenants/main/studies/viewport-history/`.

## Findings

**F1 · Severity 2 · The end-to-end walk cannot pass against this snapshot.**
- `browser.mjs:333` asserts the drawer text matches `/without changing models or running commands/i`.
- The only drawer copy is `app.jsx:264`: "Personal views in this browser. Restore all panes and keep later history. No model changes or commands."
- Reproduction: run `browser.mjs`. `filters()` throws at "Category filters" (`browser.mjs:496`).
- Consequence: recall, Back after recall, pin, naming, reload, restart, unpin and the storage-fault sessions (`browser.mjs:497-606`) never execute for this pairing. No retained T-040 run output is in the snapshot either.
- Repair is likely one line, but which side is correct is the owner's call.

**F2 · Severity 3 · The first layout is lost.**
- Events store only the post-action workspace (`history.mjs:193-200`), and the controller starts with `events:[]` (`history.mjs:292`).
- Reproduction: fresh storage, press Close pane, as in `history.test.mjs:121`. History then holds one entry, "Closed pane A", whose space has one pane. Nothing restores the opening A atlas and B terminal split.
- The tests encode this as intended: `history.test.mjs:85` and `browser.mjs:410` assert empty opening history.
- Workaround: pin before the first action (`history.mjs:237-238`). This conflicts with "no Save prompt, go back to prior layouts".
- Repair looks small (seed an opening event). Regression risk sits in the empty-events branch of `decode` (`history.mjs:126`) and those assertions.

**F3 · Severity 3 · Session-only mode has no in-app exit.**
- Invalid stored data yields "Original preserved. Changes last only in this session" (`history.mjs:299-302`) and blocks all writes (`history.mjs:317`).
- No reset or discard control exists; a grep for `removeItem`, reset or forget in the study found none.
- Reproduction: the `corrupt` case at `browser.mjs:594`. Every later load repeats the warning and persists nothing.
- The report is truthful, but the state is permanent without devtools (REQ-UX-002 safe exit).

**F4 · Severity 4 · The write-failure message understates the loss.**
- "Further changes last only in this session" (`history.mjs:327`) appears when the change that triggered it, or a whole debounced burst, was also not written.
- Reproduction: the `changed` case at `history.test.mjs:440`, or a second tab writing first (`history.mjs:322`).

**F5 · Severity 4 · Eviction is shared across categories, and unpin can be irreversible.**
- 80 pan or zoom bursts evict every Layout event (`history.mjs:199`). The limit is disclosed at `app.jsx:268`.
- Unpinning a pin whose source was evicted deletes the only copy immediately, with the notice "Layout unpinned" (`history.mjs:244-245`, `app.jsx:252-255`).
- Reproduction: the sequence at `history.test.mjs:326-347`.

## Claims supported by source

- **1–4 panes, nested x/y splits:** four ids, depth bound and split refusal (`history.mjs:9,91,210-211`), with pointer and keyboard divider resize (`app.jsx:91-151`).
- **Independent panes:** split deep-clones the pane (`history.mjs:214`), and navigation updates one pane only (`history.mjs:203`).
- **One event per burst:** the native gesture token plus pane and type decide continuation (`history.mjs:338-340`), and a continuing sample replaces the head event (`history.mjs:196-199`). Pin, focus and restore break a burst.
- **Restore appends:** it records a new Layout event and keeps later ones (`history.mjs:229-233`).
- **Pins:** unlabelled by default, named later without touching the captured space, and unpinned without removing an in-window event (`history.mjs:234-253`).
- **Reload symmetry:** I traced step outputs against `decode` and the native `restore` in `navigation-calculus-5/navigation.mjs:201-242`. I found no state that step accepts and decode rejects. Unit tests reopen through the real controller and catalogue, not mocks.
- **No false persistence found:** the stale-source check and readback come before the claim of saving (`history.mjs:322-324`).
- **Observation versus command:** the study has no command channel, the build sets `connect-src 'none'` (`build.mjs:56`), and both the drawer and case panel state it.
- **Baseline comparison:** `baseline/compare.out` matches the bounded statements in `baseline/README.md`.

## Residuals

- **Size ceiling unverified:** persistence stops above 4,000,000 characters (`history.mjs:11,322`) while eviction is by count. Repeated Inspect captures across four 12-deep Back stacks may exceed it. The only size evidence is an unretained diagnostic (`history.test.mjs:352`).
- **State not captured:** open pane panels, list scroll and focus are not in history. Restore remounts the panes (`app.jsx:348`).
- **Baseline digests:** the `dist` HTML files are absent from the snapshot, so `compare.sha256` and the hash assertions at `browser.mjs:36-41` are unverifiable here.
- **Gesture test:** `gestures.mjs` synthesises WebKit gesture events in Chromium (line 81).
- **Not assessed:** keyboard, no-motion and text-view parity beyond what the scripts drive. This is no qualification, live observation or closure.
- **Independence:** cross-family (Claude assessing Codex work). Expectations were recorded before opening the candidate.

## Inspected

`history.mjs`, `history.test.mjs`, `app.jsx`, `Pane.jsx`, `gestures.mjs`, `browser.mjs`, `build.mjs`, all four `baseline/` files, `INPUTS.sha256`, the T-040 ticket, and the supporting `navigation.mjs`, `detail.mjs` and `runtime.mjs` (case helpers only). `shell.css` and `pane.css` were not opened.
