# Stage 2 · Recursive self-model, navigated in the app

**Subject manifest** `67978ce00e43c84ae32be5429830ec8cd3f311fbbcc43b45a9650ba85f737429  INPUTS.sha256`
**Reviewer** Claude Fable 5.2, cross-family to the Codex Writer. Read-only. I executed nothing and recomputed no hashes.

## Result

**The bounded demonstration is supported, with four findings.** None of my source-first falsifiers fired. No draft unknown stands in for absence, and Back lands on the recorded target in the retained run.

| Claim | Result | Evidence |
|---|---|---|
| Native project/1 and model/1 built through real tenant functions | satisfied | `02-model/model.mjs:249-267` uses `Model.parse`, `update`, `exportJSON` |
| Citations trace to real logic | satisfied for the lines I opened | `state.ts:161` and `:198`, `Projects.tsx:190`, `scripts/t001-transfer/README.md:46-47` (5 and 19) |
| Seven families and eight aspects present | satisfied structurally, semantic support indeterminate | `check.mjs:33`, `:88-96`, `:210` |
| Break a reference, omit an aspect, withhold or revoke an observation | satisfied in code | `tests.mjs:145-177`, `:190-203`, `:221-234`. Effort stays unknown (`evidence.json:3201-3204`) |
| Recovery and Back in the actual app, build `ed2828d2afb4` | satisfied on the retained operator run | `browser.json:246-247`, `:329-330` |
| Historical `ca07ef92` kept separate from the current build | satisfied | `check.mjs:139-143`, `generate.mjs:161` |

## Findings

1. **Severity 3 · Not reproducible from this closed subject.** `model.mjs:128` and `snapshot.json:21` bind `build_tenants/main/tests/projects.test.ts`. A glob of `build_tenants/main/tests/**` returns nothing. From this copy `generate.mjs` would throw at `model.mjs:20`. `check.mjs:182` would report `implementation/test` as missing and exit 1. The fix is packaging and carries low regression risk. The L172 anchor is unverified by me.
2. **Severity 3 · Aspect values are templated.** `generate.mjs:71-81` gives all 53 entities one identity distinction, a boundary that restates titles and the world-level disproof as ambiguity. The unknown open question gets the reading "formal or proposed" (`generate.mjs:62-64`, `evidence.json:3169`). `check.mjs:91` accepts any non-empty value. The supported-absence and non-applicability branches are never exercised with real data. The Writer does not overclaim here. The blast radius is any later reliance on the eight-aspect account.
3. **Severity 4 · Canvas output identity is ambiguous.** `02-canvas/README.md:34` records dataset `3e11d404…`. `check.log:26` records `81c5c382…` beside the same page hash `52db0a64…`. Neither output is in the subject. The cause is unknown.
4. **Severity 4 · Ancestry is a bare null.** `generate.mjs:47` writes `predecessor:null` and `check.mjs:61` requires it. Nothing separates a supported "no predecessor" from an unknown. It is not shown as filled.

## Residual limitations

- The canvas is a staged, string-patched copy of the navigation study (`build.mjs:71-92`), not the Projects canvas. Its browser probe covers one edge per viewport (`probe.mjs:42`). The 53-link result is reducer-level (`render.jsx:21-28`). It does not assert that Back restores the camera, and it does not restore the native trail.
- The browser probe derives expected focus from the same tenant functions (`browser.mjs:94-99`). The restored views come from the file, which gives partial independence.
- "Supported" in `check.mjs:191` means locator availability, so the assumed shortcut counts as supported.
- The recursive path joins a `ca07ef92` invocation to current source lines. No evidence shows `state.ts` was the same at `ca07ef92`. The limit is disclosed.
- `INPUTS.sha256` covers the three study directories only.
- Human effort, unaided construction, conformance and adoption remain unassessed.

## Inspected

- **02-model:** README, RECORD, `model.mjs`, `generate.mjs`, `check.mjs`, `tests.mjs`, `io.mjs`, `browser.mjs`, `browser.json`, `project.json`, and parts of `snapshot.json` and `evidence.json`.
- **02-canvas:** README, `build.mjs`, `probe.mjs`, `render.jsx`.
- **02-integration:** README, `check.log`.
- **Supporting source:** `state.ts:100-211`, `Projects.tsx` (grep), `scripts/t001-transfer/README.md:35-49`, the T-039 ticket.
