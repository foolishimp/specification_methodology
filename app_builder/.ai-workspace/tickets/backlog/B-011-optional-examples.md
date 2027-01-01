# B-011 Multiverse must work with every example removed

| Field | Value |
|---|---|
| id | B-011 |
| title | Keep example applications independent of Multiverse |
| type | bug |
| ticket_category | ordinary |
| status | backlog |
| priority | P0 · Jim, 1 January 2027 |
| severity | S2 proposed by the Writer. A missing optional application blocked the build and prevented creation of unrelated worlds. No independent grade assigned. |
| goal | A person can create, compose, run, navigate and reopen their own application with no example installed. |
| change_intent | Remove the repeated dependency on example files, operations and starting state. Keep the examples available when installed. |
| change_class | design_reframe |
| re_entry_point | [Domain ownership](../../../specification/PRODUCT.md#boundary), [MODEL-005](../../../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models) and [Main design](../../../build_tenants/main/design/DESIGN.md) |
| affected_boundary | Offline build, World Builder, Projects and the editable canvas under [T-039](../active/T-039-multiverse-defines-multiverse.md) |
| intake_source | Jim's explicit P0 instruction after the missing oil scenario reproduced the defect |
| build_tenant | urn:stdo-app-builder:build-tenant:main |
| triaged_at | 2027-01-01T21:44:16+10:30 |
| created_at | 2027-01-01T21:44:16+10:30 |
| updated_at | 2027-01-01T22:07:41+10:30 |

## Reproduction and regression criteria

Without the oil scenario, **New world** tried to construct four example models and threw `Unknown example oil`. With the examples directory absent, even the main build depended on the STDO example publications. A book counter still ran through the underlying measure operation.

Build in a clean copy with the entire examples directory absent. Launch the actual pages, create an unrelated application, compose it, run it, navigate and reopen it. A missing individual scenario must affect only its dependants. A blank canvas starts empty even when examples are installed. Check the installed examples separately. Keep these checks in the ordinary test run.

## Local repair verified under T-039

The [ordinary suite](../../../build_tenants/main/tests/run.sh) runs [four isolation checks](../../../build_tenants/main/tests/independent-canvas.mjs). The blank project and clean build failed before repair. A separate check exposed a host preview that still assumed the starter catalogue existed.

- With no examples or optional domain calculators, only the generic measure operations were available. The offline application opened Projects. In Chromium a book counter became a reusable model, ran inside a second application and reopened with the same result in a saved project.
- With only the oil scenario absent, the design stayed readable. The dependent Harbour projects were absent and energy still ran. Removing the starter catalogue alone also left a usable build.
- With examples present, **New world** opened an empty tray. **Add examples** installed the models on request. The [original comparison](../../../build_tenants/main/studies/world-canvas/comparison.json) still matched all 18 steps.

The [Writer return](../../work/T-039-beta4/INTEGRATION.md#optional-applications-and-revision-identity) records the scope and remaining assessment. Jim retains the disposition.
