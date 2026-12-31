# Multiverse working inputs · 30 December 2026

Use this selection for the [T-041 experiment](../../../build_tenants/main/studies/observer-calculus/README.md). The [29 December working contract](../../../specification/requirements/STDO_4.md) remains the adoption record. This is a separate dependency trial. It leaves the Product Definition, installed STDO 3.3.6, Builder, grants, original archive and original manifest intact.

[Selection](INPUTS.sha256) · [Snapshot including the Common kit](baseline-20261230.tar.gz) · [Checker](../../../scripts/check_stdo4_l1.py) · [Previous selection](../INPUTS.sha256)

## What changed

Compared with the earlier twelve files, ten are unchanged. They include the World Model Construction, Mesh, Moral Calculus, Assurance and Decision Support sources. Two changed.

| Input | Change and disposition |
|---|---|
| Requirements index | The current STDO wave adds governed Builder through the direct CLI as a third outcome alongside World Models and Moral Calculus. It also adds improvement from observed use. For this trial compare existing capability first, preserve failed tests, and challenge the repair. The added workflow supplies no new domain model, interaction rule or execution permission here. |
| Conformance index | The new cases test intake, deduplication, interruption, recovery and causal attribution of improvements. T-041 uses the ordinary direct path. It makes no claim about governed writes, Builder integration or productivity. These cases remain with the upstream workflow owners. |

Four added inputs identify the new scope and executable basis. Goals and T-053 record the owner direction and the early dependency plan. SDLC_DEFAULTS supplies the proposed governed workflow. The fourth input is the exact private `4.0.0-dev.l1` archive, including the local Lake dependency, manifests and inspection. Its SHA-256 is `4c4ba0afd35b8e5ce7e71ec1962df722924df8f9c9aabb691344aad36609e4c1`. This selection does not use the older installed RC.3 library. The dependency has no compatibility guarantee.

## Replay

From `app_builder`, run the first command to verify the retained selections without the sibling checkout. Add the second to compare current source. An explicit export writes only to a new file.

```sh
python3.13 -IB scripts/check_stdo4_l1.py
python3.13 -IB scripts/check_stdo4_l1.py --live
python3.13 -IB scripts/check_stdo4_l1.py --kit /tmp/multiverse-common-l1.tar.gz
```

The checker compares archive identities, each manifest and member, the two changed paths and the exact dependency. A changed live input calls for review of affected claims. Continue to identify old results by their original selection. Assess a replacement separately before adopting it.

## Return to the STDO owners

[Generic challenge for T-053](HANDOFF.md) · [Current upstream plan](../../../../specification_methodology/v3/.ai-workspace/tickets/active/T-053-4.0.0-feature-closure.md#accepted-delivery-plan)

A provider remains independently runnable. Each model owner supplies meaning and evidence. Each composition owns its versioned mappings and loss declarations. Multiverse owns the observer host and presentation. Trading, P&L and Multiverse itself can be consumers without importing each other's internal representation. This is the boundary tested here with a single synthetic provider. Exchange between independently authored models remains open.
