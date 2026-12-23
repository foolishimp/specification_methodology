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

This scope is routed by an STDO Product Definition Overlay.

Before constitutional work:

1. Resolve the applicable `stdo_<label>.json` for the requested Product scope.
2. Use `constitution.stdo.basis`, not its mutable selector, as the operative basis.
3. Resolve and verify that exact installed release through the STDO toolchain manager.
4. Load the Product Definition's declared bootstrap entrypoint, then exact owning standards as needed; when your packet names the frame to adopt on an exact basis its assigning authority verified, adopt that frame instead of the entrypoint, unless the procedure that governs your work requires the entrypoint, as SPEC_METHOD, Procedures does when bootstrapping a project or repricing a requirement surface.
5. Resolve the applicable accepted Project Reference-Frame Basis or its declared composition.
6. Bind the exact outcome, basis and existing work grant. Use direct Writer entry when the accepted frame configuration permits it and one capable context suffices; use Executive or the declared project equivalent for material coordination. Activate only applicable dependency-ready evaluations, preserving unknown applicability and required independence. Executive does not mutate files or Git; a separate Writer activation binds those effects.
7. Fail closed when the Product Definition, frame basis, subject, authority, or activation is missing, ambiguous, stale, or outside the governed scope.
8. After an edit to the Product's pages, run `stdo record-names --definition <definition> --write`, then `stdo check-references --definition <definition>`; commit when the check reports no breach.

Mutable methodology source, another installed version, a cache entry, and this
bootstrap cannot replace the exact basis selected by the Product Definition.
A prompt, summary, symbolic map, or prior result may route attention but cannot
replace current source authority or a closed frame result.
<!-- STDO_BOOTSTRAP_END -->
