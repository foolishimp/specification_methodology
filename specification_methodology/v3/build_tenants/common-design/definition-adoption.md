# Definition adoption design

- Status: active
- Implements: the explicit Product Definition transition of [RELEASE, Selector and consumer adoption](../common/standards/RELEASE.md#selector-and-consumer-adoption), and, for the values it writes, the [reference binding requirement](../../specification/requirements/README.md#reference-binding-requirement) that exact values appear only in binding places.
- Derives from: ticket T-009.
- Supersedes: none
- Superseded by: none

`stdo adopt` moves a Product Definition's basis to the cut its version-line selector resolves to. A dry run returns the plan and its digest; a second call that names that digest installs the cut and writes the definition. This page declares its calculus as the [reference tooling design](reference-tooling.md) does. Code units are named `module.function`, in the manager's [`stdo_toolchain`](../../../v2/src/stdo_toolchain/). Tests are named `Class.test`, in the manager's [`test_toolchain`](../../../v2/tests/test_toolchain.py) unless a module is named.

## Operational assumptions

- The definition names its source repository at `constitution.stdo.source.repository` and its version line by the selector `stdo://channels/<version>`. The repository holds the line's annotated tags.
- The store is the one the caller names. Adopt reads no other definition and changes no other file.

## Carrier sets

Fields adopt writes, a closed set: `constitution.stdo.basis.uri`, `constitution.stdo.basis.manifest_sha256` and `$schema`. Every other field is read and written back with its value unchanged. The schema allows no other key in the basis, so the basis is written whole.

| Field | Value written | Source |
|---|---|---|
| `constitution.stdo.basis.uri` | `stdo://releases/<cut>/` | `store.Store.release_uri` of the cut `git_source.resolve_channel` gives for the definition's repository and version line |
| `constitution.stdo.basis.manifest_sha256` | the cut's manifest digest | `product_definition._planned_manifest`: the manifest built from the cut's Git snapshot, its tag object and commit compared with the resolution's |
| `$schema` | a `urn:` the definition names, kept; else the identity of the schema the cut ships, where that is a `urn:`; else `<basis uri>standards/schemas/product-definition.schema.json` | `product_definition.adopted_schema`, the cut's identity from `definition_schema_identity` |

Outcomes: a plan, with `changed`, the fields' values from and to, the install status `would_install` or `already_installed_verified`, and its digest; an applied plan, with the install status and path, the definition written where `changed`; a refusal, with its reason, the definition and the store unchanged save an install that completed.

Refusal reasons: the definition fails its schema; a downgrade on its line; the channel's commit or tag object differs from the cut's; the definition names by `urn:` a schema the cut does not ship; the installed cut fails verification; no accepted digest, a malformed one, or one that differs from the current plan's; the definition disappeared or changed after planning; the written definition fails its schema.

## Operations

| Operation | Signature | Totality obligation | Code | Test |
|---|---|---|---|---|
| plan | definition, store → the plan and its digest; or a refusal | every refusal reason before the plan is tested first; the plan names each field's value from and to; nothing is installed or written | `product_definition.adopt_definition` in its dry run, `adopted_schema`, `_planned_manifest`; `git_source.resolve_channel`, `ensure_channel_not_downgrade` | `ProductDefinitionTests.test_adopt_updates_only_basis_and_schema_release`, `StableReleaseTests.test_exact_manifest_install_uri_verify_and_pinned_definition` in `test_stable_releases` |
| apply | definition, store, accepted digest → the applied plan; or a refusal | the plan is computed again and compared with the accepted digest before the install; the definition's bytes are compared with the planned ones before the write; where `changed` is false nothing is written | `product_definition.adopt_definition`, `store.Store.install`, `store.Store.verify` | `ProductDefinitionTests.test_adopt_updates_only_basis_and_schema_release`, `ProductDefinitionTests.test_adopt_refuses_a_plan_after_the_selector_moves` |

## Laws

- **Only the basis and the schema change.** Adopt writes the three fields of the carrier set and keeps every other value. Tests: `ProductDefinitionTests.test_adopt_updates_only_basis_and_schema_release`.
- **The accepted plan is the change.** Adopt writes only after a dry run's digest is named and equals the plan computed again, and only where the definition's bytes are those the plan bound; a refusal writes nothing. Tests: `ProductDefinitionTests.test_adopt_updates_only_basis_and_schema_release`, `ProductDefinitionTests.test_adopt_refuses_a_plan_after_the_selector_moves`, `ProductDefinitionTests.test_fleet_adoption_requires_the_externally_accepted_fleet_plan`.
- **No downgrade.** A target below the definition's cut on the same line is refused before any install or write. Tests: `ProductDefinitionTests.test_adopt_refuses_a_same_line_downgrade_before_install_or_write`, `StoreTests.test_channel_adoption_refuses_downgrade_but_exact_cut_remains_valid`.
- **The named schema is one the basis ships.** A definition that names its schema by a `urn:` the cut's schema does not carry is refused in the plan. Tests: `NewProjectSteelThread.test_a_dry_run_reports_the_schema_identity_its_target_does_not_ship` in `test_reference_binding`.
- **Adopt never writes a value its own check reports**, onto a cut whose definition schema has a `urn:` identity. The reference check of the manager that adopts reports none of the values adopt writes there: the basis is the binding place, its digest is exempt there, and the schema is named by its `urn:` identity, which names no release. Tests: `ProductDefinitionTests.test_adopt_names_the_schema_by_the_identity_its_target_ships`. A cut whose schema has no `urn:` identity is outside the law's domain, a compatibility limit with a stated result (D1): where the definition does not name its schema by a `urn:`, adopt writes the locator `<basis uri>standards/schemas/product-definition.schema.json` into `$schema`, and the check reports that value as `version-in-name` at the `$schema` line, in the measure of a Product that has not recorded adoption of the reference rule and as a breach that fails the predicate of one that has. Every release that ships the definition schema gives it a `urn:` identity, so only a cut built otherwise meets the limit.

## Differences between design and code

Class A: the code conforms, and only the design was missing. Class B: a small change, with its size. Class C: larger, or the owner's.

| Id | Difference | Class |
|---|---|---|
| D1 | Where the definition does not name its schema by a `urn:` and the cut ships a schema without a `urn:` identity, adopt writes the locator `<basis uri>standards/schemas/product-definition.schema.json`, which the check reports as `version-in-name` at the definition's `$schema` line: in the measure of a Product that has not recorded adoption of the reference rule, as a breach of the predicate for one that has. This is a documented compatibility limit, outside the domain of the law on what adopt writes, and the release note lists it. `ProductDefinitionTests.test_adopt_replaces_a_candidate_local_schema_when_the_basis_advances` holds this branch. | A |
| D2 | Adopt writes the whole definition as JSON indented by two spaces, with every character outside ASCII escaped as `\uXXXX`, so an author's layout and characters are not kept, where the names record and `retarget` keep the characters. The law is on values, and it holds; keeping the bytes would change the released manager's output, which no item asks. | A |
| D3 | Where the basis advances, adopt replaces a `$schema` that names a local file, as it replaces a release locator, by the cut's `urn:` identity or else the locator of D1, as `ProductDefinitionTests.test_adopt_replaces_a_candidate_local_schema_when_the_basis_advances` holds. | A |
| D4 | The plan names the `$schema` it writes, so the accepted digest covers that field as it covers the basis. | A |

## Traceability

| Requirement | Design element | Code unit | Test |
|---|---|---|---|
| RELEASE, Selector and consumer adoption: adoption is an explicit transition that resolves, presents, installs, verifies and pins the cut | plan; apply; the accepted plan is the change; no downgrade | `product_definition.adopt_definition`, `git_source.resolve_channel`, `ensure_channel_not_downgrade`, `store.Store.install` | `ProductDefinitionTests.test_adopt_updates_only_basis_and_schema_release`, `ProductDefinitionTests.test_adopt_refuses_a_plan_after_the_selector_moves`, `ProductDefinitionTests.test_adopt_refuses_a_same_line_downgrade_before_install_or_write` |
| reference binding requirement: exact values appear only in binding places | the fields adopt writes; adopt never writes a value its own check reports | `product_definition.adopted_schema` | `ProductDefinitionTests.test_adopt_names_the_schema_by_the_identity_its_target_ships`; held over cuts whose schema has a `urn:` identity, the limit D1 states for the others |
