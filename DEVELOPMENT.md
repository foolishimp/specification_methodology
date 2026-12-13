# Developing the STDO Products

This repository holds seven Products, each with its own Product Definition, a
file of kind `stdo.product-definition` at its source root: Specification
Methodology, which has two, one for each source version line,
`specification_methodology/v2` and `specification_methodology/v3`; Purpose
Context; STDO Skills; Representation Tools (`a_c`); STDO Representation; Axiom
Indexer; and STDO Builder. The repository root is not a Product. The selected
cohort ships three of them: Specification Methodology, Purpose Context and STDO
Skills. [DEVELOPMENT_PRODUCTS.json](DEVELOPMENT_PRODUCTS.json) navigates six,
all but STDO Builder. It is not a release inventory. Product Definitions and
their selected installed methodology bases retain authority.

The selected successor is [STDO 3.3.0-rc.31](releases/3.3.0-rc.31/RELEASE.md), public
line 3.3.0; its predecessor is 3.1.0-rc.3. Its two Purpose Context indexes bind the
actual native cut, manifest
`24e5de0ca070ac721d71b7cc10baf3a739a08e3c1b571bc700bc3050c7e74d6e`:

- `stdo-python-pure-refactor`, purpose `python-pure-refactor/2`.
- `stdo-sdlc-workflow`, purpose `sdlc-workflow/1`.

Source catalogs retain historical index assets and their exact evidence. The
curated companion distribution selects the two current entries and declares
its own public manifest. Skills binds the manifest of the actual selected
Purpose Context package. Source and distribution manifests are explicit
identities, not interchangeable pins; runtime code remains shared.

For development, build the existing unversioned Skills package with
`python3 -B stdo_skills/scripts/package.py --out /absolute/new/package`.
For a release package, use the versioned command in
[Skills installation](stdo_skills/scripts/INSTALLATION.md), selecting the actual
native method and Purpose Context distribution. Test in disposable host roots.
No operation silently adopts a new basis for existing consumers.

The [SDLC default](specification_methodology/v3/build_tenants/common/standards/SDLC_DEFAULTS.md)
projects existing owners for incremental QA, causal triage and re-entry,
bounded repair verification, named boundaries, drift and evidence reuse.
TICKETS applies work-record continuity through the ticket/sprint/run carrier;
ACTIVATION owns context acquisition, recorded state, restart and reuse. Frames,
Skills and guides project those constitutional owners.

Use matching indexes for task/build/review/refresh constraints. Preserve unknown
facts, source re-entry and exact purpose/coverage limits. Source-first independent
assessment derives obligations before reading candidate indexes. Changed source,
default selection, purpose or query applicability requires its declared
rebuild/assessment disposition. Retain evidence only while its validity
conditions hold. Context coverage is separate from task success and acceptance.

Representation Tools and STDO Representation provide visual documentation.
Current visual scope, source pins and residuals are explicit. Axiom Indexer
retains mechanical conversion/validation/projection. Optional visual selection
does not become a context prerequisite. Retired Lean/proof/registry routes do not
return as active dependencies.

Run `python3 -B scripts/check_development_source.py` for finite source routing and
public dependency identity checks. Release construction and exact inventories
are in [releases/3.3.0-rc.31](releases/3.3.0-rc.31/RELEASE.md); qualification also
requires the declared actual-use, independent assessment, installed-path and
public-acquisition evidence. Counts and digests alone do not supply those claims.

The unchanged [stack_release.json](stack_release.json) and archived five-Product
constructors describe historical 3.0.5. Reproduce them from their original frozen
checkout and dependencies. The manager's cohort updater accepts only an
upstream cohort of kind `specification-stack.release-matched-cohort` at schema
version 1, so it migrates neither stack_release.json, at schema version 2, nor
the selected cohort. Existing installed/global releases and
registrations remain separate from this repository's publication.
