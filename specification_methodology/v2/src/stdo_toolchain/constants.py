"""Shared protocol constants."""

OFFICIAL_REPOSITORY = "https://github.com/foolishimp/specification_methodology.git"
REGISTRY_KIND = "stdo.install-registry"
REGISTRY_VERSION = 1
MANIFEST_KIND = "stdo.installed-release-manifest"
MANIFEST_VERSION = 1
PRODUCT_DEFINITION_KIND = "stdo.product-definition"

BOOTSTRAP_START = "<!-- STDO_BOOTSTRAP_START -->"
BOOTSTRAP_END = "<!-- STDO_BOOTSTRAP_END -->"
# `stdo bootstrap` writes the marked block that the Product's own verified
# basis ships in these setup templates, members of its installed standards.
BOOTSTRAP_TEMPLATES = (
    "templates/AGENTS_TEMPLATE.md",
    "templates/CLAUDE_TEMPLATE.md",
)
# The block this manager wrote for every basis before STDO 3.3: the block of
# the 3.1.0 setup templates. `stdo bootstrap` writes it only for a verified
# basis whose setup templates carry no marker, the releases before 2.4.3-rc.2.
# It is not the block of 3.3 or of any later release: a Product receives that
# wording only from the templates of the release it pins.
FALLBACK_BOOTSTRAP_TEXT = """## STDO Bootstrap

This scope is routed by an STDO Product Definition Overlay.

Before constitutional work:

1. Resolve the applicable `stdo_<label>.json` for the requested Product scope.
2. Use `constitution.stdo.basis`, not its mutable selector, as the operative basis.
3. Resolve and verify that exact installed release through the STDO toolchain manager.
4. Load the Product Definition's declared bootstrap entrypoint, then exact owning standards as needed.
5. Resolve the applicable accepted Project Reference-Frame Basis or its declared composition.
6. Bind the exact outcome, basis and existing work grant. Use direct Writer entry when the accepted frame configuration permits it and one capable context suffices; use Executive or the declared project equivalent for material coordination. Activate only applicable dependency-ready evaluations, preserving unknown applicability and required independence. Executive does not mutate files or Git; a separate Writer activation binds those effects.
7. Fail closed when the Product Definition, frame basis, subject, authority, or activation is missing, ambiguous, stale, or outside the governed scope.

Mutable methodology source, another installed version, a cache entry, and this
bootstrap cannot replace the exact basis selected by the Product Definition.
A prompt, summary, symbolic map, or prior result may route attention but cannot
replace current source authority or a closed frame result."""
