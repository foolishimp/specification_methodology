# Stage 2 browser checks

Jim's 29 December T-039 grant assigned the direct Writer to integrate the operator's local results. Started 28 December 19:13:22 UTC. At 19:13:49 the three copied files matched the [operator log](check.log). Original log SHA-256 was 670596d3b4ad58e3fd3ceb701540467f13253886a668b529c4a66c011b003af2. Only temporary roots were redacted.

The operator finished at 19:12:55 UTC. All 16 model tests passed. The [Projects run](../02-model/browser.json) reopened the pinned page and returned to whole with no storage calls after restart. Every script matched except the [old probe](prior/browser.mjs) which selected either Evidence button. The [new probe](../02-model/browser.mjs) requires the numbered label. Both native JSON inputs matched byte for byte. The [launch error](prior/browser-attempt.json), earlier documents and [manifest](prior/SHA256SUMS) preserve the original attempt. Resolve archived documents from their original directory.

The [canvas checks](../02-canvas/README.md) exercised 53 links through React and state transitions. The independent recovery fixture exercised 12. Chromium 145.0.7632.6 passed the named route at desktop 1440 × 900 and phone 390 × 844 for each, from back to return and from gap to restore respectively. This closes the canvas launch gap. Browser coverage is one route per fixture at each size. Human usability and independent judgement remain open.

Verify from this directory. Repeat the [native](../02-model/README.md) and canvas commands in a disposable copy only.

```sh
shasum -a 256 -c SHA256SUMS
(cd ../02-model && shasum -a 256 -c SHA256SUMS)
diff -u prior/browser.mjs ../02-model/browser.mjs
```

Expect one changed selector and diff exit 1.
Frozen for the Executive on 2026-12-28 at 19:14:07 UTC.
