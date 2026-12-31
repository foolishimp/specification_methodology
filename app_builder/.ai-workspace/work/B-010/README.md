# B-010 · Build chain source comparison

31 December 2026. [The ticket](../../tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md) concerns which comparison the sources can support. The [former check](before.log) reproduced the single discrepancy on the beta.4 checkout. The first difference at 29a625270 was the linked-pane paragraph. It changed the proposed interaction contract. The published Save, named-view, Method and Builder examples retain their original inputs.

From Multiverse with the [checkout environment](../../../README.md#working-in-a-checkout) selected, run the following.

```sh
python3.13 -IB scripts/test_build_chain.py
node scripts/probe_build_chain.mjs
cd build_tenants/main
node --test studies/viewport-history/history.test.mjs studies/world-canvas/trial/boundary.test.mjs
node --test tests/projects-chain.mjs tests/projects-play-joint.mjs tests/projects-starters.mjs tests/workspace-interchange.mjs
```

The [historical tests](chain-test.log) read Git objects directly from this local history into temporary directories. No checkout, replacement of prior digests or Git writes. The original 16 files at 73f969125 and 22 named-view files at 7209ec1b0 are separate comparisons. The 25-file [live comparison](chain-live.log) explicitly selects the newer requirements with the full named-view set, model and state code and the Build chain browser test. A missing views file cannot select an older contract. The wrong UX in either direction, an unknown edit and mixed host code are refused.

| Added obligation | Evidence and limit |
|---|---|
| Follow, pin and outstanding confirmations | The [linked-pane tests](linked-tests.log) cover a study's two panes and reconnection. A pinned record cannot acquire the status of a live read. |
| A reply for a different visit, trial or permission | The study checks changed grants during a delayed request and invalid bindings. See also [Observe](../../../build_tenants/main/design/observe/reader.test.mjs). These cases do not cover every label on every surface. |
| Recover camera, selection, focus and independent private history | Layout tests cover nested panes, recovery and damaged records. [Projects tests](chain-browser.log) cover local recovery, shared visits and return. The shared publication contains no private history. |
| Keyboard, motion and ordered text | [Observe](../../../build_tenants/main/design/observe/browser.test.mjs) compares the terminal projection with two keyboard-operated regions under reduced motion. Cross-surface parity remains with T-046 and T-047. |

The complete offline suite passed 48 + 351 + 265 tests in a private copy, with identical index, play, review, embed and sidecar HTML bytes. An initial partial copy put the tenant outside the expected path and failed module discovery. Only the complete tree supplied these results. The 32 focused browser checks repeat part of that suite. The 24 linked-pane checks are additional. Passing a provenance check cannot certify the linked-pane design, an owner decision, publication or release.

## Effect of the independent challenge

Fable's [first review](../T-051-observe/review/review.md) found that the original logs did not identify all the sources behind the behaviour checks. The current 25-file comparison remains a check of provenance. The [supplement](support.json) records the static local imports of the selected browser, Observe, layout and boundary tests and the dynamically bundled pane entry. Seven of 46 were in the original comparison. The other 39 are additional. The remaining inputs include the archive, manual reads, styles, served files, evidence and package lock. Runtime libraries, system tools and the whole test suite are outside that import count.

Run `python3.13 -IB .ai-workspace/work/B-010/compare.py` from Multiverse. An edit to a cited test such as `boundary.test.mjs` now fails this comparison. The [private build comparison](compare.log) checked code, tests, parallel sources and all five output pages. [Full offline test log](tenant-complete.log) · [separate canvas replay](trial-replay.log). The trial's nine controls are a repeat by the Writer. B-009 requires its own independent challenge. The evidence supports using the linked-pane sources for comparison. It leaves linked-pane usability, integration and acceptance open.

## Current comparison

The [reviewed inventory](support.json) and recording log above predate the second Observe repairs. The [current inventory](support-current.json) covers those changes. [Recording](record-current.log) compared the five output pages. A [separate verification](verify-current.log) ran without recording against the live tree, passed on a new copy, then refused one extra byte appended to the copied boundary test. The current script reads the second inventory. Both inventories are supplementary and leave the published examples intact.
