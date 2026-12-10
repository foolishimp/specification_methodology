# STDO Refresh Procedure

Reload one complete registry entry from exactly one selected STDO basis. An
entry is a declared bundle, owning member or task frame of this method. This is a read-only context
projection; it does not create a partial constitution.

## Inputs

Exactly one basis mode is required:

- `--installed`: discover the applicable Product Definition and use its pinned,
  verified installed basis;
- `--release <product-local-cut>`: resolve an exact immutable product-local
  stable cut `v<major>.<minor>.<patch>` under `stable-v1`, or an RC cut
  `v<version>-rc.<n>`, through the STDO manager. A moving version-line selector
  is not an exact cut and does not supply Product basis authority; or
- `--candidate`: load mutable methodology source and label it non-operative.

Optional `--doc <name>` selects one registry entry. `--list` prints the
registry and stops. With neither, load the `spec` entry.

## Registry

Each bundle loads its listed members in order. Owner and task entries
select narrower acquisition without changing the complete selected basis. A member listed without sections
loads in full. A listed section loads in full with all its subsections, up
to the next heading at its own level or shallower.

| Name | Members |
|---|---|
| `frame` | REFERENCE_FRAME; FOUNDATIONS, Ontology and FOUNDATIONS, Algebra; ACTIVATION, The step, ACTIVATION, Context construction under an envelope, ACTIVATION, Step results and disposition, ACTIVATION, Totality and refinement and ACTIVATION, Closed result and reuse; EVALUATION, Qualification of frames and of the method |
| `frame-baseline` | EXECUTIVE_BASELINE; ASSURANCE, Product testing frame set, ASSURANCE, Combinatorial coverage and testing value, ASSURANCE, Legitimate path and technical-debt erasure, ASSURANCE, Testing evidence composition, ASSURANCE, Assurance subject acquisition and evaluation, ASSURANCE, Counterexample localisation and ASSURANCE, End-to-end interface integration frame; EVALUATION, Review results |
| `spec` | SPEC_METHOD; ACTIVATION; PRODUCT_DEFINITION; ASSURANCE; EVALUATION; TICKETS; FOUNDATIONS, Ontology and FOUNDATIONS, Commitments; PROFILES, Graph execution and PROFILES, Software design |
| `design` | DESIGN_MODULE; ASSURANCE, Design-to-module evidence route, ASSURANCE, Module-derived unit tests and ASSURANCE, Module lifecycle confirmation; ACTIVATION, The step, ACTIVATION, Totality and refinement and ACTIVATION, Cost and proportionality; SPEC_METHOD, The chain; FOUNDATIONS, Algebra |
| `odd` | ODD |
| `ux` | UX; TICKETS, Sprint rules; PROFILES, Graph execution |
| `writing` | WRITING_GUIDE |
| `posting` | POSTING_GUIDE; SPEC_METHOD, Lineage and release |
| `ticket` | TICKETS; ACTIVATION, The step; SPEC_METHOD, Outcome conservation and SPEC_METHOD, Migration |
| `release` | RELEASE; FOUNDATIONS, Vocabulary of standing and FOUNDATIONS, Ontology; PRODUCT_DEFINITION, Shared installed release basis and toolchain manager; EVALUATION, Acceptance |
| `identity` | IDENTITY; RELEASE, Context and position, RELEASE, Phases and RELEASE, Acceptance; DESIGN_MODULE, Adoption and relations |
| `world` | WORLD_MODEL; FOUNDATIONS, Commitments |
| `glossary` | GLOSSARY; PROFILES, Graph execution |
| `calculus` | AXIOMATIC_CALCULUS |
| `traversal` | TRAVERSAL_OCCURRENCE; AXIOMATIC_CALCULUS, Calculus identity |
| `library` | README; PRODUCT_DEFINITION, Shared installed release basis and toolchain manager and PRODUCT_DEFINITION, Bootstrap; RELEASE, Phases and RELEASE, Selector and consumer adoption |

## Owner And Task Entries

The bundle names of [Registry](#registry) remain available. `owner:<member>` selects one owning
member, using its exact filename without `.md`, such as
`owner:FOUNDATIONS`, `owner:ACTIVATION` or `owner:WORLD_MODEL`. Accept only a
member listed in the verified standards inventory; the local
[method entry](../../../standards/README.md) locates its scope. A full owner
read has its own acquisition cost. A task entry loads one frame declaration,
whose routes name the owning sections its task needs.

| Name | Member |
|---|---|
| `task:rf-task-a` | `frames/rf-task-a.md` |
| `task:rf-task-b` | `frames/rf-task-b.md` |
| `task:ac-task-a` | `frames/ac-task-a.md` |
| `task:traversal-task-f` | `frames/traversal-task-f.md` |
| `task:eb-task-d` | `frames/eb-task-d.md` |
| `task:dm-task-d` | `frames/dm-task-d.md` |
| `task:configuration` | `frames/configuration.md` |
| `task:binding` | `frames/binding.md` |
| `task:stale-summary` | `frames/stale-summary.md` |
| `task:bootstrap` | `frames/bootstrap.md` |
| `task:ticket-build` | `frames/ticket-build.md` |
| `task:candidate-evaluate` | `frames/candidate-evaluate.md` |
| `task:acceptance-release` | `frames/acceptance-release.md` |
| `task:member-build-assess` | `frames/member-build-assess.md` |
| `task:product-composition` | `frames/product-composition.md` |

Task frames own no determination. Adopt a loaded declaration in the senses
of the standards' README, Reference frames:
read what it marks to read first, and acquire each other route when the task
makes it material, under ACTIVATION, Context construction under an envelope. Check its current source bindings; do
not treat a route as proof that the frame is sufficient for every task.

## Procedure

1. Resolve exactly one basis. For installed mode, require one Product
   Definition and verify its URI and manifest. For release mode, resolve the
   product-local cut through the manager; its Git transport may be
   project-qualified. Never substitute the moving selector. For candidate
   mode, emit:

   ```text
   [CANDIDATE] Mutable STDO authoring source loaded. This is not released consumer law.
   ```

2. Resolve the selected entry and each of its members and sections using
   [Product Basis Selection](PRODUCT_BASIS.md#read-a-member-from-that-basis),
   checking the manifest, member digest and anchor. Candidate mode uses the
   explicitly selected package and carries no released-consumer standing. Refuse
   unknown names and any fallback to a different install, local copy,
   mutable source, or nearby Product.
3. For each listed member or section, in order, read and surface it in full
   with its name, exact basis, resolved source, full content, and explicit
   end marker.
4. Conclude:

   ```text
   Active context: <name> from <basis>. The complete selected basis remains constitutional authority.
   ```

Multiple explicit calls may build a multi-document context. Daily workflow
skills should normally read only the smallest relevant source surface.
