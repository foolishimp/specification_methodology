# When the decisions were made

Subject: the decisions of this build tenant, `design/DECISIONS.md`. Each
decision there states its rule in the present tense and cites a ruling by the
ticket that records it. This page keeps what the decisions no longer state:
the commit, release or tool version on which a decision was made or a fact it
rests on was observed.

It rests on the product's git history and on the tickets each row names. It
is a record, not a page of the design: the definition file names no surface
in this folder, so the method's reference check does not read it, and its
exact values are recorded here alone.

| Decision | What was recorded | Exact value | Recorded in |
|---|---|---|---|
| D66, D69 | The product owner's ruling on places by name (REQ-GRAPH-003, REQ-FLOW-002-L2) written into the requirements | commit `55381d54d` | ticket `261119-e5a4-remaining-scenarios-release-and-install` |
| D68 | The product owner's ruling of no hardening (REQ-ALG-008-L4, REQ-FLOW-005-S3) written into the requirements | commits `20e335fb6` and `bcb6a8dd7` | ticket `261119-e5a4-remaining-scenarios-release-and-install` |
| "The graph is nodes and edges" | The build of D146 to D150 that the Executive ruled had thrown away the graph's edges | commit `8b292324a` | ticket `261121-induction-chooses-the-graph` |
| D198 | The agent's help that gives `--tools` and `--allowedTools`, as read | Claude Code 2.1.329 | ticket `261122-232152-1198-three-small-findings-from` |
| D207 | The run the getting-started guide is written from | release 0.1.0-rc.5, 23 November 2026 | ticket `261123-054924-2092-add-a-getting-started` |
| "Four findings from using the first release" | The release the four findings came from | release 0.1.0 | ticket `261123-100659-a0d5-four-findings-from-using` |
| D263 | The build before the decision, on which the trials of the ticket's "Done when" fail | build 3.2.1 | ticket `261128-192335-897c-a-step-starts-with` |
| D264 | The release for which the owner accepted the reporting limitation | release 3.2.2 | ticket `261128-192337-2da4-nothing-the-framework-prints` |
| D266 | The first candidate of the method's release, which the repair cut is compared with | 3.3.0-rc.6 | the decision's own preamble, package B12 of the method's ticket T-008 |
| "Ruled by the product owner" | The product owner's rulings written into the requirements and the design page | commit `72135463c` | ticket `261119-4e03-first-build-library-and-command-line` |
