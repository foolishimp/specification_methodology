# Installing STDO 4.0.0-beta.4

This is a development beta. You can install it beside the stable 3.3.6
Method. Installing adds tools and Methods to a new private directory.
Each Product keeps its own pin until its owner chooses to change it.

## Set up a private installation

Verify the downloaded checksum before extracting. The full installation
uses Python 3.13 on POSIX, Git, Node 24 and pnpm 10. The Lean projects
use Lean and Lake 4.35.0 when you build them. No administrator access,
global package change or shell startup change is needed.

From the extracted installer directory, choose a new location.

~~~sh
prefix="$HOME/.local/share/stdo/beta4"
python3.13 -IB install.py "$prefix"
"$prefix/bin/stdo" list
"$prefix/bin/stdo-builder" guide .
"$prefix/bin/stdo-worldmodel" .
~~~

If you already have the 3.3.6 offline installation, use this alternative
**on the first install** to put both Methods in the same store. Set
`old` to the existing directory containing `method.git` and `products/`.

~~~sh
prefix="$HOME/.local/share/stdo/beta4"
old="$STDO_PREFIX"
python3.13 -IB install.py "$prefix" --include-prefix "$old"
"$prefix/bin/stdo" list
~~~

The installer reads the exact 3.3.6 tag and its matching Purpose Context
files locally. It checks their manifests and leaves the old installation
intact. The beta travels in a local Git bundle. There is no public beta
release tag. For a disconnected install, add `--offline --wheelhouse DIR`
with matching Python wheels for this host and a populated pnpm store.
The first Lean build also needs its locked dependencies or a local cache.

## How a project selects STDO

A Product Definition contains the project topology, its constitution,
specification, build tenants and ticketing. For example, the Multiverse
definition is `app_builder/stdo_app_builder.json`. Its generated sibling
`stdo_app_builder.names.json` records reference names for rename checks.
Only `stdo record-names` writes that history.

The installed manager version appears in `stdo --version`. Use `stdo list`
for the inventory and `status --definition FILE --verify` for the active
Method. The Product's `constitution.stdo.basis` supplies its exact release
URI and manifest SHA-256. The selector is for discovery. A missing or
changed installation fails verification without switching to another cut.

~~~sh
file=/absolute/path/to/stdo_project.json
"$prefix/bin/stdo" status --definition "$file" --verify
"$prefix/bin/setup-project" plan "$file" both
"$prefix/bin/setup-project" install "$file" both
~~~

For an existing release-bound host installation use the migration below.
For a new setup select `codex`, `claude` or `both` as declared by the
Product. Start a fresh client in that Product directory afterward.
Project setup resolves the Method from that definition, checks the
reader interface, verifies a matching Purpose Context index and records
the selected host bindings. The same Skills package serves both Methods.

To add another supported immutable Method use the existing manager with
its repository and the digest obtained from its publisher.

~~~sh
"$prefix/bin/stdo" install "$cut" --repository "$repository" --manifest-sha256 "$manifest"
"$prefix/bin/stdo" verify "$cut"
~~~

Adding a Method never changes a project. A project with managed hosts
also needs compatible reader capabilities and indexes for its exact basis.

## Switch one project

Choose a definition at the project root with standard AGENTS.md and/or
CLAUDE.md targets. Close writers on this Product before applying. Plan
uses a temporary copy. Review the proposed scope and backup location.

~~~sh
"$prefix/bin/stdo-migrate" plan "$file" --to v4.0.0-beta.4
"$prefix/bin/stdo-migrate" apply "$file" --to v4.0.0-beta.4
"$prefix/bin/stdo" status --definition "$file" --verify
~~~

The migration preserves the topology, owner text outside managed startup
blocks, generated names and unrelated Skills. It checks existing 3.3.6
or module receipts and refuses conflicting local edits. An unchanged
second application returns `already current`. Keep the prefix and its
`state/migrations` backups. A rollback verifies the current files against
the recorded result and restores the latest saved project state.

~~~sh
"$prefix/bin/stdo-migrate" rollback "$file"
~~~

Use `--to v3.3.6` to select the installed stable Method explicitly.
A switch binds the current adapter to the selected Method. Rollback
restores previous bytes, including the previous adapter if there was one.
For projects without managed Skills, add `--method-only` to the plan,
apply and rollback commands to update just the pin and bootstrap blocks.
No command here authorizes a live dispatch or a release.

## Install components separately

Use `--components` to select one or more parts. Choose a fresh prefix for
each install. For example, from the extracted directory run

~~~sh
base="$HOME/.local/share/stdo/modules"
python3.13 -IB install.py "$base/runtime" --components method
python3.13 -IB install.py "$base/adapters" --components skills
python3.13 -IB install.py "$base/indexes" --components context
python3.13 -IB install.py "$base/library" --components lean
python3.13 -IB install.py "$base/tools" --components builder
export STDO_SKILLS_PREFIX="$base/adapters"
export STDO_CONTEXT_PREFIX="$base/indexes"
"$base/runtime/bin/setup-project" plan "$file" both
~~~

Add `--include-prefix "$old"` to the Method and Context commands to
serve 3.3.6 as well. Unset both variables to use the components in the
manager prefix. The Method component needs Git and Python. Skills and
Context need no manager during installation. The Lean-only component
provides the library and consumer in `kit/` without Node. Builder contains
the full portable kit, including the Lean sources. Its guide uses the
kit's recorded development rules. The guide leaves the Product's
governing Method and permissions in force.
