# STDO 3.3.0 RC31 candidate

This record selects candidate cut `3.3.0-rc.31` on public line `3.3.0`. It
follows the private candidate 3.3.0-rc.30 and carries, under ticket T-009,
the manager of 3.3.0-rc.30 with only the version moved, and its pages
with three family-table citations that had dropped a paragraph the
predecessor cited by its place restored by name (SPEC_METHOD F11-R4,
TRAVERSAL_OCCURRENCE F19-R9 and WORLD_MODEL F21-R6; T-009, row 12ab),
three frame pages, FRAME_INPUTS.json and the frame index regenerated, and
the release note's Size table recounted; each predecessor disposition
standing on a rule, a recorded owner decision or a mechanical fact, none
named for the owner, each statement that a text is kept byte for byte
tested against the two trees or declared with its reason, and each
cited element left to the claim of the section that holds it; and the
pages and Purpose Context's indexes to match. The
[release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md)
states what 3.3 changes for a consumer. This candidate is built locally
from the branch `release-prep/stdo-3.3`. The Product owner decides the cut
and its publication. This page records neither decision: the public tags
and the GitHub release, not this page, show whether the candidate is
published.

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
3.3.0-rc.1 to 3.3.0-rc.30 were never published and are no predecessor.

The [descriptor](COHORT_INPUTS.json) selects the three Products of
3.3.0-rc.31: the native method (commit role `native-A`) with the manager
wheel, its constraints and offline runtime and the native manifest; and
Purpose Context and STDO Skills (commit role `source-B`), each in its own
archive, `stdo-purpose-context-v3.3.0-rc.31.zip` and
`stdo-skills-v3.3.0-rc.31.zip`, whose archive root is the Product's own
directory; and the cohort record. It declares the same three dependency
edges. The manager is built as `3.3.0rc31`. Construction follows 3.3.0-rc.30:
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
applies, as it did to 3.3.0-rc.30: commit A is the native freeze; the
annotated cut tag is created locally over the native commit; Purpose
Context's release indexes and both companions' source changes are derived
on that installed cut and committed, and the companions' archives are
packaged from the committed trees, `purpose_context/` tree
`56461c21a3526753254a761f403c6d784a8e4057` and `stdo_skills/` tree
`010ef72a8ec1830d677ea3863bb73190f00379df`; prepublication qualification
evaluates the carrier against the local tag; then the child tags,
selectors, RC and release branches are prepared and checked; the remote
refs are fetched, the Product owner decides publication,
`tools/cohort_record.py final` writes the cohort record from that decision
and `tools/expected_assets.py final` the list of the seven assets; and one
atomic transaction publishes the refs with the carrier. The GitHub release
of the cut must be a normal release, neither draft nor pre-release: the
recipe of
[Using STDO, New Project](../../specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#new-project)
refuses a release marked either. The publication decision states this as
`"github_normal_release": true`, which `tools/cohort_record.py final`
requires.
`tools/ref_transaction.py publish` refuses to push without that cohort
record and every listed asset. The carrier must descend from the remote
`main`; the branch merged the fetched `origin/main` (`42ccfa230`) at
`1c73cbb60`, never local `main`. It must also descend from the commit that
holds the disposition record, which the cohort record names by that
commit, its repository path and its SHA-256.

## Tools

At the freeze of the private cut the tools were those of 3.3.0-rc.30 with
the version set to 3.3.0-rc.31 and the manager to 3.3.0rc31;
`ref_transaction.py` refuses a published RC31 or higher of the line,
comparing ordinals as integers. After the cut an outside review held
publication, and three tools and their tests changed; after a recheck of
that repair, the same six files changed again. The tools that built the native
cut, its manifest and the six built assets did not change, and those
identities are unchanged.

- `tools/ref_transaction.py`: `publish` refuses before any push unless it
  is given the asset directory (`--assets`), which holds the final cohort
  record, and the list `expected_assets.py final` wrote
  (`--expected-assets`). The list must equal what that tool's final mode
  derives from the files. The cohort record must carry the publication
  decision (`decision: publish`, `decided_by`). The record and the decision
  must name the plan's native commit and bind the SHA-256 of the manifest
  asset; the record must hold the plan's refs, protected predecessor refs
  and carrier; the decision must bind the SHA-256 of the plan file. The
  disposition record that the cohort record names is read again from the
  repository: its commit must be an ancestor of the plan's carrier, the
  bytes at that commit and path must have the SHA-256 the cohort record
  names, and the decision must bind and accept that SHA-256. `check` makes
  the same checks when given the same inputs. `publish` pushes each
  planned object to its destination, not a local ref, so a local ref moved
  after the checks changes nothing that is pushed.
- `tools/cohort_record.py`: `final` carries the decision record in
  `publication_contract.decision_record`. It names the disposition record
  by the commit and repository path that hold it and its SHA-256
  (`--dispositions-commit`, `--dispositions-path`), with no path on the
  building machine, and refuses unless that commit is an ancestor of the
  plan's carrier and the bytes at that commit and path have the digest the
  qualification and the decision bind. It refuses a qualification record
  whose carrier is not the plan's carrier, and a publication decision that
  does not carry `github_normal_release` as JSON `true`; the record then
  states `true`. A recipient of the carrier
  checks the record with `git show <commit>:<path> | shasum -a 256`.
- `tools/qualification_record.py`: binds the disposition record by commit
  and repository path in the same way when given them, which
  `cohort_record.py final` requires.

In these three tools every git call runs as `git --no-replace-objects`, so
a replace ref changes no ancestry they decide and no object they read. The
six test files of `tools/` hold 59 tests, and all pass:
`test_cohort_record.py` 35, `test_companion_archive.py` 3,
`test_expected_assets.py` 4, `test_public_readback.py` 5,
`test_qualification_record.py` 6 and `test_ref_transaction.py` 6. At the
freeze the same six files held 46 tests (27, 3, 4, 5, 4 and 3), and the cut
ran them. `tools/PROVENANCE.json` lists each tool against its
3.3.0-rc.30 file and states the changes after the freeze. What the other
tools do is stated in [3.3.0-rc.7's record](../3.3.0-rc.7/RELEASE.md#tools).
