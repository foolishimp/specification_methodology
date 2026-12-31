# T-039 Stage 4 · Targeted pre-connection recheck (qa4r)

`2e949f27d3820e29a423dac2e965dfcf367ce652f23be1de10197f8b75f9509f  INPUTS.sha256`

Reviewer Claude Fable 5.2, cross-family to the Codex Writer. Read-only source review in 6 tool rounds. I ran nothing, so retained logs and every digest are unreproduced. `S/` is `build_tenants/main/studies/self-build/`, `C/` is `build_tenants/main/code/`.

## Result

- **qa4 finding 1:** addressed in source.
- **qa4 finding 2:** addressed for composition, stale focus and placed editors, with the residual masking listed below.
- **Blocker:** none found to the local reversible 1, 2, 2, 1 comparison under existing authorisation.
- **Joint pass:** by static derivation, a clean assembly and the revised browser contract can both pass. No B exists, so this is not observed.

## Claim 1 · Focused controls keep their keys

- The handler now refuses when the focused target or any ancestor is a native control or widget role, before cancellation (`S/04r-recipe/keys.ts.in:42-48,66`).
- Keep, Jump to evidence and connection links are all `button` elements (`C/projects/Inspector.tsx:141,160,167`), so each is vetoed.
- The Evidence and location headings are plain `h3` and `h2` with a place (`Inspector.tsx:69,174`). No control ancestor sits between them and `main.pv-work` (`C/projects/Projects.tsx:250-252,261`), so both remain eligible.
- The browser contract now asserts the real Keep, jump and every enabled connection button are focused, placed and inert (`S/04r-browser/journey.mjs:313-318,357-366`).
- Its B positive still starts from focused Evidence (`journey.mjs:101-149,259`).
- The detached double now models tag, place, role and ancestry (`S/04r-recipe/exercise.mjs:64-81`). The original template fails on Keep under the revised test (`S/04r-recipe/red.txt:10-22`). The repaired run passes (`S/04r-recipe/trial.txt:6,18`).
- The rule is not redefined. Specification lines 104-105 already exclude "focus that belongs to another interaction", and 04-spec is unchanged.

## Claim 2 · Negatives discriminate their guards

Now discriminating on a future B:
- **Composition:** a trusted chord has `isComposing` shadowed at window capture (`journey.mjs:281-311`). Removing the guard at `keys.ts.in:26` would dispatch.
- **Stale focus:** a trusted chord with focus moved to the eligible location heading. Only `target !== e.target` stops it (`keys.ts.in:64`).
- **Placed input, textarea and select:** a single veto each (`keys.ts.in:67`).
- **Placed link and button widget:** vetoed only by the new control list (`journey.mjs:331-356`).

## Findings

**A · Severity 4 · Residual non-discriminating mutations.**
- Placed contenteditable is vetoed twice (`keys.ts.in:65,67`), and placed textbox twice (`:46,67`). Deleting either leaves the case passing. The Writer disclosed this (`S/04r-browser/README.md:17`).
- The retained untrusted cases (`journey.mjs:382,397`) and unplaced editors (`:419-430`) still fail earlier guards. They are supplemented, not repaired.
- Dialog cases are masked because `ready(s)` detaches the handler (`S/04r-recipe/compile.mjs:25`). The overlay selectors are covered by doubles only.
- These control-list entries are tested nowhere: `area`, `label`, the media and embed tags, and the roles checkbox, grid, listbox, menu, menubar, menuitem variants, option, radio, radiogroup, scrollbar, separator, spinbutton, tablist, toolbar, tree and treegrid (`keys.ts.in:43-46` against `exercise.mjs:145-152`).
- No real-browser case covers `cancelable`, keyCode 229, AltGraph, hidden document, design mode, multiple roots, popover or `[inert]`.
- The location heading positive exists only in the double (`exercise.mjs:143-144`).

**B · Severity 5 · Hint breadth.** The title reads "Back from the work area" (`compile.mjs:29`). After the repair only the two headings dispatch on seed surfaces. The wording matches the operator's definition but may overstate reach to a user.

## Preserved protections

- **Mapping still decides the key.** By recorded digest, `apply.mjs`, `compile.mjs`, `mapping.mjs` and `test.mjs` are identical in 04-recipe and 04r-recipe (`S/04-recipe/SHA256SUMS:3-4,8-9`, `S/04r-recipe/SHA256SUMS:2-3,6,9`). Key, modifiers and message still flow only from the selected detail (`mapping.mjs:9-23`, `compile.mjs:12-13`).
- **Mutation controls hold.** Swapped pins give identical files, and ArrowUp and focus-search change only `keys.ts` (`trial.txt:11-17`).
- **Assembly protections are unchanged in the source read.** These are the four-file proof, receipt and review pins, acknowledgement, historical verifier, specification digest, inspect-step citations and seed rebuild equality (`S/04r-assembly/build.mjs:82-99,123-124,141-153,224-227`).
- **Only the recipe paths and pins changed.** Paths are at `build.mjs:148,203`, the fixed-list digest at `:64` and the template pin at `S/04r-assembly/fixed.sha256:1-4`. These agree with the manifest entries.
- **Browser scripts.** `compare.mjs` and `probe.mjs` carry the same recorded digests as the frozen source.

## Joint pass derivation

- Standalone mounting has no launcher or connection (`C/browser.tsx:35`), so the handler attaches.
- `dist/index.html` carries no `mv-surface` meta. Only the sidecar page does (`C/preview.mjs:54,61-64`).
- All 35 guard cases resolve inert against the revised handler.
- The five key routes dispatch once from Evidence.
- The retained A-as-B control fails exactly those five, plus identity (`S/04r-browser/README.md:40`).

## What would defeat it

- B's taller Back button shifts layout enough to change `visible` or `ring` (`journey.mjs:24-25`).
- macOS reports AltGraph for the chord.
- A rebuilt revision 1 differs from the archived page.
- Any pass that needs a guard or test edit.

## Residuals

- qa4 findings 3 to 6 stand as disclosed limits.
- No acknowledged receipt for the reviewed packet exists in this subject, so assembly stays unrun. The preflight built nothing (`S/04r-assembly/preflight.txt:16`).
- **Open:** B evidence, OS routing, real IME, assistive technology, human benefit, examiner, decider and deadline.
- **Not inspected:** `test.mjs` body, `files.mjs`, `preflight.mjs`, both report archives, 04-intake, and line-level diffs against 04-browser and 04-assembly.
- **Read fully:** `PRIOR.md`, the three 04r READMEs, `keys.ts.in`, `exercise.mjs`, `mapping.mjs`, `compile.mjs`, `apply.mjs`, `build.mjs`, `journey.mjs`, `compare.mjs`, `probe.mjs`, `red.txt`, `trial.txt`, `runtime.tsx` and specification lines 94-110.
