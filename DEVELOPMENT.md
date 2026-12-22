# Developing the STDO Products

The repository coordinates four independently defined Products. The
[development inventory](DEVELOPMENT_PRODUCTS.json) covers the three selected
for this release. Specification Methodology owns the v2 source line with
the shared manager and the v3 Method. Purpose Context owns its context
runtime and indexes. STDO Skills owns host integration. [STDO Builder](builder/README.md)
remains a separate Product outside this release. The repository root owns
no Product Definition.

The [3.3.4 release contract](releases/3.3.4/RELEASE.md) names the selected
native cut and its predecessor. The v3 [construction basis](specification_methodology/v3/development/BUILDER.md)
uses the published 3.3.3 Method. Companion construction bases remain in each
Product Definition. Two current Purpose Context indexes bind the exact
3.3.4 native manifest `cbe6d4cbf4d451dde64eef5cb4ed7bd3e4546fffbc915b2fc5dda01a2ec2d256`.

- `stdo-python-pure-refactor`, purpose `python-pure-refactor/2`.
- `stdo-sdlc-workflow`, purpose `sdlc-workflow/1`.

Source catalogs retain historical index assets and their exact evidence. The
curated companion distribution selects the two current entries and declares
its own public manifest. Skills binds the manifest of the actual selected
Purpose Context package. Source and distribution manifests are explicit
identities. Use each pin only with its matching package. Both use the same runtime.

For development, build the existing unversioned Skills package with
`python3 -B stdo_skills/scripts/package.py --out /absolute/new/package`.
For a release package, use the versioned command in
[Skills installation](stdo_skills/scripts/INSTALLATION.md), selecting the actual
native method and Purpose Context distribution. Test in disposable host roots.
No operation silently adopts a new basis for existing consumers.

The [SDLC default](specification_methodology/v3/build_tenants/common/standards/SDLC_DEFAULTS.md)
projects existing owners for incremental QA, causal triage and re-entry,
bounded repair verification, named boundaries, drift and evidence reuse.
TICKETS applies work-record continuity through the ticket/sprint/run carrier.
ACTIVATION owns context acquisition, recorded state, restart and reuse. Frames,
Skills and guides project those constitutional owners.

Use matching indexes for task/build/review/refresh constraints. Preserve unknown
facts, source re-entry and exact purpose/coverage limits. Source-first independent
assessment derives obligations before reading candidate indexes. Changed source,
default selection, purpose or query applicability requires its declared
rebuild/assessment disposition. Retain evidence only while its validity
conditions hold. Context coverage is separate from task success and acceptance.

The three retired Products and their visual and mechanical tools are
outside this distribution. Reproduce historical work on its own release.

Run `python3 -B scripts/check_development_source.py` for finite source routing and
public dependency identity checks. Release construction and exact inventories
are in [releases/3.3.4](releases/3.3.4/RELEASE.md). Qualification also
requires the declared actual-use, independent assessment, installed-path and
public-acquisition evidence. Counts and digests alone do not supply those claims.

The unchanged [stack_release.json](stack_release.json) and archived five-Product
constructors describe historical 3.0.5. Reproduce them from their original frozen
checkout and dependencies. The manager's cohort updater accepts only an
upstream cohort of kind `specification-stack.release-matched-cohort` at schema
version 1, so it migrates neither stack_release.json, at schema version 2, nor
the selected cohort. Existing installed/global releases and
registrations remain separate from this repository's publication.
