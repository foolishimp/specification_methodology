# Purpose Context

For the [3.3.5 candidate](RELEASE.md), use the matching Skills adapter in
either Codex or Claude. Builder is optional. Work from the selected Product
and current work record. A context result grants no role or execution right.

Purpose Context constructs reusable indexes over selected governing source and
supplies the constraints needed for an actual purpose. Agents author the meaning;
one deterministic engine verifies bindings, selects rules and renders/checks the
context. An index is comparable to a database covering index: it serves a defined
family of queries while the original source remains authoritative.

Start with the [canonical skill](skills/stdo-context/SKILL.md) and its
[catalog](skills/stdo-context/indexes/CATALOG.json). Through STDO Skills, run the
installed adapter's `provider.py describe` and follow the returned physical skill
path. Direct consumers use `skills/stdo-context/scripts/context.py`. Both paths
use the same engine and independently selected public manifest pin.

The caller's ticket is the durable reference for its work state; the selected
governing sources own the rules and current workspace evidence establishes actual
results. Purpose Context derives the constraints needed for the next decision.
Its output is a derived view, not a replacement ticket or authority. An agent's
context is disposable once required facts and results are retained. Resume through
the current work record and its linked evidence.

| Actual purpose | Current index and source | Usage |
|---|---|---|
| Work and ticket continuity, bounded context, QA, causal triage/re-entry, repair, boundary decisions and evidence reuse | `stdo-sdlc-workflow`; 41 rules over 12 owners from the exact selected native cut | [SDLC workflow](skills/stdo-context/references/sdlc-workflow.md) |
| Pure/local Python refactoring, at the language version the purpose's family guard names, under adopted DESIGN_MODULE, including conditional ODD/UX law | `stdo-python-pure-refactor`; 113 rules over 16 owners from the exact selected native cut | [Python refactoring](skills/stdo-context/references/python-pure-refactor.md) |

Both entries are unassessed: a delivery reports `covered: false` until an
applicable external assessment binds its exact index, corpus and query.

Bind the actual selected source, choose the matching purpose, supply observed
query facts, then select, consume and check the complete received context. Read
the deciding source whenever context is missing, uncertain or insufficient.
A development-source index requires explicit selection/adoption or an admitted
trial alongside the caller's complete operative constitution. Installation does
not make that choice. A different purpose follows the same generic prepare,
author, validate, build and check path when authoring is in scope.

`covered: true` needs an applicable external assessment for the exact index,
corpus and query, with no material unknowns. It concerns the declared governing
constraints; it does not admit work or prove a repair, code result or release.
An authorized trial can use an unassessed context with `covered: false`.
Unknown facts, unsupported purposes and changed sources remain explicit; a new
query receives no inherited verdict. Requirements for independent assessment
come from the governing work contract.

The [SDLC rebuilding guide](skills/stdo-context/references/sdlc-workflow.md#source-led-rebuilding)
connects Product requirements, source closure, authored rules and public bindings.
The [current authored rules](authoring/README.md) name their grounds by
member and heading; the build resolves them in the selected cut. A rule whose
ground text changed is re-entered against the released text and accepted
before the build; every other rule keeps its meaning. The
source-grounded corrections they carry remain: tracking and reconciliation are
required, runtime design is Product-owned, Product end state is distinct from
current Goals epics, and W35 retains successor acceptance.
Affected source, purpose or requirement changes require impact review and
regeneration before reuse. Preserve evidence that still applies to its exact
claim; refresh consumer pins after final public bytes are stable.

[PUBLIC_MANIFEST.json](PUBLIC_MANIFEST.json) pins the portable public files.
The implementation needs the Python its [runtime dependency](design/DESIGN.md#runtime-dependency)
names and its standard library, with no model, provider or representation
runtime dependency. Release-target indexing follows the
[method-target policy](skills/stdo-context/references/method-targets.md). The selected
cut is bound to its actual native manifest before packaging; the Product's own
construction basis is the basis of its [definition](stdo_purpose_context.json). Public release and qualification
are recorded externally for the exact package; a catalog entry supplies neither.
See [release packaging and migration](RELEASE.md).

Historical consumers retain the exact four-owner, 68-rule
[3.0.4 P1 artifact](skills/stdo-context/indexes/stdo-3.0.4-python-pure-refactor-p1/PROVENANCE.json)
and sixteen-owner [3.0.4 successor](skills/stdo-context/indexes/stdo-3.0.4-python-pure-refactor-v2/COVERAGE-STANDING.json).
The separate [3.0.5-rc.1 coverage record](skills/stdo-context/indexes/stdo-3.0.5-rc.1-python-pure-refactor-v2/COVERAGE-STANDING.json)
binds its exact external judgment and evidence reuse limits. Failed predecessors
and original evidence remain intact. None transfers coverage to another query.

Ownership and commitments: [Product](specification/PRODUCT.md),
[requirements](specification/requirements/README.md), [design](design/DESIGN.md).
