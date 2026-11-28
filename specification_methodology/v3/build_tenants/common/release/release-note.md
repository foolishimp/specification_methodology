# STDO 3.3.0-rc.2

This candidate cut belongs to public line **STDO 3.3.0**. Its immutable tag is
`specification_methodology/v3.3.0-rc.2`; the logical cut is
`stdo://releases/v3.3.0-rc.2/`. Its exact native predecessor is
`specification_methodology/v3.1.0`, the cut `3.1.0-rc.3`, commit
`b2e21ad0a2bab04e59afd5246b990da992417047`. Earlier releases remain immutable.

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
[Reference frames](../standards/README.md#reference-frames). It owns the
three terms the declarations use: to adopt a frame, read first, and acquire
when material. It states once, in
[Common parts of every shipped declaration](../standards/README.md#common-parts-of-every-shipped-declaration),
the lines that every declaration shares; each declaration points there. Its
generated [frame index](../standards/README.md#frame-index) lists each
declaration with its task, the size of its read-first set, its total size
and its qualification standing. Every declaration is marked "not qualified
in this form".

## Breaking change

A frame file no longer contains the text of the sections it names. A
consumer, tool or index that read section text out of a frame file must
follow the frame's routes to the owning sections of the same cut. No
compatibility copy is shipped. A frame's earlier qualification does not
carry over to its declaration.

## Changes to the standards

- [PRODUCT_DEFINITION §11](../standards/PRODUCT_DEFINITION.md#11-one-constitutional-surface-and-version-boundary)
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
  [ACTIVATION §2](../standards/ACTIVATION.md#2-context-construction-under-an-envelope)
  gains eight, from Qualified-reference guidance to Joined laws, and
  [ACTIVATION §4](../standards/ACTIVATION.md#4-totality-and-refinement) gains
  [Hard stops](../standards/ACTIVATION.md#hard-stops) and Reconfiguration.
  No sentence of either member changes; a declaration routes to these
  parts.
- [RELEASE §7](../standards/RELEASE.md#7-coordinated-release-matched-asset-cohorts)
  says that generated frame declarations route to their exact owners.
- [TICKETS §8](../standards/TICKETS.md#8-recommended-shapes) says that each
  recommended shape carries the `title` field in its level-one heading.
- The standards' `README.md` lists the SDLC default first among its routes,
  and its routes table and its list of installed members describe frame
  declarations.

## Changes to the plugin

- The skills `stdo-help` and `stdo-work` tell an actor to adopt the entry
  frame in the README's sense: read what it marks to read first, and
  acquire each other route when the task makes it material. `stdo-help`
  treats a complete basis that its Product owner has not accepted as a
  draft: it returns the draft for ratification and names that decision and
  its owner as the next step.
- `references/REFRESH.md` lists all 15 frames in its registry and says how
  to adopt a loaded declaration.
- `references/PRODUCT_BASIS.md` step 5 retains only the verified fields and
  keeps the basis's member inventory out of the actor context;
  `references/GETTING_STARTED.md` section 1 says the same by link.
- `references/COORDINATED_HANDOFF.md` states, with no version name, that a
  loaded skill cannot amend the method its Product selects.
- `references/GETTING_STARTED.md` describes frames as declarations, and its
  New Project bootstrap installs the assets listed under Distribution.

Two requirements of this method's source project change. SDLC-08 requires
each shipped frame to be a declaration with the parts of the minimal frame
declaration, whose every route, bind and link resolves to an owning section
of the same release, which copies none, and whose recorded digests and
sizes match the frame manifest. QF-08 says that the skills project the
single owners and that the generated frames are declarations routing to
them.

## Size

Markdown words of the cut's payload, counted with
`find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`:

| Tree | 3.1.0, `b2e21ad0a` | 3.3.0-rc.2 |
|---|---|---|
| whole payload | 456,324 words, 77 files | 296,803 words, 79 files |
| `standards/` | 438,528 words, 65 files | 278,017 words, 67 files |
| `standards/frames/` | 173,168 words, 13 frames | 9,994 words, 15 frames |

## Distribution

The cut holds the standards, templates, default guidance, frame
declarations, the [reading page](../standards/documentation/index.html) and
the workflow plugin `plugins/spec` with its five skills. The release ships
five assets: the native manifest `stdo-v3.3.0-rc.2-manifest.json`, the
manager wheel `stdo_toolchain-3.3.0rc2-py3-none-any.whl`, its constraints
`stdo-manager-constraints-v3.3.0-rc.2-python313.txt`, its offline runtime
`stdo-manager-runtime-v3.3.0-rc.2-macos-arm64-cp313.zip`, and the cohort
record `cohort-release-v3.3.0-rc.2.json`. The manager behaves as in 3.1.0
under its own version, 3.3.0rc2; its third-party wheels and constraints are
those of 3.1.0.

No Product archive ships. No Purpose Context index binds this cut's native
source, so no Purpose Context distribution is packaged for it, and the
Skills package needs a Purpose Context distribution of the same cut. The
cohort record lists both companions as not shipped. Representation Tools,
STDO Representation and Axiom Indexer stay separately available from the
3.1.0 release. The method's construction basis remains STDO 3.0.4. Follow
[Getting Started](../plugins/spec/references/GETTING_STARTED.md#new-project)
for the installation.

## Evidence boundaries

Package identity, the frame and link checks and a private installation test
that the candidate operates. They are not a qualification of the method or
of any frame. Indexes and summaries built on an earlier cut transfer no
coverage to this one. Human exact-cut acceptance and existing consumer
adoption remain separate. Installing the candidate changes no global
installation or existing consumer selection.
The [licence](../LICENSE) and third-party notices apply.
