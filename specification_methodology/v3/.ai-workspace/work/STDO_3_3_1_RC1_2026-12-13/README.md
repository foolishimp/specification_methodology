# STDO 3.3.1-rc.1: the private cut

Ticket T-012 cut 3.3.1-rc.1 privately on 2026-12-13 from the freeze
`cf3fd8164cd3d12c8443313908ed209099136f8e` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/3.3.1-rc.1/`
(`D`). The step scripts, the drivers and the drafts are in
`specification_methodology-3.3-candidates/3.3.1-rc.1-work/` (`scripts/cut/`,
`CUT_PLAN.md`); each step's log is in its `logs/cut/`. Under T-009 row 12q,
the group command records are kept outside the repository, in `D/records/`.

Its exact predecessor is the published cut
`specification_methodology/v3.3.0-rc.31`, native commit
`1e5e757717b4e301b30ee3b955d0307d5cfff627`. Every 3.3.0 candidate followed
3.1.0-rc.3; this is the first cut whose exact predecessor is a 3.3 cut.

## What exists

- Native commit `ce00962afd617fccf3e6d073921b4ffe3ba226d2`, parent `1e5e75771`.
- Annotated tag `specification_methodology/v3.3.1-rc.1`, object
  `d8cdfb8e42f0664cf2f802f65b8fd7ca4c30043a`, only in this cut's private repositories under `D`.
- Manifest SHA-256 `38d75439020dd637733f2a54250a988b6dd0f5f73f04a93f1f97ed6245da268e`. `D/store1` and `D/store2` install and
  verify it.
- Commit B `2aebd18eb301dbfde33728c2fd9a48ec8a589cee`.
- `D/assets/`:
  - `stdo-v3.3.1-rc.1-manifest.json` `38d75439…a268e`, 16,070 bytes
  - `stdo_toolchain-3.3.1rc1-py3-none-any.whl` `3aee1b5d…92944`, 204,458 bytes
  - `stdo-manager-constraints-v3.3.1-rc.1-python313.txt` `8c2b01c2…5127f`, 389 bytes
  - `stdo-manager-runtime-v3.3.1-rc.1-macos-arm64-cp313.zip` `6385764f…c28e9`, 3,244,517 bytes
  - `stdo-purpose-context-v3.3.1-rc.1.zip` `cad47cc0…c4076`, 312,419 bytes
  - `stdo-skills-v3.3.1-rc.1.zip` `fdf188ef…a7efd`, 55,945 bytes

## Records committed here

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`, 281 commands.
- `PREDECESSOR_DISPOSITIONS.json`: 16 claims (7 conserved, 9 superseded), each with its
  authority; [the open list](OPEN_FOR_OWNER.md) names what remains the
  owner's.
- `INSTALLS.json`, `native/NATIVE.json` and `dispositions/MANAGER_SOURCE.json`,
  which the publication reads.
- The work tools of the freeze: `derive_dispositions.py`,
  `claim_authority.py`, `make_judgments.py`, `manager_source.py` and
  `write_qualification.py`.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified.
