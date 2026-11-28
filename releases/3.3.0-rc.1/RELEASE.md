# STDO 3.3.0 RC1 local candidate

Ticket T-008, Part 1, selects candidate cut `3.3.0-rc.1` on public line
`3.3.0`. The owner gave the authority to start 3.3 on 29 November 2026, as
the ticket's "Start" records. This candidate is built locally from the branch
`release-prep/stdo-3.3`. It is not tagged in this repository, pushed or
published; the owner decides the cut.

The source changes every shipped reference frame into a declaration that
links to its owning sections and copies none, gives the standards' README a
"Reference frames" section that owns adoption and indexes the frames, and
changes two requirements, SDLC-08 and QF-08. The
[release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md)
states the change for a consumer.

The exact predecessor is `specification_methodology/v3.1.0`, the cut
`3.1.0-rc.3`: native `b2e21ad0a2bab04e59afd5246b990da992417047`, source
`be3d42211130b960d325b0415529405dcc76a375`, native manifest
`2b3a7391dfb731219e64240199fe2e1b2736b9d5a44d030602fe7f07dd6c7a9a`.
The editing branch starts at `225284646a5f975c2c4a3aec6e8ef70a97000d3d`.

The [descriptor](COHORT_INPUTS.json) selects the native cut alone. Freeze the
native source, check the package, run the frame tests, the frame check and
the link check on the exported payload, construct the annotated native cut
in an isolated clone, then install and verify it in a private store. The
commands and their outputs are recorded under
`specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC1_2026-11-29/`.
These checks supply identity and operation evidence, not qualification or
acceptance. Companion packaging, cold-actor tests, independent review and the
owner's decision on the cut remain separate. [Migration](MIGRATION.md)
explains the change.
