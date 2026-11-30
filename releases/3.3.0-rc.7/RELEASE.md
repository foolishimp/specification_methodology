# STDO 3.3.0 RC7 local candidate

Ticket T-008, package B6, selects candidate cut `3.3.0-rc.7` on public line
`3.3.0`. It repairs candidate 3.3.0-rc.6 after the independent review B5
(verdict No). First, Getting Started, the documentation README and page and
the release note stated that no index binds the cut and that neither
companion ships; under decision P4, as the Executive ruled it from the
owner's words of 30 November 2026 ("everything on 3.3 released"), Purpose
Context and STDO Skills ship on 3.3, each separately packaged, and the
payload now says so and asserts nothing about a companion's index. Second,
the release note had a section "Since 3.3.0-rc.5" that described an
unpublished candidate; it is removed. The owner gave the authority to start
3.3 on 29 November 2026, as the ticket's "Start" records. This candidate is
built locally from the branch `release-prep/stdo-3.3`; nothing is pushed or
published. The Product owner decides the cut and its publication.

The [release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md)
states what 3.3 changes for a consumer and how an actor reads the method
since 3.1.0.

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
3.3.0-rc.1 to 3.3.0-rc.6 were never published and are no predecessor.

The [descriptor](COHORT_INPUTS.json) selects three Products: the native
method (commit role `native-A`) with the manager wheel, its constraints and
offline runtime and the native manifest; and Purpose Context and STDO
Skills (commit role `source-B`), each in its own archive,
`stdo-purpose-context-v3.3.0-rc.7.zip` and `stdo-skills-v3.3.0-rc.7.zip`,
whose archive root is the Product's own directory; and the cohort record.
It declares the three dependency edges of the cohort. Freeze the native
source, check the package, run the frame tests, the frame check, the link
check and the manager tests, construct the annotated native cut in an
isolated clone, build the manager from committed source with committed
build wheels, assemble the runtime from the committed predecessor wheels,
then install the manager offline and install and verify the cut in two
private stores. Each companion is then packaged on that exact installed cut
by its own packaging procedure. [Migration](MIGRATION.md) explains the
change.

## Construction of the cohort

RELEASE §7, Two-commit construction and one publication transaction,
applies to this cohort, as it did to 3.1.0: its derived assets lie outside
the native package, and Purpose Context's release indexes are
semantic-index bytes derived from the exact installed cut (step 4). Commit
A is the native freeze; the annotated cut tag is created locally over the
native commit; the companions' release indexes and source changes are
derived on that installed cut and frozen in commit B, from which their
archives are packaged; prepublication qualification evaluates commit B
against the local tag; then the child tags, selectors, RC and release
branches are prepared and checked, and one atomic transaction publishes
them with the carrier. The cohort record binds commit B, the ref plan and
every asset from outside them, as an external final binding. The 3.1.0
transaction carried `refs/heads/main` as the carrier at commit B and the
optional RC and release branches; this cohort follows it. The carrier must
descend from the remote `main`: at the rc.6 freeze the branch lacked 8
commits of the last fetched `origin/main`, so the fetched `origin/main`
(`42ccfa230`), never local `main`, is merged into the branch before commit B.

## Tools

- `tools/native_cut.py`, `tools/runtime_bundle.py`, `tools/package_tools.py`:
  rc.6's, with the version and, in the cut's tag message and the runtime's
  README, the companions shipped.
- `tools/cohort_record.py`: `draft` binds what exists and records each
  companion archive not yet packaged as pending; `final` requires every
  asset, binds each companion archive by digest with every member under its
  Product directory, and requires `--repository`, the local repository of
  the prepared refs: it refuses a planned object that does not exist there,
  a tag ref whose object is not an annotated tag of that name, a branch ref
  whose object is not a commit, an object that does not peel to its
  Product's planned commit, and a local ref that does not resolve to the
  planned object. Every ref of a Product targets that Product's commit; the
  carrier `refs/heads/main` targets the plan's carrier. 26 tests.
- `tools/companion_archive.py`: writes one companion's archive from the
  distribution its own packager wrote, only when the files are exactly the
  distribution's inventory (Purpose Context's `PUBLIC_MANIFEST.json`, STDO
  Skills' `INVENTORY.json`) with the listed digests for this release and
  native manifest; members sorted under the archive root with a fixed
  timestamp, mode and compression, so equal distributions give equal bytes.
  3 tests.
- `tools/qualification_record.py`: writes the prepublication qualification
  record (RELEASE §7 step 5) that `ref_transaction.py prepare` and
  `cohort_record.py final` read. It binds the native commit, as the peel of
  the local cut tag; the carrier, commit B; the remote `main` the operator
  read, which the carrier must descend from; and the scope, dispositions
  and evidence files by digest. It decides nothing: without a decision
  record the status is `identity-and-operation-checks-passed-not-qualified`,
  and it writes `qualified-for-declared-prepublication-claims` only from a
  decision record that states that status, names its decider and binds
  exactly the evidence, the dispositions and the subjects. 4 tests.
- `tools/expected_assets.py`: derives `EXPECTED_ASSETS.json` from the asset
  files; `final` requires every asset and a final cohort record that binds
  the same bytes. Nothing in the list is written by hand. 4 tests.
- `tools/ref_transaction.py`: RELEASE §7 steps 6 to 8 for the three
  Products: `prepare` creates the child tags, selectors, RC and release
  branches in one local transaction after refusing a published RC of this
  line at this ordinal or higher, a changed predecessor cut, a selector of
  the new line that names no lower RC, or a remote `main` that the carrier
  does not descend from; `check` re-runs every local and remote check;
  `publish` pushes all 13 refs in one `git push --atomic` with a lease per
  ref and reads them back. Before any ref changes, `prepare` refuses a
  qualification record that is not passing, lacks or differs in a subject,
  names no qualified file or a changed one, or names a remote `main` that is
  absent, has moved or is not an ancestor of the carrier. A refusal exits 2
  with one JSON line and no traceback. Carried from 3.1.0-rc.3. Its 3 tests
  run against a disposable Git remote; the fixture's record is written by
  `qualification_record.py`, and the plan passes the final-mode ref checks
  of `cohort_record.py`.
- `tools/public_readback.py`: RELEASE §3 step 9; reads the public release
  back and requires the final expected-asset list byte for byte and
  GitHub's metadata to agree. Carried from 3.1.0-rc.3; 5 tests with a fake
  opener and no network.
