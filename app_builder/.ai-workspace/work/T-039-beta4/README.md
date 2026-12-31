# Multiverse migration to STDO 4.0.0-beta.4

**Applied and verified locally on 31 December 2026.** Jim authorised this
[Multiverse project](../../tickets/active/T-039-multiverse-defines-multiverse.md)
maintenance on the existing ticket. Codex acted as direct Writer from 04:50 ACDT
and performed the checks below. This return covers the checkout and both local
clients. Independent QA, qualification of the private beta, managed delivery and
publication remain outside this work.

## What changed

The installed `stdo-migrate` tool planned and applied the change to the
[Product Definition](../../../stdo_app_builder.json) and regenerated the local
Codex and Claude bindings. Reapplying returned `already current`. Only the Method
selector and basis changed in the definition. The Product identity, scope, tenants,
adopted rules and permissions stayed the same.

| Observed SHA-256 | Before | After |
|---|---|---|
| Product Definition | `279a115da25c545040d70fc4103a9de528863f849a2372c2598e0724ed51723f` | `00f33454c0b8a598c3b56ad959ac0e1077afe3aa11bf4424897a741dbd46ce81` |
| Method manifest | `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba` | `60288f1218a85552c59494742c43ab35d47ef21bd5e7dad8bc8aafa8705a1fa5` |

The [checkout helper](../../../../scripts/stdo-env.sh) selects the beta manager
for Multiverse, keeps W52B first for standalone Builder inspection and exposes
the earlier store for published examples. The [binding check](../../../scripts/bind.py)
verifies both beta receipts. The old local pin belongs to the 3.3.6 adapter.
The [working contract](../../../specification/requirements/STDO_4.md) preserves
the earlier STDO study as historical evidence.

## Verify the active workspace

Start a fresh client in `app_builder`. Source the helper again when switching Products.

```sh
. ../scripts/stdo-env.sh
stdo status --definition stdo_app_builder.json --verify
setup-project plan stdo_app_builder.json both
python3.13 -IB scripts/bind.py "$STDO_PREFIX"
python3.13 -IB scripts/check_frames.py "$STDO_PREFIX"
stdo check-references --definition stdo_app_builder.json
(cd build_tenants/main/studies/world-canvas/trial && node check.mjs --verify)
```

| Check | Result |
|---|---|
| Installed Method and clients | Both receipts, native readers and configured manager verified. The [readback](verification.log) compares all 22 managed paths with two independent copies of the prior files. |
| Project switching | zsh and bash resolved the expected manager, Builder and store from the root, Multiverse, its main tenant, STDO v3 and Purpose Context. |
| Project frames | All 26 cited sections resolved for eight frames. This verifies references only. |
| Product references | Zero breaches in 352 files. The manager registered three missing headings in the induction requirements. 247 advisory notes remain and the checker skipped 22 external destinations. |
| World Canvas on beta.4 and W52B | [Separate evidence](../../../build_tenants/main/studies/world-canvas/trial/evidence-v4.0.0-beta.4.json) reproduced on the second run. All nine fault controls detected their intended errors. Six viewport checks and three browser boundary tests passed. |
| Offline app | `npm test` in an isolated copy of the main tenant passed 48 + 351 + 265 tests. All five rebuilt HTML files matched the pre-migration outputs byte for byte. |
| Historical build chain | [B-010](../../tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md) remains open. `python3.13 -IB scripts/check_build_chain.py` still exits 1 on `specification/requirements/UX.md`. Method and W52B checks pass. No evidence was repinned to clear this difference. |

## Historical replay and recovery

The private [pre-migration inventory](recovery.log) covers the working tree,
including local modifications, untracked and ignored content. The previous
feature audit, T-051 review, 1,376-file self-build baseline and 3.3.6 World
Canvas trial replayed against that copy. The old audits still enforce their
original input digests. [Five distinct files](verification.log) now differ
in the active checkout. Use the retained copy for those historical checks.
The feature audit also uses a preserved copy of the linked STDO T-053 ticket
outside the Multiverse directory.

```sh
recovery="$HOME/.local/share/multiverse/recovery/20261231T0450-before-beta4"
python3.13 -IB "$recovery/verification/verify.py"
(cd "$recovery/app_builder" &&
  python3.13 -IB .ai-workspace/feature-plan/check.py &&
  python3.13 -IB .ai-workspace/work/T-051/check.py &&
  python3.13 -IB .ai-workspace/work/T-051-architecture-red-team/check.py --live)
```

Keep the beta installation and its private `state/migrations` directory.
An isolated copy of the installation migrated the predecessor to the identical
definition, then restored every file in the rehearsal project. The live checkout
stayed on beta.4.

Only for an authorised rollback, stop writers and preserve subsequent edits.
From `app_builder` with the beta environment active, run
`"$STDO_PREFIX/bin/stdo-migrate" rollback "$PWD/stdo_app_builder.json"`,
then re-source `. ../scripts/stdo-env.sh` and verify the definition again.
This restores the 22 managed paths. Documentation, helper scripts, reference
names and new evidence are separate. Compare those with the private copy
before choosing any further restoration.
