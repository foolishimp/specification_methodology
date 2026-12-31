# T-047 · Navigation and split-view baseline

[Ticket](../../tickets/backlog/T-047-split-canvas-parity.md) · [Control sample](../../feature-plan/controls.json) · [Navigation 5](navigation.log) · [T-040](layout.json) · [Source and sampler inventory](inputs.sha256)

31 December, Node 24.7.0 and offline Chromium 145.0.7632.6. Fresh builds in a private tenant copy. The 1,600 × 1,000 sampler produced the same bytes as the previous control record, including both page digests. These are counts of labels returned at two points. Other paths can expose other controls. No production replacement follows.

| Question | Earlier Navigation 5 | T-040 split study | Retain for the authoring comparison |
|---|---|---|---|
| Where am I? | The 1,440 and 390 journeys covered a sibling, alias, explicit Back, map detail, region choices and minimap. | Active pane, split and resize, minimap, Map and List, separate camera and layout recovery. | Repeat across a boundary in each pane. Check overview, journey, independent scope and camera focus. |
| What moves? | Browser wheel, middle drag and simulated touch. Smooth in the sampler. | The sampler saw two Instant panes. The history browser used reduced motion. | Check movement under both preferences. A real Mac trackpad, pinch, momentum and Safari remain untested here. |
| What do I save? | Keep, Save place, My views, personal instruments and frozen readings were separate. | Pin current layout, history and optional labels. The 40 retained events span five categories. Reload and restart agreed on the layout digest. | Keep three identities separate. A visit is an address. A pinned reading names an observation. A layout pin arranges views. |
| What can I inspect? | Personal HUD exposed Location, Observations, Minimap, Activity, Copilot and reset. The browser checked instruments, frozen observations and HUD settings. | Initial and settings samples returned 29 and 37 controls. The first viewer returned 46 and 65. The smaller sample alone does not establish removal. | Check docked observation, disconnected Copilot, instruments, independent grading, keyboard, occlusion, alternate drawings and standing in a narrow split. |
| Can I get back? | Recursive and ledger routes, recovery and source identity have earlier controls. | One synthetic profile here. The separate [two-profile study](../T-042-comparison/README.md) holds answers before saving. | Use T-051's explicit missing address and current permissions. Check linked and unlinked panes on the running editor only after T-038. |

Reproduce in a fresh copy with the main tenant packages and lab pages for one-world and self-build. Run the following from that copy's Multiverse directory. The Navigation browser builds the page at its standard destination. The second build needs an unused output directory.

```sh
(
  cd build_tenants/main
  node studies/navigation-calculus-5/browser.mjs
  node studies/viewport-history/build.mjs dist/parity-copy
  node studies/viewport-history/browser.mjs dist/parity-copy
)
node .ai-workspace/feature-plan/probe.mjs build_tenants/main/dist/multiverse-lab/navigation-calculus-5/index.html build_tenants/main/dist/parity-copy/index.html | cmp .ai-workspace/feature-plan/controls.json -
```

This records a baseline. The independent editor and full parity decisions remain open, including D09-31, E03-23 and E04-18. The two browser logs normalise the scratch prefix and trailing whitespace.
