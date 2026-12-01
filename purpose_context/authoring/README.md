# Current release authoring

Both purposes are authored by name: [the SDLC workflow rules](stdo-sdlc-workflow/RULES.json)
and [the Python refactoring rules](stdo-python-pure-refactor/RULES.json), each with
its purpose and its generated `GROUNDS.lock.json`. A rule names each ground by
source member and heading words, never by line or digest, and keeps the meaning
of its lineage: 40 SDLC and 113 Python rule lineages. W11 states Product
intended end state versus current Goals epics; the W35 acceptance selector and
the TICKETS carrier application are carried in the rules themselves.

`scripts/build_indexes.py` resolves every ground in the selected method source,
checks each declared quotation, and compares each ground's text digest with the
lock. A rule whose grounds are unchanged stands however far its lines moved; a
rule whose ground text changed is marked, and the build refuses until the author
re-enters it and accepts it with `--accept`. A missing or ambiguous heading
refuses. No semantic verdict is generated. The release is named only by the
method source the build selects; final native identity precedes the build that
installs the entries.

The per-release targets under `release-targets/`, the development recipe under
`sdlc-workflow/` and `scripts/rebuild_release_indexes.py` remain the exact record
of the entries they built, the frozen candidate's included. Independent
exact-query assessment and actual installed/public use decide the bounded
release claims.
