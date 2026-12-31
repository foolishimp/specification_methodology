# T-039 Stage 3 with Stage 2 · Task 10 adversarial review (qa3)

`aac56d13ef7fd7e1d64b09bc9155bfb480476133f0224653a2faa48ec8a161fa  INPUTS.sha256`

Reviewer Claude Fable 5.2, cross-family to the Codex Writer. Read-only source review in 13 tool rounds. I ran nothing, so retained logs and trace hashes are unreproduced. "Derived" marks a counterexample read from source with no retained trace. `S/` is `build_tenants/main/studies/self-build/`, `C/` is `build_tenants/main/code/`, `N/` is `build_tenants/main/studies/navigation-calculus-5/`.

## Result

The reduction stands as a bounded reducer-level study, and the Writer's stated limits are honest. It does not yet evidence a shared abstraction over effects. A fresh reader can specify the Back invariant but not the keyboard change.

## Findings

**1 · Severity 2 · Same expression across three machines.** Satisfied for reads, indeterminate for effects.
- All three comparisons run on the single `lab` receiver with empty effects (`S/03-calculus/transfer.mjs:28-40`, `calculus.ts:48-54`).
- The Projects receiver accepts only back, save and four sidecar operations (`projects.ts:32,52-69`). `compare` bound to Projects stops at tick 0 with `unsupported receiver` (derived).
- Receivers and machines are closed sets (`calculus.ts:6-7`, `N/domains.mjs:5`). Orchard is a literal node, not a new machine (`transfer.mjs:165-166`).
- The Writer's own disproof is unrun (`RETURN.md:66`).
- In its favour, the Multiverse machine calls the actual `update` (`N/recovery.mjs:3,29,51`).

**2 · Severity 2 · Revocation also blocks owed protective acts.** Falsified against "preserving lawful duties, evidence and recourse".
- `denied()` gates every operation (`calculus.ts:21-29`). Retained `revoked proxy` ends with effects `["share"]` and no withdraw (`summary.json:144-152`). `[share, withdraw]` with `revokedAt:1` stops the same way (derived).
- In intake, `status` and `recover` pass through `authorize`, which refuses on `REVOKED` or expiry (`S/03-intake/intake.py:170,181,279`). An interrupted write then cannot be read back.
- Only pre-write refusals were exercised (`exercise.py:94-110`).

**3 · Severity 2 · Fresh-reader sufficiency for keyboard Back.** Indeterminate. Supported: one `navigate/back` message, one pop, one focus command, no save, disabled when empty (`project-checks.mjs:57-79`, `C/projects/Projects.tsx:190`). Missing:
- **One joined case.** Calculus uses 8→7 on project-recovery. Evidence uses 9→8 with six Tabs on `ed2828d2afb4` (`S/03-evidence/current.json:13`). The model still says five (`S/02-model/models.json:740`), and `S/03-calculus/README.md:7` reports no current count.
- **The key path.** The handler knows only Ctrl/Meta K and S (`C/projects/runtime.tsx:64-78`). Other key handlers sit at `feedback/Feedback.tsx:66`, `play/Play.tsx:192` and `Map.tsx:248`.
- **"Reversible".** Back discards the departed view with no forward (`C/projects/state.ts:198`). It leaves the project dirty, so a later save persists the pop (`C/projects/host.ts:50-52,208-210`).
- **Screen position.** It moved despite restored focus (`S/03-evidence/README.md:13`).

**4 · Severity 3 · Observed receipt kept distinct.** Partly falsified.
- Unconsumed outcomes are dropped (`calculus.ts:61,77`). `[back]` with a `completed` outcome ends `complete` with no record (derived).
- A receipt binds only `id`, always 1, and the command digest (`projects.ts:40`). Another run's receipt would confirm.
- `Outcome` carries no standing (`language.ts:49-51`).
- The reconcile guard at `projects.ts:31` is unreachable. Recovery is tested on the host directly (`project-checks.mjs:103-110`).

**5 · Severity 3 · Intake exact subject.** Satisfied for a predecessor on synthetic text, indeterminate for the candidate.
- The retained write came from adapter `8b26670…`, which is absent. Frozen `3ee3476…` has no take run and no acknowledged reply (`S/03-intake/README.md:76`).
- The receipt names no producer (`proof/receipt.json:1-38`).
- Intake grant and calculus Grant share no mapping (`intake.py:178-181`, `language.ts:41-47`).

**6 · Severity 4 · Distinct actors.** Simulation, consent and refused submission are distinct (`transfer.mjs:37`, `projects.ts:53-62`, `calculus.ts:28`). Human choice is not: one actor covers every atom, and the pick is a recipe constant (`calculus.ts:22`, `recipes.ts:18,27`). Queue is rejected, not modelled (`transfer.mjs:202`).

**7 · Severity 4 · Coupling.** Question and drawing names are fixed in the language and lab runtime (`language.ts:8-10`, `N/runtime.mjs:47-56`).

**8 · Severity 5.** The Projects witness starts from `trace.initial` (`witnesses.mjs:13`). Five is one of nine counts ranging up to 18 (`scripts/t001-transfer/README.md:46`).

## Recommended limits and holds for the App Specification

- Specify only message equivalence: the key sends the button's one message under the button's guards. Hold benefit, effort and shortest-path claims.
- Address or hold each blocking gap:
  - one browser case on `ed2828d2afb4` joining key event, command capture and non-default camera
  - a definition of reversal
  - a key-conflict and editing-focus rule
  - owed acts after revocation
  - outcome provenance
- Hold shared-primitive, cross-machine effect, submission, disclosure and successor claims.
- Hold intake use until the exact candidate runs under separate authority with a real reviewed packet.

## Upstream dependencies

- STDO 3.3.6 manifest.
- Twelve STDO 4.0 RCx pins, with no verified native schema, checker or guided builder (`S/01-baseline/DEPENDENCIES.md:17`).
- stdo-builder `3.3.3-dev.w52b`, plus Node and Git binaries pinned by digest on one host (`intake.py:22-26`).
- Tenant `node_modules`, trusted by version only (`S/01-baseline/README.md:30`).
- `N/` and the sidecar code, which sit outside the ten frozen directories.
- Owner-appointed examiner, decider and deadline, which remain absent.

## Residuals and inspection

- **Unassessed:** Lean, archive contents beyond manifests, `02-canvas` sources, `03-evidence/check.mjs`, `03-history/check.py`, screenshots and human use.
- **Read fully:** `03-calculus` sources and returns, `intake.py`, `C/projects/host.ts`, `N/recovery.mjs` and the study READMEs.
- **Read in part:** `state.ts`, `runtime.tsx`, `exercise.py`, `summary.json` and `models.json`.
