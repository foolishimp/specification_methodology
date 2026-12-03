# STDO Builder: instructions for agents

Read [the intent](specification/INTENT.md) first. Its guard rails bind
everything you do here.

- The product owner writes or approves every sentence of the intent and the
  product definition. Do not change them. If a task seems to need a change to
  either, say so in your first line and stop.
- State each thing in one place. Point to the intent, the product definition or
  the method instead of restating them.
- Nothing from ABIogenesis is authority here. Loans are read from
  `/Users/jim/src/apps/abiogenesis-mothball/loaner/`, one at a time. Each is
  approved by the product owner and tested against the guard rails before it is
  used.
- Keep what you write short enough for one person to read.
- A review states what it tested the meaning against. A check of form is
  reported as a check of form.
- How work is done and accepted is in the
  [reference-frame basis](specification/REFERENCE_FRAME_BASIS.md).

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
