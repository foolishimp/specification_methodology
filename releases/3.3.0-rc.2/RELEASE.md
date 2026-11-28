# STDO 3.3.0 RC2 local candidate

Ticket T-008, Part 1, package 1E-b, selects candidate cut `3.3.0-rc.2` on
public line `3.3.0`. The owner gave the authority to start 3.3 on
29 November 2026, as the ticket's "Start" records. This candidate is built
locally from the branch `release-prep/stdo-3.3`. Its native cut and tag exist
only in a clone outside this repository; nothing is pushed or published. The
owner decides the cut.

The [release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md)
states what 3.3 changes for a consumer: every shipped frame is a declaration
in the form of the method's minimal frame declaration, linking to its owning
sections; two frames are added; the standards' README owns adoption and
indexes the frames.

The exact predecessor is `specification_methodology/v3.1.0`, the cut
`3.1.0-rc.3`: native `b2e21ad0a2bab04e59afd5246b990da992417047`, source
`be3d42211130b960d325b0415529405dcc76a375`, native manifest
`2b3a7391dfb731219e64240199fe2e1b2736b9d5a44d030602fe7f07dd6c7a9a`.
The editing branch starts at `225284646a5f975c2c4a3aec6e8ef70a97000d3d`.
The local candidate 3.3.0-rc.1 was never published and is no predecessor.

The [descriptor](COHORT_INPUTS.json) selects the native cut, the manager
wheel, its constraints and offline runtime, the native manifest and the
cohort record. It records the two companions of decision P4, Purpose
Context and STDO Skills, as not shipped, with the reason for each. Freeze
the native source, check the package, run the frame tests, the frame check
and the link check, construct the annotated native cut in an isolated
clone, build the manager from committed source with committed build
wheels, assemble the runtime from the committed predecessor wheels, then
install the manager offline and install and verify the cut in two private
stores. The commands and outputs are recorded under
`specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC2_2026-11-29/`.
These checks supply identity and operation evidence, not qualification or
acceptance. [Migration](MIGRATION.md) explains the change.
