# STDO 3.3.2

This record selects the stable cut `3.3.2` on public line `3.3.2`, release
profile `stable-v1`. It follows the published candidate 3.3.1-rc.1 and
carries, under ticket T-013, the repairs of its manager and the change of
PRODUCT_DEFINITION, Reference check that the
[release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md#changes-since-331-rc1)
states:

- the check finishes on a large Product;
- no symlink below the Product's root decides a verdict;
- GitHub's footnotes and front matter are read;
- `retarget` no longer parses a citing page again for each citation;
- what the text scan finds is a note;
- one function writes every message;
- write faults after the first are named or stated;
- the lesser verdict edges are decided;
- the release tools take one release identity;
- a move re-bases the moved text's own links only with the value
  `record-names --write --receipt` gave before the move.

The changed wording of the Reference check is a delegated technical choice,
not the owner's acceptance. No frame changes. This cut is built locally from
the branch `release-prep/stdo-3.3.2`. The Product owner decides its
qualification and its publication. This page records neither decision: the
public tags and the GitHub release, not this page, show whether the cut is
published.

The exact predecessor is the immutable cut
`specification_methodology/v3.3.1-rc.1`, with:

- tag object `d8cdfb8e42f0664cf2f802f65b8fd7ca4c30043a`;
- native commit `ce00962afd617fccf3e6d073921b4ffe3ba226d2`;
- source carrier `189bb43c923c7853e821ad5239679d7e1045fdd2`;
- native manifest
  `38d75439020dd637733f2a54250a988b6dd0f5f73f04a93f1f97ed6245da268e`.

The version-line selector `specification_methodology/v3.3.1` names that cut.
It is discovery, not the predecessor's identity.

The [descriptor](COHORT_INPUTS.json) selects the three Products of 3.3.2,
with the same three dependency edges as 3.3.1-rc.1:

- the native method (commit role `native-A`), with the manager wheel, its
  constraints and offline runtime, and the native manifest;
- Purpose Context and STDO Skills (commit role `source-B`), each in its own
  archive, `stdo-purpose-context-v3.3.2.zip` and `stdo-skills-v3.3.2.zip`,
  whose archive root is the Product's own directory;
- the cohort record.

Its fields:

- `cut_profile` is `stable-v1`, the release profile of
  [RELEASE, Immutable stable publication](../../specification_methodology/v3/build_tenants/common/standards/RELEASE.md#immutable-stable-publication);
- `release_profile` keeps its 3.3.1-rc.1 meaning, the cohort selection
  profile, here `stable-native-manager-companions-v1`;
- `release_branch` is `false`.

Each Product gets one create-only annotated tag, `refs/tags/<project>/v3.3.2`.
The native method's tag targets the native commit, and the two companions'
tags target the carrier. Each tag's message holds exactly one standalone line
`STDO-Release-Profile: stable-v1`. No selector, no RC branch and no release
branch is made, and the cut has no candidate ordinal. A Product selects the
line with `stdo://channels/3.3.2`, which the manager resolves to the cut
itself, since the line holds no candidate.

The manager is built as `3.3.2`. Construction follows 3.3.1-rc.1:

1. Freeze the native source.
2. Check the package, and run the frame tests, the frame check, the link
   check and the manager tests.
3. Construct the annotated native cut in an isolated clone; its parent is the
   predecessor's native commit.
4. Build the manager from committed source with committed build wheels.
5. Assemble the runtime from the committed predecessor wheels and the two
   recorded additions, markdown-it-py 4.3.0 and mdurl 0.1.2, each under the
   MIT licence.
6. Install the manager offline, and install and verify the cut in two
   private stores.
7. Build and package each companion on that exact installed cut, by its own
   procedure.

[Migration](MIGRATION.md) explains the change.

## Construction of the cohort

[RELEASE, Two-commit construction and one publication transaction](../../specification_methodology/v3/build_tenants/common/standards/RELEASE.md#two-commit-construction-and-one-publication-transaction)
applies to this stable cohort, whose derived assets lie outside the native
package. Source freeze is not used. In order:

1. Commit A is the native freeze.
2. The annotated stable native tag is created locally over the native commit.
3. Purpose Context's release indexes and both companions' source changes are
   derived on that installed cut and committed (commit B).
4. The companions' archives are packaged from the committed trees.
5. Prepublication qualification evaluates the carrier against the local tag.
6. The two companion tags are prepared and checked.
7. The remote refs are fetched, and the Product owner decides publication.
8. `tools/cohort_record.py final` writes the cohort record from that
   decision, and `tools/expected_assets.py final` writes the list of the
   seven assets.
9. One atomic transaction publishes the three tags with the carrier on
   `main`.

That transaction leases 30 protected names at the values `prepare` read:

- in each of the three namespaces: the predecessor's cut tag
  `v3.3.1-rc.1`, its selector `v3.3.1`, and its `rc/` and `release/`
  branches;
- the earlier published cuts `v3.3.0-rc.31` and `v3.1.0-rc.3`;
- the peel of each tag.

The 18 names without a peel line are pushed as unchanged leases.

The line 3.3.2 must be fresh. No ref of any of the three namespaces, and no
historical root ref, may name 3.3.2 in any spelling.

The GitHub release of the cut is a normal release, neither draft nor
pre-release, titled "STDO 3.3.2" and marked latest. The recipe of
[Using STDO, New Project](../../specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#new-project)
refuses a release marked draft or pre-release. The publication decision
states this as `"github_normal_release": true`, which
`tools/cohort_record.py final` requires.

The carrier must descend from two commits:

- the remote `main`, the published carrier of 3.3.1-rc.1;
- the commit that holds the disposition record, which the cohort record names
  by that commit, its repository path and its SHA-256.

These choices, and the tag wording, are delegated technical choices of the
cut, not the owner's acceptance:

- the construction route;
- one tag per Product;
- no release branch;
- the 30 protected names;
- the two profile fields kept apart;
- every record binding the release identity;
- the GitHub release's title and standing;
- the wheel version;
- the tool test data in the carrier;
- the tag annotations.

## Tools

The tools are those of the 3.3.1-rc.1 carrier,
`189bb43c923c7853e821ad5239679d7e1045fdd2`, extended to take one release
identity. `release_basis.release_identity` reads it from this folder's
`COHORT_INPUTS.json` as the carrier holds it. It is either a candidate's
identity, which keeps 3.3.1-rc.1's ref set and record bytes, or a `stable-v1`
cut's. No tool holds a version.

For a stable cut:

- `ref_transaction.py` plans one create-only annotated tag per Product, and a
  release branch only where the selection chooses one. It refuses a line that
  is not fresh and a stable predecessor. It checks each tag object whole: its
  object name, one `object`, `type` and `tag` header, the planned commit, the
  short name, and exactly one standalone `STDO-Release-Profile: stable-v1`
  line.
- `native_cut.py` writes the native tag's annotation from the identity and
  reads the tag back whole before it writes its record.
- The native manifest must name the cut `v3.3.2`, profile `stable-v1`, the
  native tag, its namespace and its subtree.
- Every record of the release carries the identity's binding: the plan, the
  native record, the qualification record and decision, the publication
  decision, the cohort record and the stage C verdict. A record is read
  identity first, so a record of another release or profile is refused before
  its status or decision is read.

Item 9 of T-013 changes two more things:

- The public cohort record names no machine path.
- `stage_c.py` gives a checks-only run and a publication run output folders
  of their own, so a publication after a checks-only run no longer refuses on
  that run's outputs.

`release_basis.py`, `release_git.py` and `stage_c.py` are new to the
carrier. `package_tools.py` is a byte copy of 3.3.1-rc.1's.
`tools/PROVENANCE.json` lists each tool against its 3.3.1-rc.1 file.

One tool differs from its staged bytes. `ref_transaction.py`'s `classify`
read the remote's HEAD as a ref that changed during the push, so a complete
publication read as published with a concurrent change, exit 5. `git
ls-remote` lists HEAD with main's value, and main is the carrier the push
moves; the published 3.3.1-rc.1 transaction reads so. A HEAD that names
main's value before and after the push is now no other ref's change; a HEAD
that names another value on either side still is. `PROVENANCE.json` lists
the repair under `repairs`. It is a delegated technical choice, not the
owner's acceptance.

The 75 tests of `tools/tests/` read data only. They are
`test_classify.py` 5, `test_identity.py` 10, `test_records.py` 22,
`test_refs.py` 17, `test_stage.py` 11 and `test_tags.py` 10, and all pass.
No test makes a repository, a tag, a ref, a push or a passing qualification
or publication decision.

Their data in `tools/tests/data/` are byte copies of:

- 10 published annotated tag objects, with their tagger lines as published;
- 10 records of the published 3.3.1-rc.1.

The one exception is the ref plan, `PLAN.json`, which was never published.
Its copy writes each machine path prefix as `<private release folder>/`, as
the copy's line in `SOURCES.txt` states.

What the tools do in a candidate's cut is stated in
[3.3.1-rc.1's record](../3.3.1-rc.1/RELEASE.md#tools).
