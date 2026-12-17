# STDO 3.3.2: the private cut

Ticket T-013 cut 3.3.2 privately on 2026-12-17 from the freeze
`6b5a9cf80d27e02d8bca8e45e853a2aa3229d825`, in a private build clone of the branch
`release-prep/stdo-3.3.2`. The cut folder (`D`) is `cut/` in the private
release folder `specification_methodology-3.3-candidates/3.3.2-release/`,
which also holds the step scripts (`scripts/cut/`), the drafts, the notes and
each step's log (`logs/cut/`). Under T-009 row 12q, the group command
records are kept outside the repository, in `D/records/`. Every path these
records name is relative to this folder, or a root written as a name such as
`<cut folder>`.

Its exact predecessor is the published cut
`specification_methodology/v3.3.1-rc.1`, tag object
`d8cdfb8e42f0664cf2f802f65b8fd7ca4c30043a`, native commit
`ce00962afd617fccf3e6d073921b4ffe3ba226d2`. This is the first stable-v1
cut: its tag's annotation carries exactly one
`STDO-Release-Profile: stable-v1` line, and the line 3.3.2 has no RC cut
and no selector, so `stdo://channels/3.3.2` resolves to this cut.

## What exists

- Native commit `4214b0ff9d992ad54a66c28c53e71756e462e8f9`, parent `ce00962af`.
- Annotated tag `specification_methodology/v3.3.2`, object
  `2c5b157235d664444031c3476e13a40e315e71d4`, only in this cut's private repositories.
- Manifest SHA-256 `bf6c91bb603918f138e7cea170a1d8d94999f81ea65d8c8d38f25ff930e8d226`. `D/store1` and `D/store2` install and
  verify it.
- Commit B `508fc0cf2d89d0990b82ad2a362daaa17b97a258`.
- `D/assets/`:
  - `stdo-v3.3.2-manifest.json` `bf6c91bb…8d226`, 16,088 bytes
  - `stdo_toolchain-3.3.2-py3-none-any.whl` `4b221d26…436cd`, 238,209 bytes
  - `stdo-manager-constraints-v3.3.2-python313.txt` `8c2b01c2…5127f`, 389 bytes
  - `stdo-manager-runtime-v3.3.2-macos-arm64-cp313.zip` `79a8fff9…d8b20`, 3,278,129 bytes
  - `stdo-purpose-context-v3.3.2.zip` `b10ddd2b…0fcfa`, 312,590 bytes
  - `stdo-skills-v3.3.2.zip` `b99a77d4…5feba`, 55,911 bytes

## Records committed here

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`, 338 commands.
- `PREDECESSOR_DISPOSITIONS.json`: 21 claims (7 conserved, 14 superseded), each with its
  authority; [the open list](OPEN_FOR_OWNER.md) names what remains the
  owner's.
- `INSTALLS.json`, `native/NATIVE.json` and `dispositions/MANAGER_SOURCE.json`,
  which the publication reads.
- The work tools of the freeze: `derive_dispositions.py`,
  `claim_authority.py`, `make_judgments.py`, `manager_source.py` and
  `write_qualification.py`.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified.
