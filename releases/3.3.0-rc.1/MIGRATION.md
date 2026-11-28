# Migrating to STDO 3.3.0-rc.1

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

A frame's earlier qualification does not carry over to its declaration; the
frame index states each declaration's standing. Context indexes, summaries
and visual artifacts built on an earlier cut retain their standing only for
their declared subjects. Rebuild or retire each one on this exact cut before
relying on it; a version label transfers no coverage.
