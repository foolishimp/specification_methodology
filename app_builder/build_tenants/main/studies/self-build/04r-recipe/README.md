# T-039 QA4 · Who owns the key?

Jim’s 29 December local grant, direct Multiverse Writer to the Executive. Scope covers these two revised directories and private scratch only. I used targeted synthetic counterexamples and dependency checks because a real proposal and successor are outside this assignment. The [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) applies. STDO 3.3.6 verified with manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The worker reader returned `starter_not_selected`. I used installed sources directly. The STDO 4 archive, embedded pins and 12 live inputs checked out.

Fable 5.2 qa4 review SHA-256 `062a274d2d8ef64ee4710cbccb777a2759865326c97aa33664792f8b4def604b` on input list `d177b6f48d9ac53e42a31b521197655487ed8ea6935c911fed7206b007a3d686`. The Executive resolved finding 1 under the [event contract](../04-spec/APP_SPECIFICATION.md#event-and-state-contract). A focus restoration marker on a control gives the shortcut no claim to its keys.

I copied all [original recipe](../04-recipe/README.md) executables. Only [keys.ts.in](keys.ts.in) and [exercise.mjs](exercise.mjs) differ. The handler checks native controls and widget roles on the target and ancestors before cancellation. The double models place, tag, role and ancestry. With the original template and revised tests, [Keep failed](red.txt) by canceling and sending Back. With the repair, [19 simulated control cases](trial.txt) leave both effects absent for every active fixture. Evidence, location and a plain work place consume once. Composition, stale target and editors are simulated too. Real event routing, custom controls without semantic markers and browser evidence remain open.

Both synthetic detail hashes match the specification examples. Comparing all four active reports with the [old trial](../04-recipe/trial.txt), only the generated keys.ts digest changed in each. Moving the same data between pins still gives identical output. ArrowUp and focus search still change only keys.ts. The existing trail condition applies to search too. The seed holds text interpreted by a narrow external compiler. The safety policy is hand-written.

From app_builder run these checks. The two diffs should show the control guard and the independent tests.

```sh
S=build_tenants/main/studies/self-build
shasum -a 256 -c "$S/04-recipe/inputs.sha256"
cd "$S"
shasum -a 256 -c 04r-recipe/originals.sha256
(cd 04-recipe && shasum -a 256 -c SHA256SUMS)
(cd 04r-recipe && shasum -a 256 -c SHA256SUMS)
diff -u 04-recipe/keys.ts.in 04r-recipe/keys.ts.in
diff -u 04-recipe/exercise.mjs 04r-recipe/exercise.mjs
node 04r-recipe/test.mjs
```

See [assembly](../04r-assembly/README.md) for the compulsory checks and joint return.
