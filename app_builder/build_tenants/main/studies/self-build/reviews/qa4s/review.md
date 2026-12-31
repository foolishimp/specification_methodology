# T-039 Stage 4 · Targeted layout-repair recheck (qa4s)

`ee0da32f34c20ee1ca27e82c5977f16e9bafab054368d9b8ae5647a314c3e808  INPUTS.sha256`

Reviewer Claude Fable 5.2, cross-family to the Codex Writer. Read-only, 5 tool rounds. I ran nothing, so every digest and log is as recorded, not reproduced. `S/` is `build_tenants/main/studies/self-build/`.

## Result

**No blocker found to activating the local 1, 2, 2, 1 comparison.** Real map and host equality stays unobserved until that run. The 04r failure stands unexcused.

## Claims

- **Delta is only the intended one: satisfied.**
  - Recipe: only `compile.mjs` changed by digest (`S/04s-recipe/SHA256SUMS:2-10` against `S/04r-recipe/SHA256SUMS:2-9`). Inside it, only the title (`:29`) and the two CSS rules (`:33-34`) differ.
  - Assembly: `build.mjs` differs at `:64`, `:148` and `:203` only, by reading both files. `fixed.sha256:1-4` changes four paths and one digest.
- **Pins correspond: satisfied.** Compiler `680e284a…` agrees across `SHA256SUMS:3`, `fixed.sha256:2`, `LAYOUT.sha256:1` and `INPUTS.sha256:223`. `layout.mjs` `c8149e56…` agrees likewise.
- **Layout repair addresses the cause: satisfied in the fragment, indeterminate in the real app.**
  - The 04r grid stacked 18.1875 + 1 + 12 plus padding and border to 39.1875 against a 38 minimum. That is the observed 654 − 652.8125 = 1.1875.
  - `layout.mjs:64` asserts that exact delta as its failing control, and `LAYOUT.txt:10-11` shows it.
  - 04s takes the hint out of flow, so the box stays at 38 (`layout.mjs:17-24`). Geometry equals seed for Back, Overview, bar and work at four widths and both themes (`layout.mjs:67`, `LAYOUT.txt:12`).
- **Hint respects purpose and model content: satisfied.**
  - Chord and label still come from the selected binding (`keys.ts.in:72-78`). A non-Back binding yields no hint.
  - The static title now names the two seed surfaces that dispatch (`Inspector.tsx:69,174`). This closes prior finding B and stays inside specification line 104.
- **Proof and guards intact: satisfied.**
  - `keys.ts.in`, `mapping.mjs`, `apply.mjs`, `exercise.mjs` and `test.mjs` are digest-identical to 04r.
  - The trial ran against the new compiler, shown by the CSS digest moving from `13ee572b…` to `8d579c10…` (`trial.txt:4`).
  - Mutation controls still change only `keys.ts` (`trial.txt:17`).
  - The preflight refusals are retained (`S/04s-assembly/preflight.txt:2-4,14-16`).

## Findings

**A · Severity 4 · Layout evidence is weakly bound.**
- `LAYOUT.txt`, `LAYOUT.sha256` and `PRIOR.md` have no entry in `INPUTS.sha256`.
- The operator run is stamped 20:02:25Z (`LAYOUT.txt:3`). That precedes the Writer's return at 20:02:45Z (`S/04s-assembly/README.md:17`), which reports no Chromium launch. The order is unexplained.
- The log prints no per-label 04s rows, so the pass rests on asserts alone.

**B · Severity 4 · The control discriminates at 1344 only.** The 04r delta is 0 at 320, 390 and 768 (`LAYOUT.txt:4-9`). Equality at those widths has no failing counterpart.

**C · Severity 5 · Tight and unmeasured visuals.**
- The gap between the label line and the hint is 0.90625 px (`layout.txt:2`).
- Icon and label move up 6 px against Overview.
- `fits` checks boxes, not glyph ink or the focus ring (`layout.mjs:56-58`).
- No test asserts the title text or the CSS.

**D · Severity 5 · Undeclared omission.** `originals.sha256` and `red.txt` are absent from 04s-recipe. Nothing I read references them.

## Residuals

- Prior finding A and the qa4 limits stand.
- **Open:** B evidence, real toolbar siblings, font fallback, assistive technology and human benefit.
- **Not inspected:** `files.mjs` beyond `:10-11`, `preflight.mjs`, the `exercise.mjs` body, 04-intake, 05-intake, the archives and the full `journey.mjs`.
- **Read fully:** both `compile.mjs`, `apply.mjs` and `build.mjs`, `layout.mjs`, `test.mjs`, `keys.ts.in`, both 04s READMEs, the `SHA256SUMS` and `fixed.sha256` files, `trial.txt`, `preflight.txt`, `LAYOUT.*` and `PRIOR.md`.
