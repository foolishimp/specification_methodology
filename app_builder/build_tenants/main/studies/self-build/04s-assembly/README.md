# T-039 task 12 · Assembly return

See the [Writer assignment and evidence](../04s-recipe/README.md). Only the two recipe references and fixed-list pin changed in [build.mjs](build.mjs). The [fixed list](fixed.sha256) changes four paths and the compiler digest. The [intake](../04-intake/verify.mjs), proof checks and comparison order remain unchanged.

[Preflight](preflight.txt) passed in 4.805 s using archived seed material. It refused empty proof, mismatched inputs and drift. No new ticket, proposal activation, app build or owner decision. Preserve the earlier failure. Fresh Fable inspection precedes any authorised repeat with the same proposal, reviewed model and ticket. Full browser equality remains open.

From self-build run

```sh
(cd 04r-assembly && shasum -a 256 -c SHA256SUMS)
(cd 04s-assembly && shasum -a 256 -c SHA256SUMS && shasum -a 256 -c fixed.sha256)
diff -u 04r-assembly/build.mjs 04s-assembly/build.mjs
diff -u 04r-assembly/fixed.sha256 04s-assembly/fixed.sha256
node 04s-assembly/preflight.mjs
```

Return prepared for the Executive at 2026-12-28 20:02:45 UTC. The names dry run reported current. No root record was written.
