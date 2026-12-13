# STDO 3.3.1 RC1 candidate

This record selects candidate cut `3.3.1-rc.1` on public line `3.3.1`. It
follows the published cut 3.3.0-rc.31 and carries, under ticket T-012, the
repairs of its manager, Purpose Context and Getting Started that the
[release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md#repairs-since-330-rc31)
states: the reference tooling reads line ends, front matter, repeated
headings, a byte order mark, letter case, symlinks and unreadable pages as
its design gives them, `retarget --write` compares before it writes and
restores on a failed write, and `record-names --write` does not overwrite
another hand's record; Purpose Context's rebuild recomputes the digests of
its grounds and its archive holds only the two current indexes; and
Getting Started names Git, initialises the Product's repository and runs
its monitor with the Product's Python. No standard and no frame changes.
This candidate is built locally from the branch `release-prep/stdo-3.3.1`.
The Product owner decides the cut and its publication. This page records
neither decision: the public tags and the GitHub release, not this page,
show whether the candidate is published.

The exact predecessor is the immutable cut
`specification_methodology/v3.3.0-rc.31`: tag object
`6ecc472e1a0b1e487cbbb88eb2f1befe5de2f291`, native commit
`1e5e757717b4e301b30ee3b955d0307d5cfff627`, source carrier
`db8acfbc69085f3bff7a04ba06d786c4542ebe30`, native manifest
`24e5de0ca070ac721d71b7cc10baf3a739a08e3c1b571bc700bc3050c7e74d6e`. The
version-line selector `specification_methodology/v3.3.0` names that cut;
it is discovery, not the predecessor's identity.

The [descriptor](COHORT_INPUTS.json) selects the three Products of
3.3.1-rc.1: the native method (commit role `native-A`) with the manager
wheel, its constraints and offline runtime and the native manifest; and
Purpose Context and STDO Skills (commit role `source-B`), each in its own
archive, `stdo-purpose-context-v3.3.1-rc.1.zip` and
`stdo-skills-v3.3.1-rc.1.zip`, whose archive root is the Product's own
directory; and the cohort record. It declares the same three dependency
edges as 3.3.0-rc.31. The manager is built as `3.3.1rc1`. Construction
follows 3.3.0-rc.31: freeze the native source, check the package, run the
frame tests, the frame check, the link check and the manager tests,
construct the annotated native cut in an isolated clone, its parent the
predecessor's native commit, build the manager from committed source with
committed build wheels, assemble the runtime from the committed predecessor
wheels and the two recorded additions, markdown-it-py 4.3.0 and mdurl
0.1.2, each under the MIT licence, then install the manager offline and
install and verify the cut in two private stores. Each companion is then
built and packaged on that exact installed cut by its own procedure.
[Migration](MIGRATION.md) explains the change.

## Construction of the cohort

[RELEASE, Two-commit construction and one publication transaction](../../specification_methodology/v3/build_tenants/common/standards/RELEASE.md#two-commit-construction-and-one-publication-transaction)
applies, as it did to 3.3.0-rc.31: commit A is the native freeze; the
annotated cut tag is created locally over the native commit; Purpose
Context's release indexes and both companions' source changes are derived
on that installed cut and committed, and the companions' archives are
packaged from the committed trees; prepublication qualification evaluates
the carrier against the local tag; then the child tags, selectors, RC and
release branches of the line 3.3.1 are prepared and checked; the remote
refs are fetched, the Product owner decides publication,
`tools/cohort_record.py final` writes the cohort record from that decision
and `tools/expected_assets.py final` the list of the seven assets; and one
atomic transaction publishes the refs with the carrier. The GitHub release
of the cut must be a normal release, neither draft nor pre-release: the
recipe of
[Using STDO, New Project](../../specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md#new-project)
refuses a release marked either. The publication decision states this as
`"github_normal_release": true`, which `tools/cohort_record.py final`
requires. The carrier must descend from the remote `main`, the published
carrier of 3.3.0-rc.31, and from the commit that holds the disposition
record, which the cohort record names by that commit, its repository path
and its SHA-256.

## Tools

The tools are those of 3.3.0-rc.31 as its published carrier holds them,
`db8acfbc69085f3bff7a04ba06d786c4542ebe30`. 3.3.0-rc.31 froze its tools
with its private cut; three change sets after that freeze and before its
publication made them what that carrier holds:

- `7fec9073c`: `ref_transaction.py publish` refuses before any push
  without the asset directory, which holds the final cohort record, and
  the list `expected_assets.py final` wrote; `cohort_record.py final` names
  the disposition record by the commit and repository path that hold it
  and its SHA-256, and `qualification_record.py` binds it the same way.
  Their three test files changed with them.
- `7d088586f`: `publish` pushes each planned object to its destination
  and reads the disposition binding again from the repository; every git
  call of the three tools runs as `git --no-replace-objects`; a
  qualification record whose carrier is not the plan's carrier is refused.
  The same six files changed.
- `db8acfbc6`: `cohort_record.py final` refuses a publication decision
  that does not carry `github_normal_release` as JSON `true`, and the
  record states `true`; `test_cohort_record.py` tests it and
  `test_ref_transaction.py` changed one line. 3.3.0-rc.31's record names
  this rule in its `cohort_record.py` item without naming it as a third
  change set.

For 3.3.1-rc.1 the version is set to 3.3.1-rc.1, the manager to
`3.3.1rc1` and the version line to 3.3.1; `ref_transaction.py` refuses a
published RC1 or higher of the line, comparing ordinals as integers.
`ref_transaction.py` changes in one more way, since the line 3.3.0 is now
published: its protected predecessor refs are, for each Product, the exact
predecessor cut `v3.3.0-rc.31` and its peel, the line 3.3.0's selector
`v3.3.0` and its peel and its RC and release branches, and the earlier
published cut `v3.1.0-rc.3` and its peel. `prepare` refuses unless the
cut, the selector and both branches name the predecessor commit of the
Product's commit role and the earlier cut exists, and `check` refuses
unless the plan protects exactly those 24 refs, none of them is a
destination, and each holds the value `prepare` read; `publish` reads them
back after the push. `test_ref_transaction.py` builds the line 3.3.0 in
its fixture and tests each of these refusals. The six test files of
`tools/` hold 59 tests, and all pass: `test_cohort_record.py` 35,
`test_companion_archive.py` 3, `test_expected_assets.py` 4,
`test_public_readback.py` 5, `test_qualification_record.py` 6 and
`test_ref_transaction.py` 6. `tools/PROVENANCE.json` lists each tool
against its 3.3.0-rc.31 file. What the tools do is stated in
[3.3.0-rc.31's record](../3.3.0-rc.31/RELEASE.md#tools) and
[3.3.0-rc.7's record](../3.3.0-rc.7/RELEASE.md#tools).
