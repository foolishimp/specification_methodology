# STDO 4.0.0-beta.4

**Development beta for evaluation.** The stable release remains 3.3.6.
The [modular installer](4.0.0-beta.4/installer/README.md) puts multiple
Methods in one store. A Product selects an installed Method in its
Product Definition. Installing changes no project pins. The standalone
kit supplies Builder, the world model guide, moral calculus and the
[Lean library](4.0.0-beta.4/INTERFACE.md).

## Install the beta

Download the [full installer](stdo-4.0.0-beta.4-installer.tar.gz) and its
[SHA-256 checksum](stdo-4.0.0-beta.4-installer.tar.gz.sha256). Use Python
3.13, Git, Node 24 and pnpm 10 on POSIX. Choose a new private prefix.

~~~sh
sha256sum -c stdo-4.0.0-beta.4-installer.tar.gz.sha256
tar -xzf stdo-4.0.0-beta.4-installer.tar.gz
prefix="$HOME/.local/share/stdo/beta4"
python3.13 -IB stdo-4.0.0-beta.4-installer/install.py "$prefix"
"$prefix/bin/stdo" list
"$prefix/bin/stdo-worldmodel" .
~~~

To include 3.3.6 from an existing offline installation, append
`--include-prefix "$STDO_PREFIX"` to the install command. See
[setup and migration](4.0.0-beta.4/installer/README.md) for independent
components, offline dependencies, host bindings and rollback.

Use these commands to verify the selected project and preview a switch.

~~~sh
file=/absolute/path/to/stdo_project.json
"$prefix/bin/stdo" status --definition "$file" --verify
"$prefix/bin/stdo-migrate" plan "$file" --to v4.0.0-beta.4
~~~

The selector identifies a channel. The release URI and manifest digest
in `constitution.stdo.basis` identify the installed Method. The generated
`*.names.json` file belongs to reference checking. The manager never
selects a newer installed Method merely because it is available.

## Try the standalone kit

Download the [archive](stdo-4.0.0-beta.4.tar.gz) and its
[SHA-256 checksum](stdo-4.0.0-beta.4.tar.gz.sha256) into an empty directory.
A checkout already contains both files in `betas/`. Use a POSIX shell, Git,
Node 24, pnpm 10 and Python 3.13 with jsonschema 4.26.0. Use Lean and Lake
4.35.0 for the library and full checks. The beta uses no bundled host runtime.

```sh
sha256sum -c stdo-4.0.0-beta.4.tar.gz.sha256
tar -xzf stdo-4.0.0-beta.4.tar.gz
cd stdo-4.0.0-beta.4
bin/setup --online
bin/worldmodel .
bin/builder guide .
bin/check
```

Where `sha256sum` is unavailable, use `shasum -a 256 -c stdo-4.0.0-beta.4.tar.gz.sha256`.
Use `bin/setup` for an offline pnpm store. The first Lean build needs access
to the locked dependencies or a matching cache. The guide reads the
selected workspace and returns JSON. It starts no agents. For a guided
handoff see the [exchange and workflow](../specification_methodology/v3/development/guided/README.md).

## What changed

- **Common and Builder.** Import `STDO.Common` and `Procedures` in the
  [example consumer](4.0.0-beta.4/consumer/Back.lean). The two profiles
  use the same CLI. The package compares their rules with the Lean export.
- **World models.** The receiving workspace supplies the observation bytes.
  The reader identifies missing access, inconsistent JSON pointers and
  revisions. A circle of required premises leaves dependent claims open
  while independent evidence remains usable.
- **Human judgment.** A missing premise, a tie or incomparable duties send
  the particular dispute to the named human. A scoped ruling can resolve
  it without a global amendment. Execution still requires its own grant.
- **Ticket admission.** Builder checks reviewed inputs before recording
  edits. An unrelated stale review leaves ordinary authorised work available.

## Rebuild from this branch

From the repository root, use a clean checkout and an empty output directory.

```sh
output=$(mktemp -d)
python3.13 -IB betas/4.0.0-beta.4/pack.py "$output" --online
cmp "$output/stdo-4.0.0-beta.4.tar.gz" betas/stdo-4.0.0-beta.4.tar.gz
python3.13 -IB betas/4.0.0-beta.4/installer/build.py "$output/full"
cmp "$output/full/stdo-4.0.0-beta.4-installer.tar.gz" betas/stdo-4.0.0-beta.4-installer.tar.gz
```

The installer producer reads the checked-in standalone archive and needs
the Python packages in [dependencies.txt](4.0.0-beta.4/installer/dependencies.txt).
Omit `--online` with a populated pnpm store. For byte comparison use
the same compiler, Python and compression library. [Input identities](4.0.0-beta.4/ORIGIN.json)
distinguish the Common library, selected governance and Builder. The
packager verifies the three shared standards and a pinned receiving
requirements snapshot before assembling the runtime.

## Scope

See the [verification record](CHECKS.md) for coverage and limits.

This is a development checkpoint on `beta/stdo-4.0.0-beta.4`. The host
retains responsibility for identity, evidence, time, mandates and effects.
The examples use synthetic data. Official qualification, live agent
dispatch, an MCP deployment and adoption by any project remain separate.
