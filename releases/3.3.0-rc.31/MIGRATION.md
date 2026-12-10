# Migrating to STDO 3.3.0-rc.31

An existing Product changes basis only through its own authorized adoption.
Existing installations and receipts are preserved; install this candidate in
a fresh, explicitly selected store.

The entry point `standards/frames/bootstrap.md` keeps its path, so a Product
Definition that names it by its `uri` needs no change of entry point; one
that names it by its index in `constitution.entrypoints`, as a definition
made from the 3.1.0 template does, is repaired in step 4. A frame file now
holds a declaration, not the text of its sections. A consumer, tool or index
that read section text out of a frame file must follow the frame's routes to
the owning sections of the same cut. Adopt a frame in the senses that the
standards' README section "Reference frames" gives: read what the
declaration marks to read first, and acquire each other route when the task
makes it material.

`stdo bootstrap` with this manager writes the bootstrap block of the basis
a Product pins, from that release's setup templates. A Product that keeps
its current basis receives that release's block. On 3.1.0, with that
release's block in its `AGENTS.md` and `CLAUDE.md`,
`stdo bootstrap --dry-run` reports both files unchanged. On a 2.4 or 2.5
release whose templates carry an earlier block, such as v2.5.0-rc.4, the dry
run reports that it would update both files where they hold the block the
3.1.0 manager wrote. After the Product adopts this cut, the dry run reports
that it would update both files, because the block's entrypoint item
changed; `stdo bootstrap` replaces only the text between the block's
markers. The block also gains an item: after an edit to the Product's
pages, run `stdo record-names --definition <definition> --write`, then
`stdo check-references --definition <definition>`, and commit when the
check reports no breach. The manager refuses to bootstrap from a basis
that is not installed and verified, so run
`stdo sync --definition <definition>` first.

A heading's anchor no longer starts with its number. Reference binding
applies to a Product's pages once the Product records its adoption at
`constitution.stdo.adopted`. A Product moves to this cut in this order,
under its own admitted work item, as the release note's section "Moving an
existing Product" gives it:

1. Move and install the basis. First run
   `stdo sync --definition <definition>`: where the selected store does
   not hold the Product's current basis, as a fresh store does not, it
   installs that basis, which `stdo adopt` reads and refuses when it is
   not installed. From another version line, set
   `constitution.stdo.selector` by hand to this line's selector,
   `stdo://channels/3.3.0`. Then run
   `stdo adopt --definition <definition> --dry-run`, then
   `stdo adopt --definition <definition> --accept-plan-sha256 <digest>`,
   where `<digest>` is the `plan_sha256` the dry run printed, and
   `stdo sync --definition <definition>`.
2. Run `stdo check-references --definition <definition>`. Until the
   Product records adoption it measures the pages, lists each breach and
   exits 0.
3. Rewrite each citation of a numbered heading or anchor of 3.1.0 to the
   heading that the heading map, `plugins/spec/references/HEADING_MAP.md`
   in the installed cut, gives: a generated table from each numbered
   heading of 3.1.0, at every level of its standards, frame pages and
   plugin pages, to the page, heading and anchor that hold its section now.
   The check's messages give that heading; a section number on a line that
   names no member is told to name one.
4. Repair every other breach by name. A definition made from the 3.1.0
   template holds `"entrypoint": "#/constitution/entrypoints/0"` under
   `constitution.agent_bootstrap`, a JSON Pointer to the member's index,
   which the check reports as an `ordinal` breach: name the member by its
   `uri`, `"entrypoint": "standards/frames/bootstrap.md"`, as this
   release's template does.
5. Record the adoption, `"adopted": ["reference-binding"]` in
   `constitution.stdo`, run
   `stdo record-names --definition <definition> --write`, then
   `stdo check-references --definition <definition>`, which is now
   a predicate over the pages and passes with no breach. After editing
   pages, run the same two commands again.

This release ships Purpose Context and STDO Skills, each in its own archive,
where 3.1.0 shipped one archive of five Products. A host binding installed
from the 3.1.0 Product archive binds native 3.1.0 and does not serve this
cut. Install the Skills distribution of this release with its pinned Purpose
Context as its Getting Started, New Project, states, or load the native
skills of this cut by file or as a Claude plugin. Purpose Context's indexes
of this cut are `stdo-sdlc-workflow` and `stdo-python-pure-refactor`; the
cut they bind is named only in their generated records.

A frame's earlier qualification does not carry over to its declaration; the
frame index states each declaration's standing. Context indexes, summaries
and visual artifacts built on an earlier cut retain their standing only for
their declared subjects. Rebuild or retire each one on this exact cut before
relying on it; a version label transfers no coverage.
