# STDO 3.3.3

This stable cut pairs the Method and reference manager with Purpose
Context and STDO Skills. The [release note](../../specification_methodology/v3/build_tenants/common/release/release-note.md)
explains the changes. The [migration guide](MIGRATION.md) works through
page moves, including conflicts and recovery. Installation leaves each
existing Product on its selected basis until its own adoption decision.

This page defines the release subject. Qualification and publication are
separate decisions by the Product owner. The public tags, GitHub release,
cohort record and independent public readback establish their respective
parts of the delivery.

## Exact subject

The [descriptor](COHORT_INPUTS.json) selects profile `stable-v1`, cohort
`stable-native-manager-companions-v1` and no release branch. The Method
was built under the installed 3.3.2 predecessor. The shared manager lives
under `specification_methodology/v2`. Its packaging version changes to
3.3.3 without changing the v2 standards. Each companion retains its own
Product Definition and construction basis.

| Coordinate | Immutable identity |
|---|---|
| Predecessor native tag | `specification_methodology/v3.3.2` at `2c5b157235d664444031c3476e13a40e315e71d4` |
| Predecessor native commit | `4214b0ff9d992ad54a66c28c53e71756e462e8f9` |
| Predecessor manifest SHA-256 | `bf6c91bb603918f138e7cea170a1d8d94999f81ea65d8c8d38f25ff930e8d226` |
| Predecessor source carrier | `0f24ec217eafaa5cebc6a0a4360db33f1d4aa324` |
| Frozen source A | `a6443fde2884ef0854b256d2c9de203324f62773` |
| Native tag | `specification_methodology/v3.3.3` at `45d56388ada82802310d8dcdd5b60a56a0949c76` |
| Native commit | `1153110f91b5c43f37572524e627c455d3467745` |
| Native tree | `a276d6c1c809c7504d3fe22f15042f7693481428` |
| Native subtree | `specification_methodology/v3` at `d54c010c629b49790ca471e422b05124f5ccfad7` |
| Native manifest SHA-256 | `14b5570a16ac6060b5c75479556c4bf92899e5b3d265e6d11eba1854398df383` |

The native commit descends directly from the predecessor native commit.
Its 98 members are the exact `build_tenants/common` tree frozen under v3
in A. Seven members change. They are two plugin manifests, Getting Started,
the release note, PRODUCT_DEFINITION and the two standards and documentation
readmes. The 15 frame declarations remain unchanged. The release claims
cover the declared Method and plugin inventory, the manager assets, the
two packaged distributions and their stated dependencies. The source
carrier also holds construction records, tests, tooling and historical
material outside those installed inventories.

The two companion tags name the final carrier B, including their exact
Product trees. Both packages depend on the verified native Method. Skills
also binds the distributed Purpose Context public manifest. The
[Purpose Context](../../purpose_context/RELEASE.md) and
[Skills](../../stdo_skills/RELEASE.md) contracts distinguish source from
distribution, identify their packaged members and define their own checks.

## Assets and limits

| File | Purpose |
|---|---|
| `stdo-v3.3.3-manifest.json` | Exact native tag, commit, subtree and installed member digests |
| `stdo_toolchain-3.3.3-py3-none-any.whl` | Paired manager |
| `stdo-manager-constraints-v3.3.3-python313.txt` | Pinned runtime dependencies |
| `stdo-manager-runtime-v3.3.3-macos-arm64-cp313.zip` | Offline manager and wheels for macOS arm64 with CPython 3.13 |
| `stdo-purpose-context-v3.3.3.zip` | Context runtime and two indexes under `purpose_context/` |
| `stdo-skills-v3.3.3.zip` | Host adapters under `stdo_skills/` |
| `cohort-release-v3.3.3.json` | Product identities, dependencies, decisions, refs and digests of the other six assets |

The external expected-asset inventory and release-host metadata bind all
seven files. The cohort record cannot contain its own digest.

An unambiguous page move no longer needs a receipt. A current names
record still matters. Ambiguous origins or targets hold the whole plan.
Preview the paths before writing, especially after a partial restore.
An erased uncommitted choice can leave the unique committed destination
as the only visible one. A successful reference check can miss a change
of intent. Use a single writer and preserve local edits. The guide
explains how to recover after a write failure.

Purpose Context supplies release-bound indexes for `sdlc-workflow/1` and
`python-pure-refactor/2`. Each query needs applicable assessment before
claiming coverage. Packaging and installation alone establish no semantic
coverage, automatic host activation, frame qualification or general
performance bound. Other runtime platforms need their own evidence.

Representation Tools, STDO Representation and Axiom Indexer are retired
from this source and distribution. Earlier releases keep their exact
records and tools. The Method retains the axiomatic calculus. The existing
Builder tree stays on its published source. This cohort includes neither
Builder nor a separate lifecycle starter kit.

## Construction and verification

Follow [Immutable stable publication](../../specification_methodology/v3/build_tenants/common/standards/RELEASE.md#immutable-stable-publication)
and [Two-commit construction and one publication transaction](../../specification_methodology/v3/build_tenants/common/standards/RELEASE.md#two-commit-construction-and-one-publication-transaction).
The derived archives are external to the native package.

1. Check the frozen source, package, frames, links and applicable manager
   tests. Build the wheel and runtime from committed inputs. Read back the
   isolated native tag and verify two clean offline installations and the
   exact manifest. Build both companion source trees on that installation
   and package their committed bytes. Freeze the carrier and verify all
   six payload files against it.
2. Assess the [predecessor dispositions](PREDECESSOR_DISPOSITIONS.json),
   applicable installed and operator evidence, independent reviews and
   open limits against those exact subjects. Record the owner's
   prepublication qualification decision with `tools/qualification_record.py`.
   A record without the decision leaves qualification open and blocks
   companion tag preparation.
3. Confirm the fresh line and remote expectations. Use
   `tools/ref_transaction.py prepare` and `check` to bind and recheck
   `main` and exactly three annotated, create-only tags. Each tag carries
   one standalone `STDO-Release-Profile: stable-v1` line. The native tag
   targets the native commit. `purpose_context/v3.3.3` and
   `stdo_skills/v3.3.3` target the carrier. No RC ordinal, selector,
   RC branch or release branch is created.
4. Recheck the complete local graph and fetch the expected remote values.
   The owner decides publication separately against the precise inputs
   of `tools/cohort_record.py bindings`. The decision explicitly accepts
   the disposition record by digest. Only then produce the final cohort
   record and seven-file inventory. Run `tools/stage_c.py checks` before
   the separately authorised publication run.
5. Use one atomic leased transaction to advance `main` from the
   predecessor carrier and create the three tags. Preserve 36 names
   covering all three namespaces. These include tag objects and peels for
   3.3.2, 3.3.1-rc.1, 3.3.0-rc.31 and 3.1.0-rc.3, plus the 3.3.1
   selectors, their peels and the two branches per Product on that line.
   The 21 protected refs with no peel suffix carry unchanged leases.
   Any change in expectations stops the operation for reconciliation.
   Read back all intended destinations and protected names. Never move
   an immutable tag or fall back to sequential publication.
6. Publish one normal GitHub release titled `STDO 3.3.3` on the native
   tag. Mark it latest with draft and prerelease both false. Check the
   latest release and every remote object and peel. Use
   `tools/public_readback.py` for anonymous download and digest checks,
   then repeat installation and verification in a fresh environment
   using the public bytes.

[Tool provenance](tools/PROVENANCE.json) compares each release tool with
the [3.3.2 carrier](../3.3.2/RELEASE.md). This is the first stable successor
of the three-Product stable cohort. The tools check the exact predecessor
tag objects and commits without synthesising an RC selector or branches.
