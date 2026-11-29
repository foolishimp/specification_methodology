# STDO 3.3.0 RC6 local candidate

Ticket T-008, Part 1, package 1O, selects candidate cut `3.3.0-rc.6` on
public line `3.3.0`. It rebuilds candidate 3.3.0-rc.5 after two repairs
and one records correction found by an independent review of rc.5. First,
`stdo bootstrap` wrote one fixed block whatever basis a Product pins, so a
Product on 3.1.0-rc.3 received the 3.3 item 4; it now writes the block of
the setup templates of the Product's own verified basis. Second, item 4 of
the setup templates, the README common parts, two skills and Getting
Started let a dispatched actor skip the declared entrypoint even where
SPEC_METHOD §4 Procedures requires it; each now keeps the named-frame entry
unless the procedure governing the work requires the entrypoint. Third, the
final mode of the cohort tool checked only that a ref object is 40
characters long; it now requires 40 lowercase hexadecimal characters. The
owner gave the
authority to start 3.3 on 29 November 2026, as the ticket's "Start"
records. This candidate is built locally from the branch
`release-prep/stdo-3.3`. Its native cut and tag exist only in clones
outside this repository; nothing is pushed or published. The Product owner
decides the cut and its publication.

The [release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md)
states what 3.3 changes for a consumer, how an actor reads the method since
3.1.0, and what changed since 3.3.0-rc.5.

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
3.3.0-rc.1 to 3.3.0-rc.5 were never published and are no predecessor.

The [descriptor](COHORT_INPUTS.json) selects the native cut, the manager
wheel, its constraints and offline runtime, the native manifest and the
cohort record. It records the two companions of decision P4, Purpose
Context and STDO Skills, as not shipped, with the reason for each; their
packaging refusals are the 3.3.0-rc.2 records, carried by path and digest
as 3.3.0-rc.3, 3.3.0-rc.4 and 3.3.0-rc.5 carried them. Freeze the native source, check
the package, run the frame tests, the frame check, the link check and the
manager tests, construct the annotated native cut in an isolated clone,
build the manager from committed source with committed build wheels,
assemble the runtime from the committed predecessor wheels, then install
the manager offline and install and verify the cut in two private stores.
The commands and outputs are recorded under
`specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC6_2026-11-30/`.
That directory also holds the successor disposition record, with each
disposition proposed by the build and awaiting Product-owner acceptance; the
prepublication qualification record; the draft cohort record; the draft ref
plan; and the expected-asset list. [Migration](MIGRATION.md) explains the
change.

## Final cohort record

`tools/cohort_record.py final` writes the cohort asset that publication
uploads. It binds the ref plan with every target object, the remote refs
fetched before the push, the successor disposition record, the
prepublication qualification record and the Product owner's publication
decision. It refuses without an explicit decision input, and refuses a
decision that does not name the digest of each of those records, accept the
disposition record by digest and decide to publish. It records that
acceptance under the successor dispositions, with who decided and the
decision by path and digest, and never copies a standing that says the
record awaits acceptance. It refuses a ref plan without the version-line
selector, which RELEASE §3 requires with every RC publication, and a ref
plan whose planned object for any ref is not 40 lowercase hexadecimal
characters, and takes the Product's commit role from the ref plan. It refuses a qualification record
whose status is not `qualified-for-declared-prepublication-claims`; one
that lists no qualified files, or lists a file without a path and SHA-256,
a missing file or a file whose bytes changed; and one whose
`dispositions_record` does not name by SHA-256 the disposition record the
publication decision accepts. The build ran it only as a scratch dry run
with dummy inputs; no final asset exists.

## Open question: two-commit construction

RELEASE §7, Two-commit construction and one publication transaction, says:
"The original RC-profile cohort, whose derived assets are outside the native
package, uses this bounded two-commit construction. A stable cohort with
embedded derived assets uses the source freeze above and retains the same
external final binding (P3, P5)". Its step 4 reads: "the Axiom Indexer, STDO
Representation, semantic-index bytes and cohort record are derived and
frozen in commit B".

This cohort, profile `rc-native-manager-cohort-v1`, is an RC-profile cohort
whose derived assets (the manager assets and the cohort record) lie outside
the native package, as the first sentence describes. It carries none of the
Axiom Indexer, STDO Representation or semantic-index bytes that step 4 names,
and it is not the stack cohort of the five members that §7 lists. Whether
"the original RC-profile cohort" includes this profile, so that the final
cohort record and the qualification record are frozen in a commit B after
the local cut and evaluated against the exact local tag before the
publication refs are prepared, is the release owner's call. The build does
not decide it. The 3.1.0 cohort followed the two-commit construction.
