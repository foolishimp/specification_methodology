# PROFILES

Tier 3. Owns the boundary between the core and the profiles, the
declared-binding rule and the import rule that every profile applies
([The boundary](#the-boundary)), and indexes the profiles ([Graph execution](#graph-execution), [Software design](#software-design), [UX](#ux), [World model](#world-model) and [Engagement baseline](#engagement-baseline)). A profile is a domain or
operational specialisation of the method; the members of tiers 1 and 2
are the core.

## The boundary

The core prescribes no concrete runtime, carrier or executor. Terms owned outside
the core, by a profile or a realisation, never enter tier 1 or 2: graph, edge, vector, ledger, event
log, Markov overlay, screen, entity cut, and the design
profile's IACS and Prime. The traversal record and the functor kinds F_D,
F_P and F_H are tier-1 calculus terms owned by [AXIOMATIC_CALCULUS, Traversals and functor kinds](AXIOMATIC_CALCULUS.md#traversals-and-functor-kinds), and
"module" is a generic term under [ASSURANCE](ASSURANCE.md); neither is
restricted here. A profile may bind a core mechanism to one of these;
the binding is declared in the profile with its direction, preserved
meaning, narrowed scope and invalidation. In this member "binding" means
that declared binding of a core mechanism; a Product's adoption binding is
[PRODUCT_DEFINITION, Collective reference-frame basis](PRODUCT_DEFINITION.md#collective-reference-frame-basis)'s,
and a carrier binding to a typed contract is [UX, Carrier binding](UX.md#carrier-binding)'s;
the three are not interchanged (P0 boundary, P1). Concrete applications
of the declared-binding rule are ODD's exact-edition F_D import and
specialisations of F_P and F_H, which
[ODD, Probabilistic compute](ODD.md#probabilistic-compute) owns in the
graph-native context.

Import rule. A profile imports the generic families of tiers 1 and 2 that
its rules rest on, and owns only its own bindings: the terms and choices
it adds for its domain or operation, among them the declared bindings
above (P1, P6). It imports each concept it uses from a member of tiers 1
and 2 under
[FOUNDATIONS, Imports between members](FOUNDATIONS.md#imports-between-members),
which states what an import is, and restates none of that member's rules.
Its family table, in the format of
[FOUNDATIONS, Foundation to law](FOUNDATIONS.md#foundation-to-law),
names each imported family by its ID and the section that holds its table,
in the premise column; the profile's rules rest on that family's
consequences, with the standing [FOUNDATIONS, Commitments](FOUNDATIONS.md#commitments) gives them, and the
family's rules and choices keep their owners. A profile that refines
another profile declares the refinement in its lead; the refined profile
keeps its rules, and the refining profile owns only what it adds (P1, P6).
Purpose and material relation:
each profile table cites the families it rests on without restating them,
so no generic rule gains a second owner in a profile and no choice a
profile adds is presented as following from the foundations (P6, P1).

The core and every profile are self-contained normative parts of STDO.
They define capabilities, roles and contracts in this method's own terms;
they do not name products built using STDO as method concepts or rely on
those products' source, specifications or behaviour to supply a rule's
meaning. The restriction applies to all three tiers. Concrete implementation
selection and bindings belong to the consuming Product (P1, P6).

A worked application, a hello world or a data mapper is an external test
subject. Its particulars and evidence may test conformance in a separate,
explicitly scoped record; they supply no normative method definitions or
functionality by precedent.

## Graph execution

Graph execution is two tier-3 members, indexed here; each states its
law in full and declares its bindings under [The boundary](#the-boundary) (P0 boundary, P1):

| Member | Binds or adds |
|---|---|
| [ODD](ODD.md) | the bounded step of FOUNDATIONS P0 to one vector or edge traversal and common F_D through an exact-edition import with separate operation profiles, and graph-native F_P and F_H as declared specialisations of [SPEC_METHOD, Ambiguity governance and lifecycle](SPEC_METHOD.md#ambiguity-governance-and-lifecycle) ([ODD, Probabilistic compute](ODD.md#probabilistic-compute)); the refinement of [ACTIVATION, Totality and refinement](ACTIVATION.md#totality-and-refinement) to graph functions, with the cumulative environment law of [ODD, Cumulative environment law is mandatory](ODD.md#cumulative-environment-law-is-mandatory) declared as its specialised contract for carrying earlier outputs ([ODD, Graph functions](ODD.md#graph-functions), [ODD, Cumulative environment law is mandatory](ODD.md#cumulative-environment-law-is-mandatory)) |
| [TRAVERSAL_OCCURRENCE](TRAVERSAL_OCCURRENCE.md) | an optional closed model-family signature over one exact `a_c` basis of AXIOMATIC_CALCULUS for immutable occurrence histories over a mutable subject, with OP-001 to OP-007 |

The ownership split of graph execution (runtime, product, service layers)
is [ODD, What an ODD product is](ODD.md#what-an-odd-product-is); the worker's internal
solution strategy stays outside the framework under
[ODD, Probabilistic compute](ODD.md#probabilistic-compute). Where another member says that
this section keeps the ODD binding, the binding is the one ODD states and
this section indexes (P0, P1).

## Software design

[DESIGN_MODULE](DESIGN_MODULE.md) is the software-design profile. It
imports the core and binds: ontology-first derivation of operation
identities from discovered functionality through logical completeness,
Prime contraction, the irreducible architectural carrier set and its
projections; proportional design sequencing with the decision-complete
design gate; bounded frame conservation; native constructability;
capability and foundation selection; transformation admission
completeness; invariant reconstruction sufficiency; computational
realisation projection; the module taxonomy and realisation rules; and
the design review questions and checklist. Its design-to-module evidence
route, module-derived unit tests and module lifecycle confirmation are
[ASSURANCE, Design-to-module evidence route](ASSURANCE.md#design-to-module-evidence-route), [ASSURANCE, Module-derived unit tests](ASSURANCE.md#module-derived-unit-tests) and [ASSURANCE, Module lifecycle confirmation](ASSURANCE.md#module-lifecycle-confirmation), and its core rule and non-goals [SPEC_METHOD, The chain](SPEC_METHOD.md#the-chain)
Realisation shape. The per-boundary cost of the derivation chain is
decided there ([DESIGN_MODULE, Proportional design sequencing](DESIGN_MODULE.md#proportional-design-sequencing), [DESIGN_MODULE, Ontology and three-view design gate](DESIGN_MODULE.md#ontology-and-three-view-design-gate) Gate
and retrospective work) (P2, P0).

## UX

[UX](UX.md) is the UX profile. It refines DESIGN_MODULE for modules that
realise a UX surface, imports the core, and binds: the Elm process model
with typed State, Msg, Update, View, Cmd and Sub; the boundary between UX
messages and admitted product carriers; the state transition law; the
effect membrane; binding to AssetSurface or an equivalent typed contract;
view continuation and the Msg-replay proof; view shape; type sharing with
runtime validation at untrusted seams; the accessibility minimum;
realisation discretion; adoption with the scaffold and exemption law and
UX sprint compliance escrow; the failure patterns and review questions;
and its refinements of the core result algebra, each value mapped to one
core value ([UX, Results of this profile](UX.md#results-of-this-profile)). Its binding of [TICKETS, Sprint rules](TICKETS.md#sprint-rules)'s generalised escrow terms
is declared in its lead (P6, P2).

## World model

[WORLD_MODEL](WORLD_MODEL.md) is the world-model profile. It imports the
core and binds: the imported product-lineage concepts and the Builder
Project specialisation; the Markov-object construct at candidate status
with its effective blanket, working refinements, epistemic status and
promotion gate; the core claims and units; entity recovery and the entity
cut as the published identity-bearing unit, with its admissibility,
discrimination and publication law; the attribute ledger; the
representation, materialisation and publication laws; Markov-object
overlay construction; saturation; composition of local artifacts;
projection; the control and data planes; the proof law and
world-model-driven development; and its refinements of the core result
algebra, each value mapped to one core value ([WORLD_MODEL, Results of this profile](WORLD_MODEL.md#results-of-this-profile)). Its
binding of [FOUNDATIONS, Ontology](FOUNDATIONS.md#ontology) Object
and P3's boundary claim to the entity cut is declared in its lead.
Nothing in the core depends on the construct being established (P3, P6).

## Engagement baseline

[EXECUTIVE_BASELINE](EXECUTIVE_BASELINE.md) is the optional
engagement-baseline profile. It imports the core and describes the
executive configuration, one configuration in the sense of
[ACTIVATION, Configuration](ACTIVATION.md#configuration), with three
engagement frames (Executive, Worker, Reviewer) and a catalogue of
specialist frames, mapped onto the law of tiers 1 and 2. Its frame names
bind the responsibilities that configuration allocates under
[ACTIVATION, Roles and delegation](ACTIVATION.md#roles-and-delegation),
not roles imported by spelling, as its lead declares (P1, P6).
