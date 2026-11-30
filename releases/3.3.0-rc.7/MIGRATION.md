# Migrating to STDO 3.3.0-rc.7

An existing Product changes basis only through its own authorized adoption.
Existing installations and receipts are preserved; install this candidate in
a fresh, explicitly selected store.

The entry point `standards/frames/bootstrap.md` keeps its path, so a Product
Definition that names it needs no change of entry point. A frame file now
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
that it would update both files, because item 4 of the block changed;
`stdo bootstrap` replaces only the text between the block's markers. The
manager refuses to bootstrap from a basis that is not installed and
verified, so run `stdo sync` first.

This release ships Purpose Context and STDO Skills, each in its own archive,
where 3.1.0 shipped one archive of five Products. A host binding installed
from the 3.1.0 Product archive binds native 3.1.0 and does not serve this
cut. Install the Skills distribution of this release with its pinned Purpose
Context as its Getting Started, New Project, states, or load the native
skills of this cut by file or as a Claude plugin.

A frame's earlier qualification does not carry over to its declaration; the
frame index states each declaration's standing. Context indexes, summaries
and visual artifacts built on an earlier cut retain their standing only for
their declared subjects. Rebuild or retire each one on this exact cut before
relying on it; a version label transfers no coverage.
