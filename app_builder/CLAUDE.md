# Multiverse
<a id="stdo-app-builder"></a>

Use only [this Product Definition](stdo_app_builder.json). Start with the
[project guide](README.md), [goals](specification/GOALS.md),
[intent](specification/INTENT.md), [Product](specification/PRODUCT.md),
[requirements](specification/requirements/README.md) and
[project frame](specification/REFERENCE_FRAME_BASIS.md). For a managed
session, enter through the assigned packet and stay within its scope.

The main tenant holds the [working design](build_tenants/main/design/DESIGN.md),
[code](build_tenants/main/code/README.md) and [tests](build_tenants/main/tests/README.md).
Check [coverage and gaps](build_tenants/main/design/COVERAGE.md) before relying on a result.
For an authorised disposable experiment, use the [PoC sprint guide](contracts/POC.md).
A sprint grants no change to Product meaning or authority.

Follow [the checkout guide](README.md#working-in-a-checkout) for direct local
Skills and the separate standalone Builder. Keep the protected Hello profile
separate and leave the old bridge disabled. Run Builder's branch-changing
commands only in a dedicated checkout of the parent repository. Keep tool
findings under this Product until the owning project takes them up.

<!-- STDO_BUILDER_START -->
## STDO Builder

This product is built under STDO Builder. Its commands, given in this folder:

- Write a ticket: `stdo-builder ticket . "<what you want, in your words>"`
- Start a run: `stdo-builder run .`
- Give an answer: `stdo-builder answer . yes`, or `stdo-builder answer . no --reason "<why>"`
- Show where the work stands: `stdo-builder show .`
- List the registry: `stdo-builder registry .`
- Record the release that builds the product, in place of the one recorded: `stdo-builder record-release .`

These commands are the user's. Given from inside a session STDO Builder started on this workspace, each is refused and changes nothing.
<!-- STDO_BUILDER_END -->

<!-- STDO_BOOTSTRAP_START -->
## STDO Bootstrap

1. Resolve the applicable `stdo_<label>.json` for this Product. Verify the exact installed `constitution.stdo.basis` through the STDO manager. A selector, mutable source, cached result or this entry cannot replace it.
2. Load the declared bootstrap entrypoint and owning standards. If a packet names a frame on an exact basis verified by its assigning authority, adopt it instead of the entrypoint unless the governing procedure requires the entrypoint, including project bootstrap and requirement repricing under SPEC_METHOD.
3. Resolve the accepted Project Reference-Frame Basis or composition. Bind the outcome, actual workspace and existing grant. Construct context and check admission. Stop if a required fact, role or authority is missing, ambiguous, stale or out of scope.
4. Use native STDO Skills directly when the assigned role suffices. Builder is optional. Preserve direct Writer and Reviewer assignments. Activate only applicable, dependency-ready evaluations. Keep unknown applicability explicit and preserve required independence.
5. For material coordination use the assigned Executive or project equivalent. Follow the Executive procedure on entry, return and resumption. Delegated authority does not expand the role. A separately granted Writer performs file and Git changes.
6. Prefer a sufficient deterministic check. Keep the client's model unless explicitly configured. Choose and record sufficient effort within the model per assignment, subject to explicit constraints. Profile effort alone supplies no decision.
7. After editing the Product's pages run `stdo record-names --definition <definition> --write`, then `stdo check-references --definition <definition>`. Commit only within the grant and with no breach.
<!-- STDO_BOOTSTRAP_END -->
