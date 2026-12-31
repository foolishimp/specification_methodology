# T-040 offline comparison

The operator ran this walk from app_builder on 2026-12-29 at 01:23:52–01:23:54 UTC
with Node 24.7.0, Playwright 1.58.2 and headless Chromium 145.0.7632.6.
The three compare files preserve the script, console output and input digests.
To repeat in a fresh offline browser context from app_builder, run

```sh
b=build_tenants/main/studies/viewport-history/baseline
shasum -a 256 -c "$b/compare.sha256" && zsh "$b/compare.sh"
```

* T-039 self-build showed one map. The walk named and saved a personal HUD
  layout and a separate view. After reload it found the layout recall button
  and the view listing. It did not activate either recall control.
* One-world Play split A/B. Pinning A kept 17:00 and zoom 1 while independent
  B showed 17:32 and zoom 1.25. Both measured 699.609375 CSS pixels before
  and after the attempted divider drag. The page exposed zero separator roles.
  After Save arrangement, reload, Reopen saved paused and Reopen local evidence,
  the reported widths, times and select values matched.

This walk establishes manual controls and the observed values only. One drag
cannot rule out other resize paths. The walk did not test automatic workspace
history, arbitrary nested splits or full state equality after reopening.
