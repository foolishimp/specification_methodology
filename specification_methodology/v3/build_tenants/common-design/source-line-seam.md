# Source-line seam design

- Status: active
- Implements: none; the seam is stated in the [Product boundary](../../specification/PRODUCT.md), where the shared manager source is physically under `specification_methodology/v2` and its packaging version follows the release that carries it.
- Derives from: ticket T-009.
- Supersedes: none
- Superseded by: none

This Product's release carries the toolchain manager, whose source the method's earlier source line holds. Two Product Definitions meet at that seam. This page states what each declares, what crosses between them, and the law that keeps the crossing checked. It changes neither definition; the settlement is the owner's.

## The two definitions

| | This source line | The earlier source line |
|---|---|---|
| Definition | [`stdo_3.json`](../../stdo_3.json), `urn:stdo:product-definition:stdo-3` | [`stdo_default.json`](../../../v2/stdo_default.json), `urn:stdo:product-definition:specification-methodology` |
| Source project root | `specification_methodology/v3/` | `specification_methodology/v2/` |
| `$schema` | the schema's `urn:` identity | a release locator, which the reference check reports as `version-in-name` |
| Build tenant | `urn:stdo-3:build-tenant:common` | `urn:stdo:build-tenant:toolchain-python` |
| Design | `./build_tenants/common-design/` | `./design/TOOLCHAIN_MANAGER.md` |
| Implementation | `./build_tenants/common/`: the standards, frames, plugins and release payload | `./pyproject.toml`, `./src/stdo_toolchain/`: the manager |
| Tests | not declared | not declared; the manager's tests are under `./tests/` |
| Adoption of the reference rule | not recorded | not recorded |
| Composition | the axiom indexer | none |

## What crosses

- The reference binding requirement is this line's; the manager code that holds it is declared by the earlier line's definition. Its design is this line's [reference tooling design](reference-tooling.md), and the [definition adoption design](definition-adoption.md) is also this line's; both name the earlier line's modules.
- The earlier line's design, `TOOLCHAIN_MANAGER.md`, routes the reference tooling to this line's page.
- A definition's declared surface must lie under its own root; a surface outside it is refused as one that escapes `product.source_project`. So neither definition can declare the other's files, and the reference check reads a link from one line into the other as a link outside the Product's root.
- The manager's packaging version is this release's; the earlier line's standards and releases keep their own identities.

## Laws

- **A design page names code that exists.** Every code unit a design page of this line names in a table's Code or Code unit column, by module and name, exists in the module it names, in this line's payload or in the earlier line's manager. Tests: `DesignCodeUnits.test_every_code_unit_a_design_page_names_exists` in the manager's [`test_reference_binding`](../../../v2/tests/test_reference_binding.py).
- **A crossing link is checked.** A link from one line into the other resolves where its target exists, and is reported dead, with no command named, where it does not. Tests: `ScopeFindings.test_f10_a_target_outside_the_root_names_no_command` in the manager's `test_reference_scope`.

## Differences between design and code

Class A: the code conforms, and only the design was missing. Class B: a small change, with its size. Class C: larger, or the owner's.

| Id | Difference | Class |
|---|---|---|
| D1 | No test held that the code units a design page names exist, so a rename in the manager would leave a page naming a unit that is gone; none is gone today. About twenty lines of test, built in this increment. | B, built |
| D2 | The manager's design for this line's rules has two homes: this line's design pages and the earlier line's `TOOLCHAIN_MANAGER.md`, which routes one subject to them. No definition declares that split. | C |
| D3 | The manager's tests are declared by neither definition, so no Product Definition binds the test surface the design pages name. | C |
| D4 | The earlier line's `$schema` names a release, which the reference check reports where that definition is checked. | C |

The settlement of D2, D3 and D4 changes a definition or the Product boundary, and is proposed to the owner in the candidate's open items. This page changes neither definition.

## Traceability

| Requirement | Design element | Code unit | Test |
|---|---|---|---|
| none: the seam has no requirement; the Product boundary states it | the two definitions; what crosses | none | none |
| none: a design page's code names stay true | a design page names code that exists | none | `DesignCodeUnits.test_every_code_unit_a_design_page_names_exists` |
