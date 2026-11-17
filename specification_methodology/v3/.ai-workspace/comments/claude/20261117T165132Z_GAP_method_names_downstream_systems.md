# GAP: the method names systems built on it

**Type:** GAP. Commentary, not law.
**Author:** claude · 2026-11-18
**Subject:** the STDO 3.1.0 standards at tag `specification_methodology/v3.1.0`
(commit `21a9d4b93`).

## Ruling

The product owner, 18 November 2026: "stdo 3.1 is wrong, it should never
reference downstream systems built on it, thats a circular dependency".

## Finding

The standards name ABG, a product built under the method, and GTL, its graph
language.

| Name | Mentions | Standards | Where (lines that mention it) |
|---|---|---|---|
| ABG | 107 | 5 of 24 | `ODD.md` 81, `DESIGN_MODULE.md` 8, `UX.md` 2, `GLOSSARY.md` 1, `frames/dm-task-d.md` 1 |
| GTL | 58 | 4 of 24 | `ODD.md` 49, `DESIGN_MODULE.md` 5, `GLOSSARY.md` 1, `frames/dm-task-d.md` 1 |

The development source in this checkout on the same day had 106 and 57, so it
is not corrected there.

In `ODD.md` the names carry law, not only labels:

- The lead: the profile "uses its own terms freely: graph, node, asset, vector,
  edge, graph function, traversal, worksite, ledger, event log, GTL, ABG".
- Section 5: "ABG may govern, invoke, observe and classify the traversal".
- Section 10: "An ODD product is a configured GTL/ABG domain product"; the
  application boundary lists "ABG Runtime"; the subsection headed "ABG" assigns
  it traversal, runtime facts, retry and correction control, closure folds,
  lineage and provenance.
- Section 11.4 is headed "The GTL module is the operative publication surface".
- Section 11.5A is headed "ABG owns continuation and re-entry".

The method already states the principle for its core. PROFILES section 1:
"Terms owned outside the core, by a profile or a realisation, never enter tier
1 or 2", and "A worked application, a hello world or a data mapper is an
external test subject; its particulars cannot become generic method
functionality by precedent." Today the profile tier is exempt. The ruling
removes that exemption for systems built on the method.

## Three clauses that pull a runtime toward a second truth

Found while defining STDO Builder against the same standard:

- Section 1, premise I2: "the work changes a mutable workspace, beside which an
  immutable ledger and event log record the admitted work".
- Section 11.5: "Current state is a projection over constructive history.
  Visible current state is a projection and does not replace runtime truth."
- Section 5, Traversal: "prove the vector closed", read with section 10,
  "closure folds over runtime truth".

The method's core says otherwise. ACTIVATION section 5: "The workspace and its
authoritative inputs persist across activations and are the continuing truth
surface of the work ... An account is never a second truth surface."

## What would close it

My reading, not a design:

1. Name the role and not the product: a runtime and a graph language, in the
   five standards.
2. Reword the three clauses so that none can be read as a second truth beside
   the workspace.
3. Whether "worksite" (13 mentions in 3 standards) and "HoG" (1 mention) are
   downstream names in the same sense is the owner's call.

## Effect on STDO Builder

None on its pin, because a released cut does not change. The draft
`builder/specification/PRODUCT.md` has a section, "How this product reads the
method", that fixes the reading of these clauses for that product until the
method is corrected and the product selects the corrected release.

## Limits

Counts are whole-word matches, ignoring case. I did not check the version 2
line, the Skills or Purpose Context sources, or the templates for the same
names.
