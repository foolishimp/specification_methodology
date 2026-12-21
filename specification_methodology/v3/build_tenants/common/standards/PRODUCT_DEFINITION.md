# PRODUCT_DEFINITION

Tier 2. Owns how one project binds to this method: the product definition
overlay and its independence from layout, the relations a definition
carries, what a constitutional set must make recoverable, the installed
release basis and the toolchain manager that realises it, bounded-context
semantic resolution, local constitutional binding, the project's collective
reference-frame basis, the WHAT, HOW and work-carrier bindings, recursive
discovery with explicit composition, the semantic-resolution conformance
cases, the one constitutional surface and version boundary
(STDO-SURFACE-001), and the bootstrap of a project. Consumes
[FOUNDATIONS](FOUNDATIONS.md) (object, authority and its kinds, basis,
residual, imports between members, results),
[REFERENCE_FRAME](REFERENCE_FRAME.md) (frame set, frame-set declaration,
activation packet), [ACTIVATION](ACTIVATION.md) (the step) and
[EVALUATION](EVALUATION.md) (claims, separation, conformance); adds no
definition to tier 1. The generic WHAT and HOW law is
[SPEC_METHOD, The chain](SPEC_METHOD.md#the-chain); the recursive product
taxonomy is
[FOUNDATIONS, Product lineage objects](FOUNDATIONS.md#product-lineage-objects),
which [SPEC_METHOD, Lineage and release](SPEC_METHOD.md#lineage-and-release) applies; the relation
between a WHAT and the build tenants that realise it is
[SPEC_METHOD, Build-tenant binding](SPEC_METHOD.md#build-tenant-binding); release identities, cohorts and selectors are the
release law (the [RELEASE](RELEASE.md) member); assurance and testing law is
[ASSURANCE](ASSURANCE.md). The schemas, templates, filenames, manifest
fields and commands named here are this Product's own realisation shapes,
accepted as interoperability boundaries under [One constitutional surface and version boundary](#one-constitutional-surface-and-version-boundary); they are not profile
terms. Three bounded contexts are
owned here: product-definition-routing ([Overlay and layout independence](#overlay-and-layout-independence), [Required definition relations](#required-definition-relations), [Constitutional-set sufficiency](#constitutional-set-sufficiency), [Shared installed release basis and toolchain manager](#shared-installed-release-basis-and-toolchain-manager), [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition), [Bootstrap](#bootstrap)),
semantic-resolution ([Bounded-context semantic resolution](#bounded-context-semantic-resolution), [Local constitutional binding](#local-constitutional-binding), [Semantic-resolution conformance cases](#semantic-resolution-conformance-cases)) and build-tenancy ([WHAT, HOW and work carriers](#what-how-and-work-carriers)). Every clause
names the principle that requires it (P0 to P6, [FOUNDATIONS, Commitments](FOUNDATIONS.md#commitments)); the
member's family table (F12) closes [Overlay and layout independence](#overlay-and-layout-independence).

## Overlay and layout independence

This member owns the product-definition-routing bounded context,
`urn:stdo:bounded-context:product-definition-routing`, under the selected
complete STDO basis, and defines that context's overlay, definition,
discovery, locator and composition concepts. The Product Definition JSON schema
realises the accepted interoperability shape of the overlay and is not a
second semantic owner (P6).

Every product defined under this method publishes one JSON definition for
each distinct current product WHAT. Its conventional filename is
`stdo_<label>.json`; `stdo_default.json` is the default for a source
project with one product definition. A directory may hold more than one
definition when it hosts more than one distinct product WHAT, and only
then. Several build tenants realising the same WHAT are entries in one definition and
never add definition files (P3).

The suffix `<label>` is the Definition Label: a stable lowercase local
discovery label of ASCII letters, digits, hyphens or underscores, unique
only among the definitions in the same directory. It is not Product
identity. The `product.definition_id` URI inside the definition is the
Product-Definition Identity: the stable identity of the mutable
product-definition line, unique within the discovered workspace definition
set. It identifies one continuing WHAT definition, not one immutable
released Product (P3).

The definition identity may stay stable while that source line authors
successive Product releases. Every immutable Product or release produced
from the line keeps its own Product and release identity. A fork, a
replacement or an independently governed WHAT definition receives another
`product.definition_id`; changing a released Product does not repurpose
the definition identity as release identity (P3; [SPEC_METHOD, Lineage and release](SPEC_METHOD.md#lineage-and-release)).

Product-definition, immutable Product, bounded-context and build-tenant
identity URIs are identity carriers, not self-authorising strings. They
stay subject to the identity law (the [IDENTITY](IDENTITY.md) member) and to the owning
Product, release or domain authority. A URI locator, filename, path or
display label cannot mint or widen identity authority (P6, P3).

The directory containing a definition is its definition root. Relative URI
references resolve against the definition file's retrieval URI. The
`product.source_project` reference identifies the source-project root and
may resolve to the definition root or elsewhere. File proximity creates no
authority (P6).

The normative schema is `schemas/product-definition.schema.json`; the
single fill-in form is `templates/PRODUCT_DEFINITION_TEMPLATE.json`. This
concrete JSON shape is an accepted interoperability boundary under
STDO-SURFACE-001 ([One constitutional surface and version boundary](#one-constitutional-surface-and-version-boundary)). It standardises only identity, location, relation
and discovery fields and absorbs no meaning owned by a referenced
constitutional, Product, requirement, design, ticket or commentary surface
(P6, P2).

### Foundation to law: binding a project to the method

This family (F12 in the index of
[FOUNDATIONS, Foundation to law](FOUNDATIONS.md#foundation-to-law))
decides how one project binds to the method. Its instance premises, which
the commitments do not supply, are named in the rows as follows: own
authorities, a project has its own product WHAT under its own authorities
and adopts the method without becoming part of it; chosen layout, the
project's governing documents, realisations and work carriers already
live where the project placed them; shared workspace, several projects,
product definitions, tenants and actors share one workspace or machine;
recurring terms, one term occurs in several bounded contexts with
different meanings; released method, the method is published as
immutable released versions that a project selects, installs and later
replaces. The index also assigns to this family the rule of
[FOUNDATIONS, Imports between members](FOUNDATIONS.md#imports-between-members);
the table traces that rule in F12-R6, whose rule column names that
section, and owns none of it. Each commitment's standing is written as the
table of commitments in [FOUNDATIONS, Commitments](FOUNDATIONS.md#commitments) states it.

| Id | Premises, with standing | Consequence that follows | Rule in this member that states it | Added domain or policy choice, and its owner | Pillar |
|---|---|---|---|---|---|
| F12-R1 | P6 (independent); P3 (independent); P2 (independent); P1 (independent); instance: own authorities, chosen layout | By P6 each surface keeps its own authority, and by P2 binding adds only what the outcome needs, so a project binds to the method through one definition for each distinct product WHAT, which locates the governing surfaces and records their relations without holding their content; adoption therefore needs no restructuring, and by P3 content repeated in the definition would be a second record of one fact, a rival authority. | [Overlay and layout independence](#overlay-and-layout-independence); [Required definition relations](#required-definition-relations) | the JSON overlay, the filename convention and Definition Label, the schema and template, and the relation fields of [Required definition relations](#required-definition-relations): interoperability choices of this member, accepted under [One constitutional surface and version boundary](#one-constitutional-surface-and-version-boundary) | PL-1, PL-9 |
| F12-R2 | P3 (independent); P6 (independent); P5 (derived from P0 and P6, with P0's open-world premise); P1 (independent); instance: own authorities, shared workspace | By P3 each identity binds its own exact basis, and by P1 a locator, filename, path or nesting carries no meaning, so each definition line, Product, release, tenant and project keeps its own identity, and location mints no identity, authority, inheritance or composition. By P5 an ambiguous selection is no selection, so discovery selects exactly one applicable definition for a scope or fails closed, and by P6 composition is explicit and verifies the identity it expects. | [Overlay and layout independence](#overlay-and-layout-independence), the identity paragraphs; [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition) | the composition entry fields and the checks of a conforming discovered set: domain choices of this member | PL-1, PL-2 |
| F12-R3 | P2 (independent); P1 (independent); P3 (independent); P6 (independent); instance: own authorities | By P2 the selected documents exist to let actors interpret the project, so together they make recoverable what those actors need, whatever their number. By P1 and P6 an entry point or a design ontology is a representation without Product authority, so a derived entry point neither narrows nor replaces the complete selected set, and a design ontology supplies no missing Product meaning. | [Constitutional-set sufficiency](#constitutional-set-sufficiency) | the five dimensions, axioms, ontology, epistemology, taxonomy and semantics: a domain choice of this member | PL-1, PL-6 |
| F12-R4 | P3 (independent); P6 (independent); P5 (derived from P0 and P6, with P0's open-world premise); P4b (derived from P0 and P2, with P0's premise that step-produced facts are not re-acquirable); P2 (independent); P1 (independent); instance: released method, shared workspace | By P3 a project's law binds one exact basis, so one complete immutable release governs it, selected by exact identity and verified before use, and no mutable selector, cache, registry entry, alias or local copy replaces that selection. By P6 a change takes effect only through its owner's acceptance, so a change of release or a consumer update takes effect only on acceptance of the exact plan presented; by P5 and P4b a state that cannot be verified fails closed, with prior state kept or recovered. | [Shared installed release basis and toolchain manager](#shared-installed-release-basis-and-toolchain-manager); [Explicit complete consumer update](#explicit-complete-consumer-update); [Bootstrap](#bootstrap), the authority split | the toolchain manager, its shared store, its commands and their boundaries, the canonical hashing rule, the marker-bounded bootstrap block and the discovery prune list: interoperability choices of this member under [One constitutional surface and version boundary](#one-constitutional-surface-and-version-boundary) | PL-1, PL-8, PL-9 |
| F12-R5 | P1 (independent); P3 (independent); P6 (independent); P5 (derived from P0 and P6, with P0's open-world premise); P4b (derived from P0 and P2, with P0's premise that step-produced facts are not re-acquirable); instance: recurring terms | By P1 spelling, location and proximity carry no meaning, and by P3 a term resolves under one context and basis, so a material term occurrence admits exactly one concept under an explicit bounded context, and by P5 zero or several candidates fail closed. By P6 meaning crosses contexts only by an explicit owner-authorised relation, so a local disambiguation names its owner, scope and candidates. | [Bounded-context semantic resolution](#bounded-context-semantic-resolution); [Local constitutional binding](#local-constitutional-binding); [Semantic-resolution conformance cases](#semantic-resolution-conformance-cases) | the semantic address, the resolution order, the relation kinds other than import, the carrier coordinates and the minimum conformance cases: domain choices of this member; each local axiom, override and disambiguation: the authority its entry names | PL-2, PL-6 |
| F12-R6 | P1 (independent); P3 (independent); P6 (independent); P5 (derived from P0 and P6, with P0's open-world premise); instance: shared workspace | By P1 and P3 a concept means what its owner defines on its basis, so a member that uses it outside the owning section refers to that owner, defines nothing again, loses nothing, and by P6 gains no authority over it. By P5 a missing binding leaves the use undecided, so an activation binds each member's coordinates, re-establishes applicability after a change, and reports a missing source meaning, adoption or authority binding before relying on the concept. | [FOUNDATIONS, Imports between members](FOUNDATIONS.md#imports-between-members); its use between a project's bounded contexts: [Bounded-context semantic resolution](#bounded-context-semantic-resolution), Semantic Import | the contents of an import declaration and the two forms of an import: choices of [FOUNDATIONS, Ontology](FOUNDATIONS.md#ontology) | PL-2, PL-6, PL-9 |
| F12-R7 | P0 (recovered); P6 (independent); P3 (independent); P2 (independent); P1 (independent); instance: own authorities | By P0 actors are finite and engage the Product only through what they acquire, and by P6 that engagement needs an admitted basis, so they engage through a frame basis the Product's authority admits. By P6 availability grants nothing, so profile availability, Product adoption and activation for one actor and subject are distinct relations, and by P3 frames, actors and lineage identities stay distinct; the definition locates the shared basis and records no activation, agent or temporary configuration. | [Collective reference-frame basis](#collective-reference-frame-basis) | who adopts an available profile or a project configuration, its frame set and every grant: the adopting Product's authority, which is the one adopter every profile refers to; the basis template: a starter of this member, not authority | PL-1, PL-7, PL-9 |
| F12-R8 | P3 (independent); P2 (independent); P6 (independent); P1 (independent); instance: own authorities, chosen layout | By P6 each surface keeps its own authority, and by P3 each realisation is a separate subject, so the definition locates the constitutional WHAT, each independent realisation of it and each work carrier, and each keeps its own authority: one registry identifies the tenants, goals own the work wave, tickets own ticket state and comments stay commentary. | [WHAT, HOW and work carriers](#what-how-and-work-carriers) | the `what`, `how` and `ticketing` fields and the registry companion as a projection: choices of this member; each tenant's binding of the WHAT: that tenant's design, under [SPEC_METHOD, Build-tenant binding](SPEC_METHOD.md#build-tenant-binding) | PL-1, PL-4, PL-9 |
| F12-R9 | P6 (independent); P3 (independent); P4b (derived from P0 and P2, with P0's premise that step-produced facts are not re-acquirable); P1 (independent); P5 (derived from P0 and P6, with P0's open-world premise); P2 (independent); instance: released method | By P6 and P3 one law has one owner on one released basis, so the method has one authority surface, each law has one owning member, and the members govern only together, as one released version. By P4b a derived surface depends on its sources, so it preserves the owning clauses' conditions, carries their digests and is stale when one changes; by P1 a matching digest establishes identity, not fidelity. | [One constitutional surface and version boundary](#one-constitutional-surface-and-version-boundary) | the generic staleness law, which the digest binding refines for the carriers of a cut or installation: [ACTIVATION, Staleness of derived surfaces](ACTIVATION.md#staleness-of-derived-surfaces); which concrete forms the method accepts as interoperability boundaries: this member ([Overlay and layout independence](#overlay-and-layout-independence), [Shared installed release basis and toolchain manager](#shared-installed-release-basis-and-toolchain-manager)); any widening of Product scope to an executable tool, runtime or realisation: separate explicit human authorisation; a policy of this member: the members govern only together, as one released version | PL-1, PL-6, PL-9 |
| F12-R10 | P2 (independent); P3 (independent); P6 (independent); instance: chosen layout, released method | By P3 a project binds one exact release, and by P6 a local copy of the method would be a rival authority, so a project begins by copying the definition template from its selected release and binding its existing surfaces, and creates no competing local method root; by P2 its first requirement surface may come from any legitimate constitutional input. | [Bootstrap](#bootstrap) | the default scaffold, the folder shape and the order of the fourteen steps: template defaults of this member, not path law | PL-1 |

The standing of these consequences is stated in
[FOUNDATIONS, Foundation to law](FOUNDATIONS.md#foundation-to-law).
The table accounts for every section of this member and for [FOUNDATIONS, Ontology](FOUNDATIONS.md#ontology) Imports between
members; the grounds of `out_of_frame` and `invalid_basis` stated there
are traced by family F3 at
[FOUNDATIONS, Results](FOUNDATIONS.md#results).

Consumers of these rows, where an actor enters them ([FOUNDATIONS, Commitments](FOUNDATIONS.md#commitments)
Foundation to law, Consumers), one list per row, each consumer linked to
its own locus:

- F12-R1, the definition overlay and its relations: [SPEC_METHOD, Process constitution](SPEC_METHOD.md#process-constitution), where the definition binds the actual authority locations of the chain's surfaces, and [SPEC_METHOD, Design records](SPEC_METHOD.md#design-records), whose ADR convention records the tenant identity and locations the definition binds; [ODD, Product boundary](ODD.md#product-boundary), where the target project owns the surfaces the definition locates, and [ODD, What an ODD product is](ODD.md#what-an-odd-product-is), where the definition binds the actual locations of an ODD product's topology; [TICKETS, Goals](TICKETS.md#goals), whose default file the definition binds, and [TICKETS, Default layout](TICKETS.md#default-layout), where a conforming definition binds the ticket, comment and sprint roles to existing carriers without restructuring the project; [Bootstrap](#bootstrap), BS-3, which copies the template to the definition root.
- F12-R2, identity, discovery and composition: [Shared installed release basis and toolchain manager](#shared-installed-release-basis-and-toolchain-manager), whose fleet discovery fails closed on ambiguous discovery and infers no composition or inheritance from directory nesting; [Collective reference-frame basis](#collective-reference-frame-basis), whose Product-role map records each composition edge with its roles, authority, contracts, lifecycle and invalidation; [Bootstrap](#bootstrap), BS-4 and BS-13 and its discovery paragraph; otherwise no separate consumer applies, because discovery and composition are checked by the tooling that resolves a definition under [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition), and no section of another member names [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition) or the identity paragraphs of [Overlay and layout independence](#overlay-and-layout-independence).
- F12-R3, constitutional-set sufficiency: [Bootstrap](#bootstrap), BS-5, which confirms that the bound set defines the five dimensions, and [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition), whose conformance checks include constitutional sufficiency; otherwise no separate consumer applies: the design profile derives its Ontology from the constitutional WHAT under its own rule and names this section nowhere, and the standing of an entry point is decided here.
- F12-R4, the installed release basis and consumer update: [RELEASE, Selector and consumer adoption](RELEASE.md#selector-and-consumer-adoption), where a consumer's operative basis is the installed release basis and adoption uses the Adoption Plan, its hashing and the manager's commands defined here; [ODD, Method library classes](ODD.md#method-library-classes), where a definition addresses the installed distribution by exact release URI and manifest digest and a project-local copy is not the default; [SPEC_METHOD, Shared method adoption and propagation (STDO-UP-012)](SPEC_METHOD.md#shared-method-adoption-and-propagation-stdo-up-012), where a consumer selects one complete released version rather than mixing cuts; [TICKETS, Default layout](TICKETS.md#default-layout), which resolves POSTING_GUIDE and TICKETS from the exact installed basis; [Constitutional-set sufficiency](#constitutional-set-sufficiency), where the STDO basis identifies one complete immutable cut and its manifest; [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition), whose fail-closed discovery restates this section; [Bootstrap](#bootstrap), BS-1, BS-2 and BS-14; [SPEC_METHOD, Reference binding](SPEC_METHOD.md#reference-binding), where the definition's basis binding is the one place that binds the basis of a Product's authored pages.
- F12-R5, bounded-context semantic resolution: [TICKETS, Bounded-context term binding](TICKETS.md#bounded-context-term-binding), where ticket and work-instruction terms resolve under this law; [EXECUTIVE_BASELINE, Derived generic specialist frame set](EXECUTIVE_BASELINE.md#derived-generic-specialist-frame-set), where the family labels do not become equal to same-spelled Product, authority or runtime concepts; [EVALUATION, Conformance of realisations](EVALUATION.md#conformance-of-realisations), which keeps semantic equivalence of realisations apart from the equivalence of concepts across bounded contexts; [WORLD_MODEL, Role and imports](WORLD_MODEL.md#role-and-imports) and [Builder Project specialisation](WORLD_MODEL.md#builder-project-specialisation), whose import and specialisation carry the coordinates this section requires; [SPEC_METHOD, Build-tenant binding](SPEC_METHOD.md#build-tenant-binding), Development of several tenants, where a project's mechanics for several tenants are bound as local axioms under [Local constitutional binding](#local-constitutional-binding); [GLOSSARY, Index contract](GLOSSARY.md#index-contract), where resolution follows this section and the index supplies no fallback; [WHAT, HOW and work carriers](#what-how-and-work-carriers), whose concepts owned in other members enter the build-tenancy context by an explicit owner relation; [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition), whose conforming set resolves every material cross-context seam through an explicit relation; [Bootstrap](#bootstrap), BS-7.
- F12-R6, imports between members and bounded contexts: [PROFILES, The boundary](PROFILES.md#the-boundary), whose import rule has a profile import each concept it uses under that rule; [REFERENCE_FRAME, Imports into this context](REFERENCE_FRAME.md#imports-into-this-context), whose declaration states the direction, loss and target context the rule requires; [WORLD_MODEL, Role and imports](WORLD_MODEL.md#role-and-imports), whose import of the lineage concepts is a Semantic Import under [Bounded-context semantic resolution](#bounded-context-semantic-resolution); [GLOSSARY, Locator law](GLOSSARY.md#locator-law), where a concept defined outside every declared context has its member as source context and a context holds it only by its own import; [CONFORMANCE, Discriminator coverage](CONFORMANCE.md#discriminator-coverage), discriminators J3, J5, J9 and J46.
- F12-R7, the collective reference-frame basis: [EXECUTIVE_BASELINE, Canonical compression](EXECUTIVE_BASELINE.md#canonical-compression), [EXECUTIVE_BASELINE, Status and authority boundary](EXECUTIVE_BASELINE.md#status-and-authority-boundary), [EXECUTIVE_BASELINE, Baseline-adoption projection](EXECUTIVE_BASELINE.md#baseline-adoption-projection), [EXECUTIVE_BASELINE, Product-chain basis](EXECUTIVE_BASELINE.md#product-chain-basis), [EXECUTIVE_BASELINE, Existing authority selects the basis](EXECUTIVE_BASELINE.md#existing-authority-selects-the-basis), [EXECUTIVE_BASELINE, Existing authority selects the configuration](EXECUTIVE_BASELINE.md#existing-authority-selects-the-configuration) and [EXECUTIVE_BASELINE, Project-basis additions](EXECUTIVE_BASELINE.md#project-basis-additions), where inclusion in a cut makes the profile available, only Product authority adopts it and the Product-owned basis records the adoption and the Product-role map, and the [EXECUTIVE_BASELINE family table](EXECUTIVE_BASELINE.md#foundation-to-law), whose row for status and bindings applies that distinction; [DESIGN_MODULE, Adoption](DESIGN_MODULE.md#adoption) and the [DESIGN_MODULE family table](DESIGN_MODULE.md#foundation-to-law), whose row for adoption imports F12; [TRAVERSAL_OCCURRENCE, Authority and adoption](TRAVERSAL_OCCURRENCE.md#authority-and-adoption); [UX, Authority](UX.md#authority); [ASSURANCE, The set](ASSURANCE.md#the-set), where the governing frame configuration selects testing frames; [ODD, What an ODD product is](ODD.md#what-an-odd-product-is), where the `reference_frame_bases` bindings carry the evaluation-frame meaning and a runtime Frame enters the collective frame set only by an explicit declaration, and the [ODD family table](ODD.md#foundation-to-law), whose row for the ownership split imports F12 for that; [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition), where every governed scope has a resolvable applicable basis; [Bootstrap](#bootstrap), BS-8.
- F12-R8, WHAT, HOW and work carriers: [SPEC_METHOD, Process constitution](SPEC_METHOD.md#process-constitution), where the conventional surface names are bound here, and [SPEC_METHOD, Build-tenant binding](SPEC_METHOD.md#build-tenant-binding), whose build tenant is named in this context and located by the tenant registry; [TICKETS, Multi-build-tenant independence](TICKETS.md#multi-build-tenant-independence), which consumes the build-tenancy context and identifies a tenant by its registry entry; [TICKETS, Goals](TICKETS.md#goals), [Sprints](TICKETS.md#sprints) and [Comments](TICKETS.md#comments), [TICKETS, Bindings and projections](TICKETS.md#bindings-and-projections) and [Carrier substitution](TICKETS.md#carrier-substitution), [TICKETS, Lanes](TICKETS.md#lanes) and [TICKETS, Carrier selection](TICKETS.md#carrier-selection), which take their carriers from the `ticketing` bindings; [POSTING_GUIDE, Location](POSTING_GUIDE.md#location), where posts live at the comments binding; [Bootstrap](#bootstrap), BS-11 and BS-12.
- F12-R9, one constitutional surface and the version boundary: [GLOSSARY, Locator law](GLOSSARY.md#locator-law), Index watch, where locator drift makes a surface that relies on the index stale under the staleness binding; [CONFORMANCE, Discriminator coverage](CONFORMANCE.md#discriminator-coverage), discriminators J19 and J46; [Overlay and layout independence](#overlay-and-layout-independence), whose schema and template are accepted interoperability boundaries under this section.
- F12-R10, bootstrap: [SPEC_METHOD, Procedures](SPEC_METHOD.md#procedures), where bootstrapping a project resolves the applicable definition, verifies its basis and loads the bootstrap entrypoint this section declares; [SPEC_METHOD, Reference binding](SPEC_METHOD.md#reference-binding), where the marker-bounded discovery block the manager installs and refreshes is a generated repetition.

Each consumer applies the rule and decides nothing the owning section does
not (P2, P6).

## Required definition relations

Each definition contains (P3, P6):

- `product`: the stable product-definition identity, display name,
  source-project locator and an explicit bounded-context declaration or
  `null`;
- `constitution.stdo`: the STDO source repository, the mutable
  version-line discovery selector, and the exact installed release basis
  with its deterministic manifest digest;
- `constitution.additional_authorities`: every non-STDO constitutional
  set;
- `constitution.entrypoints`: basis-qualified useful reading routes;
- `constitution.agent_bootstrap`: the constitutional entrypoint and the
  marker-managed agent-instruction targets;
- `local_constitution`: local axioms, overrides and disambiguations with
  their owning authority, target, basis and scope, including
  context-qualified term resolution where applicable;
- `reference_frame_bases`: one or more accepted collective
  reference-frame basis declarations with their admitting authorities and
  governed scopes;
- `what`: the current Intent, Product and specification bindings;
- `how`: any shared realisation surfaces and one or more independent
  build tenants;
- `ticketing`: the Goals, ticket, comment and optional sprint carrier
  bindings;
- `composition`: explicit relations to other product definitions; and
- `$schema` and `kind`: the schema's identity, its `$id`, which the manager
  resolves in the basis, and the `stdo.product-definition` discriminator.

The overlay owns this locator and relation map; the referenced documents
own their content. Repeating source truth inside the JSON creates a rival
authority and is non-conformant (P6).

`product.bounded_context` identifies the enclosing bounded context of the
definition's own product WHAT, or is `null` when no separate enclosing
context is claimed. It is not an exhaustive registry and does not flatten
subordinate, peer, composed, tenant, user or runtime contexts into one
namespace. Those contexts stay defined by their owning authorities, and
every local disambiguation names the exact context in which its resolution
applies (P1, P3).

## Constitutional-set sufficiency

A Constitutional Set is the complete set of governing documents selected
for a product, not a prescribed number of files. Collectively the selected
set makes five things recoverable for the governed scope (P2, P1):

- axioms: irreducible starting truths, invariants and refusal conditions;
- ontology: the kinds of things treated as real and their material
  identities, relations, boundaries and lifecycle;
- epistemology: how claims become knowable or acceptable, including
  admissible evidence, observation, uncertainty, falsification and
  decision authority;
- taxonomy: the classifications and kind distinctions that prevent
  category collapse; and
- semantics: the governed meaning of terms, relations, states, operations
  and outcomes.

These are sufficiency dimensions of the complete set, not filename classes,
required folders or a one-document-per-dimension partition. One document
may cover several dimensions and one dimension may be distributed across
several owning documents (P2).

`constitution.stdo.basis` locates the complete selected STDO constitutional
set; `constitution.additional_authorities` locates every additional
constitutional set or source. The STDO basis identifies one complete
immutable release cut and its exact installed-release manifest, never a
hand-selected subset. Each `constitution.entrypoints[]` member names the
basis against which its URI resolves. Entry points are derived navigation
and can neither narrow nor replace a complete selected constitution (P3,
P6).

This rule promotes no concrete design ontology into constitutional WHAT.
Product-level ontology that fixes Product meaning belongs in, or is cited
by, the bound WHAT. An accepted design ontology of a realisation boundary
(the design profile's) stays semantic-design authority for that boundary,
derives from constitutional WHAT and the applicable domain methods, and
cannot invent missing Product meaning (P6, P2).

## Shared installed release basis and toolchain manager

Within the product-definition-routing context an Installed Release Basis
is the pair (P3):

```text
(immutable stdo://releases/<cut>/ URI, installed-manifest SHA-256)
```

The URI identifies one immutable annotated release cut. The digest identifies
the deterministic installed-release manifest, which binds the cut's tag
object, commit, repository tree, standards subtree, exact standards
inventory, member bytes and admitted auxiliary payloads. The manifest shape
is owned by `schemas/installed-release-manifest.schema.json`. The manifest
is transport and integrity evidence, not a replacement constitution (P6).

An Adoption Plan is the read-only, deterministic acceptance object that
binds one current Product Definition's identity and bytes to its current
basis and to one resolved immutable target's cut, annotated tag object,
commit, tree and installed-manifest digest. Its SHA-256 is the
operator-presentable acceptance token. Possession of the token alone grants
no authority; a mismatch proves that the presented subject is no longer the
subject being mutated (P6, P3). A Fleet Adoption Plan binds an authorised
fleet root and the complete ordered set of per-definition plan digests
under the same law.

Plan hashing covers the acceptance object only: local installation status
and machine-local install paths are excluded. The canonical bytes are UTF-8
JSON with recursively sorted object keys, two-space indentation, LF line
endings and one final LF. Fleet order is deterministic discovery-path
order. These rules make a presented digest independently reproducible
rather than an opaque session token (P3, P6).

The STDO Toolchain Manager is the bounded executable realisation that (P2,
P3):

- installs each immutable cut once in a shared, versioned release store;
- resolves logical `stdo://releases/...` URIs to verified installed bytes;
- inventories and verifies complete installed distributions;
- synchronises the exact basis already selected by a Product Definition;
- emits an exact digest-bound adoption plan from a release-profile discovery
  route and performs adoption only when that plan is explicitly
  accepted;
- manages the stable marker-bounded bootstrap in declared agent files;
- checks a Product's authored pages under Reference binding, as the
  [Reference check](#reference-check) states; and
- applies those operations to an explicitly discovered fleet of Product
  Definitions.

The store may live at any machine-local path. Its registry maps logical
release URIs to installed paths and manifest digests and owns neither
Product selection nor method meaning. A consumer repository therefore needs
no project-local standards copy and no prescribed folder structure, and
several Product Definitions on one machine may select different installed
cuts concurrently (P3, P6). Every manager-owned component from the
configured store root downward is a physical directory or regular file of
its declared type; a symlink, junction, reparse point, device, socket or
other redirection or special entry fails closed. Verification inventories
every filesystem entry type, directories included, rejects any entry not
derived from the manifest's exact file paths, and never follows an
unmanifested alias (P5, P3).

`constitution.stdo.source.repository` identifies the transport source.
`constitution.stdo.selector` is a `stdo://channels/<version>` discovery
route whose profile semantics are owned by [RELEASE, Selector and consumer adoption](RELEASE.md#selector-and-consumer-adoption).
An RC line resolves its mutable selector; a stable line resolves its exact
immutable cut without a second selector. Neither discovery nor the transport
source is operative authority.
`constitution.stdo.basis.uri` and `constitution.stdo.basis.manifest_sha256`
are the sole authored STDO selection for that Product Definition (P6, P3).

The manager observes these command boundaries (P6, P5):

- `install` admits one explicitly named immutable release cut without changing
  any Product Definition;
- `sync` installs and verifies only the exact basis already selected by
  the Product Definition and never consults its mutable selector;
- `adopt --dry-run` resolves the selected release profile and immutable cut, and
  presents the target cut, tag object, commit, tree, manifest digest,
  current Product-Definition byte digest and a deterministic
  adoption-plan digest, without mutation;
- mutating `adopt` requires that exact prior plan digest as explicit
  acceptance, re-derives it before installation, installs only the bound
  target, rechecks the Product Definition bytes, and atomically changes
  only its basis, and a schema locator that names the cut again; any drift
  refuses mutation;
- `status`, `verify`, `list`, `manifest` and `resolve` are read-only with
  respect to Product Definitions; and
- fleet adoption emits, and requires explicit acceptance of, one aggregate
  plan digest over every per-definition plan; all fleet writes require
  explicit whole-selection authorisation and infer no composition or
  inheritance from directory nesting.

Missing cuts, moved immutable tags, tag-to-commit mismatch, manifest-digest
mismatch, missing, extra or changed installed members, ambiguous Product
Definition discovery, unaccepted or stale adoption plans, URI escape,
physical store redirection, undeclared filesystem entry types and malformed
bootstrap markers fail closed (P5). Every `stdo:` schema locator is parsed
before schema loading under URI scheme case-insensitivity and names the
same immutable cut as `constitution.stdo.basis`; spelling variation cannot
cross that basis. A schema identity names no cut: the manager reads the
schema from the basis and refuses it when its `$id` differs. No cache, registry entry, source checkout, version alias,
schema or agent file may silently replace the basis selected in the
Product Definition (P6, P3).

`constitution.agent_bootstrap` embeds no other constitution. It names one
basis-qualified bootstrap entrypoint, by the `uri` of the
`constitution.entrypoints` member it loads, never by that member's index,
and the local instruction files (such
as `AGENTS.md` or `CLAUDE.md` targets) whose small discovery block the
manager owns between explicit markers. Each target is a portable relative
path resolved against `product.source_project`; absolute paths, parent
traversal, redirected path components and escape from that boundary fail
closed. A fleet additionally confines every resolved source project to its
explicitly authorised fleet root and preflights every target before the
first write. Exactly one correctly ordered marker span may be replaced;
the bytes before and after it, trailing whitespace included, stay
project-owned and byte-identical, and appending a new span preserves all
existing bytes as an exact prefix. The bootstrap routes agents to the
applicable Product Definition, the exact installed basis and the owning
sources; it can neither restate nor override them (P6, P3, P5).

Recursive fleet discovery prunes these exact directory names as
version-control, dependency, generated, cache or managed-store internals:
`.git`, `.hg`, `.svn`, `.bzr`, `.venv`, `venv`, `node_modules`, `vendor`,
`site-packages`, `build`, `dist`, `out`, `target`, `.gradle`, `.tox`,
`.nox`, `.cache`, `.ruff_cache`, `.mypy_cache`, `.pytest_cache`,
`__pycache__` and `.stdo`. A discovered Product Definition may
not itself be a symlink. These exclusions are discovery law, not evidence
that an excluded tree lacks another independently governed Product (P5,
P6).

### Explicit complete consumer update

A Complete Consumer Update Plan binds one explicitly selected Product
Definition and the complete companion population of one exact upstream
release-matched cohort to the consumer bindings selected by the
invocation's owner. The Product Definition continues to own composition;
the upstream cohort and each Product's release record own release and
member identity. An invocation selection and its derived plan and result
are operation evidence, not another persistent dependency declaration,
registry or lock. The caller selects every native route and derived context
for the claimed update scope; directory proximity or an empty discovery
result cannot supply that selection, and an empty derived-context
population means the owner selected none, not that the manager established
the absence of semantic context (P6, P3).

The separate `cohort-update` operation presents the whole plan without
consumer effects. Unlike the basis-only Adoption Plan above, its acceptance
object also binds the physical effect destinations and binding preimages,
the exact selected cohort bytes, the companion annotated tags, commits,
subtrees and inventories, the replacement dependency locators, the native
routes and the declared derived-source observations. It uses the same
canonical JSON hashing rule. Already-installed status supplies no
additional authority and does not change the digest. Mutation requires
explicit acceptance of this exact plan and re-derives it; possession of its
digest alone grants no operation authority. The `adopt`, `sync` and fleet
contracts above keep their narrower boundaries (P6, P3).

The complete operation verifies the selected cohort's dependency closure
and each exact companion's definition, release record and admitted members
before relying on them. It stages absent immutable installs, verifies
existing installs without repairing them in place, and preflights every
consumer target. Only the selected basis and schema, the existing
composition locators and contracts, and the selected native and install
links may change; historical installs and unrelated consumer content stay
available and unchanged. It creates no consumer-local checker and changes
no Product meaning or local semantic map (P3, P6, P2).

For each selected derived context, missing, ambiguous, changed or
unavailable program, map or source evidence holds the complete update
before any consumer effect. The source owner performs any semantic re-entry
that is needed; the manager cannot mechanically relabel an older map as
current. Exact source freshness is integrity evidence, not semantic
conformance and not an independent semantic verdict (P1, P6). After
immutable staging the manager rechecks the consumer preimages and the
source evidence. It reports completion only after verifying every selected
resulting binding and companion. Refusal before consumer effects retains
the prior state; a caught application failure restores the affected
consumer preimages and does not report completion; newly staged immutable
installs may stay unused. The operation requires an exclusive consumer
write scope during application. It claims no crash-atomic transaction
across independent filesystem paths: abrupt process or host loss, or
unavailable rollback storage, requires recovery from the presented
preimages before the complete relation can be claimed (P5, P4b).

Outcomes as results. The outcomes of the manager's operations in [Shared installed release basis and toolchain manager](#shared-installed-release-basis-and-toolchain-manager),
its refusals, its reported completion and the recovery that
loss requires, are stated in the core result algebra of
[FOUNDATIONS, Results](FOUNDATIONS.md#results) through the refinements
of [ACTIVATION, Step results and disposition](ACTIVATION.md#step-results-and-disposition), each
for its own predicate; the cause of an outcome selects its value, and the
mapping adds no core value (P5, P6):

- Effect. An operation that writes, such as `install`, `sync`, a mutating
  `adopt`, fleet adoption or the complete consumer update, has an
  intended external effect, recorded under
  [ACTIVATION, Effects](ACTIVATION.md#effects) for the predicate "the
  intended effect occurred". Reported completion is `completed`
  (`satisfied`) only where evidence about the subject establishes the
  effect in full, as the complete update's verification of every
  selected resulting binding and companion does. The cause selects the
  other values. A refusal before any effect, with the retained prior
  state as the evidence about the subject, is `not_effected`
  (`falsified`), and the effect has ended. A caught application failure
  is also `not_effected` (`falsified`): the failure observed on the
  subject establishes that the complete update is not attained, and the
  operation applies no later part of it, so no later completion of this
  effect can attain it. Whether its restored preimages are verified
  decides only whether the effect's end is established, never the value:
  verified, the effect has ended; a restoration not verified, or rollback
  storage unavailable after the failure, leaves the end not established,
  recorded beside the value as a residual naming the verification that
  would establish it. Newly staged immutable installs left unused are
  named with the value as the part that did occur. Abrupt process or
  host loss, where no caught failure establishes that the update fell
  short, is `completion_unknown` (`indeterminate`), never `completed` or
  `not_effected`. `completion_unknown`, and `not_effected` with its end
  not established, are effects of uncertain completion under
  [ACTIVATION, Effects](ACTIVATION.md#effects): recovery from the
  presented preimages reconciles them, as
  [ACTIVATION, Work state and restart](ACTIVATION.md#work-state-and-restart) states, before
  any repetition or claim of the complete relation.
- Refusal. A refusal also answers whether the operation may apply its
  effect on the exact subject and basis it binds. Found before the
  operation begins, it is an outcome of
  [ACTIVATION, Admission and activation](ACTIVATION.md#admission-and-activation),
  for "the step is lawfully admitted and activated on the exact subject
  and basis"; found after it has begun, as by the recheck after immutable
  staging, it is a value of
  [construction availability](ACTIVATION.md#construction-availability),
  for "a candidate is available". A missing explicit acceptance of the
  exact plan, or missing whole-selection authorisation of a fleet write,
  is missing operation authority: `admission_refused(authority)`
  (`out_of_frame`), naming the acceptance or authorisation needed and
  its owner. Every other refusal has a basis cause: drift of the Product
  Definition bytes or of a consumer preimage; a stale plan; each other
  condition that fails closed under
  [Shared installed release basis and toolchain manager](#shared-installed-release-basis-and-toolchain-manager), ambiguous discovery included
  because it leaves no exact subject; a path, locator or marker span that
  escapes or breaks its boundary; and missing, ambiguous, changed or
  unavailable derived-context evidence, which holds the complete update.
  It is `admission_refused(basis)` before the operation begins and
  `re_entry_requested(basis)` after, `invalid_basis` in both, and names
  the basis coordinate that fails and, for derived-context evidence, the
  source owner whose re-entry repairs it.
- Command without an intended effect. A command without an intended
  external effect, such as `verify` or `adopt --dry-run`, has no value
  under Effects, and its refusal maps by cause as Refusal states. A condition it
  reports about the subject it evaluates, such as a member that `verify`
  finds missing, extra or changed, is a counterexample to that command's
  own predicate, `falsified`, not a refusal.

Purpose and material relation: a consumer that combines the manager's
outcomes with other results cannot read a refused or failed operation as
completed, an operation whose value is `completion_unknown` as either
completed or not effected, a caught failure whose restoration is not
verified as undecided when the update is known to have fallen short, or
a refusal for missing acceptance as one for a defective basis (P5, P6).

### Reference check

`check-references --definition <definition> [--json] [--cited <target>] [<path> ...]` checks
the authored pages of one Product against
[SPEC_METHOD, Reference binding](SPEC_METHOD.md#reference-binding), whose
Citing and checking states what an author writes. It reads files only and
writes nothing (P3, P6).

It reports two classes, each as `<path>:<line>: <kind>: <text found>: <what
to write instead>`, then a count of each by kind; `--json` gives the same
report as data, with `breaches` and `notes` in one record shape. A breach is
decided from what the Product declares: a citation in a form the check
resolves and what it resolves to, a declaration of an id, a heading, an
anchor, a JSON Pointer of the Product Definition and the names record. It
fails the check. A note is what the check finds by matching words or
values in free text, in prose, in code or in a data file's values: no
declared structure decides it, so its standing needs a guess at what the
text means. Its line opens `note:`, its message says it is a note and what
to write where it is a real citation, and it never changes the verdict or
the exit status.

| Kind | A breach | A note |
|---|---|---|
| `dead-citation` | a link, id, plain citation or Product Definition field that resolves to nothing | never |
| `double-declaration` | a second declaration of an id, or one of an id the names record lists as withdrawn | never |
| `numbered-heading` | a heading that carries a number | never |
| `numbered-anchor` | a numbered heading's anchor, or the anchor of a heading whose words another heading of its page holds, in a destination a page declares, a Markdown link, image or reference definition, text written as a link, a path in angle brackets, an autolink or an HTML element's destination, or in a Product Definition field; and an alias that is a numbered anchor | either anchor in a bare path in prose, or a numbered heading's anchor in a path the check reads in other text |
| `version-in-name` | never | a version inside a file, index, artifact or identifier name |
| `release-version` | never | a version outside its binding place, the method's release and a value the basis or a binding place holds among them |
| `content-digest` | never | 40 or 64 hexadecimal characters, and a shorter hexadecimal token |
| `section-number` | never | a section number, beside a member the basis lists or not |
| `line-range` | never | a page's path with a line, a line anchor, in a link or not, and a line or line range that prose names |
| `ordinal` | an index into a list in a JSON Pointer of the Product Definition | every other position that prose names |
| `unlinked-citation` | never | a heading of the same page named without a link |

It exits 0 when a predicate finds no breach and whenever the report is a
measure, 1 when a predicate finds a breach, and 2 when the definition
cannot be read or the report is invalid. It reads the basis's standards
where the store holds the basis and says when it does not. A predicate whose pages
cite the method's standards in plain words cannot judge those citations
without them, so its report on a store that does not hold the basis is
invalid and names `stdo sync`, which installs it; a measure says so (P5,
P3).

#### What the check reads

The check learns what to read from the Product Definition and from
properties of the files, and keeps no list of waived files (P6, P3):

- Authored surfaces: the definition's goals, WHAT, HOW (the common entries
  and each build tenant's design and implementation, not the tenant's
  root), reference-frame bases and agent bootstrap targets, any URI
  fragment dropped. A `<path>` narrows the check to the surfaces under it.
- Check fixtures: test inputs that hold a breach on purpose, which a build
  tenant's `fixtures` locate inside its root, not the root itself, or the
  check refuses. They are listed and not checked; a test input elsewhere
  counts.
- Records: the ticket, comment and sprint roots the definition declares,
  and a version-control store (`.git`, `.hg`, `.svn`, `.bzr`), are not
  read; no other folder is skipped by its name. A record root or fixture
  that equals or contains a declared surface or located page makes the
  report invalid, naming both.
- Binding places: the Product Definition, a definition its composition
  names and a package manifest hold exact values, never the method's
  release identity, save the method's own plugin manifests in its payload
  (`plugins/<plugin>/.claude-plugin/plugin.json` or `.codex-plugin` beside
  the `standards/` that holds SPEC_METHOD), which hold its own version.
- Located pages: a page the definition locates by a field as the binding
  place of an exact identity the Product depends on, a composition's
  contract, a reference-frame basis or a dependency's page under
  `what.dependencies` (with a fragment, only that section), is read
  wherever it lies and may hold the exact values of what it binds, never
  the method's release identity; a dependency's page also a two-part
  version other than the basis's line.
- A release's record (the release note the installed-release manifest
  designates, a changelog, or the one page on a common HOW or
  implementation surface that declares `Kind: release note` near its top,
  in a line or a table row, a second making the report invalid), an
  evidence record (a file the attribute files mark `stdo-evidence`) and a
  superseded record (a Markdown page on a design, common HOW or
  implementation surface that declares `Status: superseded` near its top)
  may hold exact values and dead citations. A quotation an evidence record
  binds by its digest, a JSON string whose sibling `<field>_sha256` is the
  SHA-256 of its text, alone or with a line end, is not read.
- Generated records are not read: an installed-release manifest, a lock
  file and the names record, by their kind; a JSON record whose own
  `generated` field opens "generated by" and names its tool; a file
  `.gitattributes` marks `linguist-generated`; the frame generator's marked
  regions in its `standards/README.md` beside `frames/FRAME_INPUTS.json`;
  and the bootstrap block in a declared target. Each is generated only in
  that place and as its writer writes it, each marker alone on its line,
  one pair; a marker line anywhere else or in any other form is authored,
  and the lines after it are read.
- Third-party text is not read: a file named as a licence or notice, which
  on any surface is such text where the package manifest beside it (a
  `package.json`, `pyproject.toml` or `Cargo.toml`, or a plugin manifest in
  the `.claude-plugin` or `.codex-plugin` directory) declares the package's
  licence in a `license` field.

In each such place every other report counts, positions included. No name
or attribute exempts the Product Definition, a definition its composition
names, or a page other than a JSON file on a goals, WHAT, design, common
HOW, reference-frame-basis or bootstrap surface: there an attribute and a
licence's or release note's name apply only to a JSON data record, and on
an implementation surface to any page; a declared licence and the declared
release note keep their standing. A `kind` or `generated` value places a
JSON file only as this list states.

A page is a Markdown, text or JSON file by its extension, or any file
without a NUL byte. A declared surface or located page that is a symlink, a
page that is not UTF-8, a `<path>` that does not exist and a run that reads
no authored page make the report invalid, each named, and the command exits
2 whatever the standing. A surface or located page not yet written, a
symlink inside a surface and a binary file are not read; the report lists
what it did not read, with the reason, as `not_read`, and names each
surface not yet written beside its summary. A citation whose path runs
through a symlink below the Product's root cites no page and no name; the
check lists it as not resolved. Where a declared page the names
record lists is gone, the report says so, and each field that locates it is
a dead citation (P5, P6).

Code is not prose. A code span or code block of a Markdown page holds no
position and no citation, only exact values, which the check reports; a
heading, anchor, alias, id or row inside code or an HTML comment declares
nothing, and a citation written whole inside code, a comment in a code file and a string in a JSON file
other than a Product Definition are code or data, cite nothing the check
resolves and are not listed by `--cited`. Every reader takes a Markdown
page as CommonMark renders it, with GitHub's footnotes and front matter
the only forms beyond it, read by one conformant parser: a link or
reference definition counts wherever CommonMark lets it stand, an anchor
only where the rendered page has one, and escaped text, code and HTML hold
no Markdown. A GitHub footnote marker and its definition label cite no
file. The check reads the footnote body as Markdown and treats recognized
front matter as code, scanning exact values only. Trailing spaces or tabs
on front-matter delimiters are allowed (P3, P5).

#### Exact values in pages

The method's release identity, a `stdo://releases/` or `stdo://channels/`
URI, a version name of the method and the basis's manifest digest, is
lawful only at the basis, `constitution.stdo` of the Product Definition,
and a note anywhere else, also where it equals the basis. A version or
digest in the same line or JSON string as a method release's name is that
release's; a digest elsewhere is the method's where it equals the basis's.
An address in the repository `constitution.stdo.source` names, at a
revision, bare or as a link, is a versioned name, and its message gives the
standard's plain form with the heading the basis holds; the repository's
own address, its releases page and a release's download are not. A
third party's version the Product depends on has its binding place in a
package manifest or the page `what.dependencies` locates; a copy elsewhere
is a note. A value that "such as", "for example", "for instance" or
"e.g." introduces is an example of a form, reported only where it equals
the basis or a value a binding place holds. A versioned identifier that a
JSON Schema among the Product's authored surfaces fixes with `const` or
`enum` in a subschema is an id the schema binds (P3, P6).

An id is never renamed, so an id a declaring place holds keeps a version in
its name: the value of an `id` or `*_id` field of a Product Definition, a
package manifest or a generated JSON record, and a `urn:` name a binding
place or located page holds. The report lists them as `declared_ids`, and a
citation of one as a whole token is not reported. A longer name that
contains one, an id only an authored JSON file or a check fixture holds, a
bare version, a release URI, a path, an id that names a release of the
method or is a release name alone, and one that carries the basis's version
are not declared ids. The check cannot tell a new id from an old one, so the
rule that a new id carries no version binds the author (P3, P6).

#### How a citation resolves

The check resolves these citation forms and no other: a Markdown link or
image to a page, a file of any other kind or a folder, with or without a
fragment, inline or by a reference definition; the same destination as an
HTML element's `href` or `src`, a `srcset` candidate, an `object`'s `data`
or a `video`'s `poster`; a path with a file's suffix in angle brackets
outside a link; text written as an inline link to a path with a file's
suffix that CommonMark reads as none, a dead citation; a bare path in prose
to a page of the Product, with or without a fragment, from the citing
page's folder or else the Product's root, a path that names no page, nor
one the names record lists, being no citation; the plain form, also with
the member's name in backticks; an id; a lettered label; and a field of the
Product Definition: a declared surface or located page, an authority, a
local entry's own page, the bounded context's definition, an entrypoint's
`uri`, which without a fragment cites its file, each clause an override
names, against the basis, and an override's own `uri`, against the
Product's pages. A field that names a file of any kind cites it; a fragment
alone cites the definition; an id the definition declares, such as its
`definition_id`, resolves; a folder declares a place.

Each destination the check reads is resolved, reported, or listed with the
reason: as not resolved, or, with a scheme or a host such as `https:`,
`mailto:` or `//host`, as not checked; one it cannot read is an error. An
empty path cites the citing page. A path that opens with `/` resolves from
the Product's root and is a dead citation, since a host reads `/` as its
own root; its message gives the relative path where the target exists. A
page is Markdown by `.md` or `.markdown` and HTML by `.html` or `.htm`, in
any letter case. Below the Product's root a path resolves by each name as
written, letter case included.

A citation of a page resolves where the page exists, and a fragment against
the page's present headings by the frame generator's anchor rule, their
aliases and its declared ids and `id` and `name` attributes, whatever the
fragment opens with. A link to a
file that is no Markdown or HTML page, or to a folder, resolves where it
exists, and its fragment is not checked, since no page declares anchors
there. A link's query names no part of its path. One that
resolves to nothing is a dead citation, except in a release's record, an
evidence record and a superseded record. A path or fragment that is, whole,
a template's placeholder, `{…}`, `<…>` or a word opening `replace-with`,
`replace_with` or `replace-me`, is listed as not resolved, with that reason,
in every form; such text inside a name or a query is no placeholder. Each
anchor on a heading's alias line is an alias. An alias line that
[SPEC_METHOD, What the rule binds](SPEC_METHOD.md#what-the-rule-binds)
makes invalid, an anchor line after a blank line under a heading, and an
`id` or `name` attribute elsewhere outside code that is a heading's anchor
or alias make the report invalid, naming the line. A rename without an
alias leaves each citer a dead citation.

An id is declared once, at its element: opening a heading, opening a list
item as "- ID:", or in a table's Id column; a list item that opens "- ID,"
cites it. A second declaration on a page of the Product, a record aside, is
a double declaration. A directory below the Product's root that holds its
own `specification` directory or a Product Definition is another Product's
tree, whose ids count for it alone. The check knows an id by its form, a
token of letters and digits, and a UUID as an id, not a digest. A token
with a declared id's prefix and kind of ending, digits or letters, that no
page and no standard of the basis declares is a dead citation, as is one
whose prefix is one letter added, removed, changed or swapped from a
declared prefix, in a part of three letters or more, and its message names
the nearest declared id. A token near no declared form, and an id in code
or inside a link, are not read as one.

A letter or numeral written at an element is its id, and a citation of it
is no position. A label belongs to the section that holds it, whatever the
heading's level. A lettered citation cites the label in its own section: one whose
section writes no such label is a dead citation naming the section, and one
that names another section is not resolved. A label after an id, "ID (x)",
cites the label in the section the id's heading opens, or in one section
under it to the next heading of the same or a higher level; the message of
one that none or two of them write names the sections looked in.

The member's name in the plain form names the method's standard of that
name: the basis's, or, in the method's own source project, the tree on a
declared surface that holds `standards/SPEC_METHOD.md`; a page of the
Product with the same name changes nothing. A name that is no standard is a
dead citation where a page of the Product has that name or it is a near
spelling of a standard's name; other capitals before a comma cite nothing.
A plain citation is resolved against the names its member holds, never by a
guess at where a heading ends. A plain citation binds one heading: the longest whose words it carries in full,
its punctuation included, whatever the case, a possessive ending or a mark
after its last word aside, or the longest run of its words whose anchor is
an alias or `id` of the member, never a shorter one, and `--cited` lists it
under that heading alone. One word binds only where the words end after it
or go on in small letters. Words that two headings of one member hold cite
neither and are a dead citation; the author links the anchor of the one
meant. Words that open with a capital and a small letter and bind no name
are a dead citation; words that open otherwise cite only a name the member
holds; words that spell out the member's name cite nothing. The plain form
with a heading's words in small letters, or a member's name not in
capitals, is a dead citation whose message gives both as written; a
one-word standard's name in small letters is an ordinary word. A
sub-part's label after a citation and a span from one heading through
another are lawful.

A dead citation's message names the page it was resolved against and
whether it exists. Where a broken relative path outside a standards folder
shares a file name with both a Product page and a basis standard, the
message asks for the intended path. A file name alone cannot select the
standard. Where one other page of the Product holds the link's
anchor or declares the id it opens with, it gives the link to write and the
retarget command, unless the citation is corrected by hand. A remedy is
written in the form of the place it is for; applied as written, it turns no
live citation dead and leaves the citation it stands at live, or says it
cannot, and it names a page that is not there only where its words say the
page is gone. A path outside the Product's root and a gone page's fragment
that no page holds and, for a page the definition declares, that the names
record does not list under it are corrected by hand. At a citation written
as text in a heading's words, whose anchor an edit would rename, the remedy
first gives the alias that keeps that anchor, then the correction by hand.
An address a remedy proposes, an alias or a heading's new words, is checked
first: where it would make two elements answer to one address, move one, or
give a heading an earlier heading's words, the message gives the correction
by hand and names the collision.
Every message of
the check leads with the remedy that
costs least: the alias to write on the line after a renamed heading of the
Product; a heading the installed basis holds now, for a standard, which the
Product does not edit; the link to a heading another page holds now; and
the plain form with the basis's heading, for a link that names a standard
by a path the Product does not hold (P3, P5).

#### Citers, names record and moves

`--cited <page>#<anchor or heading words>` lists, in text and as data,
every citation of that heading under any of its names on the declared
surfaces, and each line of prose that holds the id the heading opens with
as a whole token where the check reads it. `--cited <page>`, a target with a path separator or a file's
suffix, or one that names a file or folder from the root, and no fragment,
lists every citation of the page and of anything in it: links, fields of
the Product Definition and lines of prose that hold an id it declares
where the check reads it, other than its declarations; of another file or a folder, every link to it, and a
fragment after one is an error, exit 2. The page is a path from the source
project, the name or end of the path of one page on a declared surface, or
a standard's name; `--cited <id>` lists each line of prose that holds the
id as a whole token, outside code, comments and generated regions, but its
declaration. Paths after the target narrow the
listing as they narrow the check. A target that does not exist, a page,
file or folder not there, named by its path from the source project, or a
heading, alias or id its page does not hold, lists the citations of it the
check reads, each dead, and exits 0. Where no citation the check reads
names it, it is an error, exit 2, never an empty list, unless the names
record lists it, as are a name that finds no page and an id nothing
declares or holds;
where the cited page is invalid, the listing says why and that it is
incomplete, and exits 2 (P3, P5).

The check's history is the names record, a generated record beside the
Product Definition, named as the definition with `.names.json` for `.json`,
which `stdo record-names --definition <definition> --write` writes and no
one edits: every heading anchor, alias and `id` or `name` attribute of each
page a declared surface reads, every id the pages declare, and, where the
store holds the basis, every name of a standard of the basis that a plain citation binds, under the
standard's name; and, for each page whose names it keeps, a digest under
each heading of the page's relative links as written, the evidence of where
they are written from, which the check does not read: a link edited since
leaves the record current. Without `--write` the command reports what it would
write. With `--write --receipt <page>` it also gives, for a page read at its place
that holds every name the record keeps of it, the page's move basis: one
value of the definition, the page and the record's digests of its links as
written, the same where the record is current, which `retarget
--from-record` takes; a page it cannot give one for is an error, exit 2,
with nothing written. A name the record lists that its page or standard no longer holds,
as after a basis moved to a release that renamed a cited heading without an alias,
and an id no page declares, each still cited outside a record, and a page no
declared surface reads now, such as one a mistyped path hides, are each a
dead citation at the record's line: a plain citation whose words carry such
a name binds it and is dead, a removed id keeps its shape known, and
`--cited` lists their citers. Where nothing outside a record cites it, such
a name or id leaves at the next write, listed, with no `--drop`: the name is
dropped; the id is withdrawn, as after its declaration or its page is
removed or its page becomes a superseded record, and never declared again.
A page no declared surface reads keeps its entry until `stdo retarget` moves
it or `--drop <page>` drops it. `--drop <page>#<anchor>`,
`--drop <standard>#<anchor>` and `--drop <id>` drop a name or id at once;
a drop of one still cited is refused with its citers, and nothing is written. A page that declares a withdrawn id
is reported, and the remedy is a new id; a citation of it is dead, and its
message names no command that would declare it. `--restore <id>` takes back
an id withdrawn by mistake, its declaration written back. A
whole record a merge leaves unreadable is repaired by the same command, which
keeps every name either side kept and every id either side withdrew. A
record cut short or of another shape is refused, with its restore from
version control; only `--rebuild-without-withdrawn` writes over it, listing
the withdrawals it forgets. A predicate needs the record current:
one absent, not written by the command, lacking a name the pages hold or
cite in the basis, or holding a name or id the command would drop or
withdraw makes the report invalid, naming the command, and, for one removed
by mistake, its line written back; or naming the restore of one that cannot
be read. A measure says so; a folder or a special file, such as a named
pipe, at the record's path makes the report invalid whatever the standing,
naming what stands there (P3, P5).

An alias names a place in its own page, so a move to another page is
repaired by `stdo retarget --definition <definition> <old> [<new>]
--write`, run after the text moves. The old place is a page, another file
or a folder, a page and heading, or an id whose heading moved; the new
place, a page, file or folder, keeps each fragment, or names a page and
heading; without it, each citation goes to the one other page that holds
its anchor now. It rewrites every citation of the old place the check
reads, in the form written, its path alone, and its fragment only where it
names a moved heading: a query, a title, angle brackets, escapes and
percent-encoding stay as written. It rewrites a link's label that opens
with the old page's name before a comma or is its file name, and, in the
moved page or section alone, each relative link, so that it names from the
new place what it named from the old: a link dead before the move keeps
naming the same missing target and stays reported. It re-bases an own link only where
the names record shows its heading's links as written at the old place
and the rewrite would not redirect a resolving link to another target.
A working link to a different place is kept only when the evidence
identifies its target as a file that moved with the text. A matching name,
heading or receipt alone cannot distinguish a move from a replacement.
A missing Markdown page unknown to the record cannot establish a joint
move. If the record already lists the new target, require the same nonempty
names for each old and new pair and a single current holder of each name.
Check the committed original when available. A link that already reads
as its committed target here must never be adjusted again to another
target, even if the committed target is now missing.
On a conflict, unresolved joint move or uncertain origin, hold the whole
plan and show both readings with page and line. For pages that cite one
another, recording the first move can remove an old name needed for the
second. Where possible, move one page, repair it with `retarget`, then
move the next. If the pages moved together and a repair holds, finish
by hand. Compare the originals and correct outgoing and incoming links
before updating the record. An unintended link to the page itself can
pass the check. Retire only paths confirmed gone, then check again.

Limit after a partial restore. If all evidence of an uncommitted link
edit is lost and its target deleted, an ordinary move can look identical.
The command follows the unique committed relationship in both cases.
Alongside rebased links, both preview and write state that lost
uncommitted intent cannot be recovered. Inspect the listed rewrites
before applying them. A hold writes nothing, exits 2 in
preview and write alike, and gives the links, citations and correction by
hand. An ordinary move needs no receipt or checkout history. An optional
`--from-record` must match the record's value for the old page even when
no re-base is planned. A match checks the record alone. It cannot decide a
target conflict or establish that the record was never restored.

Outside the moved text only citations of the moved place change. No rewrite
renames an anchor: in a heading's words, which its anchor is made from, a
link's label is kept as written and listed as kept, and a bare path, a path
in angle brackets, text written as a link and a plain form are listed as
not changed, each with the alias, or the heading's own move, that keeps the
heading's citers once the words are edited by hand. A folder's
move rewrites the links to the folder; a link into it is a dead citation
whose message names its own move. Each rewrite is read back first: one that
would change more than its path, or a plain citation whose words would bind
another heading, stops the command, and nothing is written. It drops from
the names record, written last, each name the moved text holds at the new place, and the old page,
unless a mention in a form the check does not read still names it: then it
keeps the page and lists the mention. It records each page those names went
to as the page stands and changes no other entry; it
lists each change. It writes nothing in a record, a
generated region, another Product's tree or the basis, lists those
citations as kept and each mention as not changed, and exits 1 while any is
not changed or the names record keeps or refuses a name the move left; a
citation kept in a record, or a label kept, does not change the exit.
Without `--write` it is a dry run, which lists what the write does: both
read one plan, made from the pages as its rewrites leave them before
anything is written. Each file is written whole or not at all; where a
write fails, each file replaced is restored, and the command exits 2,
listing each file restored, left rewritten or not written. A page the definition declares or locates moves with its fields;
where the new page holds no fragment the names record lists under the old,
a citation's path alone is rewritten and the fragment is listed beside the
change, which leaves the exit unchanged.
An old place it cannot read, a new place that does not exist, a new page
that no declared surface reads, and an id with a new name are errors,
exit 2. A citation by id needs no change (P3, P5).

#### Adoption and earlier releases

The report is a predicate, which fails on a breach, where
`constitution.stdo.adopted` of the Product Definition names
`reference-binding`. The shipped definition template records it, so a new
Product is held to the rule from its first page. Without it the report is a
measure: it states "measure: this Product has not recorded adoption of the
reference rule" in its text and as `standing` and `standing_reason` in its
data, and exits 0. The check reads no release version to decide this, and
no caller states it. An existing Product moves its basis, is measured,
repairs its breaches and reads its notes once under its own work item, and
then records its adoption; a move to another version line first sets
`constitution.stdo.selector` by hand, since `adopt` resolves within the
selector's line.

A heading a release renames keeps its earlier anchor as an alias, except a
numbered anchor of a release whose headings carried numbers, which is a
dead citation rewritten to the present anchor. Where the basis ships
`plugins/spec/references/HEADING_MAP.md`, a generated table from each
numbered heading of the method's earlier release, at every level of its
standards, frame pages and plugin pages, to the page, heading and anchor
that hold its section now, the check reads it: a numbered anchor is given
the place the map holds or told it holds none; a section number beside a
member is given the heading the line names after the number, wrapped or
not, where the member holds it, else the map's heading, and a number below
a mapped heading that heading and the fact that no heading carried the
number; a number beside no member is told so; and a link into a release of
the method, by its release address or the source repository, is given the
plain form with the present heading (P5, P6).

#### Forms the check reports

This part alone shows, in code, the forms the check reports and the domain
text it does not.

Breaches: an anchor such as `#9-evidence`, or `#notes-1` and the first
`#notes` where two headings say Notes, in a link, a path in angle brackets,
an HTML element's destination or a field, and `#9-evidence` in an alias; a
pointer such as `#/constitution/entrypoints/0` in the definition; a link
from the root such as `[the goals](/specification/GOALS.md)`; text written
as a link such as `[the notes](my notes.md)`; a name such as `notes.md` for
the file `Notes.md`; a plain
form such as `SPEC_METHOD, reference binding` or
`spec_method, design records`; a member such as `GLOSARY`; and an id such
as `REQ-LOAN-099` beside a declared `REQ-LOAN-001`, or `REQ-STOK-002`
beside `REQ-STOCK-002`, while `REQ-FOO-001`, of no declared form, is not
read as an id.

Notes: a section number beside a member the basis lists, such as
`SPEC_METHOD 9`, `EVALUATION 4.2` or `TICKETS, 4. Ticket rules`, or the
word section and its number before "of" and the member, wrapped or not; a
section number beside no listed member, or alone after a word
that cites it, such as `as described in 4.2` or `see 3.1`.

A bare path in prose such as `A.md#9-evidence` gives a numbered-anchor
note. Where two headings in `A.md` say Notes, so do `A.md#notes` and
`A.md#notes-1`. A lone fragment such as `#9-evidence` or `#notes-1`
in a sentence gives no such note.

Other notes include a name such as `larder-1.2.md` or the release
profile `stable-v1`, unless a schema fixes it; a line such as `GUIDE.md:12`
or `#L12`; a numbered
step, row, item, acceptance, law, condition or other part; an ordinal,
opening or closing word that names a part of a page or of an element, or a
thing by its place in a list, such as `the value listed first`; a part
named by its neighbour or direction, or a direction that alone stands for
what it cites; `the former` or `the latter` before a mark or a verb; a part
placed by another place, such as `the paragraph before`,
`the paragraph after its table` or `the table above the requirements`,
where no object, a pronoun, a part of a page, a name, a link or code
follows "before" or "after"; a part placed by what follows or precedes it,
such as `the requirement that follows`; a place by its distance, such as
`earlier in this page` or `the waiver later on`; a label after point, item,
clause or criterion that "of" places in the Product or a member, such as
`point (iii) of the safety page`, wrapped or not; a line range, such as
`L10-L20`; a version, the method's release and a value a binding place
holds among them, such as `Python 3.13` or `SQLite v3`,
or the Product's own name and a number, such as `Larder 2`;
and a heading of the same page named by its words alone in parentheses, such as `(Intake)`, or by an earlier name
its alias keeps, an unlinked citation, whose message gives the same-page
link.

Domain text, a number that names a thing outside the Product and the
method, is not reported. A numbered part, a section or line by the word, an
ordinal part and a version by the word version, revision, rev. or Release
are domain text where the sentence names an outside owner: "of" and a noun
of two words or more after them, such as
`clause 4.2 of the marina design standard`; the noun they qualify before
them, after an article or a preposition, such as `freezer row 2`; the
subject of a verb of having, such as `a recipe card lists step 1`; for a
version also a noun after a verb, such as
`holds insurance policy version 2`, or one set off by commas; and a step
counted earlier in its sentence, such as
`moors a vessel in two steps; in step 2`. The owner is the Product's or the
method's where it holds a link, code, a path, a name in capitals, the
Product's name or a heading's title, or a word for a part of a page, an
element kind, a procedure, a file or the method, such as
`step 3 of the allocation procedure`, and a version's also where it holds a
capitalised or hyphenated name or a word for a release, a package or a
tool; a lone noun after "of" may be the Product's own. The section sign, an
ordinal of an element kind, a version with `v`, two parts or "or later",
and a direction are never domain text, but a direction after a file or
folder, such as `the files below`, names no place in a page. A plural part
name with one number, such as `routes 169318`, names no part, and a JSON
string that is `v` and one number is a token unless its key names a
version.

"Above" or "below" after a named term or a predicate, such as
`the level is below minimum`, before its object, such as
`below the cutoff`, or after "or" or "and", such as `the minimum or above`,
names no place; but after a heading of the same page, or an earlier name its alias keeps, or the words one of its paragraphs
or list items opens with up to the first mark, it does: the page links its
own heading, such as `[Intake](#intake)`, and gives a lead-in an id, such
as `<a id="scope"></a>`. After the kind of a part or element that carries
an id, such as a table or a requirement, a direction or an ordinal cites
it.

A two-part number is a version only where a word places it: a leading
`v`, a series, a release word, "or later" or "or earlier", a release it
came with, a code name whose words say version, needed or required, such
as `GIT_NEEDED`, or a capitalised name before it, such as `SQLite 3.45`,
such as `macOS 14.5`; a sentence's first word, a part of a page, a measure, a
licence's name, such as `Apache License 2.0`, a currency's code, such as
`AUD 3.50`, and a following unit, such as `2.5 m`, place none. A number of
one part is a version after version, revision or rev., after `Release`
with a capital, such as `Release 2`, unless a measure follows or the word
opens a sentence before a word in small letters, as the verb does, such as `Release 2 moorings when the closure ends`;
after the method's name; after a lone `v`; before "or later" or "or earlier"; and after `-v` in a name. A
member's name in capitals with an underscore, or of five capitals or more,
before a number is a section number.

Two things only meaning tells apart from domain prose, and the check does
not decide them: an ordinal before a noun that names neither a part of a
page nor an element kind, such as `the third alert kind`, and prose that
names a section's subject without a citation form, such as `the Product
Terms section of PRODUCT`. An author cites such a thing by its id or by a
link to its heading, which the check resolves and a rename keeps (P3, P5).

## Bounded-context semantic resolution

This member owns this law in the semantic-resolution bounded context,
`urn:stdo:bounded-context:semantic-resolution`, under the selected complete
STDO basis. A glossary may index this identity and does not participate in
its declaration (P1, P6).

A term is a lexical label used in an occurrence, not a context-free concept
identity. A bounded context is an explicitly identified semantic scope in
which a governed vocabulary, concept set and relation set are jointly
interpretable under named authority. A concept reference is an exact,
resolvable reference to a meaning owned by an authority under a selected
basis; the reference locates that meaning and mints neither the meaning nor
its authority (P1, P3, P6).

A bounded context exists only when an owning authority declares its stable
identity, owner, selected basis and governed semantic scope. A consuming
member may define a concept inside that context only through an explicit
owner relation. A filename, heading, index row, glossary section, schema
value or bare URI cannot constitute the context (P6).

Every material term occurrence resolves under this semantic address (P1):

```text
(term, bounded-context identity, owning authority, selected basis, governed scope)
```

Equal spelling, capitalisation, shape, file location, directory nesting,
actor or implementation does not establish equal meaning, concept identity,
equivalence, inheritance or authority; different spelling does not prove
different meaning. Those relations follow only from the applicable semantic
address or from an explicit authorised relation (P1, P3). This applies the
Representation row of [FOUNDATIONS, Ontology](FOUNDATIONS.md#ontology) to
terms; the list names the representations a term takes in this member.

Resolution proceeds in this order (P1, P5):

1. identify the occurrence's governed scope and nearest explicit
   bounded-context declaration;
2. identify the exact selected basis and the authorities applicable to
   that context and scope;
3. collect the context-local definitions and the explicitly imported
   concept references admitted by those authorities and that basis;
4. apply every applicable owner-authorised override or disambiguation; and
5. admit the occurrence only when exactly one concept remains.

A document, section, schema field, operation or other owning surface may
declare a context for all subordinate occurrences, so uniquely resolved
prose need not repeat a qualifier on every term. A repository, directory,
filename, heading, glossary match, prompt, actor or nearby definition does
not declare a bounded context by accident (P1, P6).

Zero applicable concepts is unresolved meaning; more than one is ambiguous
meaning. Both fail closed at a material boundary: an agent, design, schema,
implementation, test, translation or reviewer must not select one by
familiarity, frequency, recency, nominal match or a context-free glossary
fallback (P5, P1). For an evaluation that depends on such an occurrence,
the definition, import or disambiguation that would select one concept is
a material relation its frame does not declare: the evaluation returns
`out_of_frame` and names that relation and its owner, or returns
`indeterminate` where the admissible evidence also cannot decide the
claim and so gives that ground too, and in either case names the ground,
as [FOUNDATIONS, Results](FOUNDATIONS.md#results), Out of frame or
indeterminate, states (P5, P1).

The glossary (the [GLOSSARY](GLOSSARY.md) member) is a non-deciding locator index. Each
record points to an exact source clause that declares the bounded context
and owns the indexed concept. The glossary defines neither and cannot
repair a missing declaration. An indexed concept applies only when the
semantic address selects its owning clause or the target context explicitly
imports it; appearance in the glossary creates no shared default (P6, P1).

A cross-context relation is explicit and owner-authorised. Its carrier
states (P1, P6, P4b):

- the exact source and target concept references and bounded-context
  identities;
- whether the relation imports unchanged meaning, disambiguates a use,
  translates directionally (a specialisation included) or establishes the
  stronger equivalence claim;
- its direction and any lawful inverse where material;
- the preserved meaning, changed meaning, loss and refusal conditions;
- the source and target semantic owners, without transferring either
  authority;
- the selected source and target bases, the governed scope and
  provenance; and
- its lifecycle and invalidation conditions.

The four relation kinds refine the rule of
[FOUNDATIONS, Imports between members](FOUNDATIONS.md#imports-between-members),
which owns what an import is, its direction, its loss and its lack of
authority, and states that a use that changes, narrows or loses the source
meaning is not an import. That rule is stated for members. Here it
applies between any two bounded contexts, with the context an owning
authority declares as source or target. A carrier's concept references,
bounded-context identities, direction and loss are the contents of an
import declaration under that rule; its semantic owners are authorities,
distinct from the owning clause to which a concept reference resolves.
Each kind reads in the owner's terms once (P1, P6):

| Kind | In the terms of [FOUNDATIONS, Imports between members](FOUNDATIONS.md#imports-between-members) |
|---|---|
| Semantic Import | an import, applied for its declared target scope; its unchanged meaning, direction, loss and lack of authority are those [FOUNDATIONS, Ontology](FOUNDATIONS.md#ontology) states |
| Semantic Translation | not an import, because it declares how meaning changes in one direction; its carrier states the coordinates an import declaration states (the concept, its owner, the source and target contexts and the direction) and declares the changed meaning and the loss. A specialisation is a translation |
| Semantic Equivalence | not an import: each concept keeps its own owner and context, and neither adopts the other's meaning. It requires the governing authorities to establish the claimed equality; neither identical spelling nor two opposing translations proves it automatically |
| Semantic Disambiguation | not an import: it selects one meaning for one scope and does not make competing concepts equal. Where the selected concept is owned in another bounded context, it enters that scope only by the import, translation or equivalence its carrier declares ([Local constitutional binding](#local-constitutional-binding)) |

No relation widens its source or target authority; for an import,
[FOUNDATIONS, Ontology](FOUNDATIONS.md#ontology) states this, and for the other three kinds this section
does (P1, P6). These four kinds are related to the typed relations that
AC-012, [AXIOMATIC_CALCULUS, Fundamental laws](AXIOMATIC_CALCULUS.md#fundamental-laws), names. The reading of each kind in the
owner's terms is stated here. Purpose and material relation: an
import has one definition, so a translation, equivalence or
disambiguation cannot pass as an import that adopts meaning unchanged
(P1, P6).

A specialisation is a directional translation whose target preserves the
declared source meaning while narrowing its admissible instances or adding
target-context constraints. It identifies the exact target concept, the
preserved and narrowed meaning, the excluded source instances, and the
absence or law of any inverse. Calling a term a specialisation without
those coordinates establishes nothing (P1, P3).

## Local constitutional binding

A local axiom, override or disambiguation gains no authority from its file
category or from being listed in the overlay. Every local entry names (P6):

- the URI carrying the local decision;
- the existing Product, requirement, accepted-design or other lawful
  authority that owns it;
- the clause or ambiguity it overrides or resolves, where applicable; and
- the exact scope to which it applies.

An override of a clause of the method names the basis in its `basis`,
`#/constitution/stdo/basis`, and each overridden clause by its path
relative to the basis, as an entrypoint does, never by a release's address
(P3).

Each `local_constitution.disambiguations` binding additionally names (P1,
P3):

- `term`: the exact lexical label being resolved;
- `context`: the bounded-context identity in which the resolution applies;
- `disambiguates`: the complete material candidate concept or clause
  references;
- `resolves_to`: the exact selected concept reference, which is one member
  of `disambiguates`;
- `basis`: every selected semantic basis needed to interpret the
  candidates and the resolution; and
- `uri`, `authority` and `applies_to`: the owning resolution carrier, the
  lawful authority and the exact governed scope.

The referenced `uri` owns the resolution. When the candidates cross bounded
contexts, that carrier also declares the complete import, translation or
equivalence relation [Bounded-context semantic resolution](#bounded-context-semantic-resolution) requires. The overlay metadata makes the relation
discoverable and checkable; it neither restates the source-owned meanings
nor mints the decision (P6).

An empty local array explicitly declares that no local entry of that kind
is bound for the product. Omission is not an equivalent declaration (P6,
P4b).

## Collective reference-frame basis

A Project Reference-Frame Basis is the Product-owned accepted declaration
of the shared frame set through which finite actors collectively engage one
governed Product scope or outcome (P0, P6). It binds:

```text
Project Reference-Frame Basis
  = exact reference-frame law and optional profile basis
  + admitting authorities and governed scopes
  + frame declarations and evaluation inventory
  + actor-binding rules and capability envelopes
  + semantic, evaluation, operation and decision grants
  + result, conjunction, translation and coverage relations
  + lifecycle activation triggers and invalidation law
```

[REFERENCE_FRAME](REFERENCE_FRAME.md) supplies frame principles only, and
[REFERENCE_FRAME, Frame-set declaration](REFERENCE_FRAME.md#frame-set-declaration) the shape of a frame-set declaration; a profile member (the
Executive baseline, tier 3) supplies one optional profile only. Neither
selects, adopts or owns a Product binding. The adopting Product's existing
authority owns the concrete declaration and every grant it contains (P6).

`reference_frame_bases` is the non-empty locator set for the accepted
frame bases through which finite actors collectively engage the governed
Product and its work. Each entry names (P6, P3):

- the URI carrying one accepted frame-basis declaration;
- every existing Goals, Product, requirement, accepted-design or other
  lawful authority that admits the declaration; and
- the exact Product, bounded context, build tenant, outcome or other
  governed scope to which it applies.

The referenced declaration owns the selected frame set, the method or
profile basis, the governed outcome, the actor-binding rules, the
capability envelopes, the grant requirements, the triggers, the coverage,
the result relations and the invalidation law. It may adopt an available
profile or define a project configuration. The JSON entry locates that
declaration and its authority relation; it does not contain the binding,
adopt the profile, restate the frames or create frame-set authority (P6).

Profile availability, Product adoption and execution-scoped activation are
three distinct relations. Inclusion in a selected method cut makes a
profile available; only Product authority may adopt it; only an exact
authorised work instruction may activate one bound frame for an actor and
subject (P6, P3).

The collective basis and an actor activation are distinct. An Agent Frame
Activation is the execution-scoped binding of one agent to an applicable
frame declaration or active configuration, an exact evaluation, subject,
basis, evidence boundary and capability envelope; what the agent receives
is the activation packet of [REFERENCE_FRAME, The activation packet](REFERENCE_FRAME.md#the-activation-packet), and the step it performs
is [ACTIVATION, The step](ACTIVATION.md#the-step). The Product Definition records the durable shared basis;
a ticket or other authorised work instruction carries the activation
packet. An Agent Frame Activation does not mutate the overlay, and the overlay
registers no agents, assigns no permanent frames and persists no temporary
active frame configuration (P3, P0).

Frames and actors keep separate identities. Several agents may activate
overlapping subsets of one frame set; one agent may activate different
frames over time. Neither an actor name nor a broad frame grants semantic,
operation, review, acceptance or disposition authority beyond the cited
owners and the exact activation (P6, P3).

The Project Reference-Frame Basis also records the Product-role map when
the governed outcome crosses a chain of Products. The map keeps mutable
source projects, Product Definitions, candidate checkpoints, release cuts,
released Products, installs, artifacts and dependent Products as distinct
identities ([SPEC_METHOD, Lineage and release](SPEC_METHOD.md#lineage-and-release)), and records each development product as a
role binding over its exact underlying install identity. Every directed
Product-composition edge names its source and target roles, governing
authority and contracts, lifecycle, evidence boundary, refusal and
invalidation conditions. Common actors, repositories, files,
implementations, outputs or tool access create no composition or identity
relation (P3, P6). The recursive capability, authority and context bindings
of [Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition) apply equally to
peer Products and enclosing/constituent outcomes; the Product-role map
retains those separate uses rather than flattening their grants.

An accepted Project Reference-Frame Basis may be expressed entirely as
source-linked prose. The starter at
`templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md` projects this binding
law into one copyable shape. The template is not authority, and no schema,
axiomatic representation, prompt framework or runtime frame engine is
needed to use the method. An adopting Product replaces every placeholder
with its own exact identities, owners, scopes, sources, grants, results and
invalidation conditions, then admits that completed declaration under
existing authority (P2, P6).

A Product, domain or runtime carrier also named `Frame` is not included by
nominal match. It stays governed by its bound WHAT and HOW and may be the
subject or a coordinate of an evaluation frame. It enters the collective
frame set only through an explicit frame declaration with the required
evaluation and authority relations (P1, P3).

## WHAT, HOW and work carriers

This member owns the build-tenancy bounded context,
`urn:stdo:bounded-context:build-tenancy`, under the selected complete STDO
basis. These concepts of the context are owned in other members, each by
an explicit owner relation ([Bounded-context semantic resolution](#bounded-context-semantic-resolution)) (P1, P3):

- the build tenant, the relation by which one constitutional product WHAT
  is realised by one or more independent project-owned HOW tenants, and
  each tenant's build-tenant binding:
  [SPEC_METHOD, Build-tenant binding](SPEC_METHOD.md#build-tenant-binding), its terms and
  its rule Realisations of one WHAT;
- the multi-build-tenant work-item relation:
  [TICKETS, Multi-build-tenant independence](TICKETS.md#multi-build-tenant-independence).

In this context build tenancy is that one-or-more relation; one tenant is
its singleton case, and multi-build-tenancy begins when the same WHAT has
more than one independent realisation (P3, P2).

`what.intent`, `what.product` and `what.specification` locate the current
constitutional WHAT. Intent and Product each have one canonical entrypoint;
specification may cite more than one requirement or specification surface
(P3). The optional `what.dependencies` locates the pages, or sections by
fragment, that bind the exact versions of the third-party tools and
libraries the Product depends on ([Reference check](#reference-check)).

The Tenant Registry is the canonical `how.build_tenants` collection for the
product's independent HOW realisations. Each entry has stable identity and
locates its root, design and implementation surfaces, and may locate its
check fixtures ([Reference check](#reference-check)); the tenant's
binding, which those surfaces declare, is governed by [SPEC_METHOD, Build-tenant binding](SPEC_METHOD.md#build-tenant-binding).
The Common Build-Tenant Surface is the realisation law bound by `how.common` and
explicitly adopted across more than one tenant. A separate
`TENANT_REGISTRY.md` may remain as a human-readable companion or generated
projection and cannot become a second tenant-identity or location
authority (P3, P6).

`ticketing.goals` locates the current work-wave carrier.
`ticketing.tickets` locates the durable ticket root and the minimum
backlog, active and completed lanes. `ticketing.comments` locates the
commentary root. `ticketing.sprints` optionally locates bounded
execution-batch manifests. These bindings may resolve to directories,
repository resources, tracker collections, API endpoints or product-scoped
queries. Goals own the bounded work wave, ticket state stays ticket
authority, and comments stay non-authoritative commentary (P6, P3). Which
carrier a given work item takes is [SPEC_METHOD, Change management](SPEC_METHOD.md#change-management) and the [TICKETS](TICKETS.md) member;
this section binds where each carrier kind lives.

## Recursive discovery and explicit composition

Tools discover `stdo_*.json` recursively within the selected workspace
boundary: definitions at the workspace root and definitions at arbitrarily
deep nested project roots (P3).

For a requested Product scope exactly one applicable definition is
selected; zero or several unresolved definitions fail closed, and a
symlinked definition is refused (P6, P5).

Directory nesting creates no implicit inheritance, ownership, composition
or constitutional override. Parent and child definitions stay independent
until `composition` explicitly relates them. Each composition entry records
(P6, P3):

- `product_definition`: the current locator for the target definition;
- `target_definition_id`: the stable identity expected from the target's
  `product.definition_id`;
- `relation`: the authority defining the directed composition kind, the
  source and target roles, owner, scope, lifecycle and invalidation
  conditions; and
- `contracts`: one or more exact interface, capability, identity,
  lifecycle, data, evidence or other governing contract references
  consumed by that relation.

Resolution verifies both the locator and the expected identity. Moving a
definition requires a locator update and does not change its identity.
Replacing the content at the same locator with another definition identity
fails closed. When an edge binds exact immutable Product or release
versions, the cited relation and contracts also carry and verify those
identities; the mutable definition identity cannot substitute for them
(P3, P5).

A conforming discovered set satisfies all of the following (P3, P6, P1):

- every definition validates against its selected released schema;
- every required URI and fragment resolves under the declared workspace
  and resolver boundary;
- every `product.definition_id` is unique;
- every build-tenant identity is unique within its overlay;
- every governed scope has a resolvable applicable reference-frame basis,
  and overlapping basis bindings are reconciled by their cited authority;
- every local disambiguation binds one exact term, target context,
  complete material candidate set, selected concept, authority, basis and
  scope; `resolves_to` is a member of `disambiguates`; and its referenced
  resolution carrier is congruent with those bindings;
- every material cross-context term seam resolves through an explicit
  import, disambiguation, translation or equivalence relation rather than
  nominal match;
- every composition target resolves to another product definition whose
  `product.definition_id` equals `target_definition_id`, and every
  relation and non-empty contract set resolves; and
- no two carriers claim authority for the same Product, tenant, ticket
  state or constitutional relation.

Portable Draft 2020-12 JSON Schema validation establishes structural shape.
The schema's `uri` and `uri-reference` formats are annotations unless the
declared validator implements format assertion. Conformance therefore
performs an explicit RFC 3986 URI and URI-reference syntax check with an
assertion-capable validator, followed separately by resolution, fragment
existence, selected-release identity, uniqueness across files,
constitutional sufficiency, semantic-resolution and cross-context-relation
completeness, and authority-congruence checks. The structural subset and
the semantic subset of these checks are distinct claims ([EVALUATION, Separation](EVALUATION.md#separation);
P1, P6).

### Product composition contract

This section's clauses apply the shared authority, identity, context,
preservation and change laws to Product composition. They define no second
admission or result algebra. A Product may consume, coordinate or assess
another Product through its declared relation; these roles are neither a closed
nor disjoint kind taxonomy, and none confers authority (P6, P3).

[The contract template](templates/PRODUCT_COMPOSITION_CONTRACT_TEMPLATE.md)
projects these coordinates; [the recursive example](examples/PRODUCT_COMPOSITION.md)
works them through a shared leaf and an independently enterable composite.
[CONFORMANCE](CONFORMANCE.md#product-composition-discriminators) names their
positive and adverse discriminators. These artifacts apply this owner (P1, P6).

### PC-01 — Recursive Product boundaries

A Product identifies one coherent WHAT and its owning authority. Alternative
realizations of that WHAT are build tenants. A decomposition into Products names
which distinct outcomes and authorities each constituent owns, and which outer
outcome the composition owns.

Under the identity and ownership laws (P3, P6), within a declared decomposition scope, a leaf has no further constituent Product
boundary exposed by that decomposition. It may contain modules and declared
external dependencies. A composite relates two or more constituent capabilities
or an outer capability to its constituent capability; its own capability may in
turn be consumed as a constituent. The same definition, contract and authority
laws apply at every depth. Shared constituents keep one identity and their
separately bound uses; a hierarchy view may show several references to one leaf.

Decomposition, capability/data dependency, inspection permission, authority and
work prerequisites are distinct relations. A directory tree establishes none of
them. A named composition view states its root, participating identities,
selected boundaries and relation kinds rather than treating all reachable edges
as one hierarchy.

### PC-02 — Independent entry and the integrated outcome

A Product offered as a standalone constituent must be enterable through its own
Product Definition and a Product-authorized applicable frame basis, with the
dependency closure and capabilities its contract declares. Entry must not require
an enclosing composition's activation unless that enclosing capability is itself
an explicit prerequisite. Such a prerequisite is disclosed as a limit on the
standalone claim. Shared or externally located frame documents are permitted
where adoption, scope and availability are established; file ownership alone is
not the deciding test.

Standalone does not imply dependency-free, separately deployable or able to
supply every host itself. The claim names which construction, evaluation or use
can be performed independently and its required inputs. The composition owner
separately establishes interface compatibility, material joins and its complete
outcome. Successful constituent checks do not establish that outer predicate.

### PC-03 — The edge's contract and authority record

For each directed relation, the `relation` authority and referenced `contracts`
state, directly or by exact reference:

1. Source and target Product identities and roles; the consumed capability,
   outcome, purpose, selected basis and currentness policy.
2. The existing owners and grants for each material operation: acquisition,
   disclosure, use, execution, mutation, assessment and disposition. A kind or
   role label records no grant by itself.
3. Admissible inputs and exports; material assumptions, effects, failures,
   obligations and evidence; restrictions on implementation material and derived
   information where applicable.
4. The acting principals or binding rule, task/phase scope, permitted delegation,
   return consumer, stop/refusal conditions and revocation/invalidation route.

These coordinates may be supplied by source-linked prose. The relation locates
and constrains lawfully granted authority; it cannot manufacture the target's
permission or the source's admission. Missing material authority or an unresolved
conflict withholds the dependent action. The execution-scoped activation remains
the place where a particular actor, input, effect and return are bound.

### PC-04 — Recursive authority and information eligibility

A permitted A → B use does not entail A's access to B's dependencies. Neither
A → B plus B → C nor two routes to a shared leaf imply a union of their grants.
Each onward acquisition, disclosure or delegated effect needs authority for that
actor, purpose and path, including any permitted onward use of returned material.
Existing delegation may authorize a chain explicitly; its scope cannot expand
silently at a recursive step.

A provider may encapsulate internal dependencies behind an adequate contract.
Consumers need not flatten every implementation dependency into a direct edge.
Where an outer claim materially relies on a far-side contract, assumption,
evidence item or acquisition, that reliance and its applicable authority must be
preserved through the boundary. Unknown impact is not evidence of encapsulation.

Durable Product consumption and bounded authorized inspection are different
relations. A Reviewer or diagnostic Worker may inspect a larger causal cone under
an explicit access grant without thereby adopting those internals as a runtime
dependency or gaining a write grant. If findings become a continuing construction
constraint or dependency, their producer, applicability and governing relation
must be retained.

### PC-05 — Context construction and clean-room conditions

An actor's selected context must satisfy both permission and adequacy for its
engagement. Permission covers the source information and permitted derivations,
not only paths or filenames. The boundary identifies eligible source classes,
exports and tool outputs, material provenance, intended use, later acquisitions
and the effect of prior exposure. An allowed file location or a fresh summary
does not sanitize prohibited information.

A target owner may authorize an export, but clean-room eligibility additionally
requires that the engagement's information policy admits that export and its
provenance. The actual delivered/acquired material must be recorded to the extent
required by the claim. An uncertain or prohibited exposure follows the declared
hold/re-entry rule; it cannot be repaired by deleting its receipt or relabeling
the same actor fresh. Prior actor knowledge and external acquisition channels are
part of the declared limits.

Adequacy retains the distinctions required for the task's decisions and
continuations, including unresolved obligations, result standing, currentness and
authority. If the permitted material is insufficient, acquire an authorized
extension, narrow the task with the owner, use a suitable actor or return the
unresolved outcome. Permission is not evidence of sufficiency, and a budget is
not permission to omit a deciding condition. This applies [FOUNDATIONS Observation sufficiency](FOUNDATIONS.md#assurance-relations)
and its scoped preservation law; it supplies no general optimal context selector (P1, P2, P6).

### PC-06 — Readiness, cycles and replacement

Work selects a dependency-ready frontier at the required subjects and revisions.
A cycle in declared Product relationships need not be a cycle in the selected
work. A cycle of current prerequisite claims requires an executable resolution:
for example an admitted prior revision, explicit seed, staged contract or bounded
iteration with its continuation/stop conditions. Naming a lead alone does not
supply a missing prerequisite or establish convergence.

Replacing a constituent or refining it into further Products preserves the
consumer's material contract: meaning, preconditions, effects, failures,
authority, lifecycle, evidence and subsequent obligations. A semantic change
requires an authorized successor relation and affected reassessment. The [ACTIVATION refinement contract](ACTIVATION.md#refinement) governs this
preservation. Matching signatures, labels or a sample output is insufficient (P4a, P6). New capabilities may be
added without silently widening existing consumers' duties or grants.

### PC-07 — Change, evidence and reliance

Each cross-boundary use binds the actual selected sources and material execution
basis, including uncommitted bytes where relevant. A moving selection identifies
how advancement is detected and which reliance must be reassessed. Git is one
possible carrier, not a mandatory identity system.

Changes and new counterexamples propagate through material assertion, execution
and evidence-use dependencies under [FOUNDATIONS Change impact and evidence reuse](FOUNDATIONS.md#change-impact-and-evidence-reuse). Historical
evidence remains about its original subject. Reuse on a changed subject needs an
established applicability or preservation relation; rereading alone does not
establish it. A new release does not invalidate a still-selected older release,
and a changed hash alone establishes neither semantic incompatibility nor
continued validity. Unknown impact holds the dependent assurance or widens
assessment; it does not require unrelated work to restart.

## Semantic-resolution conformance cases

Conformance covers both uniquely resolved use and material collision. At
minimum it establishes these cases under an exact selected basis (P1, P6):

| Term | Candidate contexts | Required result without an explicit cross-context relation |
|---|---|---|
| `Frame` | the reference-frame-evaluation context ([REFERENCE_FRAME, The frame as the engagement unit](REFERENCE_FRAME.md#the-frame-as-the-engagement-unit)) and a consumer-owned runtime carrier | remain distinct; nominal match cannot enrol the runtime carrier as an evaluation frame |
| `Owner` | a generic specialist evaluation family and a semantic or decision authority owner | remain distinct; the evaluation family acquires no owner authority |
| `Product` | an immutable released Product and a mutable Product Definition | remain distinct and select only through the occurrence's declared context |
| `Tenant` | an STDO build realisation and hosted, customer, account, runtime or data tenancy | remain distinct; build tenancy supplies no default for the other contexts |
| `User` | a Product role, human person, identity principal, account, actor, operator or data subject | unresolved until downstream authority defines or explicitly relates the applicable meanings |

A positive local case declares one context and resolves exactly one
concept. A positive cross-context case supplies the complete authorised
relation. Negative cases cover zero candidates, multiple candidates after
disambiguation, a selected concept outside the candidate set, a
context-free glossary fallback, incomplete relation coordinates, authority
or basis mismatch, undeclared loss and invalidated relations. Correct
downstream behaviour produced through a guessed meaning does not pass
semantic conformance (P6, P1). [CONFORMANCE](CONFORMANCE.md) may index
these cases; it does not redefine them.

## One constitutional surface and version boundary

STDO-SURFACE-001. The shared methodology is modular in authorship and
singular in authority. Each law has one owning member; other members
consume it by reference. The members become operative only as one complete
released version of the method (P6, P3).

A released cut identifies its exact member set, member digests, review
basis, human acceptance and immutable identity. Compressions, templates,
comments, candidate work, installed copies and mutable source are derived,
evidential or authoring surfaces. They cannot become a selectable partial
constitution and cannot reinterpret the owning members (P3, P6).

Within their declared scope, derived instructions preserve the owning
clauses' applicability, obligations, permissions, exclusions, decision
owners and invalidators. A projected prohibition cannot lose its condition
or its lawful alternative, even when every source digest is correct. A
summary, bootstrap or index cannot require a stricter or weaker relation by
compression. Its references are resolvable within the declared actor's
access; otherwise the required meaning is supplied directly (P4b, P1;
[FOUNDATIONS, Algebra](FOUNDATIONS.md#algebra), reference versus body).

Staleness binding. What a derived surface is, when it is stale, and
what an actor uses in its place are
[ACTIVATION, Staleness of derived surfaces](ACTIVATION.md#staleness-of-derived-surfaces);
which questions a derived surface decides on its own is [ACTIVATION, Context construction under an envelope](ACTIVATION.md#context-construction-under-an-envelope),
Standalone scope. This member refines that law for the derived surfaces
a released cut or an installation carries, among them compressions,
templates, bootstraps, indexes, projected frames and the frame
declarations under `frames/`. Each carries the path and digest of each
deciding source it was derived from, and of each index it watches
([GLOSSARY, Locator law](GLOSSARY.md#locator-law)); a frame declaration carries, in the manifest
`frames/FRAME_INPUTS.json`, the path and section digest of each section
it routes to or binds. A
change to any of those digests is the source change that makes it stale
under that law, as is a route or bind that no longer resolves, and it
must be regenerated or explicitly re-accepted before an installation
treats it as current. What a matching digest establishes is stated in this section and in
([EVALUATION, Qualification of frames and of the method](EVALUATION.md#qualification-of-frames-and-of-the-method)). The raw owning members of the same
selected cut remain the deciding authority: a question that a stale or
insufficient carrier cannot decide is decided from them, as
[ACTIVATION, Context construction under an envelope](ACTIVATION.md#context-construction-under-an-envelope)
states (P3, P5, P6).

The method owns normative construction algebra, authority relations,
abstract state and transition laws, admissibility conditions, necessary
causal order and evidence invariants. Consumers own concrete Product
realisation: instantiated types and schemas, files, tools, runtime and
orchestration machinery, tests and executable conformance implementation.
A concrete form is method law only when the method explicitly accepts it
as an interoperability boundary, as [Overlay and layout independence](#overlay-and-layout-independence) does for the definition schema and
template (P2, P6).

A shared-method amendment cannot create an executable tool, workflow
engine, runtime, assurance system or consumer realisation as STDO Product
scope without separate explicit human authorisation. An agent recording a
ruling cannot widen its subject, implication, authority or change class
(P6).

Only a released method version is publication authority. Mutable method
source may author a future cut; it must not silently govern a consumer
(P6, P3).

## Bootstrap

Every product defined under this method begins from
`templates/PRODUCT_DEFINITION_TEMPLATE.json`, copied to the product's
definition root as `stdo_default.json` for a singleton default project or
as `stdo_<label>.json` for a named product definition. An existing project
fills the URI bindings over its current layout; adoption requires no
moving, renaming or duplicating of existing authority or realisation
surfaces (P2, P3).

The default scaffold binds:

- a shared versioned STDO store, addressed through the exact
  `constitution.stdo.basis`, as the installed distribution of the selected
  process constitution;
- `specification/GOALS.md` as current work-wave orientation;
- `specification/INTENT.md` as domain direction;
- `specification/PRODUCT.md` as the current product-definition surface;
- `specification/requirements/` as the live requirement surface;
- `build_tenants/` as the root for shared and tenant-local realisation
  surfaces; and
- `.ai-workspace/` as the sprint, ticket and comment carrier root.

These are template defaults, not universal path law; the definition's URI
bindings select the actual project carriers (P2).

The authority split is (P6, P3):

- mutable methodology authoring lives in the method's own source workspace
  (the standards of its source project) and governs only a future
  candidate cut;
- released methodology authority is the exact immutable STDO version
  selected by the consumer;
- installed methodology distribution lives in the toolchain manager's
  shared versioned store by default and matches the basis URI and manifest
  digest;
- project-owned constitutional surfaces live at the definition's `what`
  bindings; and
- project-owned realisation and work surfaces live at its `how` and
  `ticketing` bindings.

A project creates no competing local methodology root, such as a default
`specification/standards/`, and binds no mutable or partial method source
as if it were the selected immutable release (P6).

Method authority is singular: the selected immutable STDO release
authority, projected into the installed distribution located by the
overlay; and the project constitutional authority at the definition's
bound WHAT surfaces (P6). When editing or repricing methodology, the
mutable source path is authoring authority for the candidate being
constructed; it is not operative consumer law before release and explicit
selection (P3, P6). When operating inside a governed workspace, the
resolved installed basis is the operative distribution of the selected
immutable release until the consumer explicitly adopts another cut. A
project-local exact copy stays lawful when explicitly bound and verified;
it is not the default, and file proximity cannot select it (P6, P3).

The corresponding default folder shape is:

```text
stdo_default.json

specification/
├── GOALS.md
├── INTENT.md
├── PRODUCT.md
└── requirements/
    └── *.md

build_tenants/
├── common/
└── default/

.ai-workspace/
├── sprints/
├── tickets/
│   ├── backlog/
│   ├── active/
│   └── completed/
└── comments/
```

This is a starter topology, not a conformance requirement. A monorepo may
place several `stdo_<label>.json` definitions at one root and bind each to
a different WHAT. A hierarchical repository may place one or more
definitions at any nested project root. Recursive discovery ([Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition)) finds both
shapes; explicit composition, never directory nesting, relates their
products (P3, P2).

A project need not start with a complete `requirements/` tree on day zero.
Requirements may be sourced from any legitimate constitutional input
regardless of its path, including `GOALS.md`, `INTENT.md`, `PRODUCT.md`,
existing requirement documents, imported standards or policy material,
prior project versions, and migration or repricing source material. Most
projects begin by deriving `INTENT.md` from `GOALS.md`, then `PRODUCT.md`
from `INTENT.md`, then the first requirement surface from the product
definition; that is the usual starting point, not the only lawful source
(P2).

The bootstrap sequence is (P3, P6, P2):

1. BS-1: Install the STDO toolchain manager once, resolve the applicable release-profile
   discovery route ([Shared installed release basis and toolchain manager](#shared-installed-release-basis-and-toolchain-manager)), and explicitly select one immutable release cut.
2. BS-2: Install that complete cut in the shared release store and retain its
   deterministic installed-manifest digest.
3. BS-3: Copy `PRODUCT_DEFINITION_TEMPLATE.json` from that exact cut to the
   product definition root as `stdo_default.json` or `stdo_<label>.json`.
4. BS-4: Assign the stable `product.definition_id` for the mutable WHAT
   definition line, its source-project locator and its bounded-context
   declaration; keep it distinct from every immutable Product and release
   identity.
5. BS-5: Bind `constitution.stdo.source`, its non-operative selector, the exact
   basis URI and manifest digest, every additional constitutional
   authority and the relevant basis-qualified entrypoints; confirm that
   the set collectively defines axioms, ontology, epistemology, taxonomy
   and semantics for the governed scope ([Constitutional-set sufficiency](#constitutional-set-sufficiency)).
6. BS-6: Bind the agent bootstrap entrypoint and portable targets relative to
   the resolved `product.source_project`, then let the manager preflight
   every target and install or refresh only their marker-bounded
   discovery blocks.
7. BS-7: Bind, or explicitly empty, the local axiom, override and
   disambiguation collections ([Local constitutional binding](#local-constitutional-binding)).
8. BS-8: Bind at least one accepted collective reference-frame basis, its
   admitting authorities and its exact governed scope ([Collective reference-frame basis](#collective-reference-frame-basis)).
9. BS-9: Write or confirm the current Goals carrier, run the goals to intent to
   product steps, and bind the resulting Intent and Product entrypoints.
10. BS-10: Gather, derive, classify and bind the live specification or
    requirement surfaces without creating a co-equal rival.
11. BS-11: Bind at least one build tenant, including its root, design and
    implementation surfaces, and bind any shared realisation law ([WHAT, HOW and work carriers](#what-how-and-work-carriers)).
12. BS-12: Bind the Goals carrier, the ticket lanes, the comments root and the
    optional sprint root.
13. BS-13: Bind every known product-composition edge explicitly, including its
    target definition identity, relation authority and non-empty contract
    set ([Recursive discovery and explicit composition](#recursive-discovery-and-explicit-composition)). Bind the standalone/composed outcome, material recursive
    reliance and each actor's information boundary under PC-01–PC-07;
    separate authorized inspection from durable consumption.
14. BS-14: Validate the JSON shape, assert URI and URI-reference syntax,
    synchronise and verify the exact installed basis, then resolve every
    URI and perform the cross-definition identity, composition,
    constitutional-sufficiency and authority-congruence checks. Mechanical
    resolution alone establishes neither the grants nor context adequacy
    of an admitted activation; unresolved material conditions remain open.

Once a bound requirement set is the live constitutional surface, no rival
monolithic requirements document should remain co-equal authority with it. This
keeps requirement truth structurally clear, derivable and non-monolithic
without prescribing its folder (P6, P2).
