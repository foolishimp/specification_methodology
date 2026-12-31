# T-039 QA4 · Assembly return

I copied all [original assembly](../04-assembly/README.md) executables. Only [build.mjs](build.mjs) and [fixed.sha256](fixed.sha256) differ. Both mapping selection and application use [04r-recipe](../04r-recipe/README.md). Four recipe paths, the template digest and the embedded fixed-list digest changed. CLI arguments, dependency pins, proof checks and comparison order are unchanged.

Run from self-build. Expect differences in the two indicated files.

```sh
(cd 04-assembly && shasum -a 256 -c SHA256SUMS)
(cd 04r-assembly && shasum -a 256 -c SHA256SUMS && shasum -a 256 -c fixed.sha256)
diff -u 04-assembly/build.mjs 04r-assembly/build.mjs
diff -u 04-assembly/fixed.sha256 04r-assembly/fixed.sha256
node 04r-assembly/preflight.mjs
```

[Preflight](preflight.txt) passed using the archived seed. It rejected empty proof, unknown reply, mismatches and drift. Full assembly remains compulsory for any later authorised comparison. Only assembly checks the specification digest and inspect-step citations together. A historical match establishes consistency only. Grant provenance and expiry recovery remain unresolved. No new intake, connected compilation, successor or owner decision occurred.

Joint return to the Executive for fresh Fable inspection. On 28 December 2026 UTC work started at 19:51:18. First result confirmed the old Keep failure by 19:52:17. Preflight passed in 4.810 seconds and the synthetic suite including TypeScript passed in 9.049 seconds. Finding 2 still needs separate browser evidence. Findings 3 through 6 remain limits. The next independent check should challenge the guard with focused controls and verify that an eligible heading still dispatches once.
Return prepared at 19:53:21 UTC on 2026-12-28.
