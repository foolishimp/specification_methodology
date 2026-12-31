# T-039 Stage 4 · Pre-construction review (qa4)

`d177b6f48d9ac53e42a31b521197655487ed8ea6935c911fed7206b007a3d686  INPUTS.sha256`

Reviewer Claude Fable 5.2, cross-family to the Codex Writer. Read-only source review in 8 tool rounds. I ran nothing, so retained logs and digests are unreproduced. `S/` is `build_tenants/main/studies/self-build/`, `C/` is `build_tenants/main/code/`.

## Result

I found no blocker to one authorised private ticket or to the 1, 2, 2, 1 comparison under the documented trusted-host assumptions. The data-selected rule is expected to cause the result. As frozen, the recipe and the browser contract cannot both pass on B (finding 1).

## Findings

**1 · Severity 2 · Recipe and browser contract disagree on focused controls.** Derived counterexample.
- The handler accepts any focused `[data-place]` element in `main.pv-work` that is not editable or in the map (`S/04-recipe/keys.ts.in:55-57`).
- Keep carries `data-place="keep"` (`C/projects/Inspector.tsx:160`) and sits inside that main (`C/projects/Projects.tsx:250-252`).
- The guard session runs on every build and requires the chord to be inert with Keep focused (`S/04-browser/journey.mjs:269-270,351-354,150-158`).
- A recipe-built B would dispatch Back there, so `compare.mjs` cannot exit 0.
- The same holds for connection links and jump-evidence (`Inspector.tsx:141,167`).
- The browser README reserves focused controls (`S/04-browser/README.md:51`). The specification does not decide (`S/04-spec/APP_SPECIFICATION.md:104-105`).
- The detached test cannot see this, because its stub matches every selector (`S/04-recipe/exercise.mjs:67`).

**2 · Severity 3 · Three browser negatives do not discriminate their guards.**
- Composition and stale-target cases dispatch untrusted synthetic events (`journey.mjs:298-302,317`). The handler rejects untrusted events first (`keys.ts.in:26`).
- Surrogate editors carry no `data-place` (`journey.mjs:339-350`), so they fail before the editable veto.
- Removing those guards would leave the cases passing. Only DOM doubles cover them (`exercise.mjs:140-146`).
- Repeat, prior consumption, selection, focus loss, modifiers, dialogs and empty trail use real events and do discriminate.

**3 · Severity 3 · The seed's own contribution is narrow.** Disclosed by the Writer, recorded as a limit.
- The native model treats the detail as text (`APP_SPECIFICATION.md:96`). A study reader interprets it within a closed grammar of three keys, two messages and one binding (`S/04-recipe/mapping.mjs:3-7,13`).
- Guards, placement, hint wording and CSS are hand-written (`keys.ts.in`, `S/04-recipe/compile.mjs:19-35`).
- The ticket text carries source triples only (`S/04-spec/packet/proposal.txt:47-49`), so the Builder path carries no rule.
- The seed's native intake pins Method 3.3.3 and an older definition digest (`C/executive/builder.mjs:14-16,55` against `S/04-intake/proof/receipt.json:11`). The seed supplies preview text only (`S/04-intake/intake.py:121`).
- Supportable claim: the seed stores, verifies and reopens a packet whose selected bytes parameterise an external compiler.

**4 · Severity 3 · Intake authority is self-attested and cannot be renewed.**
- A real grant needs two distinct nonempty pinned files, with no issuer check and no upper bound on expiry (`intake.py:181-188`).
- The grant digest is bound into the reservation and every verb re-authorises (`intake.py:279,286-287`). If the grant expires between the write (`:274`) and export (`:347-348`), status and recover refuse and a new grant mismatches.
- The corrected acknowledgement is consistent across adapter, reader and proof (`intake.py:307-308`, `S/04-intake/verify.mjs:60`, `receipt.json:34`).
- The actual proposal is 3,881 bytes and its first line has the synthetic ticket's shape. The slug prediction (`verify.mjs:57`) is unobserved for this text.

**5 · Severity 4 · `apply.mjs` alone does not meet the specification's consumer checks.**
- It accepts a citation from any step (`mapping.mjs:30-32`) and does not check the specification digest (`S/04-recipe/apply.mjs:88-90`).
- Only assembly enforces both (`S/04-assembly/build.mjs:123-124,150-152`).

**6 · Severity 5.** The template requires a nonempty trail for every message, including focus search (`keys.ts.in:15-17,29`).

## Hard-coding and causation

No revision switch found.
- Compilation takes no revision (`compile.mjs:9`). Model name and pins select a record only (`mapping.mjs:26,45`).
- The swapped-pin control gives identical files. Key and action mutations change only `keys.ts` (`S/04-recipe/test.mjs:174-180`, `S/04-recipe/trial.txt:10-13`).
- Duplicate item IDs are refused natively (`C/projects/model.ts:37`).
- Recipe and assembly agree on mode 0600 for changed files (`apply.mjs:100`, `S/04-assembly/files.mjs:108`).

## Evidence classes

- **Synthetic check.** The 04-intake proof covers packet `1f2fbe19…` under authority `T-039-synthetic` (`S/04-intake/proof/grant.json:6`). It cannot satisfy assembly, which requires the reviewed packet in the receipt (`build.mjs:95-99`).
- **Local one-ticket authority.** None for packet `2e116fe9…` exists in this subject.
- **Mandatory historical proof.** Assembly requires a four-file acknowledged export (`build.mjs:82,141-146`). It proves consistency, not provenance.
- **Independent local compiler.** 04-recipe, exercised on synthetic packets only.

## What would defeat the claim

- B fails the Keep case, or passes only after an unreviewed guard or test edit.
- A rebuilt revision 1 differs from the archived page (`build.mjs:224-227`). The preflight ran no build (`S/04-assembly/preflight.txt:16`).
- Repeats differ, or A and B differ outside the three declared files.
- The key fires in A, or the button differs between builds.
- A receipt for another packet, or an unknown reply, is used.

## Residuals and inspection

- **Not inspected:** 04-effects, 04-duty code, `check.py`, `delta.sh`, `synthetic.mjs`, `probe.mjs`, `preflight.mjs`, `button.mjs`, most of `compare.mjs`, `review.json` model bodies and all archives.
- **Read fully:** the specification, proposal, `recreate.mjs`, the four recipe sources with `test.mjs` and `exercise.mjs`, `intake.py`, `verify.mjs`, `build.mjs`, `files.mjs`, `builder.mjs` and the study READMEs.
- **Open:** B browser evidence, OS key routing, assistive technology, human benefit, examiner, decider and deadline.
