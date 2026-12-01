# STDO 3.3.0-rc.7

This candidate cut belongs to public line **STDO 3.3.0**. Its immutable tag is
`specification_methodology/v3.3.0-rc.7`; the logical cut is
`stdo://releases/v3.3.0-rc.7/`. Its exact native predecessor is the immutable
cut `specification_methodology/v3.1.0-rc.3` (commit
`b2e21ad0a2bab04e59afd5246b990da992417047`), which the version-line selector
`specification_methodology/v3.1.0` names. Earlier releases remain immutable.

## Frames are declarations

Each frame under `standards/frames/` is the declaration of one reference
frame, in the form of REFERENCE_FRAME's
[minimal frame declaration](../standards/REFERENCE_FRAME.md#minimal-frame-declaration):
its twelve parts, in that order, are each filled by links to the owning
sections. A declaration copies no section and states no rule; the owning
sections decide. The manifest `standards/frames/FRAME_INPUTS.json` records
the path, digest and size of each section a declaration routes to, binds or
links, and every page is generated from it.

The cut ships 15 frames. The 13 frames of 3.1.0 remain, each as a
declaration. Two are added, as slices over existing sections with no new
rule: [`ticket-build`](../standards/frames/ticket-build.md), for building
one admitted ticket, and
[`candidate-evaluate`](../standards/frames/candidate-evaluate.md), for
evaluating one claim about one exact candidate. The entry frame keeps its
path, [`standards/frames/bootstrap.md`](../standards/frames/bootstrap.md),
with a short orientation above its parts; a product definition that names
this entry point needs no change.

The standards' `README.md` has a new section,
[Reference frames](../standards/README.md#reference-frames). It opens with
the rule for a frame whose selected context does not fit the actor's
capacity: silent omission to fit is never a remedy, and the remedies are
those of the common Over capacity line, which [ACTIVATION, Construction steps](../standards/ACTIVATION.md#construction-steps),
Fit, owns. It says what it is to adopt a frame: an actor's
selection of a frame for one piece of work, which grants no authority and
is not Product adoption. Its subsection
[Common parts of every shipped declaration](../standards/README.md#common-parts-of-every-shipped-declaration)
is the only part of the README an actor reads to adopt a frame. It gives
the terms read first, acquire when material, routes, named rows and sizes;
it states once the lines that every declaration shares, and each
declaration points there; and it lists the 14 routes common to every frame,
each with what its section decides. Its generated
[frame index](../standards/README.md#frame-index) lists each declaration
with its task, the size of its read-first set, its total size, the bytes to
adopt it alone and its qualification standing, and states what adopting
`candidate-evaluate` adds to `ticket-build` and the reverse. The index
states each declaration's qualification standing.

## How an actor reads the method, since 3.1.0

- A frame of 3.1.0 held the copied text of its sections, and an actor read
  the frame. A frame of this cut is a page of routes. To adopt one, an actor
  reads the README common parts once, then the frame's page and the routes
  it marks to read first, and acquires each other route only when the task
  makes it material. The manifest bounds each read-first set at 20,000
  bytes and the bytes to adopt a frame alone at 44,000; the frame index
  gives each frame's figures.
- The bootstrap block's item that loads the bootstrap entrypoint, in the setup templates
  [`AGENTS_TEMPLATE.md`](../standards/templates/AGENTS_TEMPLATE.md) and
  [`CLAUDE_TEMPLATE.md`](../standards/templates/CLAUDE_TEMPLATE.md), which
  `stdo bootstrap` writes into the `AGENTS.md` and `CLAUDE.md` of a Product
  that pins this cut, now ends: "when your packet names the frame to adopt
  on an exact basis its assigning authority verified, adopt that frame
  instead of the entrypoint, unless the procedure that governs your work
  requires the entrypoint, as [SPEC_METHOD, Procedures](../standards/SPEC_METHOD.md#procedures) does when
  bootstrapping a project or repricing a requirement surface". In 3.1.0
  every actor loaded the entrypoint first. The README common parts say the
  same, link
  [SPEC_METHOD, Procedures](../standards/SPEC_METHOD.md#procedures), and
  say that the actor still binds that basis; the skills `stdo-help` and
  `stdo-work` and Getting Started name the same alternative and the same
  exception.
- Each frame names its own read-first set. `ticket-build` reads first the
  default flow, recording before return, evaluation criteria and
  non-closure conditions, test case authority, construction availability,
  transition evidence, core values, the work result, ticket status and
  lanes; `candidate-evaluate` reads first [EVALUATION, Separation](../standards/EVALUATION.md#separation), [EVALUATION, Independent assessment](../standards/EVALUATION.md#independent-assessment) and [EVALUATION, Review results](../standards/EVALUATION.md#review-results), RF-007, the
  minimal evaluation result, recording before return and core values.

## Breaking change

A frame file no longer contains the text of the sections it names. A
consumer, tool or index that read section text out of a frame file must
follow the frame's routes to the owning sections of the same cut. No
compatibility copy is shipped. A frame's earlier qualification does not
carry over to its declaration.

## Changes to the standards

- [PRODUCT_DEFINITION, One constitutional surface and version boundary](../standards/PRODUCT_DEFINITION.md#one-constitutional-surface-and-version-boundary)
  names the frame declarations among the derived surfaces it governs and
  gains a staleness clause: "a frame declaration carries, in the manifest
  `frames/FRAME_INPUTS.json`, the path and section digest of each section
  it routes to or binds. A change to any of those digests is the source
  change that makes it stale under that law, as is a route or bind that no
  longer resolves, and it must be regenerated or explicitly re-accepted
  before an installation treats it as current."
- [FOUNDATIONS, Results](../standards/FOUNDATIONS.md#results) gains five
  subheadings, from [Core values](../standards/FOUNDATIONS.md#core-values)
  to the foundation-to-law table.
  [ACTIVATION, Context construction under an envelope](../standards/ACTIVATION.md#context-construction-under-an-envelope)
  gains eight, from Qualified-reference guidance to Joined laws, and
  [ACTIVATION, Totality and refinement](../standards/ACTIVATION.md#totality-and-refinement) gains
  [Hard stops](../standards/ACTIVATION.md#hard-stops) and Reconfiguration.
  [SDLC_DEFAULTS](../standards/SDLC_DEFAULTS.md) gains two,
  [Recording before return](../standards/SDLC_DEFAULTS.md#recording-before-return)
  and [Resuming work](../standards/SDLC_DEFAULTS.md#resuming-work). No
  sentence of FOUNDATIONS or SDLC_DEFAULTS changes, and ACTIVATION changes
  only as the next three items say; a declaration routes to these parts.
- [ACTIVATION, Construction steps](../standards/ACTIVATION.md#construction-steps),
  Fit, records the fit measurement, the capacity and the comparison
  before the read on the durable result and evidence surface the admitted
  contract names. Output read to locate material, such as a heading listing
  or a search result, counts toward the measured boundary at the bytes
  returned unless that boundary excludes it. A result that states a fit
  claim for a measured boundary states the step's fit judgment beside it.
- [ACTIVATION, Acquisition](../standards/ACTIVATION.md#acquisition) states
  the extent of an owning section: from its heading to the next heading at
  its own level or shallower, where a line inside a fenced code block is
  never a heading. It gives the call, from the installed release root, of
  the plugin's reader `plugins/spec/scripts/read_basis.py read --heading`,
  which returns one section of a verified basis by that rule and refuses a
  basis that fails verification. Where the named basis fails
  verification, the actor may read the members installed under its URI
  only to word the refusal.
- [ACTIVATION, Transition evidence](../standards/ACTIVATION.md#transition-evidence)
  adds the candidate's authors, adopted contributions included, to what a
  reviewable transition identifies, so that an assigning authority can tell
  who may not assess the candidate independently.
- [EVALUATION, Independent assessment](../standards/EVALUATION.md#independent-assessment) has
  the assessor record its expectations on the durable result and evidence
  surface of its admitted contract before it opens the candidate.
- [SPEC_METHOD, Reference binding](../standards/SPEC_METHOD.md#reference-binding)
  is new law for every authored page of a governed Product. A page depends
  on a stable name, never on a release version, a content digest or a
  position; the Product Definition is the one place that binds the basis;
  exact values live only in binding places, generated records, evidence
  and a release's record; ids are never
  renumbered or reused; and a repetition a reader needs is generated. A
  Product entering on this release keeps the rule from its first page, and
  a Product governed on an earlier basis adopts it by its own admitted work
  item. The bootstrapping procedure, the routes for writing a specification
  artifact, the `bootstrap` and `ticket-build` frames and Getting Started's
  New Project route to it.
- [RELEASE, Coordinated release-matched asset cohorts](../standards/RELEASE.md#coordinated-release-matched-asset-cohorts)
  says that generated frame declarations route to their exact owners and
  are not independent semantic authorities.
- [TICKETS, Recommended shapes](../standards/TICKETS.md#recommended-shapes) says that each
  recommended shape carries the `title` field in its level-one heading.
- [GLOSSARY, Labels with several senses](../standards/GLOSSARY.md#labels-with-several-senses)
  gains two rows for senses of adoption: an actor's selection of a frame for
  one piece of work, not Product adoption, owned by the README's Reference
  frames; and a contribution adopted into a realised subject, which is
  authorship of it, owned by [EVALUATION, Independent assessment](../standards/EVALUATION.md#independent-assessment).
- The standards' `README.md` lists the SDLC default first among its routes;
  its routes table sends an actor that adopts frames to Reference frames and
  the frame index; its list of installed members describes frame
  declarations, which link each task's routes and binds to their owning
  sections and copy none; and its Product composition frame routes to
  [PRODUCT_DEFINITION, Recursive discovery and explicit composition](../standards/PRODUCT_DEFINITION.md#recursive-discovery-and-explicit-composition) and is a declaration, not automatic permission or
  semantic sufficiency.
- The setup templates `AGENTS_TEMPLATE.md` and `CLAUDE_TEMPLATE.md` change
  their bootstrap block's entrypoint item, as above.

## Changes to the plugin

- The skills `stdo-help` and `stdo-work` tell an actor to enter on the
  entry frame, or on the frame its packet names on an exact basis its
  assigning authority verified unless the procedure governing the work
  requires the declared entrypoint, and to adopt it in the README's sense:
  read what it marks to read first, and acquire each other route when the
  task makes it material. `stdo-help` treats a complete basis that its Product
  owner has not accepted as a draft: it returns the draft for ratification
  and names that decision and its owner as the next step. `stdo-work`
  returns the candidate's authors, adopted contributions included, as
  ACTIVATION, Transition evidence asks.
- `references/REFRESH.md` lists all 15 frames in its registry and says how
  to adopt a loaded declaration.
- `references/PRODUCT_BASIS.md` verifies the selected definition with
  the compact source reader, `scripts/read_basis.py check`, and requires its
  `"status": "checked"`; the reader prints the verified identities and not
  the basis's member inventory. `references/[GETTING_STARTED, Get Ready To Work](../plugins/spec/references/GETTING_STARTED.md#get-ready-to-work)
  gives the same command, before and after `stdo sync`, and its list of
  what to resolve before acting names the frame a packet names beside the
  entrypoint, with the same exception.
- `references/COORDINATED_HANDOFF.md` states, with no version name, that a
  loaded skill cannot amend the method its Product selects.
- `references/GETTING_STARTED.md` and `references/COORDINATED_HANDOFF.md`
  give the `status` command with the `--definition` argument it requires.
- `references/GETTING_STARTED.md` describes frames as declarations. Its New
  Project bootstrap installs the assets listed under Distribution, extracting
  the Purpose Context and STDO Skills archives side by side where 3.1.0
  extracted one archive of five Products, and its template copy writes
  owner-writable copies. Its host-binding section asks for a Skills
  distribution that binds the selected cut. Its context section selects the
  `sdlc-workflow/1` entry that binds the native source of the selected cut,
  where 3.1.0 named its own cut. Its visual route says that the
  `stdo-project` route comes from a Skills distribution only where that
  distribution binds the selected cut.

Two requirements of this method's source project change. SDLC-08 requires
each shipped frame to be a declaration with the parts of the minimal frame
declaration, whose every route, bind and link resolves to an owning section
of the same release, which copies none, and whose recorded digests and
sizes match the frame manifest. QF-08 says that the skills project the
single owners and that the generated frames are declarations routing to
them.

## Changes to the manager

`stdo bootstrap` takes the bootstrap block from the Product's own basis. It
verifies the installed release that the Product Definition pins against the
definition's manifest digest, then writes the block of that release's setup
templates, `templates/AGENTS_TEMPLATE.md` and `templates/CLAUDE_TEMPLATE.md`,
into the Product's `AGENTS.md` and `CLAUDE.md`. A Product that pins this cut
receives this cut's block, with the new entrypoint item: where its two files carry
the block of 3.1.0, `stdo bootstrap --dry-run` reports that it would update
both. A Product on an earlier basis receives that release's block, and this
cut's wording only when it adopts this cut. On 3.1.0, where the files hold
the block the 3.1.0 manager wrote, which is that release's block, the dry
run reports both files unchanged. Some 2.4 and 2.5
releases, among them v2.5.0-rc.4, carry an earlier block: where a Product on
such a basis holds the block the 3.1.0 manager wrote, the dry run reports
that it would update both files, and `stdo bootstrap` writes that release's
block. A basis whose setup templates carry no block, a release before
2.4.3-rc.2, receives the block of 3.1.0, which the 3.1.0 manager wrote for
every basis. `stdo bootstrap` refuses a basis that is not installed or does
not verify, so run `stdo sync` first, as Getting Started does; it also
refuses setup templates with malformed markers or two different blocks. It
still replaces only the text between the block's markers, and its result
names the block's source and digest.

`stdo verify` accepts the release URI, such as
`stdo://releases/v3.3.0-rc.7/`, as `stdo resolve` does, beside the cut
name, and reports the same result for both. It refuses a URI that names a
member below the release root or carries a query or fragment; a Product
Definition whose basis URI carries a query or fragment is refused too.

## Changes to the documentation

- `standards/documentation/README.md` is retitled "Read and use STDO",
  so its heading anchor changes from `read-and-use-stdo-31` to
  `read-and-use-stdo`. It routes to the Purpose Context and STDO Skills
  archives of this release, named under Distribution, where 3.1.0 linked one Product archive, and it
  says that Representation Tools, STDO Representation and Axiom Indexer stay
  separately available from the 3.1.0 release. Its visual route carries the
  same qualification as the guide's.
- `standards/documentation/index.html` replaces its table of six Products
  with a table of what this release ships, and says that the release
  distributes the native manifest, the manager assets, one archive for each
  companion Product and the cohort record.

## Size

Markdown words of the cut's payload, counted with
`find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`:

| Tree | 3.1.0, `b2e21ad0a` | 3.3.0-rc.7 |
|---|---|---|
| whole payload | 456,324 words, 77 files | 298,401 words, 79 files |
| `standards/` | 438,528 words, 65 files | 278,006 words, 67 files |
| `standards/frames/` | 173,168 words, 13 frames | 9,018 words, 15 frames |

## Distribution

The cut holds the standards, templates, default guidance, frame
declarations, the [reading page](../standards/documentation/index.html) and
the workflow plugin `plugins/spec` with its five skills. The release ships
seven assets: the native manifest `stdo-v3.3.0-rc.7-manifest.json`, the
manager wheel `stdo_toolchain-3.3.0rc7-py3-none-any.whl`, its constraints
`stdo-manager-constraints-v3.3.0-rc.7-python313.txt`, its offline runtime
`stdo-manager-runtime-v3.3.0-rc.7-macos-arm64-cp313.zip`, the Purpose Context
archive `stdo-purpose-context-v3.3.0-rc.7.zip`, the STDO Skills archive
`stdo-skills-v3.3.0-rc.7.zip`, and the cohort record
`cohort-release-v3.3.0-rc.7.json`. The manager behaves as in 3.1.0
under its own version, 3.3.0rc7, except that `stdo bootstrap` writes the
block of the verified basis the Product pins and `stdo verify` accepts the
release URI; its third-party wheels and constraints are those of 3.1.0.

Purpose Context and STDO Skills ship with this cut, each in its own archive,
where 3.1.0 shipped one archive of five Products; the cohort record binds
each to this cut. Representation Tools, STDO Representation and Axiom
Indexer stay separately available from the 3.1.0 release. Combined tooling,
generated explorers, the ABI example, Lean sources, the proof reader, results
and original receipts remain on the historical cut
`specification_methodology/v3.0.5-rc.1`. The method's construction basis remains STDO 3.0.4. Follow
[Getting Started](../plugins/spec/references/GETTING_STARTED.md#new-project)
for the installation.

## Evidence boundaries

Package identity, the frame and link checks and a private installation test
show that this cut operates; they qualify neither the method nor any frame.
Before the cut, two rounds of cold actors used earlier private builds of the
entry frame and two other frames, each on its own task, under
[EVALUATION, Frame qualification](../standards/EVALUATION.md#frame-qualification);
none earned qualification. Those frames were repaired after the runs, and no
cold actor has used the repaired text. No frame is qualified; the frame index
states each as not qualified in this form. Indexes and summaries built on an
earlier cut transfer no coverage to this one. Human exact-cut acceptance
and existing consumer adoption remain separate. The session controls that
`plugins/spec/references/HOST_BINDING.md` describes were inspected on Claude
Code 2.1.306 and Codex 0.164.0. Installing the candidate
changes no global installation or existing consumer selection.
The [licence](../LICENSE) and third-party notices apply.
