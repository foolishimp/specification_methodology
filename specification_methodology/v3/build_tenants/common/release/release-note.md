# STDO 3.3.0-rc.1

This candidate cut belongs to public line **STDO 3.3.0**. Its immutable tag is
`specification_methodology/v3.3.0-rc.1`; the logical cut is
`stdo://releases/v3.3.0-rc.1/`. Its exact native predecessor is
`specification_methodology/v3.1.0`, the cut `3.1.0-rc.3`, commit
`b2e21ad0a2bab04e59afd5246b990da992417047`. Earlier releases remain immutable.

## Frames held as declarations

Each of the 13 frames under `standards/frames/` is now the declaration of one
reference frame for one task. A declaration states the task, the purpose, the
obligations the frame binds, the ordered routes, the routes to read first,
the sizes of the sections it routes to and binds, and the result. Each bind,
route and result is a link to its owning section. A declaration copies no
section and states no rule; the owning sections decide. The manifest
`standards/frames/FRAME_INPUTS.json` records the path, digest and size of each
section a declaration routes to or binds, and each page is generated from it.

The entry frame keeps its path, [`standards/frames/bootstrap.md`](../standards/frames/bootstrap.md).
It is a declaration in the same form, with a short orientation above its
routes. A product definition that names this entry point needs no change.

The section [Reference frames](../standards/README.md#reference-frames) of the
standards' `README.md` owns the three terms the declarations use: to adopt a
frame, read first, and acquire when material. Its
[frame index](../standards/README.md#frame-index) lists every declaration
with its task, the size of its read-first set, its total size and its
qualification standing.

## Breaking change

A frame file no longer contains the text of the sections it names. A consumer
that read section text out of a frame file must follow the frame's routes to
the owning sections of the same cut. No compatibility copy is shipped.

## What else changed

No rule of the method changed. Where a standards member described frames as
copies, its text now describes declarations:
[PRODUCT_DEFINITION §11](../standards/PRODUCT_DEFINITION.md#11-one-constitutional-surface-and-version-boundary)
says a declaration carries its section digests in the frame manifest, and that
a route or bind that no longer resolves makes it stale, as a changed digest
does; RELEASE section 7 says generated frame declarations route to their
owners. The native skills `stdo-help` and `stdo-work` and the references
`GETTING_STARTED.md` and `REFRESH.md` now tell an actor to adopt a frame:
read what it marks to read first and acquire each other route when the task
makes it material.

Two requirements of this method's source project changed. SDLC-08 now
requires each shipped frame to be a declaration whose every route and bind
resolves to an owning section of the same release, which copies none, and
whose recorded section digests and sizes match the frame manifest. QF-08 now
says the skills project the single owners and the generated frames are
declarations that route to them.

## Distribution

This candidate is the native cut alone: the standards, templates, default
guidance, frame declarations, the [reading page](../standards/documentation/index.html)
and the workflow plugin `plugins/spec`, whose five skills ship inside the cut
as before. No manager package, Product archive or cohort record is built for
it. The companion Products remain separately owned and are not selected by
this candidate. The method's construction basis remains STDO 3.0.4. Follow
[Getting Started](../plugins/spec/references/GETTING_STARTED.md#new-project)
for the native installation.

## Evidence boundaries

Package identity, the frame and link checks, a private installation and one
walk of the five skills test that the candidate operates. They are not a
qualification of the method or of any frame. No declaration
carries over the qualification of the copied frame it replaces: the frame
index states each declaration's standing. Indexes and summaries built on an
earlier cut transfer no coverage to this one. Human exact-cut acceptance and
existing consumer adoption remain separate. Installing the candidate changes
no global installation or existing consumer selection.
The [licence](../LICENSE) and third-party notices apply.
