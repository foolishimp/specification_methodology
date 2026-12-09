# STDO 3.3.0 RC28 local candidate

This record selects candidate cut `3.3.0-rc.28` on public line `3.3.0`. It
follows the private candidate 3.3.0-rc.27 and carries, under ticket T-009,
the manager of 3.3.0-rc.27 with its version moved and its `--help`
epilog and its bootstrap refusal printing `--definition`, and pages
repaired after an independent review of 3.3.0-rc.27: every printed form of
a command that takes a Product Definition carries `--definition`, in
SPEC_METHOD, Citing and checking, SDLC_DEFAULTS, Verification and
stopping, the stdo-review, stdo-ticket and stdo-work skills, the release
note and the migration page; the release note states the bootstrap block's
new item, and that New Project's recipe stops before it downloads where an
earlier run left its directories and takes the version from the note's
title; Purpose Context's rules W14, W33 and W41 re-entered on the repaired
sentences; each predecessor disposition standing on a rule, a recorded
owner decision or a mechanical fact, or named for the owner where none
covers a change; and the pages and Purpose Context's indexes to match. The
[release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md)
states what 3.3 changes for a consumer. This candidate is built locally
from the branch `release-prep/stdo-3.3`; nothing is pushed or published.
The Product owner decides the cut and its publication.

The exact predecessor is the immutable cut
`specification_methodology/v3.1.0-rc.3`: tag object
`61344ea9035ecdce5dbd544b212eebc487c1edff`, native commit
`b2e21ad0a2bab04e59afd5246b990da992417047`, source carrier
`be3d42211130b960d325b0415529405dcc76a375` (frozen source
`d52f6df8fae0028cda213e5dfb7104a6a81d2970`), native manifest
`2b3a7391dfb731219e64240199fe2e1b2736b9d5a44d030602fe7f07dd6c7a9a`. The
version-line selector `specification_methodology/v3.1.0` (tag object
`8ff41e9a04d2deb200fa9e2dc5f3bbb192fe9fb1`) names that cut; it is
discovery, not the predecessor's identity. The editing branch starts at
`225284646a5f975c2c4a3aec6e8ef70a97000d3d`. The local candidates
3.3.0-rc.1 to 3.3.0-rc.27 were never published and are no predecessor.

The [descriptor](COHORT_INPUTS.json) selects the three Products of
3.3.0-rc.28: the native method (commit role `native-A`) with the manager
wheel, its constraints and offline runtime and the native manifest; and
Purpose Context and STDO Skills (commit role `source-B`), each in its own
archive, `stdo-purpose-context-v3.3.0-rc.28.zip` and
`stdo-skills-v3.3.0-rc.28.zip`, whose archive root is the Product's own
directory; and the cohort record. It declares the same three dependency
edges. The manager is built as `3.3.0rc28`. Construction follows 3.3.0-rc.27:
freeze the native source, check the package, run the frame tests, the
frame check, the link check and the manager tests, construct the annotated
native cut in an isolated clone, build the manager from committed source
with committed build wheels, assemble the runtime from the committed
predecessor wheels and the two recorded additions, markdown-it-py 4.3.0 and
mdurl 0.1.2, each under the MIT licence, then install the manager offline and install and verify
the cut in two private stores. Each companion is then built and packaged on
that exact installed cut by its own procedure. [Migration](MIGRATION.md)
explains the change.

## Construction of the cohort

[RELEASE, Two-commit construction and one publication transaction](../../specification_methodology/v3/build_tenants/common/standards/RELEASE.md#two-commit-construction-and-one-publication-transaction)
applies, as it did to 3.3.0-rc.27: commit A is the native freeze; the
annotated cut tag is created locally over the native commit; Purpose
Context's release indexes and both companions' source changes are derived
on that installed cut and frozen in commit B, from which their archives are
packaged; prepublication qualification evaluates commit B against the local
tag; then the child tags, selectors, RC and release branches are prepared
and checked, and one atomic transaction publishes them with the carrier.
The carrier must descend from the remote `main`; the branch merged the
fetched `origin/main` (`42ccfa230`) at `1c73cbb60`, never local `main`.

## Tools

The tools of 3.3.0-rc.27 with the version set to 3.3.0-rc.28 and the
manager to 3.3.0rc28; `ref_transaction.py` refuses a published RC28 or
higher of the line, comparing ordinals as integers. `tools/PROVENANCE.json` lists each tool against
its 3.3.0-rc.27 file and every change. What each tool does is stated in
[3.3.0-rc.7's record](../3.3.0-rc.7/RELEASE.md#tools).
